import { useEffect, useMemo, useState } from 'react';
import { downloadFile } from '../../lib/browser';
import { loadFollowersOfSlug } from '../../lib/data/follows';
import { loadMissionSubscribers } from '../../lib/data/mission';
import { loadPageStats, type PageStats, setWeeklyReport } from '../../lib/data/stats';
import { buildDemoStats } from '../../lib/demoStats';
import { buildStatsCsv } from '../../lib/reports';
import type { AuthState } from '../auth/useAuth';
import type { PageAccessState } from '../auth/usePageAccess';
import type { BookingState } from '../booking/useBooking';
import type { CrewState } from '../crew/useCrew';
import type { FollowsState } from '../follows/useFollows';
import type { PageDataState } from '../page/usePageData';
import type { PageModesState } from '../shell/usePageModes';
import type { PanelsState } from '../shell/usePanels';
import type { ShowToast } from '../shell/useToast';

interface AnalyticsParams {
  pageSlug: string;
  triggerToast: ShowToast;
  modes: PageModesState;
  panels: PanelsState;
  page: PageDataState;
  auth: AuthState;
  access: PageAccessState;
  booking: BookingState;
  follows: FollowsState;
  crew: CrewState;
}

export function useAnalytics({ pageSlug, triggerToast, modes, panels, page, auth, access, booking, follows, crew }: AnalyticsParams) {
  const { isFromAbout } = modes;
  const { drawerMode } = panels;
  const { planets, setPageViews, setEnergyCount, creator, pageViews, energyCount } = page;
  const { authUser } = auth;
  const { isPageOwner, isSuperAdmin, canViewStats } = access;
  const { setBookings, bookings } = booking;
  const { setFollowerCount, setFollowersList, followerCount } = follows;
  const { setMissionSubscribers } = crew;

  const [statsDays, setStatsDays] = useState(7);
  const [loadedState, setLoadedState] = useState<{ slug: string; data: PageStats | null; failed: boolean }>({
    slug: pageSlug,
    data: null,
    failed: false,
  });
  const isOpen = drawerMode === 'analytics' && canViewStats;
  // Les visiteurs qui testent les stats sur la démo d'accueil voient un aperçu réaliste au lieu d'une erreur 403
  const isDemoStatsMode = isFromAbout || (pageSlug === 'home' && !isSuperAdmin);
  const demoStats = useMemo(
    () => (isOpen && isDemoStatsMode ? buildDemoStats(pageSlug, planets, statsDays).stats : null),
    [isOpen, isDemoStatsMode, pageSlug, planets, statsDays]
  );
  const loadedStats = loadedState.slug === pageSlug ? loadedState.data : null;
  const statsFailed = !isDemoStatsMode && loadedState.slug === pageSlug && loadedState.failed;
  const stats = demoStats ?? loadedStats;

  useEffect(() => {
    if (!isOpen || isDemoStatsMode) return;
    let active = true;
    loadPageStats(pageSlug, statsDays).then((loaded) => {
      if (!active) return;
      setLoadedState({ slug: pageSlug, data: loaded, failed: !loaded });
    });
    return () => {
      active = false;
    };
  }, [isOpen, isDemoStatsMode, pageSlug, statsDays]);

  useEffect(() => {
    if (!isOpen) return;
    if (isDemoStatsMode) {
      const demo = buildDemoStats(pageSlug, planets, 7);
      setPageViews(demo.pageViews);
      setEnergyCount(demo.energyCount);
      setFollowerCount(demo.followerCount);
      setFollowersList(demo.followers);
      setMissionSubscribers(demo.subscribers);
      setBookings(demo.bookings);
      return;
    }
    let active = true;
    loadFollowersOfSlug(pageSlug).then((rows) => {
      if (active) {
        setFollowersList(rows);
        setFollowerCount(rows.length);
      }
    });
    if (authUser && (isPageOwner || isSuperAdmin)) {
      loadMissionSubscribers(pageSlug).then((subs) => {
        if (active) setMissionSubscribers(subs);
      });
    }
    return () => {
      active = false;
    };
  }, [isOpen, isDemoStatsMode, pageSlug, authUser, isPageOwner, isSuperAdmin]);

  const handleToggleWeeklyReport = async (on: boolean) => {
    if (isDemoStatsMode || !(await setWeeklyReport(pageSlug, on))) {
      triggerToast('Réglage non enregistré');
      return;
    }
    setLoadedState((prev) =>
      prev.slug === pageSlug && prev.data ? { ...prev, data: { ...prev.data, weeklyReport: on } } : prev
    );
  };

  const handleExportStatsCsv = () => {
    const now = new Date();
    const csv = buildStatsCsv({
      slug: pageSlug,
      handle: creator.handle,
      planets,
      pageViews,
      followerCount,
      energyCount,
      bookingCount: bookings.length,
      stats,
      now,
    });
    downloadFile(csv, `ORB-Rapport-${pageSlug}-${now.toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
    triggerToast('Rapport CSV Excel exporté ✓');
  };

  return { stats, statsFailed, statsDays, setStatsDays, handleToggleWeeklyReport, handleExportStatsCsv };
}

export type AnalyticsState = ReturnType<typeof useAnalytics>;
