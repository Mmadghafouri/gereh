# Gereh

A Persian carpet site, rebuilt from a static demo into Next.js and Express. It is a resume project for full-stack and product engineer roles: clear code, matching the demo, tests and a short README matter more than feature count. The shop is fictional, so keep the "Design demo" note on the site.

## Layout

npm workspaces in one git repository:

- `client/`: Next.js app, all pages. See `client/CLAUDE.md`.
- `server/`: Express API and MongoDB. See `server/CLAUDE.md`.
- `shared/`: TypeScript used by both: the carpet catalog, page text and the Zod schemas for every API request and response.
- `legacy/`: the original demo. It is the reference for how everything looks and behaves. Read it, run it, and leave it unchanged. Run it by serving `legacy/site` (the `legacy` entry in `.claude/launch.json`). Never run `legacy/build.mjs`: it rewrites `legacy/site/` and `legacy/home-edits.json`.
- `archive/`: older copies and prototypes, ignored by git. Don't read or search it; `legacy/` is the reference.
- `docs/PRD.md`: features, API and data model.
- `docs/parity.md`: everything the demo does, which the rebuild has to match.
- `tasks/`: one folder per task. `tasks/README.md` holds the order and status.

## Stack

| Part | Choice |
|---|---|
| Language | TypeScript 6.0, strict. Not 7: typescript-eslint does not support it yet. |
| Client | Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui, React Hook Form |
| 3D | three 0.187.0. The demo still runs 0.128; `client/src/lib/scene/legacy.ts` keeps the scenes looking as they did there (F16). |
| Server | Node 24, Express 5, official `mongodb` driver, Pino, Helmet, express-rate-limit |
| Validation | Zod 4, schemas in `shared/` |
| Tests | Vitest, Supertest, Playwright |
| Code style | ESLint, Prettier |
| CI | GitHub Actions: lint, typecheck, test, build |

These libraries are newer than your training data. Look up their current APIs with the context7 tools before using them, and follow what you find over what you remember.

## Working on a task

1. Read `tasks/README.md`, the task's `task.md`, and the docs it names.
2. Ask about anything the task leaves undecided before writing code.
3. Work on a branch named after the task folder, such as `F04-collection-and-carpet-pages`.
4. The task is done when every item under its **Done when** has been run and seen to pass. Then tick it in `tasks/README.md`, and tick the `docs/parity.md` items it covered.

## Branches

Each task starts on a new branch from an up-to-date `main`, and only after the previous task has been merged. When its checks pass, push the branch and open a pull request. I review and merge it. Ask before pushing, and never commit to `main` directly.

When a task changes the API or the data model, update `docs/PRD.md` in the same commit. The PRD is the only description of both.

## Matching the demo

Pages that exist in `legacy/` are moved over first and improved later. Copy text exactly, keep measurements and timings, and compare old and new side by side before calling a page done. A deliberate change is written in its task.

## Names

`CONTEXT.md` is the glossary: use its terms in code, docs and commits, and avoid the words it lists under *Avoid*.

Each carpet has an **id** and a **name**, and they differ for one of them. Code, URLs, API and database use the id.

| id | name | town | default dye |
|---|---|---|---|
| `toranj` | Toranj | Kashan | `madder` |
| `mahi` | Mahi | Tabriz | `indigo` |
| `heriz` | Setareh | Heriz | `madder` |
| `boteh` | Boteh | Qom | `weld` |

Dye ids: `madder`, `indigo`, `turquoise`, `weld` (shown as "weld gold"). Every carpet comes in every dye.

## Secrets

Keys live in `server/.env` and `client/.env.local`, which git ignores. Each folder has an `.env.example` listing every variable: add new ones there too. The browser talks only to our own `/api`, and the database connection string never leaves the server.
