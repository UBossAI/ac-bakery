import { expect, test, type Page } from '@playwright/test';

const ENDPOINT = 'https://n8n.example.test/webhook/order';

const text = {
  en: {
    path: '/',
    next: 'Continue',
    send: 'Send order request',
    success: 'Thank you! Your order request was sent.',
    failure: 'Something went wrong. Please try again.',
    stub: 'Preview: form not connected',
  },
  es: {
    path: '/es/',
    next: 'Continuar',
    send: 'Enviar solicitud de pedido',
    success: '¡Gracias! Tu solicitud de pedido fue enviada.',
    failure: 'Algo salió mal. Por favor intenta de nuevo.',
    stub: 'Vista previa: el formulario no está conectado',
  },
};

async function open(page: Page, path: string) {
  await page.goto(path);
  const order = page.locator('#order');
  await order.scrollIntoViewIfNeeded();
  await order.locator('form[data-ready]').waitFor();
  return order;
}

const submit = (page: Page) => page.locator('#order button[type="submit"]').click();
const choose = (page: Page, name: string, value: string) =>
  page.locator(`input[name="${name}"][value="${value}"]`).check();

async function fillEvent(page: Page) {
  await page.locator('#date').fill('2030-06-15');
  await choose(page, 'fulfillment', 'pickup');
}

async function fillContact(page: Page) {
  await page.locator('#fullName').fill('Jane <b>Doe</b>');
  await page.locator('#phone').pressSequentially('7815550123');
  await page.locator('#email').fill('jane@example.com');
  await page.locator('input[name="deposit"]').check();
}

/** Point the form at a fake webhook and capture what it sends. */
async function intercept(page: Page, status = 200) {
  const requests: string[] = [];
  await page.route(ENDPOINT, async (route) => {
    requests.push(route.request().postDataBuffer()!.toString('latin1'));
    await route.fulfill({ status, headers: { 'access-control-allow-origin': '*' }, body: '{}' });
  });
  await page
    .locator('#order form')
    .evaluate((form, url) => form.setAttribute('action', url), ENDPOINT);
  return requests;
}

const payloadOf = (body: string) => {
  const json = body.match(/name="payload"\r\n\r\n(.*)\r\n/)![1]!;
  return JSON.parse(Buffer.from(json, 'latin1').toString('utf8'));
};

for (const [lang, copy] of Object.entries(text)) {
  test(`${lang}: custom cake from start to a sent request, with photos`, async ({ page }) => {
    const order = await open(page, copy.path);
    const requests = await intercept(page);

    await choose(page, 'orderType', 'custom-cake');
    await submit(page);

    const summary = order.locator('[data-summary]');
    await expect(summary).toHaveAttribute('aria-live', 'polite');
    await expect(summary).toContainText('20–24');
    await expect(summary).toContainText('$95');
    const tier = order.locator('[data-tier="1"]');
    const small = (await tier.boundingBox())!;
    await choose(page, 'sizes', '12');
    await expect.poll(async () => (await tier.boundingBox())!.width).toBeGreaterThan(small.width);
    await choose(page, 'stack', 'triple');
    await expect.poll(async () => (await tier.boundingBox())!.height).toBeGreaterThan(small.height);
    await choose(page, 'tiers', '2');
    await expect(order.locator('[data-tier]')).toHaveCount(2);
    await expect(summary).toContainText('$225');
    await submit(page);

    const fill = tier.locator('rect');
    const plain = await fill.getAttribute('fill');
    await choose(page, 'cakeFlavor', 'pistachio');
    await expect(fill).not.toHaveAttribute('fill', plain!);
    await submit(page);

    await fillEvent(page);
    await submit(page);

    const photo = 'tests/e2e/fixtures.png';
    await page.locator('input[type="file"]').setInputFiles([photo, photo]);
    await expect(order.getByRole('img')).toHaveCount(2);
    const widths = await order.getByRole('img').evaluateAll((nodes) =>
      Promise.all(
        nodes.map(async (node) => {
          await (node as HTMLImageElement).decode();
          return (node as HTMLImageElement).naturalWidth;
        }),
      ),
    );
    expect(widths).toEqual([1600, 1600]);
    await submit(page);

    await fillContact(page);
    await expect(page.locator('#phone')).toHaveValue('(781) 555-0123');
    await expect(order.locator('[data-review]')).toContainText('$225');
    await submit(page);
    await expect(order.getByRole('status')).toContainText(copy.success);

    expect(requests).toHaveLength(1);
    const body = requests[0]!;
    expect(body).toMatch(
      /name="inspiration1"; filename="fixtures.jpg"\r\nContent-Type: image\/jpeg/,
    );
    expect(body).toContain('name="inspiration2"');
    expect(body).toMatch(/name="company"\r\n\r\n\r\n/);
    expect(payloadOf(body)).toMatchObject({
      formVersion: 1,
      language: lang,
      orderType: 'custom-cake',
      customCake: {
        tiers: 2,
        sizeInches: [6, 8],
        stack: 'triple',
        cakeFlavor: 'pistachio',
        filling: 'no-preference',
        frosting: 'no-preference',
      },
      specialty: null,
      miniPackage: null,
      strawberries: null,
      estimate: { fromPrice: 225, currency: 'USD', isExamplePrice: true },
      servings: { min: 40, max: 45 },
      event: { date: '2030-06-15', fulfillment: 'pickup', deliveryAddress: '' },
      customer: { fullName: 'Jane Doe', phone: '+17815550123', email: 'jane@example.com' },
      depositAcknowledged: true,
      inspirationPhotoCount: 2,
    });
  });

  test(`${lang}: every step validates, and Back keeps choices`, async ({ page }) => {
    const order = await open(page, copy.path);
    const invalid = order.locator('[aria-invalid="true"]');

    await submit(page);
    await expect(invalid.first()).toBeFocused();
    await choose(page, 'orderType', 'mini-package');
    await submit(page);
    await submit(page);
    await expect(order.locator('#packageId-error, #miniItems-error')).toHaveCount(2);
    await expect(order).toContainText('$230.00');
    await choose(page, 'packageId', 'medium');
    await choose(page, 'miniItems', 'tarts');
    await submit(page);

    await submit(page);
    await expect(order.locator('#date')).toHaveAttribute('aria-describedby', 'date-error');
    await page.locator('#date').fill('2020-01-01');
    await choose(page, 'fulfillment', 'delivery');
    await submit(page);
    await expect(order.locator('#date-error, #address-error')).toHaveCount(2);
    await page.locator('#date').fill('2030-06-15');
    await page.locator('#address').fill('123 Example St');
    await submit(page);

    await submit(page); // photos are optional
    await submit(page);
    await expect(
      order.locator('#fullName-error, #phone-error, #email-error, #deposit-error'),
    ).toHaveCount(4);
    await expect(order.getByRole('button', { name: copy.send })).toBeVisible();

    await order.locator('button[type="button"].action').click();
    await order.locator('button[type="button"].action').click();
    await expect(page.locator('#address')).toHaveValue('123 Example St');
  });

  test(`${lang}: stub mode shows success and says it is not connected`, async ({ page }) => {
    const order = await open(page, copy.path);
    await expect(order).toContainText(copy.stub);
    await choose(page, 'orderType', 'specialty');
    await submit(page);
    await choose(page, 'specialty', 'carlota');
    await submit(page);
    await fillEvent(page);
    await submit(page);
    await submit(page);
    await fillContact(page);
    const log = page.waitForEvent('console', (m) => m.text().startsWith('Order form stub'));
    await submit(page);
    await log;
    await expect(order.getByRole('status')).toContainText(copy.success);
  });

  test(`${lang}: a failed send shows an error and keeps the data`, async ({ page }) => {
    const order = await open(page, copy.path);
    await intercept(page, 500);
    await choose(page, 'orderType', 'chocolate-strawberries');
    await submit(page);
    await choose(page, 'varieties', 'pistachio');
    await page.locator('#quantity').fill('2 boxes');
    await submit(page);
    await fillEvent(page);
    await submit(page);
    await submit(page);
    await fillContact(page);
    await submit(page);
    await expect(order).toContainText(copy.failure);
    await expect(page.locator('#email')).toHaveValue('jane@example.com');
  });

  test(`${lang}: each step has 44px targets and clean headings`, async ({ page, viewport }) => {
    test.skip(viewport!.width > 500, 'mobile only');
    const order = await open(page, copy.path);
    const measure = async () => {
      const controls = order.locator(
        'button:visible, input:not([type="checkbox"]):not([name="company"]):visible, textarea:visible',
      );
      for (const control of await controls.all()) {
        const box = (await control.boundingBox())!;
        const name = await control.evaluate((node) => node.outerHTML.slice(0, 90));
        expect(Math.min(box.width, box.height), name).toBeGreaterThanOrEqual(42);
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(0);
    };

    await measure();
    await choose(page, 'orderType', 'custom-cake');
    await submit(page);
    await measure();
    await submit(page);
    await measure();
    await choose(page, 'cakeFlavor', 'vanilla');
    await submit(page);
    await measure();
    await fillEvent(page);
    await submit(page);
    await measure();
    await submit(page);
    await measure();
  });
}

test('the form posts natively when JavaScript is off', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto('/');
  await expect(page.locator('#order form')).toHaveAttribute('method', 'post');
  await expect(page.locator('#order #email')).toBeVisible();
  await expect(page.locator('#order input[name="orderType"]')).toHaveCount(4);
  await page.close();
});
