import { useEffect, useMemo, useState } from 'react';
import { type SupportedLang, detectBrowserLang, getUiStrings } from '../../lib/i18n';

export function useUiLang(pageSlug: string) {
  const [uiLang, setUiLang] = useState<SupportedLang>('fr');
  const ui = useMemo(() => getUiStrings(uiLang), [uiLang]);

  useEffect(() => {
    setUiLang(detectBrowserLang());
  }, [pageSlug]);

  return {
    uiLang,
    ui,
  };
}

export type UiLangState = ReturnType<typeof useUiLang>;
