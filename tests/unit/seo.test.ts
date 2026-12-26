import { describe, expect, it } from 'vitest';
import { findIdentifiers, isForbiddenFile } from '../../scripts/check-secrets.mjs';
import { t } from '../../src/i18n';
import { llmsTxt } from '../../src/lib/llms';
import { pageMarkdown } from '../../src/lib/markdown';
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

  const previewBots = [
    'facebookexternalhit',
    'Facebot',
    'meta-externalagent',
    'Twitterbot',
    'Slackbot',
    'LinkedInBot',
    'WhatsApp',
    'TelegramBot',
    'Discordbot',
  ];
  const searchBots = ['Googlebot', 'OAI-SearchBot', 'PerplexityBot', 'Claude-SearchBot'];
  const allow = (agent: string) => `User-agent: ${agent}\nAllow: /\n`;
  const rest = 'User-agent: *\nDisallow: /\n';

  it('lets only link-preview bots into a preview', () => {
    expect(robotsTxt(false, 'x')).toBe([...previewBots.map(allow), rest].join('\n'));
  });

  it('disallows nothing in production and keeps the sitemap', () => {
    const sitemap = 'https://a.example/sitemap-index.xml';
    const live = robotsTxt(true, sitemap);
    const groups = [...searchBots, ...previewBots].map(allow).join('\n');
    expect(live).toBe(`${groups}\nSitemap: ${sitemap}\n`);
    expect(live).not.toContain('Disallow');
    expect(live).not.toContain('User-agent: *');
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
  const text = llmsTxt('https://a.example');
  const lines = text.split('\n');

  it('follows llmstxt.org: H1, blockquote, Base URL, then H2 link lists', () => {
    expect(text.length).toBeGreaterThan(50);
    expect(lines[0]).toBe('# A.C Bakery & Sweets');
    expect(lines[2]).toMatch(/^> /);
    expect(lines[4]).toBe('Base URL: https://a.example/');
    expect(lines.filter((line) => /^#{2,} /.test(line))).toEqual(['## Menu', '## Order']);
  });

  it('links to the markdown pages with relative [name](url): notes entries', () => {
    const links = lines.filter((line) => line.startsWith('- ['));
    expect(links).toHaveLength(4);
    for (const link of links) expect(link).toMatch(/^- \[[^\]]+\]\((es\/)?index\.md\): .+/);
  });
});

describe('markdown pages', () => {
  it.each(['en', 'es'] as const)('%s: has the menu, packages and deposit terms', (lang) => {
    const page = pageMarkdown(lang, 'https://a.example');
    expect(page.match(/^# /gm)).toHaveLength(1);
    expect(page).toContain(t(lang, 'flavor.carrot.description'));
    expect(page).toContain('$335.00');
    expect(page).toContain(t(lang, 'order.payment.deposit'));
    expect(page).toContain(t(lang, 'order.payment.balance'));
    expect(page).not.toMatch(/<[a-z]/i);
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
