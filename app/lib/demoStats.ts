import type { OrbFollowerEntry } from './data/follows';
import type { PageStats, StatsPeriod } from './data/stats';
import type { BookingRequest, Planet } from './types';

/** Part des visites selon l'heure, avec un pic en soirée. */
const HOUR_WEIGHTS = [2, 1, 0, 0, 0, 0, 1, 2, 4, 4, 3, 4, 7, 6, 4, 4, 5, 7, 9, 12, 14, 13, 9, 5];

/** Statistiques inventées mais stables par page, pour l'aperçu ouvert depuis /about. */
export function buildDemoStats(slug: string, planets: Planet[], days: number) {
  const seed = slug.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const rand = (min: number, max: number, offset = 0) => min + ((seed * 31 + offset * 17) % (max - min + 1));

  const daily = Array.from({ length: days }, (_, i) => {
    const visits = rand(48, 110, i * 7);
    const day = new Date(Date.now() - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10);
    return { day, visits, clicks: Math.round(visits * 0.46) };
  });
  const visits = daily.reduce((sum, d) => sum + d.visits, 0);
  const share = (ratio: number) => Math.round(visits * ratio);
  const current: StatsPeriod = {
    visits,
    planetVisits: share(0.71),
    linkVisits: share(0.38),
    contacts: share(0.03),
    clicks: daily.reduce((sum, d) => sum + d.clicks, 0),
  };
  const stats: PageStats = {
    days,
    current,
    previous: { ...current, visits: share(0.82), clicks: share(0.35), contacts: share(0.02) },
    since: daily[0].day,
    weeklyReport: true,
    sources: [
      { source: 'instagram', visits: share(0.46), contacts: share(0.012) },
      { source: 'tiktok', visits: share(0.27), contacts: share(0.004) },
      { source: 'qr', visits: share(0.15), contacts: share(0.013) },
      { source: 'direct', visits: share(0.12), contacts: share(0.001) },
    ],
    planets: Object.fromEntries(
      planets.map(({ id }, idx) => {
        const opens = share(0.5 / (idx + 1.4));
        return [id, { opens, clicks: Math.round(opens * 0.55) }];
      })
    ),
    daily,
    hours: HOUR_WEIGHTS.map((weight) => share(weight / 116)),
  };

  const followers: OrbFollowerEntry[] = [
    { followerId: 'demo-1', slug: null, handle: '@nova.studio' },
    { followerId: 'demo-2', slug: null, handle: '@kairo.beats' },
    { followerId: 'demo-3', slug: null, handle: '@lune.visuals' },
  ];
  const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
  const subscribers = Array.from({ length: rand(8, 22, 12) }, (_, i) => ({
    email: `fan${i + 1}@exemple.orb`,
    created_at: daysAgo(i),
  }));
  const bookings: BookingRequest[] = [
    {
      id: 'demo-bk-1',
      planetLabel: 'Booking / Collab',
      sender: 'Festival Nebula · contact@festival-nebula.example',
      type: 'Concert / Live',
      message: 'Intéressés pour une date en juin — dispo pour en discuter ?',
      createdAt: daysAgo(1),
      city: 'Bruxelles',
      budget: '1 500 €',
      status: 'new',
    },
    {
      id: 'demo-bk-2',
      planetLabel: 'Booking / Collab',
      sender: 'Studio Éclipse · @studio.eclipse',
      type: 'Collab / Feat',
      message: 'Super univers visuel, partant pour un projet commun ?',
      createdAt: daysAgo(3),
      status: 'done',
    },
  ];
  return {
    stats,
    pageViews: visits * 4,
    energyCount: rand(42, 165, 10),
    followerCount: rand(14, 58, 11),
    followers,
    subscribers,
    bookings,
  };
}
