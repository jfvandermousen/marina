import type { APIRoute } from 'astro';
import { EN_CONSTRUCTION } from '../config';
import { url } from '../lib/url';

export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL(url('sitemap-index.xml'), site).href;
  // En construction : pas de sitemap annoncé (les pages portent `noindex`).
  const corps = EN_CONSTRUCTION
    ? 'User-agent: *\nAllow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`;
  return new Response(corps, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
