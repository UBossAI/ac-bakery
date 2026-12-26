/** WCAG 1.4.10: no sideways scrolling at 320 CSS pixels. */
import { expect, test } from '@playwright/test';
import { languages } from './helpers';

test.use({ viewport: { width: 320, height: 700 } });

for (const { lang, path } of languages) {
  test(`${lang}: fits a 320px screen`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  });
}
