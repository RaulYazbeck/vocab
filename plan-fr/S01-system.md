# Session 1 of 12 — the French course system (+ pilot: ne … pas / pas de)

## Goal

The French app gets the course **system**: the same engine the German app
uses, a French side for everything that differs, Spanish on screen, the whole
French skeleton, the French inventory and parity map, the validator and tests
with `--lang fr`, and one pilot lesson working end to end. Every later session
only adds data.

## Read first (in this order)

1. `PLAN-FR.md` — all of it.
2. `PLAN.md` §4, §7, §8, §9, §10 and §12 "Session 1" (what the German system is
   and how it was built), and `tools/course/README.md` (the pack format).
3. Code: `js/course-de.js` (registry, checker, day parts, planner, `cxOn()`),
   `js/course-ui.js` (screens, runner), `js/course/plan.js`,
   `js/course/s0-negation.js` (the German pilot — copy its shape),
   `js/verb-track-fr.js` (the French-side pattern: `VXF`, `VXF_ES`, `vxT()`),
   `js/grammar-fr.js` (French engine), `js/hub-summary.js` (`hubOn()`),
   `fr/index.html` vs `de/index.html` (script lists).
4. Tests: `tools/course/{load,validate,session,coverage,t-unit,t-course,sim,sim-app}.mjs`,
   `tools/verb-track/{t-french,test-content-fr,load-fr}.mjs`.

## Before building

- Ask the decisions D1, D2, D3 of `PLAN-FR.md` §2 that are still marked
  *confirm* — **one question each, then wait**. Write the answers in
  `PLAN-FR.md` §11. (D2 needs the French app's finish date: read it from the
  French test profile or ask.)
- Run the full German regression once **before touching anything** and keep
  the output (`/tmp`/scratchpad): it is the baseline every later run is
  compared against. If something is already red, say so before building.

## Build

### 1. The French side of the engine — `js/course-fr.js` (`CXF`)

The same pattern as `verb-track-fr.js`: loaded before `course-de.js` in
`fr/index.html` only; `course-de.js` asks `CXF` wherever German and French
differ. Survey `course-de.js` first and list every German-specific piece
(about 100 places: `ÄÖÜß` regexes, `CX_TIME*`, `CX_GIBT_*`, the V2 order
checker, `cxEnglish`, the German number words, `cxDeckNoun`, `vxForm` calls,
the umlaut choice, `cxSayText` …). For each: keep as is (language-neutral), or
route through a hook with the German behaviour as the default. **German
behaviour must not change by a single character of output.**

`CXF` provides:
- **letters / tokenizer:** French letters (é è ê ë à â î ï ô û ù ü ÿ ç œ æ),
  apostrophes ' ’ as word joints (*j'ai*, *l'école*, *aujourd'hui*), hyphens in
  inversion (*Viens-tu ?*, *A-t-il …*, *donne-le-moi*).
- **tolerance:** accents soft (as `t-typing.mjs` already does for French) except
  the grammar pairs *a/à, ou/où, la/là, du/dû, sur/sûr, ça/ca(?)* → the 1/2
  choice; elision and contraction misses are real misses (*je ai*, *à le*,
  *de le*); spacing before `? ! : ;`, curly vs straight apostrophes, final
  punctuation never matter; capital only at the start.
- **word-order checker:** accepted alternatives by rule — question forms
  (intonation · est-ce que · inversion), adverbial time phrase at the start or
  the end (*Demain, je pars* / *Je pars demain*), *ne … pas* around the
  conjugated verb / auxiliary, object pronouns before the verb they belong to
  (with modals before the infinitive), affirmative imperative with hyphens.
- **verb bridge:** `vf: [[inf, kind, person]]` checked against
  `VXF`/`grammar-fr.js` (`pr pc im fu co fp pq cp sj ip ge pv`), elle/elles
  with agreement; `gen: { kind: "conj", verbs, tense }` generated from the French
  engine.
- **glosses:** `CX_ES` (the Spanish of every answered sentence) where German
  reads `CX_EN`; the validator demands one per answered sentence.
- **strings:** `CXF_ES` — every visible string of `course-ui.js` and the
  course parts of `course-de.js` go through `cxT()` (German: unchanged
  English; French: Spanish). Use `VXF_ES`'s wording for shared words
  (ficha, regla, repaso, Today stays *Today*).
- **exam:** the exam's name, skills and texts (DELF B1 per D2); the mock
  machinery stays shared (Session 11 fills it).
- `cxOn()` becomes true in the French app when `CXF` is loaded and the French
  plan has sections.

### 2. French data layout

- `js/course/fr/plan.js` — the **whole skeleton** of `PLAN-FR.md` §5 via
  `cxDefine`: stages (Spanish names: *Lo básico · Construir oraciones ·
  Oraciones largas · Conversación · Después del B1*), **themes** in place of
  chapters (≈ 20: Sonidos y género · Artículos · Pronombres · Preguntas ·
  Negación · Números · Lugares · Objetos · Tiempos · Preposiciones ·
  Conjunciones · Comparación · Infinitivo · Relativos · Subjuntivo ·
  Condición · Discurso · Voz pasiva · Conversación · Escrito), every section
  with `ses` (the build session of `PLAN-FR.md` §8), `stage`, `level`, `prio`,
  `n` (a generous estimate), `after`, `kind`, `verb` (French sheet ids — read
  `grammar-sheets-fr.js` to assign pr / fp / pc / ip / im / fu / co / pq / ge /
  sj / pv / cp sheets to s0.verbs, s1.pc, s1.im, s1.fu, s1.co, s2.sj, s2.pq,
  s2.cp, s2.ge, s2.pv by level), `book: [[themeId, point]]`.
- `tools/course-fr/inventory.json` — the French "blueprint", **same JSON shape
  as `tools/book/blueprint.json`**: `{ "<theme>": { sections: [points…],
  exercises: [{ id: "<theme>.<n>", section, type, items }] } }`. For every
  lesson, 4–8 planned exercises (types from the German distribution: fill,
  transform, compose, answer, translate, write-own, order …), ending with
  production. This is the target later sessions fill and the coverage counts.
- `tools/course-fr/parity.json` — every German section id (all 73) → French
  ids, or `{ drop: "<reason>" }` (PLAN-FR.md §5's list).
- `fr/index.html` — load `course-fr.js`, `course-de.js`, `course/fr/plan.js`,
  the pilot pack, `course/fr/es.js`, `course-ui.js` in the German file's order.
  Nothing German is loaded in the French app and nothing French in the German.

### 3. Tools with `--lang fr`

`load.mjs`, `validate.mjs`, `session.mjs`, `coverage.mjs`, `sim.mjs`,
`sim-app.mjs`, `t-unit.mjs`, `t-course.mjs`, `en.mjs` (→ `es` for French) take
`--lang fr` (default `de`, so every German command stays as it is). The
French validator checks: format; every item → a real rule; every rule → a
sheet; every answered sentence has its `CX_ES`; every inventory exercise of a
built lesson has a status; `vf` forms agree with the French engine; every
German section is in `parity.json`; `planned` exercises point at a later
session; typical mistakes are caught by the checker (a French list, started
with the pilot's).

### 4. The regression command — `tools/check-all.mjs`

One command that runs, and summarises pass/fail for, everything both apps have:
the German course (validate, t-unit, t-course, t-ux, t-edge, t-fixes ×3,
t-stage1, t-writing, sim, sim-app short), the French course (the same with
`--lang fr`), the verb track (t-french, test-content, test-content-fr,
t-screens, t-buttons, t-ui), `tools/day/run-suite.mjs` (its default set),
quests (`t-quests` with `APP=fr` and without), sync (`test-merge`,
`sim-two-devices`), audio tests (`run.mjs pack games flag say runtime`).
Flags: `--fast` (skip the long sims), `--only de|fr`. Every later session runs
it before pushing. Document it in `tools/course/README.md`.

### 5. The pilot — `js/course/fr/s0-negation.js` (*ne … pas · pas de*)

Mirror the German pilot's depth (1 sheet, 4 rules, ~12 drill sets, two
production sets), all in Spanish explanations, French sentences, A1 words the
French decks have:
- rules: `neg.nepas` (ne … pas around the verb; *n'* before a vowel) ·
  `neg.pasde` (un / une / du / de la / des → **de / d'** after a negation —
  *je n'ai pas de voiture*) · `neg.etre` (but *ce n'est pas un* … with être:
  the article stays) · `neg.inf` (ne pas + infinitive: *ne pas fumer*) — or
  as the sheet needs.
- the sheet: the structure blocks, why (Spanish has one *no*, French wraps
  the verb), the trap (*je ne veux pas du pain* ✗ / *je ne mange pas de
  viande*), a quiz of 5+ drawing 3.
- drills: pick · type · transform (negate the highlighted verb, tiles then
  typed) · compose · answer *Non, …* · translate from Spanish · write.
- typical mistakes as `diag` + validator cases: *je ne pas parle*, *je parle
  pas* (spoken — accepted? decide: accepted at A1 as a soft note, taught in
  s2.oral), *je n'ai pas une voiture*, *je ne veux pas du café*, *ce n'est
  pas de problème*.
- its inventory exercises all get a status; the rest of the inventory stays
  planned with their sessions.

### 6. Light everything that the course feeds

Once `cxOn()` is true in French, check each and fix what is German-only or
English-only: Today's grammar block, the Journey's line, the lesson clock and
pace with the French finish date, 📖 / 🧩 / 📚 screens in Spanish, the usage
log's course column, the learning log's course misses (and their JSON), the
sync of `S.course` and `S.writing` under `gv5_fr` (two-device test), backups.
The ✍️ Writing screen may show "coming" until Session 4 fills prompts.

## Tests

- `node tools/check-all.mjs` — all green; the German part identical to the
  baseline.
- French: `validate.mjs --lang fr`, `t-unit.mjs --lang fr` (a block for the
  French checker: tolerance, elision, à/a choice, question forms, negation
  placement, pronoun placement), `t-course.mjs --lang fr` (the pilot in Today
  and 📖 Curso, a miss names its rule in Spanish, phone + desktop),
  `sim.mjs --app fr --on` with the full skeleton (every rule reaches Known by
  the date), `sim-app.mjs --lang fr --days 45`.
- Progress: the French test profile (`tools/verb-track/profile-fr.js`) and the
  German one load unchanged.

## Voice

Record the pilot's answered sentences, sheet examples and quiz sentences in
French (`extract.mjs --lang fr`, `run_all.py full --langs fr`,
`status.mjs --lang fr --strict`). Note characters in `PLAN-FR.md` §10.

## Done when

PLAN-FR.md §9 holds; the pilot is live in the French app; every German
command's output matches the baseline; `DONE = 1` for French in
`session.mjs`; `PLAN-FR.md` §10 has the Session 1 entry (with the list of
German-specific places routed through `CXF`); pushed, with a test checklist.
