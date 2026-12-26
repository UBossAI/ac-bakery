import { expect, test } from '@playwright/test';

test('en: six flavors with her names and descriptions, in order', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#flavors');
  await expect(section.getByRole('heading', { level: 2 })).toHaveText('CAKE FLAVORS');
  await expect(section.getByRole('heading', { level: 3 })).toHaveText([
    'RED VELVET CAKE',
    'STRAWBERRY SHORTCAKE',
    'CHOCOLATE CAKE',
    'TIRAMISU CAKE',
    'CARROT CAKE',
    'TRES LECHES CAKE',
  ]);
  await expect(section.locator('li p')).toHaveText([
    'Moist red velvet cake with cream cheese frosting.',
    'Soft vanilla cake layered with fresh strawberries and silky vanilla buttercream.',
    'Rich chocolate cake layered with silky chocolate buttercream, finished with chocolate shavings.',
    'Classic tiramisu cake layered with espresso-soaked sponge, silky mascarpone buttercream, and a dusting of cocoa.',
    'Moist carrot cake with cream cheese buttercream and walnuts.',
    'Tres leches sponge cake layers with velvety buttercream and vibrant assortment of fresh red fruits.',
  ]);
  await expect(section.getByRole('img')).toHaveCount(6);
});

test('es: Spanish flavor names', async ({ page }) => {
  await page.goto('/es/');
  await expect(page.locator('#flavors h3')).toHaveCount(6);
  await expect(page.locator('#flavors h3').nth(4)).toHaveText('PASTEL DE ZANAHORIA');
});
