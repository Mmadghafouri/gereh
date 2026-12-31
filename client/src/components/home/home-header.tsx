import { brand, homePage, labels, pageLinks, type Lang } from '@gereh/shared';
import { LangLink } from '@/components/site/lang-link';
import { LangSwitch } from '@/components/site/lang-switch';

/**
 * The home page's own header, over the scene. It links to its own sections; wide screens add
 * the four pages, which phones replace with More, a jump to the page list at the bottom. The
 * language switch sits beside the brand.
 */
export function HomeHeader({ lang }: { lang: Lang }) {
  const { nav } = homePage[lang];
  const pages = pageLinks[lang].filter((link) => link.href !== '/visit');
  return (
    <header className="wrap flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 py-[1.6rem]">
      <div className="flex items-baseline gap-x-6">
        <a className="brand" href="#top">
          {brand[lang]}
        </a>
        {/* Its touch area overlaps the lines around it, so the brand's line keeps its height. */}
        <LangSwitch className="link-underline -mt-2 -mb-3" />
      </div>
      <nav aria-label={labels[lang].mainNav} className="flex gap-x-8">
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
          <LangLink key={link.href} className="link-underline max-md:hidden" href={link.href}>
            {link.label}
          </LangLink>
        ))}
      </nav>
    </header>
  );
}
