import { expect, it } from 'vitest';
import { buildReminderIcs, buildReplyUrl, buildVCard } from '../app/lib/contact';
import { CREATOR, INITIAL_PLANETS } from '../app/lib/defaults';
import { parseAudioTracks, parseAvatarUrls } from '../app/lib/media';
import { buildStatsCsv } from '../app/lib/reports';
import { pageAddress } from '../app/lib/site';
import { slugify, toInitials } from '../app/lib/slug';
import { STATS } from './stats.fixture';

it('builds the stats report', () => {
  const planets = INITIAL_PLANETS.slice(0, 2).map((p, i) => ({ ...p, clicks: i * 3 + 1 }));
  const lines = buildStatsCsv({
    slug: 'demo',
    handle: 'Dé"mo',
    planets,
    pageViews: 10,
    followerCount: 2,
    energyCount: 3,
    bookingCount: 1,
    stats: {
      ...STATS,
      sources: [{ source: 'qr', visits: 4, contacts: 1 }],
      daily: [{ day: '2026-06-15', visits: 5, clicks: 2 }],
    },
    now: new Date(2026, 5, 15),
  }).split('\r\n');
  expect(lines[0]).toBe('\uFEFF"RAPPORT ANALYTICS ORB";"Dé""mo";"Généré le 15/06/2026"');
  expect(lines).toContain('"Taux de clic (CTR)";"50.0 %"');
  expect(lines).toContain('1;"YouTube";"Vidéo";4;"80.0 %";"Active";"https://youtube.com"');
  expect(lines).toContain('"QR code";4;1');
  expect(lines.at(-1)).toBe('"2026-06-15";5;2');
});

it('builds a contact card with escaped fields', () => {
  const card = buildVCard({ ...CREATOR, handle: '@Zoé B', vcard: { fullName: 'Zoé; B', phone: '0102' } }, 'zoe');
  expect(card.fileName).toBe('zob.vcf');
  expect(card.content).toContain('FN:Zoé\\; B');
  expect(card.content).toContain('TEL;TYPE=CELL,VOICE:0102');
  expect(card.content).not.toContain('ADR');
});

it('builds a release reminder only for a valid date', () => {
  const planet = { ...INITIAL_PLANETS[0], releaseDate: '2026-06-20T18:00:00.000Z' };
  expect(buildReminderIcs(planet, CREATOR, 'zoe')).toContain('DTSTART:20260620T180000Z\r\nDTEND:20260620T183000Z');
  expect(buildReminderIcs(planet, CREATOR, 'zoe')).toContain(`\r\nURL:https://${pageAddress('zoe')}\r\n`);
  expect(buildReminderIcs(INITIAL_PLANETS[0], CREATOR, 'zoe')).toBeNull();
});

it('reads one track or image per line', () => {
  expect(parseAudioTracks('Intro | https://a.test/1.mp3\n\nhttps://www.dropbox.com/2.mp3?dl=0', 'EP')).toEqual([
    { title: 'Intro', url: 'https://a.test/1.mp3' },
    { title: 'EP #2', url: 'https://dl.dropboxusercontent.com/2.mp3?raw=1' },
  ]);
  expect(parseAvatarUrls('https://drive.google.com/file/d/ID/view')).toEqual([
    'https://drive.google.com/thumbnail?id=ID&sz=w400',
  ]);
});

it('derives page addresses from account names', () => {
  expect(slugify(' Éléonore & Co ')).toBe('eleonore-co');
  expect(slugify('About')).toBeNull();
  expect(slugify('✨')).toBeNull();
});

it('derives star initials from account names', () => {
  expect(toInitials('Éléonore du Borgo')).toBe('ÉDB');
  expect(toInitials('@nova')).toBe('NOV');
});

it('opens the right app to answer a booking request', () => {
  expect(buildReplyUrl('Festival · pro@fest.test', 'Concert / Live')).toBe('mailto:pro@fest.test?subject=Re%20%3A%20Concert%20%2F%20Live');
  expect(buildReplyUrl('Lina · @lina.music', 'Autre')).toBe('https://ig.me/m/lina.music');
  expect(buildReplyUrl('Tom · +32 470 12 34 56', 'Autre')).toBe('tel:+32470123456');
  expect(buildReplyUrl('Tom · passe me voir', 'Autre')).toBeNull();
});
