import { INITIAL_PLANETS } from './defaults';
import { harmonizeOrbits } from './orbits';
import { FREE_LINK_LIMIT, FREE_PLANET_LIMIT } from './planetEditing';
import { getPlanetLinks, MAX_PLANET_LINKS } from './planets';
import type { Planet, PlanetTheme } from './types';

export interface ImportedLink {
  url: string;
  label: string;
  category: string;
  theme: PlanetTheme;
}

const MAX_IMPORTED_PLANETS = 12;

/** Range les liens importés par catégorie : dans une planète existante, sinon dans une nouvelle. */
export function mergeImportedLinks(
  planets: Planet[],
  links: ImportedLink[],
  source: string,
  hasProAccess: boolean
) {
  const maxPlanets = hasProAccess ? MAX_IMPORTED_PLANETS : FREE_PLANET_LIMIT;
  const maxLinks = hasProAccess ? MAX_PLANET_LINKS : FREE_LINK_LIMIT;
  const batch = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const byCategory = new Map<string, ImportedLink[]>();
  for (const link of links) {
    const category = link.category || 'Liens';
    const group = byCategory.get(category) || [];
    if (!group.some((other) => other.url === link.url)) group.push(link);
    byCategory.set(category, group);
  }

  const next = planets.map((planet) => ({ ...planet, links: [...getPlanetLinks(planet)] }));
  let added = 0;
  for (const [category, group] of byCategory) {
    const name = category.toLowerCase();
    const existing = next.find(
      (p) => (p.category || '').toLowerCase() === name || p.label.toLowerCase() === name
    );
    if (existing) {
      for (const { url, label } of group) {
        if (existing.links.length >= maxLinks) break;
        if (existing.links.some((link) => link.url === url)) continue;
        existing.links.push({ id: `imp-l-${batch}-${existing.links.length}`, label, url });
        added += 1;
      }
      existing.url = existing.links[0]?.url || existing.url;
      existing.active = true;
    } else if (next.length < maxPlanets) {
      const index = next.length;
      const [first] = group;
      const label = group.length === 1 ? first.label : category;
      const newLinks = group
        .slice(0, maxLinks)
        .map((link, i) => ({ id: `imp-l-${batch}-${index}-${i}`, label: link.label, url: link.url }));
      added += newLinks.length;
      next.push({
        ...INITIAL_PLANETS[index % INITIAL_PLANETS.length],
        id: `imp-${batch}-${index}`,
        label,
        category,
        subtitle: `Importé depuis ${source}`,
        theme: first.theme,
        url: first.url,
        ctaText: `Ouvrir ${label}`,
        links: newLinks,
        angle: Number(((index / (index + 1)) * Math.PI * 2).toFixed(2)),
        speed: Number((0.0022 - index * 0.00018).toFixed(4)),
        active: true,
        clicks: 0,
      });
    }
  }
  return { planets: harmonizeOrbits(next), added };
}
