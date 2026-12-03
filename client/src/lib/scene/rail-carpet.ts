// The rail's carpet drawings, which the demo reused in the scenes: hung from the porch, spread
// on the takht, and woven into cushions.
import { carpetById, type CarpetId } from '@gereh/shared';
import { knotRug, paletteFor, railDetail } from '@/lib/loom';

/** A carpet drawn as the home page's rail draws it, in its default dye. */
export function railCarpet(id: CarpetId) {
  const q = carpetById(id);
  const cv = document.createElement('canvas');
  const { knotsAcross, pixelsPerKnot } = railDetail(q);
  knotRug(cv, q, paletteFor(q.defaultDye), knotsAcross, pixelsPerKnot);
  return cv;
}
