'use client';

import React from 'react';
import type { PlanetIconType, PlanetTheme } from '../../orbitData';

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
      className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center leading-none"
    >
      <PlanetIconInner theme={theme} icon={icon} />
    </span>
  );
});

function PlanetIconInner({ theme, icon }: { theme: PlanetTheme; icon?: PlanetIconType }) {
  if (icon && icon !== 'auto') {
    if (icon === 'music') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-white stroke-current" fill="none" strokeWidth="2.2">
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </svg>
      );
    }
    if (icon === 'play') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-white fill-current">
          <polygon points="7.5,4.5 19.5,12 7.5,19.5" />
        </svg>
      );
    }
    if (icon === 'camera') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-white stroke-current" fill="none" strokeWidth="2.2">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
      );
    }
    if (icon === 'shop') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-white stroke-current" fill="none" strokeWidth="2.2">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      );
    }
    if (icon === 'vinyl') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-amber-200 stroke-current" fill="none" strokeWidth="2.2">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      );
    }
    if (icon === 'star') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-white stroke-current" fill="none" strokeWidth="2.2">
          <polygon points="12 2.5 15.09 8.76 22 9.77 17 14.64 18.18 21.52 12 18.27 5.82 21.52 7 14.64 2 9.77 8.91 8.76 12 2.5" />
        </svg>
      );
    }
    if (icon === 'bolt') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-amber-200 fill-current">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );
    }
    if (icon === 'fire') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-orange-200 stroke-current" fill="none" strokeWidth="2.2">
          <path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-4 2-5 0 2 1 3 2 3-1-3 0-6 1-9z" />
        </svg>
      );
    }
    if (icon === 'diamond') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-sky-100 stroke-current" fill="none" strokeWidth="2.2">
          <polygon points="12 2 22 12 12 22 2 12 12 2" />
        </svg>
      );
    }
    if (icon === 'heart') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-rose-200 fill-current">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      );
    }
    if (icon === 'gamepad') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-white stroke-current" fill="none" strokeWidth="2.2">
          <rect x="2" y="6" width="20" height="12" rx="4" />
          <path d="M6 12h4M8 10v4M15 11h.01M18 13h.01" />
        </svg>
      );
    }
    if (icon === 'link') {
      return (
        <svg viewBox="0 0 24 24" className="block w-full h-full text-white stroke-current" fill="none" strokeWidth="2.2">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      );
    }
  }
  if (theme === 'emerald') {
    return (
      <svg viewBox="0 0 24 24" className="block w-full h-full text-white stroke-current" fill="none" strokeWidth="2.2">
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    );
  }
  if (theme === 'royal') {
    return (
      <svg viewBox="0 0 24 24" className="block w-full h-full text-white stroke-current" fill="none" strokeWidth="2.2">
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
      </svg>
    );
  }
  if (theme === 'vinyl') {
    return (
      <svg viewBox="0 0 24 24" className="block w-full h-full text-amber-300 stroke-current" fill="none" strokeWidth="2.2">
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="2.5" />
      </svg>
    );
  }
  if (theme === 'amber') {
    return (
      <svg viewBox="0 0 24 24" className="block w-full h-full text-white stroke-current" fill="none" strokeWidth="2.2">
        <polygon points="12 2.5 15.09 8.76 22 9.77 17 14.64 18.18 21.52 12 18.27 5.82 21.52 7 14.64 2 9.77 8.91 8.76 12 2.5" />
      </svg>
    );
  }
  if (theme === 'eclipse') {
    return (
      <svg viewBox="0 0 24 24" className="block w-full h-full text-orange-200 stroke-current" fill="none" strokeWidth="2.2">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    );
  }
  if (theme === 'crimson') {
    return (
      <svg viewBox="0 0 24 24" className="block w-full h-full text-red-100 stroke-current" fill="none" strokeWidth="2.2">
        <circle cx="12" cy="12" r="6" />
        <circle cx="19" cy="6" r="2" fill="currentColor" />
      </svg>
    );
  }
  if (theme === 'prism') {
    return (
      <svg viewBox="0 0 24 24" className="block w-full h-full text-indigo-100 stroke-current" fill="none" strokeWidth="2.2">
        <polygon points="12 3.5 21 19.5 3 19.5 12 3.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="block w-full h-full text-white stroke-current" fill="none" strokeWidth="2.2">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
