import type { StatsPeriod } from './data/stats';
import { sourceLabel } from './source';
import type { OrbPlan } from './types';

/** Une ligne de la fonction SQL `orb_weekly_reports`. */
export interface WeeklyReportRow {
  slug: string;
  email: string;
  handle: string;
  plan: OrbPlan;
  trial_ends_at: string | null;
  stats: StatsPeriod;
  previous: StatsPeriod;
  top_planet: string | null;
  top_source: string | null;
  pending_bookings: number;
}

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n > 1 ? many : one}`;

/** Paragraphes du bilan du lundi, du plus important au plus accessoire. */
export function buildWeeklyReport(row: WeeklyReportRow, now: number): string[] {
  const { stats, previous } = row;
  const trend = previous.visits > 0 ? Math.round(((stats.visits - previous.visits) / previous.visits) * 100) : null;
  const trialDays = row.plan === 'trial' && row.trial_ends_at ? Math.ceil((Date.parse(row.trial_ends_at) - now) / 86_400_000) : 0;
  return [
    row.pending_bookings > 0 && `${count(row.pending_bookings, 'demande attend', 'demandes attendent')} ta réponse.`,
    `${count(stats.visits, 'visite')}${trend === null ? '' : ` (${trend > 0 ? '+' : ''}${trend} % par rapport à la semaine d’avant)`}, ${count(stats.clicks, 'clic')} vers tes liens et ${count(stats.contacts, 'contact')}.`,
    row.top_planet && `Ta planète la plus ouverte : ${row.top_planet}.`,
    row.top_source && row.top_source !== 'direct' && `Ta première source de visites : ${sourceLabel(row.top_source)}.`,
    trialDays > 0 && trialDays <= 10 && `Il te reste ${count(trialDays, 'jour')} d’essai PRO. T’abonner maintenant ne te les fait pas perdre.`,
  ].filter((line): line is string => Boolean(line));
}
