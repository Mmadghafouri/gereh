'use client';

import { langCodes, langNames, langs } from '@gereh/shared';
import { usePathname } from 'next/navigation';
import { Fragment } from 'react';
import { useLang } from '@/lib/lang';
import { englishPath, pathIn } from '@/lib/paths';
import { cn } from '@/lib/utils';

/**
 * The language switch at the header's end: both languages by their short names, EN | فا. The
 * page's own is underlined; the other links to the same page in that language. Each is named by
 * what it shows, so voice control can say it, with the full name on hover.
 */
export function LangSwitch({ className }: { className?: string }) {
  const lang = useLang();
  const path = englishPath(usePathname());
  return (
    // The negative margins keep the brand's line its height on phones, where the switch shares it.
    <div className={cn('-mt-2 -mb-3 flex items-baseline gap-2', className)}>
      {langs.map((l, i) => (
        <Fragment key={l}>
          {i > 0 && (
            <span aria-hidden="true" className="text-line">
              |
            </span>
          )}
          {l === lang ? (
            <span lang={l} aria-current="true" title={langNames[l]} className="link-underline">
              {langCodes[l]}
            </span>
          ) : (
            <a
              href={pathIn(l, path)}
              lang={l}
              hrefLang={l}
              title={langNames[l]}
              // 44px to touch: the ::after widens the short name's target on both sides.
              className="link-underline relative text-soft after:absolute after:inset-y-0 after:-inset-x-3 after:content-[''] hover:text-ink"
              // Keep what the address says beyond the page, such as the dye chosen on a carpet page.
              onClick={(event) => {
                event.currentTarget.search = window.location.search;
              }}
            >
              {langCodes[l]}
            </a>
          )}
        </Fragment>
      ))}
    </div>
  );
}
