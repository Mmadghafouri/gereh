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
- Server: a second Vercel Hobby project for `server/`. Vercel runs an Express app that is the default export of its entry file as a Vercel Function, with no config. Koyeb, Railway, Render and Fly.io were rejected: the free plans sleep (Render takes about a minute to wake), and Fly.io costs about $2 a month.
- Database: MongoDB Atlas M0. Vercel functions have no fixed IPs, so Atlas allows connections from anywhere and the database password is the guard.
- Rate limits: the counts move from memory to a MongoDB collection with a TTL index. Several function copies can run at once and each one forgets its counts when it stops, so memory no longer works. Record the collection in `docs/PRD.md`.

## Done when

- [ ] The live site works on a phone, through the whole path from a carpet page to a sent visit request.
- [ ] Two devices are rate-limited separately on the live site.
- [ ] No console errors or blocked resources on any page.
- [ ] No secret appears anywhere in the git history.
- [ ] Every number in the README comes from a saved measurement.
- [ ] A fresh clone runs by following only the README.
