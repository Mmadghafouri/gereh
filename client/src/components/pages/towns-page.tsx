import { carpetById, towns, townsPage, type CarpetId, type Lang } from '@gereh/shared';
import { TownCrop } from '@/components/carpet/town-crop';
import { DyeBand } from '@/components/site/dye-band';
import { LangLink } from '@/components/site/lang-link';
import { PageHead } from '@/components/site/page-head';
import { TownMap } from '@/components/towns/town-map';
import { roundedKm } from '@/lib/map';

/** The town a carpet's design comes from. */
const townOf = (carpetId: CarpetId) => towns.en.find((t) => t.carpetId === carpetId)!;

/** The four towns on a map, then one section for each. */
export function TownsPage({ lang }: { lang: Lang }) {
  const t = townsPage[lang];
  return (
    <>
      <PageHead className="wrap" heading={t.heading} lede={t.lede} />
      <div className="wrap pb-gap">
        <TownMap label={t.mapLabel} lang={lang} />
        {/* Tabriz is the Mahi's town, and Kashan the Toranj's. */}
        <p className="mt-4 text-soft">{t.mapNote(roundedKm(townOf('mahi'), townOf('toranj')))}</p>
      </div>
      <div className="wrap">
        {towns[lang].map((town, i) => {
          const carpet = carpetById(town.carpetId, lang);
          return (
            <section
              key={town.carpetId}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-[clamp(2rem,6vw,5rem)] border-t border-line py-[clamp(2.5rem,5vw,4rem)] max-md:grid-cols-[minmax(0,1fr)]"
            >
              <div className="grid justify-items-start gap-4">
                <h2>{town.name}</h2>
                <p className="max-w-[44ch] text-s2 text-soft">{town.text}</p>
                <LangLink className="link" href={`/carpets/${carpet.id}`}>
                  {t.seeCarpet(carpet.name)}
                </LangLink>
              </div>
              {/* Every second crop sits on the left on wide screens. */}
              <TownCrop
                carpetId={town.carpetId}
                {...town.crop}
                label={t.cropLabel(carpet.name)}
                className={i % 2 === 1 ? 'order-first max-md:order-none' : undefined}
              />
            </section>
          );
        })}
      </div>
      <DyeBand {...t.band} />
    </>
  );
}
