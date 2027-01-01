'use client';

import { DyeId, type CarpetId } from '@gereh/shared';
import { useSearchParams } from 'next/navigation';
import { useLayoutEffect } from 'react';
import { useDye } from './dye-provider';
import { LangLink } from './lang-link';
import { Swatches } from './swatches';

/** The dye named by ?dye=, or the fallback when it is missing or not a dye. */
export function dyeFromAddress(value: string | null, fallback: DyeId): DyeId {
  const parsed = DyeId.safeParse(value);
  return parsed.success ? parsed.data : fallback;
}

/**
 * Applies ?dye= to the page. The page is static, so its HTML is in the fallback dye; this reads
 * the address once the page runs and switches before the next paint, without the fades. Render it
 * inside a Suspense boundary, so only this reads the address and the rest stays static.
 */
export function DyeFromAddress({ fallback }: { fallback: DyeId }) {
  const dye = dyeFromAddress(useSearchParams().get('dye'), fallback);
  const { setDye } = useDye();
  useLayoutEffect(() => setDye(dye, { instant: true }), [dye, setDye]);
  return null;
}

/** The swatch row of a page whose address carries its dye: a choice replaces ?dye=, adding no history. */
export function AddressSwatches() {
  const { dye, setDye } = useDye();
  return (
    <Swatches
      value={dye}
      onChange={(next) => {
        setDye(next);
        const params = new URLSearchParams(window.location.search);
        params.set('dye', next);
        window.history.replaceState(null, '', `?${params}`);
      }}
    />
  );
}

/** A link to the visit page that carries this carpet and the dye the visitor has chosen. */
export function VisitLink({ carpetId, label }: { carpetId: CarpetId; label: string }) {
  const { dye } = useDye();
  return (
    <LangLink className="link" href={`/visit?carpet=${carpetId}&dye=${dye}`}>
      {label}
    </LangLink>
  );
}
