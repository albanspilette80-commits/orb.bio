import { NextResponse } from 'next/server';
import { getRequestSlug } from '../../../lib/server/session';
import { findSubscriptions, isStripeConfigured, stripeRequest } from '../../../lib/server/stripe';

/** Arrête aussitôt l'abonnement d'un compte sur le point d'être supprimé. */
export async function POST(request: Request) {
  const slug = await getRequestSlug(request);
  if (!slug) return NextResponse.json({ error: 'Connecte-toi pour supprimer ton compte.' }, { status: 401 });
  try {
    const subscriptions = isStripeConfigured() ? await findSubscriptions(slug) : [];
    await Promise.all(subscriptions.map(({ id }) => stripeRequest('DELETE', `subscriptions/${id}`)));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Stripe cancel', err);
    return NextResponse.json(
      { error: 'Ton abonnement n’a pas pu être arrêté : ton compte est conservé. Réessaie dans un instant.' },
      { status: 502 }
    );
  }
}
