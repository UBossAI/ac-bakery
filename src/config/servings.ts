import type { SizeInches } from './menu';

// DEFAULT SERVINGS — CONFIRM WITH OWNER.
// Sources: commonly published round cake serving charts.
// - Confita, "Cake serving chart" (https://confita.app/blog/cake-serving-chart/):
//   party slices about 1.5x2 in, wedding slices about 1x2 in, cakes 3-6 in tall:
//   6" 12 party / 12 wedding; 8" 20 / 24; 10" 28 / 38; 12" 40 / 56.
// - PastryWiz, "Cake Servings Chart" (https://www.pastrywiz.com/cake-cutting-guide/):
//   6" 8 party / 12 wedding; 8" 14 / 24; 10" 28 / 38; 12" 40 / 56.
// Charts assume a standard 2-3 layer cake. Servings are counted by slice area, so a taller
// triple stack does not reliably feed more people. The demo still shows more servings for a
// triple stack (multiplier below) because the brief asked for "taller cakes, more servings";
// the owner decides whether that is true for her cakes.
export const servingsBySize: Record<SizeInches, { party: number; wedding: number }> = {
  6: { party: 12, wedding: 12 },
  8: { party: 20, wedding: 24 },
  10: { party: 28, wedding: 38 },
  12: { party: 40, wedding: 56 },
};

export const tripleStackServingsMultiplier = 1.25; // TODO: owner confirms
