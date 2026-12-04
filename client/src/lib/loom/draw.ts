// Drawing carpets without holding up whoever asks. On the page, the carpet worker draws them; a
// scene's worker asks it through a port the page gives it. Where no worker can draw, the carpet
// is drawn where it was asked for, through the page's queue, one at a time, as before.
import { carpetById } from '@gereh/shared';
import { context2d, newCanvas, type AnyCanvas } from './canvas';
import type { CarpetOrder, DrawAnswer, DrawAsk } from './draw-messages';
import { knotRug } from './knot-rug';
import { paletteFor } from './palette';
import { enqueueDraw } from './queue';

export type { CarpetOrder } from './draw-messages';

/** A finished drawing, to copy onto a canvas with putDrawing. */
export type Drawing = ImageBitmap | AnyCanvas;

interface Line {
  postMessage(message: DrawAsk): void;
  onmessage: ((event: MessageEvent<DrawAnswer>) => void) | null;
}

/**
 * How long a drawing may take before it is drawn here instead: far longer than the largest takes,
 * so it only ever covers a carpet worker that stopped without a word.
 */
const GIVE_UP_MS = 20_000;

/** Where drawings come from: the worker or a port to it, none, or not decided yet. */
let line: Line | null | undefined;
let worker: Worker | null = null;
/** The carpet worker could not start or stopped: drawings are made here from now on. */
let workerFailed = false;
let nextId = 0;
const waiting = new Map<number, (answer: DrawAnswer | null) => void>();

/** Draws here from now on, and here too every drawing still waiting for the worker. */
function giveUpOnWorker() {
  workerFailed = true;
  line = null;
  for (const settle of waiting.values()) settle(null);
  waiting.clear();
}

function listen(to: Line) {
  to.onmessage = (event) => waiting.get(event.data.id)?.(event.data);
  line = to;
}

/** On the page: the carpet worker, started the first time it is needed, or null without one. */
function pageWorker() {
  if (workerFailed) return null;
  if (worker) return worker;
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return null;
  try {
    worker = new Worker(new URL('./carpet.worker.ts', import.meta.url), {
      type: 'module',
      name: 'carpets',
    });
  } catch {
    workerFailed = true;
    return null;
  }
  // The script did not load, or the worker failed outright.
  worker.onerror = (event) => {
    event.preventDefault();
    giveUpOnWorker();
  };
  return worker;
}

function lineNow(): Line | null {
  if (line !== undefined) return line;
  // In a worker no port was given: draw here.
  if (typeof document === 'undefined') return (line = null);
  const w = pageWorker();
  if (w) listen(w);
  else line = null;
  return line ?? null;
}

/**
 * On the page: a new port to the carpet worker, for a scene's worker to draw through. Null when
 * there is no carpet worker.
 */
export function carpetPort(): MessagePort | null {
  const w = pageWorker();
  if (!w) return null;
  const { port1, port2 } = new MessageChannel();
  w.postMessage({ port: port1 }, [port1]);
  return port2;
}

/** In a scene's worker: draw through the port the page gave. */
export function drawThrough(port: MessagePort) {
  listen(port as unknown as Line);
}

function drawHere(order: CarpetOrder): Promise<Drawing> {
  const run = (resolve: (d: Drawing) => void) => {
    const canvas = newCanvas();
    const { carpet, dye, knotsAcross, pixelsPerKnot } = order;
    knotRug(canvas, carpetById(carpet), paletteFor(dye), knotsAcross, pixelsPerKnot);
    resolve(canvas);
  };
  return new Promise((resolve) => {
    // On the page, one drawing at a time, letting the page breathe in between.
    if (typeof document === 'undefined') run(resolve);
    else enqueueDraw(() => run(resolve));
  });
}

/**
 * Draws a carpet, the same pixels as knotRug gives, off the main thread where it can. A drawing
 * asked for again comes back without being drawn again. If the worker cannot draw (no 2D canvas
 * in workers), this and every later drawing is made here instead.
 */
export function drawCarpet(order: CarpetOrder): Promise<Drawing> {
  const to = lineNow();
  if (!to) return drawHere(order);
  const id = ++nextId;
  return new Promise((resolve) => {
    const timer = setTimeout(() => waiting.get(id)?.(null), GIVE_UP_MS);
    waiting.set(id, (answer) => {
      clearTimeout(timer);
      waiting.delete(id);
      if (answer && 'bitmap' in answer) resolve(answer.bitmap);
      else {
        // The worker could not draw it (no 2D canvas there), or never answered.
        if (answer) giveUpOnWorker();
        resolve(drawHere(order));
      }
    });
    to.postMessage({ id, order });
  });
}

/** Sizes the canvas to the drawing and copies it in, as knotRug would have drawn it there. */
export function putDrawing(canvas: AnyCanvas, drawing: Drawing) {
  canvas.width = drawing.width;
  canvas.height = drawing.height;
  context2d(canvas).drawImage(drawing, 0, 0);
}
