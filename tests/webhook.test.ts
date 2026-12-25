import crypto from 'node:crypto';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { POST } from '../app/api/stripe/webhook/route';

const SECRET = 'whsec_test';

function webhook(type: string, status?: string) {
  const body = JSON.stringify({ type, data: { object: { status, metadata: { orb_slug: 'demo' } } } });
  const t = Math.floor(Date.now() / 1000);
  const v1 = crypto.createHmac('sha256', SECRET).update(`${t}.${body}`).digest('hex');
  return POST(new Request('http://x', { method: 'POST', body, headers: { 'stripe-signature': `t=${t},v1=${v1}` } }));
}

beforeEach(() => {
  vi.stubEnv('STRIPE_WEBHOOK_SECRET', SECRET);
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service');
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('upgrades the page after a payment', async () => {
  const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', fetchMock);
  expect((await webhook('checkout.session.completed')).status).toBe(200);
  expect(fetchMock.mock.calls[0][0]).toContain('slug=eq.demo');
  expect(JSON.parse(String(fetchMock.mock.calls[0][1].body)).plan).toBe('pro');
});

it('asks Stripe to retry when the plan could not be updated', async () => {
  vi.stubGlobal('fetch', async () => new Response(null, { status: 503 }));
  expect((await webhook('checkout.session.completed')).status).toBe(500);
});

it('keeps PRO while Stripe retries a refused payment, until the subscription ends', async () => {
  const plans: string[] = [];
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    plans.push(JSON.parse(String(init.body)).plan);
    return new Response(null, { status: 204 });
  });
  await webhook('invoice.payment_failed');
  await webhook('customer.subscription.updated', 'past_due');
  expect(plans).toEqual([]);
  await webhook('customer.subscription.updated', 'active');
  await webhook('customer.subscription.deleted', 'canceled');
  expect(plans).toEqual(['pro', 'free']);
});
