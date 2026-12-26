import { expect, test } from '@playwright/test';
import { languages } from './helpers';

for (const { lang, path } of languages) {
  test(`${lang}: contact points to the order form and footer names the business`, async ({
    page,
  }) => {
    await page.goto(path);
    await expect(page.locator('#contact a[href="#order"]')).toBeVisible();
    await expect(page.locator('footer')).toContainText('A.C Bakery & Sweets');
    await expect(page.locator('footer')).toContainText('Angelic Creations Pastry');
  });
}
