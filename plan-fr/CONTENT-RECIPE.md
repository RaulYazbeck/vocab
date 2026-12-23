# The recipe for a French content session (Sessions 4–11)

Every content session follows these steps. The session file lists *which*
lessons and *what* each must teach; this file says *how*.

## 0. Start

1. Read `PLAN-FR.md`, this file, the session file, and `tools/course/README.md`
   ("Adding a section").
2. `node tools/course/session.mjs <N> --lang fr` — the lessons this session
   builds and every inventory exercise they own (or that is planned for them).
   Compare with the session file. If they disagree, the inventory wins unless
   it's plainly wrong — then fix the inventory and say so.
3. `node tools/check-all.mjs --fast` — baseline. If red before you start, say so.
4. Look at the German lesson(s) each French lesson carries (`PLAN-FR.md` §5,
   column DE): read their pack in `js/course/` for **depth and drill design**
   (how many sets, which kinds, where production comes) — never for wording.

## 1. Each lesson

- **Pack:** `js/course/fr/<stage>-<topic>.js` calling `cxPack` (and `cxCover`
  for its inventory exercises). Ids: rules `area.name` (no `_`), drill sets
  `f<theme>.<n>` matching the inventory ids.
- **Sheet(s)** in Spanish: structure blocks, *why* (one line, leaning on
  Spanish), up to 4 rules, a narrow table (phone, 360 px), examples (French +
  Spanish), **the trap** (where Spanish misleads), quiz of 5+ drawing 3
  (`qn: 3`), typed quiz questions `cx: true`. A test-out for Stage 0 lessons.
- **Rules:** one id per rule; short Spanish titles (≤ 225 characters for the
  rule text, like the German course).
- **Drills:** 8–10 items per set, our own French sentences in the setting of
  D3, words the French decks have at that level (the validator flags unknown
  words — keep them rare and glossed; a word the lesson truly needs at that
  level goes into the decks instead: `tools/decks/README.md`, one
  `additions-sN.mjs` per session, appended with `append.mjs`, hints that still
  read right once masked, `decks.parity` green), each item tagged `r: [rules]`. The
  stage ladder: pick → type → tiles → production. **The last set(s)
  `end: true`, production** (compose · translate from Spanish · answer ·
  write). Verb forms carry `vf`; conjugation tables are `gen`.
- **Accepted answers:** every natural right answer (both *on* and *nous*
  where both fit, *est-ce que* and inversion where the drill doesn't fix the
  form, with and without optional words). Missing a right answer is the most
  common bug of the German course: think about it item by item.
  What the second reading of Stage 0 still found refused — check each item for
  it: 24-hour times (*vingt heures*), *Tous les lundis* for *Le lundi*, the
  question word at the end (*La clé est où ?*), *d'ici*, *s'il vous plaît*
  added, *copain / ami*, *dur / difficile*, *du café / un café*, *Combien ça
  fait ?*. And a wrong option of a choice must be impossible French, not just
  another meaning (*J'ai une chance*).
  And from the second reading of Stage 1A: *est-ce que* with **vous** too when
  the drill takes *tu* or *vous*; the time phrase first **inside** an «X ? …»
  answer (*Le marché ? Le samedi, j'y vais*); a small natural word added to a
  short answer (*bien, souvent, déjà, encore, jamais*); in a «Corrige» set,
  every other way to mend the sentence. The reverse too: a question asked with
  *tu* (*Tu me comprends ?*) is answered with *te*, never *vous*, and *¿Me
  oyes?* is *tu* — don't accept what the prompt rules out.
- **Mexican Spanish:** *¿Cómo está el clima?*, not *¿Qué tiempo hace?*.
- **Prompts said aloud** must be sentences a French speaker would say (a
  transform's prompt is French too: «J'espère être en retard» is right
  grammar and a strange thing to say). Prompts wrong on purpose («Corrige el
  error») go in a set marked `fix: true`.
- **Diagnosis:** `diag` detectors for the lesson's typical Spanish-speaker
  mistakes; add each to the validator's French "typical mistakes" list.
  **The message must be true of every sentence the detector can fire on**, not
  only the one you had in mind: a `pos` message that speaks of the participle
  is false in a sentence without one; a `grow` detector needs `tok` (the words
  it may speak about) or it corrects *heures* as if it were a participle; a
  `seq` one stays quiet when the right answer holds the same words. Something
  true of one sentence only goes on that item (`diag` on the item).
- **Every rule can come back many ways.** Review picks its question by the
  rule's stage: 1–2 pick / type / build, 3–4 type / build / produce, 5 and up
  build / produce. Tag `r:` with **every** rule a sentence really exercises
  (not only the lesson's main one), so each rule has 2 or more questions at
  each step — `fr.t-unit` asks for 2 to build or say.
  **At least 7 sentences a rule, 2 or more of them written whole** (answer,
  compose, translate), and **no sentence in 3 sets of a lesson** (`fr.validate`
  fails otherwise). Put the rule a sentence is mainly about **first** in `r:` — a
  miss the checker doesn't recognise counts against that one. The small rules
  are the ones that come out thin (*car*, *pour + tiempo*): count them first.
- **A hint must leave one answer.** Read each hint and ask what else it makes
  right (*(1 semana)* made *Je pars une semaine* right too): say it better, or
  accept both.
- **Glosses:** every answered sentence's Spanish in `js/course/fr/es.js`
  (`node tools/course/en.mjs --lang fr` lists the missing ones).
- **Writing prompt(s)** in `js/course/fr/writing.js` when the lesson has a
  natural one (Spanish instruction, French model, the level's word count).
- **Verb lessons:** drills only (their sheets live in the verb track); rules
  are the sheets' points (`gs:pc3.r2`); a miss names that sheet's rule.
  Their rules don't live in the course's review but in the verb track, so a
  sentence counts only through `vf: [["aller", "pc", "je"]]` (the infinitive as
  the engine has it, tense, person: *on* is `il`): it feeds the verb log and the
  weak verbs. **Put `vf` on every written sentence that shows its verb**, the
  «Corrige», transform and translate sets too (`fr.t-unit`: 70 % at least).
- **Inventory:** every exercise of the lesson gets a status — built ·
  generated · skipped (reason) · planned (a later session that builds it).

## 2. French quality — non-negotiable

- Natural, current French of France. No calques from German, no calques from
  Spanish. Spoken forms only where the lesson teaches them.
- Agreement checked by hand on every item (gender, number, participle with
  être, adjective).
- Elision and contractions everywhere (*l', j', qu', au, du*).
- **Review by three independent readers before pushing** (agents or passes,
  each on a third of the new lessons): wrong forms, unnatural sentences,
  rules that say something false, right answers not accepted, Spanish glosses
  that don't match. Fix everything they find; list the counts in §10.
- **One more pass as a demanding French teacher**: «would anyone say this, here,
  to this person?» (22 Dec 2026: the grammar was right, the situations weren't
  always: *Vous êtes médecin ?* to one's doctor). Look above all for *le / la*
  where French says *un / du / mon*, and check that a new deck card's example doesn't
  just repeat the card's article. A hint about a sound must be true.
- Glosses in Mexican Spanish (*departamento, camión, alberca, prender*).
- Numbers typed in digits are explained by the engine (`cxfDigits`): no
  detector to write in a lesson.
- **Then by machine, and read what it prints** (Session 7 audit, 23 Dec 2026):
  `node tools/course-fr/slips.mjs` types every right answer with one slip in it:
  no slip may pass, and each message must speak about *that* slip. A `grow` or
  `missing` detector needs a `tok` (the words it may speak about).
- Write about 15 natural answers a lesson of your own (another order, *on / nous,
  lorsque / quand, la semaine passée / dernière*, with *Oui,*) and check they pass.
- When answers are built by combining alternatives, read the finished list:
  *très sérieuse et très sérieuse* came out of one.
- Names (lessons, sheets, sets, rules) are shown as written: no `*…*` in them.
- From Session 8: a `seq` detector reads only its **first two** words; a run that
  starts with `***` shows its asterisks (write `*text **bold***`, not `***bold**
  text*`); a lesson with 7 rules needs `testout: { n: 7, miss: 1 }`.
- From the Session 8 audit (23 Dec 2026):
  - **Never strike a sentence French people say correctly** in a trap, a quiz or
    an explanation (*appelle-moi quand tu arrives*, *dès que tu arrives*). If the
    drill wants another form, say «aquí practicas…», not «está mal».
  - **A message must be true of a natural other answer**, not only of the
    typical mistake: type the sentence a different way (another verb, the thing
    repeated, *tu peux…* for an order) and read what it says.
  - Accents don't count in a detector's `tok`: `de` is also *dè*, `ou` is also
    *où*, `a` is also *à*. Two uses of one word in a sentence (*où est la clé
    **que***…) need the item's own `diag`.
  - An answer without its *Oui, / Non,* is right (the engine does it, only in
    `t: "answer"` sets): don't list it. `node tools/course/keys.mjs --lang fr`
    types every answer as phones do (curly apostrophe, no hyphens, no accents).

## 3. Place in the course

The lesson's place, `after` and `ses` are already in `js/course/fr/plan.js`.
If building shows it must move (it needs something taught later), move it and
say so in `PLAN-FR.md` §11. Remove the `n` estimate once built (the built
lesson counts its real sheets).

**The sheet budget (audit of 14 Dec 2026, `PLAN-FR.md` §7).** The French
course has 204 days to its target for 139 paced sheets (Must + Should: built
sheets, estimates, verb sheets, checkpoints) — a break of 0.9 study day after
each lesson, against 2.1 in the German course. Every extra sheet is a day of
that runway. The validator holds the total at **140** at most
(`CXF_SHEET_BUDGET` in `tools/course-fr/validate-fr.mjs`) and the break at
the start at 0.85 or more: a lesson that needs more sheets than its estimate
takes them from another lesson's estimate (or a point moves to a Could
lesson), never from the runway. Raising the budget is a decision for the
learner, logged in §11. Prefer **one rich sheet** over two thin ones; put a
second sheet only where the rules can't fit four to a sheet.

## 4. Tests

- `node tools/course/validate.mjs --lang fr` (format, rules, glosses, verb
  forms, typical mistakes, coverage, parity).
- `node tools/course/t-unit.mjs --lang fr` — add a block for this session
  (the new checker cases, each lesson's diag on its typical mistakes).
- `node tools/course/t-course.mjs --lang fr` — the new lessons in Today, in
  📖 Curso, in 📚 Por tema; a whole lesson played on phone + desktop; tables
  fit 360 px.
- `node tools/course/sim.mjs --app fr --on` and `--arrive --grow 1.3`: every
  rule Known by the date; the planner still lands. (The estimates are 1–2
  sheets, so `--grow` below 1 rounds back to them: the budget guard is the
  real limit.) `--matrix` once at the end: compare with Session 5's 41/54
  (`PLAN-FR.md` §10; 40/54 at Session 6) — no scenario that passed may fail. If
  one does, run that scenario over about 12 seeds before calling it chance.
- `fr.sim-app-long` in `tools/check-all.mjs`: add the session's lessons to its
  `--must` list (and days, if they aren't reached). The 45-day run ends at the
  first Stage 1 lessons, so without this the new ones are never played day by
  day in the real app.
- `node tools/course-fr/t-edge-fr.mjs` — the keyboard, «Casi», ✕ and resume,
  HTML typed in, a damaged state, Grandma / Speak, another device, the day
  rolling over, a peek (in `check-all` as `fr.t-edge`).
- `node tools/course-fr/t-upgrade-fr.mjs` — the session's lessons arriving over
  real progress: nothing earlier changes, each drill is played to its end, the
  rules rise and fall, the logs quote my mistakes, an older app keeps it all.
  It finds the newest session by itself (`fr.t-upgrade` in `check-all`).
- `node tools/course-fr/strings.mjs` — every new English string of the
  screens has its Spanish (placeholders included: they are attributes, the
  screens' text checks never see them).
- `node tools/check-all.mjs` — everything, German identical to its baseline.
- Progress: both test profiles load unchanged.

## 5. Voice

**⛔ NEVER SPEND MONEY ON THE VOICE.** Google gives 1,000,000 characters a month
free and **charges by itself** past that (US$30 a million). The scripts stop at
900,000 a month, and no option can take them past 950,000.
What doesn't fit waits for the next month.

**Before recording** (Session 10: more than half refused again; its answer and translate items ended with 5 right answers each on average): write 10–15 natural answers a lesson, as a learner would
type them (another word, another order, a woman speaking, *vous*, *car*), and run
them through `cxCheck`; then the same with wrong ones, reading each message. The
Session 9 audit found half of them refused.
Put the best 2–5 in `a` (shown and recorded) and the rest in **`also: [...]`**: accepted,
never recorded nor shown, so they cost no voice (Session 10 audit). `fr.t-unit` refuses an `also` line
the checker already takes. Then add the tried ones to `tools/course-fr/natural.txt`.
Mistakes to try every time: *à le / de le*, the wrong gender, a missing article, the question word last with
*est-ce que*, a false friend, *être* for *avoir*. Each needs a true reason.

Record what the new lessons say once answered (every item's right sentence for
each accepted answer, the sentences transformed, models, sheet examples,
tables, quiz sentences): `runtime.mjs --lang fr --levels a1,a2,b1` (with the app
served; without it the new lessons aren't seen) → `extract.mjs --lang fr` → `run_all.py full --langs fr`
→ `status.mjs --lang fr --strict` → audio tests. Within the month's room
(`tools/audio/state/usage.json`, guard 900,000). Note clips, characters and
the month's total in `PLAN-FR.md` §10 "Voice: what's left (French)".
**Once, after the last reading:** each recording rewrites whole voice files
(25 MB for 48 sentences) that stay in the repository's history for good (1.6 GB
on 22 Dec 2026).

## 6. End

- Raise `DONE` (French) in `tools/course/session.mjs` to N.
- `node tools/course/coverage.mjs --lang fr --write` (the French coverage report).
- Append the session's entry to `PLAN-FR.md` §10: lessons, sheets, rules,
  drill sets, items, typical mistakes added, review findings, tests, voice,
  what moved, what's left.
- Commit and push **all** changed files together; the reply says exactly what
  was pushed vs only local, and gives a short test checklist for the phone.
