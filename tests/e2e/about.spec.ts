import { expect, test } from '@playwright/test';

test('en: thank-you note, word for word', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#about');
  await expect(section.getByRole('heading')).toHaveText('A Sweet Thank You');
  await expect(section.locator('p')).toHaveText([
    'Thank you for choosing Angelic Creations Pastry.',
    'Every dessert is handcrafted with love, care, and the finest ingredients to make your celebration truly unforgettable.',
    'It is our pleasure to be part of your special moments.',
    /With love,\s*Angelic Creations Pastry/,
  ]);
});

test('es: Spanish note', async ({ page }) => {
  await page.goto('/es/');
  await expect(page.locator('#about h2')).toHaveText('Un dulce agradecimiento');
});
