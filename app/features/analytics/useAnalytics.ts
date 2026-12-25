import { useEffect, useMemo, useState } from 'react';
import { downloadFile } from '../../lib/browser';
import { type DetailedClickAnalytics, loadDetailedClickAnalytics } from '../../lib/data/clicks';
import { loadFollowersOfSlug } from '../../lib/data/follows';
import { loadMissionSubscribers } from '../../lib/data/mission';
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
  const { planets, setPageViews, setEnergyCount, setPlanets, creator, pageViews, energyCount } = page;
  const { authUser } = auth;
  const { isPageOwner, canViewStats } = access;
  const { setBookings, bookings } = booking;
  const { setFollowerCount, setFollowersList, followerCount } = follows;
  const { setMissionSubscribers } = crew;

  const [detailedAnalytics, setDetailedAnalytics] = useState<DetailedClickAnalytics | null>(null);
  const clickHistory7d = useMemo(() => detailedAnalytics?.days7 || [], [detailedAnalytics]);

  useEffect(() => {
    if (drawerMode !== 'analytics') return;
    loadDetailedClickAnalytics(pageSlug).then((res) => setDetailedAnalytics(res));
    if (authUser && isPageOwner) {
      loadMissionSubscribers(pageSlug).then((subs) => setMissionSubscribers(subs));
    }
  }, [drawerMode, pageSlug, authUser, isPageOwner, setMissionSubscribers]);

  useEffect(() => {
    if (drawerMode !== 'analytics' || !canViewStats) return;
    if (isFromAbout) {
      const demo = buildDemoStats(pageSlug, planets.length);
      setPageViews(demo.pageViews);
      setEnergyCount(demo.energyCount);
      setFollowerCount(demo.followerCount);
      setFollowersList(demo.followers);
      setMissionSubscribers(demo.subscribers);
      setBookings(demo.bookings);
      setPlanets((prev) => prev.map((p, idx) => ({ ...p, clicks: demo.planetClicks[idx] })));
      setDetailedAnalytics(demo.analytics);
      return;
    }
    let active = true;
    loadFollowersOfSlug(pageSlug).then((rows) => {
      if (active) {
        setFollowersList(rows);
        setFollowerCount(rows.length);
      }
    });
    return () => {
      active = false;
    };
  }, [drawerMode, canViewStats, isFromAbout, pageSlug]);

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
      days: clickHistory7d,
      now,
    });
    downloadFile(csv, `ORB-Rapport-${pageSlug}-${now.toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
    triggerToast('Rapport CSV Excel exporté ✓');
  };
  const totalClicks = useMemo(() => planets.reduce((sum, p) => sum + p.clicks, 0), [planets]);
  const sortedAnalyticsPlanets = useMemo(
    () => [...planets].sort((a, b) => b.clicks - a.clicks),
    [planets]
  );
  const clicksLast7dTotal = useMemo(
    () => clickHistory7d.reduce((s, d) => s + d.count, 0),
    [clickHistory7d]
  );

  return {
    detailedAnalytics,
    clickHistory7d,
    handleExportStatsCsv,
    totalClicks,
    sortedAnalyticsPlanets,
    clicksLast7dTotal,
  };
}

export type AnalyticsState = ReturnType<typeof useAnalytics>;
