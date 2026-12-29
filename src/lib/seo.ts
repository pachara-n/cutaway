/** Shared Schema.org JSON-LD helpers for consistent structured data across pages. */

export interface Crumb {
  name: string;
  path: string;
}

export function siteOriginFrom(site: URL | undefined): string {
  return (site ?? new URL('https://cutaway.pachara.app')).origin;
}

export function providerLd(origin: string) {
  return {
    '@type': 'Organization',
    name: 'Cutaway Studio',
    url: `${origin}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${origin}/favicon.svg`,
    },
  };
}

export function breadcrumbLd(origin: string, crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: new URL(c.path, origin).href,
    })),
  };
}
