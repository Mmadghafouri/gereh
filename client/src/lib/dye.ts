import { dyeById, type DyeId } from '@gereh/shared';
import type { CSSProperties } from 'react';

/** The CSS variables that color a page in a dye: --dye and --on-dye. */
export function dyeStyle(id: DyeId): CSSProperties {
  const dye = dyeById(id);
  return { '--dye': dye.chip, '--on-dye': dye.onChip } as CSSProperties;
}
