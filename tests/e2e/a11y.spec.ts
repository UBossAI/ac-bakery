/** WCAG 2.2 AA baseline. PR 3 adds the axe gate on top of this. */
import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { languages } from './helpers';

function luminance(rgb: number[]): number {
  const [r, g, b] = rgb.map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Lowest contrast of white text against any pixel behind the element. */
async function contrastWithWhite(page: Page, selector: string): Promise<number> {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw new Error(`Not visible: ${selector}`);
  // Hide the text and its shadow, so only the tinted photo is measured.
  await page.addStyleTag({ content: '[data-section="hero"] h1 { visibility: hidden; }' });
  const { data } = await sharp(await page.screenshot({ clip: box }))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let brightest = 0;
  for (let i = 0; i < data.length; i += 3) {
    brightest = Math.max(brightest, luminance([data[i]!, data[i + 1]!, data[i + 2]!]));
  }
  return 1.05 / (brightest + 0.05);
}

for (const { lang, path } of languages) {
  // Both wordmark lines are large text (24px or more), so the minimum is 3:1.
  for (const line of [1, 2]) {
    test(`${lang}: hero wordmark line ${line} has 3:1 contrast on the photo`, async ({ page }) => {
      await page.goto(path);
      await page
        .locator('[data-section="hero"] img')
        .evaluate((img: HTMLImageElement) => img.decode());
      const selector = `[data-section="hero"] h1 [aria-hidden] > span > span:nth-child(${line})`;
      const size = await page
        .locator(selector)
        .evaluate((node) => parseFloat(getComputedStyle(node).fontSize));
      expect(size).toBeGreaterThanOrEqual(24);
      expect(await contrastWithWhite(page, selector)).toBeGreaterThanOrEqual(3);
    });
  }

  test(`${lang}: every link and button shows a focus outline when tabbed to`, async ({ page }) => {
    await page.goto(path);
    await page.locator('html[data-flavor-panel]').waitFor();
    const count = await page.locator('a[href]:visible, button:visible').count();
    for (let i = 0; i < count; i++) {
      await page.keyboard.press('Tab');
      const focused = await page.evaluate(() => {
        const node = document.activeElement as HTMLElement;
        // Radio and checkbox cards draw the outline on their label.
        const style = getComputedStyle(node.closest('.choice') ?? node);
        return { name: node.outerHTML.slice(0, 80), outline: style.outlineStyle };
      });
      expect(focused.outline, focused.name).toBe('solid');
    }
  });

  test(`${lang}: tap targets are at least 44px`, async ({ page, viewport }) => {
    test.skip(viewport!.width > 500, 'mobile only');
    await page.goto(path);
    // The skip link only has a size once focused.
    await page.keyboard.press('Tab');
    for (const target of await page.locator('a[href]:visible, button:visible').all()) {
      const box = (await target.boundingBox())!;
      const name = await target.evaluate((node) => node.outerHTML.slice(0, 80));
      if (box.width <= 1) continue; // visually hidden skip link, after focus moves on
      expect(Math.min(box.width, box.height), name).toBeGreaterThanOrEqual(44);
    }
  });

  test(`${lang}: one h1 first, and no skipped heading levels`, async ({ page }) => {
    await page.goto(path);
    const levels = await page
      .locator('h1, h2, h3, h4, h5, h6')
      .evaluateAll((nodes) => nodes.map((node) => Number(node.tagName[1])));
    expect(levels[0]).toBe(1);
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    levels.slice(1).forEach((level, i) => expect(level - levels[i]!).toBeLessThanOrEqual(1));
  });

  test(`${lang}: images have alt text and SVGs are hidden`, async ({ page }) => {
    await page.goto(path);
    for (const image of await page.locator('img').all()) {
      await expect(image).toHaveAttribute('alt', /\S+\s+\S+/);
    }
    await expect(page.locator('svg:not([aria-hidden="true"])')).toHaveCount(0);
  });
}
