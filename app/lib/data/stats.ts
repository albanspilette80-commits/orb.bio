import { supabase } from './client';

export interface StatsPeriod {
  visits: number;
  planetVisits: number;
  linkVisits: number;
  contacts: number;
  clicks: number;
}

export interface PageStats {
  days: number;
  current: StatsPeriod;
  previous: StatsPeriod;
  /** Premier événement mesuré, ou `null` si la page n'a encore rien reçu. */
  since: string | null;
  weeklyReport: boolean;
  sources: Array<{ source: string; visits: number; contacts: number }>;
  /** Détail réservé au PRO, absent en version gratuite. */
  planets?: Record<string, { opens: number; clicks: number }>;
  daily?: Array<{ day: string; visits: number; clicks: number }>;
  hours?: number[];
}

/** Statistiques des `days` derniers jours, ou `null` si elles n'ont pas pu être lues. */
export async function loadPageStats(slug: string, days: number): Promise<PageStats | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('orb_stats', {
    p_slug: slug,
    p_days: days,
    p_tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  return error ? null : (data as PageStats);
}

export async function setWeeklyReport(slug: string, on: boolean): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.rpc('set_orb_weekly_report', { p_slug: slug, p_on: on });
  return !error;
}
