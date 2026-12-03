'use client';

import { carpetById, type CarpetId } from '@gereh/shared';
import { useEffect, useState } from 'react';
import { enqueueDraw, knotRug, paletteFor } from '@/lib/loom';

/** Knots across each small carpet on the map. */
const MAP_KNOTS = 200;

/** A small drawing of a town's carpet, in its default dye, for an SVG map: 40 by 60 units. */
export function MapCarpet({ carpetId, x, y }: { carpetId: CarpetId; x: number; y: number }) {
  const [href, setHref] = useState<string>();

  useEffect(
    () =>
      enqueueDraw(() => {
        const carpet = carpetById(carpetId);
        const canvas = document.createElement('canvas');
        knotRug(canvas, carpet, paletteFor(carpet.defaultDye), MAP_KNOTS, 1);
        setHref(canvas.toDataURL());
      }),
    [carpetId],
  );

  return <image x={x} y={y} width={40} height={60} preserveAspectRatio="none" href={href} />;
}
