/**
 * Lance un faux Supabase, puis construit et démarre l'app contre lui.
 * Les tests ne touchent ainsi jamais la base de production.
 */
import { spawn } from 'node:child_process';
import http from 'node:http';
import { APP_PORT, PAGES, PLANET_CLICKS, STATS, SUPABASE_PORT, TABLES, USERS } from './fixtures.mjs';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Methods': '*',
  'Access-Control-Expose-Headers': '*',
};

const RPC = {
  record_page_view: () => 340,
  increment_planet_click: () => 41,
  send_page_energy: () => ({ ok: true, already_voted: false, energy_count: 13 }),
  track_creator_login: () => ({ found: false }),
  activate_pro_trial: () => ({ ok: true, plan: 'trial', trial_ends_at: '2026-07-15T12:00:00.000Z' }),
  track_orb_event: () => null,
  orb_stats: () => STATS,
  set_orb_booking_status: () => null,
  join_creator_mission: () => ({ ok: true }),
  dismiss_pro_banner: () => null,
};

function selectRows(table, params) {
  const rows =
    table === 'orb_pages'
      ? PAGES
      : table === 'planet_clicks'
        ? Object.entries(PLANET_CLICKS).flatMap(([slug, clicks]) =>
            Object.entries(clicks).map(([planet_id, count]) => ({ slug, planet_id, clicks: count }))
          )
        : (TABLES[table] ?? []);
  const found = rows.filter((row) =>
    [...params].every(([key, filter]) => {
      if (!(key in row)) return true;
      const value = String(row[key]);
      if (filter.startsWith('eq.')) return value === filter.slice(3);
      if (filter.startsWith('gte.')) return Date.parse(value) >= Date.parse(filter.slice(4));
      if (filter.startsWith('in.')) return filter.slice(4, -1).replaceAll('"', '').split(',').includes(value);
      return true;
    })
  );
  const [column, direction] = (params.get('order') ?? '').split('.');
  if (column) found.sort((a, b) => String(a[column]).localeCompare(String(b[column])) * (direction === 'desc' ? -1 : 1));
  return found.slice(0, Number(params.get('limit') ?? found.length));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${SUPABASE_PORT}`);
  const send = (status, body, headers = {}) => {
    res.writeHead(status, { ...CORS, 'Content-Type': 'application/json', ...headers });
    res.end(body === undefined ? undefined : JSON.stringify(body));
  };
  if (req.method === 'OPTIONS') return send(204);
  if (url.pathname === '/auth/v1/user') {
    const token = (req.headers.authorization || '').split('.')[2];
    const user = USERS[token];
    return user ? send(200, authUser(user)) : send(401, { message: 'no session' });
  }
  if (url.pathname.startsWith('/auth/v1/')) return send(204);
  if (url.pathname.startsWith('/rest/v1/rpc/')) {
    const handler = RPC[url.pathname.split('/').pop()];
    return handler ? send(200, handler()) : send(404, { message: 'unknown rpc' });
  }
  if (url.pathname.startsWith('/rest/v1/')) {
    if (req.method === 'PATCH') return send(200, selectRows(url.pathname.split('/').pop(), url.searchParams));
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(201);
    const rows = selectRows(url.pathname.split('/').pop(), url.searchParams);
    const range = { 'Content-Range': `0-${Math.max(0, rows.length - 1)}/${rows.length}` };
    if (req.method === 'HEAD') return send(200, undefined, range);
    if ((req.headers.accept || '').includes('vnd.pgrst.object')) {
      return rows.length === 1 ? send(200, rows[0]) : send(406, { code: 'PGRST116', details: `${rows.length} rows`, message: '' });
    }
    return send(200, rows, range);
  }
  return send(404, { message: 'not found' });
});

function authUser({ id, email }) {
  return { id, email, aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
}

server.listen(SUPABASE_PORT, () => {
  const env = {
    ...process.env,
    NEXT_TELEMETRY_DISABLED: '1',
    NEXT_PUBLIC_SUPABASE_URL: `http://localhost:${SUPABASE_PORT}`,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key',
  };
  const build = spawn('npx', ['next', 'build'], { env, stdio: 'inherit' });
  build.on('exit', (code) => {
    if (code !== 0) process.exit(code ?? 1);
    const app = spawn('npx', ['next', 'start', '-p', String(APP_PORT)], { env, stdio: 'inherit' });
    const stop = () => {
      app.kill('SIGTERM');
      process.exit(0);
    };
    process.on('SIGTERM', stop);
    process.on('SIGINT', stop);
    app.on('exit', (c) => process.exit(c ?? 0));
  });
});
