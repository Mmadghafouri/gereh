'use client';

import { carpetById, type CarpetId, type DyeId } from '@gereh/shared';
import { useEffect, useEffectEvent, useRef, type CSSProperties } from 'react';
import { drawCarpet, knottedSize, putDrawing } from '@/lib/loom';

interface CarpetCanvasProps {
  carpetId: CarpetId;
  dye: DyeId;
  /** Knots across the full width; the demo uses fewer for small carpets on the page. */
  knotsAcross: number;
  /** Canvas pixels per knot: 1, or more to show the pile. */
  pixelsPerKnot: number;
  /** What the carpet shows. Leave it out when the text beside it names the carpet. */
  label?: string;
  className?: string;
  style?: CSSProperties;
  /** Called with the canvas each time a drawing is finished. */
  onDrawn?: (canvas: HTMLCanvasElement) => void;
}

/**
 * One carpet, drawn knot by knot off the main thread where the browser allows (through the
 * page's shared queue where it does not). The canvas has the carpet's exact shape from the first
 * paint, so nothing moves when the drawing arrives.
 */
export function CarpetCanvas({
  carpetId,
  dye,
  knotsAcross,
  pixelsPerKnot,
  label,
  className,
  style,
  onDrawn,
}: CarpetCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const carpet = carpetById(carpetId);
  const { width, height } = knottedSize(carpet, knotsAcross, pixelsPerKnot);

  const drawn = useEffectEvent((canvas: HTMLCanvasElement) => onDrawn?.(canvas));

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let current = true;
    void drawCarpet({ carpet: carpet.id, dye, knotsAcross, pixelsPerKnot }).then((drawing) => {
      // A newer carpet or dye was asked for, or the canvas is gone: this one is not wanted.
      if (!current) return;
      putDrawing(canvas, drawing);
      drawn(canvas);
    });
    return () => {
      current = false;
    };
  }, [carpet, dye, knotsAcross, pixelsPerKnot]);

  return (
    <canvas
      ref={ref}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      className={className}
      style={{ aspectRatio: `${width} / ${height}`, ...style }}
    />
  );
}
