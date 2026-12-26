import React, { useEffect, useRef, useState } from 'react';
import { openInNewTab } from '../../lib/browser';
import { trackEvent } from '../../lib/data/events';
import { ensureSafeUrl } from '../../lib/media';

export function useWarp(pageSlug: string) {
  const [isWarping, setIsWarping] = useState(true);
  const warpRef = useRef<number>(1.35);
  const introStartRef = useRef<number | null>(null);

  useEffect(() => {
    warpRef.current = 1;
    setIsWarping(true);
    introStartRef.current = performance.now();
    const timer = window.setTimeout(() => setIsWarping(false), 540);
    return () => window.clearTimeout(timer);
  }, [pageSlug]);

  const handleWarpToUrl = (e: React.MouseEvent<HTMLAnchorElement>, rawUrl: string, planetId: string, linkId: string) => {
    e.preventDefault();
    trackEvent(pageSlug, 'link', { planetId, linkId });
    const safeUrl = ensureSafeUrl(rawUrl);
    warpRef.current = 1;
    setIsWarping(true);

    window.setTimeout(() => {
      setIsWarping(false);
      openInNewTab(safeUrl);
    }, 320);
  };

  return {
    isWarping,
    setIsWarping,
    warpRef,
    introStartRef,
    handleWarpToUrl,
  };
}

export type WarpState = ReturnType<typeof useWarp>;
