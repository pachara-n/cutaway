import type { APIRoute } from 'astro';
import { getCatalog } from '../lesson/catalog';
import { getPractice } from '../practice/catalog';
import { getSheets } from '../cheatsheets/catalog';
import { siteOriginFrom } from '../lib/seo';

interface Entry {
  path: string;
  priority: string;
  changefreq: 'weekly' | 'monthly';
}

const escapeXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = async ({ site }) => {
  const origin = siteOriginFrom(site);
  const lastmod = new Date().toISOString().split('T')[0];

  const entries: Entry[] = [
    { path: '/', priority: '1.0', changefreq: 'weekly' },
    { path: '/practice', priority: '0.8', changefreq: 'weekly' },
    { path: '/cheatsheets', priority: '0.85', changefreq: 'weekly' },
    { path: '/lab', priority: '0.8', changefreq: 'monthly' },
    { path: '/lab/page-load', priority: '0.8', changefreq: 'monthly' },
    { path: '/lab/frozen', priority: '0.8', changefreq: 'monthly' },
    { path: '/lab/growth', priority: '0.8', changefreq: 'monthly' },
    { path: '/lab/indexes', priority: '0.8', changefreq: 'monthly' },
    { path: '/lab/payment', priority: '0.8', changefreq: 'monthly' },
    { path: '/lab/retry', priority: '0.8', changefreq: 'monthly' },
    { path: '/lab/seats', priority: '0.8', changefreq: 'monthly' },
    { path: '/plan', priority: '0.8', changefreq: 'monthly' },
    { path: '/fix', priority: '0.8', changefreq: 'monthly' },
    { path: '/words', priority: '0.8', changefreq: 'monthly' },
    ...(await getCatalog()).flatMap((p) =>
      p.lessons.map((l) => ({ path: `/learn/${l.slug}`, priority: '0.9', changefreq: 'monthly' as const })),
    ),
    ...(await getPractice()).map((e) => ({
      path: `/practice/${e.set.id}`,
      priority: '0.7',
      changefreq: 'monthly' as const,
    })),
    ...(await getSheets()).map((s) => ({
      path: `/cheatsheets/${s.pillar.id}`,
      priority: '0.85',
      changefreq: 'monthly' as const,
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) =>
      `  <url><loc>${escapeXml(`${origin}${e.path}`)}</loc><lastmod>${lastmod}</lastmod><changefreq>${e.changefreq}</changefreq><priority>${e.priority}</priority></url>`,
  )
  .join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
