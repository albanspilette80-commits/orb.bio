import { test as base, expect, type Page } from '@playwright/test';
import type { OrbPageRow } from '../app/lib/data/pages';
import { NOW, SUPABASE_PORT, USERS } from './fixtures.mjs';

/** Requêtes tierces (favicons, embeds) coupées ; hasard et horloge figés. */
export const test = base.extend({
  page: async ({ page }, runTest) => {
    await page.route(/.*/, (route) => {
      const { hostname, protocol } = new URL(route.request().url());
      return hostname === 'localhost' || !protocol.startsWith('http') ? route.continue() : route.abort();
    });
    await page.addInitScript(() => {
      let seed = 42;
      Math.random = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
    });
    await page.clock.install({ time: new Date(Date.parse(NOW) - 10_000) });
    await page.clock.pauseAt(new Date(NOW));
    await runTest(page);
  },
});

export { expect };

export async function signIn(page: Page, who: keyof typeof USERS) {
  const user = USERS[who];
  const session = {
    access_token: `x.y.${who}`,
    refresh_token: 'refresh',
    token_type: 'bearer',
    expires_in: 86_400,
    expires_at: Math.floor(Date.parse(NOW) / 1000) + 86_400,
    user: { ...user, aud: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: NOW },
  };
  await page.addInitScript(
    ([value, userId]) => {
      window.localStorage.setItem('sb-localhost-auth-token', value);
      window.localStorage.setItem(`orb-onboarding-completed-${userId}`, '1');
    },
    [JSON.stringify(session), user.id]
  );
}

/** Ouvre une page puis avance l'horloge figée au-delà de l'animation d'intro. */
export async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  await page.clock.runFor(1500);
  await page.waitForLoadState('networkidle');
}

export const supabaseUrl = (path: string) => `http://localhost:${SUPABASE_PORT}/rest/v1/${path}`;

/** Modifie la page de démo renvoyée par le faux Supabase. */
export async function patchDemoPage(page: Page, patch: (row: Pick<OrbPageRow, 'creator' | 'planets'>) => void) {
  await page.route(`${supabaseUrl('orb_pages')}*slug=eq.demo*`, async (route) => {
    if (route.request().method() !== 'GET') return route.continue();
    const response = await route.fetch();
    const body = await response.json();
    for (const row of [body].flat()) patch(row);
    await route.fulfill({ response, json: body });
  });
}
