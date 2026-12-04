# F15 Deploy and README

**Depends on:** F14

## Goal

A live link and a README a recruiter can read in two minutes.

## Build

- Choose with me: Vercel for the client, a host for the Express server, and MongoDB Atlas. Check current free plans rather than assuming them. I create the accounts and enter the keys myself.
- Set `API_URL`, `TRUST_PROXY` and the other env variables for production. `API_URL` is read when Next.js builds, so set it in Vercel before the first build. Confirm the server sees each visitor's real IP through Vercel and its host. The Next.js rewrite adds no `X-Forwarded-For` of its own (F01), so the local `TRUST_PROXY=0` is wrong in production: log the `X-Forwarded-For` chain from a real request, including one that sends a fake header, and set the count from it (see `server/CLAUDE.md`, Express).
- A content security policy that allows only what the site needs.
- `README.md`: what it is, the live link, screenshots, the stack and why, how the advisor works, the eval score and what changed it, the model comparison from F10, the product numbers, how to run it, what I would do next, which parts were built with AI tools, and known limits of the demo (feedback and `opened` need no login, so anyone holding a suggestion id can change those counts).

Before going live, I set a spending limit on the AI account.

## Done when

- [ ] The live site works on a phone, through the whole path from suggestion to visit request.
- [ ] Two devices are rate-limited separately on the live site.
- [ ] No console errors or blocked resources on any page.
- [ ] No secret appears anywhere in the git history.
- [ ] Every number in the README comes from a saved eval result or `/api/stats`.
- [ ] A fresh clone runs by following only the README.
