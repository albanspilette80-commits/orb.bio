import { CACHE_TTL_MS, supabase } from './client';
import { toSlug } from '../slug';
import type { CreatorProfile, OrbPlan, Planet } from '../types';

const orbPageCache = new Map<string, { data: OrbPageRow; ts: number }>();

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
export async function loadOrbPage(slug: string, fresh = false): Promise<OrbPageRow | null> {
  if (!supabase) return null;
  const key = slug.toLowerCase();
  const isBrowser = typeof window !== 'undefined';
  if (isBrowser && !fresh) {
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

/** Crée une page ; échoue si l'adresse est déjà prise, pour ne jamais écraser une page existante. */
export async function createOrbPage(
  slug: string,
  ownerId: string | null,
  creator: CreatorProfile,
  planets: Planet[]
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase non configuré' };
  try {
    const { error } = await supabase
      .from('orb_pages')
      .insert({ slug, owner_id: ownerId, creator, planets, energy_count: 0, updated_at: new Date().toISOString() });
    return error ? { ok: false, error: error.message } : { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Erreur réseau' };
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

  try {
    const { data, error } = await supabase
      .from('orb_pages')
      .update({ owner_id: ownerId, creator, planets, updated_at: new Date().toISOString() })
      .eq('slug', slug)
      .select('slug');

    if (error) return { ok: false, error: error.message };
    if (data.length === 0) return createOrbPage(slug, ownerId, creator, planets);
    orbPageCache.delete(slug.toLowerCase());
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Erreur réseau' };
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

async function isSlugAvailable(slug: string): Promise<boolean> {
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

/** Adresse libre la plus proche d'un nom : `nom`, puis `nom-2`, `nom-3`… */
export async function findFreeSlug(name: string): Promise<string> {
  const base = toSlug(name);
  let slug = base;
  for (let suffix = 2; suffix <= 99 && !(await isSlugAvailable(slug)); suffix++) slug = `${base}-${suffix}`;
  return slug;
}

/** À appeler quand le serveur modifie la page hors de `saveOrbPage`. */
export function forgetCachedPage(slug: string) {
  orbPageCache.delete(slug.toLowerCase());
}
