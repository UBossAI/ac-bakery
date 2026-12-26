/**
 * Every photo on the site. To swap in her real photos, add the file to src/assets/photos,
 * then change `file`, set `placeholder: false` and `source: 'owner photo'`.
 */
import type { MessageKey } from '../i18n';

interface PhotoEntry {
  file: string;
  altKey: MessageKey;
  usedIn: string;
  placeholder: boolean;
  source: 'generated placeholder' | 'owner photo';
}

const placeholder = (file: string, altKey: MessageKey, usedIn: string): PhotoEntry => ({
  file,
  altKey,
  usedIn,
  placeholder: true,
  source: 'generated placeholder',
});

export const photos = {
  hero: placeholder('hero-dessert-table-placeholder.jpg', 'alt.hero', 'Hero background'),
  'red-velvet': placeholder('red-velvet-cake-slice.jpg', 'alt.red-velvet', 'Cake flavors'),
  'strawberry-shortcake': placeholder(
    'strawberry-shortcake-slice.jpg',
    'alt.strawberry-shortcake',
    'Cake flavors',
  ),
  chocolate: placeholder('chocolate-cake-slice.jpg', 'alt.chocolate', 'Cake flavors'),
  tiramisu: placeholder('tiramisu-cake-slice.jpg', 'alt.tiramisu', 'Cake flavors, specialties'),
  carrot: placeholder('carrot-cake-slice.jpg', 'alt.carrot', 'Cake flavors'),
  'tres-leches': placeholder('tres-leches-cake-slice.jpg', 'alt.tres-leches', 'Cake flavors'),
  'dulce-de-leche': placeholder(
    'dulce-de-leche-caramel-still-life.jpg',
    'alt.dulce-de-leche',
    'Flavor panel (filling)',
  ),
  cocoa: placeholder('cocoa-and-ganache-still-life.jpg', 'alt.cocoa', 'Flavor panel'),
  pistachio: placeholder('pistachio-cream-still-life.jpg', 'alt.pistachio', 'Flavor panel'),
  coconut: placeholder('coconut-still-life.jpg', 'alt.coconut', 'Flavor panel'),
  coffee: placeholder('coffee-beans-and-mascarpone-still-life.jpg', 'alt.coffee', 'Flavor panel'),
  strawberries: placeholder(
    'chocolate-strawberries-box.jpg',
    'alt.strawberries',
    'Premium chocolate strawberries',
  ),
  'mini-desserts': placeholder(
    'mini-desserts-assortment.jpg',
    'alt.mini-desserts',
    'Mini desserts',
  ),
  cheesecake: placeholder('classic-cheesecake.jpg', 'alt.cheesecake', 'Specialties'),
  chocoflan: placeholder('chocoflan.jpg', 'alt.chocoflan', 'Specialties'),
  carlota: placeholder('carlota.jpg', 'alt.carlota', 'Specialties'),
  'caramel-flan': placeholder('classic-caramel-flan.jpg', 'alt.caramel-flan', 'Specialties'),
} satisfies Record<string, PhotoEntry>;

export type PhotoId = keyof typeof photos;
