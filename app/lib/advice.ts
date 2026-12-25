import type { PageStats } from './data/stats';
import { getPlanetLinks } from './planets';
import type { Planet } from './types';

export interface Advice {
  id: string;
  text: string;
  /** Changement appliqué en un clic ; sans lui, le conseil mène à l'éditeur ou se lit seulement. */
  apply?: (planets: Planet[]) => Planet[];
  opensEditor?: boolean;
}

const MIN_VISITS = 20;
const MAX_ADVICE = 3;

/** Conseils tirés des chiffres de la période, les plus utiles d'abord. */
export function buildAdvice(planets: Planet[], stats: PageStats): Advice[] {
  const { current, planets: byPlanet, hours } = stats;
  if (!byPlanet) return [];
  if (current.visits < MIN_VISITS) {
    return [{ id: 'share', text: 'Encore peu de visites : mets un lien suivi dans ta bio pour savoir quel réseau t’en apporte.' }];
  }
  const opensOf = (planet: Planet) => byPlanet[planet.id]?.opens ?? 0;
  const ranked = planets.filter((planet) => planet.active).sort((a, b) => opensOf(b) - opensOf(a));
  const advice: Advice[] = [];

  const [top] = ranked;
  if (top && opensOf(top) > 0 && !top.isFeatured) {
    advice.push({
      id: 'feature',
      text: `« ${top.label} » attire le plus de monde (${opensOf(top)} ouvertures) : mets-la en avant.`,
      apply: (list) => list.map((planet) => ({ ...planet, isFeatured: planet.id === top.id })),
    });
  }

  const ignored = ranked.find(
    (planet) =>
      opensOf(planet) >= 10 && getPlanetLinks(planet).length > 0 && (byPlanet[planet.id]?.clicks ?? 0) < opensOf(planet) * 0.2
  );
  if (ignored) {
    advice.push({
      id: 'links',
      text: `« ${ignored.label} » est ouverte ${opensOf(ignored)} fois, mais peu de visiteurs suivent ses liens : rends leurs noms plus précis.`,
      opensEditor: true,
    });
  }

  const unseen = ranked.find((planet) => opensOf(planet) === 0);
  if (unseen && ranked.length > 3) {
    advice.push({
      id: 'hide',
      text: `Personne n’a ouvert « ${unseen.label} » : masque-la pour faire ressortir les autres.`,
      apply: (list) => list.map((planet) => (planet.id === unseen.id ? { ...planet, active: false } : planet)),
    });
  }

  const bestHour = hours ? hours.indexOf(Math.max(...hours)) : -1;
  if (bestHour >= 0) {
    advice.push({ id: 'hour', text: `Tes visiteurs viennent surtout vers ${bestHour} h : publie juste avant.` });
  }
  return advice.slice(0, MAX_ADVICE);
}
