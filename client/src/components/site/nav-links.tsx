'use client';

import { labels, pageLinks } from '@gereh/shared';
import { usePathname } from 'next/navigation';
import { useLang } from '@/lib/lang';
import { ariaCurrent } from '@/lib/nav';
import { englishPath } from '@/lib/paths';
import { LangLink } from './lang-link';

/** The header's links to the inner pages, with the current one marked. */
export function NavLinks() {
  const lang = useLang();
  const pathname = englishPath(usePathname());
  return (
    <nav
      aria-label={labels[lang].mainNav}
      className="flex flex-wrap gap-x-8 max-md:gap-x-[1.3rem] max-sm:gap-x-4 max-sm:text-[1rem]"
    >
      {pageLinks[lang].map((link) => (
        <LangLink
          key={link.href}
          href={link.href}
          aria-current={ariaCurrent(link.href, pathname)}
          className="link-underline"
        >
          {link.label}
        </LangLink>
      ))}
    </nav>
  );
}
