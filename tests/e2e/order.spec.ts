import { expect, test } from '@playwright/test';

test('en: her order form fields and payment terms', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#order');
  await expect(section.getByRole('heading', { level: 3 })).toHaveText([
    'CUSTOMER INFORMATION',
    'EVENT INFORMATION',
    'PAYMENT',
  ]);
  await expect(section.locator('li')).toHaveText([
    'full name',
    'phone number',
    'email',
    'event date',
    'pickup or delivery',
    'delivery address',
    'event type',
    'theme',
    'colors',
    'inspiration photo',
    'A 50% - non-refundable deposit is required to secure your order.',
    'The remaining balance must be paid one day before delivery or collection of the order.',
  ]);
});

test('es: Spanish order form', async ({ page }) => {
  await page.goto('/es/');
  await expect(page.locator('#order h3').first()).toHaveText('INFORMACIÓN DEL CLIENTE');
});
