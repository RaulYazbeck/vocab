# Session 12 of 12 — closing: the parity audit

## Goal

Prove that every gap of `PLAN-FR.md` §1 is closed, fix what isn't, and leave
the French app in the same state of care as the German one: reviewed,
tested, recorded, documented.

## Read first

`PLAN-FR.md` (all, especially §10: every session's "what's left"), each
session file's "Done when", `PLAN.md` §12 "Session 9 — Review" (how the German
closing review was done).

## 1. The parity checklist — `tools/fr-parity/CHECKLIST.md`

Go through the German app screen by screen and feature by feature in the
real app (Playwright, phone + desktop) and the same in the French app. One
row per feature: German · French · status (same · French version · German-only
on purpose + reason) · the test that covers it. At least:

- Today (every part: words, warm-up, sheet, drill, review, writing, the mock
  card, bonus rounds), the session lengths, the day's end, repair rounds;
- 📖 Curso / 🧩 Practicar / 📚 Por tema / ✍️ Escritura / 🎓 Examen / 🗺️ Journey /
  📐 Verbs / ☰ menu / settings / plan settings (finish date) / backups;
- every game (17 + verb lab) × difficulty × twists; quests; collections;
  achievements; levels;
- voice: every place the German app speaks or plays on a tap, in French;
- logs: usage report, learning log (words, verbs, course, writing, mocks),
  the JSON for Claude; the Hub (per D4);
- sync on two devices: words, verb track, course, writing, mocks, quests.

Anything not "same / French version / on purpose" is fixed in this session.

## 2. Independent review of the French

Three independent readers (agents or passes) over the whole course, a third
each: wrong forms, unnatural French, rules that say something false, right
answers not accepted, Spanish glosses that don't match, Spanish that isn't
Mexican-natural. Fix all; count them in §10.

## 3. The full test run

- `node tools/check-all.mjs` (no `--fast`): both apps, everything.
- `node tools/course/sim.mjs --app fr --matrix`: the French journey in every
  scenario (struggling, strong, skipped days, breaks, late start); compare with
  the German matrix; any failure explained (as the German low-attendance case
  was) — never loosen a test.
- `sim-app.mjs --lang fr --days 150`: the real app, the count never grows,
  state, cloud docs and logs agree.
- Both test profiles: every record loads unchanged.

## 4. Voice audit

Every place the French app speaks, checked against the pack in the real app
(as the German audit of 8 Nov 2026): `status.mjs --lang fr --strict` 100 %;
anything recorded twice or never used removed; the month's characters noted.

## 5. Docs

- `PLAN-FR.md`: §1's table rewritten as "closed" with the date; §10 final
  entry; §11 decisions complete.
- `README.md`: one line on the French course.
- `tools/course/README.md`: the French side (`CXF`, `--lang fr`, the
  inventory, the parity map) documented for future sessions.

## Done when

The checklist has no open row; every test green; the pack complete; docs
updated; pushed — all files together — with the final list of what was
pushed and a last test checklist for the phone.
