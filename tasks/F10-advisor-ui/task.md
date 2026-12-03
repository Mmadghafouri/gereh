# F10 Advisor on the home page

**Depends on:** F07, F08

## Goal

A visitor describes a room on the home page and watches the scene change to the suggestion.

## Build

- A short form in the hero, near the swatches. Settle the placement with me first, using screenshots at both widths.
- shadcn textarea limited to 500 characters with a counter, a button, and a status line read out by screen readers.
- States: idle, waiting (button disabled, saying so), answer, declined, unavailable, limit reached. The visitor's text stays after each.
- The answer sets `CarpetChoice`, so the scene unrolls the carpet. It shows the carpet name, dye name and reason, a link to `/carpets/{id}?dye={dye}`, and a Plan a visit link to `/visit?carpet=…&dye=…&suggestion=…`.
- Requests go through `lib/api.ts`. A slow answer can be cancelled by sending again.

## Done when

- [ ] A real request changes carpet, dye and swatches, unrolls the carpet, and shows the reason.
- [ ] Each failure state was triggered and shows its message, and the rest of the page still works.
- [ ] A reason containing HTML shows as plain text.
- [ ] Usable by keyboard alone, and at 375px and 1280px with no sideways scrolling.
- [ ] A Playwright test covers success and one failure, with `/api/suggestions` answered by `page.route`, so it needs no server and no key.
