/**
 * How a header link marks the current page. "page" when the visitor is on that page;
 * "true" for Collection on a carpet page, which belongs to the collection without being it.
 */
export function ariaCurrent(linkHref: string, pathname: string): 'page' | 'true' | undefined {
  if (pathname === linkHref) return 'page';
  if (linkHref === '/collection' && pathname.startsWith('/carpets/')) return 'true';
  return undefined;
}
