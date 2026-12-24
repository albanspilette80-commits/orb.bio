import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { slug, billing = 'monthly', email } = (await request.json()) as {
      slug?: string;
      billing?: 'monthly' | 'yearly';
      email?: string;
    };

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    const priceId =
      billing === 'yearly'
        ? process.env.STRIPE_PRICE_YEARLY
        : process.env.STRIPE_PRICE_MONTHLY;

    if (!stripeKey || !priceId) {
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
    const origin = /^https:\/\/[a-z0-9.-]+$/i.test(rawOrigin)
      ? rawOrigin
      : 'https://orbit-bio-snowy.vercel.app';
    const safeSlug = slug && /^[a-z0-9-]{1,40}$/i.test(slug) ? slug.toLowerCase() : '';
    const params = new URLSearchParams();
    params.append('mode', 'subscription');
    params.append('managed_payments[enabled]', 'false');
    params.append('line_items[0][price]', priceId);
    params.append('line_items[0][quantity]', '1');
    params.append('success_url', `${origin}/${safeSlug}?pro_success=1`);
    params.append('cancel_url', `${origin}/${safeSlug}`);
    if (safeSlug) {
      params.append('metadata[orb_slug]', safeSlug);
      params.append('subscription_data[metadata][orb_slug]', safeSlug);
    }
    if (email) params.append('customer_email', email);

    const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const data = (await res.json()) as { url?: string; error?: { message?: string } };
    if (!res.ok || !data.url) {
      return NextResponse.json(
        { configured: true, error: data.error?.message || 'Erreur Stripe' },
        { status: 400 }
      );
    }

    return NextResponse.json({ configured: true, url: data.url });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur Stripe' }, { status: 500 });
  }
}
