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
- The 8 left/right classes in components become start/end ones (`ms-`, `ps-`, `start-`, `end-`), and so does the safe-area padding of `.wrap` in `globals.css`. One set of classes then lays out both directions. English must look exactly as now.
- The carpets, the 3D scenes, the towns map and the knot drawings are pictures, so they stay the same in both directions.
- Persian pages use Vazirmatn (`next/font/google`, Arabic and Latin subsets, weights 400, 500 and 700) for all their text, headings and Latin letters included: Marcellus and Figtree have no Persian letters. Each language loads only its own fonts.

**The switch**

- Both headers, the home page's and the inner pages', get a language switch: "فارسی" on English pages and "English" on Persian ones. It links to the same page in the other language, with `lang` and `hreflang` on the link, and keeps `?dye=` on a carpet page.

**Metadata**

- Persian titles and descriptions, and a Persian share image for every page in `public/og/fa/`, drawn by `scripts/make-share-images.mts`.
- Every page names its copy in the other language (`alternates.languages` in its metadata), and `sitemap.xml` lists both.

**Not changed**

- The server, the API and the data: a visit request is saved the same way in either language.
- `docs/parity.md`: the demo has no Persian, so F18 adds no items, and every English item must still hold.

Add the Persian pages to What it does in `docs/PRD.md`, and add **Language** to `CONTEXT.md`.

## Still to decide

How the routes are laid out. Settle it with the owner before writing code, after reading the Next.js guide:

- **A route group per language** (recommended). Each group has its own root layout, which sets `lang`, `dir` and the fonts, and its page files are thin: each renders one shared page component with its language. There are no rewrite rules, and English loads none of Persian's fonts.
- **One `app/[lang]` tree**, with English served at today's addresses by a rewrite. There is one set of page files, but the rewrite has to leave out `/fa`, `/api`, `/_next`, `/og` and the icons.

## Done when

- [ ] Every English page passes its e2e tests as before, including the pixel comparisons with the demo (`loom.spec.ts` and `scenes.spec.ts`), and looks the same side by side at 375px and 1280px.
- [ ] `e2e/pages.spec.ts` also covers the Persian pages, home included, at 375px and 1280px: no console errors, no sideways scrolling, and axe passes.
- [ ] Every Persian page has `lang="fa"` and `dir="rtl"`, and a test finds no Latin letters in its visible text except the shop's email address and the switch's "English".
- [ ] The switch goes from every page to the same page in the other language and back, keeping `?dye=` on carpet pages.
- [ ] In Persian, from `/fa/carpets/heriz` in a chosen dye to a sent visit request. With the server down, the Persian message to copy appears.
- [ ] Removing one Persian string fails `npm run typecheck`.
- [ ] Lighthouse on `/fa` and `/fa/carpets/heriz`: 100 for accessibility, best practices and SEO, and performance within 5 points of the English page.
- [ ] Each Persian page's share image shows Persian text, and `sitemap.xml` lists every page in both languages.
- [ ] The owner has reviewed the Persian text.

## Decided before building

Made 2026-12-31, with the owner.

- Persian is the second language: the carpets' own, read right to left.
- English keeps today's addresses, and the Persian pages go under `/fa/`, so live links, share images and the tests that compare with the demo stay as they are.
- Visitors change language with a switch in the header. A first visit is always in English, because the browser's language is not read: every page stays built ahead.
- Claude drafts the Persian text, and the owner reviews it in the pull request.
