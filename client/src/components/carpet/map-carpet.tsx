'use client';

import { carpetById, type CarpetId } from '@gereh/shared';
import { useEffect, useState } from 'react';
import { drawCarpet, putDrawing } from '@/lib/loom';

/** Knots across each small carpet on the map. */
const MAP_KNOTS = 200;

/** A small drawing of a town's carpet, in its default dye, for an SVG map: 40 by 60 units. */
export function MapCarpet({ carpetId, x, y }: { carpetId: CarpetId; x: number; y: number }) {
  const [href, setHref] = useState<string>();

  useEffect(() => {
    let current = true;
    const { defaultDye } = carpetById(carpetId);
    void drawCarpet({
      carpet: carpetId,
      dye: defaultDye,
      knotsAcross: MAP_KNOTS,
      pixelsPerKnot: 1,
    }).then((drawing) => {
      if (!current) return;
      const canvas = document.createElement('canvas');
      putDrawing(canvas, drawing);
      setHref(canvas.toDataURL());
    });
    return () => {
      current = false;
    };
  }, [carpetId]);

  return <image x={x} y={y} width={40} height={60} preserveAspectRatio="none" href={href} />;
}
