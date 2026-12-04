// Runs a scene for the page: in a worker where the browser can hand a canvas to one, and on the
// page's main thread where it cannot. Either way the page holds the same SceneHandle. This file
// does not load Three.js; each path loads it only when it builds.
import type { CarpetId, DyeId, ViewId } from '@gereh/shared';
import { carpetPort } from '@/lib/loom';
import { isLookKey } from './camera';
import type { FromWorker, SceneId, ToWorker } from './messages';
import type { Scene, SceneControls, SceneSetup, SceneStart } from './stage';

/** A scene as the page holds it. */
export interface SceneHandle extends SceneControls {
  /**
   * Shows the scene (its frames run while it is on screen) or pauses it. With `drawn`, calls it
   * once a frame has been drawn since: the page swaps scenes then, so none appears half-built.
   */
  show(on: boolean, drawn?: () => void): void;
  /** The next frame, as a PNG data URL: what the end-to-end tests compare. */
  readFrame(): Promise<string>;
}

/** What a scene is told from the page, by whichever path runs it. */
type Sink = Pick<Scene, 'resize' | 'run'> & Scene['input'];

/**
 * Passes the canvas's size, whether it can be seen, and the visitor's pointer and keys on to
 * the scene. Frames run only while `active()`, on screen, and in a visible tab. Returns a
 * function that updates whether it can be seen, and one that stops it all.
 */
function wire(canvas: HTMLCanvasElement, sink: Sink, active: () => boolean) {
  let onScreen = true;
  const update = () => sink.run(active() && onScreen && !document.hidden);
  const resized = new ResizeObserver(() => sink.resize(canvas.clientWidth, canvas.clientHeight));
  resized.observe(canvas);
  const shown = new IntersectionObserver((e) => {
    onScreen = e[0]!.isIntersecting;
    update();
  });
  shown.observe(canvas);
  document.addEventListener('visibilitychange', update);

  const down = (e: PointerEvent) => {
    canvas.setPointerCapture(e.pointerId);
    sink.down(e.clientX, e.clientY);
  };
  const move = (e: PointerEvent) => sink.move(e.clientX, e.clientY);
  const up = () => sink.up();
  const key = (e: KeyboardEvent) => {
    if (!isLookKey(e.key)) return;
    e.preventDefault();
    sink.key(e.key);
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('keydown', key);

  return {
    update,
    stop() {
      resized.disconnect();
      shown.disconnect();
      document.removeEventListener('visibilitychange', update);
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('keydown', key);
    },
  };
}

function setupFor(canvas: HTMLCanvasElement, start: SceneStart): SceneSetup {
  return {
    ...start,
    width: canvas.clientWidth,
    height: canvas.clientHeight,
    pixelRatio: devicePixelRatio,
    // Decided once, as the demo does.
    small: innerWidth < 860,
  };
}

/** Whether this browser can hand a canvas to a worker. The worker itself checks for WebGL. */
const canUseWorker = () =>
  typeof OffscreenCanvas !== 'undefined' &&
  typeof Worker !== 'undefined' &&
  'transferControlToOffscreen' in HTMLCanvasElement.prototype;

/** Holds commands until a scene is built, then passes them straight on. */
function whenBuilt<S>() {
  let built: S | null = null;
  let waiting: ((s: S) => void)[] = [];
  return {
    run(fn: (s: S) => void) {
      if (built) fn(built);
      else waiting.push(fn);
    },
    built(s: S) {
      built = s;
      for (const fn of waiting) fn(s);
      waiting = [];
    },
  };
}

/** The scene in its own worker. Calls `failed` if the worker cannot draw it. */
function inWorker(
  id: SceneId,
  canvas: HTMLCanvasElement,
  start: SceneStart,
  failed: () => void,
): SceneHandle {
  const worker = new Worker(new URL('./scene.worker.ts', import.meta.url), {
    type: 'module',
    name: `scene ${id}`,
  });
  const send = (m: ToWorker, transfer: Transferable[] = []) => worker.postMessage(m, transfer);
  let active = false;
  let done = false;
  let nextFrame = 0;
  const frames = new Map<number, (png?: string) => void>();
  const afterFrame = (read: boolean, then: (png?: string) => void) => {
    const n = ++nextFrame;
    frames.set(n, then);
    send({ type: 'frame', id: n, read });
  };

  const setup = setupFor(canvas, start);
  const offscreen = canvas.transferControlToOffscreen();
  const carpets = carpetPort();
  send({ type: 'build', scene: id, canvas: offscreen, setup, carpets }, [
    offscreen,
    ...(carpets ? [carpets] : []),
  ]);
  const links = wire(
    canvas,
    {
      resize: (width, height) => send({ type: 'resize', width, height }),
      run: (on) => send({ type: 'run', on }),
      down: (x, y) => send({ type: 'down', x, y }),
      move: (x, y) => send({ type: 'move', x, y }),
      up: () => send({ type: 'up' }),
      key: (key) => (send({ type: 'key', key }), true),
    },
    () => active,
  );

  const stop = () => {
    if (done) return;
    done = true;
    links.stop();
  };
  worker.onmessage = (event: MessageEvent<FromWorker>) => {
    const m = event.data;
    if (m.type === 'failed') {
      if (done) return;
      stop();
      worker.terminate();
      failed();
    } else if (m.type === 'frame') {
      frames.get(m.id)?.(m.png);
      frames.delete(m.id);
    } else if (m.type === 'disposed') worker.terminate();
  };
  worker.onerror = (event) => {
    event.preventDefault();
    // An error after the scene was given up changes nothing: the page has moved on.
    if (done) return;
    console.warn('3D scene stopped in its worker', event.message);
    stop();
    worker.terminate();
    failed();
  };

  return {
    setCarpet: (carpet, dye) => send({ type: 'carpet', carpet, dye }),
    setView: (view) => send({ type: 'view', view }),
    show(on, drawn) {
      active = on;
      links.update();
      if (drawn) afterFrame(false, () => drawn());
    },
    readFrame: () => new Promise((resolve) => afterFrame(true, (png) => resolve(png ?? ''))),
    dispose() {
      if (done) return;
      stop();
      // The worker frees its WebGL context, says so, and closes; terminating it is then safe.
      send({ type: 'dispose' });
    },
  };
}

/**
 * The scene on the page's main thread. A scene that is not shown keeps only the latest carpet
 * and lays it down when shown again: drawing a carpet here holds the page.
 */
function onPage(
  id: SceneId,
  canvas: HTMLCanvasElement,
  start: SceneStart,
  failed: (error: unknown) => void,
): SceneHandle {
  const scene = whenBuilt<Scene>();
  let active = false;
  let done = false;
  let pending: [CarpetId, DyeId] | null = null;
  let links: ReturnType<typeof wire> | null = null;

  import('./build')
    .then(({ buildScene }) => buildScene(id, canvas, setupFor(canvas, start)))
    .then((built) => {
      if (done) {
        built.dispose();
        return;
      }
      links = wire(canvas, { ...built.input, resize: built.resize, run: built.run }, () => active);
      links.update();
      scene.built(built);
    })
    .catch((error: unknown) => {
      if (!done) failed(error);
    });

  const apply = () => {
    if (!pending) return;
    const [carpet, dye] = pending;
    pending = null;
    scene.run((s) => s.setCarpet(carpet, dye));
  };

  return {
    setCarpet(carpet, dye) {
      pending = [carpet, dye];
      if (active) apply();
    },
    setView: (view: ViewId) => scene.run((s) => s.setView(view)),
    show(on, drawn) {
      active = on;
      if (on) apply();
      links?.update();
      if (drawn) scene.run((s) => s.afterFrame(drawn));
    },
    readFrame: () =>
      new Promise((resolve) => scene.run((s) => s.afterFrame(() => resolve(canvas.toDataURL())))),
    dispose() {
      if (done) return;
      done = true;
      links?.stop();
      scene.run((s) => s.dispose());
    },
  };
}

/**
 * Starts a scene on a new canvas placed in `host`: in a worker where it can, on the page where
 * it cannot. `makeCanvas` gives a fresh canvas each time: a canvas handed to a worker can never
 * be drawn on by the page. Calls `failed` when neither path can draw it, for want of WebGL.
 */
export function startScene(
  id: SceneId,
  host: HTMLElement,
  makeCanvas: () => HTMLCanvasElement,
  start: SceneStart,
  failed: (error: unknown) => void,
): SceneHandle {
  let canvas = makeCanvas();
  host.append(canvas);
  let current: SceneHandle;
  // What the page asked of the scene so far, replayed if the worker fails and the page takes over.
  let carpet: [CarpetId, DyeId] = [start.carpet, start.dye];
  let view = start.view;
  let shown: [boolean, (() => void) | undefined] = [false, undefined];
  let disposed = false;

  const onPageInstead = () => {
    if (disposed) return;
    canvas.remove();
    canvas = makeCanvas();
    host.append(canvas);
    current = onPage(id, canvas, { ...start, carpet: carpet[0], dye: carpet[1], view }, (error) => {
      canvas.remove();
      failed(error);
    });
    current.show(...shown);
  };
  current = canUseWorker()
    ? inWorker(id, canvas, start, onPageInstead)
    : onPage(id, canvas, start, (error) => {
        canvas.remove();
        failed(error);
      });

  return {
    setCarpet(c, d) {
      carpet = [c, d];
      current.setCarpet(c, d);
    },
    setView(v) {
      view = v;
      current.setView(v);
    },
    show(on, drawn) {
      shown = [on, drawn];
      current.show(on, drawn);
    },
    readFrame: () => current.readFrame(),
    dispose() {
      disposed = true;
      current.dispose();
      canvas.remove();
    },
  };
}
