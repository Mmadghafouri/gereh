import { carpets, collectionPage, dyes, formatSize } from '@gereh/shared';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CarpetCanvas } from '@/components/carpet/carpet-canvas';
import { DyeBand } from '@/components/site/dye-band';
import { PageHead } from '@/components/site/page-head';
import { collectionDetail } from '@/lib/loom';
import { pageMetadata } from '@/lib/share';

export const metadata: Metadata = pageMetadata('collection');

/** "weld gold" becomes "Weld gold", as the demo writes the dyes under the carpets. */
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Every carpet in every dye, each linking to its own page in that dye. */
export default function CollectionPage() {
  return (
    <>
      <PageHead className="wrap" heading={collectionPage.heading} lede={collectionPage.lede} />
      <div className="wrap">
        {carpets.map((carpet) => {
          const { knotsAcross, pixelsPerKnot } = collectionDetail(carpet);
          return (
            <section
              key={carpet.id}
              className="grid grid-cols-[minmax(0,15rem)_minmax(0,1fr)] items-center gap-x-[clamp(2rem,5vw,4.5rem)] gap-y-8 border-t border-line py-[clamp(2.5rem,5vw,4rem)] max-md:grid-cols-[minmax(0,1fr)]"
            >
              <div className="grid justify-items-start gap-[.6rem]">
                <h2>{carpet.name}</h2>
                <p className="text-soft">{`${carpet.town}, ${formatSize(carpet)}`}</p>
                <Link className="link" href={`/carpets/${carpet.id}`}>
                  {collectionPage.seeCarpet(carpet.name)}
                </Link>
              </div>
              <div className="grid grid-cols-4 gap-[clamp(1rem,2.4vw,2rem)] max-sm:grid-cols-2 max-sm:gap-[1.6rem]">
                {dyes.map((dye) => (
                  <Link
                    key={dye.id}
                    href={`/carpets/${carpet.id}?dye=${dye.id}`}
                    className="group grid gap-[.8rem] text-soft no-underline hover:text-ink"
                  >
                    <CarpetCanvas
                      carpetId={carpet.id}
                      dye={dye.id}
                      knotsAcross={knotsAcross}
                      pixelsPerKnot={pixelsPerKnot}
                      label={`${carpet.name} in ${dye.name}`}
                      className="carpet-shadow w-full transition-transform duration-400 group-hover:-translate-y-1.5"
                    />
                    {capitalize(dye.name)}
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      <DyeBand
        heading={collectionPage.band.heading}
        text={collectionPage.band.text}
        link={collectionPage.band.link}
      />
    </>
  );
}
