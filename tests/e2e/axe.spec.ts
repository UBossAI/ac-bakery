/** Accessibility gate: no serious or critical axe violations. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { languages } from './helpers';

async function scan(page: Page, state: string) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const bad = violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
  expect(bad, state).toEqual([]);
}

async function open(page: Page, path: string) {
  // Without motion, nothing is scanned halfway through a fade.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(path);
  await page.locator('html[data-flavor-panel]').waitFor();
  await page.locator('#order').scrollIntoViewIfNeeded();
  await page.locator('form[data-ready]').waitFor();
}

const next = (page: Page) => page.locator('#order button[type="submit"]').click();
const choose = (page: Page, name: string, value: string) =>
  page.locator(`input[name="${name}"][value="${value}"]`).check();

for (const { lang, path } of languages) {
  test(`${lang}: page and flavor panel`, async ({ page }) => {
    await open(page, path);
    await scan(page, 'page');
    await page.locator('[data-flavor-trigger="chocolate"]').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await scan(page, 'flavor panel');
  });

  test(`${lang}: every form step, errors and success`, async ({ page }) => {
    await open(page, path);
    await next(page);
    await scan(page, 'step 1 with errors');
    await choose(page, 'orderType', 'custom-cake');
    await next(page);
    await scan(page, 'cake size');
    await next(page);
    await choose(page, 'cakeFlavor', 'carrot');
    await scan(page, 'flavors');
    await next(page);
    await next(page);
    await scan(page, 'event with errors');
    await page.locator('#date').fill('2030-06-15');
    await choose(page, 'fulfillment', 'delivery');
    await page.locator('#address').fill('123 Example St');
    await next(page);
    await scan(page, 'photos');
    await next(page);
    await next(page);
    await scan(page, 'contact with errors');
    await page.locator('#fullName').fill('Jane Doe');
    await page.locator('#phone').fill('(781) 555-0123');
    await page.locator('#email').fill('jane@example.com');
    await page.locator('input[name="deposit"]').check();
    await next(page);
    await expect(page.locator('#order [role="status"]')).toBeVisible();
    await scan(page, 'success');
  });

  for (const type of ['specialty', 'mini-package', 'chocolate-strawberries']) {
    test(`${lang}: ${type} choices`, async ({ page }) => {
      await open(page, path);
      await choose(page, 'orderType', type);
      await next(page);
      await scan(page, type);
    });
  }
}
