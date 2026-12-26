/** /llms.txt in the llmstxt.org format, built from config and copy. */
import { business } from '../config/business';
import { cakeFlavors, packages, specialties } from '../config/menu';
import { t } from '../i18n';
import { absoluteUrl } from './site';

export function llmsTxt(site: URL | string): string {
  const link = (path: string) => absoluteUrl(path, site);
  const list = (keys: string[]) => keys.join(', ');

  return `# ${business.name}

> Custom cakes, specialties, mini dessert packages and chocolate-covered strawberries by ${business.signature}. Order requests in English and Spanish.

Cake flavors: ${list(cakeFlavors.map((id) => t('en', `flavor-title.${id}`)))}. Specialties: ${list(specialties.map((id) => t('en', `specialty.${id}.name`)))}. A 50% non-refundable deposit is required to secure an order.

## Menu
- [Our flavors](${link('/#flavors')}): Cake flavors, specialties, fillings, frosting, sizes.
- [Mini dessert packages](${link('/#mini-desserts')}): ${list(packages.map((id) => t('en', `package.${id}`).toLowerCase()))} packages.

## Order
- [Order form](${link('/#order')}): Guided order request.
- [Order form (Español)](${link('/es/#order')}): Solicitud de pedido en español.
`;
}
