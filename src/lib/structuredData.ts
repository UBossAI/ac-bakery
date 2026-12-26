/** schema.org Bakery. No address, phone, geo, ratings or reviews until they are confirmed. */
import { business } from '../config/business';
import { cakeFlavors, packages, specialties } from '../config/menu';
import { packagePricing } from '../config/pricing';
import { listPackagePricesInJsonLd } from '../config/seo';
import { t, type Lang } from '../i18n';

const section = (name: string, items: object[]) => ({
  '@type': 'MenuSection',
  name,
  hasMenuItem: items,
});
const item = (name: string, extra: object = {}) => ({ '@type': 'MenuItem', name, ...extra });

export function bakeryJsonLd(lang: Lang, url: string, image: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Bakery',
    name: business.name,
    url,
    image,
    servesCuisine: 'Bakery',
    availableLanguage: ['en', 'es'],
    ...(business.instagramUrl && { sameAs: [business.instagramUrl] }),
    hasMenu: {
      '@type': 'Menu',
      inLanguage: lang,
      hasMenuSection: [
        section(
          t(lang, 'flavors.heading'),
          cakeFlavors.map((id) =>
            item(t(lang, `flavor-title.${id}`), {
              description: t(lang, `flavor.${id}.description`),
            }),
          ),
        ),
        section(
          t(lang, 'specialties.heading'),
          specialties.map((id) => item(t(lang, `specialty.${id}.name`))),
        ),
        section(
          t(lang, 'table.package'),
          packages.map((id) =>
            item(
              `${t(lang, `package.${id}`)}: ${packagePricing[id].pieces} ${t(lang, 'package.unit')}`,
              listPackagePricesInJsonLd
                ? {
                    offers: {
                      '@type': 'Offer',
                      price: packagePricing[id].price,
                      priceCurrency: 'USD',
                    },
                  }
                : {},
            ),
          ),
        ),
        section(t(lang, 'type.chocolate-strawberries'), [item(t(lang, 'strawberry.chocolate'))]),
      ],
    },
  };
}

/** Safe to place inside a script tag. */
export const serializeJsonLd = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c');
