import type { OrbitShape, Planet } from './types';

export const ORBIT_VERTICAL_RATIO: Record<OrbitShape, number> = {
  circle: 1,
  oval: 0.72,
  electron: 0.56,
  comet: 0.66,
};

/** Rayon minimal garanti (en unités SVG 400×400) pour qu'aucune planète ne frôle ou ne passe derrière l'étoile */
export const MIN_ORBIT_CLEARANCE = 96;

export function getSafeOrbitGeometry(planet: Pick<Planet, 'orbitPercent' | 'orbitShape'>) {
  const rx = Math.min(196, Math.max(MIN_ORBIT_CLEARANCE, (planet.orbitPercent / 100) * 200));
  const ry = Math.min(196, Math.max(MIN_ORBIT_CLEARANCE, rx * ORBIT_VERTICAL_RATIO[planet.orbitShape]));
  const cometShift =
    planet.orbitShape === 'comet'
      ? Math.max(0, Math.min(rx * 0.28, rx - MIN_ORBIT_CLEARANCE))
      : 0;
  return { rx, ry, cometShift };
}

export function computeOrbitOffset(
  planet: Planet,
  angle: number,
  containerWidth: number,
  containerHeight: number
) {
  const { rx, ry, cometShift } = getSafeOrbitGeometry(planet);
  const localX = Math.cos(angle) * rx + cometShift;
  const localY = Math.sin(angle) * ry;
  const tiltRad = (planet.orbitTilt * Math.PI) / 180;
  const rotX = localX * Math.cos(tiltRad) - localY * Math.sin(tiltRad);
  const rotY = localX * Math.sin(tiltRad) + localY * Math.cos(tiltRad);
  const x = (rotX / 400) * containerWidth;
  const y = (rotY / 400) * containerHeight;
  const depthFactor = planet.orbitShape === 'circle' ? 0 : Math.sin(angle);
  const scale = 1 + depthFactor * 0.14;
  const zIndex = depthFactor >= 0 ? 25 : 15;
  return { x, y, scale, zIndex };
}

export function harmonizeOrbits(planets: Planet[]): Planet[] {
  const n = planets.length;
  if (n === 0) return planets;
  const electronTilts = [-34, 34, 72, -72, 16, -16];
  const ovalTilts = [-24, 24, -52, 52, 12, -12];
  const cometTilts = [-30, 30, -58, 58];
  let eIdx = 0;
  let oIdx = 0;
  let cIdx = 0;
  return planets.map((p, idx) => {
    const orbitPercent =
      n === 1 ? 74 : Math.round(54 + (idx / Math.max(1, n - 1)) * 42);
    let orbitTilt = 0;
    if (p.orbitShape === 'electron') {
      orbitTilt = electronTilts[eIdx % electronTilts.length];
      eIdx += 1;
    } else if (p.orbitShape === 'oval') {
      orbitTilt = ovalTilts[oIdx % ovalTilts.length];
      oIdx += 1;
    } else if (p.orbitShape === 'comet') {
      orbitTilt = cometTilts[cIdx % cometTilts.length];
      cIdx += 1;
    }
    const speed = Math.abs(p.speed) || 0.0018;
    return { ...p, orbitPercent, orbitTilt, speed };
  });
}
