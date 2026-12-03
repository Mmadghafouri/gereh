// One scene, running in its own worker on a canvas the page handed over: building, shaders,
// carpets and every frame happen here, so the page's main thread never waits for them.
// First: Three.js needs it as it loads.
import './worker-window';
import { buildScene } from './build';
import type { FromWorker, ToWorker } from './messages';
import type { Scene } from './stage';

const post = (message: FromWorker) => self.postMessage(message);

let scene: Scene | null = null;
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

self.onmessage = (event: MessageEvent<ToWorker>) => {
  const m = event.data;
  if (m.type === 'build') {
    if (typeof requestAnimationFrame !== 'function') {
      post({ type: 'failed', reason: 'no animation frames in a worker' });
      return;
    }
    try {
      canvas = m.canvas;
      scene = buildScene(m.scene, m.canvas, m.setup);
      post({ type: 'built' });
    } catch (error) {
      post({ type: 'failed', reason: String(error) });
    }
    return;
  }
  if (m.type === 'dispose') {
    scene?.dispose();
    scene = null;
    post({ type: 'disposed' });
    self.close();
    return;
  }
  if (!scene) return;
  switch (m.type) {
    case 'carpet':
      scene.setCarpet(m.carpet, m.dye);
      break;
    case 'view':
      scene.setView(m.view);
      break;
    case 'resize':
      scene.resize(m.width, m.height);
      break;
    case 'run':
      scene.run(m.on);
      break;
    case 'down':
      scene.input.down(m.x, m.y);
      break;
    case 'move':
      scene.input.move(m.x, m.y);
      break;
    case 'up':
      scene.input.up();
      break;
    case 'key':
      scene.input.key(m.key);
      break;
    case 'frame': {
      const cv = canvas!;
      scene.afterFrame(() => {
        if (!m.read) post({ type: 'frame', id: m.id });
        // Read now, while the drawing is in the canvas; the conversion finishes later.
        else void png(cv).then((data) => post({ type: 'frame', id: m.id, png: data }));
      });
      break;
    }
  }
};
