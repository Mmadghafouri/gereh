import type { Lang } from '@gereh/shared';

/** A page's address in `lang`: English pages keep the site's addresses, Persian ones are under /fa. */
export function pathIn(lang: Lang, path: string): string {
  if (lang === 'en' || !path.startsWith('/')) return path;
  return path === '/' ? '/fa' : `/fa${path}`;
}

/** The English address of a page in either language: /fa/collection becomes /collection. */
export function englishPath(path: string): string {
  if (path === '/fa') return '/';
  return path.startsWith('/fa/') ? path.slice('/fa'.length) : path;
}
