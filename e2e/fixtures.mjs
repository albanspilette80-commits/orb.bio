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
  creator: { shortName: slug.slice(0, 3).toUpperCase(), handle: `@${slug}`, bio: `Bio de ${slug}`, profileUrl: `orb.bio/${slug}`, ...creator },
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
  page('libre', FAN_ID, 'free', { bio: 'Beatmaker et DJ', profileUrl: 'https://orb.bio/libre' }, demoPlanets.slice(0, 2)),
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
    { id: 1, slug: 'demo', planet_label: 'Collab', sender: 'Festival · contact@example.test', type: 'Concert / Live', message: 'Dispo en juillet ?', created_at: '2026-06-14T09:00:00.000Z' },
  ],
  orb_follows: [{ follower_id: FAN_ID, target_slug: 'demo', created_at: '2026-06-10T09:00:00.000Z' }],
  orb_mission_subscribers: [{ slug: 'demo', email: 'fan@example.test', created_at: '2026-06-11T09:00:00.000Z' }],
  orb_click_events: [
    ...Array.from({ length: 9 }, (_, i) => ({ slug: 'demo', created_at: `2026-06-${10 + (i % 5)}T${10 + i}:30:00.000Z` })),
    ...Array.from({ length: 4 }, (_, i) => ({ slug: 'demo', created_at: `2026-06-0${3 + i}T15:00:00.000Z` })),
  ],
};
