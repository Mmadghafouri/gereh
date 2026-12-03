# F03 Shared catalog and carpet drawing

**Depends on:** F02

## Goal

One copy of the carpet data and page text, and the demo's carpet drawing in TypeScript with identical output.

## Read first

`client/CLAUDE.md`, Carpets on canvas. `legacy/site/loom.js`, and the `P`, `TW`, `CARE` and `SPILL` data in `legacy/build.mjs`.

## Build

- `shared/src/catalog.ts`: each carpet's id, name, town, width and length in meters, default dye and knot count, plus its texts (lede, field, centre). Sizes are numbers, shown as the demo shows them ("3.0 × 2.0 m"). Types and Zod enums made from them, building on the ids F01 put in `shared/src/ids.ts` and the dyes F02 put in `shared/src/dyes.ts`. The drawing colors (field, ground, guard and the rest) stay in `client/src/lib/loom/`, taking each dye's chip color from `shared/` instead of copying it.
- `shared/src/content.ts`: the repeated text lists from `legacy/build.mjs`, copied exactly: towns, care tips, spills, and the craft page's six steps and four dye panels.
- `client/src/lib/loom/`: `loom.js` moved to TypeScript: palettes, motifs, the four designs, borders and `knotRug`. Same numbers and same order of operations: the seeded random numbers must come out in the same sequence.
- `components/carpet/CarpetCanvas`: draws one carpet at a given design, dye, knots across and pixels per knot, through a shared drawing queue, with its aspect ratio set before drawing. A canvas that unmounts before its turn is taken out of the queue. Drawing runs on the main thread, as in the demo: the queue draws one carpet, then yields so the page can scroll. A worker can come later if F06's 50ms check needs one.
- Playwright, set up for the client: config, browser install, a `test:e2e` script, and a CI step. It runs against `next build` and `next start`, in Chromium only: the pixel test compares old and new code in the same engine.
- A scratch page `/dev/loom` that draws a carpet with the new module from URL parameters. A Playwright test opens it, loads the old code into the same page with `page.addScriptTag`, giving it the path to `legacy/site/loom.js` worked out from the test file's own location, draws the same carpet with `window.Gereh.knotRug`, and compares the two canvases' pixels.
- A scratch page `/dev/carpets` with all 16 carpets.

## Done when

- [x] The pixel test passes for every carpet in all four dyes, at each pair of knots across and pixels per knot that the demo passes to `knotRug` for that carpet (search `legacy/site` for `knotRug(` to list them): 25 sizes, 100 comparisons.
- [x] `/dev/carpets` stays scrollable while they draw, and nothing moves when they appear.
- [x] Carpet data and the repeated text lists (towns, care tips, spills) exist only in `shared/`. One-off headings and paragraphs stay in their page.
- [x] Typecheck passes with no `any` in `lib/loom/`.
- [ ] The pixel test runs in CI.
- [x] The parity items under "Carpet drawing" are ticked.
