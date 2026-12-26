import React, { useMemo } from 'react';
import { useUi } from '../../lib/i18n/useUi';
import { formatCountdown, getPlanetOrbitEmojis, isBoutiquePlanet } from '../../lib/planets';
import { THEME_STYLES } from '../../lib/themes';
import type { Planet } from '../../lib/types';
import type { ClockState } from '../shell/useClock';
import { PlanetEffects } from './PlanetEffects';
import { PlanetIcon } from './PlanetIcon';
import type { OrbitAnimationState } from './useOrbitAnimation';
import type { PlanetViewState } from './usePlanetView';

interface PlanetButtonProps {
  planet: Planet;
  pIdx: number;
  clock: ClockState;
  planetView: PlanetViewState;
  orbit: OrbitAnimationState;
}

export const PlanetButton = React.memo(function PlanetButton({
  planet,
  pIdx,
  clock,
  planetView,
  orbit,
}: PlanetButtonProps) {
  const { nowMs } = clock;
  const { isPlanetLocked, getPlanetName, handleOpenPlanet } = planetView;
  const { setPlanetElement, hoverPlanet, orbitsReady } = orbit;

  const style = THEME_STYLES[planet.theme];
  const isLocked = isPlanetLocked(planet);
  const emojis = useMemo(() => getPlanetOrbitEmojis(planet), [planet]);
  const isBoutique = useMemo(() => isBoutiquePlanet(planet), [planet]);
  const ui = useUi();
  const countdown = planet.releaseDate ? formatCountdown(planet.releaseDate, nowMs, ui.dayPrefix) : null;
  const highlight = () => hoverPlanet(planet.id, `ORB-0${pIdx + 1} • ${planet.orbitPercent} UA`);
  const unhighlight = () => hoverPlanet(null);

  return (
    <button
      ref={(el) => setPlanetElement(planet.id, el)}
      type="button"
      onClick={() => handleOpenPlanet(planet.id)}
      onPointerEnter={highlight}
      onPointerLeave={unhighlight}
      onTouchStart={highlight}
      onTouchEnd={unhighlight}
      aria-label={getPlanetName(planet)}
      style={{
        left: '50%',
        top: '50%',
        willChange: 'transform',
      }}
      className={`planet-orb-btn absolute w-9 h-9 sm:w-10 sm:h-10 z-20 group cursor-pointer focus:outline-none touch-manipulation ${
        orbitsReady ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        style={
          isLocked
            ? {
                background: 'radial-gradient(circle at 35% 35%, #27272a 0%, #09090b 75%, #000000 100%)',
                boxShadow: '0 0 18px rgba(168, 85, 247, 0.75), inset 0 0 8px rgba(255,255,255,0.18)',
              }
            : {
                background: style.sphereBg,
                boxShadow: style.glow,
              }
        }
        className="relative w-full h-full rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-115 group-active:scale-95"
      >
        {/* Texture procédurale de surface + contour atmosphérique Fresnel 3D */}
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
              className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/35"
            />
          </>
        )}
        {/* Double anneau Saturne bleuté sur les planètes avec signal pulsar */}
        {!isLocked && planet.isFeatured ? (
          <>
            <span
              aria-hidden="true"
              style={{
                transform: 'rotate(-22deg) scaleY(0.32)',
                borderColor: 'rgba(56, 189, 248, 0.9)',
                boxShadow: '0 0 12px rgba(56, 189, 248, 0.7), inset 0 0 6px rgba(186, 230, 253, 0.5)',
              }}
              className="pointer-events-none absolute -inset-3 rounded-full border-[2.5px]"
            />
            <span
              aria-hidden="true"
              style={{
                transform: 'rotate(-22deg) scaleY(0.32)',
                borderColor: 'rgba(125, 211, 252, 0.65)',
                boxShadow: '0 0 14px rgba(14, 165, 233, 0.5)',
              }}
              className="pointer-events-none absolute -inset-5 rounded-full border-[1.5px]"
            />
          </>
        ) : !isLocked && (isBoutique || planet.theme === 'amber') ? (
          <span
            aria-hidden="true"
            style={{
              transform: 'rotate(-22deg) scaleY(0.32)',
              borderColor:
                planet.theme === 'amber' ? 'rgba(253, 224, 71, 0.78)' : 'rgba(103, 232, 249, 0.75)',
              boxShadow:
                planet.theme === 'amber'
                  ? '0 0 10px rgba(251, 191, 36, 0.55)'
                  : '0 0 10px rgba(34, 211, 238, 0.55)',
            }}
            className="pointer-events-none absolute -inset-3.5 rounded-full border-[2.5px]"
          />
        ) : null}
        {planet.isFeatured && (
          <>
            <span className="featured-sonar w-full h-full" />
            <span className="featured-sonar w-full h-full" style={{ animationDelay: '0.9s' }} />
          </>
        )}
        {Boolean(planet.releaseDate) && (
          <>
            <span
              aria-hidden="true"
              className="meteor-shockwave pointer-events-none absolute inset-0 rounded-full border-2 border-orange-400/90 shadow-[0_0_14px_rgba(249,115,22,0.85)]"
            />
            <span
              aria-hidden="true"
              style={{ animationDelay: '0.75s' }}
              className="meteor-shockwave pointer-events-none absolute inset-0 rounded-full border border-amber-300/80"
            />
            <span
              aria-hidden="true"
              className="meteor-corona pointer-events-none absolute -inset-1.5 rounded-full border border-dashed border-amber-300/90 shadow-[0_0_12px_rgba(251,146,60,0.65)]"
            />
          </>
        )}
        <PlanetEffects isLocked={isLocked} planet={planet} style={style} />

        {emojis.length > 0 && (
          <span style={{ width: '172%', height: '172%' }} className="emoji-orbit pointer-events-none">
            {emojis.map((em, eIdx) => (
              <span
                key={`${planet.id}-em-${eIdx}`}
                style={{
                  transform: `rotate(${(360 / emojis.length) * eIdx}deg)`,
                }}
                className="absolute inset-0 pointer-events-none"
              >
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[10px] leading-none drop-shadow-[0_0_4px_rgba(0,0,0,0.85)]">
                  {em}
                </span>
              </span>
            ))}
          </span>
        )}

        <span
          style={{
            background:
              'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.2) 0%, rgba(15,23,42,0.86) 55%, rgba(2,6,23,0.96) 100%)',
            boxShadow: 'inset 0 1px 1.5px rgba(255,255,255,0.28), 0 2px 6px rgba(0,0,0,0.6)',
          }}
          className="absolute inset-0 m-auto z-10 w-5 h-5 rounded-full border border-white/30"
        >
          {isLocked ? (
            <span className="absolute inset-0 m-auto w-3 h-3 flex items-center justify-center text-[10px] leading-none">
              🔒
            </span>
          ) : (
            <PlanetIcon theme={planet.theme} icon={planet.icon} sizeClass="w-3.5 h-3.5" />
          )}
        </span>
      </div>

      <span
        className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 px-1.5 py-0.5 rounded-full bg-slate-950/90 border ${
          isLocked ? 'border-purple-400/60' : style.borderClass
        } text-xs font-semibold text-white whitespace-nowrap max-w-[96px] truncate shadow-md flex items-center gap-1`}
      >
        <span
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ backgroundColor: isLocked ? '#a855f7' : planet.badgeColor }}
        />
        <span className="truncate">{isLocked ? '???' : getPlanetName(planet)}</span>
      </span>

      {countdown && (
        <span
          className={`absolute top-full left-1/2 -translate-x-1/2 mt-7 px-1.5 py-0.5 rounded-full font-mono text-xs font-bold whitespace-nowrap shadow-md border ${
            countdown.isLive
              ? 'bg-emerald-500/25 border-emerald-400/70 text-emerald-200'
              : 'bg-amber-500/20 border-amber-400/60 text-amber-200'
          }`}
        >
          {countdown.isLive ? '● LIVE' : `⏱ ${countdown.label}`}
        </span>
      )}
    </button>
  );
});
