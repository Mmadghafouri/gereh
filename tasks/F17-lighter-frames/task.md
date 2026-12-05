# F17 Lighter frames (optional)

**Depends on:** F08

## Goal

Each frame of the 3D scenes costs the graphics card and the scene's worker less, for slow phones and battery, with nothing looking different.

## Read first

F08's task, Results and Changes from the plan. `client/CLAUDE.md`, The home scene.

## Build

- Meshes that never move and share a material are merged into one, per scene: fewer draw calls (about 880 a frame in the yard, shadow pass included).
- Nothing is rendered while nothing changes: with reduced motion, and once the camera, the carpet and every living detail are still.
- The room's shadow map is drawn again only when something in it moves, or the ceiling or columns show or hide.

Smaller shadow maps, a lower pixel ratio, fewer segments or simpler materials are not in this task.

## Done when

- [x] `scripts/measure-home.mjs` shows fewer draw calls and less time per frame in the scene's worker, before and after numbers in this file.
- [x] `e2e/scenes.spec.ts` passes with `SCENES_FULL=1`, in both paths.
- [x] No errors or warnings in the console.

## Decided before building

Made 2026-12-05, with the owner. In the yard and room views the camera sways forever, and the yard's children, fish and melon never stop, so "nothing rendered while nothing changes" applies only where the scene really is still: with reduced motion, and in the room's carpet view, which has no sway and nothing alive. The sway is not stopped when idle, and motion out of view is not skipped: either would change how the scenes behave, or what they show.

## Results

`scripts/measure-home.mjs`, production build, Quadro M2000M with ANGLE on Direct3D 11, 1280 by 900. It now also prints the draw calls per frame, counted on the page path, where the page can see them (a worker makes the same calls), and the median time of the scene's thread per frame.

Draw calls per frame once the camera has arrived, shadow pass included, and frames drawn in 3 seconds:

| View | Calls before | Calls after | Frames before | Frames after | Frames after, reduced motion |
|---|---|---|---|---|---|
| Yard, the yard | 1031 | 476 | 181 | 181 | 0 |
| Yard, the carpet | 504 | 231 | 181 | 181 | 0 |
| Room, the room | 288 | 48 | 181 | 181 | 0 |
| Room, the carpet | 87 | 0 | 181 | 0 | 0 |
| Room, the weave | 58 | 16 | 181 | 181 | 0 |

Before, every view drew 181 frames with reduced motion too.

Median time of the scene's worker per frame, in ms:

| Moment | Before | After |
|---|---|---|
| Yard, idle | 5.3 | 3.4 |
| Yard, changing dye | 6.0–6.2 | 4.6–5.0 |
| Yard, the carpet | 3.0 | 2.2 |
| Room, idle | 1.9 | 1.0 |
| Room, the carpet | 0.8 | 0.7, and no frames once still |

The page's main thread is as before: its longest task stays under 15ms when changing dye, carpet or view. Loading measured 89ms against 77ms before, within the run-to-run spread of that number (F08 recorded 134ms) and still under F08's 200ms limit; the merge itself runs in the worker. No errors or warnings in the console in either path.

`e2e/scenes.spec.ts` with `SCENES_FULL=1`: every view in every dye matches the demo in workers at 375 and 1280px and on the page at 375px. The largest share of pixels that differ is 0.61% in a worker's weave view (limit 1%) and under 0.1% in every other view (limit 0.5%). One run at 1280px timed out while drawing the demo's frames, before the rebuild's page opened; run again alone, it passed.

What the yard still draws is mostly what moves: the three children and the grandmother's head are many small parts, each drawn for the view and for the shadow, and many parts have a material of their own, made inline with the same color as another. Merging moving parts per group, or sharing equal materials, would cut more, and is not in this task.

## Changes from the plan

- The loop's first step after waiting is one frame long, as when a scene is shown again, so a view chosen after a still spell glides from the start instead of jumping a fifth of a second ahead.
- Dragging now wakes the loop as each move arrives: before, the loop ran anyway.
- Parts placed with a mirror, transparent parts and the pool's water are never merged: a mirror would turn faces inside out once baked in, transparent parts are drawn back to front one by one, and the water's shader reads its own positions.
