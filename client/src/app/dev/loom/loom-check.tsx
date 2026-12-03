'use client';

import { carpetById, CarpetId, DyeId } from '@gereh/shared';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { knotRug, paletteFor } from '@/lib/loom';

/** Draws the carpet named in the address straight away (not through the queue), then marks it done. */
export function LoomCheck() {
  const params = useSearchParams();
  const carpetId = CarpetId.safeParse(params.get('carpet'));
  const dye = DyeId.safeParse(params.get('dye'));
  const knots = Number(params.get('k'));
  const pixels = Number(params.get('s'));
  const valid = carpetId.success && dye.success && knots > 0 && pixels > 0;

  const ref = useRef<HTMLCanvasElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    if (!valid || !ref.current) return;
    knotRug(ref.current, carpetById(carpetId.data), paletteFor(dye.data), knots, pixels);
    setDrawn(true);
  }, [valid, carpetId.data, dye.data, knots, pixels]);

  if (!valid) return <p>Give carpet, dye, k (knots across) and s (pixels per knot).</p>;
  return <canvas id="new" ref={ref} data-drawn={drawn} className="max-w-full" />;
}
