import { describe, expect, it } from 'vitest';
import { INITIAL_PLANETS } from '../app/lib/defaults';
import { ensureSafeUrl, getDomainFromUrl, parseAudioTracks, parseAvatarUrls, resolveMediaEmbed } from '../app/lib/media';
import { SITE_HOST } from '../app/lib/site';
import { computeOrbitOffset, harmonizeOrbits } from '../app/lib/orbits';
import { formatCountdown, getPlanetLinks, isBoutiquePlanet } from '../app/lib/planets';

const [spotify, youtube, , merch] = INITIAL_PLANETS;

describe('resolveMediaEmbed', () => {
  it.each([
    ['https://open.spotify.com/intl-fr/track/abc123', 'iframe', 'open.spotify.com/embed/track/abc123'],
    ['https://youtu.be/dQw4w9WgXcQ', 'iframe', 'youtube.com/embed/dQw4w9WgXcQ'],
    ['https://www.deezer.com/fr/album/42', 'iframe', 'widget/dark/album/42'],
    ['https://www.dropbox.com/s/x/a.mp3?dl=0', 'audio', 'a.mp3?raw=1'],
    ['https://drive.google.com/file/d/FILE/view', 'audio', 'export=download&id=FILE'],
    ['cdn.example.test/a.mp3', 'audio', 'https://cdn.example.test/a.mp3'],
  ])('%s', (url, kind, src) => {
    const media = resolveMediaEmbed(url);
    expect(media?.kind).toBe(kind);
    expect(media?.src).toContain(src);
  });

  it('returns null without a url', () => expect(resolveMediaEmbed('  ')).toBeNull());
});

it('never yields a javascript: link', () => {
  expect(ensureSafeUrl('javascript:alert(1)')).toBe('https://javascript:alert(1)');
  expect(ensureSafeUrl('orb.bio')).toBe('https://orb.bio');
  expect(ensureSafeUrl('/about')).toBe('/about');
  expect(ensureSafeUrl('//evil.test')).toBe('https:////evil.test');
});

it('keeps planets clear of the star', () => {
  const { x, y } = computeOrbitOffset({ ...youtube, orbitPercent: 5 }, Math.PI / 2, 400, 400);
  expect(Math.hypot(x, y)).toBeCloseTo(96);
});

it('spreads orbits between 54 and 96 percent', () => {
  expect(harmonizeOrbits(INITIAL_PLANETS).map((p) => p.orbitPercent)).toEqual([54, 68, 82, 96]);
});

it('detects shop planets from their links', () => {
  expect(isBoutiquePlanet(merch)).toBe(true);
  expect(isBoutiquePlanet(spotify)).toBe(false);
  expect(isBoutiquePlanet({ ...spotify, links: [{ id: 'a', label: 'Prints', url: 'https://etsy.com/x' }] })).toBe(true);
});

it('falls back to the main url when a planet has no links', () => {
  expect(getPlanetLinks(youtube)).toEqual([{ id: 'youtube-main', label: youtube.ctaText, url: youtube.url }]);
});

it('formats countdowns', () => {
  const now = Date.parse('2026-01-01T00:00:00Z');
  expect(formatCountdown('2026-01-03T01:02:03Z', now)?.label).toBe('J-2 01:02:03');
  expect(formatCountdown('2025-12-31T00:00:00Z', now)).toEqual({ label: 'LIVE', isLive: true });
});

it('resolves internal paths to the site host and normalizes cloud media URLs', () => {
  expect(getDomainFromUrl('/about')).toBe(SITE_HOST);
  expect(getDomainFromUrl('https://www.spotify.com/artist/1')).toBe('spotify.com');
  expect(parseAvatarUrls('https://www.dropbox.com/s/1/a.png?dl=0\n\nhttps://drive.google.com/file/d/ABC123/view')).toEqual([
    'https://dl.dropboxusercontent.com/s/1/a.png?raw=1',
    'https://drive.google.com/thumbnail?id=ABC123&sz=w400',
  ]);
  expect(parseAudioTracks('Intro | https://cdn.test/a.mp3\nhttps://cdn.test/b.mp3', 'Demo')).toEqual([
    { title: 'Intro', url: 'https://cdn.test/a.mp3' },
    { title: 'Demo #2', url: 'https://cdn.test/b.mp3' },
  ]);
});
