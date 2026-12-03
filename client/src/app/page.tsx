import { contact, demoNote, homePage, pageLinks } from '@gereh/shared';
import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';
import { CarpetChoiceProvider } from '@/components/home/carpet-choice';
import { CarpetRail } from '@/components/home/carpet-rail';
import { Hero } from '@/components/home/hero';
import { LoomSection } from '@/components/home/loom-section';
import { cn } from '@/lib/utils';

/** The home page: the scene with its controls, the loom, the four carpets and the visit. */
export default function HomePage() {
  const { loom, carpets, visit } = homePage;
  return (
    <CarpetChoiceProvider>
      <main>
        <Hero />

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
                <Link
                  href={visit.link.href}
                  className={cn(buttonClass, 'my-[1.2rem] justify-start no-underline')}
                >
                  {visit.link.label}
                </Link>
                <p className="text-s2 select-all">{contact.email}</p>
              </div>
            </div>
            <p className="text-soft">{demoNote}</p>
          </div>
        </section>
      </main>

      <footer id="pages" className="border-t border-line">
        <nav
          aria-label={homePage.pagesLabel}
          className="wrap flex flex-wrap gap-x-10 gap-y-2 pt-8 pb-12"
        >
          {pageLinks.map((link) => (
            <Link key={link.href} className="link" href={link.href}>
              {link.href === '/visit' ? homePage.visitPageLabel : link.label}
            </Link>
          ))}
        </nav>
      </footer>
    </CarpetChoiceProvider>
  );
}
