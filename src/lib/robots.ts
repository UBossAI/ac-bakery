import { allowedCrawlers } from '../config/seo';

export function robotsTxt(production: boolean, sitemapUrl: string): string {
  if (!production) return 'User-agent: *\nDisallow: /\n';
  const groups = allowedCrawlers.map((agent) => `User-agent: ${agent}\nAllow: /\n`);
  return `${groups.join('\n')}\nSitemap: ${sitemapUrl}\n`;
}
