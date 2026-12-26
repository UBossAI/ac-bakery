import { expect, test } from '@playwright/test';
import { business } from '../../src/config/business';
import { languages } from './helpers';

const sectionOrder = [
  'hero',
  'flavors',
  'specialties',
  'extras',
  'mini-desserts',
  'strawberries',
  'order',
  'about',
  'contact',
];

for (const { lang, path } of languages) {
  test(`${lang}: content rules`, async ({ page }) => {
    await page.goto(path);
    // The full markup, so alt text, labels and meta tags are checked too.
    const html = await page.content();

    expect(html).not.toMatch(/affordable|cheap|budget-friendly/i);
    expect(html).not.toMatch(/costumer|deserts|carro cake/i);
    expect(html).not.toMatch(/\p{Extended_Pictographic}|\p{Regional_Indicator}/u);
    if (!business.phone) expect(html).not.toContain('tel:');
    if (!business.email) expect(html).not.toContain('mailto:');
  });

  test(`${lang}: sections are in order`, async ({ page }) => {
    await page.goto(path);
    const ids = await page
      .locator('main > section')
      .evaluateAll((nodes) =>
        nodes.map((node) => node.id || node.getAttribute('data-section') || ''),
      );
    expect(ids).toEqual(sectionOrder);
  });
}
