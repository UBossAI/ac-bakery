import { expect, test, type Page } from '@playwright/test';

const labels = {
  en: { open: 'Red Velvet Cake, view details', close: 'Close', order: 'Order this flavor' },
  es: { open: 'Pastel Red Velvet, ver detalles', close: 'Cerrar', order: 'Pedir este sabor' },
};

async function visit(page: Page, path: string) {
  await page.goto(path);
  await page.locator('html[data-flavor-panel]').waitFor();
}

for (const [lang, path] of [
  ['en', '/'],
  ['es', '/es/'],
] as const) {
  const text = labels[lang];

  for (const key of ['click', 'Enter', 'Space']) {
    test(`${lang}: opens by ${key}, closes with Escape and returns focus`, async ({ page }) => {
      await visit(page, path);
      const card = page.getByRole('button', { name: text.open });
      if (key === 'click') await card.click();
      else await card.press(key);

      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole('img')).toHaveCount(4);
      await expect(dialog.locator('dt')).toHaveCount(6);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(card).toBeFocused();
    });
  }

  test(`${lang}: traps focus, locks scroll and has 44px targets`, async ({ page }) => {
    await visit(page, path);
    await page.getByRole('button', { name: text.open }).click();
    const dialog = page.getByRole('dialog');
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');

    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
      expect(await dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);
    }
    for (const target of await dialog.locator('a, button').all()) {
      expect((await target.boundingBox())!.height).toBeGreaterThanOrEqual(43.9);
    }
    await dialog.getByRole('button', { name: text.close }).click();
    await expect(dialog).toBeHidden();
    await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
  });

  test(`${lang}: "${text.order}" preselects the flavor in the form`, async ({ page }) => {
    await visit(page, path);
    await page.getByRole('button', { name: text.open }).click();
    await page.getByRole('link', { name: text.order }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.locator('input[name="orderType"]')).toHaveCount(0);
    await expect(page.locator('input[name="sizes"]:checked')).toHaveValue('8');
    await page.locator('#order button[type="submit"]').click();
    await expect(page.locator('input[name="cakeFlavor"]:checked')).toHaveValue('red-velvet');
  });
}

test('a flavor link opens its panel', async ({ page }) => {
  await page.goto('/#flavor-carrot');
  await expect(page.getByRole('dialog')).toContainText('CARROT CAKE');
});

test('reduced motion turns the panel transition off', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await visit(page, '/');
  await page.getByRole('button', { name: labels.en.open }).click();
  await expect(page.getByRole('dialog')).toHaveCSS('transition-duration', '0s');
});
