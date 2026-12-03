import { carpets, dyes } from '@gereh/shared';
import { CarpetCanvas } from '@/components/carpet/carpet-canvas';
import { devPagesOnly } from '@/lib/dev-pages';

export const metadata = { title: 'Gereh carpets (dev)' };

/** Scratch page: all 16 carpets at the collection page's size, drawn through the shared queue. */
export default function DevCarpetsPage() {
  devPagesOnly();
  return (
    <main className="wrap grid gap-16 py-12">
      <h1 className="text-s3">All 16 carpets</h1>
      {carpets.map((carpet) => (
        <section key={carpet.id} className="grid gap-4">
          <h2 className="text-s2">{carpet.name}</h2>
          <div className="grid grid-cols-4 gap-8 max-sm:grid-cols-2">
            {dyes.map((dye) => (
              <CarpetCanvas
                key={dye.id}
                carpetId={carpet.id}
                dye={dye.id}
                knotsAcross={carpet.knotsAcross < 400 ? 260 : 340}
                pixelsPerKnot={1}
                label={`${carpet.name} in ${dye.name}`}
                className="w-full drop-shadow-[0_12px_14px_rgba(20,20,40,.26)]"
              />
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
