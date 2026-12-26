import type { CakeFlavorId } from './menu';
import type { PhotoId } from './photos';

/** Tile images in the flavor panel. Tile text lives in src/i18n under `panel.<flavor>.*`. */
export const panelImages: Record<
  CakeFlavorId,
  { taste: PhotoId; texture: PhotoId; pairs: PhotoId }
> = {
  'red-velvet': { taste: 'cocoa', texture: 'red-velvet', pairs: 'coffee' },
  'strawberry-shortcake': {
    taste: 'strawberry-shortcake',
    texture: 'strawberry-shortcake',
    pairs: 'strawberry-shortcake',
  },
  chocolate: { taste: 'cocoa', texture: 'chocolate', pairs: 'coffee' },
  tiramisu: { taste: 'coffee', texture: 'tiramisu', pairs: 'coffee' },
  carrot: { taste: 'carrot', texture: 'carrot', pairs: 'coffee' },
  'tres-leches': { taste: 'tres-leches', texture: 'tres-leches', pairs: 'coffee' },
};
