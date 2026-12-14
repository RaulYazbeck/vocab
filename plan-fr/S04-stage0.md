# Session 4 of 12 — Stage 0 · Lo básico (A1) + the writing journal

Follow `plan-fr/CONTENT-RECIPE.md`. Every Stage 0 lesson opens with a
**test-out** (pass → done, light review; miss → the sheet is scheduled), as in
the German Stage 0.

## Lessons (the pilot *s0.neg* exists since Session 1)

| id | Must teach (rules) | The trap / typical mistakes (→ diag + validator) |
|---|---|---|
| **s0.sounds** (S) | silent final letters (*petit, grand, ils parlent*); nasals *an/en, on, in/un*; *e* muda; *ou* vs *u*; liaison (*les‿amis*) and *h* aspiré; accents é / è / ê / ç and what they do | written *parlent* read as /parlent/; *ou* for *u*; picking the spelling of a heard word — use 🎧 pick items with the voice |
| **s0.gender** (M, 2 sheets) | le / la; endings that predict gender (see Session 2's list); nouns with both forms (*un ami / une amie*); professions | the Spanish false friends: *le lait, la mer, le nez, la dent, le sang, la couleur, le voyage, la fleur, le lit, le miel, la peur*; *la problème* ✗ |
| **s0.art** (M) | le / la / l' / les; un / une / des; elision before vowel and mute *h*; *les* for generalities (*j'aime le café*) | *le école* ✗; dropping the article where Spanish drops it (*j'aime café* ✗); *des* omitted (*j'ai amis* ✗) |
| **s0.partitif** (M, 2 sheets) | du / de la / de l' / des for an uncertain amount; after quantity → *de* (*beaucoup de, un kilo de*); after a negation → *de* (link to s0.neg) | *je veux pain* ✗, *je mange le pain* (meaning "some"), *beaucoup des amis* ✗ |
| **s0.plural** (M, 2 sheets) | the silent *-s*; *-x* (*-eau, -eu*); *-al → -aux*; the adjective agrees in gender and number; most adjectives after the noun, BANGS before | *les chevals* ✗; *une maison grand* ✗; *une rouge voiture* ✗ |
| **s0.pron** (M, 2 sheets) | je, tu, il, elle, on, nous, vous, ils, elles — **never left out**; tu vs vous; *on* = nosotros in speech; *il / elle* for things; *ils* for a mixed group | *Suis mexicain* ✗; *ils* for a group of women ✗; *vous* singular vs plural |
| **s0.cest** (M) | c'est + noun with article / adjective about a thing; il / elle est + adjective, profession without article; il y a | *il est un médecin* ✗ / *c'est médecin* ✗; *il y a* vs *est* (*hay* / *está*) |
| **s0.q** (M, 2 sheets) | intonation; *est-ce que*; inversion with hyphen and *-t-*; questions with a noun subject (*Marie vient-elle ?*) | *Est-ce que tu viens ?* vs *Viens-tu ?* both right; *A il* ✗ → *a-t-il* |
| **s0.wq** (M) | qui, que / quoi, où, quand, comment, combien (de), pourquoi, quel; three positions (*Où tu vas ? · Où est-ce que tu vas ? · Où vas-tu ?*) | *Qu'est-ce que* vs *quoi* at the end; *quel* agreement |
| **s0.num** (M, 2 sheets) | 0–100 and big numbers (*soixante-dix, quatre-vingts, quatre-vingt-dix*); the hour (*il est deux heures et quart*); dates (*le 1er mai*, *le premier*); prices | *quatre-vingt-dix* parts; *deux heure* ✗; *le un mai* ✗ |
| **s0.poss** (M, 2 sheets) | mon / ma / mes …; *mon* before a feminine vowel noun (*mon amie*); *son / sa* agree with the thing, not the owner; *leur / leurs*; *ce / cet / cette / ces*; *de* for the owner (*le vélo de Paul*) | Spanish *su* → *son, sa, ses, leur*; *sa amie* ✗; *ce homme* ✗ → *cet homme* |
| **s0.place** (M) | à + city; en + feminine country / au + masculine / aux + plural; chez + person; à + le = au, de + le = du | *en Mexique* ✗ → *au Mexique*; *à le cinéma* ✗; *chez le médecin* vs *au médecin* |
| **s0.verbs** (M, verb) | drills for the A1 verb sheets (Présent, Futur proche, Impératif, passé composé's structure) — `gs:` rules; `gen` tables | *je suis 20 ans* ✗ (avoir); *je vais à manger* ✗ |
| **s0.recap** (M) | the checkpoint: mixed items across Stage 0, ≥ 80 % moves on, else drills on the weakest rules | — |

## ✍️ The writing journal — `js/course/fr/writing.js`

The German journal's shape (PLAN.md §12 Session 1 follow-up): **≈ 30 prompts**,
themes (one line per level), A1 · A2 · B1, 🎲, a live word count, saved as
written to `S.writing` (French keys), listed in the learning log for Claude to
correct, copy-all, "corrected" ticks. French adaptation:
- instructions in Spanish, starters in French (tap to insert);
- word targets: **A1 40 · A2 80 · B1 160** (DELF B1's essay is 160+ words);
- situations of D3 + DELF-type tasks (a message to a friend, a forum post
  giving an opinion, a complaint email, a story of a trip);
- some prompts tied to lessons (`sec`) so they come after them.
Check the writing days in Today and the ✍️ Escritura screen in Spanish.

## Size guide

≈ 14 lessons, ≈ 24 sheets, ≈ 60 rules, ≈ 110 drill sets — the German Stage 0
had about the same. Quality over count.

**The sheet budget** (audit of 14 Dec 2026): the estimates in `plan.js` are
the budget — the validator holds the whole course at 140 paced sheets
(`plan-fr/CONTENT-RECIPE.md` §3). A lesson marked 2 sheets that fits in one
gives a sheet back to the runway; one that needs 3 takes it from another.

**A Stage 0 day in a Regular session:** a test-out lesson is ≈ 25 questions
(test-out 8 + sheet 3 + drill 14) and comes whole or waits for the next
session (`pathGrammarFit`); while the day's new words take their 30 %, a
Regular session's grammar room is ≈ 21, so the lesson comes once the day's
new words are in — measured on the pilot with the French profile (Regular,
10 new words a day): the **5th Regular session** (or the first Long one).
The German engine does the same (shared code, not changed for French); the
day's plan (≈ 180 right answers ≈ 6 Regular sessions) gets there. Keep
Stage 0 test-outs at 8 and drills ≤ 14 so it doesn't come later still, and
check it: one Stage 0 day played in Regular sessions only gets its lesson
the same day.
