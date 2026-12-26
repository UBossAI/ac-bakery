/** Full-page screenshots for review. Run `npm run build` and `npm run preview` first. */
import { chromium } from '@playwright/test';

const out = process.argv[2] ?? 'docs/screenshots/pr1';
const viewports = { desktop: { width: 1280, height: 800 }, mobile: { width: 390, height: 844 } };
const pages = { en: '/', es: '/es/' };

const browser = await chromium.launch();
await Promise.all(
  Object.entries(viewports).flatMap(([device, viewport]) =>
    Object.entries(pages).map(async ([lang, path]) => {
      const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
      await page.goto(`http://127.0.0.1:${process.env.E2E_PORT ?? '4321'}${path}`);
      // Load lazy images before capturing.
      for (const image of await page.locator('img').all()) {
        await image.scrollIntoViewIfNeeded();
        await image.evaluate((img) => img.decode());
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${out}/${device}-${lang}.jpg`, fullPage: true, quality: 80 });
      await page.close();
    }),
  ),
);
await browser.close();
