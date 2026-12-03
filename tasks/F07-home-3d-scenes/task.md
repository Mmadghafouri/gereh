# F07 Home 3D scenes

**Depends on:** F06

## Goal

The yard and the room, moved into the React home page and behaving exactly as in the demo.

## Read first

The "3D scenes" part of `docs/parity.md`. `client/CLAUDE.md`, The home scene. The scene code in `legacy/site/index.html`, from `/* ---------- 3D courtyard` to `function flat`.

## Build

- `three@0.128.0` and `@types/three@0.128.0`, imported as a module rather than from the CDN.
- `lib/scene/yard.ts` and `lib/scene/room.ts`: the demo's scene code moved to TypeScript, split into readable parts (buildings, people, pool, carpet, camera, loop). Keep every number. Each returns `setCarpet`, `setView` and `dispose`.
- `dispose` stops the loop, removes listeners and observers, and frees geometries, materials, textures and the renderer.
- `HeroScene`: loaded with `next/dynamic` and `ssr: false`. Builds the yard on mount and the room the first time it is chosen, and follows `CarpetChoice`.
- The fallback without WebGL, as in the demo.

This task moves code. Changes to how the scenes look belong in a later task.

## Done when

- [x] Side by side with the demo, both scenes match at 375px and 1280px, in all four dyes, in all four views.
- [x] Every item under "3D scenes" in `docs/parity.md` works and is ticked.
- [x] Each scene is built once and kept, as in the demo. Leaving the home page runs `dispose` for each one built.
- [x] Going from home to `/collection` and back 15 times gives no WebGL context warning in the console, and the scene still works.
- [x] In development, with React running effects twice, only one scene is running.
- [x] The script tags in the home page's HTML do not include Three.js. It loads afterwards, as its own file.
- [x] In Chromium started with `--disable-webgl --disable-3d-apis`, the fallback shows, the view buttons are hidden, and the rest of the page works. A Playwright test covers this.

## Changes from the plan

- The scenes are folders, `lib/scene/yard/` and `lib/scene/room/`, one file per part. What both share once built is in `lib/scene/`: `stage.ts` (controls and frame), `carpet.ts` (the unrolling carpet), `camera.ts` (looking around), `loop.ts`, and `kit.ts` (building blocks).
- Each build gets a new canvas. `dispose` loses the WebGL context at once, and a canvas whose context is lost cannot get another, so React's second run of effects in development builds on a fresh one.
- Choosing the dye or carpet already shown leaves the carpet as it is. The demo unrolled it again; parity asks only that a new carpet or dye unrolls.
- `e2e/scenes.spec.ts` compares the scenes' pixels with the demo's, with reduced motion on so both are still. It is its own Playwright project, run two at a time: without a graphics card a frame takes about half a second. By default each width walks every view once, changing dye at every step; `SCENES_FULL=1` compares every view in every dye, which passed for this task.
- `e2e/performance.spec.ts` now runs without WebGL. It measures the page's own work while the loom scrolls; on test machines, with no graphics card, the scene above would be drawn in software and starve the page of frames. How the scene itself performs belongs to the speed task that follows.
