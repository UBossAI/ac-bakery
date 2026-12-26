import { expect, test } from '@playwright/test';

test('en: fillings, frosting, size and more flavors', async ({ page }) => {
  await page.goto('/');
  const lists = page.locator('[data-section="extras"] ul');
  await expect(lists.nth(0).locator('li')).toHaveText([
    'Lotus butter',
    'Cookies and cream',
    'Chocolate ganache',
    'Pistachio cream',
    'Dulce de leche',
    'Nutella',
    'Cream cheese',
    'Pastry cream',
    'Mixed berry',
  ]);
  await expect(lists.nth(1).locator('li')).toHaveText(['Cream cheese', 'Butter cream']);
  await expect(lists.nth(2).locator('li')).toHaveText([
    '6 Inches',
    '8 Inches',
    '10 Inches',
    '12 Inches',
  ]);
  await expect(lists.nth(3).locator('li')).toHaveText([
    'Vanilla',
    'Coffee',
    'Funfetti',
    'Coconut',
    'Pistachio',
    'Lemon cake',
    'Beso de angel',
  ]);
});

test('es: Spanish headings', async ({ page }) => {
  await page.goto('/es/');
  await expect(page.locator('[data-section="extras"] h2')).toHaveText([
    'MÁS RELLENOS',
    'COBERTURA',
    'TAMAÑO',
    'MÁS SABORES',
  ]);
});
