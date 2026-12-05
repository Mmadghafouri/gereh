# F15 Deploy and README

**Depends on:** F14

## Goal

A live link and a README a recruiter can read in two minutes.

## Build

- Choose with me: Vercel for the client, a host for the Express server, and MongoDB Atlas. Check current free plans rather than assuming them. I create the accounts and enter the keys myself.
- Set `API_URL`, `SITE_URL`, `TRUST_PROXY` and the other env variables for production. `API_URL` and `SITE_URL` are read when Next.js builds, so set them in Vercel before the first build. Then check a shared link on a real platform (LinkedIn's Post Inspector, a Slack message): title, text and image. Confirm the server sees each visitor's real IP through Vercel and its host. The Next.js rewrite adds no `X-Forwarded-For` of its own (F01), so the local `TRUST_PROXY=0` is wrong in production: log the `X-Forwarded-For` chain from a real request, including one that sends a fake header, and set the count from it (see `server/CLAUDE.md`, Express).
- A content security policy that allows only what the site needs.
- `README.md`: what it is, the live link, screenshots, the stack and why, how the rebuild matches the demo and how that is tested, the speed work from F08, how to run it, what I would do next, which parts were built with AI tools, and known limits of the demo.

## Decisions

Made 2026-12-05, after checking the official pricing pages that day.

- Everything runs free: no paid plan anywhere.
- Client: a Vercel Hobby project for `client/`.
- Server: a second Vercel Hobby project for `server/`, run as one Vercel Function. `npm run build:vercel` bundles it in Vercel's Build Output API format, because Vercel's automatic Express setup does not say which file it picks or bundle `shared/`. Koyeb, Railway, Render and Fly.io were rejected: the free plans sleep (Render takes about a minute to wake), and Fly.io costs about $2 a month.
- Database: MongoDB Atlas M0. Vercel functions have no fixed IPs, so Atlas allows connections from anywhere and the database password is the guard.
- Rate limits: the counts move from memory to a MongoDB collection with a TTL index. Several function copies can run at once and each one forgets its counts when it stops, so memory no longer works. Record the collection in `docs/PRD.md`.

## Done when

- [x] The live site works on a phone, through the whole path from a carpet page to a sent visit request.
- [x] Two devices are rate-limited separately on the live site.
- [x] No console errors or blocked resources on any page.
- [x] No secret appears anywhere in the git history.
- [x] Every number in the README comes from a saved measurement.
- [x] A fresh clone runs by following only the README.

## Results

Checked 2026-12-05 on https://gereh-pi.vercel.app, with the server at https://gereh-ihrn.vercel.app.

- Phone, two devices and a shared link: checked by hand on the live site. A sixth visit request from one device was refused while another device on mobile data could still send. The shared link showed its title, text and image.
- Console: every page, and the 404, at 375 and 1280px in Chromium: no errors or warnings, no failed or blocked requests.
- Secrets: every commit on every branch searched for env files, Atlas addresses with passwords, and API key, token and private key patterns. Only the two `.env.example` files were ever committed, with their keys empty. This was a pattern search, not a dedicated scanner.
- README numbers: parity count from `docs/parity.md`, speed from F08's results, Lighthouse from F14. One claim, that every page's title, description and share image are tested, was wider than the tests and was corrected.
- Fresh clone: cloned from GitHub into an empty folder, then `npm install`, the env copy and `npm run dev` as the README says. Every page answered 200, `/api/health` reached MongoDB, and `npm test` passed (78 tests).
