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
