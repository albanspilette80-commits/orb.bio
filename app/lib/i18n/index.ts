import { de } from './de';
import { en } from './en';
import { es } from './es';
import { fr } from './fr';
import { it } from './it';
import { nl } from './nl';
import { pt } from './pt';

export type UiStrings = typeof fr;

const DICT = { fr, en, es, de, it, nl, pt } satisfies Record<string, UiStrings>;

export type SupportedLang = keyof typeof DICT;

/** Langue du navigateur ; anglais si elle n'est pas prise en charge. */
export function detectBrowserLang(): SupportedLang {
  const raw = (navigator.languages?.[0] || navigator.language || 'fr').toLowerCase();
  const code = raw.slice(0, 2) as SupportedLang;
  return code in DICT ? code : 'en';
}

export function getUiStrings(lang: SupportedLang): UiStrings {
  return DICT[lang];
}

const GENERATED_NAMES = ['shop', 'music', 'video', 'socials', 'links', 'gallery', 'openLink'] as const;

/** Traduit les noms que l'app donne elle-même (« Boutique », « Ouvrir … ») ; le reste vient du créateur. */
export function translateContent(text: string | undefined, ui: UiStrings): string {
  if (!text) return ''; // les pages enregistrées ne sont pas validées
  const name = GENERATED_NAMES.find((key) => fr[key] === text);
  if (name) return ui[name];
  for (const key of ['open', 'importedFrom'] as const) {
    if (text.startsWith(`${fr[key]} `)) return ui[key] + text.slice(fr[key].length);
  }
  return text;
}
