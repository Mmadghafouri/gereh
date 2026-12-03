# F01 Workspace setup

**Depends on:** nothing

## Goal

An empty but complete project: client, server and shared packages that build, lint, test and run together, in git, with CI.

## Build

- `git init` and a first commit of the files as they are, `legacy/` included.
- Root `package.json` with npm workspaces `client`, `server`, `shared`, and scripts: `dev` (client and server together, with concurrently), `build`, `lint`, `typecheck`, `test`, `format`.
- TypeScript 6.0, strict, from one base config extended by each package. ESLint (flat config, typescript-eslint, Next's rules in the client) and Prettier.
- `shared/`: package `@gereh/shared`, exporting TypeScript source from `src/index.ts`. Start with the carpet and dye ids, to prove both sides can import it.
- `client/`: create the Next.js app with TypeScript, Tailwind, ESLint, App Router and a `src/` folder. `create-next-app` refuses a folder with unknown files in it, so create it in an empty temporary folder, move it into `client/`, and keep this `CLAUDE.md`. Add `transpilePackages: ['@gereh/shared']` and the `/api` rewrite to `API_URL`.
- `server/`: Express 5 with `GET /api/health`, the JSON 404 for unknown `/api` paths, the error middleware, Helmet, Pino and env parsing, laid out as `server/CLAUDE.md` describes. `tsx watch` for development, tsup for the build.
- Add `client` (port 3000) and `server` (port 4000) to `.claude/launch.json` next to `legacy`.
- `.github/workflows/ci.yml`: install, lint, typecheck, test and build on every push and pull request, with a MongoDB service for the server tests.

Use the versions in the root `CLAUDE.md`. Look up current setup steps with context7, not from memory.

## Done when

- [x] `npm install` then `npm run dev` starts both, and `http://localhost:3000` shows the Next.js starter page.
- [x] `http://localhost:3000/api/health` returns `{ "ok": true }` through the rewrite. With MongoDB stopped it returns 503.
- [x] `/api/nothing` returns the JSON 404.
- [x] What Express receives through the rewrite is measured and written in `server/CLAUDE.md`, and the default `TRUST_PROXY` stops a visitor from choosing their IP by sending `X-Forwarded-For`.
- [x] A missing required server env variable stops the start with a message naming it.
- [x] `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` all pass from the root.
- [x] The built server starts with `node dist/index.js` and answers `/api/health`.
- [x] The CI workflow passes on GitHub.
- [x] `git status` is clean, and no `.env`, `.env.local`, `node_modules`, `.next` or `dist` is tracked.
