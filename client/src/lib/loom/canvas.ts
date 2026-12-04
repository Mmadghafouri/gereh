// Canvases that work wherever the drawing code runs: on the page, or in a worker, which has no
// document and draws on OffscreenCanvas instead.

/** A canvas on the page or in a worker. */
export type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;

/** A new canvas, w by h: an element on the page, an OffscreenCanvas in a worker. */
export function newCanvas(w = 300, h = 150): AnyCanvas {
  if (typeof document === 'undefined') return new OffscreenCanvas(w, h);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

/**
 * The canvas's 2D context. An OffscreenCanvas's context draws exactly as an element's does; it
 * only lacks the element's few methods for focus and scrolling, which the drawing code never
 * uses, so both are typed as the element's.
 */
export function context2d(
  canvas: AnyCanvas,
  options?: CanvasRenderingContext2DSettings,
): CanvasRenderingContext2D {
  const c = canvas.getContext('2d', options) as CanvasRenderingContext2D | null;
  if (!c) throw new Error('2D canvas is not available');
  return c;
}
