# The tests

One command runs them, several at a time, one line each. Needed once: `npm install` in
`tools/audio/tests`. Nothing else to start: each run serves the app to itself.

| When | Command | What runs |
|---|---|---|
| while coding | `node tools/check-all.mjs --changed` | what your changes touch |
| before a commit | `node tools/check-all.mjs --commit` | every quick check + the slow ones your changes touch |
| before a release | GitHub, by itself, on every push to a branch | everything (here: `node tools/check-all.mjs`) |

Also: `--failed` (only what failed last time), names or `day.*`, `--list`, `--only de|fr`, `--log DIR --compare OLD_DIR`.
All options: the first lines of `check-all.mjs`. The list of checks: `checks.mjs`.

**On GitHub** (`.github/workflows/tests.yml`): everything on every push to a branch other than main, on six
machines at once (a pull request shows the result); by hand, Actions →
Tests → Run workflow, with some checks only, another day or other dice; every night with other dice on a day known to be tricky
(a Sunday, a month's end, the clock change…); on Sundays really waiting and with the day tests in a browser.

## What makes them dependable
- **Same day, same dice.** Every check believes it is 13 Jan 2027, 10:00 and throws the same dice (`lib/time.mjs`): it says the
  same thing twice. `TEST_DATE=2027-03-28` (or `real`) and `TEST_SEED=7` (or `random`) change them; a red line names the command
  that plays it again.
- **Luck is a bug.** A failed check runs once more, alone. If it then passes it is called UNRELIABLE and the run stays red.
- **Nothing passes empty.** A check that checked nothing fails; one that checks clearly less than it used to gets a ⚠.
- **No internet.** The pages can reach this computer only.
- **No waiting.** Scripts that mostly wait for animations and countdowns use a pretend clock (`openApp({ clock: "virtual" })`);
  `REALTIME=1` really waits.

## Writing one
- Put it on the list in `checks.mjs` — an unlisted `t-*.mjs` / `test-*.mjs` fails the run.
- `openApp()` (`verb-track/browser.mjs`): the real app with the test learner in Chromium. The grammar course is off unless
  `{ course: true }` (the older scripts count Today's cards without it). A script that opens page after page closes them with
  `day/close-page.mjs`.
- What doesn't look at the screen needs no browser: `openNode()` (`lib/app.mjs`) runs the whole app in Node, ten times quicker.
  Two devices and a cloud: `lib/cloud.mjs`. A player for the games: `lib/game-player.js`.
- End with a line like `41 passed, 0 failed` and an exit code that says the same.
- After adding, splitting or speeding up checks: `--save-times` (the order and GitHub's six parts go by it); after new
  functions in the app: `--map` now and then (`--changed` goes by it; a function it doesn't know runs every check of its file).
