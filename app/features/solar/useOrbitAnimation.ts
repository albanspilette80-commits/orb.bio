import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { prefersReducedMotion } from '../../lib/browser';
import { getSafeOrbitGeometry } from '../../lib/orbits';
import type { Planet } from '../../lib/types';
import type { PageDataState } from '../page/usePageData';
import type { PanelsState } from '../shell/usePanels';
import type { WarpState } from '../space/useWarp';

const noSubscription = () => () => {};

interface OrbitCacheEntry {
  planet: Planet;
  rx: number;
  ry: number;
  cometShift: number;
  cosTilt: number;
  sinTilt: number;
  isCircle: boolean;
  isComet: boolean;
  absSpeed: number;
}

function buildOrbitCache(planets: Planet[]): OrbitCacheEntry[] {
  const list: OrbitCacheEntry[] = [];
  for (const p of planets) {
    if (!p.active) continue;
    const { rx, ry, cometShift } = getSafeOrbitGeometry(p);
    const tiltRad = (p.orbitTilt * Math.PI) / 180;
    list.push({
      planet: p,
      rx,
      ry,
      cometShift,
      cosTilt: Math.cos(tiltRad),
      sinTilt: Math.sin(tiltRad),
      isCircle: p.orbitShape === 'circle',
      isComet: p.orbitShape === 'comet',
      absSpeed: Math.abs(p.speed),
    });
  }
  return list;
}

interface OrbitAnimationParams {
  panels: PanelsState;
  warp: WarpState;
  page: PageDataState;
}

export function useOrbitAnimation({ panels, warp, page }: OrbitAnimationParams) {
  const { selectedPlanetId, showCreatorModal } = panels;
  const { introStartRef } = warp;
  const { planets, isPageReady } = page;

  const reducedMotion = useSyncExternalStore(noSubscription, prefersReducedMotion, () => false);
  const [pauseChoice, setPauseChoice] = useState<boolean | null>(null);
  const isPaused = pauseChoice ?? reducedMotion;
  const [isListView, setIsListView] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const [hoveredHud, setHoveredHud] = useState<string | null>(null);
  const slowMoActiveRef = useRef<boolean>(false);
  const slowMoFactorRef = useRef<number>(1);
  const hoveredPlanetIdRef = useRef<string | null>(null);
  const [hoveredPlanetId, setHoveredPlanetId] = useState<string | null>(null);
  const gravityLineRef = useRef<SVGLineElement | null>(null);
  const solarSystemRef = useRef<HTMLDivElement | null>(null);
  const solarSizeRef = useRef<{ w: number; h: number }>({ w: 320, h: 320 });
  const [orbitsReady, setOrbitsReady] = useState(false);
  const speedMultiplierRef = useRef<number>(speedMultiplier);
  const gravityVisibleRef = useRef<boolean>(false);
  const planetRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const anglesRef = useRef<Record<string, number>>({});
  const orbitCacheRef = useRef<OrbitCacheEntry[]>(buildOrbitCache(planets));
  const applyPositionsRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    speedMultiplierRef.current = speedMultiplier;
  }, [speedMultiplier]);

  // Pré-calcul de la géométrie & trigonométrie hors de la boucle 60fps (0 recalcul cos/sin par image)
  useEffect(() => {
    orbitCacheRef.current = buildOrbitCache(planets);
    for (const p of planets) {
      if (anglesRef.current[p.id] === undefined) {
        anglesRef.current[p.id] = p.angle;
      }
    }
    applyPositionsRef.current?.();
  }, [planets]);

  useEffect(() => {
    if (isListView) return;

    const applyPositions = (dtFactor: number, advance: boolean, nowTs?: number) => {
      const container = solarSystemRef.current;
      if (!container) return;
      const cw = solarSizeRef.current.w;
      const ch = solarSizeRef.current.h;
      const mult = speedMultiplierRef.current;

      const nowForWarp = nowTs ?? performance.now();
      let introEase = 1;
      let introOpacity = 1;
      let behindStar = false;
      if (introStartRef.current !== null) {
        const rawT = Math.min(1, (nowForWarp - introStartRef.current) / 860);
        introEase = 1 - Math.pow(1 - rawT, 4);
        introOpacity = Math.min(1, rawT * 2.4);
        behindStar = rawT < 0.24;
        if (rawT >= 1) introStartRef.current = null;
      }

      const scaleX = cw / 400;
      const scaleY = ch / 400;
      const cache = orbitCacheRef.current;
      const hoveredId = hoveredPlanetIdRef.current;

      for (let i = 0; i < cache.length; i++) {
        const item = cache[i];
        const p = item.planet;
        let angle = anglesRef.current[p.id] ?? p.angle;
        if (advance && item.absSpeed > 0) {
          const keplerFactor = item.isComet ? 1 - 0.45 * Math.cos(angle) : 1;
          angle = (angle + item.absSpeed * mult * dtFactor * keplerFactor) % (Math.PI * 2);
          anglesRef.current[p.id] = angle;
        }
        const el = planetRefs.current[p.id];
        if (!el) continue;

        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        const localX = cosA * item.rx + item.cometShift;
        const localY = sinA * item.ry;
        const rotX = localX * item.cosTilt - localY * item.sinTilt;
        const rotY = localX * item.sinTilt + localY * item.cosTilt;
        const dx = rotX * scaleX * introEase;
        const dy = rotY * scaleY * introEase;
        const depthFactor = item.isCircle ? 0 : sinA;
        const scale = 1 + depthFactor * 0.14;
        const launchScale = introEase < 1 ? scale * (0.22 + 0.78 * introEase) : scale;
        const zIndex = behindStar ? '5' : depthFactor >= 0 ? '25' : '15';

        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) translate(-50%, -50%) scale(${launchScale.toFixed(3)})`;
        el.style.opacity = introOpacity < 1 ? introOpacity.toFixed(3) : '';
        el.style.zIndex = zIndex;

        if (hoveredId === p.id && gravityLineRef.current) {
          const svgX = 200 + rotX * introEase;
          const svgY = 200 + rotY * introEase;
          gravityLineRef.current.setAttribute('x2', svgX.toFixed(1));
          gravityLineRef.current.setAttribute('y2', svgY.toFixed(1));
          gravityLineRef.current.setAttribute('stroke', p.badgeColor);
          if (!gravityVisibleRef.current) {
            gravityLineRef.current.style.opacity = '0.75';
            gravityVisibleRef.current = true;
          }
        }
      }

      if (!hoveredId && gravityVisibleRef.current && gravityLineRef.current) {
        gravityLineRef.current.style.opacity = '0';
        gravityVisibleRef.current = false;
      }
    };

    applyPositionsRef.current = () => applyPositions(0, false);

    const container = solarSystemRef.current;
    const syncSize = () => {
      if (!container) return;
      solarSizeRef.current = {
        w: container.clientWidth || 320,
        h: container.clientHeight || 320,
      };
      applyPositions(0, false);
      setOrbitsReady(true);
    };
    if (isPaused) introStartRef.current = null;
    syncSize();

    const resizeObs =
      typeof ResizeObserver !== 'undefined' && container
        ? new ResizeObserver(syncSize)
        : null;
    if (resizeObs && container) {
      resizeObs.observe(container);
    }

    if (isPaused || selectedPlanetId || showCreatorModal) {
      window.addEventListener('resize', syncSize, { passive: true });
      return () => {
        applyPositionsRef.current = null;
        resizeObs?.disconnect();
        window.removeEventListener('resize', syncSize);
      };
    }

    let frameId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 50);
      lastTime = now;
      const targetSlow = slowMoActiveRef.current ? 0.25 : 1;
      slowMoFactorRef.current += (targetSlow - slowMoFactorRef.current) * 0.14;
      const dtFactor = (dt / 16.6667) * slowMoFactorRef.current;
      applyPositions(dtFactor, true, now);
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      applyPositionsRef.current = null;
      resizeObs?.disconnect();
      cancelAnimationFrame(frameId);
    };
  }, [isPaused, isListView, selectedPlanetId, showCreatorModal, isPageReady, introStartRef]);

  const setPlanetElement = useCallback((planetId: string, element: HTMLButtonElement | null) => {
    planetRefs.current[planetId] = element;
  }, []);

  /** Survol d'une planète (ralenti, orbite et HUD), ou `null` pour l'arrêter. */
  const hoverPlanet = useCallback((planetId: string | null, hudText: string | null = null) => {
    if (hoveredPlanetIdRef.current === planetId) return;
    slowMoActiveRef.current = planetId !== null;
    hoveredPlanetIdRef.current = planetId;
    setHoveredPlanetId(planetId);
    setHoveredHud(hudText);
  }, []);

  const togglePause = useCallback(() => setPauseChoice((prev) => !(prev ?? reducedMotion)), [reducedMotion]);

  return {
    isPaused,
    togglePause,
    isListView,
    setIsListView,
    speedMultiplier,
    setSpeedMultiplier,
    parallaxRef,
    hoveredHud,
    hoveredPlanetId,
    gravityLineRef,
    solarSystemRef,
    orbitsReady,
    setPlanetElement,
    hoverPlanet,
  };
}

export type OrbitAnimationState = ReturnType<typeof useOrbitAnimation>;
