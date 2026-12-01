export type PlanetTheme =
  | 'cyber'
  | 'volcanic'
  | 'emerald'
  | 'royal'
  | 'amber'
  | 'vinyl'
  | 'nebula'
  | 'holo';

export type OrbitShape = 'circle' | 'oval' | 'electron';

export interface CreatorProfile {
  shortName: string;
  handle: string;
  bio: string;
  profileUrl: string;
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
  url: string;
  ctaText: string;
  clicks: number;
  active: boolean;
  previewTitle: string;
  previewStats: string;
  badgeColor: string;
}

export const CREATOR: CreatorProfile = {
  shortName: 'ORB',
  handle: '@orbit.bio',
  bio: 'Ton univers créatif en orbite — musique, visuels & boutique',
  profileUrl: 'orbit.bio',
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
  { sphereBg: string; glow: string; borderClass: string }
> = {
  cyber: {
    sphereBg: 'radial-gradient(circle at 30% 30%, #a5f3fc 0%, #06b6d4 45%, #1e3a8a 100%)',
    glow: '0 0 18px rgba(0, 240, 255, 0.75)',
    borderClass: 'border-cyan-400/50',
  },
  volcanic: {
    sphereBg: 'radial-gradient(circle at 30% 30%, #fecdd3 0%, #f43f5e 45%, #881337 100%)',
    glow: '0 0 18px rgba(244, 63, 94, 0.75)',
    borderClass: 'border-rose-400/50',
  },
  emerald: {
    sphereBg: 'radial-gradient(circle at 30% 30%, #a7f3d0 0%, #10b981 45%, #064e3b 100%)',
    glow: '0 0 18px rgba(16, 185, 129, 0.75)',
    borderClass: 'border-emerald-400/50',
  },
  royal: {
    sphereBg: 'radial-gradient(circle at 30% 30%, #e9d5ff 0%, #a855f7 45%, #4c1d95 100%)',
    glow: '0 0 18px rgba(168, 85, 247, 0.75)',
    borderClass: 'border-purple-400/50',
  },
  amber: {
    sphereBg: 'radial-gradient(circle at 30% 30%, #fef08a 0%, #f59e0b 45%, #78350f 100%)',
    glow: '0 0 18px rgba(245, 158, 11, 0.75)',
    borderClass: 'border-amber-400/50',
  },
  vinyl: {
    sphereBg: 'radial-gradient(circle at 30% 30%, #52525b 0%, #18181b 55%, #09090b 100%)',
    glow: '0 0 18px rgba(245, 158, 11, 0.65)',
    borderClass: 'border-amber-400/50',
  },
  nebula: {
    sphereBg: 'radial-gradient(circle at 30% 30%, #fbcfe8 0%, #ec4899 45%, #701a75 100%)',
    glow: '0 0 18px rgba(236, 72, 153, 0.75)',
    borderClass: 'border-pink-400/50',
  },
  holo: {
    sphereBg: 'radial-gradient(circle at 30% 30%, #e0f2fe 0%, #38bdf8 40%, #6366f1 100%)',
    glow: '0 0 18px rgba(125, 211, 252, 0.8)',
    borderClass: 'border-sky-300/50',
  },
};

export const CREATORS_DB: Record<
  string,
  { creator: CreatorProfile; planets: Planet[] }
> = {
  djkazam: {
    creator: {
      shortName: 'KZM',
      handle: '@djkazam',
      bio: 'Sets live, sorties vinyles & prochaines dates',
      profileUrl: 'orbit.bio/djkazam',
    },
    planets: [
      {
        id: 'soundcloud',
        label: 'SoundCloud',
        category: 'Musique',
        subtitle: 'Derniers sets & podcasts',
        orbitPercent: 54,
        orbitShape: 'circle',
        orbitTilt: 0,
        angle: 0.5,
        speed: 0.0024,
        theme: 'volcanic',
        url: 'https://soundcloud.com',
        ctaText: 'Écouter le mix',
        clicks: 0,
        active: true,
        previewTitle: 'Live Warehouse Set',
        previewStats: 'Disponible maintenant',
        badgeColor: '#fb7185',
      },
      {
        id: 'instagram',
        label: 'Instagram',
        category: 'Visuels',
        subtitle: 'Photos, dates & coulisses',
        orbitPercent: 74,
        orbitShape: 'oval',
        orbitTilt: -22,
        angle: 2.2,
        speed: 0.002,
        theme: 'royal',
        url: 'https://instagram.com',
        ctaText: 'Suivre',
        clicks: 0,
        active: true,
        previewTitle: 'Tournée & Studio',
        previewStats: 'Nouvelles publications',
        badgeColor: '#c084fc',
      },
      {
        id: 'vinyles',
        label: 'Vinyles',
        category: 'Boutique',
        subtitle: 'Pressages limités & merch',
        orbitPercent: 92,
        orbitShape: 'electron',
        orbitTilt: 32,
        angle: 4.1,
        speed: 0.0018,
        theme: 'vinyl',
        url: 'https://bandcamp.com',
        ctaText: 'Voir le shop',
        clicks: 0,
        active: true,
        previewTitle: 'EP 12" Édition Limitée',
        previewStats: 'En stock',
        badgeColor: '#f59e0b',
      },
    ],
  },
};