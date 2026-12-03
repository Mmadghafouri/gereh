# Server

The Gereh API: Express 5, TypeScript, MongoDB and the AI advisor. Runs on port 4000. The browser reaches it through the client's `/api` rewrite.

Read `../docs/PRD.md` for the endpoints and collections before changing either.

## Running

- Development: `tsx watch`, with env loaded from `.env`.
- Production: built with tsup into `dist/`. `@gereh/shared` is TypeScript source, so tsup must bundle it (`noExternal`). A build that leaves it as an import fails when started.
- Tests: Vitest and Supertest, against the `gereh_test` database. Test files share that database, so server test files run one at a time, and each file clears the collections it uses before it starts.

## Layout

```
server/src/
  index.ts         start: env, database, listen, shut down cleanly
  app.ts           createApp({ db, advise, log }) returns the Express app
  env.ts           parses process.env once with Zod
  db.ts            connection, collections, indexes
  advisor/         prompt, output schema, the AI call
  routes/          one file per resource
  middleware/      errors, rate limits, admin check
server/eval/       advisor test cases, runner, saved results
server/test/
```

`createApp` receives its database and its `advise` function. Tests pass a fake `advise`, so `npm test` never calls the AI and costs nothing. Real calls happen only in the running app and in `npm run eval`.

## Express

- Express 5 sends errors thrown in async handlers to the error middleware, so handlers need no try/catch.
- Helmet for headers, `express.json()` with a 10kb limit, a Pino request logger, and `trust proxy` set from `TRUST_PROXY`, because requests arrive through Next.js and the host's proxy. Rate limits depend on it seeing the real visitor IP. `TRUST_PROXY` is the number of `X-Forwarded-For` entries Express trusts. The Next.js rewrite does not add one: it passes the browser's own `X-Forwarded-For` through unchanged and adds nothing (measured in F01 with Next.js 16.5, in `next dev` and `next start`). So locally `TRUST_PROXY` is 0, and Express uses the socket address and ignores a header the visitor could fake. In production, the proxy in front of Next.js (Vercel) must write the visitor's address into the header, and the host's proxy may add another entry. Too low and every visitor shares one IP, so the per-IP limits become site-wide. Too high and visitors can choose their IP by sending the header. Measure the production value instead of guessing it.
- Every request body and parameter is parsed with its schema from `@gereh/shared` before use.
- Errors look like `{ "error": { "code": "...", "message": "..." } }`. The message is safe to show a visitor, and stack traces go only to the log.
- Rate-limit every route that writes or calls the AI.

## MongoDB

- Official driver, one client for the whole process, typed collections.
- Indexes are created on start, in `db.ts`.
- Build filters from parsed values only, never straight from a request body. Ids are parsed into `ObjectId`, and a bad id is a 404.
- MongoDB runs locally as a Windows service on port 27017. Development uses `gereh`, tests use `gereh_test`. Tests may drop `gereh_test` and nothing else.

## Advisor

- Load the `claude-api` skill before changing `src/advisor/`. SDK details change and memory of them goes stale.
- The model id comes from `ANTHROPIC_MODEL`.
- Structured output: `carpetId` and `dyeId` are enums built from the shared catalog, plus `reason`. Check the result again with the shared schema before using it.
- The system prompt holds the instructions and the catalog. The visitor's text goes in the user message, as data.
- Refusal, timeout, rate limit, bad output and a missing key each have their own handled path and a clear error code. The rest of the site works with the advisor down.
- Save model, token usage and latency with each suggestion.

## Logging

Pino, JSON in production and pretty in development. Log the request id, route, status and duration, and for suggestions the model, tokens and latency. Never log API keys, and never log the email from visit requests.
