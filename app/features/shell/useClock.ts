import { useEffect, useMemo, useState } from 'react';
import type { PageDataState } from '../page/usePageData';

interface ClockParams {
  pageSlug: string;
  page: PageDataState;
}

export function useClock({ pageSlug, page }: ClockParams) {
  const { planets } = page;

  const [nowMs, setNowMs] = useState<number>(0);

  useEffect(() => {
    setNowMs(Date.now());
  }, [pageSlug]);

  // Ne lancer le minuteur 1s que si au moins un compte à rebours est encore dans le futur (0 re-rendu inutile sinon)
  const latestFutureReleaseMs = useMemo(() => {
    let maxTs = 0;
    for (const p of planets) {
      if (!p.active || !p.releaseDate) continue;
      const ts = Date.parse(p.releaseDate);
      if (!Number.isNaN(ts) && ts > maxTs) maxTs = ts;
    }
    return maxTs;
  }, [planets]);

  const hasActiveFutureCountdown = latestFutureReleaseMs > 0 && (nowMs === 0 || nowMs < latestFutureReleaseMs);

  useEffect(() => {
    if (!hasActiveFutureCountdown) return;
    const tick = () => {
      if (document.hidden) return;
      const now = Date.now();
      setNowMs(now);
    };
    setNowMs(Date.now());
    const id = window.setInterval(tick, 1000);
    const onVisibility = () => {
      if (!document.hidden) setNowMs(Date.now());
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [hasActiveFutureCountdown]);

  return {
    nowMs,
  };
}

export type ClockState = ReturnType<typeof useClock>;
