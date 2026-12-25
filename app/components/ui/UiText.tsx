'use client';

import type { UiStrings } from '../../lib/i18n';
import { useUi } from '../../lib/i18n/useUi';

type TextKey = { [K in keyof UiStrings]: UiStrings[K] extends string ? K : never }[keyof UiStrings];

/** Texte traduit dans une page rendue par le serveur. */
export function UiText({ id }: { id: TextKey }) {
  return useUi()[id];
}
