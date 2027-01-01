# Client

The Gereh website: Next.js App Router, React, TypeScript, Tailwind CSS and shadcn/ui. Runs on port 3000.

Read `AGENTS.md` here too. Next.js writes it, and it points to the docs for the installed version in `node_modules/next/dist/docs/` (in this monorepo, the root `node_modules`). Cache Components and the React Compiler are off.

## Routes

| Route           | Page                                                     | Old file                            |
| --------------- | -------------------------------------------------------- | ----------------------------------- |
| `/`             | Home: 3D scene, loom, carpets, visit                     | `index.html`                        |
| `/collection`   | All carpets in all dyes                                  | `collection.html`                   |
| `/carpets/[id]` | One carpet. `?dye=` picks the dye                        | `toranj.html#indigo` and the others |
| `/craft`        | The loom and how carpets are made                        | `craft.html`                        |
| `/towns`        | Map and the four towns                                   | `towns.html`                        |
| `/care`         | Care and spills                                          | `care.html`                         |
| `/visit`        | Visit request. Takes `?carpet=`, `?dye=` | `visit.html`                        |

Carpet pages are generated at build time for the four ids, and any other id is a 404.

Every route also has a Persian copy under `/fa` (F18). Each language has its own root layout: `app/(en)/` for English at the site's own addresses, and `app/fa/` for Persian, which sets `lang="fa"`, `dir="rtl"` and the Vazirmatn font. Page files are thin: each renders a page component from `components/pages/` with its language, so the two trees stay alike. With two root layouts there is no single not-found page for an address that matches nothing, so each language has a catch-all `[...missing]` page that calls `notFound()`.

## Vercel

The client's Vercel project has `client` as its root directory, so Vercel runs the install there. npm then installs only this workspace's packages and skips the root's dev dependencies (TypeScript, `@types/node`, Vitest), and `next build` fails its type check. `vercel.json` makes the install include the root.

The project needs `API_URL` (the server project's address) and `SITE_URL` (this site's own address) before it builds, because Next.js reads both at build time. After changing either, redeploy. Vercel skips a commit that changes nothing under `client/` or the packages it uses, so a push that only touches the server does not rebuild the site.

## Folders

```
client/src/
  app/                 routes only: layout, pages, metadata
  components/ui/       shadcn components, added with the shadcn CLI
  components/site/     header, footer, swatches, dye band, links
  components/carpet/   canvases that draw carpets
  components/craft/    the knot drawings
  components/towns/    the towns map
  components/visit/    the visit form
  components/home/     hero, scene, loom section, rail
  components/pages/    each page's content, in the language its route gives it
  lib/loom/            the carpet drawing code
  lib/scene/           the two Three.js scenes
  lib/api.ts           the only place that calls /api
```

Text and carpet data come from `@gereh/shared`, never written again in the client.

The home page has its own header, so the inner pages share a layout in the route group `(pages)/` of each language, and the home page sits outside it.

## Two languages

Text comes from `@gereh/shared` in both languages, side by side: `homePage.en`, `homePage.fa`, and so on, with TypeScript checking that the Persian has the English's shape. Server components take the language as a `lang` prop. Client components read it with `useLang()` from `lib/lang.tsx`, which each root layout sets; it also tells Base UI the direction. Link to pages with `LangLink`, which puts `/fa` in front on Persian pages, and write the English address. `lib/paths.ts` turns an address into either language.

Right to left, use start and end classes (`ms-`, `ps-`, `start-`, `text-start`) for anything that follows the reading direction. Pictures keep left and right: the carpets, the 3D scenes, the towns map (its Persian labels are set right to left inside a left-to-right SVG), the room drawing, and the home page's hero, whose text stays on the left in Persian because the scenes are framed around it. So does the safe-area padding of `wrap`.

## Scratch pages

Pages made only for checking work go under `app/(en)/dev/` (or `app/fa/dev/` when they need the Persian layout) and start with `devPagesOnly()` from `lib/dev-pages.ts`, so they never ship: in production they are not found, unless `GEREH_DEV_PAGES=1`, which only `playwright.config.ts` sets for the build the end-to-end tests run against. Keep them: later tasks and tests reuse them.

End-to-end tests live in `client/e2e/` and run with `npm run test:e2e -w @gereh/client` against `next build` and `next start` on port 3100, in Chromium only. Timing tests go in `e2e/performance.spec.ts`: its own Playwright project, which runs after every other test, so nothing else competes for the processor while it measures. Tests that open the home page go in `e2e/home.spec.ts` or `e2e/scenes.spec.ts`, which run in their own project, two at a time: the home page draws the 3D scene, and without a graphics card each frame takes about half a second. By default it compares each view with the demo once per width, changing dye at each step; `SCENES_FULL=1` compares every view in every dye.

## Server and client components

Pages are server components, so their text arrives as HTML. Anything that uses a canvas, the window, pointer events or state is a client component. Keep client components small and leaf-shaped, so a whole page doesn't become client code.

The 3D scene loads with `next/dynamic` and `ssr: false`, called from inside a client component: Next.js refuses `ssr: false` in a server component. Three.js must not run on the server or in the first page bundle.

## Styling

- Tailwind classes only. The demo's design values live once, in the `@theme` block of `src/app/globals.css`: colors (`stone`, `ink`, `soft`, `line`, `warp`, `dye`, `on-dye`), the fonts, and the type sizes `s1` to `s4`.
- shadcn's own variables point at those values: background stone, foreground ink, primary the dye, muted text soft, border line, radius 0. Restyle shadcn components to match the demo, not the other way around.
- `--dye` and `--on-dye` are CSS variables on the page, so components color themselves from them instead of taking the dye as a prop.
- Fonts come from `next/font/google`: Marcellus 400 and Figtree 400, 500, 700 on English pages, and Vazirmatn 400, 500, 700 for everything on Persian pages, which have no Marcellus or Figtree letters. `globals.css` points `--font-display` and `--font-body` at Vazirmatn when `lang` is `fa`.
- Reduced motion: use Tailwind's `motion-reduce:` for CSS, and `usePrefersReducedMotion()` in code.
- Tailwind's own colors, fonts, text sizes and breakpoints are switched off, so only the demo's exist. The two breakpoints are the demo's: write its `max-width: 800px` rules as `max-md:` and its `560px` rules as `max-sm:`. The text sizes `s1` to `s4` set the size only and keep the inherited line height, as the demo does; for a one-off size use `text-[…]`, which does the same.
- Utilities from `globals.css`: `wrap` (page width), `brand`, `link-underline` (underline grows on hover, stays when `aria-current`) and `link` (underline always).
- Join classes with `cn` from `@/lib/utils`, never from the `cn` package directly: ours knows the demo's text sizes.
- Every page wraps its content in `DyeProvider` (with its starting dye) when it has dye-colored parts or swatches. `Swatches` reads it, or takes `value` and `onChange` when a page holds the dye itself.

## Carpets on canvas

`lib/loom/` is the demo's drawing code (designs, palettes, `knotRug`) in TypeScript. It has exactly one copy. Its output must stay pixel-identical to `legacy/site/loom.js` drawn the same way, and `e2e/loom.spec.ts` checks this both on the page and in a worker.

Drawing is slow, so nothing draws carpets with `knotRug` directly: call `drawCarpet` and copy the result onto a canvas with `putDrawing`. `drawCarpet` asks the carpet worker (`carpet.worker.ts`), which draws off the main thread and keeps recent drawings, so a carpet asked for again comes back at once. Where the worker cannot start, carpets are drawn on the page through one shared queue, one at a time, as the demo did. Chrome draws motif edges slightly differently in a worker than on a page (about 1% of knots, along edges), so tests that compare a page's pixels with the demo's keep the worker from loading: block `/turbopack-worker/`.

Set each canvas's aspect ratio before it is drawn, so the page doesn't shift. `CarpetCanvas` does this: it takes the carpet, dye, knots across and pixels per knot, and gets its exact shape from `knottedSize`.

## The home scene

`lib/scene/` holds the yard and the room as plain Three.js, moved from the demo. `yard/` and `room/` build what each scene shows; `stage.ts`, `carpet.ts`, `camera.ts` and `loop.ts` are what both share once built. None of it touches the page: it gets the canvas's size, whether it can be seen, and the visitor's pointer and keys as plain calls, so the same code runs in a worker.

`drivers.ts` runs a scene for the page. Where the browser can hand a canvas to a worker, each scene runs in its own worker (`scene.worker.ts`) on an `OffscreenCanvas`: building, shaders, and every frame leave the main thread, and its carpets come from the carpet worker through a port. Elsewhere the same code runs on the page. Either way `HeroScene` holds a `SceneHandle`: `setCarpet`, `setView`, `show(on, drawn)` and `dispose`. React never touches Three.js objects, and frames never cause a React render. The page imports only `@/lib/scene`, which does not load Three.js; each path loads it when it builds.

A scene shows once it has drawn a frame with the chosen carpet: until then the one before stays. The yard is built first; once it shows and the page is idle, the room is built out of sight, so choosing it is instant. Hidden scenes stay laid out (`invisible`, not `hidden`) so each is built at the size it shows at.

The scenes run three 0.187 but were tuned on 0.128, which the demo still runs. `legacy.ts` puts back 0.128's behavior where Three.js changed it: color conversion off, light intensities times π, the lamps' linear falloff, the pile's bump placement and strength, and color maps decoded in the shader after filtering. Mark every color or glow map with `colorMap()`. Each shader patch fails loudly if a later release changes the code it replaces.

Each frame is kept light (F17). Once a scene is built, `mergeStill` (`merge.ts`) merges its meshes that never move and share a material into one mesh per material: each scene passes the objects that move (from each builder's `moving`), and the room the groups it hides when looking down. Anything new that moves must be in a `moving` list, or it is frozen in place. The loop draws only while something can change: the carpet unrolling, the living details (none with reduced motion), the camera gliding or swaying. Otherwise it waits for a kick: from the page, a carpet laid, or input, so anything that changes a scene must kick it. The room's shadow map is drawn again only when the carpet moves or the ceiling or columns show or hide; the yard's people move, so its shadows are drawn every frame.

Each scene compiles every shader when it is built. Anything that changes the number of lights recompiles every lit shader and holds the graphics card: dim a light to nothing instead of hiding it (see the room's lamps).

`dispose()` frees the WebGL context at once, and a canvas whose context is lost, or that was handed to a worker, can never get another. So every build gets a new canvas: React's second run of effects in development builds the scene again on a fresh one.

The test build (`GEREH_DEV_PAGES=1`) adds `window.gerehSceneFrame()`, which gives the shown scene's next frame: a worker's canvas cannot be read from the page. `scripts/measure-home.mjs` measures the home page's freezes on a graphics card.

The chosen carpet, dye and view live in one context, `CarpetChoice`. The swatches, the rail, the view buttons and the scene all read and write it.

Every effect that creates a scene, observer or listener returns a cleanup that removes it. React runs effects twice in development, and a scene that isn't disposed leaves a WebGL context behind. Browsers allow only a limited number at once.

## Calling the API

`/api/*` is forwarded to the Express server by a rewrite in `next.config.ts`, using `API_URL` from `.env.local`, or `http://localhost:4000` when it is unset. Next.js reads it when building, so a change needs a rebuild. Components call `lib/api.ts`, which checks every response against the schemas in `@gereh/shared`. No route handlers or server actions here: the API belongs to `server/`.

## Security policy

`next.config.ts` sends a content security policy on every page: scripts, styles, fonts, images, workers and `/api` come only from the site itself. Inline scripts and styles are allowed because Next.js writes them; nonces would end static pages. Anything new from another address, or a worker from a `blob:` URL, is blocked until the policy allows it. The e2e tests fail on the console error a block causes.

## Text from outside

Anything a visitor typed is rendered as React text, never with `dangerouslySetInnerHTML`.

## Accessibility

Touch targets at least 44px, everything usable by keyboard, a visible focus ring, labels on every field, and a status message read out when an answer arrives. Canvases that show something have `role="img"` and a label, and the demo's labels are the starting point.

## Metadata and share images

Every page's title, description and share image come from `pageMetadata(page, lang)` in `lib/share.ts`: the description is the page's own lede, and `alternates` names the page's copy in the other language. The share images are files in `public/og/` (English) and `public/og/fa/` (Persian), one per page, drawn by `scripts/make-share-images.mts` from the scratch pages `dev/share/[card]` and `fa/dev/share/[card]` with each language's fonts and the loom code. It also draws `app/icon.png` and `app/apple-icon.png`. Run it again (`npx tsx scripts/make-share-images.mts`, with `npm run dev` running) after changing a carpet, a page title or a lede. Full addresses use `SITE_URL` (`lib/site-url.ts`), read when Next.js builds.

## Checking a change

`npm run lint`, `npm run typecheck` and `npm test` pass. Then open the page and the matching legacy page side by side at 375px and 1280px, change dye, and check the console has no errors or warnings, including hydration warnings.
