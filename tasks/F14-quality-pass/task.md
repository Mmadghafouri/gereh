# F14 Quality pass

**Depends on:** F01 to F12

## Goal

Everything checked once more across the whole site before it goes live.

## Build

- Playwright end-to-end tests: every page loads with no console errors, the dye and carpet choices work, and the path from a carpet page to a sent visit request works, with every `/api` call answered by `page.route`, against `next build` and `next start`.
- Accessibility check on every page with axe in Playwright. Fix everything it reports.
- Metadata for every page: title, description, Open Graph image. `sitemap.ts`, `robots.ts`, a favicon, and a 404 page in the site's style.
- Lighthouse on home and one carpet page, on a mobile profile. Fix the largest problems found.
- Read `docs/parity.md` from top to bottom, and confirm every item is ticked and still true.

## Done when

- [x] The end-to-end and accessibility tests pass and run in CI.
- [x] Lighthouse accessibility, best practices and SEO are 95 or more on both pages. Performance is written down, with the main cause if under 80.
- [x] Every item in `docs/parity.md` is ticked.
- [x] Shared links show the right title, text and image. Checked in each page's HTML and image files; the check on a real platform needs the live address and is in F15.

## Results

### Lighthouse

Mobile profile (Lighthouse's default: a mid-range phone, 4× slower processor, slow 4G), on a production build (`next build`, `next start`), headless Chromium. Five runs each, median shown, because single runs vary by up to 10 points on a busy machine.

| Page | Performance | Accessibility | Best practices | SEO | Largest paint | Total blocking time |
|---|---|---|---|---|---|---|
| Home | 78 (75–79) | 100 | 100 | 100 | 0.76s | 1.05s |
| `/carpets/heriz` | 84 (83–88) | 100 | 100 | 100 | 0.76s | 0.65s |

Home is under 80. The page paints fast and nothing shifts; the score is lost to **total blocking time**, all of it JavaScript on the main thread as the page starts: React hydrating the page and running the client components' effects (about 300ms of the main thread at full speed), and the scripts' module code, of which the largest after React are `tailwind-merge` (used by `cn`, 162KB) and Zod (114KB, used to parse carpet and dye ids in the browser). The 3D scene adds almost nothing here: it builds and draws in its worker. Making it lighter means shipping less JavaScript to the home page (`cn` without `tailwind-merge` in client components, id checks without Zod) or hydrating the lower sections later. That is a refactor, not a quality fix, so it is left for after F15.

### Accessibility

axe (WCAG 2.2 A and AA, and best practices) passes on every page at 375px and 1280px, in `e2e/pages.spec.ts` and `e2e/home.spec.ts`. It found one problem: the care page went from `h1` to `h3`, as the demo does. The tips are now `h2`, styled as before.

### Parity

Every item in `docs/parity.md` is ticked. The two left open were checked against the demo at 320 to 1600px wide and 700 and 1000px high: no page scrolls sideways, and the hero's height matches at every size.

### Shared links

Every page has a title, a description (its own lede) and a 1200 × 630 share image drawn by `scripts/make-share-images.mts`, checked in the page's HTML. The image addresses use `SITE_URL`, so the check on a real platform (LinkedIn's Post Inspector, a Slack message) happens once the site is live, in F15.
