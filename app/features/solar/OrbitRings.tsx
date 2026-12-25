import { getSafeOrbitGeometry } from '../../lib/orbits';
import type { OrbitAnimationState } from './useOrbitAnimation';
import type { PlanetViewState } from './usePlanetView';

interface OrbitRingsProps {
  planetView: PlanetViewState;
  orbit: OrbitAnimationState;
}

export function OrbitRings({ planetView, orbit }: OrbitRingsProps) {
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
        {/* #1 Dégradé 3D avant/arrière : haut discret (0.14), bas lumineux (0.55) */}
        <linearGradient id="orbit-depth-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.14" />
          <stop offset="50%" stopColor="#e2e8f0" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#f8fafc" stopOpacity="0.58" />
        </linearGradient>
        <linearGradient id="orbit-depth-grad-active" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
          <stop offset="50%" stopColor="#e0f2fe" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <line
        ref={gravityLineRef}
        x1="200"
        y1="200"
        x2="200"
        y2="200"
        stroke="#00f0ff"
        strokeWidth="1.5"
        strokeDasharray="4 4"
        style={{ opacity: 0, transition: 'opacity 180ms ease' }}
      />
      {activePlanets.map((planet) => {
        const { rx, ry, cometShift } = getSafeOrbitGeometry(planet);
        const cx = 200 + cometShift;
        const isHoveredOrbit = hoveredPlanetId === planet.id;
        const isDimmedOrbit = Boolean(hoveredPlanetId && !isHoveredOrbit);

        return (
          <g
            key={`ring-${planet.id}`}
            transform={`rotate(${planet.orbitTilt} 200 200)`}
            style={{
              opacity: isDimmedOrbit ? 0.35 : 1,
              transition: 'opacity 200ms ease',
            }}
          >
            {/* Fil de lumière continu 3D (ultra-léger, 0 tirets/points) */}
            <ellipse
              cx={cx}
              cy="200"
              rx={rx}
              ry={ry}
              fill="none"
              stroke={isHoveredOrbit ? 'url(#orbit-depth-grad-active)' : 'url(#orbit-depth-grad)'}
              strokeWidth={isHoveredOrbit ? '1.75' : '1.1'}
              vectorEffect="non-scaling-stroke"
            />
            {isHoveredOrbit && (
              <ellipse
                cx={cx}
                cy="200"
                rx={rx}
                ry={ry}
                fill="none"
                stroke="#e0f2fe"
                strokeOpacity="0.28"
                strokeWidth="5"
                vectorEffect="non-scaling-stroke"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
