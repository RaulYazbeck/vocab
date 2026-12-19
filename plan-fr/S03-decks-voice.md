# Session 3 of 12 — vocabulary parity and the French voice catch-up

## Goal

The French decks cover what the German decks cover (adapted to a Spanish
speaker in France), and the French voice pack covers what the German one
covers outside the course: every verb form A1–B1, the sheets' tables and
quizzes, every new word.

## Read first

`PLAN-FR.md` §1, §3 (rule 5: **append-only**), `tools/audio/README.md`
(the routine, the monthly guard), `fr/french_decks_*.js` headers,
`js/verb-track-fr.js` `VXF_RETIRE_DECKS` (decks the verb track retired).

## Before building

- `node tools/check-all.mjs` — baseline.
- Check the month's room: `cat tools/audio/state/usage.json` (guard 900,000
  characters a month). Plan the recording to fit; what doesn't goes to
  `PLAN-FR.md` §10 "Voice: what's left".

## Build

### 1. The deck audit — `tools/decks/parity.mjs` (new)

For each level and topic deck (the topics are parallel: `a1_saludos` ↔
Greetings …), list the German words with no French counterpart by meaning
(the English of the German card vs the Spanish of the French card — match by
concept, with a small manual mapping for the misses). Output a report
(`tools/decks/PARITY.md`): per deck, German count, French count, missing
concepts. The gap is ≈ 166 A1, ≈ 181 A2, ≈ 78 B1 words.

### 2. Fill the gaps — append-only

- Add the missing concepts **that matter in French life** at the **end** of
  their deck (never in the middle; never reorder; never delete). Skip what is
  German/Swiss-specific (Swiss institutions, German-only grammar cards like
  "Verbs — Partizip II" which the verb track already covers in French).
  Add French-specific needs a German deck lacks (e.g. *la bise, le
  tabac-presse, la boulangerie* items, *l'addition*).
- Every new card: `en` (Spanish), `fr`, `hint` (Spanish), one example
  `{ fr, en }` with a natural French sentence and its Spanish — the format of
  the deck. Gender visible (*le / la / l'* + the gender for *l'* words as the
  deck does).
- The Path's plan counts the new words: run `tools/course/sim.mjs --app fr`
  and the Path's pace test to show the finish date still holds, and say how
  many words a day the plan now asks.

### 2b. New words and the grammar games (from the Session 2 audit)

Every new noun and adjective goes straight into 🧩 Artículos, 🔢 Concordancia,
the gender clue and Today's plural / agreement repairs — by rule, with no
list to update. What a rule can't know, the session checks by hand:

- **People with one form for both genders** (*le / la journaliste, un / une
  collègue, le / la prof*): add them to `FR_EPICENE` (`grammar-fr.js`), or
  Artículos offers *la* as wrong where it is right too. (-iste is caught by
  rule; liste / piste aren't people.)
- **Nouns with two accepted plurals** (*les ciels / cieux, des idéals /
  idéaux*): add them to `FR_ALT_FORMS` — typed, they count; they're never a
  wrong option.
- **Spanish feminines that take *el*** (*el agua, el ama, el águila*): a new
  gloss of that kind goes into `ES_EL_FEM`, or the gender clue says «Ojo, no
  como en español» where Spanish agrees.
- **Adjectives**: an irregular feminine (-eur → -euse / -rice, -c, -g, -an)
  needs its «femenino: …» in the hint, or Concordancia leaves it out (by
  design). Never an invariable one without «invariable» in the hint.
- **Examples**: natural French names and places (*Hugo, Chloé, Lyon*) — never
  the German deck's (*Jakob, Steffi* were renamed in the audit).
- Run `node tools/verb-track/t-french-parity.mjs`: its content sweep reads
  every Artículos and Concordancia item (no wrong option that is also right,
  every item says why) and fails on the first ambiguous one.
- New adjectives and nouns give new Concordancia frames to record:
  `node tools/audio/runtime.mjs --lang fr` (source `agree`) before the voice
  run below.

### 3. Voice catch-up

- `node tools/audio/runtime.mjs --lang fr --levels a1,a2,b1` (French has
  only `a1` today; German has `a1,a2,b1`) — the verb forms the verb cards,
  🎰 Conjugation Slots and 🧵 Verb Thread say.
- The sheets' tables and quizzes' French sentences (as the German pack has
  them — check `extract.mjs` collects them for French; fix if not).
- Every new deck word and example.
- `extract.mjs --lang fr` → `run_all.py full --langs fr` → `status.mjs --lang fr --strict`
  → `node tools/audio/tests/run.mjs pack games flag say runtime`.
- Listen to `work/samples.html` French clips; fix any text the voice reads
  literally (overrides in `tools/audio/overrides/fr.json`).

## Tests

`node tools/check-all.mjs`; the French test profile loads with every old
record in place (count the records before and after, by key); a two-device
sync with the new words; `status.mjs --lang fr --strict` 100 %.

## Done when

`tools/decks/PARITY.md` shows no gap that matters (every remaining difference
has its reason); the French pack covers decks + verb forms A1–B1 + sheets;
characters used noted; §10 updated; pushed with a checklist.
