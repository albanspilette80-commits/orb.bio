import type { OrbPlan } from './types';

/** Pages au PRO offert à vie ; la fonction SQL `orb_page_has_pro` porte la même liste. */
const LIFETIME_PRO_SLUGS = new Set(['home', '2ken', 'el', 'loupbellem', 'yume']);

export const isLifetimeProSlug = (slug: string) => LIFETIME_PRO_SLUGS.has(slug.toLowerCase());

/** Accès PRO d'une page à l'instant `now`. */
export const hasPro = (slug: string, plan: OrbPlan | undefined, trialEndsAt: string | null | undefined, now: number) =>
  isLifetimeProSlug(slug) || plan === 'pro' || (plan === 'trial' && (!trialEndsAt || now < Date.parse(trialEndsAt)));
