import { brand, type Lang } from '@gereh/shared';
import { LangLink } from './lang-link';
import { LangSwitch } from './lang-switch';
import { NavLinks } from './nav-links';

/** The inner pages' header: the brand and the language switch, then the five pages. */
export function SiteHeader({ lang }: { lang: Lang }) {
  return (
    <header className="wrap flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 py-[1.6rem]">
      <div className="flex items-baseline gap-x-6">
        <LangLink className="brand" href="/">
          {brand[lang]}
        </LangLink>
        {/* Its touch area overlaps the lines around it, so the brand's line keeps its height. */}
        <LangSwitch className="link-underline -mt-2 -mb-3" />
      </div>
      <NavLinks />
    </header>
  );
}
