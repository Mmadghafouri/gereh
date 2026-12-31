import { CarpetId, contact, DyeId, visitPage, type Lang } from '@gereh/shared';
import { DyeBand } from '@/components/site/dye-band';
import { PageHead } from '@/components/site/page-head';
import { VisitForm } from '@/components/visit/visit-form';

type Param = string | string[] | undefined;

/** Asking for a viewing. `?carpet=` and `?dye=` fill the form when they name a real one. */
export function VisitPage({ lang, carpet, dye }: { lang: Lang; carpet: Param; dye: Param }) {
  const t = visitPage[lang];
  return (
    <>
      <PageHead className="wrap" heading={t.heading} lede={t.lede}>
        <p className="text-s2 wrap-anywhere select-all">{contact[lang].email}</p>
      </PageHead>
      <section className="wrap pb-gap">
        <VisitForm carpetId={CarpetId.safeParse(carpet).data} dyeId={DyeId.safeParse(dye).data} />
      </section>
      <DyeBand {...t.band} />
    </>
  );
}
