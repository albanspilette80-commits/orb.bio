import type { PlanetTheme, SpaceTheme } from './types';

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

export const THEME_STYLES: Record<
  PlanetTheme,
  { sphereBg: string; textureBg: string; glow: string; borderClass: string; badgeColor: string }
> = {
  cyber: {
    sphereBg:
      'radial-gradient(circle at 28% 22%, #f0f9ff 0%, #67e8f9 22%, #0ea5e9 52%, #0369a1 76%, #08122b 100%)',
    textureBg:
      'repeating-linear-gradient(-22deg, rgba(224,242,254,0.28) 0px, rgba(224,242,254,0.28) 2px, transparent 3px, rgba(3,105,161,0.34) 6px, transparent 9px), radial-gradient(circle at 68% 64%, rgba(2,6,23,0.45) 0%, transparent 48%), radial-gradient(circle at 26% 24%, rgba(255,255,255,0.45) 0%, transparent 38%)',
    glow: '0 0 24px rgba(56, 189, 248, 0.92), 0 0 8px rgba(186, 230, 253, 0.55), inset -5px -6px 11px rgba(2, 6, 23, 0.65), inset 2px 2px 6px rgba(240, 249, 255, 0.85)',
    borderClass: 'border-cyan-400/75',
    badgeColor: '#38bdf8',
  },
  emerald: {
    sphereBg:
      'radial-gradient(circle at 28% 22%, #ecfdf5 0%, #6ee7b7 24%, #10b981 54%, #047857 78%, #022119 100%)',
    textureBg:
      'linear-gradient(-28deg, transparent 15%, rgba(167,243,208,0.42) 32%, transparent 46%, rgba(45,212,191,0.35) 62%, transparent 78%), radial-gradient(circle at 72% 35%, rgba(6,78,59,0.48) 0%, transparent 42%), radial-gradient(circle at 24% 24%, rgba(255,255,255,0.42) 0%, transparent 36%)',
    glow: '0 0 24px rgba(16, 185, 129, 0.92), 0 0 8px rgba(110, 231, 183, 0.5), inset -5px -6px 11px rgba(2, 24, 18, 0.65), inset 2px 2px 6px rgba(236, 253, 245, 0.8)',
    borderClass: 'border-emerald-400/75',
    badgeColor: '#34d399',
  },
  eclipse: {
    sphereBg:
      'radial-gradient(circle at 50% 50%, #050508 0%, #020204 68%, #9a3412 82%, #f97316 90%, #fef08a 96%, #ffffff 100%)',
    textureBg:
      'radial-gradient(circle at 34% 38%, rgba(255,255,255,0.09) 0%, transparent 24%), radial-gradient(circle at 64% 62%, rgba(255,255,255,0.06) 0%, transparent 28%), radial-gradient(circle at 50% 50%, transparent 62%, rgba(251,146,60,0.45) 88%, rgba(255,255,255,0.85) 100%)',
    glow: '0 0 0 1.5px rgba(255, 255, 255, 0.98), 0 0 10px rgba(254, 240, 138, 0.96), 0 0 22px rgba(249, 115, 22, 0.98), inset 0 0 7px #000000',
    borderClass: 'border-white',
    badgeColor: '#fb923c',
  },
  amber: {
    sphereBg:
      'radial-gradient(circle at 28% 22%, #fefce8 0%, #fde047 22%, #f59e0b 54%, #b45309 78%, #3b1304 100%)',
    textureBg:
      'repeating-linear-gradient(-16deg, rgba(254,249,195,0.36) 0px, rgba(254,249,195,0.36) 2.5px, rgba(180,83,9,0.38) 5px, rgba(251,146,60,0.28) 7.5px, transparent 10px), radial-gradient(circle at 70% 62%, rgba(69,26,3,0.5) 0%, transparent 44%), radial-gradient(circle at 26% 22%, rgba(255,255,255,0.48) 0%, transparent 36%)',
    glow: '0 0 24px rgba(251, 191, 36, 0.9), 0 0 9px rgba(254, 240, 138, 0.55), inset -5px -6px 11px rgba(45, 18, 3, 0.62), inset 2px 2px 6px rgba(254, 252, 232, 0.85)',
    borderClass: 'border-amber-400/75',
    badgeColor: '#fbbf24',
  },
  royal: {
    sphereBg:
      'radial-gradient(circle at 26% 22%, #fdf4ff 0%, #e879f9 24%, #9333ea 56%, #581c87 80%, #170a36 100%)',
    textureBg:
      'conic-gradient(from 40deg at 42% 42%, transparent 0deg, rgba(244,114,182,0.38) 55deg, transparent 120deg, rgba(196,181,253,0.4) 195deg, transparent 275deg, rgba(232,121,249,0.32) 330deg, transparent 360deg), radial-gradient(circle at 25% 22%, rgba(255,255,255,0.48) 0%, transparent 36%)',
    glow: '0 0 26px rgba(192, 132, 252, 0.94), 0 0 9px rgba(240, 171, 252, 0.55), inset -5px -6px 11px rgba(24, 10, 58, 0.65), inset 2px 2px 6px rgba(250, 232, 255, 0.85)',
    borderClass: 'border-fuchsia-400/75',
    badgeColor: '#c084fc',
  },
  crimson: {
    sphereBg:
      'radial-gradient(circle at 28% 22%, #fff1f2 0%, #fb7185 24%, #e11d48 54%, #881337 78%, #2a0410 100%)',
    textureBg:
      'repeating-linear-gradient(28deg, rgba(253,164,175,0.32) 0px, transparent 2.5px, rgba(76,5,25,0.45) 5.5px, rgba(251,146,60,0.35) 7px, transparent 10px), radial-gradient(circle at 66% 66%, rgba(42,4,16,0.52) 0%, transparent 45%), radial-gradient(circle at 26% 22%, rgba(255,255,255,0.44) 0%, transparent 35%)',
    glow: '0 0 24px rgba(244, 63, 94, 0.94), 0 0 9px rgba(251, 113, 133, 0.55), inset -5px -6px 11px rgba(56, 4, 18, 0.65), inset 2px 2px 6px rgba(255, 228, 230, 0.8)',
    borderClass: 'border-rose-400/75',
    badgeColor: '#fb7185',
  },
  vinyl: {
    sphereBg:
      'radial-gradient(circle at 50% 50%, #fbbf24 0% 18%, #18181b 20% 28%, #09090b 30% 100%)',
    textureBg:
      'repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 0.8px, transparent 1.2px, transparent 2.8px), conic-gradient(from 25deg at 50% 50%, transparent 0deg, rgba(255,255,255,0.28) 32deg, transparent 70deg, transparent 175deg, rgba(251,191,36,0.24) 215deg, transparent 255deg, transparent 360deg)',
    glow: '0 0 22px rgba(251, 191, 36, 0.82), 0 0 8px rgba(249, 115, 22, 0.45), inset 0 0 8px rgba(0, 0, 0, 0.92), inset 2px 2px 5px rgba(255, 255, 255, 0.3)',
    borderClass: 'border-amber-400/70',
    badgeColor: '#f59e0b',
  },
  prism: {
    sphereBg:
      'radial-gradient(circle at 26% 22%, #ffffff 0%, #e0f2fe 22%, #c4b5fd 50%, #f472b6 76%, #312e81 100%)',
    textureBg:
      'conic-gradient(from 0deg at 45% 45%, rgba(56,189,248,0.42) 0deg, rgba(255,255,255,0.5) 50deg, rgba(244,114,182,0.42) 120deg, rgba(167,139,250,0.45) 200deg, rgba(103,232,249,0.45) 280deg, rgba(56,189,248,0.42) 360deg), radial-gradient(circle at 26% 22%, rgba(255,255,255,0.75) 0%, transparent 38%)',
    glow: '0 0 26px rgba(196, 181, 253, 0.96), 0 0 12px rgba(224, 242, 254, 0.8), inset -4px -5px 10px rgba(49, 46, 129, 0.58), inset 2px 2px 7px rgba(255, 255, 255, 0.95)',
    borderClass: 'border-sky-200/85',
    badgeColor: '#c4b5fd',
  },
};

export const PLANET_THEMES = Object.keys(THEME_STYLES) as PlanetTheme[];
export const SPACE_THEME_ENTRIES = Object.entries(SPACE_THEMES) as [SpaceTheme, (typeof SPACE_THEMES)[SpaceTheme]][];
