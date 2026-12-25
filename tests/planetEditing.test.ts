import { expect, it } from 'vitest';
import { INITIAL_PLANETS } from '../app/lib/defaults';
import { addLink, addPlanet, removeLink, updateLink } from '../app/lib/planetEditing';

const [spotify, youtube] = INITIAL_PLANETS;

it('adds a planet and spreads the orbits again', () => {
  const { planets, label } = addPlanet(INITIAL_PLANETS, '  Mon merch ', 'amber', 'auto');
  expect(label).toBe('Mon merch');
  expect(planets.at(-1)).toMatchObject({ label: 'Mon merch', category: 'Boutique / Merch', orbitPercent: 96 });
  expect(new Set(planets.map((p) => p.orbitPercent)).size).toBe(5);
});

it('mirrors the first link in url and ctaText', () => {
  expect(updateLink(spotify, 'sp-1', 'url', 'https://a.test').url).toBe('https://a.test');
  expect(removeLink(spotify, 'sp-1')).toMatchObject({ url: 'https://music.apple.com', ctaText: 'Apple Music' });
});

it('respects the link limits', () => {
  expect(addLink(spotify, 2)).toBe(spotify);
  expect(addLink(spotify, 3).links).toHaveLength(3);
  expect(removeLink(youtube, 'youtube-main')).toBe(youtube);
});
