import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { business } from '../../src/config/business';
import { GET } from '../../src/pages/favicon.svg';
import { faviconColors, faviconSvg } from '../../src/lib/favicon';

describe('favicon', () => {
  it('draws the A.C initials from the business config', async () => {
    expect(business.wordmark.initials).toBe('A.C');
    const served = await (await GET({} as never)).text();
    expect(served).toBe(faviconSvg('A.C'));
    expect(served).toContain('<title>A.C</title>');
    expect(served.match(/<path /g)).toHaveLength(3);
    expect(served).not.toBe(faviconSvg('OV'));
  });

  it('uses the cream and cocoa from the palette', () => {
    const css = readFileSync('src/styles/global.css', 'utf8');
    expect(css).toContain(`--color-cream: ${faviconColors.background};`);
    expect(css).toContain(`--color-cocoa: ${faviconColors.text};`);
  });
});
