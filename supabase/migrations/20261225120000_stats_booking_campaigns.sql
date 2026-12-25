-- Statistiques par visite, demandes de booking détaillées, bilan du lundi et campagnes à l'équipage.
-- À exécuter une fois (SQL Editor de Supabase) AVANT de mettre l'app en ligne.

-- ── Droits ────────────────────────────────────────────────────────────────────

create or replace function public.is_orb_admin() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(lower(auth.jwt() ->> 'email') = 'binos.spilette@gmail.com', false);
$$;

create or replace function public.can_manage_orb_page(p_slug text) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_orb_admin()
    or exists (select 1 from public.orb_pages where slug = lower(p_slug) and owner_id = auth.uid());
$$;

-- Les pages au PRO offert à vie sont aussi listées dans app/lib/plan.ts
create or replace function public.orb_page_has_pro(p_slug text) returns boolean
language sql stable security definer set search_path = '' as $$
  select lower(p_slug) in ('home', '2ken', 'el', 'loupbellem', 'yume')
    or exists (
      select 1 from public.orb_pages
      where slug = lower(p_slug) and (plan = 'pro' or (plan = 'trial' and trial_ends_at > now()))
    );
$$;

-- ── Événements ────────────────────────────────────────────────────────────────

create table if not exists public.orb_events (
  id bigint generated always as identity primary key,
  slug text not null references public.orb_pages (slug) on update cascade on delete cascade,
  visit_id uuid not null,
  kind text not null check (kind in ('view', 'planet', 'link', 'contact')),
  planet_id text,
  link_id text,
  source text,
  created_at timestamptz not null default now()
);
create index if not exists orb_events_slug_created_idx on public.orb_events (slug, created_at);
create index if not exists orb_events_visit_idx on public.orb_events (visit_id);
create unique index if not exists orb_events_one_view_idx on public.orb_events (slug, visit_id) where kind = 'view';

-- Aucune règle d'accès : la table ne se lit et ne s'écrit qu'à travers les fonctions ci-dessous
alter table public.orb_events enable row level security;

create or replace function public.track_orb_event(
  p_slug text, p_visit uuid, p_kind text,
  p_planet text default null, p_link text default null, p_source text default null
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  -- Les visites du créateur sur sa propre page fausseraient ses chiffres
  if not exists (
    select 1 from public.orb_pages
    where slug = lower(p_slug) and (auth.uid() is null or owner_id is distinct from auth.uid())
  ) then return; end if;
  -- Personne n'ouvre 200 liens en une visite : au-delà, c'est un robot
  if (select count(*) from public.orb_events where visit_id = p_visit) >= 200 then return; end if;

  insert into public.orb_events (slug, visit_id, kind, planet_id, link_id, source)
  values (lower(p_slug), p_visit, p_kind, left(p_planet, 64), left(p_link, 64), left(lower(p_source), 32))
  on conflict do nothing;
end;
$$;

create or replace function public.orb_stats_period(p_slug text, p_from timestamptz, p_to timestamptz) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'visits', count(distinct visit_id) filter (where kind = 'view'),
    'planetVisits', count(distinct visit_id) filter (where kind = 'planet'),
    'linkVisits', count(distinct visit_id) filter (where kind = 'link'),
    'contacts', count(distinct visit_id) filter (where kind = 'contact'),
    'clicks', count(*) filter (where kind = 'link')
  )
  from public.orb_events
  where slug = p_slug and created_at >= p_from and created_at < p_to;
$$;

-- Version gratuite : 7 jours et première source seulement
create or replace function public.orb_stats(p_slug text, p_days int, p_tz text default 'Europe/Paris') returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_slug text := lower(p_slug);
  v_pro boolean := public.is_orb_admin() or public.orb_page_has_pro(p_slug);
  v_days int := least(greatest(p_days, 1), case when v_pro then 90 else 7 end);
  v_today date := (now() at time zone p_tz)::date;
  v_from timestamptz := (v_today - (v_days - 1))::timestamp at time zone p_tz;
  v_shift interval := make_interval(days => v_days);
  v_result jsonb;
begin
  if not public.can_manage_orb_page(p_slug) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  v_result := jsonb_build_object(
    'days', v_days,
    'current', public.orb_stats_period(v_slug, v_from, now()),
    -- Arrêtée à la même heure, pour comparer deux périodes de même durée
    'previous', public.orb_stats_period(v_slug, v_from - v_shift, now() - v_shift),
    'since', (select min(created_at) from public.orb_events where slug = v_slug),
    'weeklyReport', (select weekly_report from public.orb_pages where slug = v_slug),
    'sources', (
      select coalesce(jsonb_agg(jsonb_build_object('source', s.source, 'visits', s.visits, 'contacts', s.contacts) order by s.visits desc, s.source), '[]')
      from (
        select coalesce(v.source, 'direct') as source, count(*) as visits,
          count(*) filter (where exists (
            select 1 from public.orb_events c where c.visit_id = v.visit_id and c.slug = v_slug and c.kind = 'contact'
          )) as contacts
        from public.orb_events v
        where v.slug = v_slug and v.kind = 'view' and v.created_at >= v_from
        group by 1 order by 2 desc, 1
        limit case when v_pro then 12 else 1 end
      ) s
    )
  );
  if not v_pro then return v_result; end if;

  return v_result || jsonb_build_object(
    'planets', (
      select coalesce(jsonb_object_agg(p.planet_id, jsonb_build_object('opens', p.opens, 'clicks', p.clicks)), '{}')
      from (
        select planet_id, count(*) filter (where kind = 'planet') as opens, count(*) filter (where kind = 'link') as clicks
        from public.orb_events
        where slug = v_slug and planet_id is not null and created_at >= v_from
        group by planet_id
      ) p
    ),
    'daily', (
      select jsonb_agg(jsonb_build_object('day', d.day, 'visits', coalesce(e.visits, 0), 'clicks', coalesce(e.clicks, 0)) order by d.day)
      from (select v_today - n as day from generate_series(0, v_days - 1) n) d
      left join (
        select (created_at at time zone p_tz)::date as day,
          count(*) filter (where kind = 'view') as visits, count(*) filter (where kind = 'link') as clicks
        from public.orb_events where slug = v_slug and created_at >= v_from group by 1
      ) e using (day)
    ),
    'hours', (
      select jsonb_agg(coalesce(e.visits, 0) order by h.hour)
      from generate_series(0, 23) h(hour)
      left join (
        select extract(hour from created_at at time zone p_tz)::int as hour, count(*) as visits
        from public.orb_events where slug = v_slug and kind = 'view' and created_at >= v_from group by 1
      ) e using (hour)
    )
  );
end;
$$;

-- ── Booking ───────────────────────────────────────────────────────────────────

alter table public.orb_bookings
  add column if not exists event_date date,
  add column if not exists city text,
  add column if not exists budget text,
  add column if not exists status text not null default 'new' check (status in ('new', 'done'));

create or replace function public.set_orb_booking_status(p_id bigint, p_status text) returns void
language sql security definer set search_path = '' as $$
  update public.orb_bookings set status = p_status
  where id = p_id and public.can_manage_orb_page(slug);
$$;

-- ── Bilan du lundi ────────────────────────────────────────────────────────────

alter table public.orb_pages add column if not exists weekly_report boolean not null default true;

create or replace function public.set_orb_weekly_report(p_slug text, p_on boolean) returns void
language sql security definer set search_path = '' as $$
  update public.orb_pages set weekly_report = p_on
  where slug = lower(p_slug) and public.can_manage_orb_page(slug);
$$;

-- Réservée au serveur. Oublie au passage les événements de plus de 13 mois.
create or replace function public.orb_weekly_reports() returns table (
  slug text, email text, handle text, plan text, trial_ends_at timestamptz,
  stats jsonb, previous jsonb, top_planet text, top_source text, pending_bookings bigint
)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
begin
  delete from public.orb_events where created_at < now() - interval '13 months';
  return query
  select p.slug::text, u.email::text, p.creator ->> 'handle', p.plan::text, p.trial_ends_at,
    public.orb_stats_period(p.slug, now() - interval '7 days', now()),
    public.orb_stats_period(p.slug, now() - interval '14 days', now() - interval '7 days'),
    (
      select planet ->> 'label' from public.orb_events e
      join lateral jsonb_array_elements(p.planets::jsonb) planet on planet ->> 'id' = e.planet_id
      where e.slug = p.slug and e.kind = 'planet' and e.created_at >= now() - interval '7 days'
      group by 1 order by count(*) desc, 1 limit 1
    ),
    (
      select coalesce(e.source, 'direct') from public.orb_events e
      where e.slug = p.slug and e.kind = 'view' and e.created_at >= now() - interval '7 days'
      group by 1 order by count(*) desc, 1 limit 1
    ),
    (select count(*) from public.orb_bookings b where b.slug = p.slug and b.status = 'new')
  from public.orb_pages p
  join auth.users u on u.id = p.owner_id
  where p.weekly_report and exists (
    select 1 from public.orb_events e where e.slug = p.slug and e.created_at >= now() - interval '7 days'
  );
end;
$$;

-- ── Campagnes à l'équipage ────────────────────────────────────────────────────

-- Envoyées par le serveur seulement : l'historique sert à limiter à une campagne par jour
create table if not exists public.orb_campaigns (
  id bigint generated always as identity primary key,
  slug text not null references public.orb_pages (slug) on update cascade on delete cascade,
  subject text not null,
  body text not null,
  recipients int not null,
  created_at timestamptz not null default now()
);
create index if not exists orb_campaigns_slug_created_idx on public.orb_campaigns (slug, created_at);
alter table public.orb_campaigns enable row level security;

-- ── Qui peut appeler quoi ─────────────────────────────────────────────────────

revoke execute on function public.orb_stats_period(text, timestamptz, timestamptz) from public, anon, authenticated;
revoke execute on function public.orb_weekly_reports() from public, anon, authenticated;
grant execute on function public.orb_weekly_reports() to service_role;
revoke execute on function public.orb_stats(text, int, text) from public, anon;
revoke execute on function public.set_orb_booking_status(bigint, text) from public, anon;
revoke execute on function public.set_orb_weekly_report(text, boolean) from public, anon;
grant execute on function public.orb_stats(text, int, text) to authenticated;
grant execute on function public.set_orb_booking_status(bigint, text) to authenticated;
grant execute on function public.set_orb_weekly_report(text, boolean) to authenticated;
grant execute on function public.track_orb_event(text, uuid, text, text, text, text) to anon, authenticated;
