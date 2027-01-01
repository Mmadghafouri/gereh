# F18 Persian pages

**Depends on:** F17, and the audit fixes in pull request #16, which move the carpet and dye id lists in `shared/`.

## Goal

The whole site in Persian as well as English. English stays at today's addresses and looks and works exactly as now. The Persian pages live under `/fa` and read right to left, and a switch in the header goes to the same page in the other language.

## Read first

`node_modules/next/dist/docs/app/guides/internationalization.md`, Next.js 16's own guide, including Static Rendering and `next/root-params`. `client/CLAUDE.md`: Styling, and Metadata and share images. Every text module in `shared/src/`: `content.ts`, `pages.ts`, `site.ts`, `catalog.ts`, `dyes.ts` and `visit.ts`.

## Build

**Addresses**

- Every page gets a Persian copy under `/fa`: `/fa`, `/fa/collection`, `/fa/carpets/{id}`, `/fa/craft`, `/fa/towns`, `/fa/care` and `/fa/visit`. Carpet ids, `?dye=`, `?carpet=` and the API are the same in both languages.
- Both languages are built ahead, as now. The language comes from the address only: no proxy.
- An unknown address under `/fa` shows the not-found page in Persian.

**Text**

- Every string in `shared/` gets a Persian copy of the same shape, checked by TypeScript, so a missing string fails the typecheck. The English text does not change.
- First move the four labels written straight into components into `shared/`: "Dyed in" (`swatches.tsx`), "Main" (`home-header.tsx` and `nav-links.tsx`) and "Other carpets" (the carpet page).
- Carpets, towns and dyes get Persian names; their ids stay. The brand reads گره on Persian pages.
- Numbers are shown in Persian digits, with `Intl.NumberFormat('fa-IR')`: sizes (`formatSize`), knot counts (`lib/knots.ts`, `pages.ts`), the craft page's row count and the towns page's distance.
- The visit form is in Persian: labels, placeholders, field errors, the thank-you line and the message to copy (`composeVisitMessage`). The message is written the way a Persian speaker would write it, not translated word for word. The email field and the shop's email address stay left to right.
- Claude drafts all the Persian text, and the owner corrects it in the pull request.

**Direction and fonts**

- Persian pages set `<html lang="fa" dir="rtl">`.
- The left/right classes in components that follow the reading direction become start/end ones (`ms-`, `ps-`, `start-`, `end-`, `text-start`), so one set of classes lays out both directions. The safe-area padding of `.wrap` stays left and right: a phone's insets are on its physical sides. English must look exactly as now.
- The home page's hero text stays on the left in Persian, over the same veil: the 3D scenes are framed with their subject center-right. Its lines read right to left.
- The carpets, the 3D scenes, the towns map and the knot drawings are pictures, so they stay the same in both directions.
- Persian pages use Vazirmatn (`next/font/google`, Arabic and Latin subsets, weights 400, 500 and 700) for all their text, headings and Latin letters included: Marcellus and Figtree have no Persian letters. Each language loads only its own fonts.

**The switch**

- Both headers, the home page's and the inner pages', get a language switch at their end: "EN | فا", the page's own language underlined and the other a link to the same page in that language, named by what it shows, with the full name ("English", "فارسی") on hover and `lang` and `hreflang` on the link. It keeps `?dye=` on a carpet page. On phones it shares the brand's line, so the page links keep a line of their own and the header its height.

**Metadata**

- Persian titles and descriptions, and a Persian share image for every page in `public/og/fa/`, drawn by `scripts/make-share-images.mts`.
- Every page names its copy in the other language (`alternates.languages` in its metadata), and `sitemap.xml` lists both.

**Not changed**

- The server, the API and the data: a visit request is saved the same way in either language.
- `docs/parity.md`: the demo has no Persian, so F18 adds no items, and every English item must still hold.

Add the Persian pages to What it does in `docs/PRD.md`, and add **Language** to `CONTEXT.md`.

**Routes**

- A route group per language: `app/(en)/` and `app/fa/`, each with its own root layout, which sets `lang`, `dir` and the fonts. Page files are thin: each renders one shared page component with its language. There are no rewrite rules, and English loads none of Persian's fonts.
- With two root layouts there is no single layout for an address that matches nothing, so each language has a catch-all page that answers not found in its own layout. Next.js's `global-not-found` would also do it, but it is experimental.

## Done when

- [x] Every English page passes its e2e tests as before, including the pixel comparisons with the demo (`loom.spec.ts` and `scenes.spec.ts`), and looks the same side by side at 375px and 1280px.
- [x] The Persian pages pass the same checks as the English ones at 375px and 1280px: no console errors, no sideways scrolling, and axe passes. `e2e/persian.spec.ts` covers the inner pages, and `e2e/home.spec.ts` the home page, which runs in its own project because of the 3D scene.
- [x] Every Persian page has `lang="fa"` and `dir="rtl"`, and a test finds no Latin letters in its visible text except the shop's email address and the switch's "English".
- [x] The switch goes from every page to the same page in the other language and back, keeping `?dye=` on carpet pages.
- [x] In Persian, from `/fa/carpets/heriz` in a chosen dye to a sent visit request. With the server down, the Persian message to copy appears.
- [x] Removing one Persian string fails `npm run typecheck`.
- [x] Lighthouse on `/fa` and `/fa/carpets/heriz`: 100 for accessibility, best practices and SEO, and performance within 5 points of the English page.
- [x] Each Persian page's share image shows Persian text, and `sitemap.xml` lists every page in both languages.
- [ ] The owner has reviewed the Persian text.

## Decided before building

Made 2026-12-31, with the owner.

- Persian is the second language: the carpets' own, read right to left.
- English keeps today's addresses, and the Persian pages go under `/fa/`, so live links, share images and the tests that compare with the demo stay as they are.
- Visitors change language with a switch in the header. A first visit is always in English, because the browser's language is not read: every page stays built ahead.
- Claude drafts the Persian text, and the owner reviews it in the pull request.

Made at the start of F18, the same day, with the owner.

- Routes: a route group per language, each with its own root layout, rather than one `app/[lang]` tree with a rewrite for English.
- The home page's hero text stays on the left in Persian, so the 3D scenes need no new framing.
- The language switch is an "EN | فا" toggle at the header's end, the owner's choice among a toggle, a dropdown, a filled button and a globe. It was first "فارسی" at the end of the page links, where on phones it wrapped the inner pages' header onto a third line, then beside the brand, then a bordered button. On phones it shares the brand's line.

## Results

**English unchanged but for the switch.** Every English page was screenshotted from a production build before any change and compared once the pages were built, at 375px and 1280px, with the switch as plain text beside the brand: every page was the same size, and the only pixels that differed were the 39 × 15 px of "فارسی". The switch then became the "EN | فا" toggle at the header's end. The headers keep their height at both widths; at 1280px the page links move left to make room for it. The pixel comparisons with the demo (`loom.spec.ts`, `scenes.spec.ts`) pass as before.

**Tests.** 289 end-to-end tests pass, the new `e2e/persian.spec.ts` and the Persian home checks in `e2e/home.spec.ts` among them, and 86 unit tests. `shared/src/lang.test.ts` walks every Persian text and fails on any Latin letter. Removing the Persian `upClose` from `pages.ts` fails the typecheck with "Property 'upClose' is missing".

**Lighthouse** 13.9.1, mobile profile, production build, five runs each, median:

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| `/` | 98 (96–99) | 100 | 100 | 100 |
| `/fa` | 99 (95–99) | 100 | 100 | 100 |
| `/carpets/heriz` | 100 (99–100) | 100 | 100 | 100 |
| `/fa/carpets/heriz` | 100 | 100 | 100 | 100 |

These are far above F14's (78 and 84). F14 did not record its Lighthouse version, and the home page has since lost Zod, so the two sets are not compared here; the Persian and English pages above were measured in the same run.

## Changes from the plan

- The language switch is an "EN | فا" toggle at the header's end (see the decisions above). The short "فا" gets a wider touch area than it shows, and on English pages, which load no Persian font, a system face a little larger than the text around it.
- The safe-area padding of `.wrap` stays left and right, and so do pictures: the carpets, the 3D scenes, the room drawing, the towns map and the home page's hero. The map stays a left-to-right SVG, with its Persian labels set right to left and their anchors flipped, so each label keeps its place.
- Base UI's slider needs to be told the direction, so `LangProvider` wraps every page in Base UI's `DirectionProvider`.
- The Persian share images put the carpet on the right, the start of a right-to-left line.
