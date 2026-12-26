import { allowedCrawlers, linkPreviewBots } from '../config/seo';

/**
 * Link-preview bots may always read the page, so a shared link shows its card. Search crawlers
 * are let in only in production. Everything else is disallowed.
 */
export function robotsTxt(production: boolean, sitemapUrl: string): string {
  const allowed = [...(production ? allowedCrawlers : []), ...linkPreviewBots];
  const groups = [
    ...allowed.map((agent) => `User-agent: ${agent}\nAllow: /\n`),
    'User-agent: *\nDisallow: /\n',
  ].join('\n');
  return production ? `${groups}\nSitemap: ${sitemapUrl}\n` : groups;
}
