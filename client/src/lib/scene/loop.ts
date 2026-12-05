// A scene's animation loop, moved from the demo. While its driver says the scene can be seen
// (chosen, on screen, in a visible tab) it draws every frame for as long as something moves; once
// a frame changes nothing, it waits for a kick. Hidden, it draws single frames only when kicked.
// It never touches React or the page, so it runs the same in a worker.

/** A frame at 60 frames a second, in seconds: the first step after the loop has waited. */
const FIRST_STEP = 1 / 60;

/**
 * Starts the loop and draws the first frame at once: `frame` gets the time and the seconds since
 * the last frame (at most 0.2), and returns whether anything moved, so the next frame may differ.
 */
export function startLoop(frame: (now: number, dt: number) => boolean) {
  let raf = 0;
  let last = 0;
  let running = true;
  let stopped = false;
  // Whether the frame before moved anything: if not, the loop has waited since.
  let moving = true;

  function tick(now: number) {
    raf = 0;
    const dt = moving ? Math.max(0, Math.min(0.2, (now - last) / 1000 || FIRST_STEP)) : FIRST_STEP;
    last = now;
    moving = frame(now, dt);
    if (running && moving) kick();
  }
  function kick() {
    if (!raf && !stopped) raf = requestAnimationFrame(tick);
  }
  tick(performance.now());

  return {
    /** Wakes the loop for at least one frame. */
    kick,
    /** On, frames run while anything moves; off, frames are drawn only when kicked. */
    run(on: boolean) {
      if (on && !running) moving = false;
      running = on;
      if (on) kick();
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
    },
  };
}
