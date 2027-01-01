'use client';

import { carpetById, dyeById, labels, type CarpetId, type DyeId } from '@gereh/shared';
import { useState } from 'react';
import { CarpetCanvas } from '@/components/carpet/carpet-canvas';
import { useLang } from '@/lib/lang';

/**
 * The carpet on a share image, for the scratch page dev/share. It marks itself `data-drawn`
 * once the drawing has arrived, so the script that screenshots it knows when to.
 */
export function ShareCarpet({ carpetId, dye }: { carpetId: CarpetId; dye: DyeId }) {
  const [drawn, setDrawn] = useState(false);
  const lang = useLang();
  const carpet = carpetById(carpetId, lang);
  return (
    <div data-drawn={drawn || undefined}>
      <CarpetCanvas
        carpetId={carpetId}
        dye={dye}
        knotsAcross={carpet.knotsAcross}
        pixelsPerKnot={1}
        label={labels[lang].carpetInDye(carpet.name, dyeById(dye, lang).name)}
        className="carpet-shadow block h-[470px] w-auto"
        onDrawn={() => setDrawn(true)}
      />
    </div>
  );
}
