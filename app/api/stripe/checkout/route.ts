import { NextResponse } from 'next/server';
import { loadOrbPage } from '../../../lib/data/pages';
import { isStripeConfigured, stripeRequest } from '../../../lib/server/stripe';
import { SITE_URL } from '../../../lib/site';

/** Stripe refuse une fin d'essai à moins de 48 h. */
const MIN_TRIAL_MS = 48 * 3_600_000;

export async function POST(request: Request) {
  try {
    const { slug, billing = 'monthly', email } = (await request.json().catch(() => ({}))) as {
      slug?: string;
      billing?: 'monthly' | 'yearly';
      email?: string;
    };

    const priceId =
      billing === 'yearly'
        ? process.env.STRIPE_PRICE_YEARLY
        : process.env.STRIPE_PRICE_MONTHLY;

    if (!isStripeConfigured() || !priceId) {
      return NextResponse.json(
        {
          configured: false,
          fallbackEmail: `mailto:binos.spilette@gmail.com?subject=${encodeURIComponent(
            `Abonnement ORB.bio PRO (${billing === 'yearly' ? '49€/an' : '6€/mois'}) — /${slug || 'page'}`
          )}`,
        },
        { status: 200 }
      );
    }

    const rawOrigin = request.headers.get('origin') || '';
    const origin = /^https:\/\/[a-z0-9.-]+$/i.test(rawOrigin) ? rawOrigin : SITE_URL;
    const safeSlug = slug && /^[a-z0-9-]{1,40}$/i.test(slug) ? slug.toLowerCase() : '';
    const params: Record<string, string> = {
      mode: 'subscription',
      'managed_payments[enabled]': 'false',
      'line_items[0][price]': priceId,
      'line_items[0][quantity]': '1',
      success_url: `${origin}/${safeSlug}?pro_success=1`,
      cancel_url: `${origin}/${safeSlug}`,
    };
    if (safeSlug) {
      params['metadata[orb_slug]'] = safeSlug;
      params['subscription_data[metadata][orb_slug]'] = safeSlug;
      // Payer pendant l'essai ne fait pas perdre les jours gratuits restants
      const page = await loadOrbPage(safeSlug);
      const trialEnd = page?.plan === 'trial' ? Date.parse(page.trial_ends_at ?? '') : NaN;
      if (trialEnd - Date.now() > MIN_TRIAL_MS) {
        params['subscription_data[trial_end]'] = String(Math.floor(trialEnd / 1000));
      }
    }
    if (email) params.customer_email = email;

    try {
      const { url } = await stripeRequest<{ url: string }>('POST', 'checkout/sessions', params);
      return NextResponse.json({ configured: true, url });
    } catch (err) {
      return NextResponse.json(
        { configured: true, error: err instanceof Error ? err.message : 'Erreur Stripe' },
        { status: 400 }
      );
    }
  } catch {
    return NextResponse.json({ error: 'Erreur serveur Stripe' }, { status: 500 });
  }
}
