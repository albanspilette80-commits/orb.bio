import { translateContent } from '../../lib/i18n';
import { useUi } from '../../lib/i18n/useUi';
import type { PageDataState } from '../page/usePageData';
import type { AnalyticsState } from './useAnalytics';

interface ClickSummaryProps {
  page: PageDataState;
  analytics: AnalyticsState;
}

export function ClickSummary({ page, analytics }: ClickSummaryProps) {
  const ui = useUi();
  const { pageViews } = page;
  const { totalClicks, sortedAnalyticsPlanets } = analytics;

  const ctr = pageViews > 0 ? ((totalClicks / pageViews) * 100).toFixed(1) : '0.0';
  const topPlanet = sortedAnalyticsPlanets?.[0];
  const topShare = topPlanet && totalClicks > 0 ? Math.round((topPlanet.clicks / totalClicks) * 100) : 0;
  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-2.5">
        <div className="text-[10px] font-mono uppercase text-cyan-300/80">Taux de clic (CTR)</div>
        <div className="text-lg font-black text-white mt-0.5">{ctr} %</div>
        <div className="text-[10px] text-slate-400">
          {totalClicks} clics / {pageViews} vues
        </div>
      </div>
      <div className="rounded-2xl bg-slate-900/85 border border-emerald-400/25 p-2.5 min-w-0">
        <div className="text-[10px] font-mono uppercase text-emerald-300/80">Top Planète</div>
        <div className="text-sm font-extrabold text-white mt-0.5 truncate">
          {topPlanet ? translateContent(topPlanet.label, ui) : '—'}
        </div>
        <div className="text-[10px] text-emerald-200/80">
          {topPlanet ? `${topPlanet.clicks} clics (${topShare} %)` : 'Aucun clic'}
        </div>
      </div>
    </div>
  );
}
