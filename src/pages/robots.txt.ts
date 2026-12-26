import type { APIRoute } from 'astro';
import { robotsTxt } from '../lib/robots';
import { absoluteUrl, isProduction } from '../lib/site';

export const GET: APIRoute = ({ site }) =>
  new Response(
    robotsTxt(
      isProduction(import.meta.env.PUBLIC_SITE_ENV),
      absoluteUrl('/sitemap-index.xml', site!),
    ),
  );
