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

export const THEME_ENTRIES = Object.entries(THEME_STYLES) as [PlanetTheme, (typeof THEME_STYLES)[PlanetTheme]][];
export const SPACE_THEME_ENTRIES = Object.entries(SPACE_THEMES) as [SpaceTheme, (typeof SPACE_THEMES)[SpaceTheme]][];
