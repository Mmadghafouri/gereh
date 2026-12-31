import { brand, type Lang } from '@gereh/shared';
import { LangLink } from './lang-link';
import { LangSwitch } from './lang-switch';
import { NavLinks } from './nav-links';

/**
 * The inner pages' header: the brand, the five pages, and the language switch at the end. On
 * phones the switch shares the brand's line and the pages wrap below, as they did without it.
 */
export function SiteHeader({ lang }: { lang: Lang }) {
  return (
    <header className="wrap flex flex-wrap items-baseline gap-x-8 gap-y-2 py-[1.6rem]">
      <LangLink className="brand me-auto" href="/">
        {brand[lang]}
      </LangLink>
      <LangSwitch className="sm:order-last" />
      <NavLinks />
    </header>
  );
}
