import type { PlanetIconType, StarShape } from './types';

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

export const ACCENT_COLOR_PRESETS = [
  '#00f0ff',
  '#34d399',
  '#fb923c',
  '#f472b6',
  '#fbbf24',
  '#e2e8f0',
];
