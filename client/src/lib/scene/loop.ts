// A scene's animation loop, moved from the demo. It runs every frame while its driver says the
// scene can be seen (chosen, on screen, in a visible tab) and draws single frames when kicked
// otherwise. It never touches React or the page, so it runs the same in a worker.

/**
 * Starts the loop and draws the first frame at once: `frame` gets the time and the seconds since
 * the last frame (at most 0.2).
 */
export function startLoop(frame: (now: number, dt: number) => void) {
  let raf = 0;
  let last = 0;
  let running = true;
  let stopped = false;

  function tick(now: number) {
    raf = 0;
    const dt = Math.max(0, Math.min(0.2, (now - last) / 1000 || 0.016));
    last = now;
    frame(now, dt);
    if (running) kick();
  }
  function kick() {
    if (!raf && !stopped) raf = requestAnimationFrame(tick);
  }
  tick(performance.now());

  return {
    /** Wakes the loop for at least one frame. */
    kick,
    /** Runs a frame every frame while on; off, frames are drawn only when kicked. */
    run(on: boolean) {
      if (on && !running) last = performance.now();
      running = on;
      if (on) kick();
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
    },
  };
}
