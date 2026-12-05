import { carpetById, towns, townsPage } from '@gereh/shared';
import type { Metadata } from 'next';
import Link from 'next/link';
import { TownCrop } from '@/components/carpet/town-crop';
import { DyeBand } from '@/components/site/dye-band';
import { PageHead } from '@/components/site/page-head';
import { TownMap } from '@/components/towns/town-map';
import { roundedKm } from '@/lib/map';
import { pageMetadata } from '@/lib/share';

export const metadata: Metadata = pageMetadata('towns');

const town = (name: string) => towns.find((t) => t.name === name)!;

/** The four towns on a map, then one section for each. */
export default function TownsPage() {
  return (
    <>
      <PageHead className="wrap" heading={townsPage.heading} lede={townsPage.lede} />
      <div className="wrap pb-gap">
        <TownMap label={townsPage.mapLabel} />
        <p className="mt-4 text-soft">
          {townsPage.mapNote(roundedKm(town('Tabriz'), town('Kashan')))}
        </p>
      </div>
      <div className="wrap">
        {towns.map((t, i) => {
          const carpet = carpetById(t.carpetId);
          return (
            <section
              key={t.name}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-[clamp(2rem,6vw,5rem)] border-t border-line py-[clamp(2.5rem,5vw,4rem)] max-md:grid-cols-[minmax(0,1fr)]"
            >
              <div className="grid justify-items-start gap-4">
                <h2>{t.name}</h2>
                <p className="max-w-[44ch] text-s2 text-soft">{t.text}</p>
                <Link className="link" href={`/carpets/${carpet.id}`}>
                  {townsPage.seeCarpet(carpet.name)}
                </Link>
              </div>
              {/* Every second crop sits on the left on wide screens. */}
              <TownCrop
                carpetId={t.carpetId}
                {...t.crop}
                label={townsPage.cropLabel(carpet.name)}
                className={i % 2 === 1 ? 'order-first max-md:order-none' : undefined}
              />
            </section>
          );
        })}
      </div>
      <DyeBand {...townsPage.band} />
    </>
  );
}
