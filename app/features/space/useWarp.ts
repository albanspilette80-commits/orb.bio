import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { openInNewTab } from '../../lib/browser';
import { trackEvent } from '../../lib/data/events';
import { ensureSafeUrl } from '../../lib/media';
import { SITE_HOST } from '../../lib/site';

function getInternalPath(safeUrl: string): string | null {
  if (safeUrl.startsWith('/') && !safeUrl.startsWith('//')) return safeUrl;
  try {
    const parsed = new URL(safeUrl);
    const host = parsed.hostname.toLowerCase();
    const isSameOrigin = typeof window !== 'undefined' && parsed.origin === window.location.origin;
    const isOrbHost = host === SITE_HOST.toLowerCase() || host === 'orb-bio.vercel.app' || host === 'orb.bio';
    if (isSameOrigin || (isOrbHost && /^\/(about|legal|me)(\/|$|\?)/i.test(parsed.pathname))) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function useWarp(pageSlug: string) {
  const router = useRouter();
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
    const internalPath = getInternalPath(safeUrl);
    warpRef.current = 1;
    setIsWarping(true);

    window.setTimeout(() => {
      setIsWarping(false);
      if (internalPath) {
        router.push(internalPath);
      } else {
        openInNewTab(safeUrl);
      }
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
