// What is asked of the carpet worker, and what it answers.
import type { CarpetId, DyeId } from '@gereh/shared';

/** A carpet to draw: which, in which dye, and at what detail. */
export interface CarpetOrder {
  carpet: CarpetId;
  dye: DyeId;
  knotsAcross: number;
  pixelsPerKnot: number;
}

export interface DrawAsk {
  id: number;
  order: CarpetOrder;
}

export type DrawAnswer = { id: number; bitmap: ImageBitmap } | { id: number; error: string };

/** One key per distinct drawing. */
export const drawingKey = (o: CarpetOrder) =>
  `${o.carpet} ${o.dye} ${o.knotsAcross} ${o.pixelsPerKnot}`;
