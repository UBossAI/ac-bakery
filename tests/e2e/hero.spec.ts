import { expect, test } from '@playwright/test';
import { languages } from './helpers';

const nav = {
  en: ['OUR FLAVORS', 'ORDER FORM', 'ABOUT US', 'CONTACT US'],
  es: ['NUESTROS SABORES', 'FORMULARIO DE PEDIDO', 'SOBRE NOSOTROS', 'CONTÁCTANOS'],
};

for (const { lang, path } of languages) {
  test(`${lang}: logo and nav are visible above the fold`, async ({ page }) => {
    await page.goto(path);
    const hero = page.locator('[data-section="hero"]');
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText(/A\.C Bakery & Sweets/);
    await expect(hero.getByText('BAKERY & SWEETS', { exact: true })).toBeInViewport({ ratio: 1 });

    const links = hero.getByRole('navigation').first().getByRole('link');
    await expect(links).toHaveText(nav[lang]);
    for (const link of await links.all()) await expect(link).toBeInViewport({ ratio: 1 });
  });
}
