import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { business } from '../config/business';
import { faviconSvg } from '../lib/favicon';

export const GET: APIRoute = async () => {
  const svg = faviconSvg(business.wordmark.initials, 180);
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
