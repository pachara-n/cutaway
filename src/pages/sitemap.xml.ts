import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL('https://cutaway.dev')).toString().replace(/\/$/, '');
  const pillars = (await getCollection('pillars')).sort((a, b) => a.data.order - b.data.order);
  const lessons = await getCollection('lessons');
  const lastmod = new Date().toISOString().split('T')[0];

  const entries: Array<{ loc: string; priority: string; changefreq: string }> = [
    { loc: `${origin}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${origin}/curriculum`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${origin}/practice`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${origin}/cheatsheets`, priority: '0.8', changefreq: 'monthly' },
    ...pillars.map((p) => ({
      loc: `${origin}/curriculum/${p.data.slug}`,
      priority: '0.8',
      changefreq: 'weekly',
    })),
    ...lessons.map((l) => ({
      loc: `${origin}/learn/${l.id}`,
      priority: '0.85',
      changefreq: 'monthly',
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <url>
    <loc>${e.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
