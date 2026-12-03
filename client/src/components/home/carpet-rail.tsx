'use client';

import { carpets, formatSize, type Carpet } from '@gereh/shared';
import type { CSSProperties } from 'react';
import { CarpetCanvas } from '@/components/carpet/carpet-canvas';
import { useCarpetChoice } from './carpet-choice';

/** Knots across a rail carpet: 300 per meter of width, at most its full detail. The demo's. */
const railDetail = (carpet: Carpet) => ({
  knotsAcross: Math.min(carpet.knotsAcross, carpet.widthM * 300),
  pixelsPerKnot: carpet.knotsAcross < 400 ? 2 : 1,
});

/**
 * The four carpets drawn to scale with each other, in their default dyes. Choosing one lays it
 * down in the scene and scrolls back up to it.
 */
export function CarpetRail() {
  const { chooseCarpet } = useCarpetChoice();
  return (
    <div className="flex items-end justify-between gap-8 [--m:clamp(96px,13.4vw,168px)] max-md:grid max-md:grid-cols-[1fr_1fr] max-md:gap-x-6 max-md:gap-y-12 max-md:[--m:min(19.5vw,130px)]">
      {carpets.map((carpet) => (
        <button
          key={carpet.id}
          type="button"
          onClick={() => {
            chooseCarpet(carpet.id);
            document.getElementById('top')?.scrollIntoView();
          }}
          style={{ '--w': carpet.widthM, '--h': carpet.lengthM } as CSSProperties}
          className="group grid min-w-auto cursor-pointer justify-items-start gap-[1.1rem] text-left leading-[1.35]"
        >
          <CarpetCanvas
            carpetId={carpet.id}
            dye={carpet.defaultDye}
            {...railDetail(carpet)}
            className="carpet-shadow h-[calc(var(--h)*var(--m))] max-w-none w-[calc(var(--w)*var(--m))] transition-transform duration-400 group-hover:-translate-y-1.5"
          />
          <span>
            <b className="block font-display text-[1.5rem] leading-[1.2] font-normal">
              {carpet.name}
            </b>
            <span className="block text-soft tabular-nums">
              {`${carpet.town}, ${formatSize(carpet)}`}
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
