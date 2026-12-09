export type PlanetTheme =
  | 'cyber'
  | 'volcanic'
  | 'emerald'
  | 'royal'
  | 'amber'
  | 'vinyl'
  | 'nebula'
  | 'holo'
  | 'saturn'
  | 'arctic'
  | 'eclipse'
  | 'aurora'
  | 'crimson'
  | 'prism';

export type OrbitShape = 'circle' | 'oval' | 'electron';

export type PlanetIconType =
  | 'auto'
  | 'music'
  | 'play'
  | 'camera'
  | 'shop'
  | 'vinyl'
  | 'star'
  | 'bolt'
  | 'fire'
  | 'diamond'
  | 'heart'
  | 'gamepad'
  | 'link';

export const PLANET_ICON_OPTIONS: { value: PlanetIconType; label: string }[] = [
  { value: 'auto', label: 'Icône: Auto' },
  { value: 'music', label: 'Musique' },
  { value: 'play', label: 'Vidéo / Play' },
  { value: 'camera', label: 'Photo / Social' },
  { value: 'shop', label: 'Boutique' },
  { value: 'vinyl', label: 'Vinyle' },
  { value: 'star', label: 'Étoile' },
  { value: 'bolt', label: 'Éclair' },
  { value: 'fire', label: 'Feu' },
  { value: 'diamond', label: 'Diamant' },
  { value: 'heart', label: 'Cœur' },
  { value: 'gamepad', label: 'Gaming' },
  { value: 'link', label: 'Lien' },
];

export const MAX_ORBIT_EMOJIS = 4;

export const ORBIT_EMOJI_OPTIONS: { value: string; label: string }[] = [
  { value: '🎵', label: '🎵 Note' },
  { value: '🎶', label: '🎶 Mélodie' },
  { value: '🎧', label: '🎧 Casque' },
  { value: '🎤', label: '🎤 Micro' },
  { value: '💿', label: '💿 Disque' },
  { value: '🔥', label: '🔥 Feu' },
  { value: '✨', label: '✨ Étincelle' },
  { value: '⚡', label: '⚡ Éclair' },
  { value: '💎', label: '💎 Diamant' },
  { value: '👑', label: '👑 Couronne' },
  { value: '🌙', label: '🌙 Lune' },
  { value: '🪐', label: '🪐 Planète' },
  { value: '☄️', label: '☄️ Comète' },
  { value: '🚀', label: '🚀 Fusée' },
  { value: '⭐', label: '⭐ Étoile' },
  { value: '❤️', label: '❤️ Cœur' },
  { value: '💜', label: '💜 Cœur Violet' },
  { value: '🎬', label: '🎬 Clap' },
  { value: '📸', label: '📸 Photo' },
  { value: '🛍️', label: '🛍️ Shop' },
  { value: '🎟️', label: '🎟️ Ticket' },
  { value: '🎮', label: '🎮 Gaming' },
  { value: '🎨', label: '🎨 Art' },
  { value: '✦', label: '✦ Symbole Étoile' },
  { value: '♫', label: '♫ Symbole Note' },
  { value: '∞', label: '∞ Infini' },
];

export interface ChatMessage {
  id: string;
  author: string;
  text: string;
  time: string;
  isCreator?: boolean;
}

export type SpaceTheme = 'cyber' | 'supernova' | 'nebula' | 'blackhole' | 'emerald';

export const SPACE_THEMES: Record<
  SpaceTheme,
  {
    label: string;
    pageBg: string;
    gridColor: string;
    haloClass: string;
    starBg: string;
    starGlow: string;
    starBorder: string;
    starText: string;
    starAccent: string;
  }
> = {
  cyber: {
    label: 'Cyber Cyan (Défaut)',
    pageBg:
      'radial-gradient(circle at 50% 45%, rgba(0, 81, 255, 0.28) 0%, rgba(0, 240, 255, 0.08) 32%, transparent 68%), linear-gradient(180deg, #01040d 0%, #030b26 50%, #010513 100%)',
    gridColor: 'rgba(0, 240, 255, 0.05)',
    haloClass: 'from-blue-600/25 via-cyan-400/15 to-indigo-600/25',
    starBg:
      'radial-gradient(circle at 35% 35%, #ffffff 0%, #7df9ff 28%, #00b8ff 65%, #0044ff 100%)',
    starGlow: '0 0 28px #00f0ff, 0 0 56px #0051ff, inset 0 0 14px #ffffff',
    starBorder: 'border-cyan-300/80',
    starText: 'text-cyan-200',
    starAccent: '#00f0ff',
  },
  supernova: {
    label: 'Supernova Rouge/Or',
    pageBg:
      'radial-gradient(circle at 50% 45%, rgba(220, 38, 38, 0.26) 0%, rgba(245, 158, 11, 0.1) 34%, transparent 68%), linear-gradient(180deg, #0d0204 0%, #24060b 50%, #0d0305 100%)',
    gridColor: 'rgba(251, 146, 60, 0.05)',
    haloClass: 'from-red-600/25 via-amber-400/15 to-orange-600/25',
    starBg:
      'radial-gradient(circle at 35% 35%, #fffbeb 0%, #fde047 28%, #f97316 65%, #991b1b 100%)',
    starGlow: '0 0 28px #f97316, 0 0 56px #dc2626, inset 0 0 14px #fffbeb',
    starBorder: 'border-amber-300/80',
    starText: 'text-amber-200',
    starAccent: '#fb923c',
  },
  nebula: {
    label: 'Nébuleuse Rose/Violet',
    pageBg:
      'radial-gradient(circle at 50% 45%, rgba(168, 85, 247, 0.28) 0%, rgba(236, 72, 153, 0.1) 34%, transparent 68%), linear-gradient(180deg, #090212 0%, #1f0630 50%, #0a0314 100%)',
    gridColor: 'rgba(236, 72, 153, 0.05)',
    haloClass: 'from-purple-600/25 via-pink-400/15 to-fuchsia-600/25',
    starBg:
      'radial-gradient(circle at 35% 35%, #ffffff 0%, #fbcfe8 28%, #ec4899 65%, #6b21a8 100%)',
    starGlow: '0 0 28px #ec4899, 0 0 56px #9333ea, inset 0 0 14px #ffffff',
    starBorder: 'border-pink-300/80',
    starText: 'text-pink-200',
    starAccent: '#f472b6',
  },
  blackhole: {
    label: 'Trou Noir Minimaliste',
    pageBg:
      'radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.1) 0%, rgba(148, 163, 184, 0.04) 34%, transparent 68%), linear-gradient(180deg, #020203 0%, #0b0b0f 50%, #020203 100%)',
    gridColor: 'rgba(255, 255, 255, 0.04)',
    haloClass: 'from-white/15 via-slate-300/10 to-zinc-500/15',
    starBg:
      'radial-gradient(circle at 35% 35%, #ffffff 0%, #e2e8f0 30%, #64748b 68%, #09090b 100%)',
    starGlow: '0 0 26px rgba(255,255,255,0.8), 0 0 52px rgba(148,163,184,0.45), inset 0 0 12px #ffffff',
    starBorder: 'border-white/80',
    starText: 'text-white',
    starAccent: '#e2e8f0',
  },
  emerald: {
    label: 'Forêt Cosmique',
    pageBg:
      'radial-gradient(circle at 50% 45%, rgba(16, 185, 129, 0.25) 0%, rgba(45, 212, 191, 0.08) 34%, transparent 68%), linear-gradient(180deg, #020c09 0%, #05241b 50%, #020b08 100%)',
    gridColor: 'rgba(52, 211, 153, 0.05)',
    haloClass: 'from-emerald-600/25 via-teal-400/15 to-cyan-600/25',
    starBg:
      'radial-gradient(circle at 35% 35%, #ecfdf5 0%, #6ee7b7 28%, #10b981 65%, #064e3b 100%)',
    starGlow: '0 0 28px #34d399, 0 0 56px #059669, inset 0 0 14px #ecfdf5',
    starBorder: 'border-emerald-300/80',
    starText: 'text-emerald-200',
    starAccent: '#34d399',
  },
};

export interface BookingRequest {
  id: string;
  planetLabel: string;
  sender: string;
  type: string;
  message: string;
  time: string;
}

export interface SatelliteLink {
  id: string;
  label: string;
  shortName: string;
  slug: string;
  color: string;
}

export interface TourDate {
  id: string;
  date: string;
  city: string;
  venue: string;
  ticketUrl?: string;
  soldOut?: boolean;
}

export interface CreatorEpk {
  pressBio: string;
  pressPhotosUrl?: string;
  keyStats: string[];
  bookingEmail?: string;
}

export type CreatorStatus = 'none' | 'tour' | 'drop' | 'studio' | 'booking';

export const CREATOR_STATUS_OPTIONS: {
  value: CreatorStatus;
  label: string;
  dotColor: string;
}[] = [
  { value: 'none', label: 'Statut: Aucun', dotColor: '' },
  { value: 'tour', label: 'En tournée / Dispo', dotColor: '#34d399' },
  { value: 'drop', label: 'Nouveau son sorti', dotColor: '#f43f5e' },
  { value: 'studio', label: 'En studio', dotColor: '#c084fc' },
  { value: 'booking', label: 'Bookable / Collabs', dotColor: '#fbbf24' },
];

export interface CreatorProfile {
  shortName: string;
  handle: string;
  bio: string;
  profileUrl: string;
  avatarUrl?: string;
  audioPreviewUrl?: string;
  audioTitle?: string;
  spaceTheme?: SpaceTheme;
  status?: CreatorStatus;
  bpm?: number;
  dailyNote?: string;
  satellites?: SatelliteLink[];
  epk?: CreatorEpk;
}

export interface PlanetLink {
  id: string;
  label: string;
  url: string;
}

export interface Planet {
  id: string;
  label: string;
  category: string;
  subtitle: string;
  orbitPercent: number;
  orbitShape: OrbitShape;
  orbitTilt: number;
  angle: number;
  speed: number;
  theme: PlanetTheme;
  icon?: PlanetIconType;
  orbitEmoji?: string;
  orbitEmojis?: string[];
  url: string;
  ctaText: string;
  links?: PlanetLink[];
  embedUrl?: string;
  releaseDate?: string;
  isBooking?: boolean;
  secretCode?: string;
  secretHint?: string;
  tourDates?: TourDate[];
  isFeatured?: boolean;
  clicks: number;
  active: boolean;
  previewTitle: string;
  previewStats: string;
  badgeColor: string;
}

export const MAX_PLANET_LINKS = 4;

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
      url: planet.url || 'https://orbit.bio',
    },
  ];
}

export const CREATOR: CreatorProfile = {
  shortName: 'ORB',
  handle: '@orbit.bio',
  bio: 'Ton univers créatif en orbite — musique, visuels & boutique',
  profileUrl: 'orbit.bio',
  dailyNote: 'Nouvel EP en préparation — reste en orbite ✨',
};

export const INITIAL_PLANETS: Planet[] = [
  {
    id: 'spotify',
    label: 'Spotify',
    category: 'Musique',
    subtitle: 'Écoute les derniers titres & playlists',
    orbitPercent: 52,
    orbitShape: 'circle',
    orbitTilt: 0,
    angle: 0.4,
    speed: 0.0022,
    theme: 'emerald',
    url: 'https://open.spotify.com',
    ctaText: 'Écouter sur Spotify',
    links: [
      { id: 'sp-1', label: 'Écouter sur Spotify', url: 'https://open.spotify.com' },
      { id: 'sp-2', label: 'Apple Music', url: 'https://music.apple.com' },
    ],
    clicks: 218,
    active: true,
    previewTitle: 'Nouvel EP — Édition Digitale',
    previewStats: 'Disponible en streaming HD',
    badgeColor: '#34d399',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    category: 'Vidéo',
    subtitle: 'Clips officiels, sessions live & coulisses',
    orbitPercent: 72,
    orbitShape: 'oval',
    orbitTilt: -24,
    angle: 2.1,
    speed: 0.0019,
    theme: 'volcanic',
    url: 'https://youtube.com',
    ctaText: 'Regarder sur YouTube',
    clicks: 163,
    active: true,
    previewTitle: 'Live Session — Studio Nocturne',
    previewStats: '4K • Nouveauté',
    badgeColor: '#fb7185',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    category: 'Social',
    subtitle: 'Photos, dates de tournée & stories',
    orbitPercent: 86,
    orbitShape: 'electron',
    orbitTilt: 30,
    angle: 3.9,
    speed: 0.0024,
    theme: 'royal',
    url: 'https://instagram.com',
    ctaText: 'Voir le profil',
    clicks: 124,
    active: true,
    previewTitle: 'Coulisses & Annonces',
    previewStats: 'Actif chaque jour',
    badgeColor: '#c084fc',
  },
  {
    id: 'merch',
    label: 'Boutique',
    category: 'Boutique',
    subtitle: 'Vinyles pressés, éditions limitées & merch',
    orbitPercent: 96,
    orbitShape: 'circle',
    orbitTilt: 0,
    angle: 5.2,
    speed: 0.0016,
    theme: 'amber',
    url: 'https://orbit.bio',
    ctaText: 'Accéder à la boutique',
    clicks: 96,
    active: true,
    previewTitle: 'Collection Capsule & Vinyles',
    previewStats: 'Stock limité • Livraison Europe',
    badgeColor: '#fbbf24',
  },
];

export const THEME_STYLES: Record<
  PlanetTheme,
  { sphereBg: string; glow: string; borderClass: string; label: string; badgeColor: string }
> = {
  cyber: {
    sphereBg: 'radial-gradient(circle at 30% 28%, #cffafe 0%, #06b6d4 42%, #1e3a8a 88%, #0f172a 100%)',
    glow: '0 0 18px rgba(0, 240, 255, 0.7), inset -4px -5px 10px rgba(2, 6, 23, 0.55), inset 2px 2px 6px rgba(255, 255, 255, 0.45)',
    borderClass: 'border-cyan-400/50',
    label: 'Bleu Cyber',
    badgeColor: '#00f0ff',
  },
  volcanic: {
    sphereBg: 'radial-gradient(circle at 30% 28%, #ffe4e6 0%, #f43f5e 42%, #881337 86%, #2d0614 100%)',
    glow: '0 0 18px rgba(244, 63, 94, 0.7), inset -4px -5px 10px rgba(24, 4, 12, 0.6), inset 2px 2px 6px rgba(255, 228, 230, 0.4)',
    borderClass: 'border-rose-400/50',
    label: 'Rouge Volcan',
    badgeColor: '#fb7185',
  },
  emerald: {
    sphereBg: 'radial-gradient(circle at 30% 28%, #d1fae5 0%, #10b981 42%, #064e3b 86%, #022c22 100%)',
    glow: '0 0 18px rgba(16, 185, 129, 0.7), inset -4px -5px 10px rgba(2, 24, 18, 0.6), inset 2px 2px 6px rgba(209, 250, 229, 0.45)',
    borderClass: 'border-emerald-400/50',
    label: 'Émeraude',
    badgeColor: '#34d399',
  },
  royal: {
    sphereBg: 'radial-gradient(circle at 30% 28%, #f3e8ff 0%, #a855f7 42%, #4c1d95 86%, #1e0b3d 100%)',
    glow: '0 0 18px rgba(168, 85, 247, 0.7), inset -4px -5px 10px rgba(20, 6, 44, 0.6), inset 2px 2px 6px rgba(243, 232, 255, 0.45)',
    borderClass: 'border-purple-400/50',
    label: 'Violet Royal',
    badgeColor: '#c084fc',
  },
  amber: {
    sphereBg: 'radial-gradient(circle at 30% 28%, #fef9c3 0%, #f59e0b 44%, #78350f 88%, #291203 100%)',
    glow: '0 0 18px rgba(245, 158, 11, 0.7), inset -4px -5px 10px rgba(34, 14, 3, 0.55), inset 2px 2px 6px rgba(254, 249, 195, 0.5)',
    borderClass: 'border-amber-400/50',
    label: 'Ambre Doré',
    badgeColor: '#fbbf24',
  },
  vinyl: {
    sphereBg: 'repeating-radial-gradient(circle at 50% 50%, #18181b 0px, #18181b 2px, #27272a 3px, #09090b 4px)',
    glow: '0 0 16px rgba(245, 158, 11, 0.6), inset 0 0 8px rgba(0, 0, 0, 0.85)',
    borderClass: 'border-amber-400/50',
    label: 'Vinyle',
    badgeColor: '#f59e0b',
  },
  nebula: {
    sphereBg: 'radial-gradient(circle at 28% 28%, #fce7f3 0%, #ec4899 42%, #701a75 84%, #2e0732 100%)',
    glow: '0 0 18px rgba(236, 72, 153, 0.72), inset -4px -5px 10px rgba(32, 5, 36, 0.6), inset 2px 2px 6px rgba(252, 231, 243, 0.45)',
    borderClass: 'border-pink-400/50',
    label: 'Nébuleuse',
    badgeColor: '#f472b6',
  },
  holo: {
    sphereBg: 'radial-gradient(circle at 28% 28%, #f0f9ff 0%, #38bdf8 38%, #6366f1 78%, #1e1b4b 100%)',
    glow: '0 0 18px rgba(125, 211, 252, 0.78), inset -4px -5px 10px rgba(15, 23, 42, 0.55), inset 2px 2px 6px rgba(255, 255, 255, 0.55)',
    borderClass: 'border-sky-300/50',
    label: 'Prisme Holo',
    badgeColor: '#7dd3fc',
  },
  saturn: {
    sphereBg: 'linear-gradient(155deg, #fef3c7 0%, #f59e0b 28%, #d97706 52%, #b45309 74%, #451a03 100%)',
    glow: '0 0 18px rgba(251, 191, 36, 0.7), inset -4px -5px 10px rgba(45, 18, 4, 0.65), inset 2px 2px 5px rgba(254, 243, 199, 0.55)',
    borderClass: 'border-amber-300/60',
    label: 'Saturne Doré (Anneaux)',
    badgeColor: '#fcd34d',
  },
  arctic: {
    sphereBg: 'radial-gradient(circle at 28% 26%, #ffffff 0%, #bae6fd 35%, #0284c7 75%, #082f49 100%)',
    glow: '0 0 20px rgba(186, 230, 253, 0.8), inset -4px -5px 10px rgba(8, 47, 73, 0.6), inset 2px 2px 7px rgba(255, 255, 255, 0.7)',
    borderClass: 'border-sky-200/60',
    label: 'Glace Polaire (Lune)',
    badgeColor: '#bae6fd',
  },
  eclipse: {
    sphereBg: 'radial-gradient(circle at 38% 38%, #18181b 0%, #09090b 62%, #ea580c 92%, #ffedd5 100%)',
    glow: '0 0 20px rgba(251, 146, 60, 0.85), 0 0 6px rgba(255, 237, 213, 0.7)',
    borderClass: 'border-orange-400/65',
    label: 'Éclipse Solaire',
    badgeColor: '#fb923c',
  },
  aurora: {
    sphereBg: 'radial-gradient(circle at 28% 28%, #99f6e4 0%, #14b8a6 36%, #6366f1 74%, #1e1b4b 100%)',
    glow: '0 0 20px rgba(45, 212, 191, 0.75), inset -4px -5px 10px rgba(15, 23, 42, 0.6), inset 2px 2px 6px rgba(204, 251, 241, 0.5)',
    borderClass: 'border-teal-300/60',
    label: 'Aurore Boréale',
    badgeColor: '#2dd4bf',
  },
  crimson: {
    sphereBg: 'radial-gradient(circle at 30% 26%, #fecaca 0%, #dc2626 42%, #7f1d1d 82%, #2a0707 100%)',
    glow: '0 0 18px rgba(239, 68, 68, 0.78), inset -4px -5px 10px rgba(38, 6, 6, 0.65), inset 2px 2px 5px rgba(254, 202, 202, 0.45)',
    borderClass: 'border-red-400/60',
    label: 'Lune de Sang (2 Lunes)',
    badgeColor: '#f87171',
  },
  prism: {
    sphereBg: 'linear-gradient(135deg, #fbcfe8 0%, #a5f3fc 45%, #c4b5fd 78%, #312e81 100%)',
    glow: '0 0 20px rgba(196, 181, 253, 0.8), inset -4px -5px 9px rgba(30, 27, 75, 0.55), inset 2px 2px 6px rgba(255, 255, 255, 0.65)',
    borderClass: 'border-indigo-300/60',
    label: 'Prisme Quartz (Gyro)',
    badgeColor: '#a5b4fc',
  },
};

export const CREATORS_DB: Record<
  string,
  { creator: CreatorProfile; planets: Planet[] }
> = {
  '2ken': {
    creator: {
      shortName: '2KN',
      handle: '@2ken',
      bio: 'Rap • Bête et Méchant, Contenu Sensible & 2KMIXTAPE — Altitude Music',
      profileUrl: 'orbit.bio/2ken',
      spaceTheme: 'blackhole',
      status: 'drop',
      bpm: 132,
      dailyNote: 'En studio sur les prochains titres — Altitude Music',
      satellites: [
        { id: 'sat-el', label: '@el.eleonorburgo', shortName: 'EL', slug: 'el', color: '#f472b6' },
        { id: 'sat-loup', label: '@l.o.u.p__', shortName: 'LP', slug: 'loupbellem', color: '#e2e8f0' },
      ],
      epk: {
        pressBio:
          '2Ken (Kenny) est un rappeur belge affilié au studio et collectif indépendant Altitude Music (Louvain-la-Neuve). Auteur des projets Bête et Méchant (avec Kanabo OG), Contenu Sensible et 2KMIXTAPE, il collabore régulièrement avec Kanabo OG, LeKo, Elko et Ginko.',
        pressPhotosUrl: 'https://www.instagram.com/2ken/',
        keyStats: ['EP Bête et Méchant', 'Contenu Sensible', 'Altitude Music (LLN)'],
        bookingEmail: 'booking@orbit.bio',
      },
    },
    planets: [
      {
        id: 'spotify',
        label: 'Streaming',
        category: 'Musique',
        subtitle: 'Bête et Méchant, Contenu Sensible, Made in Abyss & Ice Men',
        orbitPercent: 50,
        orbitShape: 'circle',
        orbitTilt: 0,
        angle: 0.4,
        speed: 0.0022,
        theme: 'vinyl',
        icon: 'music',
        orbitEmojis: ['✦'],
        isFeatured: true,
        url: 'https://open.spotify.com/search/2Ken',
        ctaText: 'Écouter 2Ken sur Spotify',
        links: [
          {
            id: '2ken-sp-1',
            label: 'Spotify — Discographie 2Ken',
            url: 'https://open.spotify.com/search/2Ken',
          },
          {
            id: '2ken-sp-2',
            label: 'EP Bête et Méchant (avec Kanabo OG)',
            url: 'https://open.spotify.com/search/2Ken%20Kanabo%20OG',
          },
          {
            id: '2ken-sp-3',
            label: 'Contenu Sensible — Politiciens & Unfollow',
            url: 'https://open.spotify.com/search/Contenu%20Sensible%202Ken',
          },
          {
            id: '2ken-sp-4',
            label: 'Apple Music — 2Ken',
            url: 'https://music.apple.com/search?term=2Ken',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'Bête et Méchant • Contenu Sensible',
        previewStats: 'Altitude Music / Santôryû',
        badgeColor: '#f8fafc',
      },
      {
        id: 'youtube',
        label: 'YouTube',
        category: 'Clips & Freestyles',
        subtitle: 'Freestyle Altitude, Poisson laid, Dumb&Dumber & 2KMIXTAPE',
        orbitPercent: 68,
        orbitShape: 'oval',
        orbitTilt: -24,
        angle: 2.2,
        speed: 0.0019,
        theme: 'eclipse',
        icon: 'play',
        url: 'https://www.youtube.com/results?search_query=2Ken+Altitude+Music',
        ctaText: 'Clips & Freestyles sur YouTube',
        links: [
          {
            id: '2ken-yt-1',
            label: 'Freestyle Altitude & Clips 2Ken',
            url: 'https://www.youtube.com/results?search_query=2Ken+Altitude+Music',
          },
          {
            id: '2ken-yt-2',
            label: 'Poisson laid (feat. Kanabo OG)',
            url: 'https://www.youtube.com/results?search_query=2Ken+Poisson+laid',
          },
          {
            id: '2ken-yt-3',
            label: '2KMIXTAPE — Sessions & Visuels',
            url: 'https://www.youtube.com/results?search_query=2KMIXTAPE',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'Freestyle Altitude • Poisson laid',
        previewStats: 'YouTube • Visuels officiels',
        badgeColor: '#e2e8f0',
      },
      {
        id: 'instagram',
        label: 'Instagram',
        category: 'Social & Collectif',
        subtitle: 'Actus, coulisses studio & collectif Altitude Music',
        orbitPercent: 84,
        orbitShape: 'electron',
        orbitTilt: 30,
        angle: 4.0,
        speed: 0.0021,
        theme: 'arctic',
        icon: 'camera',
        url: 'https://www.instagram.com/2ken/',
        ctaText: 'Suivre @2ken',
        links: [
          {
            id: '2ken-ig-1',
            label: 'Instagram Officiel @2ken',
            url: 'https://www.instagram.com/2ken/',
          },
          {
            id: '2ken-ig-2',
            label: 'Collectif @alt_itude.music',
            url: 'https://www.instagram.com/alt_itude.music/',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'Studio, Sorties & Annonces',
        previewStats: 'Louvain-la-Neuve • Belgique',
        badgeColor: '#cbd5e1',
      },
      {
        id: 'booking',
        label: 'Booking & Feats',
        category: 'Pro / Live',
        subtitle: 'Concerts, premières parties, featurings & studio',
        orbitPercent: 96,
        orbitShape: 'circle',
        orbitTilt: 0,
        angle: 5.4,
        speed: 0.0016,
        theme: 'holo',
        icon: 'bolt',
        isBooking: true,
        url: 'https://www.instagram.com/alt_itude.music/',
        ctaText: 'Contacter le management',
        links: [
          {
            id: '2ken-bk-1',
            label: 'Site Altitude Music',
            url: 'https://altitudemusic.be',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'Scène, Featurings & Studio',
        previewStats: 'Réponse directe via formulaire',
        badgeColor: '#94a3b8',
      },
    ],
  },
  el: {
    creator: {
      shortName: 'EL',
      handle: '@el.eleonorburgo',
      bio: 'Chanteuse, actrice & musicienne — EL, Les Marie-Claire & Voix Authentique',
      profileUrl: 'orbit.bio/el',
      spaceTheme: 'nebula',
      status: 'tour',
      bpm: 78,
      dailyNote: 'Répétitions vocales et nouvelles dates en préparation',
      satellites: [
        { id: 'sat-2ken', label: '@2ken', shortName: '2KN', slug: '2ken', color: '#e2e8f0' },
        { id: 'sat-loup', label: '@l.o.u.p__', shortName: 'LP', slug: 'loupbellem', color: '#38bdf8' },
      ],
      epk: {
        pressBio:
          'Éléonor Burgo (EL) est une chanteuse, actrice et musicienne belgo-française. Formée à l’Institut Jaques-Dalcroze à Bruxelles et membre du trio vocal rétro/swing Les Marie-Claire, elle mêle chant, comédie musicale (Chicago), clips (The Ultimate Dreamers) et écriture sur Voix Authentique.',
        pressPhotosUrl: 'https://voixauthentique.com',
        keyStats: ['Chanteuse & Actrice', 'Trio Les Marie-Claire', 'Bruxelles • Louvain-la-Neuve'],
        bookingEmail: 'booking@orbit.bio',
      },
    },
    planets: [
      {
        id: 'musique',
        label: 'Musique & Chant',
        category: 'Univers Vocal',
        subtitle: 'Projet solo EL, Les Marie-Claire (swing 30s-40s) & Blue Elles',
        orbitPercent: 48,
        orbitShape: 'circle',
        orbitTilt: 0,
        angle: 0.5,
        speed: 0.0021,
        theme: 'aurora',
        icon: 'music',
        isFeatured: true,
        url: 'https://open.spotify.com',
        ctaText: 'Écouter EL sur Spotify',
        links: [
          {
            id: 'el-mus-1',
            label: 'Projet Solo EL (Streaming)',
            url: 'https://open.spotify.com',
          },
          {
            id: 'el-mus-2',
            label: 'Trio Vocal Les Marie-Claire (Rétro / Swing)',
            url: 'https://www.youtube.com/results?search_query=Les+Marie-Claire+trio+vocal',
          },
          {
            id: 'el-mus-3',
            label: 'Harmonies & Sessions Acoustiques',
            url: 'https://www.youtube.com/results?search_query=Eleonor+Burgo',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'EL • Les Marie-Claire • Blue Elles',
        previewStats: 'Chant • Harmonies • Institut Jaques-Dalcroze',
        badgeColor: '#2dd4bf',
      },
      {
        id: 'scene-video',
        label: 'Scène & Clips',
        category: 'Vidéo & Live',
        subtitle: 'Clip "A Day In The Life", comédie musicale Chicago & concerts',
        orbitPercent: 64,
        orbitShape: 'oval',
        orbitTilt: -24,
        angle: 2.0,
        speed: 0.0018,
        theme: 'nebula',
        icon: 'play',
        url: 'https://www.youtube.com/results?search_query=The+Ultimate+Dreamers+A+Day+In+The+Life',
        ctaText: 'Voir le clip "A Day In The Life"',
        links: [
          {
            id: 'el-vid-1',
            label: 'Clip — A Day In The Life (The Ultimate Dreamers)',
            url: 'https://www.youtube.com/results?search_query=The+Ultimate+Dreamers+A+Day+In+The+Life',
          },
          {
            id: 'el-vid-2',
            label: 'Extraits Théâtre & Comédie Musicale',
            url: 'https://www.youtube.com/results?search_query=Eleonor+Burgo',
          },
        ],
        tourDates: [
          {
            id: 'el-d1',
            date: '14 Fév',
            city: 'Louvain-la-Neuve',
            venue: 'Ferme du Biéreau',
            ticketUrl: 'https://voixauthentique.com',
          },
          {
            id: 'el-d2',
            date: '28 Fév',
            city: 'Bruxelles',
            venue: 'Atelier Marcel Hastir',
            soldOut: true,
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'Clips, Théâtre & Agenda Live',
        previewStats: 'Actrice & Interprète',
        badgeColor: '#f472b6',
      },
      {
        id: 'voix-authentique',
        label: 'Voix Authentique',
        category: 'Écriture & Blog',
        subtitle: 'Articles, carnet artistique & réflexions sur la voix',
        orbitPercent: 78,
        orbitShape: 'electron',
        orbitTilt: 28,
        angle: 3.6,
        speed: 0.0022,
        theme: 'saturn',
        icon: 'star',
        orbitEmojis: ['✦'],
        url: 'https://voixauthentique.com',
        ctaText: 'Lire Voix Authentique',
        links: [
          {
            id: 'el-blog-1',
            label: 'Site & Blog Voix Authentique',
            url: 'https://voixauthentique.com',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'Voix Authentique — Carnet de Création',
        previewStats: 'voixauthentique.com',
        badgeColor: '#fcd34d',
      },
      {
        id: 'instagram',
        label: 'Instagram',
        category: 'Social',
        subtitle: 'Répétitions, shootings, coulisses & dates de scène',
        orbitPercent: 89,
        orbitShape: 'oval',
        orbitTilt: 18,
        angle: 4.9,
        speed: 0.0017,
        theme: 'arctic',
        icon: 'camera',
        url: 'https://www.instagram.com/',
        ctaText: 'Suivre EL sur Instagram',
        links: [
          {
            id: 'el-ig-1',
            label: 'Instagram Officiel EL',
            url: 'https://www.instagram.com/',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'Coulisses & Actualités',
        previewStats: 'Bruxelles • Louvain-la-Neuve',
        badgeColor: '#bae6fd',
      },
      {
        id: 'booking-el',
        label: 'Booking & Projets',
        category: 'Contact Pro',
        subtitle: 'Concerts, événements privés, voix studio & théâtre',
        orbitPercent: 97,
        orbitShape: 'circle',
        orbitTilt: 0,
        angle: 5.9,
        speed: 0.0015,
        theme: 'prism',
        icon: 'heart',
        isBooking: true,
        url: 'https://voixauthentique.com',
        ctaText: 'Proposer un projet',
        links: [
          {
            id: 'el-bk-1',
            label: 'Contact via Voix Authentique',
            url: 'https://voixauthentique.com',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'Scène, Studio & Collaborations',
        previewStats: 'Formulaire direct intégré',
        badgeColor: '#a5b4fc',
      },
    ],
  },
  loupbellem: {
    creator: {
      shortName: 'LOUP',
      handle: '@l.o.u.p__',
      bio: 'Graffeur, muraliste & illustrateur — Belgique • HEAR Strasbourg',
      profileUrl: 'orbit.bio/loupbellem',
      spaceTheme: 'cyber',
      status: 'booking',
      bpm: 108,
      dailyNote: 'Nouvelles fresques & véhicules imaginaires en préparation',
      satellites: [
        { id: 'sat-2ken', label: '@2ken', shortName: '2KN', slug: '2ken', color: '#e2e8f0' },
        { id: 'sat-el', label: '@el.eleonorburgo', shortName: 'EL', slug: 'el', color: '#f472b6' },
      ],
      epk: {
        pressBio:
          'Loup Bellem (@l.o.u.p__) est un artiste plasticien, graffeur et illustrateur belge formé en master illustration à la HEAR (Strasbourg). Son univers graphique minimaliste et coloré, peuplé de créatures hybrides et de véhicules imaginaires, s’exprime sur fresques monumentales (parcours Khrôma, Strasbourg, Louvain-la-Neuve) et commandes culturelles (L’Atelier Rodin — Musée Rodin).',
        pressPhotosUrl: 'https://www.instagram.com/l.o.u.p__/',
        keyStats: ['HEAR Strasbourg', 'Collab Musée Rodin', 'Fresques BE & FR'],
        bookingEmail: 'booking@orbit.bio',
      },
    },
    planets: [
      {
        id: 'instagram',
        label: 'Instagram',
        category: 'Galerie & WIP',
        subtitle: 'Créatures hybrides, Véhicules Imaginaires & fresques',
        orbitPercent: 48,
        orbitShape: 'circle',
        orbitTilt: 0,
        angle: 0.4,
        speed: 0.0022,
        theme: 'prism',
        icon: 'camera',
        isFeatured: true,
        url: 'https://www.instagram.com/l.o.u.p__/',
        ctaText: 'Voir @l.o.u.p__ sur Instagram',
        links: [
          {
            id: 'loup-ig-1',
            label: 'Instagram Officiel @l.o.u.p__',
            url: 'https://www.instagram.com/l.o.u.p__/',
          },
          {
            id: 'loup-ig-2',
            label: 'Reels & Time-lapses Fresques',
            url: 'https://www.instagram.com/l.o.u.p__/reels/',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'Galerie Visuelle & Street Art',
        previewStats: 'Belgique • Strasbourg',
        badgeColor: '#a5b4fc',
      },
      {
        id: 'fresques',
        label: 'Fresques & Murs',
        category: 'Street Art',
        subtitle: 'Parcours Khrôma (Hannut), Strasbourg & Louvain-la-Neuve',
        orbitPercent: 64,
        orbitShape: 'oval',
        orbitTilt: -24,
        angle: 1.9,
        speed: 0.0019,
        theme: 'volcanic',
        icon: 'fire',
        url: 'https://streetartcities.com',
        ctaText: 'Explorer la carte Street Art',
        links: [
          {
            id: 'loup-st-1',
            label: 'Carte Street Art Cities',
            url: 'https://streetartcities.com',
          },
          {
            id: 'loup-st-2',
            label: 'Street Art Map Europe',
            url: 'https://streetartmap.eu',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'Murs Grand Format & Jams Graffiti',
        previewStats: 'Strasbourg • Hannut • LLN',
        badgeColor: '#fb7185',
      },
      {
        id: 'illustration',
        label: 'Illustration',
        category: 'Projets & Presse',
        subtitle: 'L’Atelier Rodin (Musée Rodin), HEAR & COZE Magazine',
        orbitPercent: 78,
        orbitShape: 'electron',
        orbitTilt: 30,
        angle: 3.5,
        speed: 0.0023,
        theme: 'emerald',
        icon: 'star',
        orbitEmojis: ['✦'],
        url: 'https://www.musee-rodin.fr',
        ctaText: 'Collab — L’Atelier Rodin',
        links: [
          {
            id: 'loup-ill-1',
            label: 'Visuels L’Atelier Rodin (Musée Rodin)',
            url: 'https://www.musee-rodin.fr',
          },
          {
            id: 'loup-ill-2',
            label: 'Article COZE Magazine — Véhicules Imaginaires',
            url: 'https://www.coze.fr',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'Illustration & Commandes Culturelles',
        previewStats: 'HEAR Strasbourg • Musée Rodin',
        badgeColor: '#34d399',
      },
      {
        id: 'expos',
        label: 'Expos & Events',
        category: 'Agenda',
        subtitle: 'Vernissages, festivals d’art urbain & live painting',
        orbitPercent: 89,
        orbitShape: 'oval',
        orbitTilt: 16,
        angle: 4.8,
        speed: 0.0017,
        theme: 'aurora',
        icon: 'diamond',
        url: 'https://www.instagram.com/l.o.u.p__/',
        ctaText: 'Voir les prochaines expos',
        links: [
          {
            id: 'loup-ex-1',
            label: 'Annonces Vernissages & Jams',
            url: 'https://www.instagram.com/l.o.u.p__/',
          },
        ],
        tourDates: [
          {
            id: 'loup-d1',
            date: 'Printemps',
            city: 'Strasbourg',
            venue: 'Atelier & Exposition Collective',
            ticketUrl: 'https://www.instagram.com/l.o.u.p__/',
          },
          {
            id: 'loup-d2',
            date: 'Été',
            city: 'Belgique',
            venue: 'Parcours Mural & Live Painting',
            ticketUrl: 'https://streetartcities.com',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'Expositions & Live Painting',
        previewStats: 'France • Belgique',
        badgeColor: '#2dd4bf',
      },
      {
        id: 'boutique',
        label: 'Boutique & Devis',
        category: 'Boutique',
        subtitle: 'Sérigraphies limitées, prints signés & commandes murales',
        orbitPercent: 97,
        orbitShape: 'circle',
        orbitTilt: 0,
        angle: 5.8,
        speed: 0.0015,
        theme: 'saturn',
        icon: 'shop',
        isBooking: true,
        url: 'https://www.instagram.com/l.o.u.p__/',
        ctaText: 'Commander un print / une fresque',
        links: [
          {
            id: 'loup-shop-1',
            label: 'Prints & Sérigraphies (Éditions limitées)',
            url: 'https://www.instagram.com/l.o.u.p__/',
          },
          {
            id: 'loup-shop-2',
            label: 'Demander un devis fresque murale',
            url: 'mailto:contact@orbit.bio?subject=Projet%20Fresque%20Loup%20Bellem',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'Éditions Limitées & Commandes Sur-Mesure',
        previewStats: 'Formulaire devis direct intégré',
        badgeColor: '#fcd34d',
      },
    ],
  },
};