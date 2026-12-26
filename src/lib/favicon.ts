/**
 * The favicon: her initials on cream. The letters are converted to paths because a favicon
 * cannot load web fonts.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { create, type Font } from 'fontkit';

/** Same values as the cream and cocoa tokens in src/styles/global.css. */
export const faviconColors = { background: '#f1eae0', text: '#3b2f2a' };

const fontFile = resolve(
  'node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2',
);

export function faviconSvg(initials: string, size = 64): string {
  const font = create(readFileSync(fontFile)) as Font;
  const { glyphs, positions } = font.layout(initials);

  let x = 0;
  const letters = glyphs.map((glyph, i) => {
    const path = `<path transform="translate(${x} 0)" d="${glyph.path.toSVG()}"/>`;
    x += positions[i]!.xAdvance;
    return path;
  });

  // Fit the word to 84% of the square and center it on the capital height.
  const scale = (64 * 0.84) / x;
  const left = (64 - x * scale) / 2;
  const baseline = (64 + font.capHeight * scale) / 2;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">`,
    `<title>${initials}</title>`,
    `<rect width="64" height="64" fill="${faviconColors.background}"/>`,
    // Font outlines point up, SVG points down, hence the negative y scale.
    `<g fill="${faviconColors.text}" transform="translate(${left} ${baseline}) scale(${scale} ${-scale})">`,
    ...letters,
    '</g></svg>',
  ].join('');
}
