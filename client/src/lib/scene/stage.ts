// What the yard and the room share once built, moved from the demo: the carpet unrolling, the
// camera, the loop, and the controls the page holds.
import type { CarpetId, DyeId, ViewId } from '@gereh/shared';
import type * as T from 'three';
import { lookAround, fit, type Aim } from './camera';
import { ease, type FloorCarpet } from './carpet';
import { disposeAll } from './kit';
import { startLoop } from './loop';

/** What a scene shows when it is built. */
export interface SceneStart {
  carpet: CarpetId;
  dye: DyeId;
  view: ViewId;
  /** Show the carpet already unrolled, move nothing, and jump the camera. */
  reduced: boolean;
}

/** What the page can do with a built scene. */
export interface SceneControls {
  /** Lays down a new carpet or dye, which unrolls along the floor. */
  setCarpet(carpet: CarpetId, dye: DyeId): void;
  setView(view: ViewId): void;
  /** Stops the scene and frees all it holds, its WebGL context included. */
  dispose(): void;
}

interface StageOptions {
  canvas: HTMLCanvasElement;
  renderer: T.WebGLRenderer;
  scene: T.Scene;
  camera: T.PerspectiveCamera;
  carpet: FloorCarpet;
  start: SceneStart;
  framing: Parameters<typeof fit>[3];
  /** How far the view sways on its own. */
  sway: number;
  /** Where the camera looks for a view. */
  aim(view: ViewId, wide: boolean): Aim;
  /** Moves the living details to time t, in seconds. */
  live?(t: number): void;
  /** Runs just before each render, with the camera's elevation. */
  beforeRender?(el: number): void;
}

export function stage(o: StageOptions): SceneControls {
  const { canvas: cv, renderer: r, scene: sc, camera: cam, carpet, start } = o;
  const { reduced } = start;
  // Fewer knots on small screens; decided once, as the demo does.
  const small = innerWidth < 860;
  let { carpet: carpetId, dye, view } = start;
  // On first load the unroll starts part way.
  let prog = reduced ? 1 : 0.6;
  let wide = true;

  carpet.paint(carpetId, dye, small);
  carpet.unroll(ease(prog));
  // Compile every shader now, those for objects out of view included: compiling holds the
  // graphics card, and a view that first shows an object would otherwise stop to compile it.
  r.compile(sc, cam);

  const look = lookAround(cv, () => loop.kick());
  const loop = startLoop(
    cv,
    (now, dt) => {
      if (prog < 1) {
        prog = Math.min(1, prog + dt / 3.2);
        carpet.unroll(ease(prog));
      }
      o.live?.(reduced ? 1 : now / 1000);
      const el = look.step(cam, o.aim(view, wide), dt, now, {
        top: view === 'carpet',
        reduced,
        sway: o.sway,
      });
      o.beforeRender?.(el);
      r.render(sc, cam);
    },
    () => {
      const w = fit(cv, r, cam, o.framing);
      if (w !== null) wide = w;
    },
  );

  return {
    setCarpet(next, nextDye) {
      if (next === carpetId && nextDye === dye) return;
      carpetId = next;
      dye = nextDye;
      carpet.paint(carpetId, dye, small);
      prog = reduced ? 1 : 0;
      carpet.unroll(ease(prog));
      loop.kick();
    },
    setView(next) {
      view = next;
      loop.kick();
    },
    dispose() {
      loop.stop();
      look.dispose();
      disposeAll(sc, r);
    },
  };
}
