import { CACHE_TTL_MS, supabase } from './client';

const planetClicksCache = new Map<string, { data: Record<string, number>; ts: number }>();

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
