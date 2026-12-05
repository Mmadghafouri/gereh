import { CarpetId, contact, DyeId, visitPage } from '@gereh/shared';
import type { Metadata } from 'next';
import { DyeBand } from '@/components/site/dye-band';
import { PageHead } from '@/components/site/page-head';
import { VisitForm } from '@/components/visit/visit-form';
import { pageMetadata } from '@/lib/share';

export const metadata: Metadata = pageMetadata('visit');

/** Asking for a viewing. `?carpet=` and `?dye=` fill the form when they name a real one. */
export default async function VisitPage({ searchParams }: PageProps<'/visit'>) {
  const { carpet, dye } = await searchParams;
  return (
    <>
      <PageHead className="wrap" heading={visitPage.heading} lede={visitPage.lede}>
        <p className="text-s2 wrap-anywhere select-all">{contact.email}</p>
      </PageHead>
      <section className="wrap pb-gap">
        <VisitForm carpetId={CarpetId.safeParse(carpet).data} dyeId={DyeId.safeParse(dye).data} />
      </section>
      <DyeBand {...visitPage.band} />
    </>
  );
}
