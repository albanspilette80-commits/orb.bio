import { expect, it, vi } from 'vitest';
import { buildAdvice } from '../app/lib/advice';
import { INITIAL_PLANETS } from '../app/lib/defaults';
import { isValidUnsubscribe, unsubscribeUrl } from '../app/lib/server/mail';
import { detectSource } from '../app/lib/source';
import { buildWeeklyReport } from '../app/lib/weeklyReport';
import { STATS } from './stats.fixture';

it('finds where a visit comes from', () => {
  expect(detectSource('?s=TikTok', 'https://l.instagram.com/', 'orb.test')).toBe('tiktok');
  expect(detectSource('', 'https://l.instagram.com/?u=x', 'orb.test')).toBe('instagram');
  expect(detectSource('', 'https://www.google.be/', 'orb.test')).toBe('google');
  expect(detectSource('', 'https://blog.test/article', 'orb.test')).toBe('blog.test');
  expect(detectSource('', 'https://orb.test/about', 'orb.test')).toBe('direct');
  expect(detectSource('?s=<script>', '', 'orb.test')).toBe('direct');
});

it('suggests changes from the figures and applies them', () => {
  const [first, second, third, fourth] = INITIAL_PLANETS;
  const planets = {
    [first.id]: { opens: 5, clicks: 4 },
    [second.id]: { opens: 25, clicks: 1 },
    [third.id]: { opens: 2, clicks: 1 },
  };
  const [feature, links, hide] = buildAdvice(INITIAL_PLANETS, { ...STATS, planets });
  expect(feature.apply!(INITIAL_PLANETS).filter((p) => p.isFeatured).map((p) => p.id)).toEqual([second.id]);
  expect(links.text).toContain(second.label);
  expect(hide.apply!(INITIAL_PLANETS).filter((p) => !p.active).map((p) => p.id)).toEqual([fourth.id]);
});

it('gives no figures-based advice on too few visits', () => {
  const quiet = { ...STATS, planets: {}, current: { ...STATS.current, visits: 3 } };
  expect(buildAdvice(INITIAL_PLANETS, quiet).map((a) => a.id)).toEqual(['share']);
});

it('sums up the week for a creator on trial', () => {
  const lines = buildWeeklyReport(
    {
      slug: 'zoe', email: 'zoe@example.test', handle: '@zoe', plan: 'trial', trial_ends_at: '2026-06-20T00:00:00Z',
      stats: STATS.current, previous: STATS.previous, top_planet: 'Album', top_source: 'qr', pending_bookings: 1,
    },
    Date.parse('2026-06-15T00:00:00Z')
  );
  expect(lines[0]).toBe('1 demande attend ta réponse.');
  expect(lines[1]).toBe('40 visites (+100 % par rapport à la semaine d’avant), 15 clics vers tes liens et 2 contacts.');
  expect(lines.at(-1)).toContain('5 jours d’essai PRO');
});

it('only accepts unsubscribe links signed for that person', () => {
  vi.stubEnv('CRON_SECRET', 'secret');
  const params = new URL(unsubscribeUrl('crew', 'zoe', 'fan@example.test')).searchParams;
  const sig = params.get('sig')!;
  expect(isValidUnsubscribe('crew', 'zoe', 'fan@example.test', sig)).toBe(true);
  expect(isValidUnsubscribe('crew', 'zoe', 'other@example.test', sig)).toBe(false);
  vi.stubEnv('CRON_SECRET', '');
  expect(isValidUnsubscribe('crew', 'zoe', 'fan@example.test', sig)).toBe(false);
});
