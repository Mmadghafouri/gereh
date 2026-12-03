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
- **Lighter frames.**
  - Meshes that never move and share a material are merged into one, per scene.
  - Nothing is rendered while nothing changes: with reduced motion, and once the camera, the carpet and every living detail are still.
  - The room's shadow map is drawn again only when something in it moves.

## Not in this task

Smaller shadow maps, a lower pixel ratio, fewer segments, simpler materials, or anything else that changes how a scene looks. Upgrading Three.js (F16).

## Done when

- [ ] `scripts/measure-home.mjs` on the same machine: no task over 50ms while switching dye, carpet or view, or opening the room once it is built ahead; loading the home page has no task over 200ms on the main thread. Before and after numbers are in this file.
- [ ] Each yard frame costs under 1ms of the main thread's time where the worker is used.
- [ ] `e2e/scenes.spec.ts` passes with `SCENES_FULL=1`, and `e2e/loom.spec.ts` passes.
- [ ] Every F07 check still passes: one scene per build under React's double effects, `dispose` on leaving, 15 trips to `/collection` and back with no WebGL context warning, the fallback without WebGL.
- [ ] The main-thread path still works: a test forces it and runs the scene checks.
- [ ] Dragging, the arrow keys and the four views behave as before in both paths, at 375px and 1280px.
- [ ] No errors or warnings in the console in either path.
- [ ] `client/CLAUDE.md`, The home scene, describes the worker and the fallback.
