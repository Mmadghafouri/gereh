# F10 Advisor eval

**Depends on:** F09

## Goal

A repeatable score for the advisor, so every prompt change is measured.

## Read first

Load the `claude-api` skill and read its eval guidance.

## Build

- `server/eval/cases.json`: 30 cases. 18 clear, 6 with conflicting wishes, 6 that should be declined (off topic, or trying to change the instructions). Each carpet and each dye is an expected answer at least twice. A case lists every acceptable `carpetId` and `dyeId`, since more than one can be right.
- `server/eval/run.ts`, run with `npm run eval -w @gereh/server`. For each case it calls the real `advise` and checks with code: the right kind of outcome, an accepted carpet, an accepted dye, and a reason of one to three sentences with no price.
- Output: pass rate per check and overall, every failure with its text, median and 95th percentile latency, total tokens and cost. Save each run in `server/eval/results/` with date, model and prompt version.
- The runner takes the model id as an option, so the same cases run against several models.
- Compare models: run the final prompt on Opus 5.5, Sonnet 5.5 and Haiku 5.5. Choose the cheapest that meets the 90% pass rate and the 8-second 95th percentile, and set it as `ANTHROPIC_MODEL` in `server/.env.example`. Look up current prices with the `claude-api` skill.

Agree the cases with me before the first run. A run makes 30 paid calls: ask before each one.

## Done when

- [ ] `npm run eval -w @gereh/server` finishes and saves a result file.
- [ ] A baseline is committed.
- [ ] The pass rate is at least 90%, or each failure is listed with its cause.
- [ ] At least one prompt change was tried, with both scores recorded, whether or not it helped.
- [ ] The three models have saved results with pass rate, latency and cost, and the chosen one is the default in `server/.env.example`.
