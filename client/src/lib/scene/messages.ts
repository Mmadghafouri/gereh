// What the page and a scene's worker say to each other. Types only: the page imports this
// without pulling in Three.js.
import type { CarpetId, DyeId, ViewId } from '@gereh/shared';
import type { SceneSetup } from './stage';

/** The two 3D places; the other two views look at the carpet inside whichever is open. */
export type SceneId = Extract<ViewId, 'yard' | 'room'>;

export type ToWorker =
  /** `carpets`: a port to the page's carpet worker, which draws the scene's carpets. */
  | {
      type: 'build';
      scene: SceneId;
      canvas: OffscreenCanvas;
      setup: SceneSetup;
      carpets: MessagePort | null;
    }
  | { type: 'carpet'; carpet: CarpetId; dye: DyeId }
  | { type: 'view'; view: ViewId }
  | { type: 'resize'; width: number; height: number }
  | { type: 'run'; on: boolean }
  | { type: 'down'; x: number; y: number }
  | { type: 'move'; x: number; y: number }
  | { type: 'up' }
  | { type: 'key'; key: string }
  /** Answer `frame` once the next frame is drawn; with `read`, send it as a PNG data URL. */
  | { type: 'frame'; id: number; read: boolean }
  | { type: 'dispose' };

export type FromWorker =
  | { type: 'built' }
  /** The scene could not start here: no WebGL, or no animation frames, in a worker. */
  | { type: 'failed'; reason: string }
  | { type: 'frame'; id: number; png?: string }
  | { type: 'disposed' };
