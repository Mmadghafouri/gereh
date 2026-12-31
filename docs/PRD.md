# Gereh: product spec

## Problem

The demo is a static site: the visit form only builds a message to copy by hand, and nothing is saved.

## Goal

A visitor browses the carpets in every dye, sees them in the 3D scenes, and sends a visit request that is saved, in under two minutes.

## Audience

Fictional shoppers. The real readers are people hiring for full-stack and product engineer roles, who should be able to see a faithful rebuild, a small tested API and a fast, accessible site.

## What it does

1. **The site, rebuilt.** Every page of the demo in `legacy/`, in Next.js, looking and behaving the same. `docs/parity.md` lists what that means.
2. **Visit request.** "Plan a visit" opens `/visit?carpet=…&dye=…` with the carpet and dye filled in. Sending it saves a request.
3. **In Persian too.** Every page has a Persian copy under `/fa`, right to left, and an EN | فا switch at the header's end goes to the same page in the other language. The API and the data are the same in both: a visit request is saved the same way in either language.

## How it fits together

The browser loads pages from Next.js and calls `/api/...` on the same address. Next.js forwards those calls to Express, which alone talks to MongoDB. Request and response shapes are Zod schemas in `shared/`, used by both sides.

In production, Next.js and Express are two Vercel projects on the free plan, and MongoDB is an Atlas M0 cluster. Express runs as one Vercel function, so several copies may run at once and none keeps memory between requests. Atlas pauses a free cluster after 30 days with no connections, so a Vercel cron job calls `GET /health` every Monday.

## Not included

Accounts, payments, prices, stock, chat, email sending, an admin website, AI features.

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
| `POST /visit-requests` | see below | 201 `{ id }` |

`POST /visit-requests` body: `name` (required, up to 80), `email` (required, up to 254), `carpetId`, `dyeId`, `when` (up to 120), `room` (up to 120), `note` (up to 500).

Error codes: `invalid_input` 400, `not_found` 404, `rate_limited` 429, `internal` 500. A malformed body, or one over 10kb, is `invalid_input` (413 for the size). Every error body is `{ "error": { "code", "message" } }`. `GET /health` is the exception: it answers 503 with `{ ok: false }`. On Vercel, a server that cannot reach the database when it starts answers every path, `GET /health` included, with 503 and the code `internal`, and tries again on the next request.

## Data

`visitRequests`: `name`, `email`, `carpetId`, `dyeId`, `when`, `room`, `note`, `createdAt`. A TTL index on `createdAt` deletes each request after 30 days, because it holds personal data and this is a demo. The form says so.

`rateLimits`: `_id` (the limit's name and the visitor's IP, such as `visit-requests:203.0.113.1`), `hits`, `resetAt`. One entry per visitor per limit. A TTL index on `resetAt` deletes each entry once its window is over. The counts live in the database because the server's copies on Vercel share no memory.

## Limits

- `POST /visit-requests`: 5 per hour per IP, counted in `rateLimits`.

## Success

- Every item in `docs/parity.md` is ticked and still true.
- A sent visit request is saved, and with the server down the visitor still gets the message to copy.
