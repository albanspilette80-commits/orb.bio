import { translateContent } from '../../lib/i18n';
import { useUi } from '../../lib/i18n/useUi';
import { harmonizeOrbits } from '../../lib/orbits';
import { moveItem } from '../../lib/planetEditing';
import { THEME_STYLES } from '../../lib/themes';
import type { PageDataState } from '../page/usePageData';

interface PlanetOrderProps {
  page: PageDataState;
}

export function PlanetOrder({ page }: PlanetOrderProps) {
  const ui = useUi();
  const { planets, setPlanets } = page;
  const move = (planetId: string, step: -1 | 1) =>
    setPlanets((prev) =>
      harmonizeOrbits(
        moveItem(
          prev,
          prev.findIndex((planet) => planet.id === planetId),
          step
        )
      )
    );

  return (
    <div className="rounded-2xl bg-slate-900/70 border border-cyan-500/25 p-3 space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold tracking-wide text-white">{ui.planetOrder}</span>
        <span className="text-[10px] text-cyan-200/70">{ui.listAndOrbits}</span>
      </div>
      <div className="space-y-1">
        {planets.map((p, idx) => (
          <div
            key={`order-${p.id}`}
            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-white/10"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[10px] font-mono text-cyan-300/80 w-4 shrink-0">#{idx + 1}</span>
              <span
                style={{ background: THEME_STYLES[p.theme].sphereBg }}
                className="w-3.5 h-3.5 rounded-full shrink-0"
              />
              <span className="text-xs font-semibold text-white truncate">
                {translateContent(p.label, ui)}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => move(p.id, -1)}
                aria-label={`Monter ${p.label}`}
                className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-cyan-500/30 disabled:opacity-25 text-white text-xs font-bold cursor-pointer"
              >
                ↑
              </button>
              <button
                type="button"
                disabled={idx === planets.length - 1}
                onClick={() => move(p.id, 1)}
                aria-label={`Descendre ${p.label}`}
                className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-cyan-500/30 disabled:opacity-25 text-white text-xs font-bold cursor-pointer"
              >
                ↓
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
