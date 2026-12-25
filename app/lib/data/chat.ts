import { supabase } from './client';

export async function loadRemoteChatMessages(
  slug: string
): Promise<Array<{ id: string; author: string; text: string; time: string; isCreator?: boolean }>> {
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
      time: new Date(String(row.created_at)).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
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
