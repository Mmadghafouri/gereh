# F02 Design system and layout

**Depends on:** F01

## Goal

The demo's look, as Tailwind and shadcn/ui, plus the header and footer every inner page uses.

## Read first

`client/CLAUDE.md`, Styling. The "Every page", "Dyes" and "Inner page header and footer" sections of `docs/parity.md`. `legacy/site/site.css`.

## Build

- `globals.css`: the `@theme` colors, fonts and type sizes from the demo, the base styles (headings, links, focus ring, smooth scroll, reduced motion), and the shadcn variables pointed at them.
- Fonts with `next/font/google`.
- shadcn/ui set up for Tailwind 4, then these components: button, input, textarea, label, select, slider, table, sonner. Restyle each to the demo: square, buttons and fields 48px tall, the demo's field color `#f4f1ed` and border `#837d78`.
- `components/site/`: `SiteHeader` (with the current page marked), `SiteFooter`, `Swatches` (the dye row with its legend), `DyeBand` (the colored band with heading, text and link) and the underline link style.
- `DyeProvider`: sets `--dye` and `--on-dye` for the page.
- The inner page layout in `app/(pages)/layout.tsx`, with the header and footer, and empty routes for the five pages in the nav (`/collection`, `/craft`, `/towns`, `/care`, `/visit`), each with its demo title. Later tasks fill them in.
- Replace the Next.js starter home page with an empty page titled "Gereh Carpets", and delete the starter's images in `public/`. F06 builds the real home page.
- A scratch page at `/dev/ui` showing every component and the swatches recoloring a `DyeBand`.

## Done when

- [ ] Each empty inner page shows a header and footer that match `legacy/site/care.html` side by side at 375px, 800px and 1280px.
- [ ] The current page is marked in the header, and the nav shrinks at 800px and 560px as the demo's does.
- [ ] On `/dev/ui`, the swatches change a `DyeBand`'s color with the 0.8s fade, and match the demo's swatches.
- [ ] Focus rings show on every link and button by keyboard.
- [ ] With reduced motion on, nothing transitions.
- [ ] No hydration or console warnings.
- [ ] The parity items for "Every page", "Dyes" and the header and footer are ticked, except those that need finished pages (page titles of carpet pages, no sideways scrolling on every page): the page tasks tick those.
