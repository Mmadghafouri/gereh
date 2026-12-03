import { carePage, careTips, pageTitles, spills } from '@gereh/shared';
import type { Metadata } from 'next';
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

export const metadata: Metadata = { title: pageTitles.care };

/** Looking after a carpet: six tips, then what to do about spills. */
export default function CarePage() {
  return (
    <>
      <PageHead className="wrap" heading={carePage.heading} lede={carePage.lede} />
      <section className="wrap pb-gap">
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-[clamp(2rem,6vw,5rem)] gap-y-12 max-md:grid-cols-[minmax(0,1fr)]">
          {careTips.map((tip) => (
            <div
              key={tip.title}
              className="grid content-start gap-[.6rem] border-t border-line pt-[1.4rem]"
            >
              <h3>{tip.title}</h3>
              <p className="text-soft">{tip.text}</p>
            </div>
          ))}
        </div>
      </section>
      <DyeBand {...carePage.band} />
      <section className="wrap py-gap">
        <h2>{carePage.spillsHeading}</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">{carePage.columns.spill}</TableHead>
              <TableHead scope="col">{carePage.columns.todo}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {spills.map((spill) => (
              <TableRow key={spill.title}>
                <TableHead scope="row">{spill.title}</TableHead>
                <TableCell>{spill.text}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="mt-8 max-w-[60ch] text-soft">{carePage.note}</p>
      </section>
    </>
  );
}
