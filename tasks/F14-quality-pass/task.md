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

- [ ] The end-to-end and accessibility tests pass and run in CI.
- [ ] Lighthouse accessibility, best practices and SEO are 95 or more on both pages. Performance is written down, with the main cause if under 80.
- [ ] Every item in `docs/parity.md` is ticked.
- [ ] Shared links show the right title, text and image.
