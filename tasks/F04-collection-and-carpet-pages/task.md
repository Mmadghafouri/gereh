# F04 Collection and carpet pages

**Depends on:** F03

## Goal

`/collection` and the four carpet pages, matching the demo.

## Read first

The "Collection" and "Carpet page" sections of `docs/parity.md`. The `collection.html` and carpet page parts of `legacy/build.mjs`, and the matching parts of `legacy/site/site.js`.

## Build

- `/collection`, with every carpet in every dye linking to `/carpets/{id}?dye={dye}`.
- `/carpets/[id]`, generated at build time for the four ids, with the title "Gereh {name}" and the carpet's lede as description. Unknown ids are a 404.
- Keep these pages static. Read `?dye=` in a client component with `useSearchParams` inside a `Suspense` boundary, not from the page's `searchParams`, which would render every request on the server. A missing or unknown dye means the carpet's default dye. The page's HTML can't know the dye, so it arrives in the default one: apply the dye from the address before the next paint and without the 0.8s fade, so at most one frame shows the default. Later swatch choices fade as usual.
- The large carpet with the magnifier, the swatches (updating `?dye=` without adding history), the facts with the knot count worked out as the demo does, the three close crops, the carpet to scale in the 4 by 5 meter room, and the previous and next links.

The URLs change on purpose: `toranj.html#indigo` becomes `/carpets/toranj?dye=indigo`.

## Done when

- [x] Each page matches its legacy page side by side at 375px and 1280px, in all four dyes.
- [x] The magnifier works with a mouse and with a tap, and hides when the pointer leaves.
- [x] Opening `/carpets/mahi?dye=weld` shows weld, and `?dye=nothing` shows the default dye.
- [x] Changing dye replaces the address, so Back then returns to the page before the carpet page.
- [x] `next build` lists the carpet pages as static.
- [x] The knot counts equal the demo's for all four carpets.
- [x] `/carpets/nothing` shows the 404 page.
- [x] The parity items for these pages are ticked.
