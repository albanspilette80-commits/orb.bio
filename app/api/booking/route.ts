import { NextResponse } from 'next/server';
import { supabase } from '../../lib/data/client';
import { loadOrbPage } from '../../lib/data/pages';
import { getAdminClient } from '../../lib/server/admin';
import { buildMailHtml, isMailConfigured, sendMails } from '../../lib/server/mail';
import { SITE_URL } from '../../lib/site';

/** Au-delà, les demandes sont gardées mais n'encombrent plus la boîte du créateur. */
const MAX_MAILS_PER_HOUR = 20;

const text = (value: unknown, max: number) => String(value ?? '').trim().slice(0, max);

/** Enregistre une demande de booking et prévient le créateur par e-mail. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const slug = text(body.slug, 40).toLowerCase();
  const name = text(body.name, 32);
  const contact = text(body.contact, 64);
  const message = text(body.message, 240);
  const eventDate = text(body.eventDate, 10);
  const booking = {
    slug,
    planet_label: text(body.planetLabel, 64),
    sender: `${name} · ${contact}`,
    type: text(body.type, 40),
    message,
    event_date: /^\d{4}-\d{2}-\d{2}$/.test(eventDate) ? eventDate : null,
    city: text(body.city, 60) || null,
    budget: text(body.budget, 40) || null,
  };
  if (!supabase || !slug || !name || !contact || !message) {
    return NextResponse.json({ error: 'Demande incomplète' }, { status: 400 });
  }
  const { error } = await supabase.from('orb_bookings').insert(booking);
  if (error) {
    console.error('Booking', error.message);
    return NextResponse.json({ error: 'Demande non enregistrée' }, { status: 502 });
  }
  return NextResponse.json({ ok: true, notified: await notifyCreator(booking, contact) });
}

async function notifyCreator(
  booking: { slug: string; sender: string; type: string; message: string; event_date: string | null; city: string | null; budget: string | null },
  contact: string
): Promise<boolean> {
  const admin = getAdminClient();
  if (!admin || !isMailConfigured()) return false;
  try {
    const page = await loadOrbPage(booking.slug);
    if (!page?.owner_id) return false;
    const { count } = await admin
      .from('orb_bookings')
      .select('id', { count: 'exact', head: true })
      .eq('slug', booking.slug)
      .gte('created_at', new Date(Date.now() - 3_600_000).toISOString());
    if ((count ?? 0) > MAX_MAILS_PER_HOUR) return false;

    const { creator } = page;
    const chosen = (creator.bookingChannel ?? 'email') === 'email' ? creator.bookingTarget : undefined;
    const { data } = await admin.auth.admin.getUserById(page.owner_id);
    const to = chosen || creator.epk?.bookingEmail || data.user?.email;
    if (!to) return false;

    const details = [
      booking.event_date && `Date : ${booking.event_date.split('-').reverse().join('/')}`,
      booking.city && `Lieu : ${booking.city}`,
      booking.budget && `Budget : ${booking.budget}`,
    ].filter(Boolean);
    return await sendMails(
      [
        {
          to,
          subject: `[ORB] ${booking.type} — ${booking.sender}`,
          html: buildMailHtml({
            title: `Nouvelle demande : ${booking.type}`,
            paragraphs: [`De : ${booking.sender}`, ...(details.length > 0 ? [details.join('\n')] : []), booking.message],
            button: { label: 'Voir mes demandes', url: `${SITE_URL}/${booking.slug}?stats=1` },
          }),
          ...(/^\S+@\S+\.\S+$/.test(contact) && { reply_to: contact }),
        },
      ],
      `booking-${crypto.randomUUID()}`
    );
  } catch (err) {
    console.error('Booking mail', err);
    return false;
  }
}
