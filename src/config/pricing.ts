import type { PackageId, SizeInches } from './menu';

/** One switch to hide every cake estimate. Package prices are hers and always show. */
export const showEstimates = true;

// OWNER PRICES from Canva
export const packagePricing: Record<PackageId, { pieces: number; price: number }> = {
  small: { pieces: 50, price: 120 },
  medium: { pieces: 100, price: 230 },
  large: { pieces: 150, price: 335 },
};

// EXAMPLE PRICES — CONFIRM WITH OWNER.
// A.C Bakery & Sweets does not publish cake prices. These are placeholder "starting from"
// numbers for the demo, based on published Boston / Massachusetts area bakery prices:
// - Petite Sakura Bakery, Boston (https://petitesakura.com/custom-birthday-cakes/):
//   custom cakes start at $135; 6" three layers $135; 8.5" three layers $155; 10" three layers $200.
// - The Icing On The Cake, Newton MA (https://theicingonthecake.com/size-pricing/):
//   8" from $75; 10" from $83; 12" from $98.
// - Atlantic Baking Co. (https://atlanticbakingco.com/cakes/signature-cakes/):
//   signature cakes 6" $45; 8" $65; 10" $95; 12" $124.
// - Local Home Bakery (https://www.localhomebakery.com/pricing):
//   6" $65; 8" $85; two-tier 6"+8" from $150; three-tier 6"+8"+10" from $200.

/** Single tier, double stack. */
export const singleTierFrom: Record<SizeInches, number> = { 6: 75, 8: 95, 10: 125, 12: 160 };

export const tripleStackAddOn: Record<SizeInches, number> = { 6: 15, 8: 20, 10: 25, 12: 30 };

export const tieredFrom = [
  { sizes: [6, 8], price: 190 },
  { sizes: [8, 10], price: 240 },
  { sizes: [10, 12], price: 300 },
  { sizes: [6, 8, 10], price: 330 },
  { sizes: [8, 10, 12], price: 430 },
] as const;
