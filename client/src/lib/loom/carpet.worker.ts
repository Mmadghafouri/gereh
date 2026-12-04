// Draws carpets off the main thread, for the page and for the scenes' workers, and keeps each
// drawing so a carpet asked for again comes back at once. Answers with a copy of the kept bitmap.
import { carpetById } from '@gereh/shared';
import { drawingKey, type CarpetOrder, type DrawAnswer, type DrawAsk } from './draw-messages';
import { knotRug } from './knot-rug';
import { paletteFor } from './palette';

/** How much the kept drawings may hold, in bytes: room for the large ones in a few dyes. */
const BUDGET = 96 * 1024 * 1024;

/** Kept drawings, the most recently used last. */
const kept = new Map<string, ImageBitmap>();
let bytes = 0;

function drawing(order: CarpetOrder) {
  const key = drawingKey(order);
  let bitmap = kept.get(key);
  if (bitmap) kept.delete(key);
  else {
    const canvas = new OffscreenCanvas(1, 1);
    const { carpet, dye, knotsAcross, pixelsPerKnot } = order;
    knotRug(canvas, carpetById(carpet), paletteFor(dye), knotsAcross, pixelsPerKnot);
    bitmap = canvas.transferToImageBitmap();
    bytes += bitmap.width * bitmap.height * 4;
  }
  kept.set(key, bitmap);
  // Forget the least recently used, never the one just asked for. Each answer was a copy, so
  // closing a kept bitmap takes nothing from anyone.
  for (const [oldKey, old] of kept) {
    if (bytes <= BUDGET || oldKey === key) break;
    kept.delete(oldKey);
    bytes -= old.width * old.height * 4;
    old.close();
  }
  return bitmap;
}

function answer(to: { postMessage(m: DrawAnswer): void }, ask: DrawAsk) {
  try {
    to.postMessage({ id: ask.id, bitmap: drawing(ask.order) });
  } catch (error) {
    to.postMessage({ id: ask.id, error: String(error) });
  }
}

self.onmessage = (event: MessageEvent<DrawAsk | { port: MessagePort }>) => {
  const m = event.data;
  // A scene's worker, asking through a port of its own.
  if ('port' in m) m.port.onmessage = (e: MessageEvent<DrawAsk>) => answer(m.port, e.data);
  else answer(self, m);
};
