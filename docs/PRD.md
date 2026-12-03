# Gereh: product spec

## Problem

A visitor who likes the carpets can't tell which one suits their room, and the visit form only builds a message to copy by hand.

## Goal

A visitor describes their room, gets one clear suggestion with a reason, sees that carpet in the 3D scene, and asks for a visit in under two minutes.

## Audience

Fictional shoppers. The real readers are people hiring for AI and product engineer roles, who should be able to see working AI, how its quality is measured and how the product is measured.

## What it does

1. **The site, rebuilt.** Every page of the demo in `legacy/`, in Next.js, looking and behaving the same. `docs/parity.md` lists what that means.
2. **Advisor.** On the home page, the visitor types a few words about a room. The AI picks one of four carpets and one of four dyes and says why in one to three sentences. The scene changes to that carpet.
3. **Visit request.** "Plan a visit" opens `/visit?carpet=…&dye=…&suggestion=…` with the suggestion filled in. Sending it saves a request.
4. **Feedback.** Thumbs up or down on each suggestion.
5. **Numbers.** A private endpoint reports suggestions, feedback, visit form opens and visit requests sent.

## How it fits together

The browser loads pages from Next.js and calls `/api/...` on the same address. Next.js forwards those calls to Express, which alone talks to MongoDB and the AI. Request and response shapes are Zod schemas in `shared/`, used by both sides.

In production, Next.js and Express are deployed separately and MongoDB is hosted. F15 settles the hosts.

## Not included

Accounts, payments, prices, stock, chat, email sending, an admin website.

## Catalog

| id | name | town | size (m) | character |
|---|---|---|---|---|
| `toranj` | Toranj | Kashan | 3.0 × 2.0 | Curved medallion, coiling stems, formal and symmetrical |
| `mahi` | Mahi | Tabriz | 2.4 × 1.6 | Small all-over repeat with a medallion on top |
| `heriz` | Setareh | Heriz | 2.1 × 1.4 | Stepped and angular, bold lines that read across a room |
| `boteh` | Boteh | Qom | 1.5 × 1.0 | One repeated curved figure, no medallion, smallest |

Dyes: `madder` red, `indigo` blue, `turquoise`, `weld` gold. Any carpet in any dye.

## API

All under `/api`. JSON in and out.

| Method and path | Body | Returns |
|---|---|---|
| `GET /health` | | `{ ok: true }` when the database answers, 503 otherwise |
| `POST /suggestions` | `{ text }`, 10 to 500 characters | `{ id, carpetId, dyeId, reason }` |
| `POST /suggestions/:id/feedback` | `{ value }`, `up` or `down` | 204 |
| `POST /suggestions/:id/opened` | | 204, marks that the visit form was opened |
| `POST /visit-requests` | see below | 201 `{ id }` |
| `GET /stats` | header `Authorization: Bearer ADMIN_TOKEN` | counts, see below |

`POST /visit-requests` body: `name` (required, up to 80), `email` (required), `carpetId`, `dyeId`, `when` (up to 120), `room` (up to 120), `note` (up to 500), `suggestionId`.

`GET /stats` returns `{ suggestions, up, down, visitFormsOpened, visitRequests, visitRequestsFromSuggestions }`.

Error codes: `invalid_input` 400, `unauthorized` 401, `not_found` 404, `rate_limited` 429, `advisor_declined` 422, `advisor_unavailable` 503, `daily_limit` 503, `internal` 500. A malformed body, or one over 10kb, is `invalid_input` (413 for the size). Every error body is `{ "error": { "code", "message" } }`. `GET /health` is the exception: it answers 503 with `{ ok: false }`.

## Data

`suggestions`: `text`, `carpetId`, `dyeId`, `reason`, `model`, `usage` (`inputTokens`, `outputTokens`), `latencyMs`, `feedback` (`up`, `down` or null), `openedVisitForm` (boolean), `createdAt`. Index on `createdAt`.

`counters`: one document per UTC day, `{ _id: "suggestions:2026-12-03", count, createdAt }`, raised in one atomic upsert before each AI call to enforce the daily cap. `createdAt` is set only on insert. A TTL index on `createdAt` deletes each counter after 7 days.

`visitRequests`: `name`, `email`, `carpetId`, `dyeId`, `when`, `room`, `note`, `suggestionId`, `createdAt`. A TTL index on `createdAt` deletes each request after 30 days, because it holds personal data and this is a demo. The form says so.

## Limits

- `POST /suggestions`: 5 per minute per IP, and `SUGGESTION_DAILY_CAP` per UTC day across everyone. Over the cap it returns `daily_limit`.
- `POST /visit-requests`: 5 per hour per IP.
- Feedback and opened: 30 per minute per IP. They need no login, so anyone holding a suggestion id can vote or mark it opened. This is accepted for a demo, and the README says so.

The daily cap bounds the cost. A spending limit on the API account is the second line of defense.

## Success

- The eval passes at least 90% of its cases.
- 95% of suggestions arrive within 8 seconds. Measured from `latencyMs`.
- With the advisor off, every other part of the site works.
