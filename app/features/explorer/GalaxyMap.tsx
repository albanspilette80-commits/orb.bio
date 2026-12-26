import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { prefersReducedMotion } from '../../lib/browser';
import type { ExplorerEntry } from '../../lib/explorer';
import type { FollowsState } from '../follows/useFollows';
import { GalaxySpiral } from './GalaxySpiral';
import type { ExplorerState } from './useExplorer';

interface GalaxyMapProps {
  follows: FollowsState;
  explorer: ExplorerState;
}

interface StarBody {
  slug: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  preferredR: number;
  swirlDir: number;
  driftPhase: number;
  driftFreq: number;
}

const MIN_CORE_RADIUS = 58;
const MAX_GALAXY_RADIUS = 176;
const MIN_SEPARATION = 94;
const HARD_OVERLAP_DIST = 72;

function createInitialBodies(entries: ExplorerEntry[]): StarBody[] {
  const count = entries.length;
  const goldenAngle = 2.399963229728653;
  return entries.map((entry, idx) => {
    const t = count <= 1 ? 0.45 : (idx + 0.5) / count;
    const preferredR = Math.min(MAX_GALAXY_RADIUS - 14, MIN_CORE_RADIUS + 20 + Math.sqrt(t) * 96);
    const angle = idx * goldenAngle + 0.4;
    const swirlDir = idx % 3 === 0 ? -1 : 1;
    const speed = 16 + (idx % 4) * 5;
    return {
      slug: entry.slug,
      x: Math.cos(angle) * preferredR,
      y: Math.sin(angle) * preferredR,
      vx: -Math.sin(angle) * speed * swirlDir,
      vy: Math.cos(angle) * speed * swirlDir,
      preferredR,
      swirlDir,
      driftPhase: idx * 1.7,
      driftFreq: 0.35 + (idx % 5) * 0.11,
    };
  });
}

function stepGalaxyPhysics(bodies: StarBody[], dtSec: number, elapsedSec: number, hoveredSlug: string | null) {
  const n = bodies.length;
  // 1. Mouvement libre organique dans la galaxie (dérive douce + attraction modérée vers le disque)
  for (let i = 0; i < n; i++) {
    const b = bodies[i];
    if (b.slug === hoveredSlug) {
      b.vx *= 0.8;
      b.vy *= 0.8;
      continue;
    }
    const dist = Math.hypot(b.x, b.y) || 0.001;
    const nx = b.x / dist;
    const ny = b.y / dist;
    const tx = -ny * b.swirlDir;
    const ty = nx * b.swirlDir;

    // Respiration radiale libre : chaque étoile explore librement entre le noyau et les bras externes
    const wanderingR = Math.max(
      MIN_CORE_RADIUS + 8,
      Math.min(MAX_GALAXY_RADIUS - 12, b.preferredR + Math.sin(elapsedSec * b.driftFreq + b.driftPhase) * 28)
    );
    const radialForce = (wanderingR - dist) * 0.95;
    const swirlTargetSpeed = 20 + Math.cos(elapsedSec * 0.45 + b.driftPhase) * 7;
    const currentTangential = b.vx * tx + b.vy * ty;
    const tangentialForce = (swirlTargetSpeed - currentTangential) * 0.7;

    b.vx += (nx * radialForce + tx * tangentialForce) * dtSec;
    b.vy += (ny * radialForce + ty * tangentialForce) * dtSec;

    // Maintien dans la zone visible + évitement du noyau central
    if (dist < MIN_CORE_RADIUS) {
      const push = (MIN_CORE_RADIUS - dist) * 6;
      b.vx += nx * push * dtSec;
      b.vy += ny * push * dtSec;
    } else if (dist > MAX_GALAXY_RADIUS) {
      const pull = (dist - MAX_GALAXY_RADIUS) * 5;
      b.vx -= nx * pull * dtSec;
      b.vy -= ny * pull * dtSec;
    }
  }

  // 2. Répulsion douce + séparation garantie (empêche tout chevauchement durable > 0.4s)
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const a = bodies[i];
      const b = bodies[j];
      let dx = b.x - a.x;
      let dy = b.y - a.y;
      let dist = Math.hypot(dx, dy);
      if (dist >= MIN_SEPARATION) continue;

      if (dist < 0.01) {
        const angle = (i * 1.9 + j * 2.7) % (Math.PI * 2);
        dx = Math.cos(angle);
        dy = Math.sin(angle);
        dist = 1;
      }
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = MIN_SEPARATION - dist;
      const repelAccel = overlap * 8.5;
      const aPinned = a.slug === hoveredSlug;
      const bPinned = b.slug === hoveredSlug;

      if (!aPinned) {
        a.vx -= nx * repelAccel * dtSec;
        a.vy -= ny * repelAccel * dtSec;
      }
      if (!bPinned) {
        b.vx += nx * repelAccel * dtSec;
        b.vy += ny * repelAccel * dtSec;
      }

      // Séparation directe rapide si deux étoiles entrent en recouvrement rapproché (< 72px)
      if (dist < HARD_OVERLAP_DIST) {
        const fix = (HARD_OVERLAP_DIST - dist) * Math.min(0.45, dtSec * 8);
        if (!aPinned && !bPinned) {
          a.x -= nx * fix * 0.5;
          a.y -= ny * fix * 0.5;
          b.x += nx * fix * 0.5;
          b.y += ny * fix * 0.5;
        } else if (!aPinned) {
          a.x -= nx * fix;
          a.y -= ny * fix;
        } else if (!bPinned) {
          b.x += nx * fix;
          b.y += ny * fix;
        }
      }
    }
  }

  // 3. Intégration fluide avec vitesse bornée (mouvement apaisé et sans à-coup)
  for (let i = 0; i < n; i++) {
    const b = bodies[i];
    if (b.slug === hoveredSlug) continue;
    const damping = Math.pow(0.86, dtSec);
    b.vx *= damping;
    b.vy *= damping;
    const speed = Math.hypot(b.vx, b.vy);
    const maxSpeed = 68;
    if (speed > maxSpeed) {
      b.vx = (b.vx / speed) * maxSpeed;
      b.vy = (b.vy / speed) * maxSpeed;
    }
    b.x += b.vx * dtSec;
    b.y += b.vy * dtSec;

    const r = Math.hypot(b.x, b.y);
    if (r > MAX_GALAXY_RADIUS + 6) {
      const k = (MAX_GALAXY_RADIUS + 6) / r;
      b.x *= k;
      b.y *= k;
    } else if (r < MIN_CORE_RADIUS - 4 && r > 0.01) {
      const k = (MIN_CORE_RADIUS - 4) / r;
      b.x *= k;
      b.y *= k;
    }
  }
}

export function GalaxyMap({ follows, explorer }: GalaxyMapProps) {
  const { followedSlugs } = follows;
  const {
    allExplorerEntries,
    setGalaxyZoom,
    galaxyDragRef,
    galaxyPan,
    setGalaxyPan,
    galaxyZoom,
    setShowConstellationModal,
    setConstellationTab,
  } = explorer;

  const orbitCreators = useMemo(
    () => allExplorerEntries.filter((e) => followedSlugs.includes(e.slug.toLowerCase())),
    [allExplorerEntries, followedSlugs]
  );

  const [hoveredEntry, setHoveredEntry] = useState<ExplorerEntry | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const hoveredSlugRef = useRef<string | null>(null);
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const bodiesRef = useRef<StarBody[]>([]);

  useEffect(() => {
    hoveredSlugRef.current = hoveredEntry?.slug ?? null;
  }, [hoveredEntry]);

  useEffect(() => {
    if (orbitCreators.length === 0) {
      bodiesRef.current = [];
      return;
    }

    const bodies = createInitialBodies(orbitCreators);
    // Pré-relaxation rapide pour garantir zéro chevauchement dès la première image
    for (let s = 0; s < 35; s++) {
      stepGalaxyPhysics(bodies, 0.04, s * 0.04, null);
    }
    bodiesRef.current = bodies;

    const renderPositions = () => {
      for (const b of bodiesRef.current) {
        const el = nodeRefs.current[b.slug];
        if (el) {
          el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
      }
    };
    renderPositions();

    if (typeof window !== 'undefined' && prefersReducedMotion()) {
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dtSec = Math.min(0.032, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dtSec;
      stepGalaxyPhysics(bodiesRef.current, dtSec, elapsed, hoveredSlugRef.current);
      renderPositions();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, [orbitCreators]);

  if (orbitCreators.length === 0) {
    return (
      <div className="rounded-3xl border border-cyan-400/35 bg-slate-950/90 px-5 py-10 text-center space-y-3 shadow-[inset_0_0_50px_rgba(56,189,248,0.14)]">
        <div className="w-12 h-12 mx-auto rounded-full bg-cyan-500/15 border border-cyan-400/45 flex items-center justify-center text-cyan-200 text-lg shadow-[0_0_24px_rgba(34,211,238,0.28)]">
          ✦
        </div>
        <div className="space-y-1">
          <p className="text-sm text-white font-bold">Ma Galaxie est encore vide</p>
          <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
            Clique sur « + Graviter » sur les systèmes solaires qui t’inspirent pour les voir graviter librement dans ta galaxie personnelle.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConstellationTab('explore')}
          className="px-4 py-2 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 font-extrabold text-xs cursor-pointer hover:brightness-110 transition shadow-[0_4px_16px_rgba(34,211,238,0.3)]"
        >
          Explorer les créateurs →
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/45 text-xs font-bold text-emerald-100">
          <span>✦</span>
          <span>Ma Galaxie · {orbitCreators.length} étoile{orbitCreators.length > 1 ? 's' : ''}</span>
        </span>
        <span className="text-[11px] text-cyan-200/75">
          Survole une étoile pour la figer · clique pour entrer
        </span>
      </div>

      <div
        onWheel={(e) => {
          e.preventDefault();
          const delta = e.deltaY < 0 ? 0.16 : -0.16;
          setGalaxyZoom((z) => Math.max(0.65, Math.min(2.2, Number((z + delta).toFixed(2)))));
        }}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('a,button')) return;
          setIsDragging(true);
          galaxyDragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            origX: galaxyPan.x,
            origY: galaxyPan.y,
          };
        }}
        onPointerMove={(e) => {
          if (!galaxyDragRef.current) return;
          const dx = e.clientX - galaxyDragRef.current.startX;
          const dy = e.clientY - galaxyDragRef.current.startY;
          setGalaxyPan({
            x: Math.max(-200, Math.min(200, galaxyDragRef.current.origX + dx)),
            y: Math.max(-180, Math.min(180, galaxyDragRef.current.origY + dy)),
          });
        }}
        onPointerUp={() => {
          galaxyDragRef.current = null;
          setIsDragging(false);
        }}
        onPointerLeave={() => {
          galaxyDragRef.current = null;
          setIsDragging(false);
        }}
        style={{
          background:
            'radial-gradient(ellipse at 30% 25%, rgba(56,189,248,0.22) 0%, transparent 48%), radial-gradient(ellipse at 74% 72%, rgba(236,72,153,0.18) 0%, transparent 46%), radial-gradient(circle at 50% 50%, rgba(99,102,241,0.26) 0%, rgba(15,23,42,0.92) 56%, rgba(2,6,23,1) 88%)',
        }}
        className="relative w-full h-[23rem] sm:h-[27rem] rounded-3xl border border-cyan-400/50 overflow-hidden shadow-[0_0_40px_rgba(34,211,238,0.22),inset_0_0_65px_rgba(99,102,241,0.3)] flex items-center justify-center cursor-grab active:cursor-grabbing select-none touch-none"
      >
        <div
          aria-hidden="true"
          style={{
            background: 'radial-gradient(circle at 50% 50%, transparent 55%, rgba(2,6,23,0.72) 100%)',
          }}
          className="pointer-events-none absolute inset-0 z-10"
        />

        {/* CONTRÔLES ZOOM & RECENTRER */}
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1 rounded-full bg-slate-950/85 border border-cyan-400/40 px-1.5 py-1 backdrop-blur-md shadow-lg">
          <button
            type="button"
            onClick={() => setGalaxyZoom((z) => Math.max(0.65, Number((z - 0.25).toFixed(2))))}
            className="w-6 h-6 rounded-full hover:bg-white/10 text-cyan-200 text-xs font-bold cursor-pointer"
            title="Dézoomer"
            aria-label="Dézoomer"
          >
            −
          </button>
          <span className="text-[11px] font-mono text-cyan-100/90 px-1 min-w-[38px] text-center">
            {Math.round(galaxyZoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setGalaxyZoom((z) => Math.min(2.2, Number((z + 0.25).toFixed(2))))}
            className="w-6 h-6 rounded-full hover:bg-white/10 text-cyan-200 text-xs font-bold cursor-pointer"
            title="Zoomer"
            aria-label="Zoomer"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => {
              setGalaxyZoom(1);
              setGalaxyPan({ x: 0, y: 0 });
            }}
            className="w-6 h-6 rounded-full hover:bg-white/10 text-cyan-300 text-xs font-bold cursor-pointer"
            title="Recentrer la galaxie"
            aria-label="Recentrer la galaxie"
          >
            ⌖
          </button>
        </div>

        {/* APERÇU INTERACTIF AU SURVOL */}
        {hoveredEntry ? (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-xs z-20 rounded-2xl bg-slate-950/92 backdrop-blur-md border border-cyan-400/50 px-3 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.65)] flex items-center gap-2.5">
            <span
              style={{
                background: `radial-gradient(circle at 30% 30%, #ffffff 0%, ${hoveredEntry.spaceColor} 60%, #0f172a 100%)`,
                boxShadow: `0 0 12px ${hoveredEntry.spaceColor}`,
              }}
              className="w-8 h-8 rounded-full border border-white/70 flex items-center justify-center text-[10px] font-black text-slate-950 shrink-0 overflow-hidden"
            >
              {hoveredEntry.avatarUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={hoveredEntry.avatarUrl} alt={hoveredEntry.name} className="w-full h-full object-cover" />
              ) : (
                hoveredEntry.shortName
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-extrabold text-white truncate">{hoveredEntry.name}</span>
                <span className="text-[10px] font-mono text-cyan-300 truncate">{hoveredEntry.handle}</span>
              </div>
              <p className="text-[11px] text-slate-300 truncate">{hoveredEntry.bio}</p>
            </div>
            <span className="text-cyan-300 text-xs font-bold shrink-0">↗</span>
          </div>
        ) : (
          <span className="pointer-events-none absolute bottom-3 right-3 z-20 px-2.5 py-1 rounded-full bg-slate-950/75 border border-white/10 text-[11px] text-slate-300/90 font-mono">
            glisser / zoomer
          </span>
        )}

        {/* CALQUE ZOOMABLE & DÉPLAÇABLE */}
        <div
          style={{
            transform: `translate3d(${galaxyPan.x}px, ${galaxyPan.y}px, 0) scale(${galaxyZoom})`,
            transition: isDragging ? 'none' : 'transform 160ms ease-out',
            willChange: 'transform',
          }}
          className="relative w-[380px] h-[380px] sm:w-[420px] sm:h-[420px] flex items-center justify-center shrink-0"
        >
          {/* NÉBULEUSE VOLUMÉTRIQUE EN ROTATION LENTE */}
          <div
            style={{
              background:
                'conic-gradient(from 0deg, rgba(56,189,248,0.28), rgba(168,85,247,0.24), rgba(244,114,182,0.18), rgba(251,191,36,0.12), rgba(56,189,248,0.28))',
              animation: 'galaxySpin 48s linear infinite',
            }}
            className="pointer-events-none absolute w-80 h-80 rounded-full opacity-55 blur-2xl"
          />

          <GalaxySpiral />

          {/* NOYAU GALACTIQUE CENTRAL */}
          <div className="pointer-events-none relative flex items-center justify-center z-10">
            <span
              style={{
                transform: 'rotate(-20deg) scaleY(0.36)',
                borderColor: 'rgba(103, 232, 249, 0.7)',
                boxShadow: '0 0 18px rgba(56, 189, 248, 0.65)',
              }}
              className="absolute w-16 h-16 rounded-full border-2"
            />
            <span
              style={{ animation: 'galaxySpin 12s linear infinite' }}
              className="absolute w-11 h-11 rounded-full border border-dashed border-amber-200/75"
            />
            <span className="w-6 h-6 rounded-full bg-radial from-white via-amber-100 to-cyan-300 shadow-[0_0_24px_#ffffff,0_0_48px_#22d3ee,0_0_80px_#818cf8]" />
          </div>

          {/* ÉTOILES EN MOUVEMENT LIBRE ANTI-CHEVAUCHEMENT (GPU translate3d pur) */}
          {orbitCreators.map((p) => {
            const isHovered = hoveredEntry?.slug === p.slug;
            return (
              <div
                key={`gal-free-${p.slug}`}
                ref={(el) => {
                  nodeRefs.current[p.slug] = el;
                }}
                style={{
                  left: '50%',
                  top: '50%',
                  willChange: 'transform',
                  zIndex: isHovered ? 30 : 15,
                }}
                className="absolute"
              >
                <Link
                  href={`/${p.slug}`}
                  prefetch={true}
                  onClick={() => setShowConstellationModal(false)}
                  onPointerEnter={() => setHoveredEntry(p)}
                  onPointerLeave={() => setHoveredEntry((cur) => (cur?.slug === p.slug ? null : cur))}
                  onFocus={() => setHoveredEntry(p)}
                  onBlur={() => setHoveredEntry((cur) => (cur?.slug === p.slug ? null : cur))}
                  className="flex flex-col items-center gap-1 group"
                >
                  <span className="relative flex items-center justify-center">
                    <span
                      aria-hidden="true"
                      style={{
                        borderColor: `${p.spaceColor}aa`,
                        boxShadow: `0 0 14px ${p.spaceColor}88`,
                      }}
                      className={`pointer-events-none absolute -inset-1.5 rounded-full border transition-all duration-200 ${
                        isHovered ? 'scale-115 opacity-100' : 'opacity-45 group-hover:opacity-100'
                      }`}
                    />
                    <span
                      style={{
                        background: `radial-gradient(circle at 30% 25%, #ffffff 0%, ${p.spaceColor} 58%, #0f172a 100%)`,
                        boxShadow: `0 0 20px ${p.spaceColor}, 0 0 38px ${p.spaceColor}88`,
                      }}
                      className="relative w-10 h-10 rounded-full flex items-center justify-center text-xs font-black text-slate-950 border-2 border-white/90 group-hover:scale-115 transition overflow-hidden"
                    >
                      {p.avatarUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={p.avatarUrl} alt={p.name} className="w-full h-full object-cover" />
                      ) : (
                        p.shortName
                      )}
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-950 shadow-[0_0_8px_#34d399]"
                    />
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-950/92 border border-cyan-300/45 text-[11px] font-extrabold text-white whitespace-nowrap shadow-[0_3px_12px_rgba(0,0,0,0.8)] max-w-[110px] truncate">
                    {p.name}
                  </span>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
