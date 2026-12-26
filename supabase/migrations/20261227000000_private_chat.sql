-- Discussions privées 1-à-1 dans le chat ORB (visiteur <-> créateur).
-- Sécurisées par RLS + fonctions SECURITY DEFINER : un visiteur ne lit que son propre fil.

create table if not exists public.orb_private_threads (
  id bigint generated always as identity primary key,
  slug text not null references public.orb_pages (slug) on update cascade on delete cascade,
  visitor_token text not null,
  visitor_name text not null default 'Visiteur',
  is_closed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (slug, visitor_token)
);
create index if not exists orb_private_threads_slug_updated_idx
  on public.orb_private_threads (slug, updated_at desc);

create table if not exists public.orb_private_messages (
  id bigint generated always as identity primary key,
  thread_id bigint not null references public.orb_private_threads (id) on delete cascade,
  author text not null,
  text text not null,
  is_creator boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists orb_private_messages_thread_created_idx
  on public.orb_private_messages (thread_id, created_at asc);

alter table public.orb_private_threads enable row level security;
alter table public.orb_private_messages enable row level security;

-- ── Visiteur : lire et envoyer dans son propre fil privé ─────────────────────

create or replace function public.load_visitor_private_chat(p_slug text, p_visitor_token text)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_slug text := lower(trim(coalesce(p_slug, '')));
  v_token text := left(trim(coalesce(p_visitor_token, '')), 80);
  v_thread record;
begin
  if v_slug = '' or length(v_token) < 8 then
    return jsonb_build_object('thread_id', null, 'is_closed', false, 'messages', '[]'::jsonb);
  end if;

  select id, is_closed into v_thread
  from public.orb_private_threads
  where slug = v_slug and visitor_token = v_token;

  if not found then
    return jsonb_build_object('thread_id', null, 'is_closed', false, 'messages', '[]'::jsonb);
  end if;

  return jsonb_build_object(
    'thread_id', v_thread.id,
    'is_closed', v_thread.is_closed,
    'messages', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', m.id,
          'author', m.author,
          'text', m.text,
          'is_creator', m.is_creator,
          'created_at', m.created_at
        ) order by m.created_at asc, m.id asc
      )
      from (
        select id, author, text, is_creator, created_at
        from public.orb_private_messages
        where thread_id = v_thread.id
        order by created_at desc, id desc
        limit 80
      ) m
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.send_visitor_private_message(
  p_slug text,
  p_visitor_token text,
  p_author text,
  p_text text
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_slug text := lower(trim(coalesce(p_slug, '')));
  v_token text := left(trim(coalesce(p_visitor_token, '')), 80);
  v_author text := left(coalesce(nullif(trim(p_author), ''), 'Visiteur'), 32);
  v_text text := left(trim(coalesce(p_text, '')), 300);
  v_page_closed boolean;
  v_thread_id bigint;
  v_thread_closed boolean;
  v_msg_id bigint;
begin
  if v_slug = '' or length(v_token) < 8 or v_text = '' then
    return jsonb_build_object('ok', false, 'error', 'invalid');
  end if;

  select coalesce((creator ->> 'privateChatClosed')::boolean, false) into v_page_closed
  from public.orb_pages
  where slug = v_slug;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  if v_page_closed then
    return jsonb_build_object('ok', false, 'closed', true);
  end if;

  select id, is_closed into v_thread_id, v_thread_closed
  from public.orb_private_threads
  where slug = v_slug and visitor_token = v_token;

  if not found then
    insert into public.orb_private_threads (slug, visitor_token, visitor_name)
    values (v_slug, v_token, v_author)
    returning id, is_closed into v_thread_id, v_thread_closed;
  elsif v_thread_closed then
    return jsonb_build_object('ok', false, 'closed', true, 'thread_id', v_thread_id);
  else
    update public.orb_private_threads
    set visitor_name = case when v_author <> 'Visiteur' then v_author else visitor_name end,
        updated_at = now()
    where id = v_thread_id;
  end if;

  insert into public.orb_private_messages (thread_id, author, text, is_creator)
  values (v_thread_id, v_author, v_text, false)
  returning id into v_msg_id;

  return jsonb_build_object('ok', true, 'thread_id', v_thread_id, 'message_id', v_msg_id);
end;
$$;

-- ── Créateur : lister, lire, répondre, ouvrir/fermer et supprimer ────────────

create or replace function public.list_creator_private_threads(p_slug text)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_slug text := lower(trim(coalesce(p_slug, '')));
begin
  if not public.can_manage_orb_page(v_slug) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  return coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'id', t.id,
        'visitor_name', t.visitor_name,
        'is_closed', t.is_closed,
        'updated_at', t.updated_at,
        'message_count', (select count(*) from public.orb_private_messages m where m.thread_id = t.id),
        'last_message', (
          select m.text from public.orb_private_messages m
          where m.thread_id = t.id
          order by m.created_at desc, m.id desc
          limit 1
        )
      ) order by t.updated_at desc, t.id desc
    )
    from public.orb_private_threads t
    where t.slug = v_slug
  ), '[]'::jsonb);
end;
$$;

create or replace function public.load_creator_private_messages(p_thread_id bigint)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_slug text;
begin
  select slug into v_slug from public.orb_private_threads where id = p_thread_id;
  if not found or not public.can_manage_orb_page(v_slug) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  return coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'id', m.id,
        'author', m.author,
        'text', m.text,
        'is_creator', m.is_creator,
        'created_at', m.created_at
      ) order by m.created_at asc, m.id asc
    )
    from (
      select id, author, text, is_creator, created_at
      from public.orb_private_messages
      where thread_id = p_thread_id
      order by created_at desc, id desc
      limit 100
    ) m
  ), '[]'::jsonb);
end;
$$;

create or replace function public.reply_creator_private_message(
  p_thread_id bigint,
  p_author text,
  p_text text
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_slug text;
  v_author text := left(coalesce(nullif(trim(p_author), ''), 'Créateur'), 32);
  v_text text := left(trim(coalesce(p_text, '')), 300);
  v_msg_id bigint;
begin
  if v_text = '' then
    return jsonb_build_object('ok', false);
  end if;
  select slug into v_slug from public.orb_private_threads where id = p_thread_id;
  if not found or not public.can_manage_orb_page(v_slug) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  insert into public.orb_private_messages (thread_id, author, text, is_creator)
  values (p_thread_id, v_author, v_text, true)
  returning id into v_msg_id;

  update public.orb_private_threads set updated_at = now() where id = p_thread_id;

  return jsonb_build_object('ok', true, 'message_id', v_msg_id);
end;
$$;

create or replace function public.set_private_thread_closed(p_thread_id bigint, p_closed boolean)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_slug text;
begin
  select slug into v_slug from public.orb_private_threads where id = p_thread_id;
  if not found or not public.can_manage_orb_page(v_slug) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.orb_private_threads set is_closed = p_closed, updated_at = now() where id = p_thread_id;
end;
$$;

create or replace function public.delete_private_thread(p_thread_id bigint)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_slug text;
begin
  select slug into v_slug from public.orb_private_threads where id = p_thread_id;
  if not found or not public.can_manage_orb_page(v_slug) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  delete from public.orb_private_threads where id = p_thread_id;
end;
$$;

-- ── Permissions d'exécution ──────────────────────────────────────────────────

grant execute on function public.load_visitor_private_chat(text, text) to anon, authenticated;
grant execute on function public.send_visitor_private_message(text, text, text, text) to anon, authenticated;

revoke execute on function public.list_creator_private_threads(text) from public, anon;
revoke execute on function public.load_creator_private_messages(bigint) from public, anon;
revoke execute on function public.reply_creator_private_message(bigint, text, text) from public, anon;
revoke execute on function public.set_private_thread_closed(bigint, boolean) from public, anon;
revoke execute on function public.delete_private_thread(bigint) from public, anon;

grant execute on function public.list_creator_private_threads(text) to authenticated;
grant execute on function public.load_creator_private_messages(bigint) to authenticated;
grant execute on function public.reply_creator_private_message(bigint, text, text) to authenticated;
grant execute on function public.set_private_thread_closed(bigint, boolean) to authenticated;
grant execute on function public.delete_private_thread(bigint) to authenticated;
