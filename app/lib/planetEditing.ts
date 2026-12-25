import { harmonizeOrbits } from './orbits';
import { getPlanetLinks } from './planets';
import { SITE_URL } from './site';
import { THEME_STYLES } from './themes';
import type { OrbitShape, Planet, PlanetLink, PlanetTheme, TourDate } from './types';

export const FREE_PLANET_LIMIT = 4;
export const FREE_LINK_LIMIT = 3;

/** Planètes d'une page dont le PRO est en veille : celles et les outils de la version gratuite, sans rien supprimer. */
export function withoutProTools(planets: Planet[]): Planet[] {
  return planets
    .filter((planet) => planet.active && !planet.secretCode)
    .slice(0, FREE_PLANET_LIMIT)
    .map((planet) => ({
      ...planet,
      links: getPlanetLinks(planet).slice(0, FREE_LINK_LIMIT),
      releaseDate: undefined,
      releaseUrl: undefined,
      preSaveUrl: undefined,
      galleryImages: undefined,
      embedUrl: undefined,
      isFeatured: false,
      isBooking: false,
    }));
}

/** Copie de la liste avec un élément échangé avec son voisin (inchangée au bord). */
export function moveItem<T>(list: T[], index: number, step: -1 | 1): T[] {
  const next = [...list];
  if (list[index] !== undefined && list[index + step] !== undefined) {
    [next[index], next[index + step]] = [next[index + step], next[index]];
  }
  return next;
}

export function addPlanet(planets: Planet[], rawLabel: string, theme: PlanetTheme, shape: 'auto' | OrbitShape) {
  const label = rawLabel.trim() || 'Nouveau Lien';
  const shapes: OrbitShape[] = ['oval', 'electron', 'circle'];
  const orbitShape = shape === 'auto' ? shapes[planets.length % shapes.length] : shape;
  const isShop = /boutique|merch|shop|store|vinyle|billetterie/i.test(label);
  const created: Planet = {
    id: `custom-${Date.now()}`,
    label,
    category: isShop ? 'Boutique / Merch' : 'Lien Créateur',
    subtitle: 'Ajouté en direct depuis l’éditeur ORB',
    // Rayon et inclinaison sont fixés par harmonizeOrbits
    orbitPercent: 0,
    orbitTilt: 0,
    orbitShape,
    angle: Math.random() * Math.PI * 2,
    speed: orbitShape === 'electron' ? 0.0024 : 0.0019,
    theme,
    url: SITE_URL,
    ctaText: 'Ouvrir le lien',
    links: [{ id: `link-${Date.now()}`, label: 'Ouvrir le lien', url: SITE_URL }],
    clicks: 0,
    active: true,
    previewTitle: `${label} — Destination active`,
    previewStats: 'Créé à l’instant • Prêt à partager',
    badgeColor: THEME_STYLES[theme].badgeColor,
  };
  return { planets: harmonizeOrbits([...planets, created]), label };
}

/** Le premier lien reste recopié dans `url` et `ctaText`, lus ailleurs dans l'app. */
function withLinks(planet: Planet, links: PlanetLink[]): Planet {
  return { ...planet, links, url: links[0]?.url || planet.url, ctaText: links[0]?.label || planet.ctaText };
}

export function updateLink(planet: Planet, linkId: string, field: 'label' | 'url', value: string): Planet {
  return withLinks(
    planet,
    getPlanetLinks(planet).map((link) => (link.id === linkId ? { ...link, [field]: value } : link))
  );
}

export function addLink(planet: Planet, limit: number): Planet {
  const links = getPlanetLinks(planet);
  if (links.length >= limit) return planet;
  const position = links.length + 1;
  return {
    ...planet,
    links: [...links, { id: `link-${Date.now()}-${position}`, label: `Lien ${position}`, url: 'https://' }],
  };
}

export function removeLink(planet: Planet, linkId: string): Planet {
  const links = getPlanetLinks(planet);
  return links.length <= 1 ? planet : withLinks(planet, links.filter((link) => link.id !== linkId));
}

export function addTourDate(planet: Planet): Planet {
  const created: TourDate = {
    id: `td-${Date.now()}`,
    date: '15 Mai',
    city: 'Bruxelles',
    venue: 'Salle / Lieu',
    ticketUrl: planet.url || SITE_URL,
    soldOut: false,
  };
  return { ...planet, tourDates: [...(planet.tourDates || []), created] };
}

export function updateTourDate(planet: Planet, dateId: string, patch: Partial<TourDate>): Planet {
  return { ...planet, tourDates: (planet.tourDates || []).map((d) => (d.id === dateId ? { ...d, ...patch } : d)) };
}

export function removeTourDate(planet: Planet, dateId: string): Planet {
  return { ...planet, tourDates: (planet.tourDates || []).filter((d) => d.id !== dateId) };
}
