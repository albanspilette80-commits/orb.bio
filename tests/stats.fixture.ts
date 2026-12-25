import type { PageStats } from '../app/lib/data/stats';

const period = { visits: 40, planetVisits: 30, linkVisits: 12, contacts: 2, clicks: 15 };

export const STATS: PageStats = {
  days: 7,
  current: period,
  previous: { ...period, visits: 20 },
  since: '2026-06-01T00:00:00Z',
  weeklyReport: true,
  sources: [],
};
