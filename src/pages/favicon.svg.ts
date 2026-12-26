import type { APIRoute } from 'astro';
import { business } from '../config/business';
import { faviconSvg } from '../lib/favicon';

export const GET: APIRoute = () =>
  new Response(faviconSvg(business.wordmark.initials), {
    headers: { 'Content-Type': 'image/svg+xml' },
  });
