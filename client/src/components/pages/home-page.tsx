import { contact, demoNote, homePage, pageLinks, type Lang } from '@gereh/shared';
import { CarpetChoiceProvider } from '@/components/home/carpet-choice';
import { CarpetRail } from '@/components/home/carpet-rail';
import { Hero } from '@/components/home/hero';
import { LoomSection } from '@/components/home/loom-section';
import { LangLink } from '@/components/site/lang-link';
import { buttonClass } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** The home page: the scene with its controls, the loom, the four carpets and the visit. */
export function HomePage({ lang }: { lang: Lang }) {
  const t = homePage[lang];
  const { loom, carpets, visit } = t;
  return (
    <CarpetChoiceProvider>
      <main>
        <Hero lang={lang} />

        <LoomSection>
          <h2 className="text-[clamp(2rem,1rem+2.7vw,3.4rem)]">
            <span className="block">{loom.lines[0]}</span>{' '}
            <span className="block">{loom.lines[1]}</span>
          </h2>
          <p className="max-w-[46ch] text-s2">{loom.text}</p>
        </LoomSection>

        <section id="carpets">
          <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-12 py-[clamp(4rem,8vw,6.5rem)]">
            <h2>{carpets.heading}</h2>
            <CarpetRail />
            <p className="text-soft">{carpets.caption}</p>
          </div>
        </section>

        <section id="visit">
          <div className="wrap flex flex-wrap items-baseline justify-between gap-x-16 gap-y-6 pb-[4.5rem]">
            <div className="flex flex-[1_1_100%] flex-wrap items-baseline justify-between gap-x-16 gap-y-4 border-t border-line pt-12">
              <h2>{visit.heading}</h2>
              <div>
                <p className="text-soft">{visit.text}</p>
                <LangLink
                  href={visit.link.href}
                  className={cn(buttonClass, 'my-[1.2rem] justify-start no-underline')}
                >
                  {visit.link.label}
                </LangLink>
                <p className="text-s2 select-all">{contact[lang].email}</p>
              </div>
            </div>
            <p className="text-soft">{demoNote[lang]}</p>
          </div>
        </section>
      </main>

      <footer id="pages" className="border-t border-line">
        <nav aria-label={t.pagesLabel} className="wrap flex flex-wrap gap-x-10 gap-y-2 pt-8 pb-12">
          {pageLinks[lang].map((link) => (
            <LangLink key={link.href} className="link" href={link.href}>
              {link.href === '/visit' ? t.visitPageLabel : link.label}
            </LangLink>
          ))}
        </nav>
      </footer>
    </CarpetChoiceProvider>
  );
}
