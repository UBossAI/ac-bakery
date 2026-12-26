/** Her menu as stable IDs. Visible text lives in src/i18n under `<group>.<id>`. */
import type { PhotoId } from './photos';

export const cakeFlavors = [
  'red-velvet',
  'strawberry-shortcake',
  'chocolate',
  'tiramisu',
  'carrot',
  'tres-leches',
] as const;
export type CakeFlavorId = (typeof cakeFlavors)[number];

export const cakeFlavorPhotos: Record<CakeFlavorId, PhotoId> = {
  'red-velvet': 'red-velvet',
  'strawberry-shortcake': 'strawberry-shortcake',
  chocolate: 'chocolate',
  tiramisu: 'tiramisu',
  carrot: 'carrot',
  'tres-leches': 'tres-leches',
};

export const specialties = [
  'cheesecake',
  'tiramisu',
  'chocoflan',
  'caramel-flan',
  'carlota',
] as const;
export type SpecialtyId = (typeof specialties)[number];

/** Specialties left out here show a typographic card until she sends real photos. */
export const specialtyPhotos: Partial<Record<SpecialtyId, PhotoId>> = {
  cheesecake: 'cheesecake',
  tiramisu: 'tiramisu',
  chocoflan: 'chocoflan',
  'caramel-flan': 'caramel-flan',
  carlota: 'carlota',
};

export const specialtiesWithNote = ['cheesecake', 'carlota'] as const;

export const fillings = [
  'lotus',
  'cookies-and-cream',
  'ganache',
  'pistachio',
  'dulce-de-leche',
  'nutella',
  'cream-cheese',
  'pastry-cream',
  'mixed-berry',
] as const;

export const frostings = ['cream-cheese', 'buttercream'] as const;

export const sizes = [6, 8, 10, 12] as const;
export type SizeInches = (typeof sizes)[number];

export const moreFlavors = [
  'vanilla',
  'coffee',
  'funfetti',
  'coconut',
  'pistachio',
  'lemon',
  'beso-de-angel',
] as const;

export const miniDesserts = [
  'cheesecakes',
  'tiramisu-cups',
  'tres-leches-cups',
  'brownies',
  'cupcakes',
  'mousse-cups',
  'fruit-cups',
  'tarts',
  'cookies',
  'chocoflan',
] as const;

export const packages = ['small', 'medium', 'large'] as const;
export type PackageId = (typeof packages)[number];

export const strawberryFlavors = ['chocolate', 'pistachio', 'biscoff', 'dubai'] as const;

export const customerFields = ['full-name', 'phone', 'email'] as const;
export const eventFields = [
  'date',
  'fulfillment',
  'address',
  'type',
  'theme',
  'colors',
  'photo',
] as const;
export const paymentTerms = ['deposit', 'balance'] as const;
