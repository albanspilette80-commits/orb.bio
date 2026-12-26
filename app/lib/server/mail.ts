import crypto from 'node:crypto';
import { SITE_URL } from '../site';

export interface Mail {
  to: string;
  subject: string;
  html: string;
  reply_to?: string;
  headers?: Record<string, string>;
}

/** Limite de Resend pour un envoi groupé. */
const BATCH_SIZE = 100;

export const isMailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);

/** Envoie les messages par Resend. `idempotencyKey` évite un doublon si le même envoi est relancé. */
export async function sendMails(mails: Mail[], idempotencyKey: string): Promise<boolean> {
  for (let start = 0; start < mails.length; start += BATCH_SIZE) {
    const res = await fetch('https://api.resend.com/emails/batch', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        'User-Agent': 'orb',
        'Idempotency-Key': `${idempotencyKey}-${start}`,
      },
      body: JSON.stringify(mails.slice(start, start + BATCH_SIZE).map((mail) => ({ from: process.env.MAIL_FROM, ...mail }))),
    });
    if (!res.ok) {
      console.error('Resend', res.status, await res.text());
      return false;
    }
  }
  return true;
}

export const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

interface MailContent {
  title: string;
  /** Paragraphes en texte brut. */
  paragraphs: string[];
  button?: { label: string; url: string };
  unsubscribeUrl?: string;
}

export function buildMailHtml({ title, paragraphs, button, unsubscribeUrl }: MailContent): string {
  const body = paragraphs
    .map((text) => `<p style="margin:0 0 14px;line-height:1.55">${escapeHtml(text).replace(/\n/g, '<br>')}</p>`)
    .join('');
  const link = button
    ? `<p style="margin:22px 0"><a href="${escapeHtml(button.url)}" style="background:#22d3ee;color:#020617;padding:12px 20px;border-radius:12px;font-weight:700;text-decoration:none">${escapeHtml(button.label)}</a></p>`
    : '';
  const footer = unsubscribeUrl
    ? `<p style="margin:26px 0 0;font-size:12px;color:#64748b"><a href="${escapeHtml(unsubscribeUrl)}" style="color:#64748b">Ne plus recevoir ces e-mails</a></p>`
    : '';
  return `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#0f172a"><h1 style="font-size:20px;margin:0 0 16px">${escapeHtml(title)}</h1>${body}${link}${footer}</div>`;
}

/** `weekly` : bilan du créateur. `crew` : campagnes reçues par un fan. */
export type MailList = 'weekly' | 'crew';

const signature = (list: MailList, slug: string, email: string) =>
  crypto.createHmac('sha256', process.env.CRON_SECRET ?? '').update(`${list}|${slug}|${email}`).digest('hex');

export function unsubscribeUrl(list: MailList, slug: string, email: string): string {
  return `${SITE_URL}/api/unsubscribe?${new URLSearchParams({ list, slug, email, sig: signature(list, slug, email) })}`;
}

export function isValidUnsubscribe(list: MailList, slug: string, email: string, sig: string): boolean {
  const expected = signature(list, slug, email);
  return Boolean(process.env.CRON_SECRET) && sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

/** Pour les messageries qui affichent leur propre bouton de désinscription. */
export const unsubscribeHeaders = (url: string) => ({
  'List-Unsubscribe': `<${url}>`,
  'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
});
