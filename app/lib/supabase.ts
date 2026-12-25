import { createClient } from '@supabase/supabase-js';
import type { CreatorProfile, Planet } from '../orbitData';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://rpcnswtlatlrequxnmih.supabase.co';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_TnmDX-_sSdcQpmP835G7Hw_ycdml14B';

export const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

const CACHE_TTL_MS = 60_000;
const orbPageCache = new Map<string, { data: OrbPageRow; ts: number }>();
const planetClicksCache = new Map<string, { data: Record<string, number>; ts: number }>();

export type OrbPlan = 'free' | 'trial' | 'pro';

export interface OrbPageRow {
  slug: string;
  owner_id: string | null;
  creator: CreatorProfile;
  planets: Planet[];
  energy_count: number;
  page_views?: number;
  plan?: OrbPlan;
  login_count?: number;
  trial_started_at?: string | null;
  trial_ends_at?: string | null;
  trial_offer_shown?: boolean;
  trial_expired_shown?: boolean;
  updated_at: string;
}

/** Renvoie `null` si la page n'existe pas ; lève une erreur si elle n'a pas pu être lue. */
export async function loadOrbPage(slug: string): Promise<OrbPageRow | null> {
  if (!supabase) return null;
  const key = slug.toLowerCase();
  const isBrowser = typeof window !== 'undefined';
  if (isBrowser) {
    const cached = orbPageCache.get(key);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      return cached.data;
    }
  }
  const { data, error } = await supabase
    .from('orb_pages')
    .select(
      'slug, owner_id, creator, planets, energy_count, page_views, plan, login_count, trial_started_at, trial_ends_at, trial_offer_shown, trial_expired_shown, updated_at'
    )
    .eq('slug', key)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;
  const row = data as OrbPageRow;
  if (isBrowser) {
    orbPageCache.set(key, { data: row, ts: Date.now() });
  }
  return row;
}

export async function getUserOwnedSlug(userId: string): Promise<string | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('orb_pages')
      .select('slug')
      .eq('owner_id', userId)
      .maybeSingle();
    if (error || !data) return null;
    return data.slug as string;
  } catch {
    return null;
  }
}

/** Met à jour la page, ou la crée. Le compteur d'énergie appartient à `send_page_energy` : on n'y touche pas. */
export async function saveOrbPage(
  slug: string,
  ownerId: string | null,
  creator: CreatorProfile,
  planets: Planet[]
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase non configuré' };

  const values = { owner_id: ownerId, creator, planets, updated_at: new Date().toISOString() };
  try {
    const updated = await supabase.from('orb_pages').update(values).eq('slug', slug).select('slug');
    let error = updated.error;
    if (!error && updated.data?.length === 0) {
      ({ error } = await supabase.from('orb_pages').insert({ slug, energy_count: 0, ...values }));
    }

    if (error) return { ok: false, error: error.message };
    orbPageCache.delete(slug.toLowerCase());
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Erreur réseau' };
  }
}

export async function loadPlanetClicks(slug: string): Promise<Record<string, number>> {
  if (!supabase) return {};
  const key = slug.toLowerCase();
  const isBrowser = typeof window !== 'undefined';
  if (isBrowser) {
    const cached = planetClicksCache.get(key);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      return cached.data;
    }
  }
  try {
    const { data, error } = await supabase
      .from('planet_clicks')
      .select('planet_id, clicks')
      .eq('slug', key);

    if (error || !data) return {};
    const map: Record<string, number> = {};
    for (const row of data) {
      map[row.planet_id] = row.clicks;
    }
    if (isBrowser) {
      planetClicksCache.set(key, { data: map, ts: Date.now() });
    }
    return map;
  } catch {
    return {};
  }
}

export async function recordPlanetClick(slug: string, planetId: string): Promise<number | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.rpc('increment_planet_click', {
      p_slug: slug,
      p_planet_id: planetId,
    });
    if (error) return null;
    return typeof data === 'number' ? data : null;
  } catch {
    return null;
  }
}

export async function recordPageEnergy(
  slug: string,
  voterKey: string
): Promise<{ ok: boolean; alreadyVoted: boolean; energyCount: number | null }> {
  if (!supabase) return { ok: false, alreadyVoted: false, energyCount: null };
  try {
    const { data, error } = await supabase.rpc('send_page_energy', {
      p_slug: slug,
      p_voter_key: voterKey,
    });
    if (error || !data || typeof data !== 'object') {
      return { ok: false, alreadyVoted: false, energyCount: null };
    }
    const payload = data as { ok?: boolean; already_voted?: boolean; energy_count?: number };
    return {
      ok: Boolean(payload.ok),
      alreadyVoted: Boolean(payload.already_voted),
      energyCount: typeof payload.energy_count === 'number' ? payload.energy_count : null,
    };
  } catch {
    return { ok: false, alreadyVoted: false, energyCount: null };
  }
}

let publicPagesCache: {
  data: Array<{ slug: string; creator: CreatorProfile; planets: Planet[] }>;
  ts: number;
} | null = null;

export async function listPublicOrbPages(): Promise<
  Array<{ slug: string; creator: CreatorProfile; planets: Planet[] }>
> {
  if (!supabase) return [];
  const isBrowser = typeof window !== 'undefined';
  if (isBrowser && publicPagesCache && Date.now() - publicPagesCache.ts < CACHE_TTL_MS) {
    return publicPagesCache.data;
  }
  try {
    const { data, error } = await supabase
      .from('orb_pages')
      .select('slug, creator, planets')
      .order('updated_at', { ascending: false })
      .limit(50);

    if (error || !data) return [];
    const rows = data
      .filter((row) => row.slug && row.creator)
      .map((row) => ({
        slug: row.slug as string,
        creator: row.creator as CreatorProfile,
        planets: Array.isArray(row.planets) ? (row.planets as Planet[]) : [],
      }));
    if (isBrowser) {
      publicPagesCache = { data: rows, ts: Date.now() };
    }
    return rows;
  } catch {
    return [];
  }
}

export async function recordPageView(slug: string): Promise<number | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.rpc('record_page_view', {
      p_slug: slug,
    });
    if (error) return null;
    return typeof data === 'number' ? data : null;
  } catch {
    return null;
  }
}

export interface CreatorLoginStatus {
  found: boolean;
  plan?: OrbPlan;
  login_count?: number;
  trial_started_at?: string | null;
  trial_ends_at?: string | null;
  trial_offer_shown?: boolean;
  trial_expired_shown?: boolean;
  expired_now?: boolean;
}

export async function trackCreatorLogin(slug: string): Promise<CreatorLoginStatus | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.rpc('track_creator_login', {
      p_slug: slug,
    });
    if (error || !data || typeof data !== 'object') return null;
    orbPageCache.delete(slug.toLowerCase());
    return data as CreatorLoginStatus;
  } catch {
    return null;
  }
}

export async function activateProTrial(slug: string): Promise<{
  ok: boolean;
  plan?: OrbPlan;
  trial_ends_at?: string | null;
}> {
  if (!supabase) return { ok: false };
  try {
    const { data, error } = await supabase.rpc('activate_pro_trial', {
      p_slug: slug,
    });
    if (error || !data || typeof data !== 'object') return { ok: false };
    orbPageCache.delete(slug.toLowerCase());
    const d = data as { ok?: boolean; plan?: OrbPlan; trial_ends_at?: string | null };
    return { ok: Boolean(d.ok), plan: d.plan, trial_ends_at: d.trial_ends_at };
  } catch {
    return { ok: false };
  }
}

export async function dismissProBanner(slug: string, kind: 'offer' | 'expired'): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.rpc('dismiss_pro_banner', {
      p_slug: slug,
      p_kind: kind,
    });
    orbPageCache.delete(slug.toLowerCase());
  } catch {
    // Ignore
  }
}

export interface DetailedClickAnalytics {
  days7: Array<{ dayKey: string; label: string; count: number }>;
  prev7Total: number;
  curr7Total: number;
  trendPct: number | null;
  timeSlots: Array<{ id: string; label: string; count: number }>;
  bestDayLabel: string | null;
  avgPerDay: number;
}

export async function loadDetailedClickAnalytics(slug: string): Promise<DetailedClickAnalytics> {
  const days7: Array<{ dayKey: string; label: string; count: number }> = [];
  const now = new Date();
  const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days7.push({ dayKey: key, label: dayNames[d.getDay()], count: 0 });
  }
  const timeSlots = [
    { id: 'morning', label: 'Matin (6h-12h)', count: 0 },
    { id: 'afternoon', label: 'Après-midi (12h-18h)', count: 0 },
    { id: 'evening', label: 'Soirée (18h-00h)', count: 0 },
    { id: 'night', label: 'Nuit (00h-6h)', count: 0 },
  ];
  const empty: DetailedClickAnalytics = {
    days7,
    prev7Total: 0,
    curr7Total: 0,
    trendPct: null,
    timeSlots,
    bestDayLabel: null,
    avgPerDay: 0,
  };
  if (!supabase) return empty;
  try {
    const since14 = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString();
    const cutoff7 = now.getTime() - 7 * 24 * 60 * 60 * 1000;
    const { data, error } = await supabase
      .from('orb_click_events')
      .select('created_at')
      .eq('slug', slug.toLowerCase())
      .gte('created_at', since14)
      .limit(2000);
    if (error || !data) return empty;

    const countMap = new Map<string, number>();
    let prev7Total = 0;
    let curr7Total = 0;
    for (const row of data) {
      const dt = new Date(String(row.created_at));
      const ts = dt.getTime();
      if (ts >= cutoff7) {
        curr7Total++;
        const k = dt.toISOString().slice(0, 10);
        countMap.set(k, (countMap.get(k) || 0) + 1);
        const hr = dt.getHours();
        if (hr >= 6 && hr < 12) timeSlots[0].count++;
        else if (hr >= 12 && hr < 18) timeSlots[1].count++;
        else if (hr >= 18) timeSlots[2].count++;
        else timeSlots[3].count++;
      } else {
        prev7Total++;
      }
    }
    const filledDays = days7.map((d) => ({ ...d, count: countMap.get(d.dayKey) || 0 }));
    const best = [...filledDays].sort((a, b) => b.count - a.count)[0];
    const trendPct =
      prev7Total > 0 ? Math.round(((curr7Total - prev7Total) / prev7Total) * 100) : curr7Total > 0 ? 100 : null;

    return {
      days7: filledDays,
      prev7Total,
      curr7Total,
      trendPct,
      timeSlots,
      bestDayLabel: best && best.count > 0 ? `${best.label} (${best.count})` : null,
      avgPerDay: Number((curr7Total / 7).toFixed(1)),
    };
  } catch {
    return empty;
  }
}

export async function loadFollowedSlugs(userId: string): Promise<string[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('orb_follows')
      .select('target_slug')
      .eq('follower_id', userId);
    if (error || !data) return [];
    return data.map((r) => String(r.target_slug).toLowerCase());
  } catch {
    return [];
  }
}

export async function toggleFollowSlug(
  userId: string,
  targetSlug: string,
  shouldFollow: boolean
): Promise<boolean> {
  if (!supabase) return false;
  const slug = targetSlug.toLowerCase();
  try {
    if (shouldFollow) {
      const { error } = await supabase
        .from('orb_follows')
        .upsert({ follower_id: userId, target_slug: slug }, { onConflict: 'follower_id,target_slug' });
      return !error;
    } else {
      const { error } = await supabase
        .from('orb_follows')
        .delete()
        .eq('follower_id', userId)
        .eq('target_slug', slug);
      return !error;
    }
  } catch {
    return false;
  }
}

export async function loadFollowerCount(targetSlug: string): Promise<number> {
  if (!supabase) return 0;
  try {
    const { count, error } = await supabase
      .from('orb_follows')
      .select('follower_id', { count: 'exact', head: true })
      .eq('target_slug', targetSlug.toLowerCase());
    if (error || typeof count !== 'number') return 0;
    return count;
  } catch {
    return 0;
  }
}

export interface OrbFollowerEntry {
  followerId: string;
  slug: string | null;
  handle: string;
  avatarUrl?: string;
  createdAt?: string;
}

export async function loadFollowersOfSlug(targetSlug: string): Promise<OrbFollowerEntry[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('orb_follows')
      .select('follower_id, created_at')
      .eq('target_slug', targetSlug.toLowerCase())
      .order('created_at', { ascending: false })
      .limit(100);
    if (error || !data || data.length === 0) return [];

    const followerIds = Array.from(new Set(data.map((r) => String(r.follower_id))));
    const { data: pages } = await supabase
      .from('orb_pages')
      .select('owner_id, slug, creator')
      .in('owner_id', followerIds);

    const byOwner = new Map<string, { slug: string; handle: string; avatarUrl?: string }>();
    for (const row of pages || []) {
      if (!row.owner_id) continue;
      const c = row.creator as { handle?: string; avatarUrl?: string } | null;
      byOwner.set(String(row.owner_id), {
        slug: String(row.slug),
        handle: c?.handle || String(row.slug),
        avatarUrl: c?.avatarUrl || undefined,
      });
    }

    return data.map((r) => {
      const fid = String(r.follower_id);
      const profile = byOwner.get(fid);
      return {
        followerId: fid,
        slug: profile?.slug ?? null,
        handle: profile?.handle ?? 'Explorateur ORB.bio',
        avatarUrl: profile?.avatarUrl,
        createdAt: r.created_at ? String(r.created_at) : undefined,
      };
    });
  } catch {
    return [];
  }
}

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

export async function uploadOrbMedia(
  userId: string,
  file: File,
  folder: 'avatars' | 'audio'
): Promise<{ url?: string; error?: string }> {
  if (!supabase) return { error: 'Supabase non configuré' };
  try {
    const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
    const path = `${userId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from('orb-media').upload(path, file, {
      cacheControl: '31536000',
      upsert: false,
      contentType: file.type || undefined,
    });
    if (error) return { error: error.message };
    const { data } = supabase.storage.from('orb-media').getPublicUrl(path);
    return { url: data.publicUrl };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Erreur upload' };
  }
}

export async function loadRemoteChatMessages(
  slug: string
): Promise<Array<{ id: string; author: string; text: string; time: string; isCreator?: boolean }>> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('orb_chat_messages')
      .select('id, author, text, is_creator, created_at')
      .eq('slug', slug.toLowerCase())
      .order('created_at', { ascending: true })
      .limit(60);
    if (error || !data) return [];
    return data.map((row) => ({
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

export async function loadRemoteBookings(
  slug: string
): Promise<
  Array<{ id: string; planetLabel: string; sender: string; type: string; message: string; time: string }>
> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('orb_bookings')
      .select('id, planet_label, sender, type, message, created_at')
      .eq('slug', slug.toLowerCase())
      .order('created_at', { ascending: false })
      .limit(50);
    if (error || !data) return [];
    return data.map((row) => ({
      id: `db-${row.id}`,
      planetLabel: String(row.planet_label || ''),
      sender: String(row.sender),
      type: String(row.type || 'Booking'),
      message: String(row.message),
      time: new Date(String(row.created_at)).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }));
  } catch {
    return [];
  }
}

export async function postRemoteBooking(
  slug: string,
  planetLabel: string,
  sender: string,
  type: string,
  message: string
): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('orb_bookings').insert({
      slug: slug.toLowerCase(),
      planet_label: planetLabel,
      sender,
      type,
      message,
    });
  } catch {
    // Ignore
  }
}

export async function deleteRemoteBooking(bookingId: string): Promise<void> {
  if (!supabase || !bookingId.startsWith('db-')) return;
  const numericId = Number(bookingId.replace('db-', ''));
  if (!Number.isFinite(numericId)) return;
  try {
    await supabase.from('orb_bookings').delete().eq('id', numericId);
  } catch {
    // Ignore
  }
}

export async function isSlugAvailable(slug: string): Promise<boolean> {
  if (!supabase) return true;
  try {
    const { data, error } = await supabase
      .from('orb_pages')
      .select('slug')
      .eq('slug', slug.toLowerCase())
      .maybeSingle();
    if (error) return true;
    return !data;
  } catch {
    return true;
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

export async function deleteMyOrbAccount(): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase non configuré' };
  try {
    const { data, error } = await supabase.rpc('delete_my_orb_account');
    if (error) {
      return { ok: false, error: error.message || 'Erreur suppression' };
    }
    if (data && typeof data === 'object' && 'ok' in data && (data as { ok?: boolean }).ok === false) {
      return { ok: false, error: (data as { error?: string }).error || 'Erreur suppression' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Erreur réseau' };
  }
}

export async function downgradeMyOrbPlan(slug: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase non configuré' };
  try {
    const { data, error } = await supabase.rpc('downgrade_my_orb_plan', { p_slug: slug });
    if (error || !data || typeof data !== 'object') {
      return { ok: false, error: error?.message || 'Erreur changement de plan' };
    }
    orbPageCache.delete(slug.toLowerCase());
    const res = data as { ok?: boolean; error?: string };
    return { ok: Boolean(res.ok), error: res.error };
  } catch {
    return { ok: false, error: 'Erreur réseau' };
  }
}
