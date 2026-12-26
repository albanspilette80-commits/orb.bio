import { describe, expect, it } from 'vitest';
import { PAGE_TEMPLATES } from '../app/features/editor/pageTemplates';
import { INITIAL_PLANETS } from '../app/lib/defaults';
import { MIN_ORBIT_CLEARANCE, getSafeOrbitGeometry, harmonizeOrbits } from '../app/lib/orbits';
import { getPlanetLinks } from '../app/lib/planets';
import { SPACE_THEMES, THEME_STYLES } from '../app/lib/themes';

describe('PAGE_TEMPLATES', () => {
  it('defines valid, unique, harmonized planets with safe URLs for every preset', () => {
    for (const preset of PAGE_TEMPLATES) {
      expect(SPACE_THEMES[preset.theme]).toBeDefined();
      expect(preset.planets.length).toBeGreaterThanOrEqual(3);
      const ids = preset.planets.map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);

      for (const planet of preset.planets) {
        expect(THEME_STYLES[planet.theme]).toBeDefined();
        expect(planet.orbitPercent).toBeGreaterThanOrEqual(54);
        expect(planet.orbitPercent).toBeLessThanOrEqual(96);
        expect(planet.active).toBe(true);
        expect(planet.clicks).toBe(0);
        const links = getPlanetLinks(planet);
        expect(links.length).toBeGreaterThanOrEqual(1);
        for (const link of links) {
          expect(link.url).toMatch(/^https?:\/\//);
        }
      }
    }
  });
});

describe('harmonizeOrbits', () => {
  it('assigns decreasing Keplerian speeds while preserving stationary planets', () => {
    const moving = harmonizeOrbits(INITIAL_PLANETS);
    for (let i = 1; i < moving.length; i++) {
      expect(moving[i].speed).toBeLessThan(moving[i - 1].speed);
    }

    const frozen = harmonizeOrbits(INITIAL_PLANETS.map((p) => ({ ...p, speed: 0 })));
    expect(frozen.every((p) => p.speed === 0)).toBe(true);
  });

  it('keeps circle orbits level and alternates tilts for eccentric orbits', () => {
    const planets = [
      { ...INITIAL_PLANETS[0], id: 'c1', orbitShape: 'circle' as const, orbitTilt: 25 },
      { ...INITIAL_PLANETS[0], id: 'e1', orbitShape: 'electron' as const },
      { ...INITIAL_PLANETS[0], id: 'e2', orbitShape: 'electron' as const },
      { ...INITIAL_PLANETS[0], id: 'o1', orbitShape: 'oval' as const },
      { ...INITIAL_PLANETS[0], id: 'o2', orbitShape: 'oval' as const },
    ];
    const harmonized = harmonizeOrbits(planets);
    expect(harmonized[0].orbitTilt).toBe(0);
    expect(harmonized[1].orbitTilt).toBe(-harmonized[2].orbitTilt);
    expect(harmonized[3].orbitTilt).toBe(-harmonized[4].orbitTilt);
  });

  it('always enforces minimum star clearance even for comet orbits', () => {
    const geo = getSafeOrbitGeometry({ orbitPercent: 40, orbitShape: 'comet' });
    expect(geo.rx).toBeGreaterThanOrEqual(MIN_ORBIT_CLEARANCE);
    expect(geo.ry).toBeGreaterThanOrEqual(MIN_ORBIT_CLEARANCE);
    expect(geo.rx - geo.cometShift).toBeGreaterThanOrEqual(MIN_ORBIT_CLEARANCE);
  });
});
