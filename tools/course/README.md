# The course — data, validator and tests

The grammar course (PLAN.md) lives in `js/course-de.js` (the model: registry,
checker, the day's parts, the planner), `js/course-ui.js` (the drill runner and
the 📖 Course / 🧩 Practise / 📚 By chapter / ✍️ Writing screens) and its data in `js/course/`:

    js/course/plan.js          the skeleton: stages, chapters, every section in order
    js/course/s0-negation.js   a content pack: the pilot section "nicht or kein?"
    js/course/s0-*.js          Stage 0 (Session 2): sounds, gender, articles, plurals,
                               pronouns, questions (verb second · W-questions), numbers,
                               the accusative (articles · pronouns and man), the A1 verb
                               lesson's book exercises (s0-verbs.js) and the checkpoint
    js/course/s1-*.js          Stage 1A (Session 3): fronting and time–manner–place (s1-order),
                               niemand / nichts / nie (s1-negation), set responses and greetings
                               (s1-responses), the dative ×4 — articles, pronouns and two objects,
                               dative verbs, the contrast with the accusative (s1-dative), wer / wen /
                               wem, welcher, was für (s1-questions), and the A2 verb lessons' book
                               exercises: the Perfekt (s1-perfekt) and separable vs inseparable (s1-prefixes)
                               Stage 1B (Session 4): the prepositions — accusative, dative, two-way, and
                               wo? or wohin? (s1-prep) · und, aber, oder, denn, sondern and weil, dass,
                               wenn (s1-conj) · the modals' position (s1-modal) · wissen or kennen
                               (s1-wissen) · reflexive pronouns (s1-reflexive) · the regular Präteritum's
                               book exercises (s1-praeteritum)
                               Stage 1C (Session 5): the future with werden's book exercises (s1-future) ·
                               possessives and von + dative (s1-poss) · comparative and superlative
                               (s1-comp) · adjective endings (s1-adj) · zu + infinitive, um / ohne /
                               anstatt … zu (s1-zu) · the Stage 1 checkpoint (s1-recap)
                               Session 6: verb + preposition (s1-verbprep)
    js/course/s2-*.js          Stage 2A (Session 6): bevor, nachdem, obwohl, damit … and als / wenn / wann
                               (s2-conj) · indirect questions, dass or ob (s2-indq) · wo- / da- compounds
                               (s2-woda) · relative clauses ×2 (s2-rel) · the genitive and its prepositions
                               (s2-gen — its ids are geni.*: gen.* is the gender lesson's) · adverbs (s2-adv)
                               Stage 2B (Session 7): the strong and mixed Präteritum and the Plusquamperfekt's
                               book exercises (s2-praeteritum) · Konjunktiv II's (s2-k2) · the passive's
                               (s2-passive) · if and wishes, als ob (s2-cond) · modals in the Perfekt (s2-modpf) ·
                               lassen (s2-lassen) · man and the impersonal passive (s2-man) · modal particles
                               (s2-part) · short answers and emphasis (s2-short) · participles as adjectives
                               (s2-ptadj) · n-nouns and adjectives as nouns (s2-ndecl) · the Stage 2 checkpoint (s2-recap)
    js/course/s3-*.js          Stage 3 (Session 8): the six conversation units, each placed right after the
                               grammar its dialogue needs — greetings and introductions (s3-greet) · asking
                               the way (s3-way) · at the bus stop (s3-bus) · shopping and prices (s3-shop) ·
                               school and study (s3-school) · travel (s3-travel)
    js/course/s4-*.js          After B1 · bonus (Session 9 — they open once everything else is done, spread to the
                               finish date): Konjunktiv I and reported speech ×2 (s4-k1) · Konjunktiv II past's book
                               exercises (s4-k2p) · Futur II (s4-fu2) · sein … zu and -bar (s4-pvx) · prefixes both ways
                               (s4-prefix) · extended participle modifiers (s4-ext)
    js/course/writing.js       the writing themes (cxJournalThemes) and prompts (cxJournal)
    js/course/en.js            the English of every answered sentence (CX_EN: the German as said → its English),
                               shown quietly under the German once a drill or sheet-quiz question is answered

Every lesson of plan.js is built since Session 9, and every one of the book's 445
exercises is covered (mirrored, generated or skipped with a reason):

    node coverage.mjs [--write] [--strict]   # the report, chapter by chapter (--write: COVERAGE.md)

## 🎓 The Exam and the mocks (Session 9; two a month since 29 Nov 2026)

☰ › 🎓 Exam (`renderExam`, course-ui.js): the fide countdown to the finish date, the mock due,
where I stand (`cxReadiness`: the lesson clock, the rules learned, the words' own status, the
conversation units, the last mock — one verdict and one hint), the mocks so far (a column a mock,
under its deadline) and what the test asks. The mock (`CX_MOCK`, course-de.js): 20 questions across
every lesson done — six of them production, one rule each, easiest first, typed (no tiles), no sheet
to peek at; every answer counts for its rule, for no quest (course-ui.js `mock: true`). Two a month,
named by their deadline (`cxMockName`): the **Mid-month** mock (key `YYYY-MM-a`) opens the 8th, due
the 15th; the **End-of-month** mock (`YYYY-MM-b`) opens 7 days before the month's last day, due on it.
It shows on the Today card until it's done; past its deadline it's late until the next one opens,
then missed. The very first opens the day three lessons are done, when that's in a mock's week with 3
days or more to go. The first attempt is kept in `S.course.mock` (synced: the earlier attempt wins);
later ones are practice. The monthly mocks of before (`YYYY-MM`) are filed under the half they were
taken in (`cxMockData`, at every read — a sync from a device not updated yet too).

**Its listening** (since 30 Dec 2026; `js/course-mock.js`, screens `cxl…`): after the 20 questions, `cxrMockListen` picks one
recording of 5 questions (two at B1: once every A2 lesson is done). `cxMockMark` makes the mark /20, help taken off (`CX_MOCK`: `x3`,
half for the text). A mock under way lives in `S.course.mock.run[m]` (questions, answers, `ls`: the recordings with their
hearings, help and notes), so it can be stopped at any point; the result keeps `ls` and the mark `s`. A result without `ls` is one of before:
its 20 questions alone, never recounted. Left without its listening until the next mock opens, that part counts 0.

**The player** (`js/course-play.js`, functions `rp…`; the sound itself `cxr…`): a recording is a clip a line, shown as one: ▶/⏸, a track with a part a
line in the colour of who speaks, 0:12 / 1:04. The length is the recording's own, read off its clips (`audioLens`, audio.js); with the phone's voice it
is estimated ("≈"). A pause keeps the exact place; any other sound, a call or leaving the app pauses it. Scrolled away while it plays, a small one
stays at the top. Three modes: `exam` (a mock: ▶ and ⏸ only, `cxlHears` counts the hearings), `work` (an exercise, its questions open: also slower, from
the start = one more listening, 5 s back `RP_BACKS` = 3 times a listening), `free` (handed in: a jump anywhere, ±5 s, and the sentence being said
written under it — `rpSubs`, timed by the silences of the recording, `rpSubTimes`).

**⚑** in the player: the sentence that sounds wrong (tools/audio/README.md, "A long text"). **Logged:** `cx_text` with the pauses, 5 s back and 🐢 of
the exercise, `cx_listen` for the mock (start, pause, on, cut, end, help) and `again` for a recording heard once handed in; the usage report's day line: `▶(paused ×2, 5 s back ×3, slower ×1, heard again after ×1)`.

    node tools/course/t-player.mjs [--lang fr] [--shots DIR]       # with the published recordings and real sound
    node tools/course/t-spam.mjs [--lang fr] [--mode free|work|mock] [--seed N] [--secs 50]   # every button of the player in any order, as fast as can be

**The day's big exercise** (`cxBigDue`): writing, text, writing, text, writing over a week; the text (`cxrTodayPick`) in turn to read and
to listen to, kept in `S.course.td[day] = "id|missed|heard"`. Its line on the Today card is its own, below the
lesson's if there is one (`cxTodayHtml`; `t-mock-ui.mjs` checks it).

In French (Session 11) the same screen is 🎓 Examen: the DELF B1 (`CXF_EXAM`), every string through
`cxT`. Its mock also has a **text** (`cxMockText…`, course-de.js; `renderMockText`, course-ui.js): one
writing prompt at my level, kept as a journal entry with `m` (the mock) and `k` (the checklist's ticks),
never part of the result.

German app only (`de/index.html` loads them; the French app never does).

## What a build session builds and uploads

Every section in `plan.js` names its build session (`ses`). From that:

    node session.mjs 3                # Session 3 — the chapters to upload, the lessons it builds

At the end of a session, raise `DONE` in `session.mjs` to that session: the
validator then requires every exercise of its chapters to be covered (mirrored,
generated, skipped with a reason) — and every exercise still planned to point at
a later session that uploads its chapter.

## Adding a section (every later build session)

1. Write a pack in `js/course/` that calls `cxPack({ id, sections: { "<section id>": { … } } })`
   for sections already in `plan.js`, and `cxCover({ "<Übung>": … })` for the book's
   exercises — copy the shape of `s0-negation.js`:
   - `sheets`: the existing sheet format (`grammar-sheets-de.js`) plus `rid` (one rule id
     per rule, `area.name`, no `_`) and `qn: 3` (the quiz draws 3 from 5+). Typed quiz
     questions carry `cx: true`.
   - `rules`: a short title per rule id.
   - `drills`: one set per mirrored exercise, `id: "d<ch>.<n>"`, `ex: "<ch>.<n>"`,
     8–10 items of our own, each with `r: [rule ids]`; the last set(s) `end: true` and a
     production kind (compose · translate · answer · write · open).
     Kinds: pick · type · transform (tiles, then typed) · compose · answer · translate ·
     write / open (model + checklist, self-graded) · respond · order (a = the lines in order).
     `hl` highlights the part to negate/change; `fixed: true` on a set when its order is
     the point (fronting drills) — otherwise the checker also accepts the verb-second
     reordering of a time phrase and a pronoun subject by rule. `low: true` on a set
     writes every first tile small (questions, commands: the capital would give the
     start away) — its items that start with a noun or a name say `cap: true`.
   - A transform item whose answer is its sentence plus one given word (the cue in brackets, or
     nicht · gar nicht · nie …) is shown as **place the word** (`cxPlace`): slots in the sentence,
     tap or drag — no rewriting. A form the learner must work out is never placed. `place: false`
     on a set or item opts out. Typed gap items accept the gap's words alone, with some of the
     sentence around them, or the whole sentence (`cxGapInner`) — no need to list those.
   - A compose item built from tiles shows no cue: its words are the tiles (30 Dec 2026). Above them
     stays only what no tile says (`cxCueKeep`): the cue's brackets (a tense, who *sie* is), a figure the
     tiles spell out (*Fr. 4.20*), and, where the set gives a pattern `keep: /^à /`, what the answer
     replaces (*à Paul* → lui); the sentence box ends with the sentence's own "?", "!" or ".". So a decoy
     (`d`) must never make another right sentence: *Niemand macht die Tür zu* can't lie beside «auf».
     Typed ("type it instead", later rounds), the cue is there as written.
   - `ne: true` on an item (French): the *ne* is what it asks, so *je sais pas* is a miss there; without
     the flag a dropped *ne* is right, with a note (`CXF.spokenNe`).
   - Verb forms: `vf: [[inf, tense, person]]` on an item makes the validator check that
     every accepted answer holds the engine's form (`pr` · `pt` · `im`), its words in
     order — `ruf … an` passes in *Ruf mich morgen an!*. The Perfekt (`pf`: *ist gegangen*) is
     checked the same way; a gap that holds only the participle uses `p2only` (it goes to the
     verb log as the Perfekt). When the auxiliary comes after the participle (*…, weil ich
     gegangen bin*) check the participle (`p2only`): the words must be in the engine's order.
     Pure tables are generated, never
     written: `gen: { kind: "conj", verbs, tense: "pr" | "pt" | "im" | "pf", persons? }` (a
     command asks du · ihr · Sie and wants the whole command: *kommen Sie*; the Perfekt wants
     the auxiliary and the participle: *hat gegessen*; the Plusquamperfekt `pq` the same with hatte /
     war; the Konjunktiv II `k2` the verb's own form where it has one — wäre, könnte, wüsste — else würde +
     the infinitive, the one-word form accepted: käme). A `vf` may name any of the engine's form kinds
     (`k2w` würde + infinitive · `k2o` wäre, könnte · `k2s` käme · `pvpr` / `pvpt` / `pvpf` / `pvmod` the passive):
     the verb log files them under their tense, and a passive form is checked but not logged.
     In the app the same `vf` feeds the learning log's verbs (`learnNoteVerb`): the form
     counts right when it's in what was written, and a miss logs the word written in its
     place. Umlauts are never typed (agreed): a missing one is never a mistake (one typed where
     the answer has none is: *müssten* for *mussten*, *schön* for *schon* — another form, as in the
     verb track, and the verb log counts it as a miss); when the
     plain spelling is another real form (*fahrt*: fährt or fahrt?) the drill asks the verb
     track's 1 / 2 choice (`cxUmlautChoice`) — picking the other form is the miss.
   - A verb lesson's book exercises (its sheets live in the verb track): a pack for the
     verb section with drills only, their rules the verb sheets' points (`gs:pr4.r2` —
     a miss names that sheet's rule; the verb track keeps its own reviews). They're
     practised from the lesson's page (🧩 Practise), 📚 By chapter, and mixed into the
     contrast days and 🔀 Mixed once the lesson is done. A section with more sets than
     a drill has room for gives the least-asked ones in turn, its production last.
   - Tables: keep a sheet's table narrow enough for a phone (360px: two or three short
     columns, phrases not sentences) — t-course checks every table from Session 4 on.
   - `also` (French): more right answers, only accepted: never shown, recorded or compared with
     (`a` holds the taught ones).
   - `diag`: detectors that name the rule a wrong answer broke (swap · ending · seq ·
     pos · missing · extra · grow — the right word is the typed one plus an ending,
     `add: "e?s"` for des Auto → des Autos · order — the right words in another order: the
     lesson's own message for it, listed last) — a verb lesson's pack has them too (its rules are `gs:` points).
     `missing` / `extra` fire only when that word is (nearly) all that differs — at most one
     other word off — so a sentence wrong all the way through keeps the item's own rule.
     `missing` with `count: true`: exactly that word was left out, nothing else differs — it
     fires even when another word of its kind is there (*der Schirm, ich gekauft habe* lacks
     its *den* though *der* is in the sentence); its message can use `{right}`. `extra` takes
     `count: true` the same way (*Wessen die Jacke ist das?*). A detector's `{right}` keeps a
     noun's capital (*Hauses*).
     `missing` with `whole: true`: only when the word is really absent — a misspelt one (*mic*
     for *mich*) is a slip, not a missing word (opt-in: zu + a separable verb leans on the
     looser default). With `count`, `comma: true` takes only the word right after a comma
     (the relative pronoun, not the noun's article). A `pos` message should hold for any verb
     that moved: say where it goes, not which clause it left.
     A `pos` message can't use `{right}` (only `{where}`). Add a typical mistake or two per
     lesson to the validator's "the checker on typical mistakes" list.
     `hard: true` on a detector: what it finds is the grammar, never "almost, check the
     spelling" — for a slip one letter off that is the rule itself (teuerer → teurer, am
     altsten → am ältesten). `rule: ""` lets the item's own rule take the miss (a detector
     that says *what* is wrong, the item *which* rule — the adjective endings). A detector's
     rule may be a verb sheet's point (`gs:fu1.r1`): the miss goes to it.
     A set's items can carry their own `diag` too (e.g. `items: […].map(it => ({ ...it, diag }))`).
   - `testout: { n, miss }` is offered for Stage 0 sections only; later lessons still need
     every rule reachable in a test-out plan (the validator checks it) — with 5–7 rules set
     `n` to the number of rules.
   - Several sheets: list them in order, each with its own `rid`. Each sheet's rules go
     into review when it's passed, that day's drill keeps to them, and the section is done
     after the last sheet and its drill (one sheet a day, on consecutive study days).
   - **`n` in plan.js is only an estimate.** It is the planner's guess of a lesson's
     sheets while the lesson isn't built, so the pace counts the course as if it were
     complete (PLAN.md §9, the lesson clock). It is **not** a target: write as many
     sheets as the topic needs — 1 or 6 — and don't bend a lesson to match the number.
     Once the pack is loaded the real count replaces it and the clock adjusts the next
     day. (The estimates are generous on purpose and average out.)
   - `after` in plan.js names the lessons this one builds on: it waits until they are
     done, so a lesson built ahead of an earlier one it needs never comes too early.
   - A stage's recap section: `checkpoint: { n: 20, pass: 0.8 }` (a sheet is optional). It
     opens once every other section of the stage is done, asks the stage's rules mixed,
     and comes back the next day when missed — after 3 tries the stage moves on anyway.
   - Scenario units (Stage 3 — each placed right after the lesson its dialogue needs, so its
     sentences use only the grammar taught by then; see PLAN.md §6): a sheet holding the dialogue
     in `lines: [[speaker, German line, English], …]` (in place of a table: 8+ lines, two speakers or
     more, a quiz question `at: "lines"`; each German line plays on a tap and the voice pack records
     it), key phrases as rules, drill sets of kinds `order` (the conversation), `respond` or `answer`,
     `type`, and a `write` set; a writing prompt that opens with it. A conversation's missing line —
     `«…» — ___ — «…» (cue)` — is answered by whole lines: the gap logic (the gap's words alone, or
     with the sentence around them) doesn't apply to it (`cxLineGap`), and once answered it says the
     line given. Every item must stand on its own: it comes back in reviews and mixed days weeks
     after its sheet, so a question about a dialogue is asked as a line said to you with a cue
     («Welche Größe haben Sie?» (L)), never «Welche Größe hat er?». The validator's Session 8 block
     checks all of it. (gern and gerne are one word for the checker: list either.)
   - Writing prompts tied to the section (optional): `cxJournal([{ id: "w.<name>", th, lv, de,
     t, help, sec: "<section id>" }])` — they open once the section is done. Free writing,
     never graded: saved to `S.writing` (kept forever, one cloud doc a year) and listed in the learning log for correction.
   - What is said: once a question is answered, the app says the item's whole right
     sentence (`cxSayText`: the gap filled in, cues in brackets and English labels left
     out; `cxSayAll` lists every one an item can say) and the voice pack records them
     (`tools/audio/runtime.mjs`). The validator checks each is clean German. After adding a
     lesson: `node tools/audio/runtime.mjs --lang de`, then record (tools/audio/README.md).
   - Ids are unique across packs — a sheet's id carries the learner's progress; the validator
     fails on one used twice (`CX.dups`). Check before naming: `grep -n '"cx.<name>' js/course/*.js`.
   - A typical-mistake case in the validator finds its item by its question or first answer
     (Session 6's list) — not by its index, so items can be added or moved.
2. Add its `<script>` tag to `de/index.html`, after `js/course/plan.js` and before
   `js/course-ui.js`.
3. Run the checks below.

## Checks

    node validate.mjs                 # the format, rules ↔ sheets, coverage (every exercise has a status and a session,
                                      # every line of the book's contents a lesson), the checker on every
                                      # answer, tiles, diagnosis, engine forms, one name per global
                                      # + every answered sentence has its English (js/course/en.js)
    node en.mjs [--tsv out.tsv]       # the sentences still missing their English (a new item needs one)
    node en.mjs --merge in.tsv        # add "German<TAB>English" lines to js/course/en.js (in course order)
    BOOK=<dir> node validate.mjs      # + none of our sentences of 5+ words is a sentence of the book (a short simple one is anyone's German) — the items,
                                      #   the sheets' examples and quizzes, and every whole sentence in
                                      #   their rules, tables and traps (<dir>: pdftotext -layout of the
                                      #   chapters — never in the repo)
    node t-unit.mjs                   # sync merge, planner, the day's parts, answers, word orders
    node t-writing.mjs                # the writing plan: 3 a week, never 2 days running, 130 topics never twice, the +5 ramp
    node t-course.mjs                 # the real app (serve the repo root on :8765 first, and
                                      # npm install once in tools/audio/tests): progress intact,
                                      # Today with the course (test-out → sheet → drill, the count),
                                      # a test-out passed, every format and screen on phone + desktop
                                      # (from Session 4 on, every sheet's table fits the phone whole),
                                      # the parts opening in place, By chapter and its Übungen, back
                                      # buttons, ✍️ Writing, 📚 My dues (list + a round of only
                                      # what's due), the Journey's grammar block and days,
                                      # the French app: its own course only, none of the German one
    node t-ux.mjs                     # exercise comfort: the whole sentence (or the prompt) typed where a gap was asked is
                                      # right — the course, the verb sheets' quizzes; a word to put in is placed (tap,
                                      # drag, ← →), which items are and which never; phone geometry
    node t-fixes.mjs                  # the fixes after the first week: the length is the length (Quick 15 keeps
                                      # a lesson that doesn't fit out), the Präsens lesson's last sheet in a Long
                                      # 60, ✍️ starters typed at the cursor, the Journey's days and "out of reach"
                                      # with the course, twist rounds ranking up (never with Golden words)
    node t-fixes2.mjs                 # the fixes of 21 Oct: "+5" only once today's are met, its round brings
                                      # exactly 5 in deck order, its undo (and the undo through a sync), the
                                      # count never going down, Shift+Enter 15 a day, no "rules to review"
                                      # line, drag & drop on the tiles (phone + desktop, no listeners left)
    node t-stage1.mjs [--days 70 --acc 0.9 --seed 5 --partial]
                                      # Stage 1 in the real app, day by day on a fake clock, the lessons as built
                                      # (nothing synthetic), from Stage 0 done: no test-out after Stage 0, a lesson's
                                      # sheets on study days in a row, each day's drill on the sheets read so far,
                                      # the lessons in course order, their rules in review and in the mixed days,
                                      # the count, the state round trip (--partial: a slow learner, invariants only)
    node t-edge.mjs                   # edge cases: the real keyboard, ✕ mid-drill, HTML typed in, a damaged
                                      # state, Grandma / Speak mode, another device, the day rolling over, a peek
    node sim.mjs [--acc 0.6 --testout 0 --skip 0.3 --break 60:21 --late 150 --deadline 2027-12-15 --due 40:120]
                                      # the whole journey to the finish date on the real scheduler (fake clock),
                                      # every section filled with synthetic packs; checked every day: no new
                                      # section before the pace allows, never two unless behind, one text at
                                      # most; at the end: done by the target, every rule Known (a learner
                                      # under 75 %: half, none waiting unasked two weeks), no long gaps
    node sim.mjs --matrix             # 18 scenarios × 3 seeds (struggling, strong, skipped days, breaks, a late
                                      # start, earlier / later dates, heavy word days, the lessons arriving with
                                      # their build sessions with 30 % more / fewer sheets than estimated),
                                      # each checked as above — the lesson clock: one lesson at a time, its sheets
                                      # on study days in a row, no new lesson before its break is over
    node sim.mjs --arrive --grow 1.3  # the lessons arrive session by session, each 30 % bigger than its estimate
    node sim-app.mjs [--days 45 --acc 0.85 --skip 0.25] [--mix 0.4]   # --mix: wrong word answers typed as another known
                                      # word — mix-up pairs checked every day (both words, 3 at most, sorted, partners
                                      # asked), the writing plan, verb cards in a sentence, bonus rounds, and the logs agree
                                      # the real app on a fake clock, the test profile, the course at full size:
                                      # every Today session played card by card — the count never grows, the
                                      # course is done each day, the plan is met when every answer is right,
                                      # the state and the cloud docs round-trip, the logs agree with what was done
                                      # (run --days 150 too: the plan's bugs showed only after ~4 months; a day
                                      # short of its plan names its course cards, cut or whole)

    REAL_STATE=state.json TZID=Europe/Berlin node sim-journey.mjs [--days 300 --seed 7 --skip 0.1 --breaks 60:5
                       --accScale 0.9 --typed 0.86 --verb 0.8 --len long --out run.json]
                                      # a real backup's journey to its finish date, in the real app: every Today
                                      # session played card by card (accuracy by kind of card) until Today has
                                      # nothing left to ask; every day the plan, the right answers, what was still
                                      # owed, how the plan quest ended, the answers by source, the date status and
                                      # the pace check; at the end when everything was met / Known, the verb ledger
                                      # and items, and how close the plan's count came to the day's work. Fails on
                                      # a day left owing, a plan quest left open with nothing owed, a session that
                                      # doesn't end, a page error. Runs the code before pathOwed too (for comparing).

## The French course (`--lang fr`, PLAN-FR.md)

The French app runs the same engine (`course-de.js`, `course-ui.js`) through a
French adapter, `js/course-fr.js` (CXF): the tokenizer and tolerance (accents,
apostrophes, spoken *ne*), the word orders, the verb bridge, the exam switch and
every screen string in Spanish (`CXF_ES`). Its data: `js/course/fr/plan.js` (the
skeleton), one pack per lesson (`js/course/fr/s0-negation.js`, …) and
`js/course/fr/es.js` (`CX_ES`, the Spanish of every answered sentence). In place
of the book: `tools/course-fr/inventory.json` (our own exercises, in the
blueprint's shape, themes t1–t20) and `tools/course-fr/parity.json` (every
German lesson → its French ids, or dropped with its reason).

French packs only (Session 4): a pick item with `ear: true` is a 🎧 item — its right
answer is said when the card opens and on 🔊 Escuchar, its Spanish one tap away for who
can't listen (`cxEarHtml`, course-ui.js); its `q` names the two spellings, its first option
is the one said. The words a text of ✍️ Escritura asks: `CXF.journalMin` (A1 40 · A2 80 ·
B1 160), or the prompt's own `min`. Sheet tables wrap on a narrow phone (`gs-table fit`).

French verb codes besides the usual ones (Session 11): `fa` futur antérieur, `sp` subjonctif passé.

**✍️ topics.** `js/course/fr/writing-bank.js` (`cxWriteBank([...])`, Session 12) holds 60 topics by level that belong
to no lesson. The day's text takes the done lessons' own prompts first, then the bank at my level, and never
repeats one while a new one is left (`cxJournalPick`).

**Why it's wrong.** A section's `diag` detectors are the German ones plus, in French, options that keep a message
from saying something false of a right sentence (`cxfDiagFits`, js/course-fr.js): `if` / `no` (a word the typed line
must have / not have), `ifA` / `noA` (the same for the answer), `next` (the word after the one typed), `same` (both must be
forms of one verb), `lone` (missing even if another word stands there), `end` (a seq at the end of the line). `CXF_DIAG` holds
the slips of every lesson. The engine by itself says nothing when the form typed belongs to another verb or
another person, or when it was another part of the sentence that moved. `t-unit-fr.mjs` keeps a list of what a message must and mustn't say.

**Parity with the German app**: `tools/fr-parity/CHECKLIST.md` (feature by feature) and
`t-screens-parity.mjs` (every screen of both real apps side by side).

In a French 💬 unit (`kind: "scenario"`), polite words around a right line are right:
`CXF.polite` takes *Bonjour, / Pardon, / … s'il vous plaît / merci / madame* away, and `cxCheck`
judges the line (Session 10). An answer that must have them writes them itself.

Every course tool takes `--lang fr` (or `--app fr`); without it, nothing changes:

    node validate.mjs --lang fr       # tools/course-fr/validate-fr.mjs: files and order, skeleton, inventory,
                                      # parity, rules ↔ sheets, the checker on every answer, typical mistakes,
                                      # what is said, CX_ES complete, every cxT string has its Spanish
    node t-unit.mjs --lang fr         # tools/course-fr/t-unit-fr.mjs: tolerance, elision, à/a, question forms,
                                      # negation and pronoun placement, spoken ne, the planner's first day
    node t-course.mjs --lang fr       # tools/course-fr/t-course-fr.mjs: the French profile intact, the pilot in
                                      # Today (a miss names its rule in Spanish), 📖 Curso, 📚 Por tema,
                                      # 🎓 Examen and a whole mock with its text, phone + desktop, saved under gv5_fr and in a backup
    node ../course-fr/t-edge-fr.mjs   # the keyboard, «Casi», ✕ and resume, HTML typed in, a damaged state,
                                      # Grandma / Speak, another device, the day rolling over, a peek,
                                      # a day of Regular sessions only (the lesson comes whole, the same day)
    node ../course-fr/t-upgrade-fr.mjs # the newest session arriving over real progress: nothing lost, its drills
                                      # to their end, its rules up and down, the logs, an older app
    node session.mjs --lang fr N      # what French session N builds (DONE_FR in session.mjs)
    node coverage.mjs --lang fr [--write]   # the inventory, theme by theme (→ tools/course-fr/COVERAGE.md)
    node en.mjs --lang fr [--merge in.tsv]  # the Spanish glosses (js/course/fr/es.js)
    node sim.mjs --app fr --on        # the whole French skeleton to the French finish date
                                      # (--matrix: 42/54 at Session 12, 24 Dec 2026 — PLAN-FR.md §7, §10)
    node sim-app.mjs --save state.json --len long --days 40 --mix 0.4   # a real save (a backup's "gv5_de" value; TZID=its time zone)
                                      # played forward: private, never in git
    node sim-app.mjs --lang fr --days 45
    node sim-app.mjs --lang fr --days 105 --must s1.order,s1.pc   # these lessons met, done and in review by the
                                      # end (check-all: fr.sim-app-long, 245 days, every lesson)
    node ../course-fr/strings.mjs     # the screen strings still missing their Spanish
    APP=fr node ../sync/sim-two-devices.mjs   # S.course and S.writing across two devices (gv5_fr)

## Typed as phones type — `tools/course/keys.mjs`

    node tools/course/keys.mjs [--lang fr]

Every right answer with a curly apostrophe, no punctuation, all capitals, no
accents, no hyphens…, and without its *Ja, / Nein, / Oui, / Non,*: all must stay
right (`de.keys`, `fr.keys-1`, `fr.keys-2` in check-all). `--part 1/2`: half of the lessons.

## Nothing wider than the phone — `tools/course/t-width.mjs`

    node tools/course/t-width.mjs [--lang fr] [--shots DIR]

Every screen, sheet and lesson, and drills of each kind, at 360 px: no overflow,
no text cut (`de.t-width`, `fr.t-width`).

## The texts and the sound pairs — `tools/course/texts.mjs`, `t-read.mjs`

    node tools/course/texts.mjs [--lang fr]                 # the data (also part of the validator)
    node tools/course/t-read.mjs [--lang fr] [--shots DIR]  # 📖 Read and listen in the real app

A text (`cxTexts`, format at the top of `js/course-read.js`): the right option first; whatever a *why*
quotes in «…» must stand in the text word for word; `mock: true` (id `rd.m.…` / `ls.m.…`) keeps it for the mocks.
A man's lines: `voices: { Name: "m" }` in a dialogue, `voice: "m"` when he speaks alone. They're said by the second voice (`AUDIO_MAN`).
**💡 Words of the text** lists only the `gloss` words not learnt yet (`cxrGlossLeft`): one whose card is past its first day
(stage 2 on) is left out; without a card, not met, met today or missed back to the start, it shows; none left, no such line.
A word in several decks is learnt in any of them; `t-read` checks every word of every text.
A word that means something else there than on its card must say so — `(here) …` / `aquí: …`, or a third `"other"`
(`["der Pass", "mountain pass", "other"]`) — and always shows.
`t-read` also checks that nothing outside what it should touch moves.

    node tools/course/t-mock.mjs [--lang fr]                        # the mock's marks, help, stop and resume, two devices; the week; the texts to 15 August
    node tools/course/t-mock-ui.mjs [--lang fr] [--shots DIR]       # the same on the screen, Today's texts, the logs

## Everything at once — `tools/check-all.mjs`

One command runs every check of both apps and sums them up (pass / FAILED,
seconds, the last line of each); each check's whole output goes to the log folder.

    node tools/check-all.mjs                  # everything (over an hour; browser checks need :8765)
    node tools/check-all.mjs --fast           # without the long sims
    node tools/check-all.mjs --only de|fr     # one app's checks (and those of both)
    node tools/check-all.mjs --list           # what it runs, with each command
    node tools/check-all.mjs de.t-unit fr.validate   # only these (names as --list gives them)
    node tools/check-all.mjs --log DIR --compare OLD_DIR   # compare pass / fail with an earlier run

It runs: the German course (validate, t-unit, t-course, t-ux, t-edge, t-fixes ×3,
t-stage1, t-writing, sim, sim-app 45), the French course (the same with
`--lang fr`, once `js/course-fr.js` exists), the verb track, the study day,
quests (both apps), sync (merge, two devices — and in French) and the audio
tests. Since 22 Dec 2026 also every other `t-*` / `test-*` script of
`tools/day`, `tools/quests`, `tools/sync` and `tools/verb-track` (slow ones: left
out by `--fast`): a new test script goes on its list, or nobody will see it break.
A script that opens page after page closes them with `tools/day/close-page.mjs`. Every session runs it before pushing; the German part must match the
last run.

The older browser scripts (`tools/verb-track`, `tools/quests`) count Today's cards
without the course: `openApp()` loads it off unless `COURSE=1` or `{ course: true }`.
