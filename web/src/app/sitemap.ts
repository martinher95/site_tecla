import type { MetadataRoute } from 'next';
import { properties } from '@/content/properties';
import { site } from '@/content/site';
import { propertyPath } from '@/lib/property';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/imoveis/', ...properties.map(({ slug }) => propertyPath(slug)), '/privacidade/'];
  return paths.map((path) => ({ url: `${site.url}${path}` }));
}
