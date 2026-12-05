// How the visitor looks around a scene, moved from the demo's makeYard and makeRoom: drag or the
// arrow keys turn the camera a little, it sways slowly on its own, and it glides to each view.
import type * as T from 'three';

/** Where the camera looks from: distance, elevation, and the point it looks at. */
export interface Aim {
  D: number;
  el: number;
  x: number;
  y: number;
  z: number;
}

interface Framing {
  /** The field of view on wide screens. */
  wideFov: number;
  /** How far right the scene shifts on wide screens, as a share of the width. */
  shiftRight: number;
  /** How far down it shifts on narrow screens, as a share of the height. */
  shiftDown: number;
}

/**
 * Sizes the renderer to the canvas's w by h CSS pixels and frames the camera: wide screens (over
 * 800px) shift the scene right, narrow ones shift it down. Returns whether the screen is wide,
 * or null when the canvas has no size yet.
 */
export function fit(
  w: number,
  h: number,
  r: T.WebGLRenderer,
  cam: T.PerspectiveCamera,
  { wideFov, shiftRight, shiftDown }: Framing,
): boolean | null {
  if (!w) return null;
  const wide = w > 800;
  r.setSize(w, h, false);
  cam.aspect = w / h;
  if (wide) {
    cam.fov = wideFov;
    cam.setViewOffset(w, h, -w * shiftRight, 0, w, h);
  } else {
    cam.fov = w < 520 ? 50 : 46;
    cam.setViewOffset(w, h, 0, -h * shiftDown, w, h);
  }
  cam.updateProjectionMatrix();
  return wide;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/**
 * How far the camera may still drift, in scene units, once it counts as still: a twentieth of a
 * pixel even in the closest view, where a pixel is about 0.002 units.
 */
const STILL = 1e-4;

/** What the visitor does on the scene's canvas, passed on from wherever its events arrive. */
export interface LookInput {
  /** A pointer goes down at clientX, clientY. */
  down(x: number, y: number): void;
  /** The pointer moves to clientX, clientY. */
  move(x: number, y: number): void;
  /** The pointer goes up or is cancelled. */
  up(): void;
  /** A key is pressed. Returns whether the scene used it, so the page can stop its default. */
  key(key: string): boolean;
}

/** Whether the scene uses a key: the page stops its default before passing it on. */
export const isLookKey = (key: string) => key === 'ArrowLeft' || key === 'ArrowRight';

/**
 * Drag and arrow-key looking. `input` takes what the visitor does; `kick` wakes the loop when
 * that moves the camera. Call `step` once a frame to move it.
 */
export function lookAround(kick: () => void) {
  let yaw = 0;
  let pitch = 0;
  let ty = 0;
  let tp = 0;
  let drag: [number, number, number, number] | null = null;
  let cur: Aim | null = null;
  // Where the camera stood and looked last frame.
  let last: number[] = [];

  const input: LookInput = {
    down(x, y) {
      drag = [x, y, ty, tp];
    },
    move(x, y) {
      if (!drag) return;
      ty = clamp(drag[2] - (x - drag[0]) * 0.003, -0.4, 0.4);
      tp = clamp(drag[3] + (y - drag[1]) * 0.0022, -0.1, 0.5);
      kick();
    },
    up() {
      drag = null;
      // Letting go brings back the sway.
      kick();
    },
    key(key) {
      if (!isLookKey(key)) return false;
      ty = clamp(ty + (key === 'ArrowLeft' ? -0.1 : 0.1), -0.4, 0.4);
      kick();
      return true;
    },
  };

  return {
    input,

    /**
     * Moves the camera one frame toward `aim`: it glides there, or jumps with reduced motion.
     * Looking down on the carpet (`top`) turns less and does not sway. Returns the elevation,
     * and whether the camera moved by more than a small share of a pixel.
     */
    step(
      cam: T.PerspectiveCamera,
      aim: Aim,
      dt: number,
      now: number,
      { top, reduced, sway }: { top: boolean; reduced: boolean; sway: number },
    ) {
      const n = Math.min(1, dt * 3.2);
      if (!cur || reduced) cur = aim;
      else for (const q of ['D', 'el', 'x', 'y', 'z'] as const) cur[q] += (aim[q] - cur[q]) * n;
      const swaying = !(reduced || drag || top);
      const s = swaying ? Math.sin((now / 1000) * 0.2) * sway : 0;
      yaw += ((top ? ty * 0.4 : ty) + s - yaw) * Math.min(1, dt * 4);
      pitch += (tp - pitch) * Math.min(1, dt * 4);
      const el = Math.min(1.53, cur.el + pitch);
      cam.position.set(
        cur.x + Math.sin(yaw) * Math.cos(el) * cur.D,
        cur.y + Math.sin(el) * cur.D,
        cur.z + Math.cos(yaw) * Math.cos(el) * cur.D,
      );
      cam.lookAt(cur.x, cur.y, cur.z);
      const at = [...cam.position.toArray(), cur.x, cur.y, cur.z];
      // The first frame, with nothing before it, counts as a move. The sway never stops, though
      // at each turn it moves too little to count.
      const moved = swaying || at.some((v, i) => !(Math.abs(v - (last[i] ?? NaN)) <= STILL));
      last = at;
      return { el, moved };
    },
  };
}
