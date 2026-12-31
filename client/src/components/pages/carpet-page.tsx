import {
  carpetById,
  CarpetId,
  carpetNeighbours,
  carpetPage,
  formatSize,
  labels,
  type Lang,
} from '@gereh/shared';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import {
  CarpetCrop,
  CarpetInRoom,
  DrawnCarpetProvider,
  LargeCarpet,
} from '@/components/carpet/drawn-carpet';
import { AddressSwatches, DyeFromAddress, VisitLink } from '@/components/site/dye-address';
import { DyeProvider } from '@/components/site/dye-provider';
import { LangLink } from '@/components/site/lang-link';
import { knotsDrawn } from '@/lib/knots';

/** The carpet id in a carpet page's address, or not found. */
export function carpetIdFrom(id: string): CarpetId {
  const parsed = CarpetId.safeParse(id);
  if (!parsed.success) notFound();
  return parsed.data;
}

/**
 * One carpet. The page is static and arrives in the carpet's default dye; ?dye= is read in the
 * browser, so every address of a carpet shares the one built page.
 */
export function CarpetPage({ id, lang }: { id: CarpetId; lang: Lang }) {
  const carpet = carpetById(id, lang);
  const { previous, next } = carpetNeighbours(carpet.id, lang);
  const t = carpetPage[lang];
  const { crops, room } = t;

  return (
    <DyeProvider initialDye={carpet.defaultDye}>
      <Suspense>
        <DyeFromAddress fallback={carpet.defaultDye} />
      </Suspense>
      <DrawnCarpetProvider carpetId={carpet.id}>
        <div className="wrap grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-start gap-[clamp(2rem,6vw,5.5rem)] pt-4 pb-gap max-md:grid-cols-[minmax(0,1fr)]">
          <LargeCarpet label={t.carpetLabel(carpet.name, carpet.town)} />
          <div className="sticky top-8 grid justify-items-start gap-[1.6rem] max-md:static">
            <h1>{carpet.name}</h1>
            <p className="max-w-[44ch] text-s2 text-soft">{carpet.lede}</p>
            <AddressSwatches />
            <dl className="grid w-full grid-cols-[auto_minmax(0,1fr)] gap-x-8 gap-y-2 border-t border-line pt-[1.2rem]">
              <dt className="text-soft">{t.facts.design}</dt>
              <dd>{carpet.town}</dd>
              <dt className="text-soft">{t.facts.size}</dt>
              <dd className="tabular-nums">{formatSize(carpet, lang)}</dd>
              <dt className="text-soft">{t.facts.knots}</dt>
              <dd className="tabular-nums">{knotsDrawn(carpet.id, lang)}</dd>
            </dl>
            <p className="text-soft">{t.hint}</p>
            <VisitLink carpetId={carpet.id} label={t.visitLink.label} />
          </div>
        </div>

        <section className="wrap pb-gap">
          <h2 className="mb-8">{t.upClose}</h2>
          <div className="grid grid-cols-3 gap-[clamp(1.5rem,4vw,3rem)] max-sm:grid-cols-1">
            {(
              [
                ['border', crops.border.text],
                ['field', carpet.field],
                ['centre', carpet.centre],
              ] as const
            ).map(([part, text]) => (
              <figure key={part} className="grid content-start gap-[.9rem]">
                <CarpetCrop part={part} label={crops[part].label} />
                <figcaption className="grid gap-2">
                  <h3>{crops[part].title}</h3>
                  <p className="text-soft">{text}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="wrap grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-[clamp(2rem,6vw,5rem)] pb-gap max-md:grid-cols-[minmax(0,1fr)]">
          <div>
            <h2>{room.heading}</h2>
            <p className="mt-[1.2rem] max-w-[44ch] text-s2 text-soft">{room.lede}</p>
          </div>
          <CarpetInRoom
            label={room.label(carpet.name)}
            widthLabel={room.width}
            lengthLabel={room.length}
          />
        </section>
      </DrawnCarpetProvider>

      <nav className="wrap" aria-label={labels[lang].otherCarpets}>
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-line py-8">
          <LangLink className="link" href={`/carpets/${previous.id}`}>
            {previous.name}
          </LangLink>
          <LangLink className="link" href="/collection">
            {t.collectionLink}
          </LangLink>
          <LangLink className="link" href={`/carpets/${next.id}`}>
            {next.name}
          </LangLink>
        </div>
      </nav>
    </DyeProvider>
  );
}
