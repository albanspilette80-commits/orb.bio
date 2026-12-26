import type { PageStats } from '../../lib/data/stats';
import { translateContent } from '../../lib/i18n';
import { useUi } from '../../lib/i18n/useUi';
import { THEME_STYLES } from '../../lib/themes';
import type { PageDataState } from '../page/usePageData';

interface PlanetRankingProps {
  page: PageDataState;
  byPlanet: NonNullable<PageStats['planets']>;
}

export function PlanetRanking({ page, byPlanet }: PlanetRankingProps) {
  const ui = useUi();
  const ranked = page.planets
    .map((planet) => ({ planet, ...(byPlanet[planet.id] ?? { opens: 0, clicks: 0 }) }))
    .sort((a, b) => b.opens - a.opens);
  const max = Math.max(1, ranked[0]?.opens ?? 0);

  return (
    <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3 space-y-2.5">
      <h3 className="text-xs font-bold text-white">Performance par planète</h3>
      {ranked.map(({ planet, opens, clicks }) => {
        const color = THEME_STYLES[planet.theme].badgeColor;
        return (
          <div key={planet.id} className="space-y-1">
            <div className="flex justify-between items-center gap-2 text-xs">
              <span className="text-white font-semibold flex items-center gap-1.5 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span className="truncate">{translateContent(planet.label, ui)}</span>
              </span>
              <span className="font-mono text-[11px] text-cyan-200 shrink-0">
                {opens} ouverture{opens > 1 ? 's' : ''} · {clicks} clic{clicks > 1 ? 's' : ''}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
              <div style={{ width: `${(opens / max) * 100}%`, backgroundColor: color }} className="h-full rounded-full" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
