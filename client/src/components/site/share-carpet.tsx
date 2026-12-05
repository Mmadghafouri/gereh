'use client';

import { carpetById, dyeById, type CarpetId, type DyeId } from '@gereh/shared';
import { useState } from 'react';
import { CarpetCanvas } from '@/components/carpet/carpet-canvas';

/**
 * The carpet on a share image, for the scratch page dev/share. It marks itself `data-drawn`
 * once the drawing has arrived, so the script that screenshots it knows when to.
 */
export function ShareCarpet({ carpetId, dye }: { carpetId: CarpetId; dye: DyeId }) {
  const [drawn, setDrawn] = useState(false);
  const carpet = carpetById(carpetId);
  return (
    <div data-drawn={drawn || undefined}>
      <CarpetCanvas
        carpetId={carpetId}
        dye={dye}
        knotsAcross={carpet.knotsAcross}
        pixelsPerKnot={1}
        label={`${carpet.name} in ${dyeById(dye).name}`}
        className="carpet-shadow block h-[470px] w-auto"
        onDrawn={() => setDrawn(true)}
      />
    </div>
  );
}
