import type { APIRoute } from 'astro';
import { siteOriginFrom } from '../lib/seo';

export const GET: APIRoute = ({ site }) => {
  const origin = siteOriginFrom(site);
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
