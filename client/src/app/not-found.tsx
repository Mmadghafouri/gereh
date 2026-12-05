import { notFoundPage } from '@gereh/shared';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@/components/site/page-head';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';

export const metadata: Metadata = { title: notFoundPage.title, robots: { index: false } };

/** Any address with no page, including an unknown carpet id. */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageHead className="wrap pb-gap" heading={notFoundPage.heading} lede={notFoundPage.lede}>
          <ul className="grid gap-2">
            {notFoundPage.links.map((link) => (
              <li key={link.href}>
                <Link className="link" href={link.href}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </PageHead>
      </main>
      <SiteFooter />
    </>
  );
}
