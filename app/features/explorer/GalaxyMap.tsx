import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { ExplorerEntry } from '../../lib/explorer';
import type { FollowsState } from '../follows/useFollows';
import { GalaxySpiral } from './GalaxySpiral';
import type { ExplorerState } from './useExplorer';

interface GalaxyMapProps {
  follows: FollowsState;
  explorer: ExplorerState;
}

const RING_RADII = [78, 126, 170];
const RING_CAPACITIES = [4, 7, 10];
const RING_DURATIONS = [26, 38, 52];

function layoutGalaxyNodes(entries: ExplorerEntry[]) {
  const buckets: ExplorerEntry[][] = [[], [], []];
  entries.slice(0, 21).forEach((entry) => {
    let targetRing = buckets.findIndex((ring, rIdx) => ring.length < RING_CAPACITIES[rIdx]);
    if (targetRing === -1) targetRing = buckets.length - 1;
    buckets[targetRing].push(entry);
  });

  const nodes: Array<{
    entry: ExplorerEntry;
    radius: number;
    durationSec: number;
    startDelay: number;
  }> = [];

  buckets.forEach((ringEntries, rIdx) => {
    const count = ringEntries.length;
    if (count === 0) return;
    const radius = entries.length === 1 ? 86 : RING_RADII[rIdx];
    const durationSec = RING_DURATIONS[rIdx];
    ringEntries.forEach((entry, idxInRing) => {
      const phaseOffset = rIdx * 0.27;
      const fraction = (idxInRing / count + phaseOffset) % 1;
      nodes.push({
        entry,
        radius,
        durationSec,
        startDelay: -(fraction * durationSec),
      });
    });
  });

  return nodes;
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
  } = explorer;

  const followedCreators = useMemo(
    () => allExplorerEntries.filter((e) => followedSlugs.includes(e.slug.toLowerCase())),
    [allExplorerEntries, followedSlugs]
  );

  const [scopeChoice, setScopeChoice] = useState<'auto' | 'following' | 'all'>('auto');
  const [hoveredEntry, setHoveredEntry] = useState<ExplorerEntry | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const effectiveScope: 'following' | 'all' =
    scopeChoice === 'auto' ? (followedCreators.length > 0 ? 'following' : 'all') : scopeChoice;

  const orbitCreators = effectiveScope === 'following' ? followedCreators : allExplorerEntries;
  const galaxyNodes = useMemo(() => layoutGalaxyNodes(orbitCreators), [orbitCreators]);

  return (
    <div className="space-y-2.5">
      {/* BARRE DE PORTÉE INTUITIVE : MA GALAXIE vs TOUTE LA GALAXIE */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-slate-900/90 border border-cyan-500/25">
          <button
            type="button"
            onClick={() => setScopeChoice('following')}
            className={`px-2.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
              effectiveScope === 'following'
                ? 'bg-emerald-500/25 text-emerald-100 border border-emerald-400/55 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            ✦ Ma Galaxie ({followedCreators.length})
          </button>
          <button
            type="button"
            onClick={() => setScopeChoice('all')}
            className={`px-2.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
              effectiveScope === 'all'
                ? 'bg-cyan-500/25 text-cyan-100 border border-cyan-400/55 shadow-[0_0_12px_rgba(34,211,238,0.25)]'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            ✧ Univers ORB ({allExplorerEntries.length})
          </button>
        </div>

        <span className="text-[11px] text-cyan-200/75">
          Clique sur une étoile pour voyager vers son système
        </span>
      </div>

      {effectiveScope === 'following' && followedCreators.length === 0 ? (
        <div className="rounded-3xl border border-cyan-400/35 bg-slate-950/90 px-5 py-10 text-center space-y-3 shadow-[inset_0_0_45px_rgba(56,189,248,0.12)]">
          <div className="w-11 h-11 mx-auto rounded-full bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-200 text-lg shadow-[0_0_24px_rgba(34,211,238,0.25)]">
            ✦
          </div>
          <div className="space-y-1">
            <p className="text-sm text-white font-bold">Ta Galaxie personnelle est encore vide</p>
            <p className="text-xs text-slate-300 max-w-sm mx-auto">
              Clique sur « + Graviter » sur tes créateurs favoris pour voir leurs étoiles orbiter ici.
            </p>
          </div>
          {allExplorerEntries.length > 0 && (
            <button
              type="button"
              onClick={() => setScopeChoice('all')}
              className="px-3.5 py-1.5 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 font-extrabold text-xs cursor-pointer hover:brightness-110 transition"
            >
              Explorer tout l’univers ORB ({allExplorerEntries.length}) →
            </button>
          )}
        </div>
      ) : (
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
          {/* TEXTURE D'ÉTOILES SUBTILE & VIGNETTE CINÉMATIQUE */}
          <div
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, transparent 55%, rgba(2,6,23,0.72) 100%)',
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

          {/* CARTE D'APERÇU INTERACTIVE AU SURVOL D'UNE ÉTOILE */}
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
              {orbitCreators.length} étoile{orbitCreators.length > 1 ? 's' : ''} · glisser / zoomer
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
            {/* NÉBULEUSE VOLUMÉTRIQUE EN ROTATION LENTE (100% GPU) */}
            <div
              style={{
                background:
                  'conic-gradient(from 0deg, rgba(56,189,248,0.28), rgba(168,85,247,0.24), rgba(244,114,182,0.18), rgba(251,191,36,0.12), rgba(56,189,248,0.28))',
                animation: 'galaxySpin 48s linear infinite',
              }}
              className="pointer-events-none absolute w-80 h-80 rounded-full opacity-55 blur-2xl"
            />

            {/* DISQUE SPIRAL SVG HAUTE PRÉCISION */}
            <GalaxySpiral />

            {/* NOYAU GALACTIQUE CENTRAL (DISQUE D'ACCRÉTION + SINGULARITÉ) */}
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

            {/* ÉTOILES CRÉATEURS EN ORBITE HARMONISÉE */}
            {galaxyNodes.map(({ entry: p, radius, durationSec, startDelay }) => {
              const isFollowed = followedSlugs.includes(p.slug.toLowerCase());
              const isHovered = hoveredEntry?.slug === p.slug;
              return (
                <div
                  key={`gal-orbit-${p.slug}`}
                  style={{
                    width: `${radius * 2}px`,
                    height: `${radius * 2}px`,
                    animation: `galaxySpin ${durationSec}s linear infinite`,
                    animationDelay: `${startDelay.toFixed(2)}s`,
                    animationPlayState: isHovered ? 'paused' : 'running',
                  }}
                  className="pointer-events-none absolute flex items-start justify-center"
                >
                  <div
                    style={{
                      animation: `galaxySpinRev ${durationSec}s linear infinite`,
                      animationDelay: `${startDelay.toFixed(2)}s`,
                      animationPlayState: isHovered ? 'paused' : 'running',
                    }}
                    className="pointer-events-auto -mt-5"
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
                        {isFollowed && (
                          <span
                            aria-hidden="true"
                            className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-950 shadow-[0_0_8px_#34d399]"
                          />
                        )}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-950/92 border border-cyan-300/45 text-[11px] font-extrabold text-white whitespace-nowrap shadow-[0_3px_12px_rgba(0,0,0,0.8)] max-w-[110px] truncate">
                        {p.name}
                      </span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
