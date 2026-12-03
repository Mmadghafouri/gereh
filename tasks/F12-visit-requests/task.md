# F12 Visit requests

**Depends on:** F05, F09

## Goal

The visit form saves a request instead of building a message to copy.

## Build

- `POST /api/visit-requests` with its shared schema, and the `visitRequests` collection with its 30-day TTL index.
- On `/visit`: add an email field and a dye field. The button becomes "Send request". Carpet, dye and suggestion id come from the URL when valid. Field errors show beside each field from the shared schema, with focus moved to the first one.
- Say that this is a demo and that requests are deleted after 30 days.
- If sending fails, show the composed message and the copy button from the demo, as the fallback.

This deliberately changes the demo's visit page. Update `docs/parity.md` to match.

## Done when

- [ ] Sending saves a document, and the page confirms it.
- [ ] A missing name or a bad email shows its message beside the field.
- [ ] Opening from a suggestion fills carpet and dye, and the saved request has the `suggestionId`.
- [ ] Unknown ids in the URL are ignored.
- [ ] With the server stopped, the visitor gets the message to copy.
- [ ] The TTL index exists with 30 days.
- [ ] `npm test` covers valid, invalid, too long and rate-limited requests.
