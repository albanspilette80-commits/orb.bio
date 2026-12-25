import { expect, it } from 'vitest';
import { INITIAL_PLANETS } from '../app/lib/defaults';
import { mergeImportedLinks } from '../app/lib/importedLinks';

const link = (label: string, category: string) =>
  ({ url: `https://${label}.test`, label, category, theme: 'cyber' }) as const;
const spotify = { ...INITIAL_PLANETS[0], category: 'Musique' };

it('adds imported links to the planet of the same category, without duplicates', () => {
  const links = [link('deezer', 'Musique'), link('tidal', 'Musique')];
  const first = mergeImportedLinks([spotify], links, 'linktr.ee/x', true);
  expect(first.added).toBe(2);
  expect(first.planets[0].links?.map((l) => l.label)).toContain('tidal');
  expect(mergeImportedLinks(first.planets, links, 'linktr.ee/x', true).added).toBe(0);
});

it('creates a planet for a new category, within the free plan limits', () => {
  const links = ['a', 'b', 'c', 'd'].map((label) => link(label, 'Art'));
  const { planets, added } = mergeImportedLinks([spotify], links, 'linktr.ee/x', false);
  expect(planets[1]).toMatchObject({ label: 'Art', subtitle: 'Importé depuis linktr.ee/x' });
  expect(added).toBe(3);
  expect(mergeImportedLinks(INITIAL_PLANETS, [link('a', 'Art')], 'x', false).planets).toHaveLength(4);
});
