// What the yard and the room share once built, moved from the demo: the carpet unrolling, the
// camera, the loop, and the controls the page holds. Nothing here touches the page, so a scene
// runs the same on the page's main thread and in a worker; drivers.ts connects it to the page.
import type { CarpetId, DyeId, ViewId } from '@gereh/shared';
import type * as T from 'three';
import { fit, lookAround, type Aim, type LookInput } from './camera';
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

/** What a scene is built with: what it shows, and what it needs to know of the page. */
export interface SceneSetup extends SceneStart {
  /** The canvas's size in CSS pixels. */
  width: number;
  height: number;
  /** The screen's device pixel ratio. */
  pixelRatio: number;
  /** A narrow window (under 860px): the floor carpet gets fewer knots. */
  small: boolean;
}

/** What the page can do with a built scene. */
export interface SceneControls {
  /** Lays down a new carpet or dye, which unrolls along the floor. */
  setCarpet(carpet: CarpetId, dye: DyeId): void;
  setView(view: ViewId): void;
  /** Stops the scene and frees all it holds, its WebGL context included. */
  dispose(): void;
}

/** A built scene, with what its driver passes on from the page. */
export interface Scene extends SceneControls {
  /** The canvas has a new size, in CSS pixels. */
  resize(width: number, height: number): void;
  /** Whether the scene can be seen: frames then run on their own. */
  run(on: boolean): void;
  input: LookInput;
  /**
   * Calls `then` just after the next frame is drawn, while the drawing is still in the canvas:
   * the scenes do not keep it after.
   */
  afterFrame(then: () => void): void;
}

interface StageOptions {
  renderer: T.WebGLRenderer;
  scene: T.Scene;
  camera: T.PerspectiveCamera;
  carpet: FloorCarpet;
  setup: SceneSetup;
  framing: Parameters<typeof fit>[4];
  /** How far the view sways on its own. */
  sway: number;
  /** Where the camera looks for a view. */
  aim(view: ViewId, wide: boolean): Aim;
  /** Moves the living details to time t, in seconds. They move in every frame, but with reduced motion. */
  live?(t: number): void;
  /**
   * Runs just before each render, with the camera's elevation, and whether the carpet has moved
   * or changed since the render before.
   */
  beforeRender?(el: number, carpetMoved: boolean): void;
}

/** Lays the first carpet down, compiles every shader, and draws the first frame. */
export async function stage(o: StageOptions): Promise<Scene> {
  const { renderer: r, scene: sc, camera: cam, carpet, setup } = o;
  const { reduced, small } = setup;
  let { carpet: carpetId, dye, view } = setup;
  // On first load the unroll starts part way.
  let prog = reduced ? 1 : 0.6;
  let wide = true;
  let after: (() => void)[] = [];
  let stopped = false;
  // The carpet asked for last, while it is being drawn.
  let asked = 0;
  let laying: Promise<void> = Promise.resolve();
  let carpetMoved = false;
  const unroll = () => {
    carpet.unroll(ease(prog));
    carpetMoved = true;
  };

  (await carpet.load(carpetId, dye, small))();
  unroll();

  const resize = (w: number, h: number) => {
    const next = fit(w, h, r, cam, o.framing);
    if (next !== null) wide = next;
  };
  resize(setup.width, setup.height);
  // Compile every shader now, those for objects out of view included: compiling holds the
  // graphics card, and a view that first shows an object would otherwise stop to compile it.
  r.compile(sc, cam);

  const look = lookAround(() => loop.kick());
  // Draws a frame, and says whether the next could differ: while the carpet unrolls, the living
  // details move, or the camera glides or sways. Once none do, the loop waits for a change.
  const loop = startLoop((now, dt) => {
    const unrolling = prog < 1;
    if (unrolling) {
      prog = Math.min(1, prog + dt / 3.2);
      unroll();
    }
    const living = !!o.live && !reduced;
    o.live?.(reduced ? 1 : now / 1000);
    const camera = look.step(cam, o.aim(view, wide), dt, now, {
      top: view === 'carpet',
      reduced,
      sway: o.sway,
    });
    o.beforeRender?.(camera.el, carpetMoved);
    carpetMoved = false;
    r.render(sc, cam);
    const waiting = after;
    after = [];
    for (const then of waiting) then();
    return unrolling || living || camera.moved;
  });

  return {
    setCarpet(next, nextDye) {
      if (next === carpetId && nextDye === dye) return;
      carpetId = next;
      dye = nextDye;
      const ask = ++asked;
      // The carpet before stays until the new one is drawn; then the new one unrolls. A carpet
      // asked for in between replaces it.
      laying = carpet.load(next, nextDye, small).then((lay) => {
        if (ask !== asked || stopped) return;
        lay();
        prog = reduced ? 1 : 0;
        unroll();
        loop.kick();
      });
    },
    setView(next) {
      view = next;
      loop.kick();
    },
    resize(w, h) {
      resize(w, h);
      loop.kick();
    },
    run: loop.run,
    input: look.input,
    afterFrame(then) {
      // Once the carpet asked for lies on the floor: the page shows a scene, and the tests read
      // it, only with the carpet chosen.
      const wait = () => {
        const current = laying;
        void current.then(() => {
          if (stopped) return;
          // A newer carpet was asked for meanwhile: wait for that one too.
          if (current !== laying) return wait();
          after.push(then);
          loop.kick();
        });
      };
      wait();
    },
    dispose() {
      stopped = true;
      loop.stop();
      disposeAll(sc, r);
    },
  };
}
