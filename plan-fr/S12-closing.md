# Session 12 of 12 — closing: the parity audit

## Goal

Prove that every gap of `PLAN-FR.md` §1 is closed, fix what isn't, and leave
the French app in the same state of care as the German one: reviewed,
tested, recorded, documented.

## Read first

`PLAN-FR.md` (all, especially §10: every session's "what's left"), each
session file's "Done when", `PLAN.md` §12 "Session 9 — Review" (how the German
closing review was done).

**Left by the Session 10 audit:** hand-tried answers (`natural.txt`) for the lessons of Sessions 4–8, which have fewer than the 💬 units; the size of the
site (529 MB of 1 GB) and of the history (1.9 GB).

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

### From the Session 2 audit

- Artículos and Concordancia over the final decks: `t-french-parity`'s
  sweep passes; read 100 random Artículos items and every new adjective's
  four forms; the `FR_EPICENE`, `FR_ALT_FORMS` and `ES_EL_FEM` lists reviewed
  against the final decks.
- The grammar repairs in Today (`t-french-repair`): plural «les …» and
  agreement «Elle est ___» from a game miss to the repair round.
- An Artículos miss still names the gender rule only when the gender was the
  mistake (*la* for *le lait*), and the *de* reason only its own case.

### From Session 3

- `node tools/decks/parity.mjs` over the final decks: no gap, the report
  `tools/decks/PARITY.md` regenerated; if the German decks grew since 19 Dec
  2026, read their new cards into `parity-map.json`. `append.mjs --check`.
- Every verb card of the final decks: its *avoir / être* and its Spanish
  conjugation read (`frCell`, `esCellForm`); `frVerbBank().report` with no new
  mismatch (10 idiomatic Spanish ones are known: *querer / me gustaría*).
- The hint mask over every hint written since Session 3: none reads «no es
  «…»» or a lone «…».
- Voice: the 🎧 forms said alone (`thread-ear`) if a month had room for them
  («Voice: what's left»).
- Listen to a dozen feminine Verb Thread items on the phone (*elle est
  allée, elles se sont assises*): the pronoun and the ending agree, in the
  text and in the voice (`test-content-fr` checks the text).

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

## From the Session 6 audit (22 Dec 2026)

- A native speaker has read none of the course and nobody has listened to its
  voice: both still wanted before the closing.
- `fr.validate` asks 7 sentences a rule from Session 6 on and 6 before: raise
  the earlier ones to 7 (2 rules: `prn.pl`, `dmo.de`).
- The repository's history was 1.6 GB on 22 Dec 2026, nearly all voice files.
  Look at it again here (`du -sh .git`), with the learner, before it is a problem.

## From Session 11 (23 Dec 2026)

- The bonus lessons' voice: 737 clips (29,062 characters), to record in January before the voice audit;
  `audio.tests` stays red until then.
- (Mended in the Session 11 audit: `vt.t-slots-tense`, a real German bug, and the German `cxLevel()`.)

## From the Session 11 audit (23 Dec 2026)

- **Do this session in January or later**: the voice audit (§4) and a fully green `check-all` need the 737 clips.
  On 1 January the month's count starts again: `runtime.mjs --lang fr --levels a1,a2,b1` first (it must say +0), then record.
- Hand-tried answers paid off again: 206 of 474 right ones were refused in the bonus. Sessions 4–9 have had
  fewer tried by hand than the 💬 units and the bonus: start §2 there, the oldest lessons first.
- Try every section message on made-up mistakes, not only on the slip it was written for: six of the new ones spoke out of place.
- The low-attendance scenario (*half the days skipped*) is on the edge of its goal: look at it again with 24 seeds if the clock changes.
- Listen on the phone to a mock's text and a bonus drill once recorded.
