import type { Page } from '@playwright/test';
import { expect, open, signIn, test } from './helpers';

// Une image d'animation de plus ou de moins au chargement décale les planètes de moins d'un pixel.
test.describe.configure({ retries: 2 });

const openPlanet = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).first().dispatchEvent('click');

const shot = async (page: Page, name: string) => {
  await page.clock.runFor(100);
  await expect(page).toHaveScreenshot(`${name}.png`);
};

for (const path of ['about', 'legal', 'introuvable']) {
  test(`static ${path}`, async ({ page }) => {
    await open(page, `/${path}`);
    await shot(page, path);
  });
}

test.describe('visitor', () => {
  test('home', async ({ page }) => {
    await open(page, '/');
    await shot(page, 'home');
    await page.getByRole('button', { name: 'Éditer' }).click();
    await shot(page, 'home-editor-demo');
  });

  test('creator page', async ({ page }) => {
    await open(page, '/demo');
    await shot(page, 'creator');
    await page.getByRole('button', { name: 'Liste' }).click();
    await shot(page, 'creator-list');
  });

  test('focus mode', async ({ page }) => {
    await open(page, '/demo?focus=1');
    await shot(page, 'creator-focus');
  });

  for (const [id, label] of [
    ['links', 'Streaming'],
    ['locked', 'Planète secrète'],
    ['booking', 'Collab'],
    ['shop', 'Boutique'],
  ]) {
    test(`planet ${id}`, async ({ page }) => {
      await open(page, '/demo');
      await openPlanet(page, label);
      await shot(page, `planet-${id}`);
    });
  }

  test('creator card', async ({ page }) => {
    await open(page, '/demo');
    await page.getByTitle('Ouvrir la fiche de l’étoile').click();
    await shot(page, 'creator-card');
  });

  test('chat and sign in', async ({ page }) => {
    await open(page, '/demo');
    await page.getByRole('button', { name: /^Chat/ }).click();
    await shot(page, 'chat');
    await page.getByRole('button', { name: 'Replier le chat' }).click();
    await page.getByTitle('Connexion créateur').click();
    await shot(page, 'auth');
  });
});

test.describe('owner', () => {
  test.beforeEach(({ page }) => signIn(page, 'owner'));

  test('editor', async ({ page }) => {
    await open(page, '/demo');
    await page.getByRole('button', { name: 'Éditer' }).click();
    await shot(page, 'owner-editor');
    const scroller = page.locator('.orb-editor-drawer > .overflow-y-auto');
    for (const part of [1, 2, 3]) {
      await scroller.evaluate((el, ratio) => el.scrollTo(0, (el.scrollHeight * ratio) / 4), part);
      await shot(page, `owner-editor-${part}`);
    }
  });

  test('stats', async ({ page }) => {
    await open(page, '/demo');
    await page.getByRole('button', { name: 'Stats' }).click();
    await page.waitForLoadState('networkidle');
    await shot(page, 'owner-stats');
    const scroller = page.locator('.orb-editor-drawer > .overflow-y-auto');
    for (const part of [1, 2, 3]) {
      await scroller.evaluate((el, ratio) => el.scrollTo(0, (el.scrollHeight * ratio) / 4), part);
      await shot(page, `owner-stats-${part}`);
    }
  });

  test('explorer', async ({ page }) => {
    await open(page, '/demo');
    await page.getByRole('button', { name: 'Rechercher dans la constellation' }).click();
    await page.waitForLoadState('networkidle');
    await shot(page, 'explorer');
  });
});

test('pro upgrade', async ({ page }) => {
  await signIn(page, 'fan');
  await open(page, '/libre?upgrade=1');
  await shot(page, 'pro-upgrade');
});
