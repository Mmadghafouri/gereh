import { craftPage, craftSteps, dyeById, dyePanels } from '@gereh/shared';
import type { Metadata } from 'next';
import { CarpetOnLoom } from '@/components/carpet/carpet-on-loom';
import { KnotDrawing } from '@/components/craft/knot-drawing';
import { DyeBand } from '@/components/site/dye-band';
import { PageHead } from '@/components/site/page-head';
import { pageMetadata } from '@/lib/share';

export const metadata: Metadata = pageMetadata('craft');

/** How a carpet is made: the loom to weave with the slider, the knots, the dyes and the steps. */
export default function CraftPage() {
  const { knots } = craftPage;
  return (
    <>
      <div className="wrap grid grid-cols-[minmax(0,1fr)_minmax(0,440px)] items-center gap-x-[clamp(2rem,6vw,5rem)] gap-y-4 pt-4 pb-gap max-md:grid-cols-[minmax(0,1fr)]">
        <PageHead heading={craftPage.heading} lede={craftPage.lede} />
        <CarpetOnLoom />
      </div>

      <section className="wrap pb-gap">
        <h2 className="mb-10">{craftPage.knotsHeading}</h2>
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[clamp(2rem,6vw,5rem)] max-md:grid-cols-[minmax(0,1fr)]">
          {(['symmetric', 'asymmetric'] as const).map((knot) => (
            <figure key={knot} className="grid content-start gap-[1.2rem]">
              <KnotDrawing knot={knot} label={knots[knot].label} />
              <figcaption className="grid gap-2">
                <h3>{knots[knot].title}</h3>
                <p className="text-soft">{knots[knot].text}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-[1.6rem] text-soft">{craftPage.knotsNote}</p>
      </section>

      <section aria-label={craftPage.dyesLabel}>
        <div className="grid grid-cols-4 max-md:grid-cols-2">
          {dyePanels.map((panel) => {
            const dye = dyeById(panel.dyeId);
            return (
              <div
                key={panel.dyeId}
                className="grid content-start gap-2 px-[clamp(1.2rem,2.4vw,2rem)] pt-[clamp(1.4rem,3vw,2.4rem)] pb-[clamp(4rem,8vw,7rem)] max-md:pb-12"
                style={{ background: dye.chip, color: dye.onChip }}
              >
                <h3>{panel.title}</h3>
                <p>{panel.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="wrap py-gap">
        <h2>{craftPage.stepsHeading}</h2>
        <div className="mt-10 grid grid-cols-3 gap-x-[clamp(1.5rem,4vw,3rem)] gap-y-10 max-md:grid-cols-2 max-sm:grid-cols-1">
          {craftSteps.map((step) => (
            <div key={step.title} className="grid content-start gap-2">
              <h3>{step.title}</h3>
              <p className="text-soft">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <DyeBand {...craftPage.band} />
    </>
  );
}
