'use client';

import React from 'react';
import type { PlanetIconType, PlanetTheme } from '../../lib/types';

export const PlanetIcon = React.memo(function PlanetIcon({
  theme,
  icon,
  sizeClass = 'w-3.5 h-3.5',
}: {
  theme: PlanetTheme;
  icon?: PlanetIconType;
  sizeClass?: string;
}) {
  const px = sizeClass === 'w-5 h-5' ? 16 : sizeClass === 'w-4 h-4' ? 14 : 12;
  return (
    <span
      style={{ width: px, height: px }}
      className="pointer-events-none absolute inset-0 m-auto block leading-none drop-shadow-[0_0_4px_rgba(255,255,255,0.45)]"
    >
      <PlanetIconInner theme={theme} icon={icon} />
    </span>
  );
});

const STROKE_PROPS = {
  strokeWidth: '2.1',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function PlanetIconInner({ theme, icon }: { theme: PlanetTheme; icon?: PlanetIconType }) {
  if (icon && icon !== 'auto') {
    if (icon === 'music') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-emerald-100 stroke-current" fill="none" {...STROKE_PROPS}>
          <path d="M9 18V5.5l12-2.2V16" />
          <path d="M9 9.5l12-2.2" strokeOpacity="0.55" />
          <circle cx="6" cy="18" r="3" fill="currentColor" fillOpacity="0.35" />
          <circle cx="18" cy="16" r="3" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );
    }
    if (icon === 'play') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-white stroke-current" fill="currentColor" fillOpacity="0.88" {...STROKE_PROPS}>
          <polygon points="7.5,4.5 19.5,12 7.5,19.5" />
        </svg>
      );
    }
    if (icon === 'camera') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-fuchsia-100 stroke-current" fill="none" {...STROKE_PROPS}>
          <path d="M22 18.5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2h3.5l1.8-2.5h5.4l1.8 2.5H20a2 2 0 0 1 2 2z" fill="currentColor" fillOpacity="0.18" />
          <circle cx="12" cy="13.2" r="3.8" fill="currentColor" fillOpacity="0.32" />
          <circle cx="17.5" cy="9.5" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    }
    if (icon === 'shop') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-amber-100 stroke-current" fill="none" {...STROKE_PROPS}>
          <path d="M6 2.5L3.2 6.5V19a2 2 0 0 0 2 2h13.6a2 2 0 0 0 2-2V6.5L18 2.5z" fill="currentColor" fillOpacity="0.22" />
          <line x1="3.5" y1="6.5" x2="20.5" y2="6.5" />
          <path d="M15.8 10.5a3.8 3.8 0 0 1-7.6 0" />
        </svg>
      );
    }
    if (icon === 'vinyl') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-amber-200 stroke-current" fill="none" {...STROKE_PROPS}>
          <circle cx="12" cy="12" r="9.2" fill="currentColor" fillOpacity="0.16" />
          <circle cx="12" cy="12" r="5.8" strokeOpacity="0.45" strokeWidth="1.2" />
          <circle cx="12" cy="12" r="2.6" fill="currentColor" fillOpacity="0.7" />
        </svg>
      );
    }
    if (icon === 'star') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-amber-100 stroke-current" fill="currentColor" fillOpacity="0.32" {...STROKE_PROPS}>
          <polygon points="12 2.5 15.09 8.76 22 9.77 17 14.64 18.18 21.52 12 18.27 5.82 21.52 7 14.64 2 9.77 8.91 8.76 12 2.5" />
        </svg>
      );
    }
    if (icon === 'bolt') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-amber-200 stroke-current" fill="currentColor" fillOpacity="0.82" {...STROKE_PROPS}>
          <polygon points="13 2 3.5 13.8 11.8 13.8 10.8 22 20.5 10.2 12.2 10.2 13 2" />
        </svg>
      );
    }
    if (icon === 'fire') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-orange-200 stroke-current" fill="currentColor" fillOpacity="0.34" {...STROKE_PROPS}>
          <path d="M12.2 2.2c1 4 5.3 6.2 5.3 11.3a5.5 5.5 0 0 1-11 0c0-2.1 1-4.1 2.2-5.3 0 2 1 3.1 2.1 3.1-1-3.1.1-6.1 1.4-9.1z" />
        </svg>
      );
    }
    if (icon === 'diamond') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-sky-100 stroke-current" fill="currentColor" fillOpacity="0.28" {...STROKE_PROPS}>
          <polygon points="12 2.2 21.8 12 12 21.8 2.2 12 12 2.2" />
          <path d="M12 2.2v19.6M2.2 12h19.6" strokeOpacity="0.35" strokeWidth="1.1" />
        </svg>
      );
    }
    if (icon === 'heart') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-rose-200 stroke-current" fill="currentColor" fillOpacity="0.72" {...STROKE_PROPS}>
          <path d="M12 20.8l-1.4-1.28C5.6 15 2.5 12.1 2.5 8.6 2.5 5.7 4.7 3.5 7.5 3.5c1.7 0 3.3.8 4.5 2.1 1.2-1.3 2.8-2.1 4.5-2.1 2.8 0 5 2.2 5 5.1 0 3.5-3.1 6.4-8.1 10.9L12 20.8z" />
        </svg>
      );
    }
    if (icon === 'gamepad') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-cyan-100 stroke-current" fill="none" {...STROKE_PROPS}>
          <rect x="2" y="6" width="20" height="12" rx="4.5" fill="currentColor" fillOpacity="0.2" />
          <path d="M6.2 12h3.6M8 10.2v3.6" />
          <circle cx="15.5" cy="11" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="18" cy="13.2" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    }
    if (icon === 'link') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-cyan-100 stroke-current" fill="none" {...STROKE_PROPS}>
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      );
    }
  }
  if (theme === 'emerald') {
    return (
      <svg viewBox="0 0 24 24" className="block w-full h-full text-emerald-100 stroke-current" fill="none" {...STROKE_PROPS}>
        <path d="M9 18V5.5l12-2.2V16" />
        <path d="M9 9.5l12-2.2" strokeOpacity="0.55" />
        <circle cx="6" cy="18" r="3" fill="currentColor" fillOpacity="0.38" />
        <circle cx="18" cy="16" r="3" fill="currentColor" fillOpacity="0.38" />
      </svg>
    );
  }
  if (theme === 'royal') {
    return (
      <svg viewBox="0 0 24 24" className="block w-full h-full text-fuchsia-100 stroke-current" fill="currentColor" fillOpacity="0.22" {...STROKE_PROPS}>
        <path d="M12 2.2C6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.6-.4-1.1a1.6 1.6 0 0 1 1.6-1.6h2c3 0 5.4-2.4 5.4-5.4C21.8 6 17.3 2.2 12 2.2z" />
        <circle cx="8" cy="10" r="1.1" fill="currentColor" stroke="none" />
        <circle cx="12" cy="7.5" r="1.1" fill="currentColor" stroke="none" />
        <circle cx="16" cy="10" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (theme === 'vinyl') {
    return (
      <svg viewBox="0 0 24 24" className="block w-full h-full text-amber-200 stroke-current" fill="none" {...STROKE_PROPS}>
        <circle cx="12" cy="12" r="9.2" fill="currentColor" fillOpacity="0.16" />
        <circle cx="12" cy="12" r="5.8" strokeOpacity="0.45" strokeWidth="1.2" />
        <circle cx="12" cy="12" r="2.6" fill="currentColor" fillOpacity="0.7" />
      </svg>
    );
  }
  if (theme === 'amber') {
    return (
      <svg viewBox="0 0 24 24" className="block w-full h-full text-amber-100 stroke-current" fill="currentColor" fillOpacity="0.34" {...STROKE_PROPS}>
        <polygon points="12 2.5 15.09 8.76 22 9.77 17 14.64 18.18 21.52 12 18.27 5.82 21.52 7 14.64 2 9.77 8.91 8.76 12 2.5" />
      </svg>
    );
  }
  if (theme === 'eclipse') {
    return (
      <svg viewBox="0 0 24 24" className="block w-full h-full text-orange-200 stroke-current" fill="currentColor" fillOpacity="0.38" {...STROKE_PROPS}>
        <path d="M20.8 13.1A8.8 8.8 0 1 1 10.9 3.2 6.8 6.8 0 0 0 20.8 13.1z" />
      </svg>
    );
  }
  if (theme === 'crimson') {
    return (
      <svg viewBox="0 0 24 24" className="block w-full h-full text-rose-100 stroke-current" fill="none" {...STROKE_PROPS}>
        <circle cx="12" cy="12" r="6.2" fill="currentColor" fillOpacity="0.28" />
        <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
        <circle cx="18.8" cy="5.8" r="2" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (theme === 'prism') {
    return (
      <svg viewBox="0 0 24 24" className="block w-full h-full text-sky-100 stroke-current" fill="currentColor" fillOpacity="0.28" {...STROKE_PROPS}>
        <polygon points="12 3.5 21 19.5 3 19.5 12 3.5" />
        <path d="M12 3.5v16" strokeOpacity="0.4" strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="block w-full h-full text-cyan-100 stroke-current" fill="none" {...STROKE_PROPS}>
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.16" />
      <circle cx="12" cy="12" r="3.2" fill="currentColor" fillOpacity="0.65" />
    </svg>
  );
}
