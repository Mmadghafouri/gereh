'use client';

import { carpetById, CarpetId, DyeId } from '@gereh/shared';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { drawCarpet, knotRug, paletteFor, putDrawing } from '@/lib/loom';

/**
 * Draws the carpet named in the address straight away (not through the queue), then marks it
 * done. With via=worker, the carpet worker draws it, as the site's pages and scenes have it drawn.
 */
export function LoomCheck() {
  const params = useSearchParams();
  const carpetId = CarpetId.safeParse(params.get('carpet'));
  const dye = DyeId.safeParse(params.get('dye'));
  const knots = Number(params.get('k'));
  const pixels = Number(params.get('s'));
  const viaWorker = params.get('via') === 'worker';
  const valid = carpetId.success && dye.success && knots > 0 && pixels > 0;

  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!valid || !canvas) return;
    if (!viaWorker) {
      knotRug(canvas, carpetById(carpetId.data), paletteFor(dye.data), knots, pixels);
      canvas.dataset.drawn = 'true';
      return;
    }
    let current = true;
    void drawCarpet({
      carpet: carpetId.data,
      dye: dye.data,
      knotsAcross: knots,
      pixelsPerKnot: pixels,
    }).then((drawing) => {
      if (!current) return;
      putDrawing(canvas, drawing);
      canvas.dataset.drawn = 'true';
    });
    return () => {
      current = false;
    };
  }, [valid, viaWorker, carpetId.data, dye.data, knots, pixels]);

  if (!valid) return <p>Give carpet, dye, k (knots across) and s (pixels per knot).</p>;
  return <canvas id="new" ref={ref} className="max-w-full" />;
}
