/** Données factices partagées par le faux Supabase et les tests Playwright. */
export const APP_PORT = 3100;
export const SUPABASE_PORT = 54399;
export const NOW = '2026-06-15T12:00:00.000Z';

const OWNER_ID = '11111111-1111-4111-8111-111111111111';
const FAN_ID = '22222222-2222-4222-8222-222222222222';
const ADMIN_ID = '33333333-3333-4333-8333-333333333333';

export const USERS = {
  owner: { id: OWNER_ID, email: 'owner@example.test' },
  fan: { id: FAN_ID, email: 'fan@example.test' },
  admin: { id: ADMIN_ID, email: 'binos.spilette@gmail.com' },
};

const planet = (id, label, patch = {}) => ({
  id,
  label,
  category: 'Musique',
  subtitle: `Description ${label}`,
  orbitPercent: 60,
  orbitShape: 'circle',
  orbitTilt: 0,
  angle: 0.4,
  speed: 0, // planètes immobiles : captures reproductibles
  theme: 'emerald',
  url: `https://example.test/${id}`,
  ctaText: `Ouvrir ${label}`,
  clicks: 0,
  active: true,
  previewTitle: `Aperçu ${label}`,
  previewStats: 'Disponible',
  badgeColor: '#34d399',
  ...patch,
});

const demoPlanets = [
  planet('streaming', 'Streaming', {
    orbitPercent: 54,
    planetEffect: 'saturn',
    links: [
      { id: 'l1', label: 'Spotify', url: 'https://open.spotify.com/artist/1' },
      { id: 'l2', label: 'Deezer', url: 'https://deezer.com/artist/2' },
    ],
  }),
  planet('clips', 'Clips', { theme: 'crimson', orbitShape: 'oval', orbitTilt: -24, orbitPercent: 64, angle: 2.1, badgeColor: '#fb7185', isFeatured: true }),
  planet('secret', 'Bonus', { theme: 'eclipse', orbitShape: 'electron', orbitTilt: -34, orbitPercent: 74, angle: 3.9, secretCode: 'lune', secretHint: 'Astre de la nuit' }),
  planet('booking', 'Collab', {
    theme: 'royal', orbitShape: 'comet', orbitTilt: -30, orbitPercent: 84, angle: 5.2, badgeColor: '#c084fc', isBooking: true,
    tourDates: [{ id: 'td1', date: '20 Juin', city: 'Bruxelles', venue: 'Botanique', ticketUrl: 'https://example.test/t', soldOut: false }],
  }),
  planet('merch', 'Boutique', { theme: 'amber', category: 'Boutique', orbitPercent: 96, angle: 1.2, badgeColor: '#fbbf24', releaseDate: '2026-06-20T18:00:00.000Z' }),
];

const page = (slug, ownerId, plan, creator, planets, patch = {}) => ({
  slug,
  owner_id: ownerId,
  creator: { shortName: slug.slice(0, 3).toUpperCase(), handle: `@${slug}`, bio: `Bio de ${slug}`, ...creator },
  planets,
  energy_count: 12,
  page_views: 340,
  plan,
  login_count: 3,
  trial_started_at: null,
  trial_ends_at: null,
  trial_offer_shown: true,
  trial_expired_shown: true,
  updated_at: NOW,
  ...patch,
});

export const PAGES = [
  page('demo', OWNER_ID, 'pro', {
    spaceTheme: 'nebula',
    starShape: 'saturn',
    bpm: 100,
    dailyNote: 'Nouveau single disponible',
    epk: { pressBio: 'Bio presse', keyStats: ['1M streams'], bookingEmail: 'booking@example.test' },
    satellites: [{ id: 's1', label: '@libre', shortName: 'LIB', slug: 'libre', color: '#38bdf8' }],
  }, demoPlanets),
  page('libre', FAN_ID, 'free', { bio: 'Beatmaker et DJ' }, demoPlanets.slice(0, 2)),
];

export const PLANET_CLICKS = { demo: { streaming: 40, clips: 25, secret: 10, booking: 5, merch: 20 } };

export const TABLES = {
  orb_chat_messages: [
    { id: 1, slug: 'demo', author: 'Nova', text: 'Hâte du concert !', is_creator: false, created_at: '2026-06-15T10:00:00.000Z' },
    { id: 2, slug: 'demo', author: '@demo', text: 'Merci à tous', is_creator: true, created_at: '2026-06-15T10:05:00.000Z' },
    ...Array.from({ length: 61 }, (_, i) => ({
      id: 10 + i, slug: 'libre', author: 'Nova', text: `Message ${i + 1}`, is_creator: false, created_at: new Date(Date.parse('2026-06-14T10:00:00.000Z') + i * 60_000).toISOString(),
    })),
  ],
  orb_bookings: [
    { id: 1, slug: 'demo', planet_label: 'Collab', sender: 'Festival · contact@example.test', type: 'Concert / Live', message: 'Dispo en juillet ?', event_date: '2026-07-18', city: 'Liège', budget: '900 €', status: 'new', created_at: '2026-06-14T09:00:00.000Z' },
  ],
  orb_follows: [{ follower_id: FAN_ID, target_slug: 'demo', created_at: '2026-06-10T09:00:00.000Z' }],
  orb_mission_subscribers: [{ slug: 'demo', email: 'fan@example.test', created_at: '2026-06-11T09:00:00.000Z' }],
};

export const STATS = {
  days: 7,
  current: { visits: 128, planetVisits: 90, linkVisits: 46, contacts: 5, clicks: 61 },
  previous: { visits: 97, planetVisits: 70, linkVisits: 40, contacts: 6, clicks: 48 },
  since: '2026-05-01T00:00:00.000Z',
  weeklyReport: true,
  sources: [
    { source: 'instagram', visits: 64, contacts: 3 },
    { source: 'qr', visits: 38, contacts: 2 },
    { source: 'direct', visits: 26, contacts: 0 },
  ],
  planets: { streaming: { opens: 52, clicks: 40 }, clips: { opens: 31, clicks: 15 }, booking: { opens: 12, clicks: 6 }, merch: { opens: 9, clicks: 0 } },
  daily: [12, 15, 11, 22, 19, 21, 28].map((visits, i) => ({ day: `2026-06-${9 + i}`.replace('-9', '-09'), visits, clicks: Math.round(visits / 2) })),
  hours: Array.from({ length: 24 }, (_, hour) => (hour < 8 ? 0 : hour === 19 ? 20 : hour % 7)),
};
