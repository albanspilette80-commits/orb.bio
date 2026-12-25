import { NextResponse } from 'next/server';
import { getRequestSlug } from '../../../lib/server/session';
import { findSubscriptions, isStripeConfigured, stripeRequest } from '../../../lib/server/stripe';
import { SITE_URL } from '../../../lib/site';

/** Ouvre l'espace Stripe où le créateur change de carte, retrouve ses factures ou résilie. */
export async function POST(request: Request) {
  const slug = await getRequestSlug(request);
  if (!slug) return NextResponse.json({ error: 'Connecte-toi pour gérer ton abonnement.' }, { status: 401 });
  try {
    const [subscription] = isStripeConfigured() ? await findSubscriptions(slug) : [];
    if (!subscription) return NextResponse.json({ noSubscription: true });
    const { url } = await stripeRequest<{ url: string }>('POST', 'billing_portal/sessions', {
      customer: subscription.customer,
      return_url: `${SITE_URL}/${slug}`,
    });
    return NextResponse.json({ url });
  } catch (err) {
    console.error('Stripe portal', err);
    return NextResponse.json({ error: 'Espace abonnement indisponible, réessaie dans un instant.' }, { status: 502 });
  }
}
