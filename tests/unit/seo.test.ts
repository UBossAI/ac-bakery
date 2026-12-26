import { describe, expect, it } from 'vitest';
import { findIdentifiers, isForbiddenFile } from '../../scripts/check-secrets.mjs';
import { llmsTxt } from '../../src/lib/llms';
import { robotsTxt } from '../../src/lib/robots';
import { isProduction } from '../../src/lib/site';
import { bakeryJsonLd, serializeJsonLd } from '../../src/lib/structuredData';

describe('preview protection', () => {
  it('treats everything but "production" as a preview', () => {
    expect([undefined, '', 'preview', 'production'].map(isProduction)).toEqual([
      false,
      false,
      false,
      true,
    ]);
  });

  it('disallows all on previews and names the crawlers in production', () => {
    expect(robotsTxt(false, 'x')).toBe('User-agent: *\nDisallow: /\n');
    const live = robotsTxt(true, 'https://a.example/sitemap-index.xml');
    for (const agent of ['Googlebot', 'OAI-SearchBot', 'PerplexityBot', 'Claude-SearchBot']) {
      expect(live).toContain(`User-agent: ${agent}\nAllow: /`);
    }
    expect(live).toContain('Sitemap: https://a.example/sitemap-index.xml');
    expect(live).not.toContain('Disallow');
  });
});

describe('structured data', () => {
  const data = bakeryJsonLd('en', 'https://a.example/', 'https://a.example/share.jpg');
  const json = serializeJsonLd(data);

  it('is a Bakery with her menu and no unconfirmed facts', () => {
    expect(JSON.parse(json)['@type']).toBe('Bakery');
    for (const key of ['address', 'telephone', 'geo', 'aggregateRating', 'review']) {
      expect(json).not.toContain(`"${key}"`);
    }
    expect(json).not.toContain('"price"');
    expect(data.hasMenu.hasMenuSection).toHaveLength(4);
  });

  it('cannot close its own script tag', () => {
    expect(serializeJsonLd({ name: '</script>' })).not.toContain('<');
  });
});

describe('llms.txt', () => {
  it('has an H1, a blockquote and H2 link lists', () => {
    const lines = llmsTxt('https://a.example').split('\n');
    expect(lines[0]).toBe('# A.C Bakery & Sweets');
    expect(lines[2]).toMatch(/^> /);
    expect(lines.filter((line) => line.startsWith('## '))).toEqual(['## Menu', '## Order']);
    expect(lines.filter((line) => line.startsWith('- ['))).toHaveLength(4);
  });
});

describe('secret check', () => {
  it('flags secret files but not the example env file', () => {
    const files = ['.env', 'a/.env.local', 'x.pem', 'x.key', '_source/a.jpg'];
    expect(files.filter(isForbiddenFile)).toEqual(files);
    expect(['.env.example', 'src/env.d.ts'].filter(isForbiddenFile)).toEqual([]);
  });

  it('finds private identifiers', () => {
    // Built from parts so this file does not trip secret scanners.
    expect(findIdentifiers(`https://n8n.example.com/${'webhook'}/order`)).toEqual(['webhook URL']);
    expect(findIdentifiers(`robg@${'uboss.ai'}`)).toEqual(['private email']);
    expect(findIdentifiers(`sk-${'a'.repeat(30)}`)).toEqual(['API key']);
    expect(findIdentifiers('https://www.instagram.com/angeliic.pastry/')).toEqual([]);
  });
});
