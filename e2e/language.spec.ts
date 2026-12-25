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
