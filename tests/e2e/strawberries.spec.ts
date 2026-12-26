import { expect, test } from '@playwright/test';

test('en: premium flavors', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('[data-section="strawberries"]');
  await expect(section.getByRole('heading', { level: 2 })).toHaveText('PREMIUM FLAVORS');
  await expect(section.locator('li')).toHaveText([
    'Strawberries covered with chocolate',
    'pistachio',
    'biscoff',
    'dubai chocolate',
  ]);
  await expect(section.getByText('INCLUDES UP TO FOUR VARIETIES')).toBeVisible();
});

test('es: Spanish premium flavors', async ({ page }) => {
  await page.goto('/es/');
  await expect(
    page.locator('[data-section="strawberries"]').getByText('INCLUYE HASTA CUATRO VARIEDADES'),
  ).toBeVisible();
});
