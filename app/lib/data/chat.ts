import type { ChatMessage, PrivateThreadSummary } from '../types';
import { supabase } from './client';

function formatClockTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

interface RawPrivateMsg {
  id: number;
  author: string;
  text: string;
  is_creator: boolean;
  created_at: string;
}

function mapPrivateMessages(rows: unknown): ChatMessage[] {
  if (!Array.isArray(rows)) return [];
  return (rows as RawPrivateMsg[]).map((row) => ({
    id: `pm-${row.id}`,
    author: String(row.author || 'Visiteur'),
    text: String(row.text || ''),
    isCreator: Boolean(row.is_creator),
    time: formatClockTime(String(row.created_at || '')),
  }));
}

export async function loadRemoteChatMessages(slug: string): Promise<ChatMessage[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('orb_chat_messages')
      .select('id, author, text, is_creator, created_at')
      .eq('slug', slug.toLowerCase())
      .order('created_at', { ascending: false })
      .limit(60);
    if (error || !data) return [];
    return data.reverse().map((row) => ({
      id: `db-${row.id}`,
      author: String(row.author),
      text: String(row.text),
      isCreator: Boolean(row.is_creator),
      time: formatClockTime(String(row.created_at)),
    }));
  } catch {
    return [];
  }
}

export async function postRemoteChatMessage(
  slug: string,
  author: string,
  text: string,
  isCreator: boolean
): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('orb_chat_messages').insert({
      slug: slug.toLowerCase(),
      author,
      text,
      is_creator: isCreator,
    });
  } catch {
    // Ignore
  }
}

export async function deleteRemoteChatMessage(msgId: string): Promise<void> {
  if (!supabase || !msgId.startsWith('db-')) return;
  const numericId = Number(msgId.replace('db-', ''));
  if (!Number.isFinite(numericId)) return;
  try {
    await supabase.from('orb_chat_messages').delete().eq('id', numericId);
  } catch {
    // Ignore
  }
}

// ── Discussions privées (visiteur <-> créateur) ──────────────────────────────

export async function loadVisitorPrivateChat(
  slug: string,
  visitorToken: string
): Promise<{ threadId: number | null; isClosed: boolean; messages: ChatMessage[] }> {
  if (!supabase || !visitorToken) return { threadId: null, isClosed: false, messages: [] };
  try {
    const { data, error } = await supabase.rpc('load_visitor_private_chat', {
      p_slug: slug.toLowerCase(),
      p_visitor_token: visitorToken,
    });
    if (error || !data || typeof data !== 'object') {
      return { threadId: null, isClosed: false, messages: [] };
    }
    const payload = data as { thread_id?: number | null; is_closed?: boolean; messages?: unknown };
    return {
      threadId: typeof payload.thread_id === 'number' ? payload.thread_id : null,
      isClosed: Boolean(payload.is_closed),
      messages: mapPrivateMessages(payload.messages),
    };
  } catch {
    return { threadId: null, isClosed: false, messages: [] };
  }
}

export async function sendVisitorPrivateMessage(
  slug: string,
  visitorToken: string,
  author: string,
  text: string
): Promise<{ ok: boolean; closed?: boolean; threadId?: number; messageId?: number }> {
  if (!supabase || !visitorToken) return { ok: false };
  try {
    const { data, error } = await supabase.rpc('send_visitor_private_message', {
      p_slug: slug.toLowerCase(),
      p_visitor_token: visitorToken,
      p_author: author,
      p_text: text,
    });
    if (error || !data || typeof data !== 'object') return { ok: false };
    const payload = data as { ok?: boolean; closed?: boolean; thread_id?: number; message_id?: number };
    return {
      ok: Boolean(payload.ok),
      closed: Boolean(payload.closed),
      threadId: payload.thread_id,
      messageId: payload.message_id,
    };
  } catch {
    return { ok: false };
  }
}

export async function listCreatorPrivateThreads(slug: string): Promise<PrivateThreadSummary[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase.rpc('list_creator_private_threads', {
      p_slug: slug.toLowerCase(),
    });
    if (error || !Array.isArray(data)) return [];
    return (
      data as Array<{
        id: number;
        visitor_name: string;
        is_closed: boolean;
        updated_at: string;
        message_count: number;
        last_message: string | null;
      }>
    ).map((row) => ({
      id: Number(row.id),
      visitorName: String(row.visitor_name || 'Visiteur'),
      isClosed: Boolean(row.is_closed),
      updatedAt: formatClockTime(String(row.updated_at || '')),
      messageCount: Number(row.message_count || 0),
      lastMessage: String(row.last_message || ''),
    }));
  } catch {
    return [];
  }
}

export async function loadCreatorPrivateMessages(threadId: number): Promise<ChatMessage[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase.rpc('load_creator_private_messages', {
      p_thread_id: threadId,
    });
    if (error) return [];
    return mapPrivateMessages(data);
  } catch {
    return [];
  }
}

export async function replyCreatorPrivateMessage(
  threadId: number,
  author: string,
  text: string
): Promise<{ ok: boolean; messageId?: number }> {
  if (!supabase) return { ok: false };
  try {
    const { data, error } = await supabase.rpc('reply_creator_private_message', {
      p_thread_id: threadId,
      p_author: author,
      p_text: text,
    });
    if (error || !data || typeof data !== 'object') return { ok: false };
    const payload = data as { ok?: boolean; message_id?: number };
    return { ok: Boolean(payload.ok), messageId: payload.message_id };
  } catch {
    return { ok: false };
  }
}

export async function setPrivateThreadClosed(threadId: number, closed: boolean): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.rpc('set_private_thread_closed', {
      p_thread_id: threadId,
      p_closed: closed,
    });
    return !error;
  } catch {
    return false;
  }
}

export async function deletePrivateThread(threadId: number): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.rpc('delete_private_thread', {
      p_thread_id: threadId,
    });
    return !error;
  } catch {
    return false;
  }
}
