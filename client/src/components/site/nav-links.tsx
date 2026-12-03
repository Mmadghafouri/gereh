'use client';

import { pageLinks } from '@gereh/shared';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ariaCurrent } from '@/lib/nav';

/** The header's links to the inner pages, with the current one marked. */
export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="flex flex-wrap gap-x-8 max-md:gap-x-[1.3rem] max-sm:gap-x-4 max-sm:text-[1rem]"
    >
      {pageLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={ariaCurrent(link.href, pathname)}
          className="link-underline"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
