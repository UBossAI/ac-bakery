import { singleTierFrom, tieredFrom, tripleStackAddOn } from '../../config/pricing';
import { servingsBySize, tripleStackServingsMultiplier } from '../../config/servings';
import type { SizeInches } from '../../config/menu';
import type { Stack, Tiers } from './state';

/** Size combinations offered for a tier count, smallest first. */
export function sizeOptions(tiers: Tiers): SizeInches[][] {
  if (tiers === 1) return [[6], [8], [10], [12]];
  return tieredFrom.filter((t) => t.sizes.length === tiers).map((t) => [...t.sizes]);
}

export function servings(sizes: SizeInches[], stack: Stack): { min: number; max: number } {
  const factor = stack === 'triple' ? tripleStackServingsMultiplier : 1;
  const sum = (kind: 'party' | 'wedding') =>
    Math.round(sizes.reduce((total, size) => total + servingsBySize[size][kind], 0) * factor);
  return { min: sum('party'), max: sum('wedding') };
}

/** Example "from" price. The triple stack add-on applies to every tier. */
export function fromPrice(sizes: SizeInches[], stack: Stack): number | null {
  const [first] = sizes;
  const base =
    sizes.length === 1 && first
      ? singleTierFrom[first]
      : tieredFrom.find((t) => t.sizes.join() === sizes.join())?.price;
  if (base === undefined) return null;
  const addOn =
    stack === 'triple' ? sizes.reduce((total, size) => total + tripleStackAddOn[size], 0) : 0;
  return base + addOn;
}
