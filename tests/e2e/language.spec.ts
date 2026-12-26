import { expect, test } from '@playwright/test';

test('toggle switches language, marks the current one and keeps the anchor', async ({ page }) => {
  await page.goto('/#about');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  const hero = page.locator('[data-section="hero"]');
  await expect(hero.getByRole('link', { name: 'EN', exact: true })).toHaveAttribute(
    'aria-current',
    'true',
  );

  await hero.getByRole('link', { name: 'ES', exact: true }).click();
  await expect(page).toHaveURL(/\/es\/#about$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(hero.getByRole('link', { name: 'ES', exact: true })).toHaveAttribute(
    'aria-current',
    'true',
  );
});

test('the page has no horizontal scroll and no broken images', async ({ page }) => {
  for (const path of ['/', '/es/']) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    for (const image of await page.locator('img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect(image).toHaveJSProperty('complete', true);
      await expect(image).not.toHaveJSProperty('naturalWidth', 0);
    }
  }
});
