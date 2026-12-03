# F12 Feedback and stats

**Depends on:** F10, F11

## Goal

Know whether suggestions help, and whether they lead to visit requests.

## Build

- `POST /api/suggestions/:id/feedback` and thumbs up and down under each answer. A second click changes the vote.
- `POST /api/suggestions/:id/opened`, called when the visit page opens from a suggestion.
- `GET /api/stats` behind `ADMIN_TOKEN`, compared in constant time.

## Done when

- [ ] Voting up, then down, leaves one `down` in the database.
- [ ] On an empty `gereh_test`, the full path (suggestion, up, open the form, send) gives 1 for each of `suggestions`, `up`, `visitFormsOpened`, `visitRequests` and `visitRequestsFromSuggestions`.
- [ ] `/api/stats` without the token, or with a wrong one, returns 401.
- [ ] A bad or unknown id returns 404.
- [ ] A failed vote or `opened` call never blocks the visitor.
