# Gereh

A website for a fictional Persian carpet shop: four carpets, each in four dyes, two 3D scenes, and a visit form that saves requests. It is a static design demo rebuilt as a full-stack app in Next.js, Express and MongoDB.

**Live:** https://gereh-pi.vercel.app

The shop is not real. The site says so in its footer ("Design demo").

| The yard | The room |
|---|---|
| ![The home page with the 3D yard](docs/screenshots/home-yard.png) | ![The home page with the 3D room](docs/screenshots/home-room.png) |
| **A carpet page** | **The visit form on a phone** |
| ![The Setareh carpet page](docs/screenshots/carpet-page.png) | ![The visit form at 375px](docs/screenshots/visit-phone.png) |

## What it does

- **Every page of the demo**, rebuilt: home, collection, a page per carpet, craft, towns, care and visit. Choosing a dye recolors the carpets, the 3D scenes and the dye-colored parts of the page.
- **Carpets drawn knot by knot** on a canvas, from the same pattern code as the demo. Hovering or tapping a carpet shows its knots up close.
- **Two 3D scenes** on the home page, a yard and a room, in Three.js. Four views: the yard, the room, the carpet and the weave.
- **Visit requests.** "Arrange a visit" opens the visit form with the carpet and dye filled in. Sending it saves the request in MongoDB. If the server is down, the visitor still gets the message to copy, as the demo did.
- **In Persian too.** Every page has a Persian copy under `/fa`, right to left in Vazirmatn, with Persian digits and its own share images. The English and Persian text sit side by side in `shared/`, and TypeScript rejects a Persian text with a string missing.

## Stack, and why

| Part | Choice | Why |
|---|---|---|
| Client | Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui, React Hook Form | Most pages are built ahead and served static; only the parts that change are client components. |
| 3D | Three.js 0.187 | The current release. The demo runs 0.128, and a small compatibility module keeps the scenes matching it: colors, light units, lamp falloff and how textures are decoded all changed in between. |
| Server | Node 24, Express 5, official `mongodb` driver, Pino, Helmet, express-rate-limit | A small API with plain parts. |
| Validation | Zod 4, schemas in `shared/` | One schema per request and response, used by the form in the browser and by the server. |
| Tests | Vitest, Supertest, Playwright, axe | Unit and API tests, and end-to-end tests against a production build. |
| Hosting | Vercel (two projects), MongoDB Atlas M0 | Free plans. The API runs as one Vercel function. |

One repository with npm workspaces: `client/`, `server/`, and `shared/` for the catalog, page text and schemas both sides use. The browser calls `/api` on the site itself, and Next.js forwards those calls to the Express server, the only part that talks to MongoDB.

## Matching the demo

The original demo is kept unchanged in `legacy/`, and it is the reference. [`docs/parity.md`](docs/parity.md) lists 87 things it does, from colors and type sizes to the hero's height and the knot magnifier, and each one was compared side by side at 375 and 1280px before it was ticked. All 87 are.

The tests check this too:

- **Carpets, pixel for pixel.** `e2e/loom.spec.ts` draws every carpet in every dye with the demo's own `loom.js` and with the rebuild, and compares the pixels.
- **3D scenes against the demo.** `e2e/scenes.spec.ts` renders the yard and the room in both and compares them.
- **Every page** loads with no console errors, fits the width and passes axe (WCAG 2.2 A and AA) at 375 and 1280px. Every page also sends the content security policy.
- **The visit path** from a carpet page to a sent visit request, in the browser, with the API's answers supplied by the test. The API itself has its own tests against MongoDB.
- **Without WebGL** the home page falls back to a drawn carpet.

GitHub Actions runs lint, typecheck, the unit and API tests (against a MongoDB service), the build and the Playwright tests on every push.

## Speed

Once moved over, the home page froze for up to two seconds while loading and whenever the scene changed. The 3D scenes now run in their own Web Worker on an `OffscreenCanvas`, compile every shader before their first frame, draw carpets in a separate worker and keep them, and build the room ahead of time. Nothing looks different.

Longest task on the page's main thread, production build, measured with `client/scripts/measure-home.mjs` on one laptop (Quadro M2000M):

| Moment | Before | After |
|---|---|---|
| Loading the home page | 1853ms | 134ms |
| Changing the dye in the yard | 214–258ms | 12–15ms |
| Opening the room | 1272ms | 2.5ms |
| Looking down at the carpet in the room | 844ms | 3.4ms |

Script on the main thread per yard frame went from 5.5ms to under 0.2ms. Full results in [`tasks/F08-speed-and-smoothness`](tasks/F08-speed-and-smoothness/task.md).

Lighthouse on a mobile profile, median of five runs ([`tasks/F14-quality-pass`](tasks/F14-quality-pass/task.md)):

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Home | 78 | 100 | 100 | 100 |
| A carpet page | 84 | 100 | 100 | 100 |

## Running it

You need Node 24 and MongoDB running locally on port 27017.

```sh
git clone https://github.com/Mmadghafouri/gereh.git
cd gereh
npm install
cp server/.env.example server/.env
npm run dev
```

The site is at http://localhost:3000 and the API at http://localhost:4000. The client needs no env file locally: it defaults to those two addresses.

Tests:

```sh
npm test                                # unit and API tests (uses the gereh_test database)
npx playwright install chromium        # once
npm run test:e2e -w @gereh/client       # end-to-end, against a production build
```

`npm run lint`, `npm run typecheck` and `npm run build` are the other CI steps. To see the original demo, serve `legacy/site` (for example `python -m http.server 8770 --directory legacy/site`).

## How it was built

Pair-programmed with Claude Code, Anthropic's coding agent. The work went task by task: each one is written up in [`tasks/`](tasks/README.md) with what to build, the decisions made and how it was checked, and each landed as a reviewed pull request. [`docs/PRD.md`](docs/PRD.md) describes the API and the data.

## What I would do next

Ship less JavaScript to the home page. Lighthouse loses its points on the home page to time spent running scripts as the page starts, not to the 3D scene, which runs in its worker. Zod is already gone from it (its JavaScript went from 347 KB to 239 KB). The biggest piece left after React is `tailwind-merge`, which the home page loads only to merge class names.

## Known limits

- The shop, its carpets and its address are made up. No email is sent when a visit request arrives.
- Visit requests are deleted after 30 days, since they hold personal data. The form says so.
- Visit requests are limited to 5 an hour per visitor.
- The 3D scenes need WebGL. Without it, the home page shows a drawn carpet instead.
