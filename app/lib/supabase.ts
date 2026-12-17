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
  try {
    const { data, error } = await supabase
      .from('orb_pages')
      .select(
        'slug, owner_id, creator, planets, energy_count, page_views, plan, login_count, trial_started_at, trial_ends_at, trial_offer_shown, trial_expired_shown, updated_at'
      )
      .eq('slug', key)
      .maybeSingle();

    if (error || !data) return null;
    const row = data as OrbPageRow;
    if (isBrowser) {
      orbPageCache.set(key, { data: row, ts: Date.now() });
    }
    return row;
  } catch {
    return null;
  }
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

export async function saveOrbPage(
  slug: string,
  ownerId: string,
  creator: CreatorProfile,
  planets: Planet[],
  energyCount: number
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase non configuré' };

  try {
    const { error } = await supabase.from('orb_pages').upsert(
      {
        slug,
        owner_id: ownerId,
        creator,
        planets,
        energy_count: energyCount,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'slug' }
    );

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

export async function loadClickHistory7Days(
  slug: string
): Promise<Array<{ dayKey: string; label: string; count: number }>> {
  const days: Array<{ dayKey: string; label: string; count: number }> = [];
  const now = new Date();
  const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({ dayKey: key, label: dayNames[d.getDay()], count: 0 });
  }
  if (!supabase) return days;
  try {
    const since = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase
      .from('orb_click_events')
      .select('created_at')
      .eq('slug', slug.toLowerCase())
      .gte('created_at', since)
      .limit(1000);
    if (error || !data) return days;
    const countMap = new Map<string, number>();
    for (const row of data) {
      const k = String(row.created_at).slice(0, 10);
      countMap.set(k, (countMap.get(k) || 0) + 1);
    }
    return days.map((d) => ({ ...d, count: countMap.get(d.dayKey) || 0 }));
  } catch {
    return days;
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
