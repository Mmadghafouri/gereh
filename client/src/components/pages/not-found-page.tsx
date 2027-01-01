import { notFoundPage, type Lang } from '@gereh/shared';
import { LangLink } from '@/components/site/lang-link';
import { PageHead } from '@/components/site/page-head';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';

/** Any address with no page, including an unknown carpet id. */
export function NotFoundPage({ lang }: { lang: Lang }) {
  const t = notFoundPage[lang];
  return (
    <>
      <SiteHeader lang={lang} />
      <main>
        <PageHead className="wrap pb-gap" heading={t.heading} lede={t.lede}>
          <ul className="grid gap-2">
            {t.links.map((link) => (
              <li key={link.href}>
                <LangLink className="link" href={link.href}>
                  {link.label}
                </LangLink>
              </li>
            ))}
          </ul>
        </PageHead>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
