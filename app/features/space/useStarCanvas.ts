import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/browser';
import type { WarpState } from './useWarp';

/** Durée d'une image à 60 i/s, sur laquelle les vitesses des étoiles sont réglées. */
const FRAME_MS = 1000 / 60;
const CALM_FRAME_MS = FRAME_MS * 4;

interface StarCanvasParams {
  warp: WarpState;
}

export function useStarCanvas({ warp }: StarCanvasParams) {
  const { warpRef } = warp;

  const constellationRef = useRef<
    Array<{ x: number; y: number; alpha: number; color: string; r: number; linkPrev: boolean }>
  >([]);
  const isDrawingRef = useRef<boolean>(false);
  const lastDrawPosRef = useRef<{ x: number; y: number } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let resizeTimer = 0;

    const isMobile = width < 640;
    const starCount = isMobile ? 28 : 80;
    const stars = Array.from({ length: starCount }, (_, idx) => {
      const isNear = idx % 3 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: isNear ? Math.random() * 1.3 + 0.7 : Math.random() * 0.9 + 0.25,
        a: Math.random() * Math.PI * 2,
        s: Math.random() * 0.012 + 0.004,
        vx: isNear ? 0.075 : 0.015,
        vy: isNear ? 0.025 : 0.005,
        color: Math.random() > 0.35 ? '#00f0ff' : '#ffffff',
      };
    });

    const setupCanvasSize = () => {
      if (!canvas) return;
      const prevW = width || 1;
      const prevH = height || 1;
      const isMob = window.innerWidth < 640;
      const dpr = isMob ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = '100vw';
      canvas.style.height = '100vh';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (prevW > 0 && prevH > 0) {
        const sx = width / prevW;
        const sy = height / prevH;
        for (let i = 0; i < stars.length; i++) {
          stars[i].x = ((stars[i].x * sx) % width + width) % width;
          stars[i].y = ((stars[i].y * sy) % height + height) % height;
        }
      }
    };
    setupCanvasSize();

    const handleResize = () => {
      // Ignore minor pinch-zoom viewport jitters on mobile to prevent 0.5s GPU stall
      if (Math.abs(window.innerWidth - width) < 48 && Math.abs(window.innerHeight - height) < 90) {
        return;
      }
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        setupCanvasSize();
      }, 200);
    };
    window.addEventListener('resize', handleResize);

    let shootingStar: { x: number; y: number; vx: number; vy: number; life: number; maxLife: number } | null = null;
    const reducedMotion = prefersReducedMotion();
    let nextShootAt = reducedMotion ? Infinity : performance.now() + 5000 + Math.random() * 5000;

    let lastDrawAt = performance.now();

    const renderStars = () => {
      const now = performance.now();
      const isAnimated = warpRef.current > 0 || shootingStar || constellationRef.current.length > 0;
      // Ciel calme : les étoiles bougent de moins d'un pixel, inutile de redessiner tout l'écran à chaque image.
      // Pas de test `document.hidden` : s'il reste à vrai sur une page visible, les traînées du warp se figent.
      // requestAnimationFrame s'arrête déjà en arrière-plan.
      if (isAnimated || now - lastDrawAt >= CALM_FRAME_MS) {
        const steps = (now - lastDrawAt) / FRAME_MS;
        lastDrawAt = now;
        ctx.clearRect(0, 0, width, height);
        const warp = reducedMotion ? 0 : warpRef.current;
        if (warp > 0.01) {
          warpRef.current = warp * 0.89 ** steps;
        } else {
          warpRef.current = 0;
        }
        const cx = width / 2;
        const cy = height / 2;
        for (const st of stars) {
          st.a += st.s * steps;
          st.x = (st.x + st.vx * steps) % width;
          st.y = (st.y + st.vy * steps) % height;
          ctx.globalAlpha = ((Math.sin(st.a) + 1) / 2) * 0.78 + 0.14;
          if (warp > 0.02) {
            const dx = st.x - cx;
            const dy = st.y - cy;
            const stretch = 1 + warp * 0.42;
            ctx.beginPath();
            ctx.moveTo(st.x, st.y);
            ctx.lineTo(cx + dx * stretch, cy + dy * stretch);
            ctx.strokeStyle = st.color;
            ctx.lineWidth = Math.max(1, st.r * (1 + warp * 0.8));
            ctx.stroke();
          } else {
            ctx.fillStyle = st.color;
            const d = st.r * 1.8;
            ctx.fillRect(st.x - st.r, st.y - st.r, d, d);
          }
        }

        // Étoile filante discrète toutes les 8 à 12 secondes
        if (!shootingStar && now >= nextShootAt) {
          shootingStar = {
            x: Math.random() * width * 0.75,
            y: Math.random() * height * 0.35,
            vx: 9 + Math.random() * 5,
            vy: 4 + Math.random() * 3,
            life: 0,
            maxLife: 34,
          };
          nextShootAt = now + 8000 + Math.random() * 4000;
        }
        if (shootingStar) {
          shootingStar.x += shootingStar.vx;
          shootingStar.y += shootingStar.vy;
          shootingStar.life += 1;
          const progress = shootingStar.life / shootingStar.maxLife;
          ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.85;
          ctx.beginPath();
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(shootingStar.x - shootingStar.vx * 5, shootingStar.y - shootingStar.vy * 5);
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          if (shootingStar.life >= shootingStar.maxLife) {
            shootingStar = null;
          }
        }

        // Empreinte / Constellation des visiteurs (traces lumineuses éphémères 3s)
        const cPts = constellationRef.current;
        if (cPts.length > 0) {
          for (let i = cPts.length - 1; i >= 0; i--) {
            const cp = cPts[i];
            cp.alpha -= 0.0055;
            if (cp.alpha <= 0) {
              cPts.splice(i, 1);
            }
          }
          for (let i = 0; i < cPts.length; i++) {
            const cp = cPts[i];
            if (cp.linkPrev && i > 0) {
              const prev = cPts[i - 1];
              ctx.globalAlpha = Math.min(cp.alpha, prev.alpha) * 0.45;
              ctx.beginPath();
              ctx.moveTo(prev.x, prev.y);
              ctx.lineTo(cp.x, cp.y);
              ctx.strokeStyle = cp.color;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
            ctx.globalAlpha = cp.alpha;
            ctx.beginPath();
            ctx.arc(cp.x, cp.y, cp.r, 0, Math.PI * 2);
            ctx.fillStyle = cp.color;
            ctx.fill();
          }
        }
      }
      animId = requestAnimationFrame(renderStars);
    };
    renderStars();

    return () => {
      cancelAnimationFrame(animId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
    };
  }, [warpRef]);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (!e.isPrimary) {
      isDrawingRef.current = false;
      return;
    }
    if ((e.target as HTMLElement).closest('button, a, input, select, textarea, aside')) return;
    isDrawingRef.current = true;
    lastDrawPosRef.current = { x: e.clientX, y: e.clientY };
    constellationRef.current.push({
      x: e.clientX,
      y: e.clientY,
      alpha: 0.95,
      color: Math.random() > 0.45 ? '#fde68a' : '#7dd3fc',
      r: 2.2,
      linkPrev: false,
    });
    if (constellationRef.current.length > 60) constellationRef.current.shift();
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!e.isPrimary || !isDrawingRef.current) return;
    const last = lastDrawPosRef.current;
    if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 18) return;
    lastDrawPosRef.current = { x: e.clientX, y: e.clientY };
    constellationRef.current.push({
      x: e.clientX,
      y: e.clientY,
      alpha: 0.9,
      color: Math.random() > 0.45 ? '#fde68a' : '#7dd3fc',
      r: 1.7,
      linkPrev: true,
    });
    if (constellationRef.current.length > 60) constellationRef.current.shift();
  };

  const handleCanvasPointerUp = () => {
    isDrawingRef.current = false;
    lastDrawPosRef.current = null;
  };

  return {
    canvasRef,
    handleCanvasPointerDown,
    handleCanvasPointerMove,
    handleCanvasPointerUp,
  };
}

export type StarCanvasState = ReturnType<typeof useStarCanvas>;
