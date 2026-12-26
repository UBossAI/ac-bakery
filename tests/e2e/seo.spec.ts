/** The build under test is a preview, so it must be closed to search engines. */
import { expect, test } from '@playwright/test';
import { languages } from './helpers';

for (const { lang, path } of languages) {
  test(`${lang}: title, canonical, hreflang, social tags and noindex`, async ({ page }) => {
    await page.goto(path);
    const attr = (selector: string, name = 'content') => page.locator(selector).getAttribute(name);

    await expect(page).toHaveTitle(/^A\.C Bakery & Sweets \| /);
    expect((await attr('meta[name="description"]'))!.length).toBeGreaterThan(50);
    expect(new URL((await attr('link[rel="canonical"]', 'href'))!).pathname).toBe(path);
    for (const code of ['en', 'es', 'x-default']) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${code}"]`)).toHaveCount(1);
    }
    expect(await attr('meta[property="og:locale"]')).toBe(lang === 'en' ? 'en_US' : 'es_US');
    expect(await attr('meta[property="og:image"]')).toMatch(/^https?:\/\/.+\.jpg$/);
    expect(await attr('meta[name="twitter:card"]')).toBe('summary_large_image');
    expect(await attr('meta[name="robots"]')).toBe('noindex, nofollow');

    const json = await page.locator('script[type="application/ld+json"]').textContent();
    const data = JSON.parse(json!);
    expect(data['@type']).toBe('Bakery');
    expect(data.address).toBeUndefined();
  });
}

test('robots.txt, sitemap and llms.txt are built', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
  expect((await request.get('/sitemap-index.xml')).ok()).toBe(true);
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  expect(sitemap).toContain('hreflang="es"');
  expect(await (await request.get('/llms.txt')).text()).toContain('## Order');
});
