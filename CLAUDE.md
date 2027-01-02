# Claude Instructions

## Git
- Before attempting any push, check if it will work. If there is any doubt or a previous attempt failed, stop and ask the user instead of retrying repeatedly.
- Never burn tokens on repeated failed push attempts.
- Do not assume a branch name or push target — ask the user if unclear.
- Always push ALL changed files together, not just some of them.
- Confirm what was actually pushed vs what was only changed locally — do not conflate the two.

## Money
- NEVER spend money on voice recording. Google's free tier is 1,000,000 characters a month; past it, it charges automatically.
- Record only with `tools/audio/` scripts: they stop at 900,000 a month and can't pass 950,000. Never raise that ceiling or edit `tools/audio/state/usage.json` by hand.
- If a recording doesn't fit in the month, stop and leave it for the next month.

## Tests (`tools/TESTS.md`)
- While coding: `node tools/check-all.mjs --changed`. Before a commit: `--commit`. Everything: GitHub runs it on every push to a branch — look at the result there instead of running it all here.
- Never weaken, skip or loosen a test to make it pass or run faster: find the cause. UNRELIABLE (failed, then passed) is a failure too.
- Every new test goes on the list in `tools/checks.mjs`, runs on the fixed day and dice, and is shown to fail on a planted bug before it is trusted.
