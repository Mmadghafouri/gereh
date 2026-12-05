import { carpetIds, footerLinks } from '@gereh/shared';
import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site-url';

/** Every page: home, the inner pages, and the four carpets. The scratch pages under dev/ are left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...footerLinks.map((link) => link.href),
    ...carpetIds.map((id) => `/carpets/${id}`),
  ];
  return paths.map((path) => ({ url: new URL(path, siteUrl).href }));
}
