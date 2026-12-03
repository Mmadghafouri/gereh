// The rail's carpet drawings, which the demo reused in the scenes: hung from the porch, spread
// on the takht, and woven into cushions.
import { carpetById, type CarpetId } from '@gereh/shared';
import { drawCarpet, newCanvas, putDrawing, railDetail, type AnyCanvas } from '@/lib/loom';

/**
 * Carpets drawn as the home page's rail draws them, each in its default dye, on canvases of
 * their own. The drawings are made off the scene's thread, so its frames never wait for them.
 */
export async function railCarpets<Id extends CarpetId>(ids: readonly Id[]) {
  const drawn = await Promise.all(
    ids.map((id) => {
      const q = carpetById(id);
      return drawCarpet({ carpet: id, dye: q.defaultDye, ...railDetail(q) });
    }),
  );
  return Object.fromEntries(
    ids.map((id, i) => {
      const canvas = newCanvas();
      putDrawing(canvas, drawn[i]!);
      return [id, canvas];
    }),
  ) as Record<Id, AnyCanvas>;
}
