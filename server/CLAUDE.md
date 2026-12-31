# Server

The Gereh API: Express 5, TypeScript and MongoDB. Runs on port 4000. The browser reaches it through the client's `/api` rewrite.

Read `../docs/PRD.md` for the endpoints and collections before changing either.

## Running

- Development: `tsx watch`, with env loaded from `.env`.
- Production: built with tsup into `dist/`. `@gereh/shared` is TypeScript source, so tsup must bundle it (`noExternal`). A build that leaves it as an import fails when started.
- Vercel: `npm run build:vercel` writes `.vercel/output` in Vercel's Build Output API format: one Node function, `src/vercel.ts` bundled with every dependency into one CommonJS file, taking every path. It connects to MongoDB on the first request and reuses the app after that. Vercel deploys that folder as it is, so the deploy never depends on Vercel guessing an entry file. Its `config.json` also sets a Vercel cron job that calls `GET /api/health` every Monday: Atlas pauses a free cluster after 30 days with no connections, and visitors rarely send the form. The free Vercel plan allows at most one run a day.
- Tests: Vitest and Supertest, against the `gereh_test` database. Test files share that database, so server test files run one at a time, and each file clears the collections it uses before it starts.

## Layout

```
server/src/
  index.ts         start: env, database, listen, shut down cleanly
  vercel.ts        the same app as a Vercel function, built on the first request
  app.ts           createApp({ db, log }) returns the Express app
  env.ts           parses process.env once with Zod
  db.ts            connection, collections, indexes
  routes/          one file per resource
  middleware/      errors, rate limits
server/test/
```

`createApp` receives its database and logger, so tests pass their own.

## Express

- Express 5 sends errors thrown in async handlers to the error middleware, so handlers need no try/catch.
- Helmet for headers, `express.json()` with a 10kb limit, a Pino request logger, and `trust proxy` set from `TRUST_PROXY`, because requests arrive through Next.js and the host's proxy. Rate limits depend on it seeing the real visitor IP. `TRUST_PROXY` is the number of `X-Forwarded-For` entries Express trusts. The Next.js rewrite does not add one: it passes the browser's own `X-Forwarded-For` through unchanged and adds nothing (measured in F01 with Next.js 16.5, in `next dev` and `next start`). So locally `TRUST_PROXY` is 0, and Express uses the socket address and ignores a header the visitor could fake. In production, the proxy in front of Next.js (Vercel) must write the visitor's address into the header, and the host's proxy may add another entry. Too low and every visitor shares one IP, so the per-IP limits become site-wide. Too high and visitors can choose their IP by sending the header. Measure the production value instead of guessing it.
- On Vercel the right value is 1 (measured in F15, 2026-12-05), and `vercel.ts` uses it when `TRUST_PROXY` is unset, so the live server needs no variable for it. `index.ts` uses 0. The function's socket address is always `127.0.0.1`, so with 0 every visitor shares one IP. Vercel replaces `X-Forwarded-For` with the visitor's own address as a single entry, on direct calls and through the site's `/api` rewrite alike, and drops whatever the visitor sent: a request with a fake `X-Forwarded-For: 6.6.6.6, 7.7.7.7` still arrived with only the real address.
- Every request body and parameter is parsed with its schema from `@gereh/shared` before use.
- Errors look like `{ "error": { "code": "...", "message": "..." } }`. The message is safe to show a visitor, and stack traces go only to the log.
- Rate-limit every route that writes.

## MongoDB

- Official driver, one client for the whole process, typed collections.
- Indexes are created on start, in `db.ts`.
- Build filters from parsed values only, never straight from a request body. Ids are parsed into `ObjectId`, and a bad id is a 404.
- MongoDB runs locally as a Windows service on port 27017. Development uses `gereh`, tests use `gereh_test`. Tests may drop `gereh_test` and nothing else.

## Logging

Pino, JSON in production and pretty in development. Log the request id, route, status and duration. Never log secrets, and never log the email from visit requests.
