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

- [ ] `scripts/measure-home.mjs` shows fewer draw calls and less time per frame in the scene's worker, before and after numbers in this file.
- [ ] `e2e/scenes.spec.ts` passes with `SCENES_FULL=1`, in both paths.
- [ ] No errors or warnings in the console.
