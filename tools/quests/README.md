# Quests — tests

`t-quests.mjs` drives the real app in Chromium (same setup as `tools/verb-track`: serve the
repo root with `python3 -m http.server 8765`, `npm install` once in `tools/audio/tests`).

    node t-quests.mjs                 # SEEDS=n (default 3), EXTRA_ROUNDS=n (default 2), APP=fr
    NOPRACTICE=1 node t-quests.mjs    # control run: no verb practice — the late-deficit days must fail

The rule: a quest is finished by your effort — the daily plus a little extra — never for you.

- **rules**: nothing is auto-completed (Today empty, quest short → it stays open); a hinted right form
  counts for the verb-forms quest but not for first-try / ledger / repair; targets are sized by recent
  accuracy and never exceed what Today holds; a short verb quest is topped up by verb forms in the spare
  room of a session / extra practice (ledger forms first, then known items as practice — no step up or
  down; never one verb twice in a row; the session keeps its length); ▶ on a quest with Today empty opens
  extra practice, not "All caught up"; the end-of-session list of open focus / verb quests with Go.
- **days**: whole Today days played with random wrong answers and hints (5–40% wrong), six quest sets
  per seed, including targets pushed above what the day gives and a "late deficit" (10 forms short
  after the daily): once Today is empty, every verb quest is done within two quick extra rounds.
- **summary**: the real session summary lists open focus / verb quests, Go starts that session, a focus
  session fills the quest.

## Bonus stars and the lucky reroll

    node t-bonus-reroll.mjs   # a Today bonus round earns stars at your rank (★ target · ★★ one miss · ★★★ none, which
                              # ranks up), never a personal best, never for a minion; the quests see them · the 🎲
                              # reroll: any quest of the slot, some arrive done and pay at once, never one that
                              # can't be done, a token only for a drawn quest

## Extra practice, and quests that could never be finished

    node t-stuck.mjs   # APP=fr (or: node ../day/run-suite.mjs ../quests/t-stuck.mjs)

- **nothing owed**: every plain start is a whole session and the words take turns (28 Dec 2026: one card, the same
  word every time — the lowest of a deck quest's deck, which could not move up that day);
- **"up a stage" quests**: their target is never more than what can move today (`canStepUp`, srs.js), only such words
  are brought for them, and one that can't be finished any more is swapped for free — never during a session;
- **Blitz**: its points add up over the day, bonus rounds too, and the target and the stars fit the rank;
- **the log**: an event's own time is never replaced by its data.

## Every quest, played

    node t-natural.mjs [--when morning|evening] [--only b_up,c_best] [--part 1/6] [--save state.json] [--v]   # APP=fr

Each quest is drawn as the app draws it, its Start is tapped again and again and whatever opens is played at a
person's pace with one answer in ten wrong (`natural-player.js`) until it pays. A quest that is offered must be
finishable the same day — in the morning, and in the evening with the day's work done. `--save`: a real saved
state (private: never in git).

    node t-rules.mjs   # APP=fr (or: node ../day/run-suite.mjs ../quests/t-rules.mjs)

The rules behind the quests that failed it (29 Dec 2026): collections count a day's step; bests that can be beaten;
the world boss's health; runs counted twice; hits on a deck boss add up; a quest whose hour has passed is swapped.

## Day complete and the shield

    node t-daycomplete-shield.mjs   # APP=fr (or: node ../day/run-suite.mjs ../quests/t-daycomplete-shield.mjs)

- **🏁 Day complete**: "All 4 quests done — continue" only while today's four quests are all done. The
  moment lives in memory, stamped with its day — never saved or synced — so a day finished but not
  "continued" can't bring it back on the next day's first session summary; a saved flag from older
  versions is dropped at load.
- **🛡️ Shield it**: only offered when the miss drops the word a stage — not on a Known word's first slip
  (🩹 repair, the badge is kept), a word already dropped a step today, a stage-1 word, with no shield
  left, or in Grandma mode.

🎨 The cosmetics and the Collection (`js/cosmetics.js`, `cosmetics.css`):

    node t-cosmetics.mjs   # APP=fr (or: node ../day/run-suite.mjs ../quests/t-cosmetics.mjs)

- **unique**: themes measured against each other (CIE Lab), every pattern its own drawing, names and icons once;
- **readable**: every theme's accent as text and the text on its buttons, 4.5:1 or more;
- **won**: a chest shows the thing itself and "Use it now" wears it, all on a 360 × 740 phone; NEW until looked at;
- **worn**: a theme colours button, glow, Today card and sky, and Amber leaves nothing behind; a boss skin leads its fight.
