# F16 Three.js upgrade (optional)

**Depends on:** F15

## Goal

Move the scenes from three 0.128.0 to the current release, keeping how they look.

## Read first

The Three.js migration guide for each release in between. Color management, light intensity units and renamed APIs changed, so the scenes will look different until adjusted.

## Build

- Upgrade `three` and `@types/three`, then fix types and renamed APIs.
- Adjust color space, tone mapping and light intensities until the scenes match screenshots taken before the upgrade.

## Decisions

Made 2026-12-05.

- Target three 0.187.0, the current release, with `@types/three` to match.
- Shadows: r186 removed `PCFSoftShadowMap`. Use `PCFShadowMap` and tune each shadow's `radius` by eye to match the demo's soft edges.
- Colors: set `ColorManagement.enabled = false`, so hex colors stay the numbers 0.128 used, unconverted.
- Passing: `e2e/scenes.spec.ts` keeps comparing with the demo in every view and dye. Its limit is raised only as far as the measured difference needs, written here with the reason. Side-by-side screenshots, before and after, are checked by eye too. In the end the limit did not need raising: see Results.

## Done when

- [x] Side-by-side screenshots of both scenes, before and after, in all four views and dyes, look the same.
- [x] Every "3D scenes" item in `docs/parity.md` still works.
- [x] No deprecation warnings in the console.

## Results

### Matching the demo

`e2e/scenes.spec.ts` with `SCENES_FULL=1`: every view in every dye, in workers at 375 and 1280px and on the page at 375px, against the demo, which still runs 0.128. The largest share of pixels that differ, per path and view, before and after the upgrade:

| Path | View | 0.128 | 0.187 |
|---|---|---|---|
| Page, 375px | yard, room, carpet, weave | 0.000% | 0.005–0.015% |
| Worker, 375px | yard, room, carpet | 0.000–0.004% | 0.005–0.018% |
| Worker, 375px | weave | 0.613% | 0.611% |
| Worker, 1280px | yard, room, carpet | 0.006–0.066% | 0.013–0.080% |
| Worker, 1280px | weave | 0.350% | 0.349% |

Every step passes the existing limits (0.5%, and 1% for the weave in a worker, which come from Chrome drawing carpet edges slightly differently in a worker). What is left is about 1% less light everywhere, one to three levels out of 255, from the newer lighting's energy conservation.

Side by side, the site on 0.128 and on 0.187, every view in every dye, in a worker at 1280px: [yard](yard-before-after.jpg), [room](room-before-after.jpg).

### What changed in Three.js, and what puts it back

All in `client/src/lib/scene/legacy.ts`. A shader patch throws if a later release changes the code it replaces.

| Since | Change | First try | Kept as 0.128 by |
|---|---|---|---|
| r152 | Hex colors read as sRGB and converted | | `ColorManagement.enabled = false` |
| r155 | Physical light units, no π | | every intensity × π |
| r155 | Point lights fall off as 1/d² | walls 12 levels darker | the old linear falloff, patched into the shader |
| r151 | Each map has its own placement | the pile tiled 60 × 90 | the pile stretched once, as 0.128 drew it |
| r151 | Bump derivatives normalized | | the old bump formula |
| r152 | sRGB textures decoded before filtering | the carpet up to 17% brighter | color maps decoded in the shader, as for video |
| r186 | `PCFSoftShadowMap` removed | | `PCFShadowMap`; its shadow edges came out within the limits as they are |

On the page at 375px, the six views went from 4.9–13.9% of pixels differing to under 0.02%.

The worker no longer stands its global in for `window`: 0.187 takes animation frames from `self`.

### Console and speed

- Home page in a production build, every view in every dye, in workers and on the page: no warnings or errors, from the page or its workers.
- `scripts/measure-home.mjs`, same laptop as F08 (Quadro M2000M), longest main-thread task / longest gap between scene frames, in ms:

| Moment | F08, 0.128 | 0.187 |
|---|---|---|
| Loading the home page | 134 / 181 | 115 / 64 |
| Each dye change in the yard | 12–15 / 22–32 | 11–15 / 23–26 |
| Opening the room | 2.5 / 268 | 2.6 / 261 |
| Looking down at the carpet | 3.4 / 18 | 2.3 / 18.5 |
| Back to the yard | 2.6 / 18 | 2.1 / 18 |

Single runs: no slower.
