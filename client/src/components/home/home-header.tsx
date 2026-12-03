import { brand, homePage, pageLinks } from '@gereh/shared';
import Link from 'next/link';

const { nav } = homePage;

/**
 * The home page's own header, over the scene. It links to its own sections; wide screens add
 * the four pages, which phones replace with More, a jump to the page list at the bottom.
 */
export function HomeHeader() {
  const pages = pageLinks.filter((link) => link.href !== '/visit');
  return (
    <header className="wrap flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 py-[1.6rem]">
      <a className="brand" href="#top">
        {brand}
      </a>
      <nav aria-label="Main" className="flex gap-x-8">
        <a className="link-underline" href={nav.carpets.href}>
          {nav.carpets.label}
        </a>
        <a className="link-underline" href={nav.visit.href}>
          {nav.visit.label}
        </a>
        <a className="link-underline md:hidden" href={nav.more.href}>
          {nav.more.label}
        </a>
        {pages.map((link) => (
          <Link key={link.href} className="link-underline max-md:hidden" href={link.href}>
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
