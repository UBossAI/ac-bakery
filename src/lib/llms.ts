/** /llms.txt in the llmstxt.org v2.1 format, built from config and copy. */
import { business } from '../config/business';
import { cakeFlavors, packages, specialties } from '../config/menu';
import { t } from '../i18n';
import { markdownPaths } from './markdown';
import { absoluteUrl } from './site';

export function llmsTxt(site: URL | string): string {
  const list = (keys: string[]) => keys.join(', ');
  // Links are relative to the Base URL line, so they carry no leading slash.
  const en = markdownPaths.en.slice(1);
  const es = markdownPaths.es.slice(1);

  return `# ${business.name}

> Custom cakes, specialties, mini dessert packages and chocolate-covered strawberries by ${business.signature}. Order requests in English and Spanish.

Base URL: ${absoluteUrl('/', site)}

Cake flavors: ${list(cakeFlavors.map((id) => t('en', `flavor-title.${id}`)))}. Specialties: ${list(specialties.map((id) => t('en', `specialty.${id}.name`)))}. A 50% non-refundable deposit is required to secure an order.

## Menu
- [Our flavors](${en}): Cake flavors, specialties, fillings, frosting, sizes.
- [Mini dessert packages](${en}): ${list(packages.map((id) => t('en', `package.${id}`).toLowerCase()))} packages with pieces and prices.

## Order
- [Ordering and deposit](${en}): What the order form asks for and the payment terms.
- [Menú y pedidos (Español)](${es}): El menú y las condiciones de pedido en español.
`;
}
