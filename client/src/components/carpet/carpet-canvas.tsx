'use client';

import { carpetById, type CarpetId, type DyeId } from '@gereh/shared';
import { useEffect, useEffectEvent, useRef } from 'react';
import { enqueueDraw, knotRug, knottedSize, paletteFor } from '@/lib/loom';

interface CarpetCanvasProps {
  carpetId: CarpetId;
  dye: DyeId;
  /** Knots across the full width; the demo uses fewer for small carpets on the page. */
  knotsAcross: number;
  /** Canvas pixels per knot: 1, or more to show the pile. */
  pixelsPerKnot: number;
  label: string;
  className?: string;
  /** Called with the canvas each time a drawing is finished. */
  onDrawn?: (canvas: HTMLCanvasElement) => void;
}

/**
 * One carpet, drawn knot by knot through the page's shared queue. The canvas has the carpet's
 * exact shape from the first paint, so nothing moves when the drawing arrives.
 */
export function CarpetCanvas({
  carpetId,
  dye,
  knotsAcross,
  pixelsPerKnot,
  label,
  className,
  onDrawn,
}: CarpetCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const carpet = carpetById(carpetId);
  const { width, height } = knottedSize(carpet, knotsAcross, pixelsPerKnot);

  const drawn = useEffectEvent((canvas: HTMLCanvasElement) => onDrawn?.(canvas));

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return enqueueDraw(() => {
      knotRug(canvas, carpet, paletteFor(dye), knotsAcross, pixelsPerKnot);
      drawn(canvas);
    });
  }, [carpet, dye, knotsAcross, pixelsPerKnot]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      className={className}
      style={{ aspectRatio: `${width} / ${height}` }}
    />
  );
}
