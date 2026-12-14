# PLAN-FR — bringing the French app up to the German app

The agreed plan for closing **every** gap between the French app (`fr/`) and the
German app (`de/`): the course, the voices, the games, the grammar, the screens,
the logs. The German app is the skeleton; the French app gets the same
skeleton, redesigned where French (and a Spanish-speaking learner) need
something different. Written 14 December 2026.

**Every build session starts by reading this file, then its own file in
`plan-fr/`** (`plan-fr/S01-system.md` … `plan-fr/S12-closing.md`). The prompts
to paste are in `plan-fr/PROMPTS.md`. The German plan (`PLAN.md`) stays the
reference for *how* each German piece was built; this file says *what* the
French app gets and why.

---

## 1. Where things stand (audit of 14 Dec 2026)

| Area | German app | French app | Gap |
|---|---|---|---|
| Vocabulary decks | A1 1,001 · A2 959 · B1 2,149 (+ the personal Sammy deck) | A1 835 · A2 778 · B1 2,071 | ~350 A1/A2 words, same topics (decks are parallel, prompts in Spanish) |
| Verb track | 10 tenses, 38 sheets | 12 tenses, 38 sheets (`verb-track-fr.js`, Spanish sheets) | **at par** — only polish |
| 📖 Course (grammar book) | 73 lessons, 6 scenario units, ~335 rules, ~13,000 sentences (`course-de.js`, `course-ui.js`, `js/course/*`) | **none** — `cxOn()` is German-only | **the big gap** |
| ✍️ Writing journal | 30 prompts, themes, saved + synced, listed for Claude | none | full |
| 🎓 Exam + mocks | fide countdown, two mocks a month, readiness | none | full (other exam) |
| Course English glosses | `js/course/en.js` (CX_EN) | — | a Spanish gloss table (CX_ES) |
| Journey "📖 Grammar · x/73", Today's grammar block, usage-log course column, learning-log course misses | yes | none (all gated by `cxOn()`) | lights up with the course |
| Personal Hub link | `hub-summary.js` + `tools/hub/bridge.py` (German tab) | none (`hubOn()` German-only) | decision D4 |
| Voice packs | 70,554 texts (decks, verb forms **A1–B1**, sheets, course) | 18,520 texts (decks, verb forms **A1 only**, idioms) | A2/B1 verb forms, sheet tables/quizzes, course |
| Tap-to-hear / select-to-hear | yes (`sayTapOn()`) | **off** ("left as it is") | full |
| Hints masked while asking (`askHintText`) | yes | off | full |
| Gender clue on a miss (`genderRuleHtml`) | yes | none | French endings rules |
| Word-order rule in 🧱 Builder (`wordOrderRuleHtml`) | yes | none | French rules |
| Games | 17 + verb lab | 15 (🧩 Cases and 🔢 Plurals German-only) | two French replacements + quest |
| Collections "🔢 plurals" tile, Path plural cards | yes | none (no `pl` data) | French plural/agreement equivalent |
| Tests | course, verb track, day, quests, sync, audio | verb track (`t-french`, `test-content-fr`), some `APP=fr` runs | French course tests |

What is **not** a gap: the verb track (already full in French), the Path, SRS,
sync, backup, idioms (96 French vs 80 German), day rollover/travel, quests
(they run with `APP=fr`). The German-only data fixes (`CARD_MOVES`, the freeze
gift of 30 Nov, the Sammy deck) are the German learner's own history: no
French equivalent is needed.

---

## 2. The learner and the goal — decisions

The French app already teaches **a Spanish speaker from México**: the decks'
prompts, the verb sheets and the verb track's screens are in Spanish. The
course follows that.

| # | Decision | Default in this plan | Status |
|---|---|---|---|
| D1 | Language of the course | Explanations, rules, sheets, course screens, glosses **in Spanish** (México) — like `grammar-sheets-fr.js` and `VXF_ES`. App chrome stays as the rest of the French app. | **confirm in Session 1** |
| D2 | Exam and finish date | **DELF B1** (all four skills) as the yardstick; the finish date is the one already set in the French app's plan settings (the course paces to it, as the German one does). | **confirm in Session 1** |
| D3 | Where the sentences live | Everyday life in **France** (Lyon / Paris / Marseille), with the learner's own life as a Mexican (family, food, trips home). Standard French of France, not Québec. | **confirm in Session 1** |
| D4 | Personal Hub | The app side is generalised (a French summary doc, the bridge with `--lang fr`), but the Hub's French tab lives in the `personal-hub` repo — only if asked. | **confirm in Session 2** |
| D5 | Register | *tu* and *vous* both taught (vous first with strangers); spoken French (*on*, dropped *ne*) taught as such at B1. | agreed |

A session that finds a decision still marked *confirm* asks it in one question
before building, then writes the answer in §11.

---

## 3. Principles

1. **German skeleton, French content.** Same engine, same daily loop, same
   lesson clock, same exercise kinds, same validator discipline. The content is
   *re-thought* for French and for a Spanish speaker, never word-for-word
   translated from the German course.
2. **Think like a Spanish speaker.** Lean on what Spanish already gives
   (gender exists, subjuntivo ≈ subjonctif, pretérito/copretérito ≈ passé
   composé/imparfait, *saber/conocer* ≈ *savoir/connaître*), and spend the time
   where Spanish misleads: the subject pronoun is never dropped; partitives
   (*du pain*); *y* and *en*; *lui/leur* (not *le*); no "a personal"
   (*j'aide Marie*); *si j'avais* (never *si j'aurais*); *quand* + futur
   (*cuando llegues* → *quand tu arriveras*); *espérer que* + indicatif;
   *depuis / il y a*; false friends of gender (*le lait, la mer, le nez, la
   dent*); silent letters and nasals.
3. **All content is ours, written in natural French.** Short everyday
   sentences; from five words on, our own. Every right answer's Spanish gloss
   goes in the gloss table.
4. **Production first.** Every lesson ends with at least one production drill
   (build, translate from Spanish, answer, write).
5. **Existing progress is sacred.** Both apps: no word record, verb sheet,
   stage, quest or sync doc is lost or reset. **Decks are append-only** —
   progress is keyed by `deckId_idx`, so a new word goes at the *end* of its
   deck, never in the middle.
6. **The German app never regresses.** The course engine becomes shared: every
   German test stays green in every session. A German behaviour changes only by
   accident never — if a change is needed, it is named in the reply.
7. **Scalable from Session 1.** Session 1 builds the French side of the system
   and the whole French skeleton; later sessions only add data. A lesson not
   built shows as "coming".
8. **No exercise dropped between sessions.** The French inventory (§5) names
   every exercise, the session that builds it, and the validator enforces it,
   exactly as `tools/course/session.mjs` does for the German book.

---

## 4. Architecture — how the French course reuses the German one

The repo's own pattern (`verb-track-fr.js` beside `verb-track.js`) is the model:

```
js/course-fr.js          CXF — the French side: tokenizer, tolerance, word-order checker,
                         verb-engine bridge (grammar-fr.js / verb-track-fr.js VXF), the gloss
                         table hook (CX_ES), Spanish UI strings (CXF_ES), exam = DELF B1.
                         Loaded before course-de.js in fr/index.html only.
js/course-de.js          the engine: asks CXF wherever German and French differ;
                         cxOn() true in French when CXF is loaded. German behaviour unchanged.
js/course-ui.js          the screens: every visible string through cxT() (Spanish via CXF_ES),
                         the "📚 By chapter" screen reads the French themes (📚 Por tema).
js/course/fr/plan.js     the French skeleton (cxDefine: stages, themes, every lesson in order)
js/course/fr/s*-*.js     the content packs (cxPack / cxCover), one per lesson group
js/course/fr/writing.js  the writing journal (themes + prompts, Spanish instructions)
js/course/fr/es.js       CX_ES — the Spanish of every answered sentence
tools/course-fr/inventory.json   the French "blueprint": themes → points → exercises
tools/course/*           the validator, coverage, session, sims, tests — with --lang fr
```

- **The book is replaced by an inventory.** The German course mirrors a book's
  445 exercises; the French one mirrors **our own inventory** of French grammar
  A1 → B1 (+ bonus), written in Session 1 in the *same JSON shape* as
  `tools/book/blueprint.json` (themes in place of chapters, each point with its
  planned exercises: type and item count). So `session.mjs`, `coverage.mjs` and
  the validator work for French with `--lang fr`, and nothing needs uploading.
- **The parity map** (`tools/course-fr/parity.json`): every German section id →
  the French section(s) that carry its idea, or `drop` with the reason. The
  validator checks every German section is listed — this is how "every gap
  bridged" is proved.
- **Storage:** the French app's own keys (`gv5_fr`, its `S.course`,
  `S.writing`, `gv5_fr_writing_<year>`) — the same shapes, synced the same way.
- **Tolerance (French):** a missing accent is a soft slip (as everywhere in the
  app) **except** where it is grammar: *a/à, ou/où, la/là, du/dû, sur/sûr*
  → the verb track's 1/2 choice pattern. Elision (*je ai* → *j'ai*) and
  contractions (*à le* → *au*) are misses with their own rule. Curly or straight
  apostrophes, spaces before ? ! : ; never matter.
- **Word order (French):** pronoun placement (*je le vois, je ne le vois pas, je
  veux le voir, je l'ai vu, donne-le-moi*), negation around the auxiliary,
  adjective position, the three question forms (intonation, *est-ce que*,
  inversion with *-t-*) — several right orders accepted by rule, as in German.

---

## 5. The French skeleton

`M` must · `S` should · `C` could (bonus). **DE** = the German lesson whose
idea it carries (Mirror = same idea; Adapt = same slot, French content;
New = French-only need). Ids keep the German stage prefixes so the engine's
stage logic works unchanged. Order below = the order the learner meets them.

### Stage 0 — A1 · Lo básico (Session 4; the pilot in Session 1)

| id | Lesson | P | DE | Why / Spanish angle |
|---|---|---|---|---|
| s0.sounds | Sonidos y ortografía: letras mudas, nasales, *e* muda, liaison, acentos | S | s0.sounds (Adapt) | spelling ≠ sound is the first shock for a Spanish speaker |
| s0.gender | Género: le / la y las pistas; géneros distintos del español | M | s0.gender (Adapt) | *le lait, la mer, le nez, la dent, le sang, la couleur* |
| s0.art | Artículos: le, la, l', les · un, une, des · elisión | M | s0.art (Adapt) | *des* has no Spanish twin |
| s0.partitif | Partitivos: du, de la, de l', des | M | s0.acc (slot) | *quiero pan* → *je veux du pain* |
| s0.plural | Plural y concordancia del adjetivo; adjetivos antes / después | M | s0.plural (Adapt) | the *-s* you don't hear |
| s0.pron | Pronombres sujeto (¡siempre!), tu / vous, *on* = nosotros, il / elle para cosas | M | s0.pron (Mirror) | Spanish drops the subject; French never |
| s0.cest | C'est / il est · il y a | M | New | *es* and *hay* split three ways |
| s0.q | Preguntas sí/no: entonación, *est-ce que*, inversión | M | s0.v2q (Adapt) | no verb-second; three registers |
| s0.wq | Palabras interrogativas: qui, que / quoi, où, quand, comment, combien, pourquoi, quel | M | s0.wq (Mirror) | |
| **s0.neg** | **ne … pas · pas de** *(Session 1 pilot)* | M | s0.neg (Mirror) | *nicht/kein* ↔ *ne…pas / pas de*: the perfect twin |
| s0.num | Números, hora, fechas (soixante-dix, quatre-vingt-dix, le 1er mai) | M | s0.num (Mirror) | |
| s0.poss | Posesivos y demostrativos: mon / ma / mes, *mon amie*, ce / cet / cette / ces, *le vélo de Paul* | M | s1.poss (moved down: A1 in French) | *su* splits into *son / sa / leur* |
| s0.place | Lugares: à / en / au / aux + ciudades y países, chez, contracciones au / du | M | New | |
| s0.verbs | verb lesson: Présent, Futur proche, Impératif, the passé composé's structure | M | s0.verbs (Mirror) | drills only; sheets stay in the verb track |
| s0.recap | Checkpoint: lo básico | M | s0.recap | |

### Stage 1 — A2 · Construir oraciones (Sessions 5, 6, 7)

| id | Lesson | P | DE | Why / Spanish angle |
|---|---|---|---|---|
| s1.order | Orden: adjetivo tras el nombre, adverbio tras el verbo, *bien / déjà / pas* entre auxiliar y participio | M | s1.front (Adapt) | |
| s1.neg2 | ne … jamais, rien, personne, plus, pas encore, ne … que | M | s1.neg2 (Mirror) | *no…nada* → *ne…rien* (no *pas*) |
| s1.resp | Respuestas y saludos: **si** a una pregunta negativa, moi aussi / moi non plus, volontiers, je vous en prie | M | s1.resp (Mirror) | |
| s1.pc | verb lesson: passé composé complete (être, agreement) | M | s1.pf (Mirror) | |
| s1.cod | Pronombres COD: le, la, l', les — antes del verbo, con infinitivo, en el passé composé | M | s0.accpron + s1.dat (Adapt) | *quiero verlo* → *je veux le voir* |
| s1.coi | Pronombres COI: lui, leur; me, te, nous, vous | M | s1.datpron (Mirror) | *le / les* español → *lui / leur* |
| s1.verbcod | ¿Directo o con à? aider qqn, écouter, attendre, regarder · téléphoner à, plaire à, demander à | M | s1.datverb (Mirror) | no "a personal": *j'aide Marie* |
| s1.codcoi | Contraste: le / la / les vs lui / leur | M | s1.accdat (Mirror, contrast) | |
| s1.yen | *y* y *en* (lugares y cantidades): j'y vais, j'en veux deux | M | New | no Spanish equivalent |
| s1.quel | qui / que / quoi, quel(le)(s), lequel, qu'est-ce que / qu'est-ce qui | M | s1.wer (Mirror) | |
| s1.prep | Preposiciones de lugar: dans, sur, sous, devant, à côté de, en face de, près de | M | s1.accprep + s1.datprep + s1.twoway (merged) | no case to choose |
| s1.time | Contraste: depuis · il y a · pendant · pour · en · dans | M | s1.wowohin (slot, contrast) | *hace* → *il y a* or *depuis* |
| s1.conj | et, mais, ou, donc, car, parce que, quand, si — *que* nunca se omite | M | s1.conj1 + s1.conj2 (merged; no verb-last rule) | |
| s1.modal | pouvoir, vouloir, devoir + infinitivo · il faut · pronombre con modal | M | s1.modal (Mirror) | |
| s1.savoir | savoir vs connaître (y savoir vs pouvoir: *je sais nager*) | M | s1.wissen (Mirror) | *saber / conocer* maps 1:1 |
| s1.refl | Verbos pronominales; en passé composé con être; los que difieren del español | M | s1.refl (Mirror) | *se souvenir de, se marier avec* |
| s1.im | verb lesson: Imparfait | M | s1.pt21 (slot) | |
| s1.pcim | Contraste: passé composé vs imparfait | M | New (contrast) | pretérito / copretérito; *he comido* ≠ always *j'ai mangé* |
| s1.verbprep | Verbo + à / de: penser à, parler de, avoir besoin de, jouer à / de, s'occuper de | M | s1.verbprep (Mirror) | |
| s1.fu | verb lesson: Futur simple | S | s1.fu (Mirror) | |
| s1.comp | Comparativo y superlativo: plus / moins / aussi … que, autant de, meilleur / mieux | M | s1.comp (Mirror) | |
| s1.adv | Adverbios: -ment, bon / bien, mauvais / mal, posición | M | s2.adv (moved up: A2 in French) | |
| s1.adj | Adjetivos: beau / bel / belle, nouveau, vieux; posición que cambia el sentido | M | s1.adj (Adapt: no endings ×3) | |
| s1.inf | Infinitivo: verbo + inf, + à + inf, + de + inf · pour / sans / avant de + inf | M | s1.zu (Mirror) | *zu* ↔ *de/à*: a close twin |
| s1.co | verb lesson: Conditionnel (je voudrais, tu pourrais) | M | s2.k2 (earlier: A2 in French) | |
| s1.tout | tout / tous / toute / toutes, chaque, chacun, quelques, plusieurs | S | New | |
| s1.impron | Imperativo con pronombres: donne-le-moi, ne le fais pas | S | New | |
| s1.recap | Checkpoint: construir oraciones | M | s1.recap | |

### Stage 2 — B1 · Oraciones largas (Sessions 8, 9)

| id | Lesson | P | DE | Why / Spanish angle |
|---|---|---|---|---|
| s2.rel | Relativos: qui, que, où | M | s2.rel (Mirror) | Spanish *que* for both → *qui* or *que* |
| s2.relprep | dont, ce qui / ce que, avec qui, lequel / auquel / duquel | M | s2.relprep (Mirror) | |
| s2.yen | y / en con verbos: j'y pense, j'en parle · à quoi ? de quoi ? · à lui vs y | M | s2.woda (Mirror) | *woran/daran* ↔ *à quoi/y* |
| s2.dpron | Dos pronombres: me le, le lui, y en; con imperativo | M | s1.datpron's "two objects" (moved: B1 in French) | *se lo* → *le lui* |
| s2.sj | verb lesson: Subjonctif | M | — (verb track) | |
| s2.sjuse | ¿Indicativo o subjuntivo? il faut que, vouloir que, emociones, duda · *espérer que* + indicativo · *je pense que* / *je ne pense pas que* | M | New | where Spanish helps and where it misleads |
| s2.conj | bien que, pour que, avant que, jusqu'à ce que (+ subj) · pendant que, parce que, après que (+ ind) · sans que | M | s2.conj3 (Mirror) | *después de que* + subj → *après que* + ind |
| s2.quand | Contraste: quand + futur · si vs quand · lorsque | M | s2.alswenn (Mirror, contrast) | *cuando llegues* → *quand tu arriveras* |
| s2.indq | Preguntas indirectas: si, ce que, ce qui, où — sin inversión | M | s2.indq (Mirror) | |
| s2.disc | Discurso indirecto y concordancia de tiempos: il a dit qu'il viendrait | M | s4.k1 (earlier: B1 in French) | |
| s2.pq | verb lesson: Plus-que-parfait | S | s2.pt2 (Mirror) | |
| s2.cond | Si: si + présent / futur · si + imparfait / conditionnel · comme si | M | s2.cond (Mirror) | **never** *si j'aurais* |
| s2.cp | verb lesson: Conditionnel passé (+ si + plus-que-parfait) | S | s4.k2p (earlier: B1 in French) | |
| s2.ge | verb lesson: Gérondif; participe présent | S | s2.ptadj (slot) | |
| s2.pv | verb lesson: Voix passive | S | s2.pv (Mirror) | |
| s2.on | *on*, se + verbo (ça se mange), se faire + inf | S | s2.man (Mirror) | *se vende* → *ça se vend / on vend* |
| s2.faire | faire + infinitivo, laisser + infinitivo | S | s2.lassen (Mirror) | *je fais réparer ma voiture* |
| s2.modpf | Modales compuestos: j'ai dû, j'aurais dû / pu / voulu, il a fallu | S | s2.modpf (Mirror) | |
| s2.connect | Conectores para escribir: cependant, pourtant, donc, en effet, par contre, d'abord … enfin, à mon avis | M | s2.gen + s2.genprep (slot) | DELF B1 written and oral |
| s2.oral | Francés hablado: *ne* caído, ben, du coup, en fait, quoi, hein | S | s2.part (Adapt) | |
| s2.relief | Énfasis y respuestas cortas: c'est … qui / que, moi, je …; moi si, pas moi | S | s2.short (Mirror) | |
| s2.neg3 | ni … ni, aucun(e), nulle part, ne … plus personne | S | New | |
| s2.indef | quelqu'un, quelque chose (de bon), n'importe qui / quoi / où | S | s2.ndecl (slot) | |
| s2.recap | Checkpoint: oraciones largas | M | s2.recap | |

### Stage 3 — 💬 Conversation (Session 10) — each placed right after the grammar it needs

| id | Unit | P | After | DE |
|---|---|---|---|---|
| s3.greet | Saludos y presentaciones (la bise, tu / vous, se présenter) | M | s1.time | s3.greet |
| s3.way | Pedir el camino y moverse (métro, gare, billet) | M | s1.prep | s3.way + s3.bus |
| s3.food | Café y restaurante (commander, l'addition, la carte / le menu) | M | s1.co | New (French life) |
| s3.shop | Compras y precios (la taille, plus grand, c'est combien) | M | s1.adj | s3.shop |
| s3.health | Médico y farmacia (prendre rendez-vous, j'ai mal à) | S | s1.recap | s3.school (slot) |
| s3.travel | Viaje y hotel: reservar, reclamar | M | s2.cond | s3.travel |
| s3.opinion | Dar tu opinión (DELF B1 oral, parte 3) | M | s2.connect | New (exam) |

### Stage 4 — ✦ Después del B1 · bonus (Session 11)

| id | Lesson | DE |
|---|---|---|
| s4.ps | Passé simple — reconocerlo al leer | s2.pt2's "written past" |
| s4.sjp | Subjonctif passé | New |
| s4.fa | Futur antérieur | s4.fu2 (Mirror) |
| s4.ppacc | Concordancia del participio con avoir (*la lettre que j'ai écrite*) | s4.prefix (slot) |
| s4.nom | Nominalización y registro escrito | s4.ext (Adapt) |
| s4.pvx | Pasiva avanzada: se voir + inf, se laisser, être à + inf | s4.pvx (Mirror) |
| s4.ne | *ne* expletivo y *ne* sin *pas* (registro formal) | New |

**German lessons with no French lesson** (in `parity.json` as `drop`, with the
reason): s0.acc (no cases — its slot goes to the partitives), s1.sep (no
separable verbs), s1.pt21 / s2.pt2's Präteritum drills (French has no
everyday written past of that kind; the imparfait and passé simple carry the
idea), s1.conj2's verb-last rule (French word order doesn't change after
*parce que*), s1.wowohin (*à / en* serve both), s2.gen and s2.genprep (no
genitive: *de* + noun, taught in s0.poss), s2.ndecl (no n-declension),
s4.prefix (no separable prefixes), s3.bus (merged into s3.way), s3.school
(replaced by s3.health + s3.opinion, which the DELF needs).

**Size:** ~15 A1 + ~28 A2 + ~24 B1 lessons + 7 units + 7 bonus ≈ **80
lessons, ~100 sheets** — the same order as the German course. Verb lessons
link the existing French verb sheets and add their drills only.

---

## 6. Exercise kinds and volume

The German kinds unchanged (`pick · type · transform · compose · answer ·
translate · write / open · respond · order`, PLAN.md §7). French specifics:

- **translate** goes **from Spanish** (the learner's language), never English.
- **8–10 items** per drill set; every lesson ends with production; generators
  (`gen: { kind: "conj" … }`) for pure conjugation, using the French engine.
- **Verb forms in sentences** (`vf`) are checked against `grammar-fr.js` /
  `VXF` forms: pr · pc · im · fu · co · fp · pq · cp · sj · ip · ge · pv.
- **Diagnosis** (`diag`): every lesson names its typical Spanish-speaker
  mistakes as detectors and as validator cases (*je suis 20 ans*, *si
  j'aurais*, *je le donne* for *je lui donne*, *j'aide à Marie*, *je veux de
  pain*, *je ne veux pas du pain*, *il est un médecin*, *quand tu arrives* for
  a future, *après qu'il soit*, *je suis allé à la France* …).

---

## 7. The daily loop, the clock, the screens

Identical to the German app (PLAN.md §8–§10): Words · warm-up · sheet · drill ·
review · writing inside the session length; the lesson clock (one lesson at a
time, a break of G study days between, paced to the French finish date − 40
days); test-outs in Stage 0; contrast days; stage checkpoints at 80 %.

Screens: **📖 Curso**, **🧩 Practicar** (Para hoy · Puntos débiles · Mezcla),
**📚 Por tema** (the inventory's themes in place of the book's chapters),
**✍️ Escritura** (A1 · A2 · B1, themes, 🎲), **🎓 Examen** (DELF B1
countdown, two mocks a month, readiness), the Journey's "📖 Gramática · x/N".

---

## 8. Session map — 12 sessions

One session = one new chat. Paste the shared prompt + that session's line
(`plan-fr/PROMPTS.md`). After each session: test in the app, merge its branch
into `main`, bring the issues to the next one. Content sessions (4–11) all
follow `plan-fr/CONTENT-RECIPE.md`; their own files list the lessons, the
rules each must teach and the Spanish-speaker mistakes each must catch.

| # | File | Builds | Depends on |
|---|---|---|---|
| 1 | `plan-fr/S01-system.md` | French course system: CXF adapter, Spanish strings, French skeleton + inventory + parity map, validator/tests with `--lang fr`, **pilot: ne…pas / pas de** | — |
| 2 | `plan-fr/S02-app-parity.md` | Everything outside the course: tap/select-to-hear, hint masking, gender clues, Builder word-order rules, French replacements for 🧩 Cases and 🔢 Plurals, quests, collections, Hub (D4) | 1 (shared French helpers) |
| 3 | `plan-fr/S03-decks-voice.md` | Vocabulary parity (append-only) + voice: A2/B1 verb forms, sheet tables & quizzes, new words | 2 |
| 4 | `plan-fr/S04-stage0.md` | Stage 0 (A1) complete + ✍️ writing journal | 1 |
| 5 | `plan-fr/S05-stage1a.md` | Stage 1A: order, negation II, responses, PC, COD / COI, y / en, quel | 4 |
| 6 | `plan-fr/S06-stage1b.md` | Stage 1B: prepositions, time words, conjunctions, modals, savoir, pronominal, imparfait, PC vs imparfait, verb + à / de | 5 |
| 7 | `plan-fr/S07-stage1c.md` | Stage 1C: futur, comparison, adverbs, adjectives, infinitive, conditionnel, tout, imperative + pronouns, checkpoint | 6 |
| 8 | `plan-fr/S08-stage2a.md` | Stage 2A: relatives ×2, y / en with verbs, two pronouns, subjonctif + its use, conjunctions, quand, indirect questions, reported speech | 7 |
| 9 | `plan-fr/S09-stage2b.md` | Stage 2B: PQP, si-clauses, cond. passé, gérondif, passive, on, faire + inf, modals compound, connectors, spoken French, emphasis, negation III, indefinites, checkpoint | 8 |
| 10 | `plan-fr/S10-conversation.md` | The 7 conversation units | 9 |
| 11 | `plan-fr/S11-bonus-exam.md` | Post-B1 bonus + 🎓 DELF exam screen and mocks + coverage 100 % | 10 |
| 12 | `plan-fr/S12-closing.md` | The closing audit: every gap of §1 checked off, review by independent readers, full test run, voice audit, docs | 11 |

**Voice in every content session (4–11):** the session records what its own
lessons say once answered (`tools/audio`, `--langs fr`), within the month's
character room (guard 900,000; check `tools/audio/state/usage.json` first).
What doesn't fit is listed under §10 for the next month.

---

## 9. Definition of done (every session)

- Every lesson the session builds has its sheet(s), rules, drills, at least one
  production drill, its Spanish glosses, and every inventory exercise of it a
  status (built · generated · skipped with a reason · planned for a later
  session that builds it).
- `node tools/course/validate.mjs --lang fr` and the **French tests** pass.
- **The German regression suite passes unchanged** (`plan-fr/S01-system.md`
  §"The regression command" — Session 1 makes it one command:
  `node tools/check-all.mjs`).
- Existing progress loads unchanged in both apps (the test profiles).
- `DONE` raised in `tools/course/session.mjs --lang fr` to this session.
- §10 (built log) of this file updated: what was built, the numbers, what
  moved, what's left.
- Committed and pushed — **all** changed files together — and the reply says
  exactly what was pushed, what was only local, and gives a short test checklist.

---

## 10. Built log

*(Each session appends its entry here: date, what was built, numbers — lessons,
sheets, rules, drill sets, items — tests run, voice recorded, characters used,
issues left for the next session.)*

### Voice: what's left (French)

*(kept up to date by every session that records)*

---

## 11. Decisions log

- 14 Dec 2026 — Plan written. French course reuses the German engine through a
  French adapter (`js/course-fr.js`, the `verb-track-fr.js` pattern); the book
  is replaced by our own inventory in the blueprint's shape; a parity map proves
  every German lesson is carried or dropped with a reason.
- 14 Dec 2026 — Decks stay append-only (progress keyed by `deckId_idx`).
- 14 Dec 2026 — Pilot lesson: *ne … pas / pas de* (the twin of the German
  pilot *nicht / kein*).
