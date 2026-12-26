import { expect, test } from '@playwright/test';

test('en: heading, ten desserts and her prices', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#mini-desserts');
  await expect(section.getByRole('heading', { level: 2 })).toHaveText(
    'CUSTOMIZE YOUR DESSERT SELECTION WITH YOUR FAVORITE FLAVORS AND TREATS.',
  );
  await expect(section.locator('li')).toHaveCount(10);
  await expect(section.locator('li').last()).toHaveText('mini chocoflan');
  await expect(section.getByRole('row')).toHaveText([
    /PACKAGE\s*PIECES\s*PRICE/,
    /SMALL\s*50 MINI DESSERTS\s*\$120\.00/,
    /MEDIUM\s*100 MINI DESSERTS\s*\$230\.00/,
    /LARGE\s*150 MINI DESSERTS\s*\$335\.00/,
  ]);
});

test('es: Spanish price table', async ({ page }) => {
  await page.goto('/es/');
  await expect(page.locator('#mini-desserts').getByRole('row').nth(1)).toHaveText(
    /PEQUEÑO\s*50 MINI POSTRES\s*\$120\.00/,
  );
});
