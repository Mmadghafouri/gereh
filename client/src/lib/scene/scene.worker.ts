// One scene, running in its own worker on a canvas the page handed over: building, shaders,
// carpets and every frame happen here, so the page's main thread never waits for them.
// First: Three.js needs it as it loads.
import './worker-window';
import { drawThrough } from '@/lib/loom';
import { buildScene } from './build';
import type { FromWorker, ToWorker } from './messages';
import type { Scene } from './stage';

const post = (message: FromWorker) => self.postMessage(message);

/** The scene, once asked to build: every message after waits for it, in the order sent. */
let scene: Promise<Scene | null> | null = null;
let canvas: OffscreenCanvas | null = null;

/** The canvas's current drawing as a PNG data URL. Call it just after a frame is drawn. */
async function png(cv: OffscreenCanvas) {
  const blob = await cv.convertToBlob();
  return new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });
}

async function build(m: Extract<ToWorker, { type: 'build' }>): Promise<Scene | null> {
  if (typeof requestAnimationFrame !== 'function') {
    post({ type: 'failed', reason: 'no animation frames in a worker' });
    return null;
  }
  canvas = m.canvas;
  if (m.carpets) drawThrough(m.carpets);
  try {
    const built = await buildScene(m.scene, m.canvas, m.setup);
    post({ type: 'built' });
    return built;
  } catch (error) {
    post({ type: 'failed', reason: String(error) });
    return null;
  }
}

function apply(s: Scene, m: ToWorker) {
  switch (m.type) {
    case 'carpet':
      s.setCarpet(m.carpet, m.dye);
      break;
    case 'view':
      s.setView(m.view);
      break;
    case 'resize':
      s.resize(m.width, m.height);
      break;
    case 'run':
      s.run(m.on);
      break;
    case 'down':
      s.input.down(m.x, m.y);
      break;
    case 'move':
      s.input.move(m.x, m.y);
      break;
    case 'up':
      s.input.up();
      break;
    case 'key':
      s.input.key(m.key);
      break;
    case 'frame': {
      const cv = canvas!;
      s.afterFrame(() => {
        if (!m.read) post({ type: 'frame', id: m.id });
        // Read now, while the drawing is in the canvas; the conversion finishes later.
        else void png(cv).then((data) => post({ type: 'frame', id: m.id, png: data }));
      });
      break;
    }
  }
}

self.onmessage = (event: MessageEvent<ToWorker>) => {
  const m = event.data;
  if (m.type === 'build') {
    scene = build(m);
    return;
  }
  if (!scene) return;
  if (m.type === 'dispose') {
    void scene.then((s) => {
      s?.dispose();
      post({ type: 'disposed' });
      self.close();
    });
    return;
  }
  void scene.then((s) => s && apply(s, m));
};
