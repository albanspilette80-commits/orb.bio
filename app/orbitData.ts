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

export const CREATORS_DB: Record<
  string,
  { creator: CreatorProfile; planets: Planet[] }
> = {
  '2ken': {
    creator: {
      shortName: '2KN',
      handle: '@2ken',
      bio: 'Rap • Bête et Méchant, Contenu Sensible & 2KMIXTAPE — Altitude Music',
      profileUrl: 'orb.bio/2ken',
      avatarUrl: '/avatars/2ken.jpg',
      spaceTheme: 'blackhole',
      status: 'drop',
      bpm: 132,
      fontStyle: 'street',
      starShape: 'diamond',
      soundTone: 'deep',
      accentColor: '#e2e8f0',
      dailyNote: 'En studio sur les prochains titres — Altitude Music',
      rotatingNotes: [
        'En studio sur les prochains titres — Altitude Music',
        '2KMIXTAPE dispo sur Spotify',
        'Booking & Feats ouverts',
      ],
      satellites: [
        { id: 'sat-el', label: '@el.eleonorburgo', shortName: 'EL', slug: 'el', color: '#f472b6' },
        { id: 'sat-loup', label: '@l.o.u.p__', shortName: 'LP', slug: 'loupbellem', color: '#e2e8f0' },
      ],
      epk: {
        pressBio:
          '2Ken (Kenny) est un rappeur belge affilié au studio et collectif indépendant Altitude Music (Louvain-la-Neuve). Auteur des projets Bête et Méchant (avec Kanabo OG), Contenu Sensible et 2KMIXTAPE, il collabore régulièrement avec Kanabo OG, LeKo, Elko et Ginko.',
        pressPhotosUrl: 'https://www.instagram.com/2ken_1342/',
        keyStats: ['EP Bête et Méchant', 'Contenu Sensible', 'Altitude Music (LLN)'],
        bookingEmail: 'booking@orb.bio',
      },
    },
    planets: [
      {
        id: 'spotify',
        label: 'Spotify',
        category: 'Musique',
        subtitle: '2ken sur Spotify & projet 2KMIXTAPE',
        orbitPercent: 50,
        orbitShape: 'circle',
        orbitTilt: 0,
        angle: 0.4,
        speed: 0.0022,
        theme: 'emerald',
        icon: 'music',
        orbitEmojis: ['✦'],
        isFeatured: true,
        url: 'https://open.spotify.com/intl-fr/artist/5j4KDLnSFnMTLxWpVqpE6g',
        ctaText: '2ken Spotify',
        links: [
          {
            id: '2ken-sp-1',
            label: '2ken Spotify',
            url: 'https://open.spotify.com/intl-fr/artist/5j4KDLnSFnMTLxWpVqpE6g',
          },
          {
            id: '2ken-sp-2',
            label: '2KMIXTAPE',
            url: 'https://open.spotify.com/intl-fr/album/6vU4N5R3o3gBJ8HXVeyMMM',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: '2ken • 2KMIXTAPE',
        previewStats: 'Altitude Music / Santôryû',
        badgeColor: '#34d399',
      },
      {
        id: 'youtube',
        label: 'YouTube',
        category: 'Clips & Discographie',
        subtitle: 'Chaîne officielle, clips & sessions',
        orbitPercent: 68,
        orbitShape: 'oval',
        orbitTilt: -24,
        angle: 2.2,
        speed: 0.0019,
        theme: 'eclipse',
        icon: 'play',
        url: 'https://www.youtube.com/channel/UCYgqINtq3W3_9ksOwOYHvNw',
        ctaText: 'YT Discographie',
        links: [
          {
            id: '2ken-yt-1',
            label: 'YT Discographie',
            url: 'https://www.youtube.com/channel/UCYgqINtq3W3_9ksOwOYHvNw',
          },
          {
            id: '2ken-yt-2',
            label: 'Clip sur YouTube',
            url: 'https://www.youtube.com/watch?v=jZCvtHTtjic&list=RDjZCvtHTtjic&start_radio=1',
          },
          {
            id: '2ken-yt-3',
            label: 'Clip sur YouTube',
            url: 'https://www.youtube.com/watch?v=IKk9IwmbQHo&list=RDIKk9IwmbQHo&start_radio=1',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'Discographie & Clips Officiels',
        previewStats: 'YouTube • Visuels officiels',
        badgeColor: '#fb923c',
      },
      {
        id: 'instagram',
        label: 'Instagram',
        category: 'Social & Collectif',
        subtitle: 'Actus, coulisses studio & collectifs',
        orbitPercent: 84,
        orbitShape: 'electron',
        orbitTilt: 30,
        angle: 4.0,
        speed: 0.0021,
        theme: 'prism',
        icon: 'camera',
        url: 'https://www.instagram.com/2ken_1342/',
        ctaText: 'Suivre @2ken_1342',
        links: [
          {
            id: '2ken-ig-1',
            label: 'Instagram Officiel @2ken_1342',
            url: 'https://www.instagram.com/2ken_1342/',
          },
          {
            id: '2ken-ig-2',
            label: 'Collectif @alt_itude.music',
            url: 'https://www.instagram.com/alt_itude.music/',
          },
          {
            id: '2ken-ig-3',
            label: 'Collectif @santoryu.str',
            url: 'https://www.instagram.com/santoryu.str/?__d=1%2B',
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
        theme: 'cyber',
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
      bio: 'Chanteuse, actrice & musicienne — EL, Scène & Art',
      profileUrl: 'orb.bio/el',
      spaceTheme: 'emerald',
      status: 'tour',
      bpm: 160,
      fontStyle: 'editorial',
      starShape: 'double-ring',
      soundTone: 'crystalline',
      accentColor: '#34d399',
      dailyNote: 'uploading...',
      rotatingNotes: [
        'uploading...',
        'Piano Ghost — Clip officiel disponible',
        'Nouvelles dates en préparation',
      ],
      satellites: [
        { id: 'sat-2ken', label: '@2ken', shortName: '2KN', slug: '2ken', color: '#e2e8f0' },
        { id: 'sat-loup', label: '@l.o.u.p__', shortName: 'LP', slug: 'loupbellem', color: '#38bdf8' },
      ],
      epk: {
        pressBio:
          'Eleonor Burgo (EL) est une chanteuse, actrice et musicienne belgo-française. Formée à l’Institut Jaques-Dalcroze à Bruxelles et membre du trio vocal rétro/swing Les Marie-Claire, elle mêle chant, comédie musicale (Chicago), clips (The Ultimate Dreamers) et création artistique.',
        pressPhotosUrl: 'https://www.instagram.com/',
        keyStats: ['Chanteuse & Actrice', 'Trio Les Marie-Claire', 'Bruxelles • Louvain-la-Neuve'],
        bookingEmail: 'booking@orb.bio',
      },
    },
    planets: [
    
      {
        id: 'scene-video',
        label: 'Scène & Clips',
        category: 'Vidéo & Live',
        subtitle: 'Piano Ghost (The Ultimate Dreamers) & David Bowie Sound and Vision 2026',
        orbitPercent: 64,
        orbitShape: 'oval',
        orbitTilt: -24,
        angle: 2.0,
        speed: 0.0048,
        theme: 'eclipse',
        icon: 'play',
        url: 'https://www.youtube.com/results?search_query=The+Ultimate+Dreamers+-+Piano+Ghost+%28official+video%29',
        ctaText: 'The Ultimate Dreamers — Piano Ghost (Official Video)',
        links: [
          {
            id: 'el-vid-1',
            label: 'The Ultimate Dreamers - Piano Ghost (official video)',
            url: 'https://www.youtube.com/results?search_query=The+Ultimate+Dreamers+-+Piano+Ghost+%28official+video%29',
          },
          {
            id: 'el-vid-2',
            label: 'David Bowie — Sound and Vision 2026',
            url: 'https://www.youtube.com/results?search_query=David+Bowie+sound+and+vision+2026',
          },
        ],
        tourDates: [
          {
            id: 'el-d1',
            date: '14 Fév',
            city: 'Louvain-la-Neuve',
            venue: 'Ferme du Biéreau',
            ticketUrl: 'https://www.instagram.com/',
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
        previewTitle: 'Clips Officiels & Agenda Live',
        previewStats: 'Actrice & Interprète',
        badgeColor: '#fb923c',
      },
      {
        id: 'art',
        label: 'Art',
        category: 'Création & Visuels',
        subtitle: 'Univers visuel, shootings, créations & inspirations',
        orbitPercent: 78,
        orbitShape: 'electron',
        orbitTilt: 28,
        angle: 3.6,
        speed: 0.0055,
        theme: 'amber',
        icon: 'star',
        orbitEmojis: ['✦'],
        url: 'https://www.instagram.com/eleonor_burgo/',
        ctaText: 'Explorer la galerie Art',
        links: [
          {
            id: 'el-art-1',
            label: 'Galerie & Créations Visuelles',
            url: 'https://www.instagram.com/eleonor_burgo/',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'Art, Photographie & Direction Visuelle',
        previewStats: 'Projets & archives créatives',
        badgeColor: '#fbbf24',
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
        speed: 0.0046,
        theme: 'prism',
        icon: 'camera',
        url: 'https://www.instagram.com/eleonor_burgo/',
        ctaText: 'Suivre EL sur Instagram',
        links: [
          {
            id: 'el-ig-1',
            label: 'Instagram Officiel EL',
            url: 'https://www.instagram.com/eleonor_burgo/',
          },
          {
            id: 'el-fb-1',
            label: 'Facebook — Eleonor Burgo',
            url: 'https://www.facebook.com/search/top?q=eleonor%20burgo&locale=fr_FR',
          },
          {
            id: 'el-fb-2',
            label: 'Facebook — Les Marie-Claire',
            url: 'https://www.facebook.com/LesMarieClaire/',
          },
        ],
        clicks: 0,
        active: true,
        previewTitle: 'Coulisses & Actualités',
        previewStats: 'Bruxelles • Louvain-la-Neuve',
        badgeColor: '#a5b4fc',
      },
      
    ],
  },
  loupbellem: {
    creator: {
      shortName: 'LOUP',
      handle: '@l.o.u.p__',
      bio: 'Graffeur, muraliste & illustrateur — Belgique • HEAR Strasbourg',
      profileUrl: 'orb.bio/loupbellem',
      spaceTheme: 'cyber',
      status: 'booking',
      bpm: 108,
      fontStyle: 'street',
      starShape: 'circle',
      soundTone: 'warm',
      accentColor: '#38bdf8',
      dailyNote: 'Nouvelles fresques & véhicules imaginaires en préparation',
      rotatingNotes: [
        'Nouvelles fresques & véhicules imaginaires',
        'Prints signés & commandes murales',
        'Belgique • HEAR Strasbourg',
      ],
      satellites: [
        { id: 'sat-2ken', label: '@2ken', shortName: '2KN', slug: '2ken', color: '#e2e8f0' },
        { id: 'sat-el', label: '@el.eleonorburgo', shortName: 'EL', slug: 'el', color: '#f472b6' },
      ],
      epk: {
        pressBio:
          'Loup Bellem (@l.o.u.p__) est un artiste plasticien, graffeur et illustrateur belge formé en master illustration à la HEAR (Strasbourg). Son univers graphique minimaliste et coloré, peuplé de créatures hybrides et de véhicules imaginaires, s’exprime sur fresques monumentales (parcours Khrôma, Strasbourg, Louvain-la-Neuve) et commandes culturelles (L’Atelier Rodin — Musée Rodin).',
        pressPhotosUrl: 'https://www.instagram.com/l.o.u.p__/',
        keyStats: ['HEAR Strasbourg', 'Collab Musée Rodin', 'Fresques BE & FR'],
        bookingEmail: 'booking@orb.bio',
      },
    },
    planets: [
      {
        id: 'instagram',
        label: 'Instagram',
        category: 'Galerie & WIP',
        subtitle: 'Créatures hybrides, Véhicules Imaginaires & fresques',
        orbitPercent: 52,
        orbitShape: 'circle',
        orbitTilt: 0,
        angle: 0.2,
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
        label: 'Fresques',
        category: 'Street Art',
        subtitle: 'Parcours Khrôma (Hannut), Strasbourg & Louvain-la-Neuve',
        orbitPercent: 66,
        orbitShape: 'oval',
        orbitTilt: -24,
        angle: 1.5,
        speed: 0.0019,
        theme: 'crimson',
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
        orbitPercent: 79,
        orbitShape: 'electron',
        orbitTilt: 30,
        angle: 2.8,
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
        label: 'Expos',
        category: 'Agenda',
        subtitle: 'Vernissages, festivals d’art urbain & live painting',
        orbitPercent: 90,
        orbitShape: 'oval',
        orbitTilt: 16,
        angle: 4.1,
        speed: 0.0017,
        theme: 'royal',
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
        label: 'Boutique',
        category: 'Boutique',
        subtitle: 'Sérigraphies limitées, prints signés & commandes murales',
        orbitPercent: 98,
        orbitShape: 'circle',
        orbitTilt: 0,
        angle: 5.4,
        speed: 0.0015,
        theme: 'amber',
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
            url: 'mailto:contact@orb.bio?subject=Projet%20Fresque%20Loup%20Bellem',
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
