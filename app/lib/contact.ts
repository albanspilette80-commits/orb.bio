import { ensureSafeUrl } from './media';
import type { CreatorProfile, Planet } from './types';

const escapeVCard = (value: string) =>
  value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');

export function buildVCard(creator: CreatorProfile, slug: string) {
  const { vcard } = creator;
  const fileName = `${creator.handle.replace(/^@/, '').toLowerCase().replace(/[^a-z0-9-_]/g, '') || 'orb'}.vcf`;
  const fullName = (vcard?.fullName || creator.handle).trim();
  const email = (vcard?.email || creator.epk?.bookingEmail || 'contact@orb.bio').trim();
  const phone = (vcard?.phone || '').trim();
  const org = (vcard?.organization || 'ORB').trim();
  const city = (vcard?.city || '').trim();
  const note = (vcard?.note || creator.bio || '').replace(/\r?\n/g, ' ').trim();
  const url = (creator.profileUrl || `orb.bio/${slug}`).trim();

  const content = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${escapeVCard(fullName)}`,
    `N:;${escapeVCard(fullName)};;;`,
    org && `ORG:${escapeVCard(org)}`,
    phone && `TEL;TYPE=CELL,VOICE:${phone}`,
    email && `EMAIL;TYPE=INTERNET:${email}`,
    city && `ADR;TYPE=WORK:;;;${escapeVCard(city)};;;`,
    `URL:${/^https?:\/\//i.test(url) ? url : `https://${url}`}`,
    note && `NOTE:${escapeVCard(note)}`,
    'END:VCARD',
  ]
    .filter(Boolean)
    .join('\r\n');
  return { fileName, fullName, content };
}

/** Rappel de 30 minutes à la date de sortie de la planète, ou `null` si la date est absente ou invalide. */
export function buildReminderIcs(planet: Planet, creator: CreatorProfile): string | null {
  const start = new Date(planet.releaseDate || '');
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start.getTime() + 30 * 60_000);
  const format = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    `DTSTART:${format(start)}`,
    `DTEND:${format(end)}`,
    `SUMMARY:Drop ${planet.label} — ${creator.handle}`,
    `DESCRIPTION:${planet.subtitle} (${creator.profileUrl})`,
    `URL:${ensureSafeUrl(creator.profileUrl)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
