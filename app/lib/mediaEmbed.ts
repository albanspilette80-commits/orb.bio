import { getPlanetLinks, type OrbitShape, type Planet } from '../orbitData';

export const ORBIT_VERTICAL_RATIO: Record<OrbitShape, number> = {
  circle: 1,
  oval: 0.72,
  electron: 0.56,
  comet: 0.66,
};

/** Rayon minimal garanti (en unités SVG 400×400) pour qu'aucune planète ne frôle ou ne passe derrière l'étoile */
export const MIN_ORBIT_CLEARANCE = 96;

export function getSafeOrbitGeometry(planet: Pick<Planet, 'orbitPercent' | 'orbitShape'>) {
  const rx = Math.min(196, Math.max(MIN_ORBIT_CLEARANCE, (planet.orbitPercent / 100) * 200));
  const ry = Math.min(196, Math.max(MIN_ORBIT_CLEARANCE, rx * ORBIT_VERTICAL_RATIO[planet.orbitShape]));
  const cometShift =
    planet.orbitShape === 'comet'
      ? Math.max(0, Math.min(rx * 0.28, rx - MIN_ORBIT_CLEARANCE))
      : 0;
  return { rx, ry, cometShift };
}

export function computeOrbitOffset(
  planet: Planet,
  angle: number,
  containerWidth: number,
  containerHeight: number
) {
  const { rx, ry, cometShift } = getSafeOrbitGeometry(planet);
  const localX = Math.cos(angle) * rx + cometShift;
  const localY = Math.sin(angle) * ry;
  const tiltRad = (planet.orbitTilt * Math.PI) / 180;
  const rotX = localX * Math.cos(tiltRad) - localY * Math.sin(tiltRad);
  const rotY = localX * Math.sin(tiltRad) + localY * Math.cos(tiltRad);
  const x = (rotX / 400) * containerWidth;
  const y = (rotY / 400) * containerHeight;
  const depthFactor = planet.orbitShape === 'circle' ? 0 : Math.sin(angle);
  const scale = 1 + depthFactor * 0.14;
  const zIndex = depthFactor >= 0 ? 25 : 15;
  return { x, y, scale, zIndex };
}

export function ensureSafeUrl(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return 'https://orb.bio';
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getDomainFromUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(ensureSafeUrl(rawUrl));
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

export function resolveMediaEmbed(rawUrl?: string): { kind: 'audio' | 'iframe'; src: string; height: number } | null {
  const input = (rawUrl || '').trim();
  if (!input) return null;
  if (/^(blob:|data:audio)/i.test(input)) return { kind: 'audio', src: input, height: 54 };

  const withProto = /^https?:\/\//i.test(input) ? input : `https://${input}`;
  let u: URL;
  try {
    u = new URL(withProto);
  } catch {
    return null;
  }
  const host = u.hostname.toLowerCase();
  const full = u.toString();

  const spMatch = full.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(?:embed\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]+)/i);
  if (spMatch) {
    return {
      kind: 'iframe',
      src: `https://open.spotify.com/embed/${spMatch[1].toLowerCase()}/${spMatch[2]}?utm_source=generator&theme=0`,
      height: spMatch[1].toLowerCase() === 'track' ? 152 : 232,
    };
  }

  const ytMatch = full.match(/(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/)|youtu\.be\/|music\.youtube\.com\/watch\?.*v=)([A-Za-z0-9_-]{11})/i);
  if (ytMatch) return { kind: 'iframe', src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`, height: 185 };

  if (host.includes('soundcloud.com')) {
    if (host === 'w.soundcloud.com') return { kind: 'iframe', src: full, height: 120 };
    return {
      kind: 'iframe',
      src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(full)}&color=%2322d3ee&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`,
      height: 120,
    };
  }

  if (host === 'music.apple.com' || host === 'embed.music.apple.com') {
    return { kind: 'iframe', src: full.replace('://music.apple.com', '://embed.music.apple.com'), height: 150 };
  }

  const dzMatch = full.match(/deezer\.com\/(?:[a-z]{2}\/)?(track|album|playlist|artist)\/(\d+)/i);
  if (dzMatch) return { kind: 'iframe', src: `https://widget.deezer.com/widget/dark/${dzMatch[1].toLowerCase()}/${dzMatch[2]}`, height: 110 };

  const vmMatch = full.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vmMatch) return { kind: 'iframe', src: `https://player.vimeo.com/video/${vmMatch[1]}`, height: 185 };

  const ttMatch = full.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/i);
  if (ttMatch) return { kind: 'iframe', src: `https://www.tiktok.com/embed/v2/${ttMatch[1]}`, height: 310 };

  if (host.includes('dropbox.com')) {
    const rawDropbox = full.replace(/[?&]dl=[01]/g, '');
    return { kind: 'audio', src: `${rawDropbox}${rawDropbox.includes('?') ? '&' : '?'}raw=1`, height: 54 };
  }

  const gdMatch = full.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/i);
  if (gdMatch) return { kind: 'audio', src: `https://drive.google.com/uc?export=download&id=${gdMatch[1]}`, height: 54 };

  if (/\.(mp3|wav|ogg|m4a|aac|flac|webm)(\?|$)/i.test(full) || host.includes('supabase.co')) {
    return { kind: 'audio', src: full, height: 54 };
  }

  return { kind: 'iframe', src: full, height: 152 };
}

export function harmonizeOrbits(planets: Planet[]): Planet[] {
  const n = planets.length;
  if (n === 0) return planets;
  const electronTilts = [-34, 34, 72, -72, 16, -16];
  const ovalTilts = [-24, 24, -52, 52, 12, -12];
  const cometTilts = [-30, 30, -58, 58];
  let eIdx = 0;
  let oIdx = 0;
  let cIdx = 0;
  return planets.map((p, idx) => {
    const orbitPercent =
      n === 1 ? 74 : Math.round(54 + (idx / Math.max(1, n - 1)) * 42);
    let orbitTilt = 0;
    if (p.orbitShape === 'electron') {
      orbitTilt = electronTilts[eIdx % electronTilts.length];
      eIdx += 1;
    } else if (p.orbitShape === 'oval') {
      orbitTilt = ovalTilts[oIdx % ovalTilts.length];
      oIdx += 1;
    } else if (p.orbitShape === 'comet') {
      orbitTilt = cometTilts[cIdx % cometTilts.length];
      cIdx += 1;
    }
    const baseSpeed = Math.abs(p.speed) || 0.0018;
    const speed = idx % 2 === 0 ? baseSpeed : -baseSpeed;
    return { ...p, orbitPercent, orbitTilt, speed };
  });
}

export function detectMusicPlatform(url: string): { name: string; color: string } | null {
  const u = (url || '').toLowerCase();
  if (u.includes('spotify.com')) return { name: 'Spotify', color: '#1db954' };
  if (u.includes('music.apple.com')) return { name: 'Apple Music', color: '#fc3c44' };
  if (u.includes('deezer.com')) return { name: 'Deezer', color: '#a238ff' };
  if (u.includes('soundcloud.com')) return { name: 'SoundCloud', color: '#ff5500' };
  if (u.includes('music.youtube.com')) return { name: 'YT Music', color: '#ff0000' };
  if (u.includes('tidal.com')) return { name: 'Tidal', color: '#38bdf8' };
  if (u.includes('bandcamp.com')) return { name: 'Bandcamp', color: '#629aa9' };
  return null;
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

export function formatCountdown(releaseDate: string, nowMs: number): { label: string; isLive: boolean } | null {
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
    label: days > 0 ? `J-${days} ${pad(hours)}:${pad(mins)}:${pad(secs)}` : `${pad(hours)}:${pad(mins)}:${pad(secs)}`,
    isLive: false,
  };
}
