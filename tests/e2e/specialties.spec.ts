import { expect, test } from '@playwright/test';

test('en: five specialties with her notes', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('[data-section="specialties"]');
  await expect(section.getByRole('heading', { level: 3 })).toHaveText([
    'CLASSIC CHEESECAKE',
    'TIRAMISU',
    'CHOCOFLAN',
    'CLASSIC CARAMEL FLAN',
    'CARLOTA',
  ]);
  await expect(section.getByText('Customize your cheesecake')).toBeVisible();
  await expect(section.getByText('Customize your carlota')).toBeVisible();
  // Cheesecake, chocoflan and carlota wait for her photos.
  await expect(section.locator('[data-photo-slot]')).toHaveCount(3);
});

test('es: Spanish specialties', async ({ page }) => {
  await page.goto('/es/');
  await expect(page.getByText('FLAN DE CARAMELO CLÁSICO')).toBeVisible();
  await expect(page.getByText('Personaliza tu carlota')).toBeVisible();
});
