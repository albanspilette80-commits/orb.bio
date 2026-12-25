import { useSyncExternalStore } from 'react';
import { type SupportedLang, detectBrowserLang, getUiStrings } from './index';

const noSubscription = () => () => {};

/** Langue du visiteur : français pendant le rendu serveur, puis celle du navigateur. */
export function useLang(): SupportedLang {
  return useSyncExternalStore(noSubscription, detectBrowserLang, () => 'fr');
}

/** Textes de l'interface dans la langue du visiteur. */
export function useUi() {
  return getUiStrings(useLang());
}
