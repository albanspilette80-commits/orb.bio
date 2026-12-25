import { beforeEach, expect, it, vi } from 'vitest';
import { GET as sendWeekly } from '../app/api/cron/weekly/route';
import { POST as sendCampaign } from '../app/api/campaign/route';
import { POST as unsubscribe } from '../app/api/unsubscribe/route';
import { STATS } from './stats.fixture';

// Node 20 n'a pas de WebSocket, exigé par le client Supabase à son chargement
vi.hoisted(() => vi.stubGlobal('WebSocket', class {}));

interface Mail {
  to: string;
  html: string;
  headers: Record<string, string>;
}

let mails: Mail[];
let deleted: string[];
let plan: string;
let campaignsToday: number;

beforeEach(() => {
  mails = [];
  deleted = [];
  plan = 'pro';
  campaignsToday = 0;
  for (const name of ['RESEND_API_KEY', 'MAIL_FROM', 'CRON_SECRET', 'SUPABASE_SERVICE_ROLE_KEY']) vi.stubEnv(name, 'test');
  // Réponses de Supabase et de Resend, selon l'adresse demandée
  vi.stubGlobal('fetch', async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? 'GET';
    if (url.includes('api.resend.com')) {
      mails.push(...JSON.parse(String(init!.body)));
      return Response.json({ data: [] });
    }
    if (url.includes('/auth/v1/user')) return Response.json({ id: 'owner', email: 'zoe@example.test' });
    if (url.includes('rpc/orb_weekly_reports')) {
      return Response.json([
        {
          slug: 'zoe', email: 'zoe@example.test', handle: '@zoe', plan, trial_ends_at: null,
          stats: STATS.current, previous: STATS.previous, top_planet: null, top_source: null, pending_bookings: 0,
        },
      ]);
    }
    if (url.includes('orb_mission_subscribers')) {
      if (method === 'DELETE') deleted.push(new URL(url).searchParams.get('email')!);
      return Response.json([{ email: 'a@example.test' }, { email: 'b@example.test' }]);
    }
    if (url.includes('orb_campaigns')) {
      if (method === 'HEAD') return new Response(null, { headers: { 'content-range': `*/${campaignsToday}` } });
      return Response.json({ id: 1 });
    }
    return Response.json([{ slug: 'zoe', owner_id: 'owner', creator: { handle: '@zoe' }, planets: [], plan }]);
  });
});

const campaign = () =>
  sendCampaign(
    new Request('https://orb.test/api/campaign', {
      method: 'POST',
      headers: { authorization: 'Bearer token' },
      body: JSON.stringify({ subject: 'Nouveau single', body: 'Il sort <vendredi>' }),
    })
  );

it('sends a campaign to the whole crew, each with a working unsubscribe link', async () => {
  expect(await (await campaign()).json()).toEqual({ sent: 2 });
  expect(mails.map((mail) => mail.to)).toEqual(['a@example.test', 'b@example.test']);
  expect(mails[0].html).toContain('Il sort &lt;vendredi&gt;');
  const link = mails[0].headers['List-Unsubscribe'].slice(1, -1);
  expect((await unsubscribe(new Request(link, { method: 'POST' }))).status).toBe(200);
  expect(deleted).toEqual(['eq.a@example.test']);
});

it('refuses a campaign without PRO or on the same day as another', async () => {
  campaignsToday = 1;
  expect((await campaign()).status).toBe(429);
  plan = 'free';
  expect((await campaign()).status).toBe(403);
  expect(mails).toEqual([]);
});

it('sends the Monday report only when Vercel asks for it', async () => {
  const run = (secret: string) =>
    sendWeekly(new Request('https://orb.test/api/cron/weekly', { headers: { authorization: `Bearer ${secret}` } }));
  expect((await run('wrong')).status).toBe(401);
  expect(mails).toEqual([]);
  expect(await (await run('test')).json()).toEqual({ sent: 1 });
  expect(mails[0].html).toContain('40 visites');
});
