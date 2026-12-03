// A scene's animation loop, moved from the demo: it runs while the canvas is on screen and the
// tab is visible, and stops otherwise. It never touches React.

/**
 * Starts the loop: `frame` gets the time and the seconds since the last frame (at most 0.2).
 * `resize` runs now and whenever the canvas changes size. The first frame is drawn at once.
 */
export function startLoop(
  cv: HTMLCanvasElement,
  frame: (now: number, dt: number) => void,
  resize: () => void,
) {
  let raf = 0;
  let last = 0;
  let seen = true;
  let stopped = false;

  function tick(now: number) {
    raf = 0;
    const dt = Math.max(0, Math.min(0.2, (now - last) / 1000 || 0.016));
    last = now;
    frame(now, dt);
    if (seen && !document.hidden) kick();
  }
  function kick() {
    if (!raf && !stopped) raf = requestAnimationFrame(tick);
  }

  const resized = new ResizeObserver(() => {
    resize();
    kick();
  });
  resized.observe(cv);
  resize();
  const shown = new IntersectionObserver((e) => {
    seen = e[0]!.isIntersecting;
    if (seen) {
      last = performance.now();
      kick();
    }
  });
  shown.observe(cv);
  const visible = () => {
    if (!document.hidden) kick();
  };
  document.addEventListener('visibilitychange', visible);
  tick(performance.now());

  return {
    /** Wakes the loop for at least one frame. */
    kick,
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
      resized.disconnect();
      shown.disconnect();
      document.removeEventListener('visibilitychange', visible);
    },
  };
}
