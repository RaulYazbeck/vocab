# The two apps, feature by feature

Closing audit of `PLAN-FR.md` (Session 12, 24 December 2026). One row a feature.
**Status:** `same` = the same code and the same screen · `French version` = the same place and
use, with French content or rules · `German only` = on purpose, with its reason. No row is open.
Tests are named as in `node tools/check-all.mjs --list`; `parity.screens`
(`tools/fr-parity/t-screens-parity.mjs`) opens every screen of both real apps, phone and
desktop, and compares their parts, so most rows have it besides the one named.

## Today

| Feature | German | French | Status | Test |
|---|---|---|---|---|
| New words and reviews, half and whole steps, typed answers | decks A1–B1 + Sammy | decks A1–B1, prompts in Spanish | French version | `vt.t-session-fr`, `vt.t-typing-fr`, `decks.parity`, `decks.append` |
| 🔁 Both directions from 🌿 to ⭐: the word → its meaning about half the time | meaning in English | meaning in Spanish, with or without its article | French version | `day.t-reverse-fr` |
| Accents and spelling | umlaut never asked for | accent asked only where it makes another word (*a / à*) | French version | `fr.keys`, `fr.t-unit` |
| Warm-up, lesson sheet, its quiz, drills, rule reviews | 73 lessons, 6 of them 💬 units | 81 lessons, 7 of them 💬 units | French version | `fr.t-course`, `fr.t-edge`, `fr.sim-app`, `fr.sim-app-long` |
| Verb sheet and verb-form reviews | 10 tenses | 12 tenses | French version | `vt.t-sheetday-fr`, `vt.t-drill-fr`, `vt.t-drillsweep-fr`, `vt.t-tense-fr` |
| ✍️ The day's text | 130 topics that don't repeat | the lesson's prompt first, then 60 topics by level that don't repeat (Session 12) | French version | `fr.t-unit` (the writing plan to the finish date) |
| Mock card, countdown line | fide | DELF B1 | French version | `fr.t-course`, `fr.t-unit` |
| Bonus rounds, re-roll, lucky drops | yes | yes | same | `day.t-bonus-fr`, `quests.t-bonus-reroll-fr`, `quests.t-lucky-fr` |
| Session lengths (Quick, Regular, Long) | yes | yes | same | `fr.t-edge`, `vt.t-session-fr`, `fr.sim` |
| Repair rounds, grammar repairs | article, plural | *le / la*, *de*, *les …*, agreement | French version | `vt.t-french-repair` |
| Path (learn whole decks) and its articles / plurals | yes | yes | French version | `vt.t-french`, `vt.t-french-parity` |
| Day's end, day complete, shield, freeze | yes | yes | same | `day.t-dayend-fr`, `quests.t-daycomplete-shield-fr` |
| The freeze given on 30 November 2026 | yes | — | German only: it mends one day of the German learner's history | `day.t-freeze-sync` |
| Leaving and coming back, scroll, sounds | yes | yes | same | `day.t-leave-fr`, `day.t-scroll-fr`, `day.t-sounds-fr` |
| Travel, the day rolling over | yes | yes | same | `day.t-travel-fr`, `fr.t-edge` |

## Screens

| Feature | German | French | Status | Test |
|---|---|---|---|---|
| ☰ menu, settings, plan settings and finish date, account | yes | yes, no Hub row | same | `parity.screens`, `vt.t-plan-fr` |
| 📖 Course: book, lesson, sheet, colours | English | Spanish (*Curso*) | French version | `fr.t-course`, `parity.screens` |
| 🧩 Practise, 📚 By theme | 20 themes | 20 themes, 430 / 430 exercises | French version | `fr.t-course`, `fr.validate` |
| ✍️ Writing: themes, long texts, corrections, copy for Claude | yes | *Escritura*, tasks in Spanish | French version | `fr.t-course`, `fr.t-unit` |
| 🎓 Exam: countdown, readiness, two mocks a month | fide; the mock's listening in the mark | DELF B1; the same, and the mock's text to read and to write with an examiner's checklist | French version | `fr.t-course`, `fr.t-unit`, `fr.t-mock`, `fr.t-mock-ui` |
| ☀️ Today's big exercise: writing, reading, listening | 95 texts | 110 texts, its own | French version | `fr.t-mock`, `fr.t-mock-ui`, `fr.t-read` |
| 🗺️ Journey | yes | yes | same | `parity.screens`, `vt.t-screens-fr` |
| 📐 Verbs: map, tenses, sheets, forms, meanings | yes | sheets in Spanish | French version | `vt.test-content-fr`, `vt.t-forms-fr`, `vt.t-adopt-fr`, `vt.t-alwayson-fr` |
| Stats, collections, achievements, levels, bosses | yes | “🔢 plurals & agreements” in place of “🔢 plurals” | same | `parity.screens`, `quests.t-quests-fr` |
| The Anki deck and its forecast | yes | — | German only: the deck is the German learner's own | `parity.screens` (named) |
| Backup: copy, restore | yes | yes | same | `fr.t-course` (the course in a backup) |
| Switching app (German ↔ French) | yes | yes | same | `vt.t-switch-fr` |
| A newer version arriving over real progress | yes | yes | same | `fr.t-upgrade` |

## Games — every rank 🥉→💎, every twist, bonus rounds, 🎯 Daily, 🕹️ Mix

Every game is played to its end at every rank and with every twist it offers in
`vt.t-gamematrix-…-fr`, and swept again in `vt.t-gamesweep-fr`.

| Game | German | French | Status | Also covered by |
|---|---|---|---|---|
| 🧩 Match Pairs · ⚡ Speed Blitz · 🌧️ Word Rain · 🎧 Listen & Pick · ✅ True or False · ⌨️ Type Rush · ⏱️ Timer · 🔤 Letter Scramble | yes | yes | same | `vt.t-gameverbs-fr` |
| 🕳️ Gap Fill · 🎨 Der Die Das / Le · La · 👾 Boss Battle | yes | yes | French version | `vt.t-french`, `vt.t-gameverbs-fr` |
| 🧱 Sentence Builder | word-order rules | French word-order rules, gender-twin decoys | French version | `vt.t-french-parity` |
| 🧭 Der · Den · Dem → 🧩 Artículos | cases | *du, de la, des, de* | French version | `vt.t-french-parity` |
| 🔢 Plural Hunt → 🔢 Concordancia | plurals | plurals and agreement | French version | `vt.t-french-parity` |
| 🎰 Conjugation Slots · 🧵 Verb Thread · ⏳ Timeline Drop, the verb lab | yes | yes | French version | `vt.t-slots-edge-fr`, `vt.t-slots-tense-fr`, `vt.t-tense-fr` |
| Quests, plan quests, streaks | yes | their French games | same | `quests.t-quests-fr` |

## Voice

| Feature | German | French | Status | Test |
|---|---|---|---|---|
| Words, examples, verb forms, idioms | recorded | recorded | same | `audio.tests` |
| The right sentence once a course question is answered; dialogues line by line; a model once saved | yes | yes | same | `audio.tests` (say) |
| Tap or select to hear | yes | French only: the Spanish is never said | French version | `vt.t-french-parity`, `audio.tests` |
| Never said: a wrong answer, a prompt that is wrong on purpose | yes | yes | same | `fr.validate` |
| 🎧 picks by ear in the course | — | yes (silent letters, nasals) | French version | `fr.t-course` |
| Voice log: flags, missing phrases | yes | yes | same | `sync.test-voice-log-fr` |
| Recordings of the bonus lessons and of the last corrections | yes | yes (24 Dec 2026) | same | `audio.tests` |

## Logs and sync

| Feature | German | French | Status | Test |
|---|---|---|---|---|
| Usage report, its archive | yes | yes | same | `day.t-report-fr`, `sync.test-usage-archive-fr` |
| Learning log: words, verbs, course, texts, mocks | yes | yes, says “French” everywhere (mended in Session 12) | same | `parity.screens`, `fr.t-unit` |
| Texts and course misses copied for Claude (JSON) | yes | yes | same | `parity.screens` |
| Personal Hub | yes | — | German only: decision D4, no Hub for French yet | `sync.test-hub-fr` (nothing is written) |
| Two devices: words, verb track, course, texts, mocks, quests, settings | yes | yes | same | `sync.sim-two-devices-fr`, `sync.test-merge`, `fr.t-unit` |

## Only in French, on purpose

Notes on spoken *ne*, polite words around a right line in the 💬 units, agreement with whoever
speaks (*contente*), the text of a mock. Each answers something German doesn't have.
