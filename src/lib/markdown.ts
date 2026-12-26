/** Markdown version of the page, for /index.md and /es/index.md. Same config and copy as the HTML. */
import { business } from '../config/business';
import * as menu from '../config/menu';
import { packagePricing } from '../config/pricing';
import { paths, t, type Lang, type MessageKey } from '../i18n';
import { formatPrice } from './format';
import { absoluteUrl } from './site';

export const markdownPaths: Record<Lang, string> = { en: '/index.md', es: '/es/index.md' };

export function pageMarkdown(lang: Lang, site: URL | string): string {
  const say = (key: MessageKey) => t(lang, key);
  const bullets = (keys: MessageKey[]) => keys.map((key) => `- ${say(key)}`).join('\n');
  const section = (title: MessageKey, ...blocks: string[]) =>
    [`## ${say(title)}`, ...blocks].join('\n\n');

  const flavors = menu.cakeFlavors.map(
    (id) => `### ${say(`flavor.${id}.name`)}\n\n${say(`flavor.${id}.description`)}`,
  );
  const specialties = menu.specialties.map((id) => {
    const note = menu.specialtiesWithNote.find((withNote) => withNote === id);
    return `- ${say(`specialty.${id}.name`)}${note ? `: ${say(`specialty.${note}.note`)}` : ''}`;
  });
  const packageRows = menu.packages.map((id) => {
    const { pieces, price } = packagePricing[id];
    return `| ${say(`package.${id}`)} | ${pieces} ${say('package.unit')} | ${formatPrice(price)} |`;
  });

  const blocks = [
    `# ${business.name}`,
    `> ${say('meta.description')}`,
    section('flavors.heading', ...flavors),
    section('specialties.heading', specialties.join('\n')),
    section('fillings.heading', bullets(menu.fillings.map((id) => `filling.${id}` as const))),
    section('frosting.heading', bullets(menu.frostings.map((id) => `frosting.${id}` as const))),
    section('size.heading', bullets(menu.sizes.map((id) => `size.${id}` as const))),
    section('more.heading', bullets(menu.moreFlavors.map((id) => `more.${id}` as const))),
    section(
      'table.package',
      say('mini.heading'),
      bullets(menu.miniDesserts.map((id) => `mini.${id}` as const)),
      [
        `| ${say('table.package')} | ${say('table.pieces')} | ${say('table.price')} |`,
        '| --- | --- | --- |',
        ...packageRows,
      ].join('\n'),
    ),
    section(
      'strawberries.heading',
      bullets(menu.strawberryFlavors.map((id) => `strawberry.${id}` as const)),
      say('strawberries.includes'),
    ),
    section(
      'order.heading',
      `[${say('contact.order')}](${absoluteUrl(`${paths[lang]}#order`, site)})`,
      `### ${say('order.customer')}`,
      bullets(menu.customerFields.map((id) => `order.customer.${id}` as const)),
      `### ${say('order.event')}`,
      bullets(menu.eventFields.map((id) => `order.event.${id}` as const)),
      `### ${say('order.payment')}`,
      bullets(menu.paymentTerms.map((id) => `order.payment.${id}` as const)),
    ),
    section(
      'about.heading',
      say('about.thanks'),
      say('about.craft'),
      say('about.pleasure'),
      `${say('about.closing')}\n${business.signature}`,
    ),
  ];
  if (business.instagramUrl) {
    blocks.push(
      section('contact.heading', `[${business.instagramHandle}](${business.instagramUrl})`),
    );
  }
  return `${blocks.join('\n\n')}\n`;
}
