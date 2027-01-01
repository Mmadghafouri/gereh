import { carpetIds, footerLinks, langs } from '@gereh/shared';
import type { MetadataRoute } from 'next';
import { pathIn } from '@/lib/paths';
import { siteUrl } from '@/lib/site-url';

/**
 * Every page in both languages: home, the inner pages and the four carpets, each naming its copy
 * in the other language. The scratch pages under dev/ are left out.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...footerLinks.en.map((link) => link.href),
    ...carpetIds.map((id) => `/carpets/${id}`),
  ];
  const url = (lang: (typeof langs)[number], path: string) =>
    new URL(pathIn(lang, path), siteUrl).href;
  return langs.flatMap((lang) =>
    paths.map((path) => ({
      url: url(lang, path),
      alternates: { languages: Object.fromEntries(langs.map((l) => [l, url(l, path)])) },
    })),
  );
}
