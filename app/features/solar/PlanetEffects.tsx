import React from 'react';
import type { Planet } from '../../lib/types';

interface PlanetEffectsProps {
  isLocked: boolean;
  planet: Planet;
  style: { sphereBg: string; glow: string; borderClass: string; badgeColor: string };
}

export const PlanetEffects = React.memo(function PlanetEffects({ isLocked, planet, style }: PlanetEffectsProps) {
  return (
    <>
      {/* Effet personnalisé choisi pour la planète (mêmes effets que l'Étoile) */}
      {!isLocked && planet.planetEffect === 'pulsar' && (
        <>
          <span
            aria-hidden="true"
            style={{ borderColor: `${style.badgeColor}aa` }}
            className="star-pulsar-ring absolute inset-0 rounded-full border-2 pointer-events-none"
          />
          <span
            aria-hidden="true"
            style={{ borderColor: `${style.badgeColor}66` }}
            className="star-pulsar-ring-delayed absolute inset-0 rounded-full border pointer-events-none"
          />
        </>
      )}
      {!isLocked && planet.planetEffect === 'supernova' && (
        <>
          <span
            aria-hidden="true"
            style={{
              background: `linear-gradient(90deg, transparent, ${style.badgeColor}, #ffffff, ${style.badgeColor}, transparent)`,
            }}
            className="star-flare-beam absolute w-[220%] h-[1.5px] rounded-full pointer-events-none"
          />
          <span
            aria-hidden="true"
            style={{
              background: `linear-gradient(180deg, transparent, ${style.badgeColor}, #ffffff, ${style.badgeColor}, transparent)`,
            }}
            className="star-flare-beam absolute h-[220%] w-[1.5px] rounded-full pointer-events-none"
          />
          <span
            aria-hidden="true"
            style={{
              background: `linear-gradient(90deg, transparent, ${style.badgeColor}cc, #ffffff, ${style.badgeColor}cc, transparent)`,
              transform: 'rotate(45deg)',
            }}
            className="star-flare-beam absolute w-[155%] h-px rounded-full opacity-75 pointer-events-none"
          />
          <span
            aria-hidden="true"
            style={{
              background: `linear-gradient(90deg, transparent, ${style.badgeColor}cc, #ffffff, ${style.badgeColor}cc, transparent)`,
              transform: 'rotate(-45deg)',
            }}
            className="star-flare-beam absolute w-[155%] h-px rounded-full opacity-75 pointer-events-none"
          />
        </>
      )}
      {!isLocked && planet.planetEffect === 'saturn' && (
        <>
          <span
            aria-hidden="true"
            style={{
              transform: 'rotate(-22deg) scaleY(0.32)',
              borderColor: `${style.badgeColor}dd`,
              boxShadow: `0 0 14px ${style.badgeColor}88, inset 0 0 8px rgba(255,255,255,0.45)`,
            }}
            className="absolute -inset-4 rounded-full border-[2.5px] pointer-events-none"
          />
          <span
            aria-hidden="true"
            style={{
              transform: 'rotate(-22deg) scaleY(0.32)',
              borderColor: 'rgba(255,255,255,0.45)',
            }}
            className="absolute -inset-5 rounded-full border pointer-events-none"
          />
        </>
      )}
      {!isLocked && planet.planetEffect === 'gyroscope' && (
        <>
          <span
            aria-hidden="true"
            style={{
              transform: 'rotate(32deg) scaleY(0.36)',
              borderColor: `${style.badgeColor}cc`,
              boxShadow: `0 0 10px ${style.badgeColor}66`,
            }}
            className="absolute -inset-3.5 rounded-full border-[1.5px] pointer-events-none"
          />
          <span
            aria-hidden="true"
            style={{
              transform: 'rotate(-32deg) scaleY(0.36)',
              borderColor: 'rgba(255,255,255,0.8)',
              boxShadow: `0 0 8px ${style.badgeColor}55`,
            }}
            className="absolute -inset-3.5 rounded-full border-[1.5px] pointer-events-none"
          />
        </>
      )}
      {!isLocked && planet.planetEffect === 'portal' && (
        <span
          aria-hidden="true"
          style={{
            background: `conic-gradient(from 0deg, transparent, ${style.badgeColor}cc, #ffffff, transparent)`,
          }}
          className="star-vortex-ring absolute -inset-2.5 rounded-full blur-[2px] opacity-85 pointer-events-none"
        />
      )}
      {!isLocked && planet.planetEffect === 'blackhole' && (
        <span
          aria-hidden="true"
          style={{
            background: `conic-gradient(from 0deg, transparent, ${style.badgeColor}cc, #ffffff, transparent)`,
          }}
          className="star-accretion-spin absolute -inset-2 rounded-full blur-[1.5px] opacity-90 pointer-events-none"
        />
      )}
      {!isLocked && planet.planetEffect === 'double-ring' && (
        <>
          <span
            aria-hidden="true"
            style={{ transform: 'rotate(-20deg) scaleY(0.34)', borderColor: `${style.badgeColor}cc` }}
            className="absolute -inset-3 rounded-full border-[1.5px] pointer-events-none"
          />
          <span
            aria-hidden="true"
            style={{ transform: 'rotate(-20deg) scaleY(0.34)', borderColor: 'rgba(255,255,255,0.65)' }}
            className="absolute -inset-4.5 rounded-full border pointer-events-none"
          />
        </>
      )}
      {!isLocked && planet.planetEffect === 'eclipse' && (
        <span
          aria-hidden="true"
          style={{
            boxShadow: `inset 3px 0 6px -1px #ffffff, -2px 0 12px ${style.badgeColor}`,
            animationDuration: '10s',
          }}
          className="absolute -inset-1 rounded-full border border-white/60 animate-spin pointer-events-none"
        />
      )}

      {/* Effets signature par thème (arrangements 3D lisses inspirés de Prisme, 0 pointillé) */}
      {(!planet.planetEffect || planet.planetEffect === 'auto') && (
        <>
          {planet.theme === 'emerald' && (
            <>
              <span className="wave-ring w-full h-full" />
              <span className="wave-ring w-full h-full" style={{ animationDelay: '1.2s' }} />
            </>
          )}

          {planet.theme === 'royal' && (
            <span
              style={{
                width: '158%',
                height: '158%',
                borderStyle: 'solid',
                borderColor: 'rgba(216, 180, 254, 0.45)',
                boxShadow: '0 0 8px rgba(192, 132, 252, 0.3)',
              }}
              className="moon-ring"
            >
              <span
                style={{
                  background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #f0abfc 45%, #7c3aed 100%)',
                  boxShadow: '0 0 10px #e879f9, 0 0 4px #ffffff',
                }}
                className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full"
              />
            </span>
          )}

          {planet.theme === 'cyber' && (
            <span
              style={{
                width: '152%',
                height: '152%',
                borderStyle: 'solid',
                borderColor: 'rgba(56, 189, 248, 0.42)',
                boxShadow: '0 0 8px rgba(56, 189, 248, 0.25)',
              }}
              className="moon-ring-reverse"
            >
              <span
                style={{
                  background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #7dd3fc 50%, #0284c7 100%)',
                  boxShadow: '0 0 8px #38bdf8, 0 0 4px #ffffff',
                }}
                className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full"
              />
            </span>
          )}

          {planet.theme === 'vinyl' && (
            <>
              <span
                aria-hidden="true"
                style={{
                  borderTopColor: '#fde047',
                  borderBottomColor: '#f97316',
                  borderLeftColor: 'rgba(251, 191, 36, 0.16)',
                  borderRightColor: 'rgba(249, 115, 22, 0.16)',
                  boxShadow: '0 0 14px rgba(249, 115, 22, 0.65), inset 0 0 6px rgba(253, 224, 71, 0.35)',
                  animationDuration: '6.5s',
                }}
                className="absolute -inset-2 rounded-full border-2 animate-spin pointer-events-none"
              />
              <span
                aria-hidden="true"
                style={{
                  borderColor: 'rgba(251, 191, 36, 0.28)',
                  animationDuration: '11s',
                }}
                className="absolute -inset-3 rounded-full border animate-spin pointer-events-none"
              />
            </>
          )}

          {planet.theme === 'eclipse' && (
            <span
              aria-hidden="true"
              style={{
                boxShadow: 'inset 2.5px 0 3px 0 #ffffff, -2px 0 10px rgba(249,115,22,1), -1px 0 4px #ffffff',
                animationDuration: '10s',
              }}
              className="absolute inset-0 rounded-full border-[1.5px] border-white/95 animate-spin pointer-events-none"
            />
          )}

          {planet.theme === 'crimson' && (
            <span
              style={{
                width: '162%',
                height: '162%',
                borderStyle: 'solid',
                borderColor: 'rgba(251, 113, 133, 0.42)',
                boxShadow: '0 0 8px rgba(244, 63, 94, 0.25)',
              }}
              className="moon-ring-fast"
            >
              <span
                style={{
                  background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #fda4af 45%, #e11d48 100%)',
                  boxShadow: '0 0 8px #fb7185, 0 0 3px #ffffff',
                }}
                className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full"
              />
              <span
                style={{
                  background: 'radial-gradient(circle at 30% 30%, #ffe4e6 0%, #fb7185 50%, #9f1239 100%)',
                  boxShadow: '0 0 8px #f43f5e',
                }}
                className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full"
              />
            </span>
          )}

          {planet.theme === 'prism' && (
            <>
              <span
                style={{
                  transform: 'rotate(32deg) scaleY(0.36)',
                  borderColor: 'rgba(224, 242, 254, 0.85)',
                  boxShadow: '0 0 10px rgba(196, 181, 253, 0.65)',
                }}
                className="absolute -inset-3 rounded-full border-[1.5px] pointer-events-none"
              />
              <span
                style={{
                  transform: 'rotate(-32deg) scaleY(0.36)',
                  borderColor: 'rgba(244, 114, 182, 0.78)',
                  boxShadow: '0 0 10px rgba(244, 114, 182, 0.5)',
                }}
                className="absolute -inset-3 rounded-full border-[1.5px] pointer-events-none"
              />
            </>
          )}
        </>
      )}
    </>
  );
});
