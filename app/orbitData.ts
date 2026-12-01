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
  links: PlanetLink[];
  clicks: number;
  active: boolean;
  previewTitle: string;
  previewStats: string;
  badgeColor: string;
}

export interface CreatorProfile {
  shortName: string;
  handle: string;
  bio: string;
  profileUrl: string;
}

export const CREATOR: CreatorProfile = {
  shortName: 'OBT',
  handle: '@orbit.bio',
  bio: 'Lien en bio spatial pour créateurs',
  profileUrl: 'orbit.bio/createur',
};

export const THEME_STYLES: Record<
  PlanetTheme,
  {
    sphereBg: string;
    glow: string;
    borderClass: string;
  }
> = {
  cyber: {
    sphereBg: 'radial-gradient(circle at 32% 30%, #80f8ff 0%, #00c8ff 50%, #0044ff 100%)',
    glow: '0 0 14px rgba(0, 240, 255, 0.55)',
    borderClass: 'border-cyan-400/50',
  },
  volcanic: {
    sphereBg: 'radial-gradient(circle at 32% 30%, #ff9e80 0%, #ff2a5f 55%, #6b0f2b 100%)',
    glow: '0 0 14px rgba(255, 42, 95, 0.55)',
    borderClass: 'border-rose-400/50',
  },
  emerald: {
    sphereBg: 'radial-gradient(circle at 32% 30%, #6ee7b7 0%, #10b981 55%, #064e3b 100%)',
    glow: '0 0 14px rgba(16, 185, 129, 0.5)',
    borderClass: 'border-emerald-400/50',
  },
  royal: {
    sphereBg: 'radial-gradient(circle at 32% 30%, #d8b4fe 0%, #8b5cf6 55%, #3b0764 100%)',
    glow: '0 0 14px rgba(139, 92, 246, 0.5)',
    borderClass: 'border-violet-400/50',
  },
  amber: {
    sphereBg: 'radial-gradient(circle at 32% 30%, #fde68a 0%, #f59e0b 55%, #78350f 100%)',
    glow: '0 0 14px rgba(245, 158, 11, 0.5)',
    borderClass: 'border-amber-400/50',
  },
  vinyl: {
    sphereBg:
      'repeating-radial-gradient(circle at 50% 50%, #18181b 0px, #18181b 2.5px, #52525b 3.5px, #09090b 5px)',
    glow: '0 0 15px rgba(251, 191, 36, 0.45)',
    borderClass: 'border-amber-300/65',
  },
  nebula: {
    sphereBg:
      'radial-gradient(circle at 28% 25%, #fbcfe8 0%, #ec4899 45%, #581c87 100%)',
    glow: '0 0 16px rgba(236, 72, 153, 0.6)',
    borderClass: 'border-pink-400/60',
  },
  holo: {
    sphereBg:
      'linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(56,189,248,0.65) 48%, rgba(129,140,248,0.9) 100%)',
    glow: '0 0 16px rgba(125, 211, 252, 0.6)',
    borderClass: 'border-sky-200/75',
  },
};

export const INITIAL_PLANETS: Planet[] = [
  {
    id: 'youtube',
    label: 'YouTube',
    category: 'Vidéo',
    subtitle: 'Clips, sessions et vidéos récentes',
    orbitPercent: 52,
    orbitShape: 'circle',
    orbitTilt: 0,
    angle: 0.4,
    speed: 0.0028,
    theme: 'volcanic',
    links: [{ id: 'youtube', label: 'Voir la chaîne', url: 'https://youtube.com' }],
    clicks: 124,
    active: true,
    previewTitle: 'Dernière vidéo mise en ligne',
    previewStats: 'HD • Disponible maintenant',
    badgeColor: '#fb7185',
  },
  {
    id: 'album',
    label: 'Album',
    category: 'Musique',
    subtitle: 'Écoute complète & playlists',
    orbitPercent: 72,
    orbitShape: 'oval',
    orbitTilt: -22,
    angle: 2.1,
    speed: 0.0021,
    theme: 'emerald',
    links: [
      { id: 'spotify', label: 'Écouter sur Spotify', url: 'https://open.spotify.com' },
      { id: 'apple-music', label: 'Écouter sur Apple Music', url: 'https://music.apple.com' },
    ],
    clicks: 218,
    active: true,
    previewTitle: 'Sortie officielle',
    previewStats: 'Streaming & téléchargement',
    badgeColor: '#34d399',
  },
  {
    id: 'galerie',
    label: 'Galerie',
    category: 'Visuels',
    subtitle: 'Photos, visuels & coulisses',
    orbitPercent: 88,
    orbitShape: 'electron',
    orbitTilt: 32,
    angle: 4.0,
    speed: 0.0019,
    theme: 'royal',
    links: [{ id: 'instagram', label: 'Ouvrir la galerie', url: 'https://instagram.com' }],
    clicks: 96,
    active: true,
    previewTitle: 'Sélection visuelle',
    previewStats: 'Nouvelles publications',
    badgeColor: '#c084fc',
  },
  {
    id: 'merch',
    label: 'Vinyles',
    category: 'Boutique',
    subtitle: 'Éditions physiques & boutique',
    orbitPercent: 96,
    orbitShape: 'circle',
    orbitTilt: 0,
    angle: 5.3,
    speed: 0.0013,
    theme: 'cyber',
    links: [{ id: 'bandcamp', label: 'Voir la boutique', url: 'https://bandcamp.com' }],
    clicks: 163,
    active: true,
    previewTitle: 'Édition limitée',
    previewStats: 'En stock',
    badgeColor: '#00f0ff',
  },
];
