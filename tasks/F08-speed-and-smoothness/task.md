# F08 Speed and smoothness

**Depends on:** F07

## Goal

The home page never freezes: not while loading, not when a dye, carpet or view changes, not when the room opens. Nothing looks different. Every pixel the scenes and the carpets draw stays as it is.

## Read first

`client/CLAUDE.md`, The home scene and Carpets on canvas. `lib/scene/`, `lib/loom/`, `components/home/hero-scene.tsx`. The "Changes from the plan" of F07.

## Where it stands

Measured on a production build in Chromium with a graphics card (Quadro M2000M, ANGLE on Direct3D 11), 1280 by 900:

| Moment | Longest task | Why |
|---|---|---|
| Loading the home page | 1.4s | 12 shader programs compiled (0.9s), then the carpets drawn |
| First switch to the room | 1.1s | 6 programs (0.7s), then the room's carpets |
| First look down at the carpet | 0.8s | 4 programs, compiled only when their objects first come into view |
| Each dye or carpet change | 0.17s | `knotRug` draws the floor carpet on the main thread |
| Each yard frame | 5.7ms of script | about 880 draw calls, shadow pass included |

Once settled, both scenes hold 60 frames a second on this machine. The freezes are what show.

## Build

- `scripts/measure-home.mjs` (in `client/`): the numbers above, from a production build, as JSON. Run it before and after each step below.
- **The scene in a worker.** Where the browser can transfer a canvas to a worker and get WebGL there, each scene runs in its own module worker on an `OffscreenCanvas`: building, shaders, carpets and every frame. The page sends it sizes, visibility, pointer and key input, and `setCarpet` / `setView`; the scene code in `lib/scene/` stays one copy, used in both places. Elsewhere it runs on the main thread, as now. `SceneControls` stays the same for `HeroScene`.
- **Shaders compiled while building.** Each scene compiles every program it will need, the ones for objects out of view included, before its first frame, and uses parallel shader compiling where the browser offers it. No view change compiles anything.
- **Carpets drawn off the main thread and kept.** `knotRug` runs in a worker on an `OffscreenCanvas` and returns a bitmap. Each drawing is kept by carpet, dye and size, so a carpet seen before comes back at once. The scenes' floor carpet and their hung and spread carpets use it; the page's own carpet canvases keep the shared queue unless the worker draws them identically, which the loom pixel test decides.
- **The room built ahead.** Once the yard has drawn its first frames and the page is idle, or the hero is off screen, the room is built hidden. "The room" then only swaps which canvas shows. Choosing it before it is ready still works: the yard stays on screen until the room's first frame is drawn.

## Not in this task

Lighter frames (merging still meshes, rendering only on change, room shadows only on change): moved to F17, since the frames already leave the page's main thread.

Smaller shadow maps, a lower pixel ratio, fewer segments, simpler materials, or anything else that changes how a scene looks. Upgrading Three.js (F16).

## Done when

- [x] `scripts/measure-home.mjs` on the same machine: no task over 50ms while switching dye, carpet or view, or opening the room once it is built ahead; loading the home page has no task over 200ms on the main thread. Before and after numbers are in this file.
- [x] Each yard frame costs under 1ms of the main thread's time where the worker is used.
- [ ] `e2e/scenes.spec.ts` passes with `SCENES_FULL=1`, and `e2e/loom.spec.ts` passes.
- [x] Every F07 check still passes: one scene per build under React's double effects, `dispose` on leaving, 15 trips to `/collection` and back with no WebGL context warning, the fallback without WebGL.
- [x] The main-thread path still works: a test forces it and runs the scene checks.
- [x] Dragging, the arrow keys and the four views behave as before in both paths, at 375px and 1280px.
- [x] No errors or warnings in the console in either path.
- [x] `client/CLAUDE.md`, The home scene, describes the worker and the fallback.

## Results

`scripts/measure-home.mjs`, production build, same machine. Longest task on the page's main thread, and longest gap between the scene's frames, in ms:

| Moment | Page before | Page after | Scene before | Scene after |
|---|---|---|---|---|
| Loading the home page | 1853 | 134 | 2275 | 181 |
| Each dye change in the yard | 214–258 | 12–15 | 222–267 | 22–32 |
| Opening the room | 1272 | 2.5 | 1277 | 268 |
| Looking down at the carpet in the room | 844 | 3.4 | 845 | 18 |
| Back to the yard | 229 | 2.6 | 234 | 18 |

Main-thread script per yard frame: 5.5ms before, under 0.2ms after. Opening the room, the yard stays on screen until the room has drawn its first frame at full size.

## Changes from the plan

- The shader freeze when looking down in the room came from its three lamp lights: they hung in the ceiling group, which hides when looking down, and a change in the number of lights recompiles every lit shader. They now stay in the scene and are dimmed to nothing, which adds exactly nothing to any pixel.
- Chrome draws motif edges slightly differently in a worker than on a page, even for the demo's own `loom.js`: about 1% of knots, along edges, smaller than the difference between a GPU and a CPU canvas on the page. Decided with the owner: carpets are drawn in the worker. `e2e/loom.spec.ts` compares each carpet drawn on the page with the demo on the page, and drawn in the worker with the demo in a worker; both match exactly. Tests that compare page pixels with the demo (the loom section, the craft loom) block the workers, so the page draws its carpets itself.
- Three.js 0.128 takes animation frames from `window`. In a worker, `scene.worker.ts` points `window` at the worker's own global before Three.js loads; without it the renderer's `dispose()` threw.
- Chrome's `--disable-webgl` turns WebGL off for the page only. The tests that need a browser without WebGL also block the workers, which checks the path from a failed worker to the page to the drawn carpet.
- A scene's build waits for its carpets; a new dye keeps the carpet before until the new one is drawn, then unrolls it.
