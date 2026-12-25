import Link from 'next/link';
import type { FollowsState } from '../follows/useFollows';
import { GalaxySpiral } from './GalaxySpiral';
import type { ExplorerState } from './useExplorer';

interface GalaxyMapProps {
  follows: FollowsState;
  explorer: ExplorerState;
}

export function GalaxyMap({ follows, explorer }: GalaxyMapProps) {
  const { followedSlugs } = follows;
  const {
    constellationEntries,
    setGalaxyZoom,
    galaxyDragRef,
    galaxyPan,
    setGalaxyPan,
    galaxyZoom,
    setShowConstellationModal,
  } = explorer;

  const orbitCreators = constellationEntries.filter((e) => followedSlugs.includes(e.slug.toLowerCase()));
  if (orbitCreators.length === 0) {
    return (
      <div className="py-10 text-center space-y-2">
        <p className="text-xs text-slate-300 font-semibold">Ta Galaxie est encore vide.</p>
        <p className="text-[11px] text-slate-400">
          Clique sur « + Graviter » sur d’autres systèmes solaires pour voir leurs étoiles orbiter dans ta
          galaxie.
        </p>
      </div>
    );
  }
  return (
    <div
      onWheel={(e) => {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.16 : -0.16;
        setGalaxyZoom((z) => Math.max(0.65, Math.min(2.4, Number((z + delta).toFixed(2)))));
      }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('a,button')) return;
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
          x: Math.max(-160, Math.min(160, galaxyDragRef.current.origX + dx)),
          y: Math.max(-140, Math.min(140, galaxyDragRef.current.origY + dy)),
        });
      }}
      onPointerUp={() => {
        galaxyDragRef.current = null;
      }}
      onPointerLeave={() => {
        galaxyDragRef.current = null;
      }}
      style={{
        background:
          'radial-gradient(circle at 50% 50%, rgba(56,189,248,0.28) 0%, rgba(139,92,246,0.22) 32%, rgba(236,72,153,0.10) 54%, rgba(2,6,23,0.99) 82%)',
      }}
      className="relative w-full h-80 rounded-3xl border border-cyan-400/45 overflow-hidden shadow-[0_0_35px_rgba(34,211,238,0.2),inset_0_0_55px_rgba(99,102,241,0.25)] flex items-center justify-center cursor-grab active:cursor-grabbing select-none touch-none"
    >
      {/* CONTROLES ZOOM & RECENTRER */}
      <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1 rounded-full bg-slate-950/85 border border-cyan-400/35 px-1.5 py-1 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setGalaxyZoom((z) => Math.max(0.65, Number((z - 0.25).toFixed(2))))}
          className="w-5 h-5 rounded-full hover:bg-white/10 text-cyan-200 text-xs font-bold cursor-pointer"
          title="Dézoomer"
        >
          −
        </button>
        <span className="text-[9px] font-mono text-cyan-100/90 px-1">{Math.round(galaxyZoom * 100)}%</span>
        <button
          type="button"
          onClick={() => setGalaxyZoom((z) => Math.min(2.4, Number((z + 0.25).toFixed(2))))}
          className="w-5 h-5 rounded-full hover:bg-white/10 text-cyan-200 text-xs font-bold cursor-pointer"
          title="Zoomer"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => {
            setGalaxyZoom(1);
            setGalaxyPan({ x: 0, y: 0 });
          }}
          className="w-5 h-5 rounded-full hover:bg-white/10 text-cyan-300 text-[10px] font-bold cursor-pointer"
          title="Recentrer la galaxie"
        >
          ⌖
        </button>
      </div>

      <span className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 text-[9px] text-slate-400/80 font-mono">
        {orbitCreators.length} étoile{orbitCreators.length > 1 ? 's' : ''} · glisser / zoomer
      </span>

      {/* CALQUE ZOOMABLE & DÉPLAÇABLE */}
      <div
        style={{
          transform: `translate(${galaxyPan.x}px, ${galaxyPan.y}px) scale(${galaxyZoom})`,
          transition: galaxyDragRef.current ? 'none' : 'transform 160ms ease-out',
        }}
        className="relative w-full h-full flex items-center justify-center"
      >
        {/* NÉBULEUSE RESPIRANTE CENTRÉE */}
        <div
          style={{
            background:
              'conic-gradient(from 0deg, rgba(56,189,248,0.25), rgba(168,85,247,0.22), rgba(244,114,182,0.16), rgba(56,189,248,0.25))',
            animation: 'galaxySpin 36s linear infinite',
          }}
          className="pointer-events-none absolute w-72 h-72 rounded-full opacity-55 blur-2xl"
        />

        {/* DISQUE SPIRAL SVG + LIGNES DE CONSTELLATIONS */}
        <GalaxySpiral />

        {/* SINGULARITÉ / NOYAU GALACTIQUE CENTRAL */}
        <div className="pointer-events-none relative flex items-center justify-center">
          <span
            style={{ animation: 'galaxySpin 8s linear infinite' }}
            className="absolute w-11 h-11 rounded-full border border-dashed border-cyan-300/70"
          />
          <span className="w-6 h-6 rounded-full bg-white shadow-[0_0_24px_#ffffff,0_0_46px_#22d3ee,0_0_72px_#818cf8]" />
        </div>

        {/* ÉTOILES CRÉATEURS EN MOUVEMENT ORBITAL CENTRÉ */}
        {orbitCreators.map((p, idx) => {
          const ringRadius = orbitCreators.length === 1 ? 66 : 54 + (idx % 3) * 32;
          const durationSec = 18 + (idx % 4) * 7;
          const startDelay = -(idx * (durationSec / Math.max(1, orbitCreators.length)));
          return (
            <div
              key={`gal-orbit-${p.slug}`}
              style={{
                width: `${ringRadius * 2}px`,
                height: `${ringRadius * 2}px`,
                animation: `galaxySpin ${durationSec}s linear infinite`,
                animationDelay: `${startDelay.toFixed(2)}s`,
              }}
              className="pointer-events-none absolute flex items-start justify-center"
            >
              <div
                style={{
                  animation: `galaxySpinRev ${durationSec}s linear infinite`,
                  animationDelay: `${startDelay.toFixed(2)}s`,
                }}
                className="pointer-events-auto -mt-4"
              >
                <Link
                  href={`/${p.slug}`}
                  prefetch={true}
                  onClick={() => setShowConstellationModal(false)}
                  className="flex flex-col items-center gap-1 group"
                >
                  <span
                    style={{
                      background: `radial-gradient(circle at 35% 35%, #ffffff 0%, ${p.spaceColor} 58%, #0f172a 100%)`,
                      boxShadow: `0 0 18px ${p.spaceColor}, 0 0 34px ${p.spaceColor}90`,
                    }}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-black text-slate-950 border-2 border-white/85 group-hover:scale-125 transition overflow-hidden"
                  >
                    {p.avatarUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={p.avatarUrl} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      p.shortName
                    )}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-950/90 border border-cyan-300/35 text-[9px] font-extrabold text-white whitespace-nowrap shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
                    {p.name}
                  </span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
