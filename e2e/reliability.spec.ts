import type { Page } from '@playwright/test';
import { expect, open, signIn, supabaseUrl, test } from './helpers';

/** Corps de toutes les écritures envoyées à une table ou RPC Supabase. */
function recordWrites(page: Page, path: string) {
  const writes: Array<Record<string, unknown>> = [];
  page.on('request', (req) => {
    if (req.url().startsWith(supabaseUrl(path)) && ['POST', 'PATCH'].includes(req.method())) writes.push(req.postDataJSON());
  });
  return writes;
}

test('auto-save leaves the energy counter alone', async ({ page }) => {
  await signIn(page, 'owner');
  const saves = recordWrites(page, 'orb_pages');
  await open(page, '/demo');
  await expect.poll(() => saves.length).toBeGreaterThan(0);
  for (const save of saves) expect(save).not.toHaveProperty('energy_count');
});

test('demo stats are never saved', async ({ page }) => {
  await signIn(page, 'admin');
  const saves = recordWrites(page, 'orb_pages');
  await open(page, '/demo?from=about');
  await page.getByRole('button', { name: 'Stats' }).click();
  await expect(page.getByText('@nova.studio')).toBeAttached();
  await page.clock.runFor(2000);
  await page.waitForLoadState('networkidle');
  expect(saves).toEqual([]);
});

test('nothing is saved over a page that failed to load', async ({ page }) => {
  await signIn(page, 'admin');
  await page.route(`${supabaseUrl('orb_pages')}?*creator*`, (route) => route.fulfill({ status: 403, json: { message: 'down' } }));
  const saves = recordWrites(page, 'orb_pages');
  await open(page, '/');
  await page.getByRole('button', { name: 'Éditer' }).click();
  await page.locator('input[value="ORB"]').first().fill('Écrasé');
  await page.clock.runFor(2000);
  await page.waitForLoadState('networkidle');
  expect(saves).toEqual([]);
});
