import type { Page, Route } from '@playwright/test';
import { expect, open, patchDemoPage, signIn, supabaseUrl, test } from './helpers';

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

test('planets stay still for a visitor who asked for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '/');
  const planet = page.getByRole('button', { name: 'Spotify', exact: true });
  const position = () => planet.evaluate((el) => el.style.transform);
  const start = await position();
  await page.clock.runFor(1000);
  expect(await position()).toBe(start);
  await page.getByRole('button', { name: 'Reprendre' }).click();
  await page.clock.runFor(1000);
  expect(await position()).not.toBe(start);
});

test('a planet opens from its name', async ({ page }) => {
  await open(page, '/demo');
  await page.getByText('Streaming', { exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Streaming' })).toBeVisible();
});

test('a short screen scrolls down to the shop', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await open(page, '/demo');
  await page.mouse.move(100, 200);
  await page.mouse.wheel(0, 600);
  await expect(page.getByRole('button', { name: 'Boutique' }).last()).toBeInViewport({ ratio: 1 });
});

test('a dialog keeps the keyboard focus and gives it back', async ({ page }) => {
  await open(page, '/demo');
  const planet = page.getByRole('button', { name: 'Streaming', exact: true });
  await planet.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Streaming' });
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Fermer' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Partager' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(planet).toBeFocused();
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
  await page.getByRole('button', { name: 'Liste' }).click();
  await page.getByRole('button', { name: 'Planète secrète' }).click();
  await expect(page.getByText('Bonus')).toHaveCount(0);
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
  await page.getByRole('button', { name: /^Chat/ }).click();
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

test('booking request is sent to the creator', async ({ page }) => {
  await open(page, '/demo?planet=booking');
  await page.getByPlaceholder('Ton nom').fill('Lina');
  await page.getByPlaceholder('Ton email, @Instagram ou téléphone').fill('@lina');
  await page.getByPlaceholder('Décris ta date').fill('Concert en juillet');
  await page.getByLabel('Date souhaitée').fill('2026-07-18');
  await page.getByPlaceholder('Lieu').fill('Liège');
  const post = page.waitForRequest('**/api/booking');
  await page.getByRole('button', { name: 'Envoyer la demande' }).click();
  expect((await post).postDataJSON()).toMatchObject({ slug: 'demo', name: 'Lina', contact: '@lina', message: 'Concert en juillet', eventDate: '2026-07-18', city: 'Liège' });
  await expect(page.getByText('✓ Demande envoyée à @demo !')).toBeVisible();
});

test('a signed-in visitor leaves and rejoins an orbit', async ({ page }) => {
  await signIn(page, 'fan');
  await open(page, '/demo');
  await page.getByRole('button', { name: '✦ ✓' }).click();
  const follow = page.waitForRequest((req) => req.url().startsWith(supabaseUrl('orb_follows')) && req.method() === 'POST');
  await page.getByRole('button', { name: '+ Graviter' }).click();
  expect((await follow).postDataJSON()).toMatchObject({ target_slug: 'demo' });
  await expect(page.getByRole('button', { name: '✦ ✓' })).toBeVisible();
});

test('Escape closes the front window only', async ({ page }) => {
  await signIn(page, 'owner');
  await open(page, '/demo');
  const drawer = page.locator('.orb-editor-drawer');
  const search = page.getByRole('button', { name: 'Fermer la recherche' });
  await page.getByRole('button', { name: 'Éditer' }).click();
  await page.keyboard.press('Control+k');
  await expect(search).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(search).toBeHidden();
  await expect(drawer).toBeVisible();
  await page.getByRole('button', { name: /^Forme de l’étoile/ }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(drawer).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
});

test('the QR card opens the page of an account created by sign-up', async ({ page }) => {
  await open(page, '/libre');
  await page.getByTitle('Ouvrir la fiche de l’étoile').click();
  await page.getByRole('button', { name: 'Code QR' }).click();
  const qrCode = new URL((await page.getByAltText(/^Carte QR/).getAttribute('src'))!);
  expect(qrCode.searchParams.get('data')).toBe('https://orb-bio.vercel.app/libre?s=qr');
});

test('a planet link opens a new tab and leaves the page open', async ({ page }) => {
  const answer = (route: Route) => route.fulfill({ contentType: 'text/html', body: 'ok' });
  await page.context().route('https://example.test/**', answer);
  await page.route('https://example.test/**', answer);
  await open(page, '/demo');
  await openPlanet(page, 'Clips');
  const popup = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Ouvrir Clips' }).click();
  await page.clock.runFor(400);
  await expect(await popup).toHaveURL('https://example.test/clips');
  expect(await (await popup).evaluate(() => window.opener)).toBeNull();
  await page.waitForLoadState('networkidle');
  await expect(page).toHaveURL(/\/demo$/);
});

test('a busy chat shows its latest messages', async ({ page }) => {
  await open(page, '/libre');
  await page.getByRole('button', { name: /^Chat/ }).click();
  await expect(page.getByText('Message 61', { exact: true })).toBeVisible();
  await expect(page.getByText('Message 1', { exact: true })).toHaveCount(0);
});

test('track titles and key figures can be typed with spaces and commas', async ({ page }) => {
  await signIn(page, 'owner');
  await open(page, '/demo');
  await page.getByRole('button', { name: 'Éditer' }).click();
  await page.getByRole('button', { name: /^Pistes MP3/ }).click();
  await page.getByRole('button', { name: '+ Ajouter une piste MP3' }).click();
  const title = page.getByPlaceholder('Titre du morceau');
  await title.clear();
  await title.pressSequentially('Mon | titre');
  await title.blur();
  await expect(title).toHaveValue('Mon titre');
  await page.keyboard.press('Escape');

  await page.getByTitle('Ouvrir la fiche de l’étoile').click();
  await page.getByRole('button', { name: 'EPK / Pro' }).click();
  await page.getByRole('button', { name: '✏️ Éditer' }).click();
  const figures = page.getByPlaceholder('Ex : 120K+ streams, Belgique, Booking ouvert');
  await figures.clear();
  await figures.pressSequentially('120K+ streams, Belgique');
  await expect(figures).toHaveValue('120K+ streams, Belgique');
  const save = waitForSave(page);
  await page.clock.runFor(1000);
  expect((await save).postDataJSON()).toMatchObject({
    creator: { audioPreviewUrl: 'Mon titre | https://', epk: { keyStats: ['120K+ streams', 'Belgique'] } },
  });
});

test('the PRO trial link of /about reaches the creator’s own page', async ({ page }) => {
  await signIn(page, 'fan');
  await open(page, '/me?start_trial=1');
  await page.waitForURL('**/libre**');
  await expect(page.getByText('Essaie ORB PRO gratuitement pendant 1 mois')).toBeVisible();
});

test('PRO tools stay a week after the trial, then sleep for visitors', async ({ page }) => {
  const endTrial = (trial_ends_at: string) =>
    patchDemoPage(page, (row) => Object.assign(row, { plan: 'free', trial_ends_at }));
  await endTrial('2026-06-12T12:00:00.000Z');
  await open(page, '/demo');
  await expect(page.getByRole('button', { name: 'Boutique', exact: true }).first()).toBeAttached();
  await endTrial('2026-06-01T12:00:00.000Z');
  await open(page, '/demo');
  await expect(page.getByRole('button', { name: 'Clips', exact: true }).first()).toBeAttached();
  await expect(page.getByRole('button', { name: 'Planète secrète', exact: true })).toHaveCount(0);
});

test('a paying creator manages the subscription at Stripe', async ({ page }) => {
  await signIn(page, 'owner');
  await page.route('**/api/stripe/portal', (route) => route.fulfill({ json: { url: '/about?portal=1' } }));
  await open(page, '/demo');
  await page.getByTitle('Ouvrir la fiche de l’étoile').click();
  await page.getByRole('button', { name: 'Gérer ou résilier mon abonnement' }).click();
  await page.waitForURL('**/about?portal=1');
});

test('a visit is measured from its source to the contact', async ({ page }) => {
  const events: Array<Record<string, string>> = [];
  page.on('request', (req) => {
    if (req.url().startsWith(supabaseUrl('rpc/track_orb_event')) && req.method() === 'POST') events.push(req.postDataJSON());
  });
  await open(page, '/demo?s=instagram');
  await openPlanet(page, 'Streaming');
  await page.getByRole('link', { name: 'Spotify' }).click();
  await expect.poll(() => events.map((e) => e.p_kind)).toEqual(['view', 'planet', 'link']);
  expect(events[0]).toMatchObject({ p_slug: 'demo', p_source: 'instagram' });
  expect(events[2]).toMatchObject({ p_planet: 'streaming', p_link: 'l1' });
  expect(new Set(events.map((e) => e.p_visit)).size).toBe(1);
});

test('a creator applies advice and closes a request from the stats', async ({ page }) => {
  await signIn(page, 'owner');
  await open(page, '/demo');
  await page.getByRole('button', { name: 'Stats' }).click();
  await expect(page.getByText('1 à traiter')).toBeVisible();
  await page.getByRole('button', { name: '✓ Traitée' }).click();
  await expect(page.getByText('1 à traiter')).toBeHidden();
  const save = waitForSave(page);
  await page.getByRole('button', { name: 'Appliquer' }).first().click();
  await page.clock.runFor(1000);
  const { planets } = (await save).postDataJSON();
  expect(planets.filter((p: { isFeatured?: boolean }) => p.isFeatured).map((p: { id: string }) => p.id)).toEqual(['streaming']);
});

test('a scheduled planet stays hidden and a released one offers the listen link', async ({ page }) => {
  await patchDemoPage(page, (row) => {
    Object.assign(row.planets.find((p) => p.id === 'clips')!, { visibleFrom: '2026-06-20T10:00' });
    Object.assign(row.planets.find((p) => p.id === 'streaming')!, {
      releaseDate: '2026-06-14T10:00',
      preSaveUrl: 'https://example.test/presave',
      releaseUrl: 'https://example.test/listen',
    });
  });
  await open(page, '/demo?planet=streaming');
  await expect(page.getByRole('link', { name: 'Écouter maintenant' })).toHaveAttribute('href', 'https://example.test/listen');
  await expect(page.getByRole('button', { name: 'Clips', exact: true })).toHaveCount(0);
});

test('private chat lets visitors message privately and owners manage threads', async ({ page }) => {
  // 1. Visitor sends a private message
  await open(page, '/demo');
  await page.getByRole('button', { name: /^Chat/ }).click();
  await page.getByRole('button', { name: /Privé/ }).click();
  const sendReq = page.waitForRequest(supabaseUrl('rpc/send_visitor_private_message'));
  await page.getByPlaceholder('Message privé à @demo...').fill('Salut en privé !');
  await page.keyboard.press('Enter');
  expect((await sendReq).postDataJSON()).toMatchObject({ p_slug: 'demo', p_text: 'Salut en privé !' });
  await expect(page.getByText('Salut en privé !')).toBeVisible();

  // 2. Owner opens private inbox, replies, closes, and deletes a thread
  await signIn(page, 'owner');
  await page.route(supabaseUrl('rpc/list_creator_private_threads'), (route) =>
    route.fulfill({
      json: [
        {
          id: 42,
          visitor_name: 'Lina',
          is_closed: false,
          updated_at: '2026-06-15T11:30:00.000Z',
          last_message: 'Salut en privé !',
          message_count: 1,
        },
      ],
    })
  );
  await page.route(supabaseUrl('rpc/load_creator_private_messages'), (route) =>
    route.fulfill({
      json: [
        {
          id: 1,
          author: 'Lina',
          text: 'Salut en privé !',
          is_creator: false,
          created_at: '2026-06-15T11:30:00.000Z',
        },
      ],
    })
  );
  await open(page, '/demo');
  await page.getByRole('button', { name: /^Chat/ }).click();
  await page.getByRole('button', { name: /Privé/ }).click();
  await page.getByRole('button', { name: /Lina/ }).click();
  await expect(page.getByText('Salut en privé !')).toBeVisible();
  const replyReq = page.waitForRequest(supabaseUrl('rpc/reply_creator_private_message'));
  await page.getByPlaceholder('Répondre à Lina...').fill('Merci Lina !');
  await page.keyboard.press('Enter');
  expect((await replyReq).postDataJSON()).toMatchObject({ p_thread_id: 42, p_text: 'Merci Lina !' });
  await expect(page.getByText('Merci Lina !')).toBeVisible();
  await page.getByRole('button', { name: '🔒 Fermer' }).click();
  await expect(page.getByRole('button', { name: '🔓 Rouvrir' })).toBeVisible();
  page.once('dialog', (d) => d.accept());
  await page.getByTitle('Supprimer cette discussion').click();
  await expect(page.getByText('Aucune discussion privée')).toBeVisible();
});
