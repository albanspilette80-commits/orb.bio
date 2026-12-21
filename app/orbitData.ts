export type PlanetTheme =
  | 'cyber'
  | 'emerald'
  | 'eclipse'
  | 'amber'
  | 'royal'
  | 'crimson'
  | 'vinyl'
  | 'prism';

export type OrbitShape = 'circle' | 'oval' | 'electron' | 'comet';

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
    label: 'Cyber Cyan',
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

export type FontStyle = 'futuristic' | 'editorial' | 'street';
export type StarShape =
  | 'circle'
  | 'double-ring'
  | 'diamond'
  | 'pulsar'
  | 'eclipse'
  | 'supernova'
  | 'saturn'
  | 'blackhole'
  | 'gyroscope'
  | 'portal';
export type SoundTone = 'crystalline' | 'deep' | 'warm';

export const FONT_STYLE_OPTIONS: { value: FontStyle; label: string; className: string }[] = [
  { value: 'futuristic', label: 'Futuriste (Sans)', className: 'font-sans' },
  { value: 'editorial', label: 'Éditorial (Serif)', className: 'font-serif' },
  { value: 'street', label: 'Brut / Street (Mono)', className: 'font-mono' },
];

export const STAR_SHAPE_OPTIONS: { value: StarShape; label: string }[] = [
  { value: 'circle', label: 'Cercle Classique' },
  { value: 'double-ring', label: 'Double Anneau' },
  { value: 'diamond', label: 'Losange Néon' },
  { value: 'pulsar', label: 'Pulsar Rayonnant' },
  { value: 'eclipse', label: 'Éclipse Solaire' },
  { value: 'supernova', label: 'Supernova (Rayons)' },
  { value: 'saturn', label: 'Anneau Saturne' },
  { value: 'blackhole', label: 'Trou Noir' },
  { value: 'gyroscope', label: 'Gyroscope 3D' },
  { value: 'portal', label: 'Portail Vortex' },
];

export const SOUND_TONE_OPTIONS: { value: SoundTone; label: string }[] = [
  { value: 'crystalline', label: 'Cristallin (Pop)' },
  { value: 'deep', label: 'Grave (Rap / Techno)' },
  { value: 'warm', label: 'Chaud (Ambient)' },
];

export const ACCENT_COLOR_PRESETS = [
  '#00f0ff',
  '#34d399',
  '#fb923c',
  '#f472b6',
  '#fbbf24',
  '#e2e8f0',
];

export type BookingChannel = 'email' | 'instagram' | 'whatsapp' | 'url';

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
  rotatingNotes?: string[];
  fontStyle?: FontStyle;
  accentColor?: string;
  starShape?: StarShape;
  soundTone?: SoundTone;
  bookingChannel?: BookingChannel;
  bookingTarget?: string;
  chatWelcome?: string;
  satellites?: SatelliteLink[];
  epk?: CreatorEpk;
  vcard?: {
    fullName?: string;
    phone?: string;
    email?: string;
    organization?: string;
    city?: string;
    note?: string;
  };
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
  planetEffect?: 'auto' | StarShape;
  icon?: PlanetIconType;
  orbitEmoji?: string;
  orbitEmojis?: string[];
  url: string;
  ctaText: string;
  links?: PlanetLink[];
  embedUrl?: string;
  preSaveUrl?: string;
  galleryImages?: string[];
  releaseDate?: string;
  isMeteor?: boolean;
  isBooking?: boolean;
  secretCode?: string;
  secretHint?: string;
  tourDates?: TourDate[];
  isFeatured?: boolean;
  clicks: number;
  active: boolean;
  previewTitle: string;
  previewStats: string;
  showPreview?: boolean;
  badgeColor: string;
}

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
      url: planet.url || 'https://orb.bio',
    },
  ];
}

export const CREATOR: CreatorProfile = {
  shortName: 'ORB',
  handle: 'ORB',
  bio: 'Ton univers créatif en orbite — musique, visuels & boutique',
  profileUrl: 'orb.bio',
  audioTitle: '',
  audioPreviewUrl: '',
  dailyNote: '',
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
    clicks: 0,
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
    orbitPercent: 83,
    orbitShape: 'oval',
    orbitTilt: -34,
    angle: 2.1,
    speed: 0.0019,
    theme: 'crimson',
    url: 'https://youtube.com',
    ctaText: 'Regarder sur YouTube',
    clicks: 0,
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
    clicks: 0,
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
    url: 'https://orb.bio',
    ctaText: 'Accéder à la boutique',
    clicks: 0,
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
    sphereBg: 'radial-gradient(circle at 30% 25%, #f0f9ff 0%, #38bdf8 34%, #0284c7 68%, #0c1938 100%)',
    glow: '0 0 22px rgba(56, 189, 248, 0.85), inset -4px -5px 9px rgba(2, 6, 23, 0.55), inset 2px 2px 6px rgba(240, 249, 255, 0.7)',
    borderClass: 'border-cyan-400/65',
    label: 'Cyan',
    badgeColor: '#38bdf8',
  },
  emerald: {
    sphereBg: 'radial-gradient(circle at 30% 25%, #ecfdf5 0%, #34d399 36%, #059669 70%, #022c22 100%)',
    glow: '0 0 22px rgba(16, 185, 129, 0.85), inset -4px -5px 9px rgba(2, 24, 18, 0.55), inset 2px 2px 6px rgba(236, 253, 245, 0.65)',
    borderClass: 'border-emerald-400/65',
    label: 'Émeraude',
    badgeColor: '#34d399',
  },
  eclipse: {
    sphereBg: 'radial-gradient(circle at 50% 50%, #000000 0%, #000000 76%, #ea580c 88%, #fef08a 95%, #ffffff 100%)',
    glow: '0 0 0 1.5px rgba(255, 255, 255, 0.96), 0 0 8px rgba(254, 240, 138, 0.95), 0 0 18px rgba(249, 115, 22, 0.98), inset 0 0 6px #000000',
    borderClass: 'border-white',
    label: 'Éclipse',
    badgeColor: '#fb923c',
  },
  amber: {
    sphereBg: 'radial-gradient(circle at 30% 25%, #fefce8 0%, #fbbf24 38%, #d97706 72%, #451a03 100%)',
    glow: '0 0 20px rgba(251, 191, 36, 0.82), inset -4px -5px 9px rgba(45, 18, 3, 0.5), inset 2px 2px 6px rgba(254, 252, 232, 0.65)',
    borderClass: 'border-amber-400/60',
    label: 'Ambre',
    badgeColor: '#fbbf24',
  },
  royal: {
    sphereBg: 'radial-gradient(circle at 28% 24%, #fae8ff 0%, #c084fc 32%, #7c3aed 66%, #1e1b4b 100%)',
    glow: '0 0 24px rgba(192, 132, 252, 0.88), inset -4px -5px 9px rgba(24, 10, 58, 0.58), inset 2px 2px 6px rgba(250, 232, 255, 0.72)',
    borderClass: 'border-fuchsia-400/65',
    label: 'Violet',
    badgeColor: '#c084fc',
  },
  crimson: {
    sphereBg: 'radial-gradient(circle at 28% 24%, #ffe4e6 0%, #fb7185 28%, #e11d48 64%, #4c0519 100%)',
    glow: '0 0 22px rgba(244, 63, 94, 0.88), inset -4px -5px 9px rgba(56, 4, 18, 0.58), inset 2px 2px 6px rgba(255, 228, 230, 0.65)',
    borderClass: 'border-rose-400/70',
    label: 'Rouge',
    badgeColor: '#fb7185',
  },
  vinyl: {
    sphereBg: 'radial-gradient(circle at 50% 50%, #fbbf24 0% 16%, #18181b 18% 26%, #27272a 28% 36%, #09090b 38% 100%)',
    glow: '0 0 20px rgba(251, 191, 36, 0.72), inset 0 0 8px rgba(0, 0, 0, 0.88), inset 2px 2px 5px rgba(255, 255, 255, 0.22)',
    borderClass: 'border-amber-400/60',
    label: 'Vinyle',
    badgeColor: '#f59e0b',
  },
  prism: {
    sphereBg: 'radial-gradient(circle at 28% 24%, #ffffff 0%, #e0f2fe 24%, #c4b5fd 52%, #f472b6 76%, #312e81 100%)',
    glow: '0 0 24px rgba(196, 181, 253, 0.92), 0 0 10px rgba(224, 242, 254, 0.7), inset -4px -5px 9px rgba(49, 46, 129, 0.55), inset 2px 2px 7px rgba(255, 255, 255, 0.9)',
    borderClass: 'border-sky-200/75',
    label: 'Prisme',
    badgeColor: '#c4b5fd',
  },
};

export const CREATORS_DB: Record<string, { creator: CreatorProfile; planets: Planet[] }> = {};
