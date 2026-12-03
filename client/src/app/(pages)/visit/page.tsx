import { contact, pageTitles, visitPage } from '@gereh/shared';
import type { Metadata } from 'next';
import { DyeBand } from '@/components/site/dye-band';
import { PageHead } from '@/components/site/page-head';
import { VisitForm } from '@/components/visit/visit-form';

export const metadata: Metadata = { title: pageTitles.visit };

/** Asking for a viewing: a form that writes a message to copy into an email. */
export default function VisitPage() {
  return (
    <>
      <PageHead className="wrap" heading={visitPage.heading} lede={visitPage.lede}>
        <p className="text-s2 wrap-anywhere select-all">{contact.email}</p>
      </PageHead>
      <section className="wrap pb-gap">
        <VisitForm />
      </section>
      <DyeBand {...visitPage.band} />
    </>
  );
}
