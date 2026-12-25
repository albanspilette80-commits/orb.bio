import type { Page } from '@playwright/test';
import { expect, open, signIn, supabaseUrl, test } from './helpers';

const waitForSave = (page: Page) =>
  page.waitForRequest((req) => req.url().startsWith(supabaseUrl('orb_pages?slug=eq.demo')) && req.method() === 'PATCH');

const openPlanet = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).first().dispatchEvent('click');

test('planets orbit, and pause stops them', async ({ page }) => {
  await open(page, '/');
  const planet = page.getByRole('button', { name: 'Spotify', exact: true });
  const position = () => planet.evaluate((el) => el.style.transform);
  const start = await position();
  await page.clock.runFor(1000);
  const moved = await position();
  expect(moved).not.toBe(start);
  await page.getByRole('button', { name: 'Pause' }).click();
  const paused = await position();
  await page.clock.runFor(1000);
  expect(await position()).toBe(paused);
});

test('opening a planet records a click', async ({ page }) => {
  await open(page, '/demo');
  const click = page.waitForRequest(supabaseUrl('rpc/increment_planet_click'));
  await openPlanet(page, 'Streaming');
  expect((await click).postDataJSON()).toEqual({ p_slug: 'demo', p_planet_id: 'streaming' });
  await page.keyboard.press('Escape');
  await expect(page.getByText('Description Streaming')).toBeHidden();
});

test('secret planet unlocks with its code only', async ({ page }) => {
  await open(page, '/demo');
  await openPlanet(page, 'Planète secrète');
  const code = page.getByPlaceholder('Code secret...');
  await code.fill('soleil');
  await page.getByRole('button', { name: 'Déverrouiller' }).click();
  await expect(page.getByText('Code secret incorrect')).toBeVisible();
  await code.fill('LUNE');
  await page.getByRole('button', { name: 'Déverrouiller' }).click();
  await expect(page.getByText('Ouvrir Bonus')).toBeVisible();
});

test('shared planet link opens the planet', async ({ page }) => {
  await open(page, '/demo?planet=booking');
  await expect(page.getByText('Booking / Collab directe')).toBeVisible();
});

test('typed chat message is sent to other visitors', async ({ page }) => {
  await open(page, '/demo');
  await page.getByRole('button', { name: 'Ouvrir le canal de discussion' }).click();
  const post = page.waitForRequest((req) => req.url().startsWith(supabaseUrl('orb_chat_messages')) && req.method() === 'POST');
  await page.getByPlaceholder('Écrire un message...').fill('Bonjour');
  await page.keyboard.press('Enter');
  expect((await post).postDataJSON()).toMatchObject({ slug: 'demo', author: 'Visiteur', text: 'Bonjour', is_creator: false });
});

test('owner edits are auto-saved', async ({ page }) => {
  await signIn(page, 'owner');
  await open(page, '/demo');
  await page.getByRole('button', { name: 'Éditer' }).click();
  await page.locator('input[value="@demo"]').fill('@renomme');
  const save = waitForSave(page);
  await page.clock.runFor(1000);
  const body = (await save).postDataJSON();
  expect(body).toMatchObject({ creator: { handle: '@renomme' } });
  expect(body.planets).toHaveLength(5);
});

test('free plan stops at 4 planets', async ({ page }) => {
  await signIn(page, 'fan');
  await open(page, '/libre');
  await page.getByRole('button', { name: 'Éditer' }).click();
  const add = page.locator('.orb-editor-drawer form button[type="submit"]').last();
  await add.click();
  await page.clock.runFor(10); // les identifiants dérivent de l'horloge
  await add.click();
  await expect(page.getByRole('button', { name: 'Nouveau Lien', exact: true })).toHaveCount(2);
  await add.click();
  await expect(page.getByText('Essaie ORB PRO gratuitement pendant 1 mois')).toBeVisible();
});

test('owner downloads a story card', async ({ page }, testInfo) => {
  await signIn(page, 'owner');
  await open(page, '/demo');
  await page.getByTitle('Ouvrir la fiche de l’étoile').click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: '✦ Carte Story' }).click();
  expect((await download).suggestedFilename()).toBe('orb-bio-carte-story-demo.png');
  await (await download).saveAs(testInfo.outputPath('story.png'));
});
