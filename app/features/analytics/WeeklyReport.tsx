import { translateContent } from '../../lib/i18n';
import { useUi } from '../../lib/i18n/useUi';
import type { CrewState } from '../crew/useCrew';
import type { PageDataState } from '../page/usePageData';
import type { ProState } from '../pro/usePro';
import type { PageModesState } from '../shell/usePageModes';
import type { AnalyticsState } from './useAnalytics';

interface WeeklyReportProps {
  modes: PageModesState;
  page: PageDataState;
  pro: ProState;
  crew: CrewState;
  analytics: AnalyticsState;
}

export function WeeklyReport({ modes, page, pro, crew, analytics }: WeeklyReportProps) {
  const ui = useUi();
  const { isFromAbout } = modes;
  const { planets, pageViews, pagePlan } = page;
  const { isLifetimePro, openProUpgrade } = pro;
  const { missionSubscribers } = crew;
  const { detailedAnalytics, totalClicks } = analytics;
  const topP = [...planets].sort((a, b) => b.clicks - a.clicks)[0];
  const clicks7 = detailedAnalytics?.curr7Total ?? totalClicks;

  return (
    <div className="rounded-2xl bg-linear-to-r from-cyan-500/12 via-slate-900/95 to-indigo-500/12 border border-cyan-400/35 p-3 space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-300 font-bold">
          ✦ Bilan de la semaine
        </span>
        {detailedAnalytics && detailedAnalytics.trendPct !== null && (
          <span
            className={`text-[10px] font-mono font-bold ${
              detailedAnalytics.trendPct >= 0 ? 'text-emerald-300' : 'text-amber-300'
            }`}
          >
            {detailedAnalytics.trendPct >= 0
              ? `+${detailedAnalytics.trendPct}%`
              : `${detailedAnalytics.trendPct}%`}
          </span>
        )}
      </div>
      <p className="text-[11px] text-slate-200 leading-snug">
        <strong className="text-white">{pageViews}</strong> visite{pageViews > 1 ? 's' : ''} et{' '}
        <strong className="text-cyan-200">{clicks7}</strong> clic{clicks7 > 1 ? 's' : ''} sur 7 jours
        {topP && topP.clicks > 0 ? (
          <>
            {' '}
            · planète star : <strong className="text-white">{translateContent(topP.label, ui)}</strong>
          </>
        ) : null}
        {missionSubscribers.length > 0 ? (
          <>
            {' '}
            · <strong className="text-emerald-300">{missionSubscribers.length}</strong> fan
            {missionSubscribers.length > 1 ? 's' : ''} en Équipage
          </>
        ) : null}
        .
      </p>
      {!isLifetimePro && !isFromAbout && pagePlan !== 'pro' && pageViews >= 50 && (
        <button
          type="button"
          onClick={() =>
            openProUpgrade(
              'Passe en Annuel (-32 %, soit 4,08 €/mois) pour sécuriser ton univers toute l’année.'
            )
          }
          className="text-[10px] font-bold text-amber-300 hover:text-amber-200 hover:underline cursor-pointer"
        >
          ✦ Passe en annuel à 4,08 €/mois (-32 %) →
        </button>
      )}
    </div>
  );
}
