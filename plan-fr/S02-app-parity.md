# Session 2 of 12 — everything outside the course

## Goal

Every German-only feature that is not the course gets its French version, so
that the French app plays, speaks and explains as the German one does.

## Read first

`PLAN-FR.md` §1 (the table) and §3; then the code of each item below. Search
for the gates: `grep -n 'WORD_KEY === "de"\|WORD_KEY !== "fr"\|!IS_FRENCH_APP\|GR_DE' js/*.js`.

## Before building

- Ask **D4** (Personal Hub for French?) if still *confirm*.
- Run `node tools/check-all.mjs` — baseline.

## Build — one item at a time, each with its test

1. **Tap-to-hear and select-to-hear** (`ui-helpers.js` `sayTapOn()`,
   `feedback.js` `sayTapInstall`): on in French. Every revealed French word or
   sentence plays on a tap; selecting French text in a sheet or an answered
   question's feedback says the selection; never while a question asks. Check
   every place the German app lists in `PLAN.md` "Voice: what's left"
   (course miss card, "Also right", models, sheet quiz, sheet tables, games'
   lesson card and miss list, Today's answer, verb track's form).
2. **Hints that don't give the word away** (`hint.js` `askHintText`): the
   French hints carry participles, irregular forms, gender notes — mask the
   answer's own forms while the card asks, give the whole hint back after.
   Write a French keep-list (`verbe, irrégulier, pronominal, masculin,
   féminin …` and their Spanish hint words, since hints are in Spanish).
3. **Gender clue on a miss** (`grammar-de.js` `genderRuleHtml` → a French
   twin in `grammar-fr.js`): endings that predict gender (*-tion, -sion, -té,
   -ure, -ette, -ie → f* · *-ment, -age, -eau, -isme, -oir → m*, with the
   common exceptions: *la plage, la page, l'image, la cage, l'eau, la peau*),
   and a "not like Spanish" note for the false friends (*le lait, la mer, le
   nez, la dent, le sang, la couleur, le voyage, la fleur, le lit*). Used by
   🎨 Le · La, True/False, the cloze and the Path's miss card — in Spanish.
4. **Word-order rule in 🧱 Builder** (`wordOrderRuleHtml`): French rules in
   Spanish — object pronoun before the verb, *ne … pas* around it, adjective
   after the noun (except *beau, bon, grand, petit, jeune, vieux, nouveau,
   joli, mauvais*), question inversion, *y / en* placement.
5. **🧩 Cases → French: "Artículos" game** (`game-cases.js` is German-only):
   the same game shape for the French choice that costs points — *le / la /
   l' / les · un / une / des · du / de la / de l' · de / d'* (after negation
   and quantities), with *au / aux / du / des* contractions. Registered only in
   French; `games-core.js` lists and difficulty like the German one.
6. **🔢 Plurals → French: "Concordancia" game** (`game-plural.js`): the French
   decks have no `pl` field, so build from rules: irregular plurals (*-al → -aux,
   -eau → -eaux, -eu → -eux, œil → yeux*, *-s/-x/-z* unchanged) and adjective
   agreement (*beau / belle / beaux / belles*). If a plural field is needed for
   a few hundred nouns, add it the safe way (a field on existing cards, never
   moving cards) and list it in the reply.
7. **Quests and collections**: the quest `b_plural` (German-only, `c.de`) gets
   a French twin on the new game; the Collections screen's "🔢 plurals" tile
   gets its French counterpart; `pathHasPlural` decides whether the Path asks
   French plurals (only if item 6 adds data).
8. **Learning log**: plural/agreement mistakes classified for French
   (`learning-log.js` lines with `!IS_FRENCH_APP`), so the log names them.
9. **The Personal Hub** (per D4): if yes — generalise `hub-summary.js`
   (`hubOn()` for French writes `users/<uid>/apps/gv5_fr_hub`) and
   `tools/hub/bridge.py --lang fr` (reads `gv5_fr_hub`, `gv5_fr_writing_<year>`,
   posts to `/api/french`), tests in `tools/hub/test_bridge.py` and
   `tools/sync/test-hub.mjs`. The Hub's own French tab is in the
   `personal-hub` repo: say so and stop there unless the user adds that repo.
   (Audit of 14 Dec 2026: the summary's `exam` block is `cxReadiness()`'s
   English verdict, which talks about mocks the French app doesn't have
   until Session 11 — for French, leave `exam` out while
   `CXF.exam.screen` is false.)
   If no — leave a one-line note in `PLAN-FR.md` §11.
10. **A verb exercise in an old card's sentence** (found by the audit of
    14 Dec 2026): in German, Today now and then asks a verb form inside a
    sentence of a word card I already know (`verb-track.js` `vxWithSentence`,
    `VX_SENT_SHARE`; the usage report's «Verb exercises asked in an old card's
    sentence» line). The French verb track opts out (`if (VX_FR …) return ex`),
    so the French app never asks one. Bring it to French —
    `vxSentenceFits` needs the French decks' sentences, elision (*j'ai*,
    *n'est*), the subject pronoun before the form, and `VXF.eq` for grading
    — or mark it "German-only on purpose" with the reason in `PLAN-FR.md`
    §11. `tools/course/sim-app.mjs --lang fr --mix 0.3` then shows a number
    above 0 for «verb cards in a sentence».
11. **Sweep**: anything else the grep finds — and, from the audit of
    14 Dec 2026, a shared edge: `buildPathQueue`'s bonus-round marks are
    never placed after the session's last card, so a short session ending
    in a big course drill (≈ 19 questions: 5 words + a 14-question drill)
    loses its one bonus round. **Decided (14 Dec 2026): fix it for both
    apps** — place the mark before that card. The one approved change to
    the German app in this session: its tests must show the German results
    unchanged except that such sessions now get their bonus round (say so
    in §10, with the German tests that moved). The rest of the sweep
    (e.g. `game-builder.js` `GR_DE`,
    `game-truefalse.js` gender rule, `screens.js`), each decided: French
    version, or "German-only on purpose" with the reason in `PLAN-FR.md` §11.

## Tests

- `node tools/check-all.mjs` — all green, German identical to baseline.
- `tools/verb-track/t-gamematrix.mjs` and `t-gamesweep.mjs` with the French
  app (every game × difficulty, the two new ones included), `tools/day/t-sounds.mjs`
  for the French app (every game's answers have a sound), `t-screens.mjs` for
  French (phone + desktop), `tools/audio/tests/run.mjs say flag runtime`
  (tap/select in French), `t-quests.mjs` with `APP=fr`.
- A new `tools/verb-track/t-french-parity.mjs` (or similar): each item above
  checked in the real French app.

## Voice

Anything the new games or hints say that has no clip yet: list with
`status.mjs --lang fr`, record, `--strict` passes.

## Done when

Every row of `PLAN-FR.md` §1 outside the course reads "done" or "German-only
on purpose (reason)"; tests green; §10 updated; pushed with a checklist.
