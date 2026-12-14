# Verb track — tests and the journey simulator

The verb track lives in `js/verb-track.js` (model), `js/grammar-quiz.js` (quizzes)
and `js/grammar-ui.js` (screens), shared by both apps. German: `js/grammar-sheets-de.js`
(the 37 sheets). French: `js/verb-track-fr.js` (its tenses, rules, forms, grading and
the Spanish screen texts) and `js/grammar-sheets-fr.js` (38 sheets in Spanish, for a
speaker from México). These scripts check it.

Content (no browser):

    node test-content.mjs   # every sheet: well-formed; every quiz answer, table and line = the verb engine;
                            # every point has questions; thousands of drawn quizzes checked against the engine
    node test-sync.mjs      # S.verb merges between two devices
    node test-content-fr.mjs   # the same for French (load-fr.mjs): sheets in Spanish only, every
                               # answer / table / list = the engine, Subjonctif and participles
                               # against the deck cards, every Spanish screen string present

In the real app (Chromium via playwright-core from `../audio/tests`; run
`npm install` there once, and serve the repo root: `python3 -m http.server 8765`):

    node t-alwayson.mjs     # on for everyone: a profile without it gets it at load (the same state the switch
                            # made), no switch anywhere, a reload changes nothing; moved cards keep their record  (APP=fr)
    node t-drill.mjs        # the tense drill: opens with the sheets passed, your verbs taking turns, outside the
                            # plan, ledger forms, a step up only as Today would and never past 🌿 Familiar,
                            # a miss checked at the end of tomorrow's Today, both logs, the screens  (APP=fr)
    node t-drillsweep.mjs   # the drill in every tense (300 exercises each: sound, graded right, drawn) and its
                            # corners: umlaut choice, wrong tense, hint, Enter twice, Say-it, ✕ at once  (APP=fr)
    node t-flows.mjs        # switch, preview, gating, mirrors, game credit, reports, switching back
    node t-quiz.mjs         # sheet quizzes (size, every point, 100%, re-ask) and mastery quizzes
    node t-review.mjs       # a miss → the sheet → back to the quiz, nothing lost (every kind, menu + Today)
    node t-logs.mjs         # what the usage report, learning log and sync get from the quizzes
    node t-forms.mjs        # every form × person: whole verb asked, graded right, nothing shown in the prompt
    node t-screens.mjs      # every screen and card drawn, phone + desktop: no errors, no broken text
    node t-buttons.mjs      # every button pressed for real (taps, keys, edge cases), phone + desktop
    node t-french.mjs       # the French app: switching on, preview, gating, every sheet through the
                            # screens, a miss and the way back, mastery, Today's verb cards,
                            # game credit, reports, the Spanish screens, switching back
    APP=fr node t-forms.mjs / APP=fr node t-screens.mjs   # the same audits in the French app
    node t-session.mjs      # whole Today sessions, right and wrong, repair round: the count (x/N) never
                            # grows, the same word (or verb) never twice in a row  (SEED=, DAYS=, APP=fr)
    node t-sheetday.mjs     # a sheet's place in the day: one of the day's two wherever it's passed, its
                            # questions in the plan once a day (no more for retries; nothing for a retake
                            # of a passed sheet, mastery or a peek), Today's count (x/N)
                            # with each sheet's questions, never back, never a new total  (APP=fr)
    node t-tense.mjs        # the tense as the card's title; a right form of another tense is named and
                            # gets one more try (right then = right); ich hätte for ich hatte  (APP=fr)
    node t-gameverbs.mjs    # verb items in the games (bonus rounds): the prompt names verb, tense and person,
                            # typed forms graded like Today (pronoun, umlaut), the lesson shows the whole form  (APP=fr)
    node t-gamesweep.mjs    # every Today bonus game with verb items in its pool, played by random taps and typed
                            # answers, phone + desktop: no errors, nothing cut off, no verb without its person  (APP=fr)
    node t-gamematrix.mjs   # every minigame × every difficulty, played to its results: from the games menu and the
                            # real rank card (intros seen), every rank 🥉→💎, every twist, every game as a Today bonus
                            # (Easy / Rank up), Daily Challenge and Arcade Mix round by round, a perfect round ranking
                            # up, the menu's tiles and ▶ Play for today — no errors, stalls, NaN, cut text; each rank's
                            # handling (memory mode, decoys, no hints, sudden death…)  (APP=fr, W=1280 H=900, PART=, ONLY=)
    node t-sentences.mjs    # the old verb cards' sentences: every taken-over card's sentence can be asked by its verb's
                            # exercise (any tense opening later included), the gap is the form, graded and shown right
    node t-umlaut.mjs       # the umlaut choice (untimed): fahrt / fährt → 1 or 2 in Today, sheet quizzes and untimed
                            # games; Enter spam never picks or skips; a right pick is right; timed games forgive
    node t-plural.mjs       # a plural missed in Plural Hunt is repaired as its plural (der Tisch → die ___)
    node t-adopt.mjs        # every old verb card taken over, nothing lost: no card lower, counts / levels /
                            # achievements never down, items take the cards' stage, never asked the old way,
                            # switching back restores every card exactly  (REAL_STATE=, APP=fr)
    node t-plan.mjs         # verbs in the finish-date plan (pace by tense opening, status, Today numbers),
                            # the verb quests, quests / bosses never on a taken-over deck, the new ladders
    node t-typing.mjs       # what a typed answer may differ in (accents, ß, œ, ae/oe/ue, apostrophes,
                            # hyphens, elision), word answers and verb forms, both apps
    node t-strays.mjs       # the B1 verbs that came in before their word (streiten, unterhalten, sich verhalten,
                            # 14 Dec 2026): their items and drill marks taken back at load and after a sync merge
                            # while the word is unmet; the sich verbs, a met word, a met form card: kept
    node t-switch.mjs       # what switching on does to the test profile (numbers, first session)
    OUT=/tmp/shots node t-ui.mjs   # walks every new screen, phone + desktop screenshots
    node sim.mjs            # the whole journey to the finish date, verb track on vs off
    node sim.mjs --app fr --on   # the same journey in the French app
    node sim.mjs --on --typed 0.85 --cloze 0.80 --vx 0.60 --vxgrow 0.30 --skip 0.08
                            # a learner's own accuracy and skipped days (read them off the usage log)

The track switches itself on at load. The tests that measure the old way or
the switch itself (t-flows, t-switch, t-adopt, t-french, sim.mjs off) load
without it: `openApp({ vxOff: true })` sets `window.VX_TEST_OFF`.

`profile.js` is the test profile: shaped like the real one on 2026-10-10
(A1 done, 13 A2 words met, finish date 2027-08-15).

Every browser script can run on a real saved state instead: extract the
`gv5_de` value of a backup file to a JSON file and pass it as `REAL_STATE`
(never commit it):

    REAL_STATE=/path/state.json node sim.mjs
    REAL_STATE=/path/state.json OUT=/tmp/dump.txt node dump.mjs   # every exercise the track would ask, for review
