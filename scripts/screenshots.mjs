/** Screenshots for review. Run `npm run build` and `npm run preview` first. */
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const out = process.argv[2] ?? 'docs/screenshots/pr10';
const base = `http://127.0.0.1:${process.env.E2E_PORT ?? '4321'}`;
const viewports = { desktop: { width: 1280, height: 800 }, mobile: { width: 390, height: 844 } };
const pages = { en: '/', es: '/es/' };

async function capture(browser, device, viewport, lang, path) {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  page.setDefaultTimeout(10_000);
  const file = (name) => `${out}/${device}-${lang}${name}.jpg`;
  const check = (name, value) => page.locator(`input[name="${name}"][value="${value}"]`).check();
  await page.goto(base + path);
  // Load lazy images before capturing.
  for (const image of await page.locator('img').all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate((img) => img.decode());
  }
  // The form loads once it scrolls into view.
  await page.locator('#order').scrollIntoViewIfNeeded();
  await page.locator('form[data-ready]').waitFor();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: file(''), fullPage: true, quality: 80 });
  // PAGES_ONLY=1 skips the panel and form steps.
  if (process.env.PAGES_ONLY) return page.close();

  await page.locator('[data-flavor-trigger="red-velvet"]').click();
  const dialog = page.locator('dialog');
  for (const image of await dialog.locator('img').all()) await image.evaluate((i) => i.decode());
  // Let the dialog grow to its content so the whole panel is captured.
  await page.setViewportSize({ width: viewport.width, height: device === 'mobile' ? 1700 : 1500 });
  await dialog.screenshot({ path: file('-panel'), quality: 80 });
  await page.keyboard.press('Escape');
  await page.setViewportSize(viewport);

  const card = page.locator('#order > div');
  const shot = (name) => card.screenshot({ path: file(name), quality: 80 });
  const next = () => page.locator('#order button[type="submit"]').click();
  await check('orderType', 'custom-cake');
  await shot('-step1');
  await next();
  await check('tiers', '2');
  await shot('-step2');
  await next();
  await check('cakeFlavor', 'red-velvet');
  await shot('-step3');
  await next();
  await page.locator('#date').fill('2030-06-15');
  await check('fulfillment', 'pickup');
  await shot('-step4');
  await next();
  await shot('-step5');
  await next();
  await page.locator('#fullName').fill('Jane Doe');
  await page.locator('#phone').pressSequentially('7815550123');
  await page.locator('#email').fill('jane@example.com');
  await page.locator('input[name="deposit"]').check();
  await shot('-step6');
  await next();
  await page.locator('#order [role="status"]').waitFor();
  await shot('-success');
  await page.close();
}

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
await Promise.all(
  Object.entries(viewports).flatMap(([device, viewport]) =>
    Object.entries(pages).map(([lang, path]) => capture(browser, device, viewport, lang, path)),
  ),
);
await browser.close();
