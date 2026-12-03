import {
  carpetById,
  CarpetId,
  carpetIds,
  carpetNeighbours,
  carpetPage,
  formatSize,
} from '@gereh/shared';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import {
  CarpetCrop,
  CarpetInRoom,
  DrawnCarpetProvider,
  LargeCarpet,
} from '@/components/carpet/drawn-carpet';
import { AddressSwatches, DyeFromAddress } from '@/components/site/dye-address';
import { DyeProvider } from '@/components/site/dye-provider';
import { knotsDrawn } from '@/lib/knots';

// The four carpet pages are built ahead; any other id is not found.
export const dynamicParams = false;

export function generateStaticParams() {
  return carpetIds.map((id) => ({ id }));
}

async function carpetFrom(params: PageProps<'/carpets/[id]'>['params']) {
  const parsed = CarpetId.safeParse((await params).id);
  if (!parsed.success) notFound();
  return carpetById(parsed.data);
}

export async function generateMetadata({ params }: PageProps<'/carpets/[id]'>): Promise<Metadata> {
  const carpet = await carpetFrom(params);
  return { title: carpetPage.title(carpet.name), description: carpet.lede };
}

/**
 * One carpet. The page is static and arrives in the carpet's default dye; ?dye= is read in the
 * browser, so every address of a carpet shares the one built page.
 */
export default async function CarpetPage({ params }: PageProps<'/carpets/[id]'>) {
  const carpet = await carpetFrom(params);
  const { previous, next } = carpetNeighbours(carpet.id);
  const { crops, room } = carpetPage;

  return (
    <DyeProvider initialDye={carpet.defaultDye}>
      <Suspense>
        <DyeFromAddress fallback={carpet.defaultDye} />
      </Suspense>
      <DrawnCarpetProvider carpetId={carpet.id}>
        <div className="wrap grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-start gap-[clamp(2rem,6vw,5.5rem)] pt-4 pb-gap max-md:grid-cols-[minmax(0,1fr)]">
          <LargeCarpet label={carpetPage.carpetLabel(carpet.name, carpet.town)} />
          <div className="sticky top-8 grid justify-items-start gap-[1.6rem] max-md:static">
            <h1>{carpet.name}</h1>
            <p className="max-w-[44ch] text-s2 text-soft">{carpet.lede}</p>
            <AddressSwatches />
            <dl className="grid w-full grid-cols-[auto_minmax(0,1fr)] gap-x-8 gap-y-2 border-t border-line pt-[1.2rem]">
              <dt className="text-soft">{carpetPage.facts.design}</dt>
              <dd>{carpet.town}</dd>
              <dt className="text-soft">{carpetPage.facts.size}</dt>
              <dd className="tabular-nums">{formatSize(carpet)}</dd>
              <dt className="text-soft">{carpetPage.facts.knots}</dt>
              <dd className="tabular-nums">{knotsDrawn(carpet.id)}</dd>
            </dl>
            <p className="text-soft">{carpetPage.hint}</p>
            <Link className="link" href={carpetPage.visitLink.href}>
              {carpetPage.visitLink.label}
            </Link>
          </div>
        </div>

        <section className="wrap pb-gap">
          <h2 className="mb-8">{carpetPage.upClose}</h2>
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

      <nav className="wrap" aria-label="Other carpets">
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-line py-8">
          <Link className="link" href={`/carpets/${previous.id}`}>
            {previous.name}
          </Link>
          <Link className="link" href="/collection">
            {carpetPage.collectionLink}
          </Link>
          <Link className="link" href={`/carpets/${next.id}`}>
            {next.name}
          </Link>
        </div>
      </nav>
    </DyeProvider>
  );
}
