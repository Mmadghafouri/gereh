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
 * Sizes the renderer to the canvas and frames the camera: wide screens (over 800px) shift the
 * scene right, narrow ones shift it down. Returns whether the screen is wide, or null when the
 * canvas has no size yet.
 */
export function fit(
  cv: HTMLCanvasElement,
  r: T.WebGLRenderer,
  cam: T.PerspectiveCamera,
  { wideFov, shiftRight, shiftDown }: Framing,
): boolean | null {
  const w = cv.clientWidth;
  const h = cv.clientHeight;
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
 * Drag and arrow-key looking on the canvas. `kick` wakes the loop after a key press. Call `step`
 * once a frame to move the camera, and `dispose` to remove the listeners.
 */
export function lookAround(cv: HTMLCanvasElement, kick: () => void) {
  let yaw = 0;
  let pitch = 0;
  let ty = 0;
  let tp = 0;
  let drag: [number, number, number, number] | null = null;
  let cur: Aim | null = null;

  const down = (e: PointerEvent) => {
    drag = [e.clientX, e.clientY, ty, tp];
    cv.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    ty = clamp(drag[2] - (e.clientX - drag[0]) * 0.003, -0.4, 0.4);
    tp = clamp(drag[3] + (e.clientY - drag[1]) * 0.0022, -0.1, 0.5);
  };
  const up = () => {
    drag = null;
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      ty = clamp(ty + (e.key === 'ArrowLeft' ? -0.1 : 0.1), -0.4, 0.4);
      e.preventDefault();
      kick();
    }
  };
  cv.addEventListener('pointerdown', down);
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('keydown', key);

  return {
    /**
     * Moves the camera one frame toward `aim`: it glides there, or jumps with reduced motion.
     * Looking down on the carpet (`top`) turns less and does not sway. Returns the elevation.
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
      const s = reduced || drag || top ? 0 : Math.sin((now / 1000) * 0.2) * sway;
      yaw += ((top ? ty * 0.4 : ty) + s - yaw) * Math.min(1, dt * 4);
      pitch += (tp - pitch) * Math.min(1, dt * 4);
      const el = Math.min(1.53, cur.el + pitch);
      cam.position.set(
        cur.x + Math.sin(yaw) * Math.cos(el) * cur.D,
        cur.y + Math.sin(el) * cur.D,
        cur.z + Math.cos(yaw) * Math.cos(el) * cur.D,
      );
      cam.lookAt(cur.x, cur.y, cur.z);
      return el;
    },

    dispose() {
      cv.removeEventListener('pointerdown', down);
      cv.removeEventListener('pointermove', move);
      cv.removeEventListener('pointerup', up);
      cv.removeEventListener('pointercancel', up);
      cv.removeEventListener('keydown', key);
    },
  };
}
