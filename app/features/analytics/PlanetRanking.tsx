import { translateContent } from '../../lib/i18n';
import { useUi } from '../../lib/i18n/useUi';
import { THEME_STYLES } from '../../lib/themes';
import type { PageDataState } from '../page/usePageData';
import type { AnalyticsState } from './useAnalytics';

interface PlanetRankingProps {
  page: PageDataState;
  analytics: AnalyticsState;
}

export function PlanetRanking({ page, analytics }: PlanetRankingProps) {
  const ui = useUi();
  const { planets } = page;
  const { sortedAnalyticsPlanets, totalClicks } = analytics;

  return (
    <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-white">Performance par planète</span>
        <span className="text-[10px] text-slate-400">{planets.length} planètes</span>
      </div>
      {sortedAnalyticsPlanets.map((p, rank) => {
        const pct = totalClicks > 0 ? Math.round((p.clicks / totalClicks) * 100) : 0;
        const pColor = THEME_STYLES[p.theme].badgeColor;
        return (
          <div key={`stat-${p.id}`} className="space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-white font-semibold flex items-center gap-1.5 truncate">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: pColor }} />
                <span className="truncate">{translateContent(p.label, ui)}</span>
                {rank === 0 && p.clicks > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-200 text-[10px] font-bold shrink-0">
                    TOP
                  </span>
                )}
              </span>
              <span className="font-mono text-cyan-200 shrink-0">
                {p.clicks} ({pct}%)
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
              <div
                style={{ width: `${pct}%`, backgroundColor: pColor }}
                className="h-full rounded-full transition-all"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
