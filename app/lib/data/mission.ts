import { supabase } from './client';

export async function joinCreatorMission(
  slug: string,
  email: string
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase non configuré' };
  try {
    const { data, error } = await supabase.rpc('join_creator_mission', {
      p_slug: slug,
      p_email: email,
    });
    if (error || !data || typeof data !== 'object') {
      return { ok: false, error: error?.message || 'Erreur réseau' };
    }
    const res = data as { ok?: boolean; error?: string };
    return { ok: Boolean(res.ok), error: res.error };
  } catch {
    return { ok: false, error: 'Erreur réseau' };
  }
}

export async function loadMissionSubscribers(
  slug: string
): Promise<Array<{ email: string; created_at: string }>> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('orb_mission_subscribers')
      .select('email, created_at')
      .eq('slug', slug.toLowerCase())
      .order('created_at', { ascending: false })
      .limit(500);
    if (error || !data) return [];
    return data as Array<{ email: string; created_at: string }>;
  } catch {
    return [];
  }
}
