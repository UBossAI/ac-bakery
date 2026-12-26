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

for (const [path, label] of [
  ['/', 'A.C Bakery on Instagram (@angeliic.pastry)'],
  ['/es/', 'A.C Bakery en Instagram (@angeliic.pastry)'],
] as const) {
  test(`${path}: footer links to Instagram in a new tab`, async ({ page }) => {
    await page.goto(path);
    const link = page.locator('footer').getByRole('link', { name: label });
    await expect(link).toHaveText('@angeliic.pastry');
    await expect(link).toHaveAttribute('href', 'https://www.instagram.com/angeliic.pastry/');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener');
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(43.9);
  });
}

test('the favicon and touch icon are served', async ({ page, request }) => {
  await page.goto('/');
  for (const [selector, type] of [
    ['link[rel="icon"]', 'image/svg+xml'],
    ['link[rel="apple-touch-icon"]', 'image/png'],
  ] as const) {
    const href = await page.locator(selector).getAttribute('href');
    const response = await request.get(href!);
    expect(response.headers()['content-type']).toContain(type);
  }
});
