import type { PageDataState } from '../page/usePageData';
import type { AnalyticsState } from './useAnalytics';

interface KeyFiguresProps {
  page: PageDataState;
  analytics: AnalyticsState;
}

export function KeyFigures({ page, analytics }: KeyFiguresProps) {
  const { pageViews, energyCount } = page;
  const { totalClicks, detailedAnalytics } = analytics;

  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3">
        <div className="text-[11px] text-cyan-300/75 font-semibold">Vues de la page</div>
        <div className="font-extrabold text-xl text-white mt-0.5">{pageViews}</div>
      </div>
      <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3">
        <div className="text-[11px] text-cyan-300/75 font-semibold">Clics Planètes</div>
        <div className="font-extrabold text-xl text-cyan-300 mt-0.5">{totalClicks}</div>
      </div>
      <div className="rounded-2xl bg-slate-900/85 border border-emerald-500/25 p-3">
        <div className="text-[11px] text-emerald-300/80 font-semibold">Taux de clic (CTR)</div>
        <div className="font-extrabold text-xl text-emerald-300 mt-0.5">
          {pageViews > 0 ? `${Math.min(999, Math.round((totalClicks / pageViews) * 100))}%` : '—'}
        </div>
      </div>
      <div className="rounded-2xl bg-slate-900/85 border border-amber-500/25 p-3">
        <div className="text-[11px] text-amber-300/80 font-semibold">Énergie reçue</div>
        <div className="font-extrabold text-xl text-amber-300 mt-0.5">⚡ {energyCount}</div>
      </div>
      <div className="rounded-2xl bg-slate-900/85 border border-purple-500/25 p-3">
        <div className="text-[11px] text-purple-300/80 font-semibold">Tendance 7j</div>
        <div
          className={`font-extrabold text-lg mt-0.5 ${
            (detailedAnalytics?.trendPct ?? 0) >= 0 ? 'text-emerald-300' : 'text-rose-300'
          }`}
        >
          {detailedAnalytics?.trendPct !== null && detailedAnalytics?.trendPct !== undefined
            ? `${detailedAnalytics.trendPct >= 0 ? '+' : ''}${detailedAnalytics.trendPct}%`
            : '—'}
        </div>
      </div>
      <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3">
        <div className="text-[11px] text-cyan-300/80 font-semibold">Moyenne / jour</div>
        <div className="font-extrabold text-lg text-white mt-0.5">
          {detailedAnalytics ? `${detailedAnalytics.avgPerDay}` : '0'}
        </div>
      </div>
    </div>
  );
}
