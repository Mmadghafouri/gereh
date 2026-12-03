import { brand } from '@gereh/shared';
import Link from 'next/link';
import { NavLinks } from './nav-links';

/** The inner pages' header: the brand, then the five pages. The home page has its own. */
export function SiteHeader() {
  return (
    <header className="wrap flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 py-[1.6rem]">
      <Link className="brand" href="/">
        {brand}
      </Link>
      <NavLinks />
    </header>
  );
}
