import { allowedCrawlers, linkPreviewBots } from '../config/seo';

const allow = (agent: string) => `User-agent: ${agent}\nAllow: /\n`;

/**
 * Production is open to every crawler: the named ones are listed and nothing is disallowed.
 * A preview lets in only the link-preview bots, so a shared link still shows its card.
 */
export function robotsTxt(production: boolean, sitemapUrl: string): string {
  if (production) {
    const named = [...allowedCrawlers, ...linkPreviewBots].map(allow).join('\n');
    return `${named}\nSitemap: ${sitemapUrl}\n`;
  }
  return [...linkPreviewBots.map(allow), 'User-agent: *\nDisallow: /\n'].join('\n');
}
