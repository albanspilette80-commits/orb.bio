import type { Page } from '@playwright/test';
import type { OrbPageRow } from '../app/lib/data/pages';
import { NOW, USERS } from './fixtures.mjs';
import { expect, open, signIn, supabaseUrl, test } from './helpers';

/** Corps de toutes les écritures envoyées à une table ou RPC Supabase. */
function recordWrites(page: Page, path: string) {
  const writes: Array<Record<string, unknown>> = [];
  page.on('request', (req) => {
    if (req.url().startsWith(supabaseUrl(path)) && ['POST', 'PATCH'].includes(req.method())) writes.push(req.postDataJSON());
  });
  return writes;
}

/** Modifie la page de démo renvoyée par le faux Supabase. */
async function patchDemoPage(page: Page, patch: (row: Pick<OrbPageRow, 'creator' | 'planets'>) => void) {
  await page.route(`${supabaseUrl('orb_pages')}*slug=eq.demo*`, async (route) => {
    if (route.request().method() !== 'GET') return route.continue();
    const response = await route.fetch();
    const body = await response.json();
    for (const row of [body].flat()) patch(row);
    await route.fulfill({ response, json: body });
  });
}

test('auto-save leaves the energy counter alone', async ({ page }) => {
  await signIn(page, 'owner');
  const saves = recordWrites(page, 'orb_pages');
  await open(page, '/demo');
  await page.getByRole('button', { name: 'Éditer' }).click();
  await page.locator('input[value="@demo"]').fill('@renomme');
  await page.clock.runFor(1000);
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

test('quick chat replies are sent to other visitors', async ({ page }) => {
  const messages = recordWrites(page, 'orb_chat_messages');
  await open(page, '/demo');
  await page.getByRole('button', { name: 'Ouvrir le canal de discussion' }).click();
  await page.getByRole('button', { name: '🤝 Collab ?' }).click();
  await expect.poll(() => messages).toMatchObject([{ author: 'Visiteur', text: '🤝 Collab ?', is_creator: false }]);
});

test('a visitor of the home page does not chat as its creator', async ({ page }) => {
  const messages = recordWrites(page, 'orb_chat_messages');
  await open(page, '/');
  await page.getByRole('button', { name: 'Ouvrir le canal de discussion' }).click();
  await page.getByPlaceholder('Écrire un message...').fill('Bonjour');
  await page.keyboard.press('Enter');
  await expect.poll(() => messages).toMatchObject([{ author: 'Visiteur', is_creator: false }]);
});

test('a failed energy vote can be retried', async ({ page }) => {
  // L'anti-bot refuse les navigateurs pilotés
  await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  await page.route(supabaseUrl('rpc/send_page_energy'), (route) => route.fulfill({ status: 500, json: { message: 'down' } }), { times: 1 });
  await open(page, '/demo');
  await page.getByTitle('Ouvrir la fiche de l’étoile').click();
  const send = page.getByRole('button', { name: /Envoyer de la force/ });
  await send.click();
  await expect(page.getByText('Envoi impossible')).toBeVisible();
  await send.click();
  await expect(page.getByText('Force envoyée à @demo')).toBeVisible();
});

test('a zoomed photo does not reopen with the next planet', async ({ page }) => {
  await patchDemoPage(page, (row) => {
    for (const planet of row.planets) planet.galleryImages = ['https://example.test/photo.png'];
  });
  await open(page, '/demo');
  const openPlanet = (name: string) => page.getByRole('button', { name, exact: true }).first().dispatchEvent('click');
  await openPlanet('Streaming');
  await page.getByTitle("Agrandir l'image").click();
  await expect(page.getByText('1 / 1')).toBeVisible();
  await page.keyboard.press('Escape');
  await openPlanet('Clips');
  await expect(page.getByText('Description Clips')).toBeVisible();
  await expect(page.getByText('1 / 1')).toBeHidden();
});

test('signing up keeps the page customised in the demo', async ({ page }) => {
  let stored: { slug: string; planets: Array<{ label: string }> } | null = null;
  await page.route('**/auth/v1/signup*', (route) => {
    const user = { ...USERS.fan, aud: 'authenticated', app_metadata: {}, user_metadata: route.request().postDataJSON().data, created_at: NOW };
    return route.fulfill({
      json: { access_token: 'x.y.fan', refresh_token: 'refresh', token_type: 'bearer', expires_in: 86_400, expires_at: Date.parse(NOW) / 1000 + 86_400, user },
    });
  });
  await page.route(`${supabaseUrl('orb_pages')}*`, (route) => {
    const req = route.request();
    if (req.method() === 'POST') {
      if (stored) return route.fulfill({ status: 409, json: { code: '23505', message: 'duplicate key value' } });
      stored = req.postDataJSON();
      return route.fulfill({ status: 201 });
    }
    if (req.method() === 'PATCH' && stored) stored = { ...stored, ...req.postDataJSON() };
    return route.fulfill({ json: stored ? [stored] : [] });
  });

  await open(page, '/');
  await page.getByRole('button', { name: 'Éditer' }).click();
  await page.locator('.orb-editor-drawer form button[type="submit"]').last().click();
  await page.getByRole('button', { name: '✦ Garder (gratuit)' }).click();
  const form = page.locator('form').filter({ has: page.locator('input[type="email"]') }).last();
  const [name, initials] = await form.locator('input:not([type="email"]):not([type="password"])').all();
  await name.fill('Nouveau');
  await initials.fill('NEW');
  await form.locator('input[type="email"]').fill(USERS.fan.email);
  for (const password of await form.locator('input[type="password"]').all()) await password.fill('secret123');
  await form.locator('button[type="submit"]').click();
  await page.waitForURL('**/nouveau**');
  await page.waitForLoadState('networkidle');
  expect(stored).toMatchObject({ slug: 'nouveau' });
  expect(stored!.planets.map((p) => p.label)).toContain('Nouveau Lien');
});

test('a failed upload keeps the previous image and track', async ({ page }) => {
  await signIn(page, 'owner');
  const media = { avatarUrl: 'https://example.test/avatar.png', audioPreviewUrl: 'Intro | https://example.test/intro.mp3' };
  await patchDemoPage(page, (row) => Object.assign(row.creator, media));
  const saves = recordWrites(page, 'orb_pages');
  await open(page, '/demo');
  await page.getByRole('button', { name: 'Éditer' }).click();
  // Le faux Supabase refuse tout envoi de fichier
  await page.locator('input[accept^="image"]').first().setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('a') });
  await page.locator('input[accept^="audio"]').setInputFiles({ name: 'a.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from('a') });
  await page.waitForLoadState('networkidle');
  await page.locator('input[value="@demo"]').fill('@renomme');
  await page.clock.runFor(1000);
  await expect.poll(() => saves.at(-1)).toMatchObject({ creator: { handle: '@renomme', ...media } });
});

test('a page is not saved until it is edited', async ({ page }) => {
  await signIn(page, 'owner');
  const saves = recordWrites(page, 'orb_pages');
  await open(page, '/demo');
  await page.getByRole('button', { name: 'Streaming', exact: true }).first().dispatchEvent('click');
  // Au retour sur l'onglet, Supabase annonce de nouveau la session
  await page.evaluate(() => window.dispatchEvent(new Event('visibilitychange')));
  await page.clock.runFor(2000);
  await page.waitForLoadState('networkidle');
  expect(saves).toEqual([]);
});
