import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { prefersReducedMotion } from '../../lib/browser';
import { computeOrbitOffset } from '../../lib/orbits';
import type { Planet } from '../../lib/types';
import type { PageDataState } from '../page/usePageData';
import type { PanelsState } from '../shell/usePanels';
import type { WarpState } from '../space/useWarp';

const noSubscription = () => () => {};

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

  speedMultiplierRef.current = speedMultiplier;
  const gravityVisibleRef = useRef<boolean>(false);
  const planetRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const anglesRef = useRef<Record<string, number>>({});
  const planetsRef = useRef<Planet[]>(planets);

  planetsRef.current = planets;

  useEffect(() => {
    for (const p of planets) {
      if (anglesRef.current[p.id] === undefined) {
        anglesRef.current[p.id] = p.angle;
      }
    }
  }, [planets]);

  useEffect(() => {
    if (isListView) return;

    const applyPositions = (dtFactor: number, advance: boolean, nowTs?: number) => {
      const container = solarSystemRef.current;
      if (!container) return;
      const cw = solarSizeRef.current.w;
      const ch = solarSizeRef.current.h;
      const mult = speedMultiplierRef.current;

      // Déploiement ultra-fluide des planètes depuis derrière l'étoile lors d'un Warp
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

      const svgCoords: Array<{ id: string; x: number; y: number; color: string }> = [];

      for (const p of planetsRef.current) {
        if (!p.active) continue;
        let angle = anglesRef.current[p.id] ?? p.angle;
        if (advance) {
          const keplerFactor = p.orbitShape === 'comet' ? 1 - 0.45 * Math.cos(angle) : 1;
          angle = (angle + Math.abs(p.speed) * mult * dtFactor * keplerFactor) % (Math.PI * 2);
          anglesRef.current[p.id] = angle;
        }
        const el = planetRefs.current[p.id];
        if (el) {
          const { x, y, scale, zIndex } = computeOrbitOffset(p, angle, cw, ch);
          const dx = x * introEase;
          const dy = y * introEase;
          const launchScale = introEase < 1 ? scale * (0.22 + 0.78 * introEase) : scale;
          el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) translate(-50%, -50%) scale(${launchScale.toFixed(3)})`;
          el.style.opacity = introOpacity < 1 ? introOpacity.toFixed(3) : '';
          el.style.zIndex = behindStar ? '5' : String(zIndex);

          const svgX = 200 + (dx / cw) * 400;
          const svgY = 200 + (dy / ch) * 400;
          svgCoords.push({ id: p.id, x: svgX, y: svgY, color: p.badgeColor });

          if (hoveredPlanetIdRef.current === p.id && gravityLineRef.current) {
            gravityLineRef.current.setAttribute('x2', svgX.toFixed(1));
            gravityLineRef.current.setAttribute('y2', svgY.toFixed(1));
            gravityLineRef.current.setAttribute('stroke', p.badgeColor);
            if (!gravityVisibleRef.current) {
              gravityLineRef.current.style.opacity = '0.75';
              gravityVisibleRef.current = true;
            }
          }
        }
      }

      if (!hoveredPlanetIdRef.current && gravityVisibleRef.current && gravityLineRef.current) {
        gravityLineRef.current.style.opacity = '0';
        gravityVisibleRef.current = false;
      }
    };

    // Measure container once & update only on ResizeObserver (zero per-frame layout thrashing)
    const container = solarSystemRef.current;
    const syncSize = () => {
      if (!container) return;
      solarSizeRef.current = {
        w: container.clientWidth || 320,
        h: container.clientHeight || 320,
      };
      applyPositions(0, false);
      setOrbitsReady(true);
      applyPositions(0, false);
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
      window.addEventListener('resize', syncSize);
      return () => {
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
      resizeObs?.disconnect();
      cancelAnimationFrame(frameId);
    };
  }, [isPaused, isListView, selectedPlanetId, showCreatorModal, planets, isPageReady, introStartRef]);

  const setPlanetElement = (planetId: string, element: HTMLButtonElement | null) => {
    planetRefs.current[planetId] = element;
  };

  /** Survol d'une planète (ralenti, orbite et HUD), ou `null` pour l'arrêter. */
  const hoverPlanet = (planetId: string | null, hudText: string | null = null) => {
    slowMoActiveRef.current = planetId !== null;
    hoveredPlanetIdRef.current = planetId;
    setHoveredPlanetId(planetId);
    setHoveredHud(hudText);
  };

  return {
    isPaused,
    togglePause: () => setPauseChoice(!isPaused),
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
