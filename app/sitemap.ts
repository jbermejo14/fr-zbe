import type { MetadataRoute } from 'next';
import { CRITAIR_PAGES_PATH, critairPages, critairPagesBuildYear } from '@/lib/critair-pages';
import { absoluteUrl } from '@/lib/site';
import { ZFE_CITIES } from '@/lib/zfe-cities';

// Exportación estática: el sitemap se genera en el build.
export const dynamic = 'force-static';

const SITEMAP_HOME_PRIORITY = 1.0;
const SITEMAP_CITY_PRIORITY = 0.8;
const SITEMAP_CRITAIR_INDEX_PRIORITY = 0.7;
const SITEMAP_CRITAIR_PAGE_PRIORITY = 0.6;

/** La portada, las fichas de ciudad y las páginas Crit'Air; las páginas legales quedan fuera (noindex). */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const cityRoutes: MetadataRoute.Sitemap = ZFE_CITIES.map((city) => ({
    url: absoluteUrl(`/${city.slug}`),
    lastModified,
    changeFrequency: 'weekly',
    priority: SITEMAP_CITY_PRIORITY,
  }));
  const critairRoutes: MetadataRoute.Sitemap = critairPages(critairPagesBuildYear(lastModified)).map((page) => ({
    url: absoluteUrl(`${CRITAIR_PAGES_PATH}/${page.slug}`),
    lastModified,
    changeFrequency: 'weekly',
    priority: SITEMAP_CRITAIR_PAGE_PRIORITY,
  }));
  return [
    { url: absoluteUrl('/'), lastModified, changeFrequency: 'daily', priority: SITEMAP_HOME_PRIORITY },
    ...cityRoutes,
    {
      url: absoluteUrl(CRITAIR_PAGES_PATH),
      lastModified,
      changeFrequency: 'weekly',
      priority: SITEMAP_CRITAIR_INDEX_PRIORITY,
    },
    ...critairRoutes,
  ];
}
