import { detectSource } from '../source';
import { sessionStore, storageKeys } from '../storage';
import { supabase } from './client';

type EventKind = 'view' | 'planet' | 'link' | 'contact';

interface EventTarget {
  planetId?: string;
  linkId?: string;
}

const send = (slug: string, visit: string, kind: EventKind, { planetId, linkId }: EventTarget, source?: string) =>
  supabase
    ?.rpc('track_orb_event', { p_slug: slug, p_visit: visit, p_kind: kind, p_planet: planetId, p_link: linkId, p_source: source })
    .then(() => {});

/** Ouvre la visite de cet onglet : un numéro au hasard, oublié à sa fermeture. */
export function startVisit(slug: string) {
  const visit = crypto.randomUUID();
  sessionStore.set(storageKeys.visit(slug), visit);
  send(slug, visit, 'view', {}, detectSource(window.location.search, document.referrer, window.location.hostname));
}

/** Rattache une action à la visite en cours ; sans visite (aperçu), rien n'est compté. */
export function trackEvent(slug: string, kind: Exclude<EventKind, 'view'>, target: EventTarget = {}) {
  const visit = sessionStore.get(storageKeys.visit(slug));
  if (visit) send(slug, visit, kind, target);
}
