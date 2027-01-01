# The study day — travel tests

`js/config.js` (THE STUDY DAY): the day rolls over at 4 AM on the device's
clock, in whatever time zone it is in now. When the clock reads an earlier
day than the one in progress (flying west, or a laptop opened on a plane
before its time zone switched), a day with anything done on it is kept until
the clock reaches it again (at most 2 days ahead), and a day with nothing done
is taken back: the day before returns as it was, with any 🧊 freeze the early
rollover spent.

These scripts need `playwright-core` (`npm install` once in `tools/audio/tests`).
Each one serves the repo itself, so there's no server to start.

    node t-travel.mjs            # all scenarios, or name some: mexico plane …
    APP=fr node t-travel.mjs     # the same in the French app
    SEED=3 RUNS=8 node t-travel.mjs fuzz

- `home` — in 9 time zones (half-hour and 45-minute offsets, the date line,
  both daylight-saving nights), every hour: the day, its start, tomorrow's
  start and the usage log's day are exactly the clock's, and nothing is held or
  taken back
- `mexico` — Tuesday studied in Zurich; the laptop opened on the plane at 5 AM
  Zurich time (Wednesday starts, Tuesday takes the freeze); landing at 11 PM in
  Mexico City, Tuesday comes back with its quests, progress, plan and freeze;
  the change is saved at once and survives a reload; Wednesday starts at 4 AM
  Mexico time
- `untouched` — the same with nothing done on Tuesday before the flight
- `plane` — studied on the plane: Wednesday is kept after landing and runs until
  4 AM Thursday Mexico time; a word answered then is due on a later day
- `reviews` — review dates (`js/srs.js`, REVIEW DATES AFTER A TIME-ZONE
  CHANGE): reviews set for 4 AM Zurich are, after landing in Mexico, for 4 AM
  Mexico time on the same day — Wednesday's words aren't due on Tuesday
  evening, and on Wednesday morning they are today's, not a backlog (the plan
  spread such a "backlog" over a week: a smaller target while the sessions kept
  serving the words); a relearning step keeps its moment; back home they are
  on 4 AM Zurich again, same days
- `frankfurt` — Mexico City → Frankfurt (13 Dec 2026): studied on the plane
  past 4 AM Frankfurt time (still the day before on the Mexico clock), the
  app opened afresh in Frankfurt that afternoon. The new day starts after the
  plane session, not at 4 AM Frankfurt: the plane's reviews are the day
  before's, never "already reviewed today" in the new day's plan (it added
  them: 380 right answers for ~225). And the repair of a copy that rolled
  over before the fix: its day start moves past the plane session, its plan
  and the plan quest drop the plane's reviews
- `wrongonly` — a single wrong answer, or a word answered anywhere, is enough
  to keep the day
- `tokyo` — flying east: the next day starts, nothing is skipped or repeated,
  and Monday's answers stay Monday's
- `dateline` — UTC+14 → UTC−12 (the clock goes back 26 h, two days): kept
- `wrongclock` — a clock set years ahead and put right
- `fuzz` — random hours, time-zone hops round the world, study, reloads: the
  day is never behind the clock or more than 2 days ahead, a studied day never
  goes back, the quests are on the day, freezes stay within 0–2, and no counted
  day is in the future

At home nothing changes — the state after 12 simulated days (fixed clock,
seeded randomness) is byte-for-byte the same as before this change:

    OUT=/tmp/new.json node t-home-ab.mjs     # TZ_ID=America/Mexico_City …
    # then the same on the previous version → OUT=/tmp/old.json, and cmp

Two more browser tests (served by `run-suite.mjs`, below):

    node run-suite.mjs t-report.mjs   # the usage report's game times and quest counts
    node run-suite.mjs t-freeze-sync.mjs  # a 🧊 freeze a stale device spent on a day another device studied comes back, once; chests on two devices both count
    node t-freeze-fuzz.mjs            # 🧊 two devices at random (opens, study, offline days; EARN=1 chests too, LONG=1 ~5 months) vs one device that saw everything
    node run-suite.mjs t-leave.mjs    # leaving a Today session: asked, Keep going by default
    node run-suite.mjs t-unfinished.mjs  # a session left at any card: its new words still get both typed checks that day (--part quick | regular | long | mess | rest | dues | reload)
    node run-suite.mjs t-quick.mjs    # a Quick session leaves the text to write out until the rest of the day fits beside it; build-it
                                      # exercises show their words once, as tiles (every item); APP=fr for the French app
    node run-suite.mjs t-bonus.mjs    # bonus rounds by the session's real questions (40+ → 2, 12–39 → 1, fewer → 0)
    node run-suite.mjs t-mixup.mjs    # mix-up pairs: noted, side by side, partner in the repair round and later sessions, sorted
    node run-suite.mjs t-also.mjs     # a card's other right answers (`also`), and the learning log's counts
    node run-suite.mjs t-stray-tap.mjs  # a double tap on Next never answers the next card, in Today and the other screens with a Next (APP=fr too)
    node run-suite.mjs t-reverse.mjs  # both directions from 🌿 on (APP=fr too): about half each, never the same way three times,
                                      # no card more a session; a miss is repaired the way it was missed; what's accepted;
                                      # the logs, the reports, the Hub
    node run-suite.mjs t-sounds.mjs   # every game's answers have a sound a phone plays; the sound wakes after an iOS interruption
    node run-suite.mjs t-scroll.mjs   # the page springs at its ends (overscroll contain), sheets inside themselves
    node run-suite.mjs t-nav.mjs      # the tabs, the phone's back, the resets' question (js/nav.js); APP=fr for the French app
    node run-suite.mjs t-grandma.mjs  # 👵 Grandma mode, every tab of it (js/grandma.js); APP=fr for the French app
    node run-suite.mjs t-dayend.mjs   # a slip missed again in its repair round waits for the next day (no count, session,
                                      # practice or partner today; first after the repairs tomorrow); the card's 📚 is today's
                                      # share; a session over its length loses padding, then plain reviews — nothing else
    node run-suite.mjs ../quests/t-lucky.mjs        # 🍀 lucky drops by the work: a roll per 40 right answers, 2 a day at most
    node run-suite.mjs "../course/sim-app.mjs --days 12 --mix 0.4"   # the day's end: no session over its length,
                                      # Regular = Long when the day fits, 🩹 0 · 📚 0 once nothing is left, slips missed
                                      # again in a repair round asked the next day

- `t-report` — game times: a game left open before the 10-minute cap counts
  10 min; days before times were logged don't thin the averages (no "active"
  time above the whole game's); new games count themselves. Quests: a day's
  quests drawn again count once; a reroll's, the weekend's and a swapped-in
  quest count as offered; on older days no quest is done more often than
  offered
- `t-leave` — a ☰ screen, the games menu or a quest's ▶ Go mid-session asks
  before leaving (they ended the session without a word); Enter = Keep going;
  an Esc that closes the accent picker isn't a Leave; the usage log and
  report say how each session was left
- `t-unfinished` — a new word is typed twice the day it is met, whatever card
  the session is left at (each one tried, in the three lengths), however it
  ends (✕ or the app closed), with mistakes, almosts and hints, several
  sessions left in a day, a "+5" and an Explorer session; past midnight its
  reviews are typed, not picked; a session played to its end is unchanged;
  ✅ Due today counts, lists and asks the same checks as Start; the page really
  loaded again keeps what is left

`t-trips.mjs` — two devices (phone and laptop) on one fake cloud, Mexico
City ↔ Frankfurt: `east` (plane session offline, the app reopened after
landing), `wifi` (plane wifi: synced in the air), `offline` (offline for
days after landing), `west` (back to Mexico: the day is held), `home2`
(laptop at 6 AM, phone at 9 AM: the laptop's reviews are today's on the
phone, the day began at 4 AM), `flip` (the phone's clock switches zone
mid-flight). Each checks the day, its start, that no answer counts on
another day, that the plan took nothing as "already done today" that
wasn't, and that the plan quest is the plan's count. `home2` found two
bugs: the phone's page, left open, saved on closing without looking at
the cloud ("blind", `js/sync.js`) over the laptop's newer save, and the
next load took the cloud for its own (no merge: the laptop's reviews
gone from the phone, and pushed over in the cloud); and once merged,
Sunday's start went after the laptop's 6 AM reviews (the rollover read
the synced words, not this device's own answers).

The older browser suites expect the repo served on :8765; `run-suite.mjs` serves
it and runs them in turn:

    node run-suite.mjs ../sync/sim-two-devices.mjs ../quests/t-quests.mjs ../verb-track/t-drill.mjs …
