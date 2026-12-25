import { pageAddress } from './site';
import type { CreatorProfile, Planet } from './types';

const escapeVCard = (value: string) =>
  value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');

export function buildVCard(creator: CreatorProfile, slug: string) {
  const { vcard } = creator;
  const fileName = `${creator.handle.replace(/^@/, '').toLowerCase().replace(/[^a-z0-9-_]/g, '') || 'orb'}.vcf`;
  const fullName = (vcard?.fullName || creator.handle).trim();
  const email = (vcard?.email || creator.epk?.bookingEmail || '').trim();
  const phone = (vcard?.phone || '').trim();
  const org = (vcard?.organization || 'ORB').trim();
  const city = (vcard?.city || '').trim();
  const note = (vcard?.note || creator.bio || '').replace(/\r?\n/g, ' ').trim();

  const content = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${escapeVCard(fullName)}`,
    `N:;${escapeVCard(fullName)};;;`,
    org && `ORG:${escapeVCard(org)}`,
    phone && `TEL;TYPE=CELL,VOICE:${phone}`,
    email && `EMAIL;TYPE=INTERNET:${email}`,
    city && `ADR;TYPE=WORK:;;;${escapeVCard(city)};;;`,
    `URL:https://${pageAddress(slug)}?s=contact`,
    note && `NOTE:${escapeVCard(note)}`,
    'END:VCARD',
  ]
    .filter(Boolean)
    .join('\r\n');
  return { fileName, fullName, content };
}

/** Rappel de 30 minutes à la date de sortie de la planète, ou `null` si la date est absente ou invalide. */
export function buildReminderIcs(planet: Planet, creator: CreatorProfile, slug: string): string | null {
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
    `DESCRIPTION:${planet.subtitle} (${pageAddress(slug)})`,
    `URL:https://${pageAddress(slug)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

/** Lien pour répondre à une demande (« Nom · contact »), ou `null` si le contact n'est pas reconnu. */
export function buildReplyUrl(sender: string, type: string): string | null {
  const contact = sender.split(' · ').at(-1)!.trim();
  if (/^\S+@\S+\.\S+$/.test(contact)) return `mailto:${contact}?subject=${encodeURIComponent(`Re : ${type}`)}`;
  if (/^@[\w.]+$/.test(contact)) return `https://ig.me/m/${contact.slice(1)}`;
  const phone = contact.replace(/[\s.()-]/g, '');
  return /^\+?\d{8,15}$/.test(phone) ? `tel:${phone}` : null;
}
