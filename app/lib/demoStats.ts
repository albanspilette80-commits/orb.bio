import type { DetailedClickAnalytics } from './data/clicks';
import type { OrbFollowerEntry } from './data/follows';
import type { BookingRequest } from './types';

/** Statistiques inventées mais stables par page, pour l'aperçu ouvert depuis /about. */
export function buildDemoStats(slug: string, planetCount: number) {
  const seed = slug.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const rand = (min: number, max: number, offset = 0) =>
    min + (((seed * 31 + offset * 17) % (max - min + 1)) + (max - min + 1)) % (max - min + 1);

  const d0 = rand(24, 52, 1);
  const d1 = rand(28, 58, 2);
  const d2 = rand(22, 49, 3);
  const d3 = rand(35, 66, 4);
  const d4 = rand(30, 60, 5);
  const d5 = rand(38, 72, 6);
  const d6 = rand(48, 88, 7);
  const curr7 = d0 + d1 + d2 + d3 + d4 + d5 + d6;
  const prev7 = Math.max(80, Math.round(curr7 * (0.72 + (seed % 15) / 100)));
  const trend = Math.round(((curr7 - prev7) / prev7) * 100);
  const pageViews = curr7 * rand(3, 4, 8) + rand(40, 180, 9);

  const energyCount = rand(42, 165, 10);
  const followerCount = rand(14, 58, 11);
  const followers: OrbFollowerEntry[] = [
    { followerId: 'demo-1', slug: null, handle: '@nova.studio' },
    { followerId: 'demo-2', slug: null, handle: '@kairo.beats' },
    { followerId: 'demo-3', slug: null, handle: '@lune.visuals' },
  ];
  const subscribers = Array.from({ length: rand(8, 22, 12) }, (_, i) => ({
    email: `fan${i + 1}@exemple.orb`,
    created_at: new Date(Date.now() - i * 86_400_000).toISOString(),
  }));
  const bookings: BookingRequest[] = [
    {
      id: 'demo-bk-1',
      planetLabel: 'Booking / Collab',
      sender: 'contact@festival-nebula.fr',
      type: 'Date / Concert',
      message: 'Intéressés pour une date en juin — dispo pour en discuter ?',
      time: 'Hier',
    },
    {
      id: 'demo-bk-2',
      planetLabel: 'Booking / Collab',
      sender: '@studio.eclipse',
      type: 'Collaboration',
      message: 'Super univers visuel, partant pour un projet commun ?',
      time: 'Il y a 3j',
    },
  ];
  const planetClicks = Array.from({ length: planetCount }, (_, idx) => rand(18, 125, 20 + idx * 5));
  const analytics: DetailedClickAnalytics = {
    curr7Total: curr7,
    prev7Total: prev7,
    trendPct: trend,
    avgPerDay: Number((curr7 / 7).toFixed(1)),
    bestDayLabel: 'Sam',
    days7: [
      { dayKey: '2026-12-13', label: 'Dim', count: d0 },
      { dayKey: '2026-12-14', label: 'Lun', count: d1 },
      { dayKey: '2026-12-15', label: 'Mar', count: d2 },
      { dayKey: '2026-12-16', label: 'Mer', count: d3 },
      { dayKey: '2026-12-17', label: 'Jeu', count: d4 },
      { dayKey: '2026-12-18', label: 'Ven', count: d5 },
      { dayKey: '2026-12-19', label: 'Sam', count: d6 },
    ],
    timeSlots: [
      { id: 'night', label: 'Nuit (00h-06h)', count: Math.round(curr7 * 0.08) },
      { id: 'morning', label: 'Matin (06h-12h)', count: Math.round(curr7 * 0.17) },
      { id: 'afternoon', label: 'Après-midi (12h-18h)', count: Math.round(curr7 * 0.34) },
      { id: 'evening', label: 'Soir (18h-00h)', count: Math.round(curr7 * 0.41) },
    ],
  };
  return { pageViews, energyCount, followerCount, followers, subscribers, bookings, planetClicks, analytics };
}
