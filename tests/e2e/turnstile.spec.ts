/**
 * The security check, against builds made with Cloudflare's test keys, served from disk. Most tests
 * replace Cloudflare's script to control each case. The last group loads the real one.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { extname, join } from 'node:path';
import { builds } from './build-turnstile';
import { languages } from './helpers';

const site = 'http://turnstile.test';
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
};

/** Stands in for api.js: a button that hands out numbered tokens. */
const fakeApi = `window.turnstile = {
  count: 0,
  render(el, options) {
    this.options = options;
    el.innerHTML = '<button type="button">Verify</button>';
    el.firstChild.onclick = () => options.callback('token-' + ++this.count);
    return 'widget';
  },
  // Like a managed widget that passes on its own: a reset hands out the next token at once.
  reset() {
    this.resets = (this.resets || 0) + 1;
    setTimeout(() => this.options.callback('token-' + ++this.count), 50);
  },
  remove() {},
};`;

async function openContactStep(
  page: Page,
  path: string,
  statuses: number[] = [200],
  script: { blocked?: boolean; stalled?: boolean; real?: boolean } = {},
  outDir = builds.passes.outDir,
) {
  const posts: string[] = [];
  const scripts: string[] = [];
  await page.route(`${site}/**`, (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/test-order') {
      posts.push(route.request().postData() ?? '');
      return route.fulfill({ status: statuses.shift() ?? 200, body: '{}' });
    }
    const file = join(outDir, pathname.endsWith('/') ? `${pathname}index.html` : pathname);
    return route.fulfill({ path: file, contentType: types[extname(file)] });
  });
  await page.route('https://challenges.cloudflare.com/**', (route) => {
    if (script.blocked) return route.abort();
    if (script.stalled) return; // never answered
    scripts.push(route.request().url());
    if (script.real) return route.continue();
    return route.fulfill({ contentType: 'text/javascript', body: fakeApi });
  });

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${site}${path}`);
  await page.locator('#order').scrollIntoViewIfNeeded();
  await page.locator('form[data-ready]').waitFor();
  const next = () => page.locator('#order button[type="submit"]').click();
  await page.locator('input[name="orderType"][value="custom-cake"]').check();
  await next();
  await next();
  await page.locator('input[name="cakeFlavor"][value="carrot"]').check();
  await next();
  await page.locator('#date').fill('2030-06-15');
  await page.locator('input[name="fulfillment"][value="pickup"]').check();
  await next();
  expect(scripts, 'nothing from Cloudflare before the contact step').toEqual([]);
  await next();
  await page.locator('#fullName').fill('Jane Doe');
  await page.locator('#phone').fill('(781) 555-0123');
  await page.locator('#email').fill('jane@example.com');
  await page.locator('input[name="deposit"]').check();
  return { next, posts, scripts };
}

const verify = (page: Page) => page.locator('[data-turnstile] button').click();
const success = (page: Page) => page.locator('#order [role="status"]');

for (const { lang, path } of languages) {
  const copy =
    lang === 'en'
      ? { wait: /still running/, failed: /could not complete/ }
      : { wait: /todavía está en curso/, failed: /No pudimos completar/ };

  test(`${lang}: waits for a token, then sends it as cf-turnstile-response`, async ({ page }) => {
    const { next, posts, scripts } = await openContactStep(page, path);
    await next();
    await expect(page.locator('#order').getByText(copy.wait)).toBeVisible();
    expect(posts).toEqual([]);

    await verify(page);
    await next();
    await expect(success(page)).toBeVisible();
    expect(posts).toHaveLength(1);
    expect(posts[0]).toContain('name="cf-turnstile-response"\r\n\r\ntoken-1');
    expect(scripts).toHaveLength(1);
    expect(await page.evaluate('window.turnstile.options.language')).toBe(lang);
  });

  test(`${lang}: a refused token gives a retry message and keeps the answers`, async ({ page }) => {
    const { next, posts } = await openContactStep(page, path, [403, 200]);
    await verify(page);
    await next();
    await expect(page.locator('#order').getByText(copy.failed)).toBeVisible();
    // The fresh token must not wipe the message before it can be read.
    await page.waitForFunction('window.turnstile.count === 2');
    await expect(page.locator('#order').getByText(copy.failed)).toBeVisible();
    await expect(page.locator('#fullName')).toHaveValue('Jane Doe');
    expect(await page.evaluate('window.turnstile.resets')).toBe(1);

    const { violations } = await new AxeBuilder({ page })
      .include('#order')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
    await next();
    await expect(success(page)).toBeVisible();
    expect(posts[1]).toContain('token-2');
  });
}

test('a blocked script shows the message and can be retried', async ({ page }) => {
  const script = { blocked: true };
  const { posts } = await openContactStep(page, '/', [200], script);
  await expect(page.locator('#order').getByText(/could not complete/)).toBeVisible();
  script.blocked = false;
  const retry = page.getByRole('button', { name: 'Try the check again' });
  expect((await retry.boundingBox())!.height).toBeGreaterThanOrEqual(43.9);
  await retry.click();
  await expect(page.locator('[data-turnstile] button')).toBeVisible();
  expect(posts).toEqual([]);
});

test('a stalled script gives up and offers a retry', async ({ page }) => {
  await page.clock.install();
  // Registered first, so the request is left hanging instead of being answered.
  const { posts } = await openContactStep(page, '/', [200], { stalled: true });
  const retry = page.getByRole('button', { name: 'Try the check again' });
  await expect(retry).toBeHidden();
  await page.clock.fastForward(16_000);
  await expect(retry).toBeVisible();
  await expect(page.locator('#order').getByText(/could not complete/)).toBeVisible();
  expect(posts).toEqual([]);
});

test.describe("with Cloudflare's script and test keys", () => {
  const real = { real: true };

  test('the always-pass key yields a token that is sent', async ({ page }) => {
    const { next, posts } = await openContactStep(page, '/', [200], real);
    // Cloudflare's test keys always hand out this dummy token.
    await expect(async () => {
      await next();
      expect(posts).toHaveLength(1);
    }).toPass();
    expect(posts[0]).toContain('name="cf-turnstile-response"\r\n\r\nXXXX.DUMMY.TOKEN.XXXX');
    await expect(success(page)).toBeVisible();
  });

  for (const { lang, path } of languages) {
    test(`${lang}: the always-fail key shows the retry message`, async ({ page }) => {
      const { next, posts } = await openContactStep(page, path, [200], real, builds.fails.outDir);
      const message = lang === 'en' ? /could not complete/ : /No pudimos completar/;
      await expect(page.locator('#order').getByText(message)).toBeVisible();
      await expect(page.locator('#order [role="group"] > button')).toBeVisible();
      await next();
      expect(posts).toEqual([]);
      await expect(page.locator('#fullName')).toHaveValue('Jane Doe');

      const { violations } = await new AxeBuilder({ page })
        .include('#order')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations.map((v) => v.id)).toEqual([]);
    });
  }
});
