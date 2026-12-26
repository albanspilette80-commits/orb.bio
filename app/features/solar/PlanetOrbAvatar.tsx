'use client';

import React from 'react';
import { PlanetIcon } from './PlanetIcon';
import { isBoutiquePlanet } from '../../lib/planets';
import { THEME_STYLES } from '../../lib/themes';
import type { Planet } from '../../lib/types';

export const PlanetOrbAvatar = React.memo(function PlanetOrbAvatar({
  planet,
  size = 'md',
  isLocked = false,
}: {
  planet: Planet;
  size?: 'sm' | 'md' | 'lg';
  isLocked?: boolean;
}) {
  const style = THEME_STYLES[planet.theme] || THEME_STYLES.cyber;

  const dims =
    size === 'lg'
      ? {
          wrap: 'w-14 h-14',
          core: 'w-11 h-11',
          badge: 'w-7 h-7',
          icon: 'w-4 h-4',
          ringInset: '-inset-2',
          ringOuter: '-inset-3',
        }
      : size === 'md'
        ? {
            wrap: 'w-12 h-12',
            core: 'w-9 h-9',
            badge: 'w-6 h-6',
            icon: 'w-3.5 h-3.5',
            ringInset: '-inset-1.5',
            ringOuter: '-inset-2.5',
          }
        : {
            wrap: 'w-9 h-9',
            core: 'w-7 h-7',
            badge: 'w-5 h-5',
            icon: 'w-3.5 h-3.5',
            ringInset: '-inset-1',
            ringOuter: '-inset-2',
          };

  const effect = planet.planetEffect;
  const useThemeDefault = !effect || effect === 'auto';

  return (
    <span className={`relative ${dims.wrap} flex items-center justify-center shrink-0 select-none leading-none`}>
      <span
        style={
          isLocked
            ? {
                background: 'radial-gradient(circle at 35% 35%, #27272a 0%, #09090b 75%, #000000 100%)',
                boxShadow: '0 0 14px rgba(168, 85, 247, 0.7), inset 0 0 6px rgba(255,255,255,0.18)',
              }
            : {
                background: style.sphereBg,
                boxShadow: style.glow,
              }
        }
        className={`relative ${dims.core} rounded-full flex items-center justify-center`}
      >
        {/* Texture procédurale de surface + reflet Fresnel 3D & éclat spéculaire */}
        {!isLocked && (
          <>
            <span
              aria-hidden="true"
              style={{ background: style.textureBg }}
              className="pointer-events-none absolute inset-0 rounded-full overflow-hidden opacity-95"
            />
            <span
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(circle at 26% 20%, rgba(255,255,255,0.42) 0%, transparent 45%), radial-gradient(circle at 78% 82%, rgba(2,6,23,0.48) 0%, transparent 56%)',
              }}
              className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/38"
            />
          </>
        )}

        {/* Double anneau Saturne bleuté (Pulsar) ou anneau Boutique/Amber */}
        {!isLocked && planet.isFeatured ? (
          <>
            <span
              aria-hidden="true"
              style={{
                transform: 'rotate(-22deg) scaleY(0.34)',
                borderColor: 'rgba(56, 189, 248, 0.92)',
                boxShadow: '0 0 10px rgba(56, 189, 248, 0.65)',
              }}
              className={`pointer-events-none absolute ${dims.ringInset} rounded-full border-2`}
            />
            <span
              aria-hidden="true"
              style={{
                transform: 'rotate(-22deg) scaleY(0.34)',
                borderColor: 'rgba(125, 211, 252, 0.62)',
              }}
              className={`pointer-events-none absolute ${dims.ringOuter} rounded-full border`}
            />
          </>
        ) : !isLocked && (isBoutiquePlanet(planet) || planet.theme === 'amber') ? (
          <span
            aria-hidden="true"
            style={{
              transform: 'rotate(-22deg) scaleY(0.34)',
              borderColor: planet.theme === 'amber' ? 'rgba(253, 224, 71, 0.85)' : 'rgba(103, 232, 249, 0.82)',
              boxShadow:
                planet.theme === 'amber'
                  ? '0 0 8px rgba(251, 191, 36, 0.55)'
                  : '0 0 8px rgba(34, 211, 238, 0.55)',
            }}
            className={`pointer-events-none absolute ${dims.ringInset} rounded-full border-2`}
          />
        ) : null}

        {/* Effet personnalisé choisi */}
        {!isLocked && effect === 'saturn' && (
          <span
            aria-hidden="true"
            style={{
              transform: 'rotate(-22deg) scaleY(0.34)',
              borderColor: `${style.badgeColor}dd`,
              boxShadow: `0 0 8px ${style.badgeColor}77`,
            }}
            className={`pointer-events-none absolute ${dims.ringInset} rounded-full border-2`}
          />
        )}
        {!isLocked && effect === 'gyroscope' && (
          <>
            <span
              aria-hidden="true"
              style={{ transform: 'rotate(32deg) scaleY(0.36)', borderColor: `${style.badgeColor}cc` }}
              className={`pointer-events-none absolute ${dims.ringInset} rounded-full border-[1.5px]`}
            />
            <span
              aria-hidden="true"
              style={{ transform: 'rotate(-32deg) scaleY(0.36)', borderColor: 'rgba(255,255,255,0.8)' }}
              className={`pointer-events-none absolute ${dims.ringInset} rounded-full border-[1.5px]`}
            />
          </>
        )}
        {!isLocked && effect === 'double-ring' && (
          <>
            <span
              aria-hidden="true"
              style={{ transform: 'rotate(-20deg) scaleY(0.34)', borderColor: `${style.badgeColor}cc` }}
              className={`pointer-events-none absolute ${dims.ringInset} rounded-full border-[1.5px]`}
            />
            <span
              aria-hidden="true"
              style={{ transform: 'rotate(-20deg) scaleY(0.34)', borderColor: 'rgba(255,255,255,0.65)' }}
              className={`pointer-events-none absolute ${dims.ringOuter} rounded-full border`}
            />
          </>
        )}
        {!isLocked && (effect === 'portal' || effect === 'blackhole') && (
          <span
            aria-hidden="true"
            style={{
              background: `conic-gradient(from 0deg, transparent, ${style.badgeColor}cc, #ffffff, transparent)`,
            }}
            className="star-accretion-spin pointer-events-none absolute -inset-1 rounded-full blur-[1.5px] opacity-85"
          />
        )}
        {!isLocked && effect === 'eclipse' && (
          <span
            aria-hidden="true"
            style={{
              boxShadow: `inset 2px 0 4px 0 #ffffff, -2px 0 8px ${style.badgeColor}`,
              animationDuration: '10s',
            }}
            className="pointer-events-none absolute inset-0 rounded-full border border-white/85 animate-spin"
          />
        )}

        {/* Signature fidèle par thème (identique aux planètes en orbite) */}
        {!isLocked && useThemeDefault && (
          <>
            {planet.theme === 'vinyl' && (
              <span
                aria-hidden="true"
                style={{
                  borderTopColor: '#fbbf24',
                  borderBottomColor: '#f97316',
                  borderLeftColor: 'rgba(251, 191, 36, 0.2)',
                  borderRightColor: 'rgba(249, 115, 22, 0.2)',
                  boxShadow: '0 0 8px rgba(249, 115, 22, 0.55)',
                  animationDuration: '6.5s',
                }}
                className="pointer-events-none absolute -inset-1 rounded-full border-[1.5px] animate-spin"
              />
            )}
            {planet.theme === 'eclipse' && (
              <span
                aria-hidden="true"
                style={{
                  boxShadow: 'inset 2.5px 0 3px 0 #ffffff, -2px 0 9px rgba(249,115,22,1), -1px 0 4px #ffffff',
                  animationDuration: '10s',
                }}
                className="pointer-events-none absolute inset-0 rounded-full border-[1.5px] border-white/95 animate-spin"
              />
            )}
            {planet.theme === 'prism' && (
              <>
                <span
                  aria-hidden="true"
                  style={{
                    transform: 'rotate(32deg) scaleY(0.36)',
                    borderColor: 'rgba(224, 242, 254, 0.88)',
                    boxShadow: '0 0 8px rgba(196, 181, 253, 0.6)',
                  }}
                  className={`pointer-events-none absolute ${dims.ringInset} rounded-full border-[1.5px]`}
                />
                <span
                  aria-hidden="true"
                  style={{
                    transform: 'rotate(-32deg) scaleY(0.36)',
                    borderColor: 'rgba(244, 114, 182, 0.8)',
                    boxShadow: '0 0 8px rgba(244, 114, 182, 0.45)',
                  }}
                  className={`pointer-events-none absolute ${dims.ringInset} rounded-full border-[1.5px]`}
                />
              </>
            )}
            {planet.theme === 'royal' && (
              <span
                aria-hidden="true"
                style={{
                  width: '138%',
                  height: '138%',
                  borderStyle: 'solid',
                  borderColor: 'rgba(216, 180, 254, 0.45)',
                }}
                className="moon-ring pointer-events-none"
              >
                <span
                  style={{
                    background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #f0abfc 45%, #7c3aed 100%)',
                    boxShadow: '0 0 6px #e879f9',
                  }}
                  className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
                />
              </span>
            )}
            {planet.theme === 'cyber' && (
              <span
                aria-hidden="true"
                style={{
                  width: '136%',
                  height: '136%',
                  borderStyle: 'solid',
                  borderColor: 'rgba(56, 189, 248, 0.42)',
                }}
                className="moon-ring-reverse pointer-events-none"
              >
                <span
                  style={{
                    background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #7dd3fc 50%, #0284c7 100%)',
                    boxShadow: '0 0 6px #38bdf8',
                  }}
                  className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
                />
              </span>
            )}
            {planet.theme === 'crimson' && (
              <span
                aria-hidden="true"
                style={{
                  width: '140%',
                  height: '140%',
                  borderStyle: 'solid',
                  borderColor: 'rgba(251, 113, 133, 0.42)',
                }}
                className="moon-ring-fast pointer-events-none"
              >
                <span
                  style={{
                    background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #fda4af 45%, #e11d48 100%)',
                    boxShadow: '0 0 6px #fb7185',
                  }}
                  className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
                />
              </span>
            )}
            {planet.theme === 'emerald' && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1 rounded-full border border-emerald-300/45 shadow-[0_0_8px_rgba(16,185,129,0.4)]"
              />
            )}
          </>
        )}

        {/* Pastille centrale sombre cristalline identique aux planètes en orbite */}
        <span
          style={{
            background:
              'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.2) 0%, rgba(15,23,42,0.86) 55%, rgba(2,6,23,0.96) 100%)',
            boxShadow: 'inset 0 1px 1.5px rgba(255,255,255,0.28), 0 2px 6px rgba(0,0,0,0.6)',
          }}
          className={`absolute inset-0 m-auto z-10 ${dims.badge} rounded-full border border-white/30`}
        >
          {isLocked ? (
            <span className="absolute inset-0 m-auto w-3 h-3 flex items-center justify-center text-[10px] leading-none">🔒</span>
          ) : (
            <PlanetIcon theme={planet.theme} icon={planet.icon} sizeClass={dims.icon} />
          )}
        </span>
      </span>
    </span>
  );
});
