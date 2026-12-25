import { SPACE_THEMES } from '../../lib/themes';
import type { CreatorProfile } from '../../lib/types';

/** Couleurs et tempo tirés des réglages du créateur. */
export function getPageLook(creator: CreatorProfile) {
  const spaceStyle = SPACE_THEMES[creator.spaceTheme || 'cyber'];
  return {
    spaceStyle,
    accentColor: creator.accentColor || spaceStyle.starAccent,
    bpmSeconds: (60 / Math.max(50, Math.min(180, creator.bpm || 90))).toFixed(3),
  };
}

export type PageLook = ReturnType<typeof getPageLook>;
