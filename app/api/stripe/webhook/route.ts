import crypto from 'crypto';
import { NextResponse } from 'next/server';

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://rpcnswtlatlrequxnmih.supabase.co';

function verifyStripeSignature(payload: string, sigHeader: string | null, secret: string): boolean {
  if (!sigHeader) return false;
  const parts = sigHeader.split(',').reduce<Record<string, string>>((acc, part) => {
    const [k, v] = part.split('=');
    if (k && v) acc[k.trim()] = v.trim();
    return acc;
  }, {});
  const timestamp = parts.t;
  const signature = parts.v1;
  if (!timestamp || !signature) return false;

  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum) || Math.abs(Math.floor(Date.now() / 1000) - tsNum) > 300) {
    return false;
  }

  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${payload}`, 'utf8')
    .digest('hex');

  try {
    return crypto.timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expected, 'hex'));
  } catch {
    return false;
  }
}

async function updateOrbPlanInSupabase(slug: string, plan: 'pro' | 'free') {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey || !slug) return false;
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/orb_pages?slug=eq.${encodeURIComponent(slug.toLowerCase())}`,
    {
      method: 'PATCH',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        plan,
        ...(plan === 'pro'
          ? { trial_offer_shown: true, trial_expired_shown: true }
          : {}),
        updated_at: new Date().toISOString(),
      }),
    }
  );
  return res.ok;
}

/**
 * Formule de la page après un événement, ou `null` s'il ne la change pas.
 * Un prélèvement refusé garde le PRO : Stripe réessaie, puis annule l'abonnement ou le passe en `unpaid`.
 */
function planAfter(type: string, subscriptionStatus?: string): 'pro' | 'free' | null {
  if (type === 'checkout.session.completed') return 'pro';
  if (type === 'customer.subscription.deleted') return 'free';
  if (type === 'customer.subscription.updated') {
    if (subscriptionStatus === 'active') return 'pro';
    if (subscriptionStatus === 'unpaid') return 'free';
  }
  return null;
}

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
  }
  const rawBody = await request.text();
  const sigHeader = request.headers.get('stripe-signature');

  if (!verifyStripeSignature(rawBody, sigHeader, webhookSecret)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  try {
    const event = JSON.parse(rawBody) as {
      type: string;
      data?: { object?: { status?: string; metadata?: { orb_slug?: string } } };
    };

    const obj = event.data?.object;
    const slug = obj?.metadata?.orb_slug || '';
    const plan = planAfter(event.type, obj?.status);
    const updated = plan && slug ? await updateOrbPlanInSupabase(slug, plan) : true;

    if (!updated) {
      // Une réponse en erreur demande à Stripe de renvoyer l'événement plus tard
      return NextResponse.json({ error: 'Plan update failed' }, { status: 500 });
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: 'Webhook processing error' }, { status: 400 });
  }
}
