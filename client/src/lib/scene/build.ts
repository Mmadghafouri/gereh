// Builds either scene. Used by the scene worker and, where a worker cannot draw, by the page.
// Import it only lazily: it brings in Three.js.
import type { AnyCanvas } from '@/lib/loom';
import type { SceneId } from './messages';
import { createRoom } from './room';
import type { Scene, SceneSetup } from './stage';
import { createYard } from './yard';

/**
 * Builds the scene on the canvas and draws its first frame, once its carpets are drawn. Fails
 * when WebGL is unavailable.
 */
export function buildScene(id: SceneId, canvas: AnyCanvas, setup: SceneSetup): Promise<Scene> {
  return id === 'yard' ? createYard(canvas, setup) : createRoom(canvas, setup);
}
