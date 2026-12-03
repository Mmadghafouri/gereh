// Imported first by scene.worker.ts, before Three.js loads. Three.js 0.128 takes its animation
// frames from `window` and, with no window, its renderer's dispose() throws before it returns.
// A worker's own global has the same requestAnimationFrame and cancelAnimationFrame, so it
// stands in. Nothing else in the worker looks for a window: the drawing code checks `document`.
const scope = globalThis as { window?: typeof globalThis };
scope.window ??= globalThis;

export {};
