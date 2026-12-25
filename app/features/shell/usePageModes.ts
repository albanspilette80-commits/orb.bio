import { useEffect, useState } from 'react';

/** Page ouverte depuis la vitrine /about : lecture seule, avec des statistiques fictives. */
export const isAboutPreview = () =>
  new URLSearchParams(window.location.search).get('from') === 'about' || document.referrer.includes('/about');

export function usePageModes(pageSlug: string) {
  const [isFromAbout, setIsFromAbout] = useState(false);

  useEffect(() => {
    setIsFromAbout(isAboutPreview());
  }, [pageSlug]);

  const [isFanPreview, setIsFanPreview] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      setIsAdmin(params.get('admin') === '1');
      setIsFocusMode(params.get('focus') === '1');
    }
  }, []);

  return {
    isFromAbout,
    isFanPreview,
    setIsFanPreview,
    isAdmin,
    isFocusMode,
  };
}

export type PageModesState = ReturnType<typeof usePageModes>;
