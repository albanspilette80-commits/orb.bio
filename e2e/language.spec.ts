import { expect, open, signIn, test } from './helpers';

test.use({ locale: 'en-US' });

test('an English visitor gets the interface in English', async ({ page }) => {
  await signIn(page, 'owner');
  await open(page, '/demo');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await expect(page.getByText('Planet order')).toBeVisible();
  await expect(page.getByText('Shop', { exact: true }).first()).toBeVisible();
});

test('an English visitor reads a creator page in English', async ({ page }) => {
  await open(page, '/demo');
  await page.getByRole('button', { name: 'Collab', exact: true }).dispatchEvent('click');
  await expect(page.getByText('Upcoming Dates')).toBeVisible();
  await page.getByPlaceholder('Your name').fill('Lina');
  await page.getByPlaceholder('Your email, @Instagram or phone').fill('lina@example.test');
  await page.getByLabel('Request type').selectOption({ label: 'Quote / Order' });
  await page.getByPlaceholder(/^Describe your date/).fill('Hello');
  const booking = page.waitForRequest((r) => r.method() === 'POST' && (r.postData() || '').includes('Lina'));
  await page.getByRole('button', { name: 'Send request' }).click();
  expect((await booking).postData()).toContain('Devis / Commande'); // le créateur reçoit la valeur d'origine
  await expect(page.getByText('Request sent to @demo!')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /^Chat/ }).click();
  await expect(page.getByPlaceholder('Write a message...')).toBeVisible();
});
