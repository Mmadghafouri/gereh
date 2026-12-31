import { carePage, careTips, spills, type Lang } from '@gereh/shared';
import { DyeBand } from '@/components/site/dye-band';
import { PageHead } from '@/components/site/page-head';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

/** Looking after a carpet: six tips, then what to do about spills. */
export function CarePage({ lang }: { lang: Lang }) {
  const t = carePage[lang];
  return (
    <>
      <PageHead className="wrap" heading={t.heading} lede={t.lede} />
      <section className="wrap pb-gap">
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-[clamp(2rem,6vw,5rem)] gap-y-12 max-md:grid-cols-[minmax(0,1fr)]">
          {careTips[lang].map((tip) => (
            <div
              key={tip.title}
              className="grid content-start gap-[.6rem] border-t border-line pt-[1.4rem]"
            >
              {/* h2, not the demo's h3: nothing comes between it and the h1. Styled as the h3 was. */}
              <h2 className="text-[1.5rem] leading-[1.2]">{tip.title}</h2>
              <p className="text-soft">{tip.text}</p>
            </div>
          ))}
        </div>
      </section>
      <DyeBand {...t.band} />
      <section className="wrap py-gap">
        <h2>{t.spillsHeading}</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">{t.columns.spill}</TableHead>
              <TableHead scope="col">{t.columns.todo}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {spills[lang].map((spill) => (
              <TableRow key={spill.title}>
                <TableHead scope="row">{spill.title}</TableHead>
                <TableCell>{spill.text}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="mt-8 max-w-[60ch] text-soft">{t.note}</p>
      </section>
    </>
  );
}
