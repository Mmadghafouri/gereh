'use client';

import { langNames, type Lang } from '@gereh/shared';
import { usePathname } from 'next/navigation';
import { useLang } from '@/lib/lang';
import { englishPath, pathIn } from '@/lib/paths';

/** A link to the same page in the other language, named in that language. */
export function LangSwitch({ className }: { className?: string }) {
  const other: Lang = useLang() === 'en' ? 'fa' : 'en';
  return (
    <a
      href={pathIn(other, englishPath(usePathname()))}
      lang={other}
      hrefLang={other}
      className={className}
      // Keep what the address says beyond the page, such as the dye chosen on a carpet page.
      onClick={(event) => {
        event.currentTarget.search = window.location.search;
      }}
    >
      {langNames[other]}
    </a>
  );
}
