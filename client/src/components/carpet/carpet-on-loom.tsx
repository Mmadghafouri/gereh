'use client';

import { craftPage } from '@gereh/shared';
import { useEffect, useRef, useState } from 'react';
import { Slider } from '@/components/ui/slider';
import { useLang } from '@/lib/lang';
import { drawLoom, loom, weaveCarpet, type Drawing } from '@/lib/loom';

/** The Toranj on the loom, woven up to the row the slider is on. */
export function CarpetOnLoom() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [rug, setRug] = useState<Drawing | null>(null);
  const [row, setRow] = useState(loom.startRow);
  const t = craftPage[useLang()];

  useEffect(() => {
    let current = true;
    void weaveCarpet().then((drawing) => current && setRug(drawing));
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    if (ref.current && rug) drawLoom(ref.current, rug, row);
  }, [rug, row]);

  return (
    <section aria-label={t.weaveLabel} className="max-md:max-w-[440px]">
      <div className="bg-warp p-4">
        <canvas
          ref={ref}
          width={loom.canvasWidth}
          height={loom.canvasHeight}
          role="img"
          aria-label={t.loomLabel}
          className="mx-auto h-auto w-auto max-h-[max(380px,calc(100vh-250px))]"
        />
      </div>
      <Slider
        className="mt-[.8rem] grid gap-[.2rem]"
        min={0}
        max={loom.rows}
        value={row}
        onValueChange={(value) => {
          if (typeof value === 'number') setRow(value);
        }}
        label={t.rowCount(row, loom.rows, row * loom.knotsAcross)}
      />
    </section>
  );
}
