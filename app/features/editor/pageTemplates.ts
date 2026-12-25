import { INITIAL_PLANETS } from '../../lib/defaults';
import type { Planet, SpaceTheme } from '../../lib/types';

const template = (base: number, planet: Partial<Planet>): Planet => ({
  ...INITIAL_PLANETS[base],
  ...planet,
  active: true,
  clicks: 0,
});

/** Modèles de page prêts à l'emploi. */
export const PAGE_TEMPLATES: {
  id: string;
  label: string;
  theme: SpaceTheme;
  bpm: number;
  note: string;
  planets: Planet[];
}[] = [
  {
    id: 'music',
    label: 'Musicien / DJ',
    theme: 'nebula',
    bpm: 118,
    note: 'Nouveau single disponible partout ✨',
    planets: [
      template(0, {
        id: 'preset-sp',
        label: 'Spotify',
        category: 'Musique',
        theme: 'emerald',
        orbitPercent: 48,
        angle: 0.4,
        speed: 0.0022,
      }),
      template(1, {
        id: 'preset-yt',
        label: 'Clips & Live',
        category: 'Vidéo',
        theme: 'crimson',
        orbitPercent: 68,
        angle: 2.1,
        speed: 0.0018,
      }),
      template(2, {
        id: 'preset-ig',
        label: 'Instagram',
        category: 'Réseaux',
        theme: 'royal',
        orbitPercent: 84,
        angle: 3.9,
        speed: 0.0015,
      }),
      template(3, {
        id: 'preset-bk',
        label: 'Booking / Dates',
        category: 'Scène',
        theme: 'amber',
        orbitPercent: 96,
        angle: 5.2,
        speed: 0.0012,
      }),
    ],
  },
  {
    id: 'artist',
    label: 'Artiste / Visuel',
    theme: 'emerald',
    bpm: 84,
    note: 'Commandes & prints signés ouverts',
    planets: [
      template(2, {
        id: 'preset-ig',
        label: 'Instagram',
        category: 'Art',
        theme: 'prism',
        orbitPercent: 50,
        angle: 0.5,
        speed: 0.002,
      }),
      template(3, {
        id: 'preset-shop',
        label: 'Boutique Prints',
        category: 'Boutique',
        theme: 'amber',
        orbitPercent: 70,
        angle: 2.3,
        speed: 0.0016,
      }),
      template(1, {
        id: 'preset-pf',
        label: 'Portfolio',
        category: 'Art',
        theme: 'cyber',
        orbitPercent: 88,
        angle: 4.2,
        speed: 0.0013,
      }),
    ],
  },
  {
    id: 'video',
    label: 'Vidéo / Stream',
    theme: 'cyber',
    bpm: 110,
    note: 'En live cette semaine — rejoins le chat',
    planets: [
      template(1, {
        id: 'preset-yt',
        label: 'YouTube',
        category: 'Vidéo',
        theme: 'crimson',
        orbitPercent: 50,
        angle: 0.3,
        speed: 0.0022,
      }),
      template(2, {
        id: 'preset-tw',
        label: 'Twitch / TikTok',
        category: 'Vidéo',
        theme: 'royal',
        orbitPercent: 72,
        angle: 2.4,
        speed: 0.0017,
      }),
      template(3, {
        id: 'preset-dc',
        label: 'Discord / Collab',
        category: 'Communauté',
        theme: 'eclipse',
        orbitPercent: 90,
        angle: 4.5,
        speed: 0.0014,
      }),
    ],
  },
  {
    id: 'shop',
    label: 'Marque / Boutique',
    theme: 'supernova',
    bpm: 92,
    note: 'Nouvelle collection en édition limitée',
    planets: [
      template(3, {
        id: 'preset-shop',
        label: 'Boutique',
        category: 'Boutique',
        theme: 'amber',
        orbitPercent: 52,
        angle: 0.6,
        speed: 0.002,
      }),
      template(2, {
        id: 'preset-ig',
        label: 'Galerie IG',
        category: 'Réseaux',
        theme: 'crimson',
        orbitPercent: 72,
        angle: 2.6,
        speed: 0.0016,
      }),
      template(0, {
        id: 'preset-ct',
        label: 'Contact / Pro',
        category: 'Business',
        theme: 'cyber',
        orbitPercent: 90,
        angle: 4.7,
        speed: 0.0013,
      }),
    ],
  },
];
