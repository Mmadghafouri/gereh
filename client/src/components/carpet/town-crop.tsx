'use client';

import { carpetById, type CarpetId } from '@gereh/shared';
import { useEffect, useRef } from 'react';
import { enqueueDraw, fullDetail, knotRug, paletteFor } from '@/lib/loom';
import { cn } from '@/lib/utils';

/** The crop's height as a share of its width: the demo's .6667, for a 3 by 2 picture. */
const RATIO = 0.6667;

/**
 * A close crop of a carpet in its default dye, 3 wide by 2 high. x, y and size are shares of
 * the carpet's width: left, top and the crop's width.
 */
export function TownCrop({
  carpetId,
  x,
  y,
  size,
  label,
  className,
}: {
  carpetId: CarpetId;
  x: number;
  y: number;
  size: number;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(
    () =>
      enqueueDraw(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const carpet = carpetById(carpetId);
        const { knotsAcross, pixelsPerKnot } = fullDetail(carpet);
        const source = document.createElement('canvas');
        knotRug(source, carpet, paletteFor(carpet.defaultDye), knotsAcross, pixelsPerKnot);
        const n = Math.round(source.width * size);
        const m = Math.round(n * RATIO);
        canvas.width = n;
        canvas.height = m;
        canvas
          .getContext('2d')
          ?.drawImage(
            source,
            Math.round(source.width * x),
            Math.round(source.height * y),
            n,
            m,
            0,
            0,
            n,
            m,
          );
      }),
    [carpetId, x, y, size],
  );

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      className={cn('aspect-[3/2] w-full', className)}
    />
  );
}
