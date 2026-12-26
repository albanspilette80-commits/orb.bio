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
  const { isPageOwner, canViewStats } = access;
  const { setBookings, bookings } = booking;
  const { setFollowerCount, setFollowersList, followerCount } = follows;
  const { setMissionSubscribers } = crew;

  const [statsDays, setStatsDays] = useState(7);
  const [loadedStats, setStats] = useState<PageStats | null>(null);
  const [statsFailed, setStatsFailed] = useState(false);
  const isOpen = drawerMode === 'analytics' && canViewStats;
  const demoStats = useMemo(
    () => (isOpen && isFromAbout ? buildDemoStats(pageSlug, planets, statsDays).stats : null),
    [isOpen, isFromAbout, pageSlug, planets, statsDays]
  );
  const stats = demoStats ?? loadedStats;

  useEffect(() => {
    if (!isOpen || isFromAbout) return;
    let active = true;
    loadPageStats(pageSlug, statsDays).then((loaded) => {
      if (!active) return;
      setStats(loaded);
      setStatsFailed(!loaded);
    });
    return () => {
      active = false;
    };
  }, [isOpen, isFromAbout, pageSlug, statsDays]);

  useEffect(() => {
    if (!isOpen) return;
    if (isFromAbout) {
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
    if (authUser && isPageOwner) loadMissionSubscribers(pageSlug).then(setMissionSubscribers);
    return () => {
      active = false;
    };
  }, [isOpen, isFromAbout, pageSlug, authUser, isPageOwner]);

  const handleToggleWeeklyReport = async (on: boolean) => {
    if (isFromAbout || !(await setWeeklyReport(pageSlug, on))) {
      triggerToast('Réglage non enregistré');
      return;
    }
    setStats((prev) => prev && { ...prev, weeklyReport: on });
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
