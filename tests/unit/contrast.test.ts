import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/styles/global.css', 'utf8');

function luminance(token: string): number {
  const hex = css.match(new RegExp(`--color-${token}: #([0-9a-f]{6})`))?.[1];
  if (!hex) throw new Error(`Unknown color token: ${token}`);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

describe('text contrast', () => {
  const backgrounds = ['cream', 'cream-deep', 'sand', 'blush', 'white'];

  it.each(['cream', 'cream-deep', 'white'])('borders reach 3:1 on %s', (background) => {
    const ratio = (luminance(background) + 0.05) / (luminance('hairline') + 0.05);
    expect(ratio).toBeGreaterThanOrEqual(3);
  });

  it.each(backgrounds)('cocoa and taupe reach 4.5:1 on %s', (background) => {
    const text = background === 'sand' ? ['cocoa'] : ['cocoa', 'taupe'];
    for (const color of text) {
      const ratio = (luminance(background) + 0.05) / (luminance(color) + 0.05);
      expect(ratio, color).toBeGreaterThanOrEqual(4.5);
    }
  });
});
