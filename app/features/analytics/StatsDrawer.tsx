import { useUi } from '../../lib/i18n/useUi';
import { BookingRequests } from '../booking/BookingRequests';
import type { BookingState } from '../booking/useBooking';
import { CrewCampaign } from '../crew/CrewCampaign';
import type { CrewState } from '../crew/useCrew';
import { FollowersList } from '../follows/FollowersList';
import type { FollowsState } from '../follows/useFollows';
import type { PageDataState } from '../page/usePageData';
import type { ProState } from '../pro/usePro';
import type { PageModesState } from '../shell/usePageModes';
import type { PanelsState } from '../shell/usePanels';
import type { ShowToast } from '../shell/useToast';
import { ActivityChart } from './ActivityChart';
import { AdviceList } from './AdviceList';
import { Funnel } from './Funnel';
import { LockedStats } from './LockedStats';
import { PeakHours } from './PeakHours';
import { PlanetRanking } from './PlanetRanking';
import { Results } from './Results';
import { Sources } from './Sources';
import type { AnalyticsState } from './useAnalytics';

const PERIODS = [7, 30, 90];

interface StatsDrawerProps {
  pageSlug: string;
  triggerToast: ShowToast;
  modes: PageModesState;
  panels: PanelsState;
  page: PageDataState;
  pro: ProState;
  booking: BookingState;
  follows: FollowsState;
  crew: CrewState;
  analytics: AnalyticsState;
}

export function StatsDrawer({
  pageSlug,
  triggerToast,
  modes,
  panels,
  page,
  pro,
  booking,
  follows,
  crew,
  analytics,
}: StatsDrawerProps) {
  const ui = useUi();
  const { isFromAbout } = modes;
  const { setDrawerMode } = panels;
  const { pagePlan, pageViews, planets, energyCount } = page;
  const { hasProAccess, trialDaysLeft, openProUpgrade } = pro;
  const { missionSubscribers, handleExportMissionCsv } = crew;
  const { stats, statsFailed, statsDays, setStatsDays, handleToggleWeeklyReport, handleExportStatsCsv } = analytics;
  const hasPendingBooking = booking.bookings.some((bk) => bk.status === 'new');
  const bookingRequests = <BookingRequests triggerToast={triggerToast} booking={booking} />;
  const totalClicks = planets.reduce((sum, planet) => sum + planet.clicks, 0);

  return (
    <aside className="orb-editor-drawer fixed top-16 right-3 left-3 sm:left-auto sm:w-[440px] bottom-14 rounded-3xl bg-slate-950/95 backdrop-blur-md border border-cyan-400/35 p-4 z-40 flex flex-col justify-between overflow-hidden shadow-2xl">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-cyan-500/25">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="font-bold text-sm text-white truncate">{ui.statistics}</h2>
          {hasProAccess ? (
            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/45 text-[10px] font-bold text-amber-200 shrink-0">
              {pagePlan === 'trial' ? `PRO (${trialDaysLeft}j)` : 'PRO'}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => openProUpgrade('Débloque les stats complètes avec ORB PRO.')}
              className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/45 text-[10px] font-bold text-cyan-200 hover:bg-cyan-500/30 cursor-pointer shrink-0"
            >
              Passer PRO
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setDrawerMode('none')}
          className="px-2 py-1 rounded-lg bg-white/5 text-cyan-200 text-xs cursor-pointer shrink-0"
        >
          ✕
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-3 space-y-3 pr-0.5">
        <div role="group" aria-label="Période" className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-900/85">
          {PERIODS.map((days) => (
            <button
              key={days}
              type="button"
              aria-pressed={statsDays === days}
              onClick={() => {
                if (days > 7 && !hasProAccess) openProUpgrade('Remonte jusqu’à 90 jours en arrière avec ORB PRO.');
                else setStatsDays(days);
              }}
              className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                statsDays === days ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              {days} jours{days > 7 && !hasProAccess ? ' 🔒' : ''}
            </button>
          ))}
        </div>

        {hasPendingBooking && bookingRequests}

        {pagePlan === 'trial' && trialDaysLeft > 0 && trialDaysLeft <= 3 && !isFromAbout && (
          <button
            type="button"
            onClick={() =>
              openProUpgrade(
                `Plus que ${trialDaysLeft} jour${trialDaysLeft > 1 ? 's' : ''} d’essai PRO — garde tes planètes illimitées et tes stats dès 4,08 €/mois.`
              )
            }
            className="w-full text-left rounded-2xl bg-linear-to-r from-amber-500/20 via-slate-900/95 to-orange-500/20 border border-amber-400/55 px-3 py-2 text-[11px] text-amber-100 hover:brightness-110 transition cursor-pointer"
          >
            <span className="font-extrabold text-amber-200">
              ⏳ Plus que {trialDaysLeft} jour{trialDaysLeft > 1 ? 's' : ''} d’essai PRO
            </span>{' '}
            — garde tes outils dès <strong className="text-white">4,08 €/mois</strong> →
          </button>
        )}
        {statsFailed && (
          <p className="rounded-2xl bg-slate-900/85 border border-amber-400/40 p-3 text-xs text-amber-100">
            Tes statistiques n’ont pas pu être chargées. Réessaie dans un instant.
          </p>
        )}
        {stats && (
          <>
            <Results stats={stats} />
            {stats.planets && (
              <AdviceList stats={stats} modes={modes} panels={panels} page={page} triggerToast={triggerToast} />
            )}
            <Funnel stats={stats} />
            <Sources pageSlug={pageSlug} stats={stats} pro={pro} triggerToast={triggerToast} />
            {stats.daily && <ActivityChart daily={stats.daily} />}
            {stats.hours && <PeakHours hours={stats.hours} />}
            {stats.planets && <PlanetRanking page={page} byPlanet={stats.planets} />}
          </>
        )}
        {!hasProAccess && <LockedStats pro={pro} />}

        <div className="rounded-2xl bg-slate-900/80 border border-cyan-500/25 p-3 space-y-2 text-[11px] text-slate-300">
          <p>
            Depuis le début : <strong className="text-white">{pageViews}</strong> vues,{' '}
            <strong className="text-white">{totalClicks}</strong> ouvertures de planète,{' '}
            <strong className="text-white">{energyCount}</strong> ⚡
          </p>
          {stats && (
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              Recevoir mon bilan chaque lundi par e-mail
              <input
                type="checkbox"
                checked={stats.weeklyReport}
                onChange={(e) => handleToggleWeeklyReport(e.target.checked)}
                className="accent-cyan-400"
              />
            </label>
          )}
          {hasProAccess && (
            <button
              type="button"
              onClick={handleExportStatsCsv}
              className="w-full py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-400/40 text-cyan-200 text-xs font-bold cursor-pointer transition"
            >
              Exporter le rapport (.CSV)
            </button>
          )}
        </div>

        <FollowersList pageSlug={pageSlug} panels={panels} follows={follows} />

        <div className="rounded-2xl bg-slate-900/80 border border-cyan-500/25 p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-white">Équipage (Liste de lancement)</span>
            <span className="font-mono text-emerald-300">{missionSubscribers.length}</span>
          </div>
          {missionSubscribers.length === 0 ? (
            <p className="text-[11px] text-slate-400">
              Aucun inscrit via « Rejoindre la mission » pour le moment.
            </p>
          ) : (
            <>
            <CrewCampaign modes={modes} pro={pro} crew={crew} triggerToast={triggerToast} />
            <button
              type="button"
              onClick={handleExportMissionCsv}
              className="w-full py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-xs font-bold cursor-pointer transition"
            >
              Exporter l’équipage (.CSV)
            </button>
            </>
          )}
        </div>

        {!hasPendingBooking && bookingRequests}
      </div>
    </aside>
  );
}
