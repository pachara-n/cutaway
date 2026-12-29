import type { APIRoute } from 'astro';
import { getCatalog } from '../lesson/catalog';
import { getPractice } from '../practice/catalog';
import { getSheets } from '../cheatsheets/catalog';

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL('https://cutaway.example')).origin;
  const paths = [
    '/', '/practice', '/cheatsheets',
    ...(await getCatalog()).flatMap((p) => p.lessons.map((l) => `/learn/${l.slug}`)),
    ...(await getPractice()).map((e) => `/practice/${e.set.id}`),
    ...(await getSheets()).map((s) => `/cheatsheets/${s.pillar.id}`),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
