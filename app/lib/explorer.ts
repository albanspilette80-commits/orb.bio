import { getPlanetLinks } from './planets';
import { SPACE_THEMES } from './themes';
import type { CreatorProfile, Planet, SatelliteLink } from './types';

export type MainDomain = 'music' | 'stage' | 'visual' | 'video' | 'business' | 'shop';

export const SUBDOMAINS_BY_DOMAIN: Record<
  MainDomain,
  Array<{ id: string; label: string; pattern: RegExp }>
> = {
  music: [
    { id: 'rap', label: 'Rap / Hip-Hop', pattern: /rap|hip-?hop|trap|drill|mixtape|freestyle|2k/i },
    { id: 'pop', label: 'Pop / Chanson', pattern: /pop|chanteu|vocal|voix|soul|r&b|rnb|variété/i },
    { id: 'electro', label: 'Électro / DJ', pattern: /dj|électro|electro|techno|house|synth|club/i },
    { id: 'rock', label: 'Indie / Rock', pattern: /rock|indie|post-?punk|dream|guitare|band/i },
    { id: 'beat', label: 'Beatmaker / Prod', pattern: /beat|prod|instru|studio|mix|master/i },
  ],
  stage: [
    { id: 'live', label: 'Concerts / Live', pattern: /concert|live|tournée|tournee|scène|scene|festival/i },
    { id: 'clip', label: 'Clips / Vidéo', pattern: /clip|youtube|youtu\.be|vimeo|vidéo|video|réalisat/i },
    { id: 'cinema', label: 'Théâtre / Cinéma', pattern: /actr|théâtre|theatre|ciné|cine|film|comédien/i },
    { id: 'perf', label: 'Performance', pattern: /performance|spectacle|danse|show/i },
  ],
  visual: [
    { id: 'graff', label: 'Graffiti / Mural', pattern: /graff|mural|street|fresque|tag|urbain/i },
    { id: 'illus', label: 'Illustration', pattern: /illustr|dessin|bd|croquis|peint|art/i },
    { id: 'photo', label: 'Photo / DA', pattern: /photo|direction art|shoot|portrait|visuel/i },
    { id: 'design', label: 'Design / 3D', pattern: /design|graphis|3d|motion|typo|logo|behance|dribbble/i },
  ],
  video: [
    { id: 'youtube', label: 'YouTube / Vlog', pattern: /youtube\.com|youtu\.be|vlog|chaîne|chaine|vidéaste/i },
    { id: 'stream', label: 'Twitch / Gaming', pattern: /twitch\.tv|stream|gaming|esport|kick\.com|discord/i },
    { id: 'short', label: 'TikTok / Reels', pattern: /tiktok\.com|reels|shorts|créateur de contenu/i },
    { id: 'podcast', label: 'Podcast / Radio', pattern: /podcast|radio|interview|émission/i },
  ],
  business: [
    { id: 'tech', label: 'Dev / Tech / SaaS', pattern: /github\.com|dev|code|tech|saas|app|ia\b|ai\b|web/i },
    { id: 'agency', label: 'Agence / Studio', pattern: /agence|studio|collectif|label|production|management/i },
    { id: 'coach', label: 'Coach / Conseil', pattern: /coach|consult|formation|mentor|freelance|linkedin\.com/i },
  ],
  shop: [
    { id: 'merch', label: 'Merch / Streetwear', pattern: /merch|streetwear|t-?shirt|hoodie|mode|vêtement/i },
    { id: 'craft', label: 'Artisanal / Prints', pattern: /etsy\.com|print|tirage|vinyle|vinyl|création|boutique/i },
    { id: 'tickets', label: 'Billetterie', pattern: /billet|ticket|shotgun\.live|dice\.fm|eventbrite/i },
  ],
};

const DOMAIN_PATTERNS: Record<MainDomain, RegExp> = {
  music:
    /spotify\.com|soundcloud\.com|music\.apple|deezer\.com|bandcamp\.com|tidal\.com|rap|musi|son|chanteu|dj|beat|mixtape|album|audio|single|ep\b|discograph/,
  stage:
    /scène|scene|actr|théâtre|theatre|clip|ciné|cine|spectacle|concert|live|tournée|tournee|performance|film/,
  visual:
    /behance\.net|dribbble\.com|artstation\.com|deviantart\.com|pinterest\.|graff|mural|illustr|visuel|design|photo|street|dessin|peint|galerie|expo|art\b|tatoo|tattoo|3d|graphis/,
  video:
    /youtube\.com|youtu\.be|vimeo\.com|twitch\.tv|tiktok\.com|stream|podcast|vlog|vidéo|video|gaming|reels/,
  business:
    /linkedin\.com|github\.com|portfolio|agence|freelance|coach|consult|saas|startup|tech|dev|studio|management/,
  shop:
    /\b(boutique|merch|shop|store|billetterie|vente|acheter|commande)\b|shopify\.com|etsy\.com|gumroad\.com|vinted\.|depop\.com|bigcartel\.com|shotgun\.live|dice\.fm/,
};

export type ExplorerDomain = 'all' | 'following' | 'constellation' | MainDomain;

export interface ExplorerEntry {
  slug: string;
  name: string;
  shortName: string;
  handle: string;
  bio: string;
  accent: string;
  spaceColor: string;
  avatarUrl?: string;
  isSatellite: boolean;
  isCurrent: boolean;
  domains: MainDomain[];
  searchCorpus: string;
}

function buildCorpus(text: string, planets: Planet[]): string {
  const planetCorpus = planets
    .map((p) => {
      const linksText = getPlanetLinks(p)
        .map((l) => `${l.label} ${l.url}`)
        .join(' ');
      return `${p.label} ${p.category || ''} ${p.subtitle || ''} ${p.previewTitle || ''} ${p.url || ''} ${linksText}`;
    })
    .join(' ');
  return `${text} ${planetCorpus}`.toLowerCase();
}

const classifyDomains = (corpus: string) =>
  (Object.keys(DOMAIN_PATTERNS) as MainDomain[]).filter((domain) => DOMAIN_PATTERNS[domain].test(corpus));

/** Pages publiques, complétées par les satellites du créateur qui n'en font pas partie. */
export function buildExplorerEntries({
  pageSlug,
  planets,
  satellites,
  pages,
}: {
  pageSlug: string;
  planets: Planet[];
  satellites: SatelliteLink[];
  pages: Array<{ slug: string; creator: CreatorProfile; planets: Planet[] }>;
}): ExplorerEntry[] {
  const current = pageSlug.toLowerCase();
  const satelliteSlugs = new Set(satellites.map((s) => s.slug.toLowerCase()));
  const bySlug = new Map<string, ExplorerEntry>();

  for (const { slug, creator, planets: savedPlanets } of pages) {
    const key = slug.toLowerCase();
    if (key === 'home') continue;
    const name = (creator.handle || '').replace(/^@/, '') || creator.shortName || slug;
    const searchCorpus = buildCorpus(
      `${name} ${creator.handle} ${creator.bio}`,
      key === current ? planets : savedPlanets
    );
    bySlug.set(key, {
      slug,
      name,
      shortName: creator.shortName || slug.slice(0, 3).toUpperCase(),
      handle: creator.handle || `@${slug}`,
      bio: creator.bio || 'Créateur ORB',
      accent: creator.accentColor || '#38bdf8',
      spaceColor: SPACE_THEMES[creator.spaceTheme || 'cyber']?.starAccent || creator.accentColor || '#38bdf8',
      avatarUrl: creator.avatarUrl,
      isSatellite: satelliteSlugs.has(key),
      isCurrent: key === current,
      domains: classifyDomains(searchCorpus),
      searchCorpus,
    });
  }

  for (const satellite of satellites) {
    const key = satellite.slug.toLowerCase();
    if (bySlug.has(key)) continue;
    bySlug.set(key, {
      slug: satellite.slug,
      name: satellite.label,
      shortName: satellite.shortName,
      handle: satellite.label.startsWith('@') ? satellite.label : `@${satellite.slug}`,
      bio: 'Membre de la constellation',
      accent: satellite.color || '#38bdf8',
      spaceColor: satellite.color || '#38bdf8',
      isSatellite: true,
      isCurrent: key === current,
      domains: [],
      searchCorpus: `${satellite.label} ${satellite.slug}`.toLowerCase(),
    });
  }
  return [...bySlug.values()];
}

const normalizeSearch = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Entrées correspondant aux filtres, satellites en tête. */
export function filterExplorerEntries(
  entries: ExplorerEntry[],
  filters: { domain: ExplorerDomain; subdomain: string | null; query: string; followedSlugs: string[] }
): ExplorerEntry[] {
  const { domain, subdomain, followedSlugs } = filters;
  const query = normalizeSearch(filters.query.trim());

  const inDomain = (entry: ExplorerEntry) => {
    if (domain === 'all') return true;
    if (domain === 'following') return followedSlugs.includes(entry.slug.toLowerCase());
    if (domain === 'constellation') return entry.isSatellite;
    const pattern = SUBDOMAINS_BY_DOMAIN[domain].find((s) => s.id === subdomain)?.pattern;
    return entry.domains.includes(domain) && (!pattern || pattern.test(entry.searchCorpus));
  };

  const matchScore = (entry: ExplorerEntry): number => {
    if (!query) return 1;
    const name = normalizeSearch(entry.name);
    const handle = normalizeSearch(entry.handle);
    const slug = normalizeSearch(entry.slug);
    if (name.startsWith(query) || handle.startsWith(query) || slug.startsWith(query)) return 4;
    if (name.includes(query) || handle.includes(query) || slug.includes(query)) return 3;
    if (normalizeSearch(entry.bio).includes(query)) return 2;
    if (normalizeSearch(entry.searchCorpus).includes(query)) return 1;
    return 0;
  };

  return entries
    .map((entry) => ({ entry, score: inDomain(entry) ? matchScore(entry) : 0 }))
    .filter((item) => item.score > 0)
    .sort((a, b) => Number(b.entry.isSatellite) - Number(a.entry.isSatellite) || b.score - a.score)
    .map((item) => item.entry);
}
