/** Prices are written the way her menu writes them, in both languages: $120.00 */
export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
