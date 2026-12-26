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
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('User-agent: facebookexternalhit\nAllow: /\n');
  expect(robots).toMatch(/User-agent: \*\nDisallow: \/\n$/);
  expect(robots).not.toContain('Googlebot');
  expect((await request.get('/sitemap-index.xml')).ok()).toBe(true);
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  expect(sitemap).toContain('hreflang="es"');
});

test('llms.txt is served as text, with an H1 and links that resolve', async ({ request }) => {
  const response = await request.get('/llms.txt');
  expect(response.headers()['content-type']).toMatch(/^text\/(plain|markdown)/);
  const text = await response.text();
  expect(text).not.toContain('<html');
  expect(text).toMatch(/^# .+/);
  expect(text.length).toBeGreaterThan(50);

  const links = [...text.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map((match) => match[1]!);
  expect(links.length).toBeGreaterThan(0);
  for (const link of new Set(links)) {
    const page = await request.get(`/${link}`);
    expect(page.headers()['content-type']).toMatch(/^text\/markdown/);
    expect(await page.text()).toMatch(/^# /);
  }
});

for (const { lang, path } of languages) {
  test(`${lang}: head points to llms.txt and the markdown page`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('link[rel="describedby"]')).toHaveAttribute('href', '/llms.txt');
    await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute(
      'href',
      `${path}index.md`,
    );
  });
}
