# The Personal Hub link — summary, texts, corrections

My Personal Hub (a separate private app) has a **German** tab: every text I write here lands there after the session,
my tutor (an agent) corrects it like a teacher, and I read the corrections, ask follow-ups and send rewrites there.
It also shows this app's own numbers (words and rules to review, verbs, streak, exam).

The Hub never talks to Firebase. Three pieces make the link:

| Where | What |
|---|---|
| `js/hub-summary.js` (this app, German only) | After a save lands or a load completes (at most once a minute, only when it changed) the app writes `users/<uid>/apps/gv5_de_hub` = `{ v: 1, j: "<JSON>", at }`: its summary made with its own logic (`hubSummary()`), plus what each text was about. It also reads `gv5_de_hubmarks` (at most every 2 minutes) and ticks the texts the tutor corrected (`cxJournalMark`'s field `c`), once per text (`hm`), so a tick taken back by hand stays off. The same doc's `x` = `{ id: day }` lists texts I deleted in the Hub ("just to pass the exercise"): the entry becomes a tombstone (`x` set, words wiped) that `cxJournalList` no longer lists and nothing counts; the sync merge keeps `x` and wipes the words whichever device still had them (`syncWritingUnion`), so an older copy can't bring it back. Both docs are outside the sync protocol: no stamps, never merged, never in the diff cache. |
| `tools/hub/bridge.py` (run by the box agent, e.g. every 10 min) | Reads `gv5_de_hub` and `gv5_de_writing_<year>`, pushes the summary and new / changed texts to the Hub (`/api/german`), else a heartbeat; writes a tick into `gv5_de_hubmarks` (`c`) for every text the Hub shows as corrected, and a delete (`x`) for every text deleted in the Hub once its 10-minute Undo is over (`GET /api/german/texts/deleted`). It never edits the writing docs: a copy of the app would write its own list back over them and the tick would be lost. |
| The Hub (`personal-hub` repo) | `/api/german` (agent pushes, the tutor's queue, the thread), the German tab, and the tutor's guide `docs/agents/german-tutor.md`. |

## Running the bridge on the box

```bash
pip install firebase-admin
export HUB_API_URL="https://personal-hub.<you>.workers.dev" HUB_AGENT_TOKEN="<AGENT_API_TOKEN>" HUB_AGENT_NAME=tutor
export GERMAN_UID="<my Firebase uid>" GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
python3 tools/hub/bridge.py --dry-run   # what it would push / tick
python3 tools/hub/bridge.py             # one run; prints one JSON line
# cron: */10 * * * *  cd ~/vocab && python3 tools/hub/bridge.py >> ~/logs/german-bridge.log 2>&1
```
**Twice a day** (I don't study around the clock): `tools/hub/german-hub-bridge.timer` + `.service` (systemd user units —
the steps are in the service file). 07:30 and 19:30 bring the day's texts and stats to the Hub, just before the tutor's
run (07:35 / 19:35); 08:00 and 20:00 write back the ticks for what it corrected. `Persistent=true`: a run missed while
the box slept happens when it wakes. `systemctl --user start german-hub-bridge` runs it now. The Hub calls the data
"late" only after 14 hours. Always on instead (`--watch`, a save reaches the Hub in ~20 s):
`tools/hub/german-hub-bridge-watch.service`.

**What it costs** (Firebase free tier: 50k reads / 20k writes a day): a run reads 2 docs (the hub doc and the marks);
the writing docs only when the app saved since the last run (its hub doc's `at` moved), and at least every 6 hours.
In watch mode a change costs 1 read per changed doc. A busy day is well under 1'000 reads. The app writes its hub doc
at most once a minute while I study (≈ 60 writes for an hour), the agent's marks doc once per corrected text.

**Accents and ß never count**: I type without them on purpose. The summary leaves out every miss that is only about
ä / ö / ü / ß or accents (the learning log's "umlaut" type, and older records whose answer is the right form without
them): no attention, no mistake type, no wrong answer shown, no mix-up between two words that only differ by them. The
Hub refuses a correction mark of that kind too. The app's own grading is unchanged.

**Mix-ups**: pairs of words I take for each other — Today's open pairs (`ws.mix`), typed answers that were the other
word (the learning log's confused / recognition / listening misses), wrong picks in games (`S.games.confuse`); up to 12,
most mixed up first, each with what I typed last and the pair's progress in Today.

State (what was pushed) is kept in `~/.cache/german-hub-bridge.json` (`HUB_BRIDGE_STATE`); `--full` pushes everything
again (the Hub stays change-only, so that costs nothing). `--from-dir DIR` reads the docs from `DIR/<doc id>.json`
instead of Firestore — for tests, or if the agent fetches the docs another way.

## The summary (v1)
`day`, `sv` (the save it describes), `streak`, `words` (met, total, known, due, fix, overdue, tiers, next 7 days, by
level), `dueWords` (≤ 40, to fix first, then the longest waiting), `mixups` (≤ 12 pairs), `hardWords` (≤ 25 words that need most attention: the learning log's score, recent misses weigh more, a Strong word with no miss for 3 weeks drops out; each with its kinds of mistakes, last wrong answers, flags, due, plural), `mistakes` (types: 14 days · all),
`learning` (≤ 80: 40 verbs, 40 other words — the Hub's Review › New verbs / New words: words never Known that I keep
missing, more than one miss per `HUB_OK_PER_MISS` (7) right answers, a mix-up counting like any miss; a word leaves once
it's Known or recalled unaided — typed or said from its English, no hint, no choices, not the German→English card — on
`WORD_RECALL_DAYS` (3) separate days since its last miss: `srs.js` `noteRecallDay` keeps those days in `ws.td`, the
last 6, merged across devices; each word carries `td`, its days so far), `slipping` (≤ 30: Known once, missed in the
last 14 days, until the same 3 days), `review` (`days`, `okPerMiss`, `slipDays`, `troubleDays`: the lists' rules),
`verbs` (accuracy by tense, weakest forms, last misses, verb track, `trouble`), `rules` (learned / started / total, ≤ 25 to fix or
due with their text and last misses, lessons done), `exam` (the 🎓 Exam screen's verdict; `mocks`: the last ones, `mark` /20, `questions`, `listening`, hearings and help), `texts` (📖 read and listened to in Today: this week's, scores), `writing` (total, open, this
week, and `prompts`: title, task, level, kind, theme for every text, so old texts get their titles too), `days`
(the last 14: active minutes, answers, right). The Hub validates it (`GermanSummary` in its `shared/germanSummary.ts`); add
fields as optional, and bump `v` only for a breaking change.

**Reversed cards** (Today: the German word → its meaning, `path:reverse`): in the word lists a miss of one carries `right`, the
meaning that was right; without `right`, what was right is the word itself. In `mistakes` those examples already have the
meaning as `w` and the German word as `en`. (In the Hub: `GermanLastMiss` in `shared/germanSummary.ts`; a Hub without it just ignores `right`.)

## Tests
```bash
python3 -m http.server 8765 &          # the repo root
node tools/sync/test-hub.mjs           # the app writes the summary, quietly, survives a broken summary, applies ticks once (+ on a 2nd device), French app untouched
python3 tools/hub/test_bridge.py       # the bridge against a fake Hub: pushes, change-only, heartbeat, ticks, dry run
DUMP=/tmp/appdocs node tools/sync/test-hub.mjs summary   # the app's real docs → /tmp/appdocs, for bridge.py --from-dir against a local Hub
```
