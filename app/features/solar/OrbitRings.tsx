import React from 'react';
import { getSafeOrbitGeometry } from '../../lib/orbits';
import type { OrbitAnimationState } from './useOrbitAnimation';
import type { PlanetViewState } from './usePlanetView';

interface OrbitRingsProps {
  planetView: PlanetViewState;
  orbit: OrbitAnimationState;
}

export const OrbitRings = React.memo(function OrbitRings({ planetView, orbit }: OrbitRingsProps) {
  const { activePlanets } = planetView;
  const { gravityLineRef, hoveredPlanetId } = orbit;

  return (
    <svg
      viewBox="0 0 400 400"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
      aria-hidden="true"
    >
      <defs>
        {/* Dégradé 3D soyeux avant/arrière : haut aérien, bas lumineux */}
        <linearGradient id="orbit-depth-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.14" />
          <stop offset="48%" stopColor="#e2e8f0" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.64" />
        </linearGradient>
        <linearGradient id="orbit-depth-grad-active" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.48" />
          <stop offset="50%" stopColor="#bae6fd" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
        </linearGradient>
      </defs>

      <line
        ref={gravityLineRef}
        x1="200"
        y1="200"
        x2="200"
        y2="200"
        stroke="#00f0ff"
        strokeWidth="1.6"
        strokeDasharray="3 4"
        strokeLinecap="round"
        style={{ opacity: 0, transition: 'opacity 180ms ease' }}
      />

      {activePlanets.map((planet) => {
        const { rx, ry, cometShift } = getSafeOrbitGeometry(planet);
        const cx = 200 + cometShift;
        const isHoveredOrbit = hoveredPlanetId === planet.id;
        const isDimmedOrbit = Boolean(hoveredPlanetId && !isHoveredOrbit);
        const tint = planet.badgeColor || '#38bdf8';

        return (
          <g
            key={`ring-${planet.id}`}
            transform={`rotate(${planet.orbitTilt} 200 200)`}
            style={{
              opacity: isDimmedOrbit ? 0.28 : 1,
              transition: 'opacity 220ms ease',
            }}
          >
            {/* Halo atmosphérique teinté par la couleur de la planète (0 filtre blur, 100% GPU) */}
            <ellipse
              cx={cx}
              cy="200"
              rx={rx}
              ry={ry}
              fill="none"
              stroke={tint}
              strokeOpacity={isHoveredOrbit ? 0.34 : 0.14}
              strokeWidth={isHoveredOrbit ? '6.5' : '3.4'}
              vectorEffect="non-scaling-stroke"
            />
            {/* Fil de lumière 3D net */}
            <ellipse
              cx={cx}
              cy="200"
              rx={rx}
              ry={ry}
              fill="none"
              stroke={isHoveredOrbit ? 'url(#orbit-depth-grad-active)' : 'url(#orbit-depth-grad)'}
              strokeWidth={isHoveredOrbit ? '1.8' : '1.15'}
              vectorEffect="non-scaling-stroke"
            />
            {/* Repères astronomiques discrets sur les sommets d'orbite */}
            <circle
              cx={cx + rx}
              cy="200"
              r={isHoveredOrbit ? '2.4' : '1.5'}
              fill={tint}
              opacity={isHoveredOrbit ? '0.95' : '0.55'}
            />
            <circle
              cx={cx - rx}
              cy="200"
              r={isHoveredOrbit ? '2.2' : '1.3'}
              fill="#ffffff"
              opacity={isHoveredOrbit ? '0.85' : '0.35'}
            />
          </g>
        );
      })}
    </svg>
  );
});
