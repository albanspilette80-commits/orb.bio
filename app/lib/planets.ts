import { MAX_ORBIT_EMOJIS } from './options';
import { SITE_URL } from './site';
import type { Planet, PlanetLink } from './types';

export const MAX_PLANET_LINKS = 6;

export function getPlanetOrbitEmojis(planet: Planet): string[] {
  if (planet.orbitEmojis && planet.orbitEmojis.length > 0) {
    return planet.orbitEmojis.slice(0, MAX_ORBIT_EMOJIS);
  }
  if (planet.orbitEmoji) {
    return [planet.orbitEmoji];
  }
  return [];
}

export function getPlanetLinks(planet: Planet): PlanetLink[] {
  if (planet.links && planet.links.length > 0) {
    return planet.links.slice(0, MAX_PLANET_LINKS);
  }
  return [
    {
      id: `${planet.id}-main`,
      label: planet.ctaText || 'Ouvrir le lien',
      url: planet.url || SITE_URL,
    },
  ];
}

export function isBoutiquePlanet(planet: Planet): boolean {
  if (planet.id === 'merch') return true;
  const linksText = getPlanetLinks(planet)
    .map((l) => `${l.label} ${l.url}`)
    .join(' ');
  const corpus = `${planet.category || ''} ${planet.label || ''} ${planet.subtitle || ''} ${
    planet.previewTitle || ''
  } ${planet.url || ''} ${linksText}`;
  return (
    /\b(boutique|merch|merchandising|shop|store|e-shop|eshop|billetterie|billet|billets|tickets?|vente|ventes|vendre|acheter|achat|achats|commander|commande|panier|checkout|prix|tarifs?)\b/i.test(
      corpus
    ) ||
    /shopify\.com|etsy\.com|gumroad\.com|vinted\.|depop\.com|bigcartel\.com|ko-fi\.com|buymeacoffee\.com|stripe\.com|paypal\.me|eventbrite\.|shotgun\.live|dice\.fm|ticketmaster\./i.test(
      corpus
    )
  );
}

export function formatCountdown(releaseDate: string, nowMs: number, dayPrefix = 'J-'): { label: string; isLive: boolean } | null {
  if (!nowMs) return null;
  const target = Date.parse(releaseDate);
  if (Number.isNaN(target)) return null;
  const diff = target - nowMs;
  if (diff <= 0) return { label: 'LIVE', isLive: true };
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    label: days > 0 ? `${dayPrefix}${days} ${pad(hours)}:${pad(mins)}:${pad(secs)}` : `${pad(hours)}:${pad(mins)}:${pad(secs)}`,
    isLive: false,
  };
}
