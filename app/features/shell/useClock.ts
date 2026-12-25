import { useEffect, useState } from 'react';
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

  const hasCountdownPlanet = planets.some((p) => p.active && Boolean(p.releaseDate));

  useEffect(() => {
    if (!hasCountdownPlanet) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [hasCountdownPlanet]);

  return {
    nowMs,
  };
}

export type ClockState = ReturnType<typeof useClock>;
