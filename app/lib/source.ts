/** Réseaux proposés pour les liens suivis, dans l'ordre d'affichage. */
export const TRACKED_SOURCES = ['instagram', 'tiktok', 'youtube', 'facebook', 'spotify', 'newsletter'] as const;

const SOURCE_LABELS: Record<string, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  facebook: 'Facebook',
  spotify: 'Spotify',
  newsletter: 'Newsletter',
  x: 'X',
  google: 'Google',
  qr: 'QR code',
  contact: 'Fiche contact',
  direct: 'Accès direct',
};

export const sourceLabel = (source: string) => SOURCE_LABELS[source] ?? source;

const REFERRERS: Array<[RegExp, string]> = [
  [/(^|\.)instagram\.com$/, 'instagram'],
  [/(^|\.)tiktok\.com$/, 'tiktok'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'],
  [/(^|\.)(facebook\.com|fb\.me)$/, 'facebook'],
  [/(^|\.)spotify\.com$/, 'spotify'],
  [/(^|\.)(twitter\.com|x\.com|t\.co)$/, 'x'],
  [/(^|\.)google\.[a-z.]+$/, 'google'],
];

/** D'où vient une visite : le lien suivi (`?s=`), sinon le site précédent. */
export function detectSource(search: string, referrer: string, host: string): string {
  const tracked = new URLSearchParams(search).get('s')?.toLowerCase();
  if (tracked && /^[a-z0-9-]{1,32}$/.test(tracked)) return tracked;
  if (!referrer) return 'direct';
  const from = new URL(referrer).hostname.replace(/^www\./, '');
  if (from === host) return 'direct';
  return REFERRERS.find(([pattern]) => pattern.test(from))?.[1] ?? from.slice(0, 32);
}
