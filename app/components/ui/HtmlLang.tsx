'use client';

import { useEffect } from 'react';
import { useLang } from '../../lib/i18n/useUi';

/** Indique la langue du visiteur sur la balise <html>. */
export function HtmlLang() {
  const lang = useLang();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return null;
}
