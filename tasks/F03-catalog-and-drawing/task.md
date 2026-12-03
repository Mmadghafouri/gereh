# F03 Shared catalog and carpet drawing

**Depends on:** F02

## Goal

One copy of the carpet data and page text, and the demo's carpet drawing in TypeScript with identical output.

## Read first

`client/CLAUDE.md`, Carpets on canvas. `legacy/site/loom.js`, and the `P`, `TW`, `CARE` and `SPILL` data in `legacy/build.mjs`.

## Build

- `shared/src/catalog.ts`: each carpet's id, name, town, size in meters, default dye and knot count, plus its texts (lede, field, centre). The dyes with ids and display names. Types and Zod enums made from them.
- `shared/src/content.ts`: the inner page texts from `legacy/build.mjs` (towns, care tips, spills), copied exactly.
- `client/src/lib/loom/`: `loom.js` moved to TypeScript: palettes, motifs, the four designs, borders and `knotRug`. Same numbers and same order of operations: the seeded random numbers must come out in the same sequence.
- `components/carpet/CarpetCanvas`: draws one carpet at a given design, dye and knot count, through a shared drawing queue, with its aspect ratio set before drawing.
- A Playwright test that draws every design in every dye with both the old `loom.js` and the new module, and checks the pixels are identical.

## Done when

- [ ] The pixel test passes for all 16 combinations, at the sizes the pages use.
- [ ] A scratch page with all 16 carpets stays scrollable while they draw, and nothing moves when they appear.
- [ ] No carpet data or page text is written anywhere except `shared/`.
- [ ] Typecheck passes with no `any` in `lib/loom/`.
- [ ] The parity items under "Carpet drawing" are ticked.
