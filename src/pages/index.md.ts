import type { APIRoute } from 'astro';
import { pageMarkdown } from '../lib/markdown';

export const GET: APIRoute = ({ site }) =>
  new Response(pageMarkdown('en', site!), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
