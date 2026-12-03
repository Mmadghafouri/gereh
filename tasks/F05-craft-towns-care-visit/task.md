# F05 Craft, towns, care and visit pages

**Depends on:** F03

## Goal

The other four inner pages, matching the demo.

## Read first

The "Craft", "Towns", "Care" and "Visit" sections of `docs/parity.md`, and the matching parts of `legacy/build.mjs` and `legacy/site/site.js`.

## Build

- `/craft`: the loom canvas driven by the shadcn slider (styled like the demo's), the row count, the two knot drawings as inline SVG, the four dye panels, the six steps, the band.
- `/towns`: the map as an SVG React component placed by latitude and longitude, the distance note, the four town sections with their crops, the band.
- `/care`: the tips, the band, the shadcn table that stacks on phones, the note.
- `/visit`: the demo's form as it is (fields, live message, copy button with its fallback), built with React Hook Form and shadcn fields. The carpet select uses ids as its values (the demo used "the Toranj"), but the composed message reads exactly as the demo's. F12 turns it into real sending.

## Done when

- [x] Each page matches its legacy page side by side at 375px and 1280px.
- [x] Dragging the slider redraws the loom smoothly, and the slider works with arrow keys.
- [x] The map places every town where the demo does, and the distance note shows the same number.
- [x] For the same answers, the composed message is character for character the demo's.
- [x] The visit message updates as each field is typed, and copying works. With copying blocked, the text is selected instead.
- [x] The parity items for these pages are ticked.
