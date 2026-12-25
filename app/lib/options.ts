import type { OrbitShape, PlanetIconType, StarShape } from './types';

export const PLANET_ICONS: PlanetIconType[] = [
  'auto',
  'music',
  'play',
  'camera',
  'shop',
  'vinyl',
  'star',
  'bolt',
  'fire',
  'diamond',
  'heart',
  'gamepad',
  'link',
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

export const STAR_SHAPES: StarShape[] = [
  'circle',
  'double-ring',
  'diamond',
  'pulsar',
  'eclipse',
  'supernova',
  'saturn',
  'blackhole',
  'gyroscope',
  'portal',
];

export const ACCENT_COLOR_PRESETS = [
  '#00f0ff',
  '#34d399',
  '#fb923c',
  '#f472b6',
  '#fbbf24',
  '#e2e8f0',
];

export const ORBIT_SHAPES: OrbitShape[] = ['circle', 'oval', 'electron', 'comet'];
