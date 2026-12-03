# F15 Three.js upgrade (optional)

**Depends on:** F14

## Goal

Move the scenes from three 0.128.0 to the current release, keeping how they look.

## Read first

The Three.js migration guide for each release in between. Color management, light intensity units and renamed APIs changed, so the scenes will look different until adjusted.

## Build

- Upgrade `three` and `@types/three`, then fix types and renamed APIs.
- Adjust color space, tone mapping and light intensities until the scenes match screenshots taken before the upgrade.

## Done when

- [ ] Side-by-side screenshots of both scenes, before and after, in all four views and dyes, look the same.
- [ ] Every "3D scenes" item in `docs/parity.md` still works.
- [ ] No deprecation warnings in the console.
