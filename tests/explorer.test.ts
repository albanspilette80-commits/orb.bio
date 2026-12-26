import { expect, it } from 'vitest';
import { CREATOR, INITIAL_PLANETS } from '../app/lib/defaults';
import { buildExplorerEntries, filterExplorerEntries } from '../app/lib/explorer';

const entries = buildExplorerEntries({
  pageSlug: 'nova',
  planets: INITIAL_PLANETS.slice(0, 1),
  satellites: [{ id: 's', label: '@kai', shortName: 'KAI', slug: 'kai', color: '#fff' }],
  pages: [
    { slug: 'home', creator: CREATOR, planets: [] },
    { slug: 'nova', creator: { ...CREATOR, handle: '@Nova', bio: 'x' }, planets: [] },
    { slug: 'lou', creator: { ...CREATOR, handle: '@Lou', bio: 'Graffeur mural' }, planets: [] },
  ],
});
const filter = (patch: Partial<Parameters<typeof filterExplorerEntries>[1]>) =>
  filterExplorerEntries(entries, { domain: 'all', subdomain: null, query: '', followedSlugs: [], ...patch }).map((e) => e.slug);

it('lists satellites first and leaves the home page out', () => {
  expect(filter({})).toEqual(['kai', 'nova', 'lou']);
});

it('filters by domain, sub-domain, follow and search', () => {
  expect(filter({ domain: 'visual', subdomain: 'graff' })).toEqual(['lou']);
  expect(filter({ domain: 'music' })).toEqual(['nova']);
  expect(filter({ domain: 'constellation' })).toEqual(['kai']);
  expect(filter({ domain: 'following', followedSlugs: ['lou'] })).toEqual(['lou']);
  expect(filter({ query: ' MURAL ' })).toEqual(['lou']);
});

it('matches accents insensitively and ranks handle prefix matches first', () => {
  const accented = buildExplorerEntries({
    pageSlug: 'home',
    planets: [],
    satellites: [],
    pages: [
      {
        slug: 'studio-zen',
        creator: { ...CREATOR, handle: '@StudioZen', bio: 'Atelier sérigraphie et céramique' },
        planets: [{ ...INITIAL_PLANETS[0], label: 'Éditions limitées' }],
      },
      {
        slug: 'elodie',
        creator: { ...CREATOR, handle: '@Élodie', bio: 'Chanteuse pop' },
        planets: [],
      },
      {
        slug: 'celeste',
        creator: { ...CREATOR, handle: '@Céleste', bio: 'En duo avec Élodie' },
        planets: [],
      },
    ],
  });
  expect(
    filterExplorerEntries(accented, { domain: 'all', subdomain: null, query: 'serigraphie', followedSlugs: [] }).map(
      (e) => e.slug
    )
  ).toEqual(['studio-zen']);
  expect(
    filterExplorerEntries(accented, { domain: 'all', subdomain: null, query: 'editions limitees', followedSlugs: [] }).map(
      (e) => e.slug
    )
  ).toEqual(['studio-zen']);
  expect(
    filterExplorerEntries(accented, { domain: 'all', subdomain: null, query: 'elodie', followedSlugs: [] }).map(
      (e) => e.slug
    )
  ).toEqual(['elodie', 'celeste']);
});
