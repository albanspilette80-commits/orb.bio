import React, { useEffect, useRef, useState } from 'react';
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

  const handleWarpToUrl = (e: React.MouseEvent<HTMLAnchorElement>, rawUrl: string) => {
    e.preventDefault();
    const safeUrl = ensureSafeUrl(rawUrl);
    warpRef.current = 1;
    setIsWarping(true);

    window.setTimeout(() => {
      setIsWarping(false);
      const opened = window.open(safeUrl, '_blank', 'noopener,noreferrer');
      // Fallback infaillible si Safari iOS / navigateur in-app bloque window.open après délai
      if (!opened) {
        window.location.assign(safeUrl);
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
