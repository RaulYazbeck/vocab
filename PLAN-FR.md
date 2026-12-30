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

## 1. Where things stand (closed 24 Dec 2026)

Every gap of the audit of 14 December 2026 is closed. Feature by feature, with the test that covers each:
`tools/fr-parity/CHECKLIST.md`.

| Area | German app | French app on 14 Dec 2026 | French app now |
|---|---|---|---|
| Vocabulary decks | A1 1,001 · A2 959 · B1 2,149 (+ the personal Sammy deck) | A1 835 · A2 778 · B1 2,071 | **closed** (Session 3): no German card without its French one (`tools/decks/parity.mjs`) |
| Verb track | 10 tenses, 38 sheets | 12 tenses, 38 sheets | at par since the start |
| 📖 Course | 73 lessons (6 of them units), 104 sheets, 359 rules | none | **closed** (Sessions 1, 4–11): 81 lessons (7 of them 💬 units), 104 sheets, 374 rules, 430 / 430 exercises |
| ✍️ Writing | 130 topics | none | **closed** (Sessions 4–11; 60 topics more in Session 12): 131 topics, 40 · 80 · 160 words |
| 🎓 Exam + mocks | fide, two mocks a month | none | **closed** (Session 11): DELF B1, two mocks a month, with their text |
| Glosses of the course | English (CX_EN) | none | **closed**: Spanish (CX_ES), every answered sentence |
| Journey, Today's grammar block, course in the logs | yes | none | **closed** (Session 1) |
| Personal Hub | yes | none | **German only, on purpose** (D4) |
| Voice | every text | decks, A1 verb forms, idioms: 18,520 texts | **closed** (24 Dec 2026): 59,206 of 59,206 texts |
| Tap or select to hear · hints masked · verb form in an old card · gender clue · word-order rule | yes | off or none | **closed** (Session 2) |
| Games | 17 + verb lab | 15 | **closed** (Session 2): 17 + verb lab, with 🧩 Artículos and 🔢 Concordancia |
| Collections, quests, Path | yes | no plurals | **closed** (Session 2) |
| Tests | course, verb track, day, quests, sync, audio | verb track, some runs | **closed**: 127 checks in `check-all`: 54 on the French app, 5 on both |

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
| D1 | Language of the course | Explanations, rules, sheets, course screens, glosses **in Spanish** (México) — like `grammar-sheets-fr.js` and `VXF_ES`. App chrome stays as the rest of the French app. | **confirmed** 14 Dec 2026 (Session 1) |
| D2 | Exam and finish date | **DELF B1** (all four skills) as the yardstick; the finish date is the one already set in the French app's plan settings (the course paces to it, as the German one does). | **confirmed** 14 Dec 2026 (Session 1) |
| D3 | Where the sentences live | Everyday life in **France** (Lyon / Paris / Marseille), with the learner's own life as a Mexican (family, food, trips home). Standard French of France, not Québec. | **confirmed** 14 Dec 2026 (Session 1) |
| D4 | Personal Hub | **No Personal Hub for French yet**: French keeps the same logs (usage report, learning log); nothing of the Hub is built. Full parity minus the Hub. | **confirmed** 19 Dec 2026 (Session 2) |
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
| s0.etre | verb lesson: être, avoir y los verbos de todos los días (aller, faire, venir, vouloir, pouvoir, -er) *(second lesson since 24 Dec 2026: every lesson after it uses them)* | M | s0.verbs (Mirror, its first half) | *ser / estar* are one verb; *tener hambre* is *avoir faim* |
| s0.gender | Género: le / la y las pistas; géneros distintos del español | M | s0.gender (Adapt) | *le lait, la mer, le nez, la dent, le sang, la couleur* |
| s0.art | Artículos: le, la, l', les · un, une, des · elisión | M | s0.art (Adapt) | *des* has no Spanish twin |
| s0.partitif | Partitivos: du, de la, de l', des | M | s0.acc (slot) | *quiero pan* → *je veux du pain* |
| s0.plural | Plural y concordancia del adjetivo; adjetivos antes / después | M | s0.plural (Adapt) | the *-s* you don't hear |
| s0.pron | Pronombres sujeto (¡siempre!), tu / vous, *on* = nosotros, il / elle para cosas · *avec moi, pour lui* | M | s0.pron (Mirror) | Spanish drops the subject; French never |
| s0.cest | C'est / il est · il y a | M | New | *es* and *hay* split three ways |
| s0.q | Preguntas sí/no: entonación, *est-ce que*, inversión | M | s0.v2q (Adapt) | no verb-second; three registers |
| s0.wq | Palabras interrogativas: qui, que / quoi, où, quand, comment, combien, pourquoi, quel | M | s0.wq (Mirror) | |
| **s0.neg** | **ne … pas · pas de** *(Session 1 pilot)* | M | s0.neg (Mirror) | *nicht/kein* ↔ *ne…pas / pas de*: the perfect twin |
| s0.num | Números, hora, fechas (soixante-dix, quatre-vingt-dix, le 1er mai) | M | s0.num (Mirror) | |
| s0.poss | Posesivos y demostrativos: mon / ma / mes, *mon amie*, ce / cet / cette / ces, *le vélo de Paul* | M | s1.poss (moved down: A1 in French) | *su* splits into *son / sa / leur* |
| s0.place | Lugares: à / en / au / aux + ciudades y países, chez, contracciones au / du | M | New | |
| s0.verbs | verb lesson: the other présents, Futur proche, Impératif, the passé composé's structure | M | s0.verbs (Mirror) | drills only; sheets stay in the verb track |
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
| s1.adv | Adverbios: -ment, bon / bien, mauvais / mal, posición | M | s2.adv (moved up: A2 in French) | |
| s1.comp | Comparativo y superlativo: plus / moins / aussi … que, autant de, meilleur / mieux | M | s1.comp (Mirror) | |
| s1.adj | Adjetivos: beau / bel / belle, nouveau, vieux; posición que cambia el sentido | M | s1.adj (Adapt: no endings ×3) | |
| s1.inf | Infinitivo: verbo + inf, + à + inf, + de + inf · pour / sans / avant de + inf | M | s1.zu (Mirror) | *zu* ↔ *de/à*: a close twin |
| s1.co | verb lesson: Conditionnel (je voudrais, tu pourrais) | M | s2.k2 (earlier: A2 in French) | |
| s1.tout | tout / tous / toute / toutes, chaque, chacun, quelques, plusieurs | S | New | |
| s1.impron | Imperativo con pronombres: donne-le-moi, ne le fais pas | S | New | |
| s1.recap | Checkpoint: construir oraciones | M | s1.recap | |

### Stage 2 — B1 · Oraciones largas (Sessions 8, 9)

| id | Lesson | P | DE | Why / Spanish angle |
|---|---|---|---|---|
| s2.rel | Relativos: qui, que, où · celui, celle, le mien | M | s2.rel (Mirror) | Spanish *que* for both → *qui* or *que* |
| s2.relprep | dont, ce qui / ce que, avec qui, lequel / auquel / duquel | M | s2.relprep (Mirror) | |
| s2.yen | y / en con verbos: j'y pense, j'en parle · à quoi ? de quoi ? · à lui vs y | M | s2.woda (Mirror) | *woran/daran* ↔ *à quoi/y* |
| s2.dpron | Dos pronombres: me le, le lui, y en; con imperativo | M | s1.datpron's "two objects" (moved: B1 in French) | *se lo* → *le lui* |
| s2.sj | verb lesson: Subjonctif | M | — (verb track) | |
| s2.sjuse | ¿Indicativo o subjuntivo? il faut que, vouloir que, emociones, duda · *espérer que* + indicativo · *je pense que* / *je ne pense pas que* | M | New | where Spanish helps and where it misleads |
| s2.conj | bien que, pour que, avant que, jusqu'à ce que (+ subj) · au cas où (+ conditionnel) · pendant que, parce que, après que (+ ind) · sans que | M | s2.conj3 (Mirror) | *después de que* + subj → *après que* + ind |
| s2.quand | Contraste: quand + futur · si vs quand · lorsque | M | s2.alswenn (Mirror, contrast) | *cuando llegues* → *quand tu arriveras* |
| s2.indq | Preguntas indirectas: si, ce que, ce qui, où — sin inversión | M | s2.indq (Mirror) | |
| s2.pq | verb lesson: Plus-que-parfait | S | s2.pt2 (Mirror) | |
| s2.disc | Discurso indirecto y concordancia de tiempos: il a dit qu'il viendrait | M | s4.k1 (earlier: B1 in French) | |
| s2.cond | Si: si + présent / futur · si + imparfait / conditionnel · comme si | M | s2.cond (Mirror) | **never** *si j'aurais* |
| s2.cp | verb lesson: Conditionnel passé (+ si + plus-que-parfait) | S | s4.k2p (earlier: B1 in French) | |
| s2.ge | verb lesson: Gérondif; participe présent | S | s2.ptadj (slot) | |
| s2.pv | verb lesson: Voix passive | S | s2.pv (Mirror) | |
| s2.on | *on*, se + verbo (ça se mange), se faire + inf | S | s2.man (Mirror) | *se vende* → *ça se vend / on vend* |
| s2.faire | faire + infinitivo, laisser + infinitivo | S | s2.lassen (Mirror) | *je fais réparer ma voiture* |
| s2.modpf | Modales compuestos: j'ai dû, j'aurais dû / pu / voulu, il a fallu | S | s2.modpf (Mirror) | |
| s2.connect | Conectores para escribir: cependant, pourtant, donc, en effet, par contre, d'abord … enfin, à mon avis · malgré, si … que, non seulement … mais aussi | M | s2.gen + s2.genprep (slot) | DELF B1 written and oral |
| s2.oral | Francés hablado: *ne* caído, ben, du coup, en fait, quoi, hein | S | s2.part (Adapt) | |
| s2.relief | Énfasis y respuestas cortas: c'est … qui / que, moi, je …; moi si, pas moi | S | s2.short (Mirror) | |
| s2.neg3 | ni … ni (y soit … soit), aucun(e), nulle part, ne … plus personne | S | New | |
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
  `VXF` forms: pr · pc · im · fu · co · fp · pq · cp · sj · ip · ge · pv · fa · sp.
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

**Pacing — the runway (audit of 14 Dec 2026).** The French course starts on
14 Dec 2026 with **204 days** to its target (6 Jul 2027 = 15 Aug − 40) for
**140 paced sheets** since 24 Dec 2026 (139 at that audit; 75 Must/Should lessons: their estimates, the pilot's
real sheet, the verb lessons' verb sheets, 3 checkpoints): a break of
**G = 0.9** study day after each lesson — status 🟠 *justo* from day one. The
German course had 261 days for 132 (G = 2.1). Same engine, same clock: it
adapts to my rhythm (`cxAttend`: the share of days I opened the app over 4
weeks scales the days left), to my date (G recomputed every day from it), and
when behind it brings a second sheet every other day and lets Should lessons
give way. What the French runway holds (`sim.mjs --app fr --on`, 3 seeds each):

| My rhythm | Every lesson done | Rules 🌳 Known by 15 Aug |
|---|---|---|
| every day · 20 % · 30 % · 35 % of days skipped | 2–5 Jul ✓ (target 6 Jul) | all |
| 40–45 % skipped | 10 Jul – 7 Aug | 85–99 % |
| half the days skipped | 8–9 Aug, or 69/74 lessons | 81–85 % |
| a 30-day break in December | ✓ on target | all |
| a 45-day break in spring | 22–25 Jul (3 weeks before the exam) | 99–100 % |

Full matrix: **39/54** at that audit, **41/54** at Session 5, **40/54** at Session 6 (chance: §10), **42/54** at Sessions 7, 8 and 9, **43/54** at Session 10, **42/54** at Sessions 11 and 12 (chance, measured: §10) (German 54/54); the misses are the rows above plus
«starts 5 / 6.5 months late», which from a 14 Dec start leave 54 / 4 days for
139 sheets (German's absolute dates, not a French case). **So:** keep the app
open about two days in three and the course lands on time; less and it still
ends before the exam, with fewer rules Known. To keep it so, the content
sessions hold the paced sheets at **146 at most** (140 until 24 Dec 2026; `CXF_SHEET_BUDGET`,
checked by the validator — `plan-fr/CONTENT-RECIPE.md` §3). If the runway must
grow, the levers (each a decision for §11, none taken): a later finish date;
`CX_LAG` 40 → 30 days for French (+10 days, less exam-prep margin); more
lessons as Should (they give way when behind) or Could (after B1).

Screens: **📖 Curso**, **🧩 Practicar** (Para hoy · Puntos débiles · Mezcla),
**📚 Por tema** (the inventory's themes in place of the book's chapters),
**✍️ Escritura** (A1 · A2 · B1, themes, 🎲), **🎓 Examen** (DELF B1
countdown, two mocks a month — 20 questions and then a text with its checklist —,
readiness), the Journey's "📖 Gramática · x/N".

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

### Session 1 — 14 Dec 2026 · the French course system, piloted on *ne … pas · pas de*

**Branch.** Built on `claude/confident-curie-elz462`, fast-forwarded first to the
plan commit (`727b22c`, the plan branch, not yet in `main`).

**Built.**
- `js/course-fr.js` (**CXF**, loaded before `course-de.js` in `fr/index.html`
  only): the French tokenizer and text keys; tolerance (accents soft except the
  grammar pairs *a/à, ou/où, la/là, du/dû, sur/sûr* → the 1/2 choice in Spanish;
  curly apostrophes, spaces before `? ! : ;`; a missing apostrophe and a hyphen
  slip are soft notes; elision misses — *je ai, le ami* — are real misses with
  their rule); spoken *ne* (*j'ai pas de voiture* right at A1 with the note
  «así se dice al hablar; por escrito lleva «ne»» — only around a conjugated
  verb: *ne pas* + infinitive keeps its *ne*); the word orders (question forms:
  intonation · est-ce que · inversion; a time phrase first or last); the verb
  bridge to `verb-track-fr.js`; Spanish-vs-French detection (what is said, what
  is a gloss); the exam switch (`CXF_EXAM`: DELF B1, mocks and the 🎓 screen off
  until Session 11); `CXF_ES` — every course screen string in Spanish
  (**253 keys**, 0 missing: `tools/course-fr/strings.mjs` reads them from the
  code, the label tables and placeholders included).
- `js/course/fr/plan.js`: the whole skeleton — **5 stages** (Lo básico ·
  Construir oraciones · Oraciones largas · Conversación · Después del B1),
  **20 themes**, **81 lessons**, each with its session, stage, level, priority,
  `after`, kind and inventory points; the 38 French verb sheets assigned once to
  the 10 verb lessons.
- `tools/course-fr/inventory.json`: **430 exercises** of our own (4–8 a lesson,
  each lesson ending in production), in the blueprint's shape.
  `tools/course-fr/parity.json`: all **73** German lessons → French ids, **11**
  dropped with their reason and slot (Akkusativ, separable verbs, Präteritum
  2/1, wo/wohin, Perfekt 2, bus/school scenarios, Genitiv ×2, n-declension,
  prefixes).
- The pilot `js/course/fr/s0-negation.js` (*ne … pas · pas de*, s0.neg, Session 1
  in the skeleton): **1 sheet** (cxf.neg1: structure, why, a table of 5 rows, 5
  examples, the trap, **13 quiz questions**), **4 rules** (ne … pas, pas de,
  with être the article stays, ne pas + infinitive), **9 diagnoses** (the
  Spanish speaker's mistakes: *pas un/du*, *pas de la*, a missing *ne*/*pas*,
  *ne* or *pas* misplaced …), **12 drill sets / 118 items** (pick, type,
  transform, answer, two verbs, «¿Cuál está bien?», «Corrige el error» — marked
  `fix`, its wrong sentences never said —, compose, translate from Spanish,
  write 8), its exercises 5.1–5.8 covered; **101 Spanish glosses**
  (`js/course/fr/es.js`, `CX_ES`).
- Tools with `--lang fr` (German default unchanged): `load`, `validate` (→
  `tools/course-fr/validate-fr.mjs`), `t-unit` (→ `t-unit-fr.mjs`), `t-course`
  (→ `t-course-fr.mjs`), `session` (`DONE_FR = 1`), `coverage` (→
  `tools/course-fr/COVERAGE.md`: 8 of 430 covered, the rest waiting for
  Sessions 4–11), `en` (→ es.js), `sim --app fr --on`, `sim-app --lang fr`,
  `sync/sim-two-devices` (`APP=fr`). **`tools/check-all.mjs`**: one command for
  both apps (`--fast`, `--only de|fr`, `--list`, `--compare`), documented in
  `tools/course/README.md`.
- Lit up in French by the course: Today's grammar block («📖 Gramática: ne … pas ·
  pas de — en tu sesión»), the Journey's course line, the clock and pace, 📖
  Curso / 🧩 / 📚 Por tema in Spanish, the usage log's course line, the learning
  log's course misses, `S.course` and `S.writing` saved and synced under
  `gv5_fr` and in backups. ✍️ Writing opens (no French prompts until Session 4).
  The French grammar sheets' quizzes now say their right sentence after an
  answer, as the German ones do.

**German-specific places routed through CXF** (German behaviour the default;
63 `CX_FR` branches: 48 in `course-de.js`, 15 in `course-ui.js`):
letters and capitals (`CX_LET`, `CX_UPC`, `CX_LOW_START`, `CX_UP_START` →
`CXF.let`/`up`); tokens and text keys (`cxToks`, `cxWords`, `cxStrict`,
`cxLoose` → `toks`/`words`/`strict`/`loose`); the grammar words a slip in is a
mistake (`CX_GRAMMAR_TOK` → `grammarTok`); ending slips and stems (`endingSlip`,
`stem`); a small first word in the tiles (`smallStart`); the umlaut 1/2 choice
→ accent pairs (`choice`, `extraAccent`; `vxUmlautAsk` takes the box's
question, line and hint); soft notes (`soft`: accent, hyphen, apostrophe,
spoken); spoken *ne* (`spokenNe`); the elision message (`elision`); the V2 /
time / *es gibt* word orders (`orders`); a word given in place (`placeGiven`);
English detection → Spanish (`cxEnglish` → `foreign`); German-ish → French-ish
(`cxGermanish` → `frenchish`); what is said (`cxSayClean` joins elided words;
`sayLabel`, `tensePart`, `quizNotSaid`); the verb bridge (`genForm`, `genQ`,
`genSay`, `genPersons`, `namePersons`); noun genders (`genderName`); glosses
(`CX_EN` → `CX_ES`, the 🇲🇽 flag, «Non, …»); language names and the date
locale (`lang`, `langName`, `locale`); every screen string (`cxT` → `CXF_ES`);
the exam and mocks (`exam`: the ☰ row, the route, the Today line).

**Tests.** French: `validate --lang fr` 8,243 passed · `t-unit --lang fr` 77
passed · `t-course --lang fr` all passed (phone + desktop; run 3× in a row) ·
`sim --app fr --on` passed (81 lessons, the last on 2027-07-05 for a 2027-07-06
target, every rule Known) · `sim-app --lang fr --days 45` passed ·
`APP=fr sim-two-devices` 25 passed. German: validate 107,048 passed (was
107,034: one name-once check per new global, and its «French app loads nothing
of the course» check became two — «the French app loads none of the German
packs», «the German app loads nothing of the French course»); t-unit 945;
`session.mjs` output byte-identical; `en.mjs` 7,330/7,330; the German runtime
phrase list identical to before.
**`node tools/check-all.mjs`** (35 checks): **same pass / fail as the baseline**
taken before any change — 32 passed, the 5 French checks new and green; the 3
reds are the pre-existing ones below, failing the same way. (Counts that differ
run to run by their random draws, also on the plan commit: `vt.test-content`
26,437–26,511, `vt.test-content-fr` 47,853–47,935, `vt.t-buttons` 192–194 —
0 failed in every run. `sync.sim-two-devices` 126, one more than the baseline:
the new «writing docs are the app's own» check.)

**Voice.** 426 new French clips, **9,078 characters** (December: 11,044 of the
900,000 guard): the pilot's sentences, its sheet and quiz, and the French
grammar-sheet quiz sentences the course engine now says. `status.mjs --lang fr
--strict`: 18,946/18,946 (100 %).

**Issues left.**
- Pre-existing reds, unchanged (also on the plan commit): German `t-course`
  ×2 (its «learning log» link assertion vs the Hub), `quests.t-quests` (seed 3
  set 4, `b_ledger` still open), `audio.tests` (the German `runtime.tsv` is
  behind the verb track: +107 −3 — a German recording run, not French work).
- Writing prompts in French: Session 4. The exam and mocks: Session 11.
- The French sheet quizzes have no Spanish gloss under their sentence yet
  (`CX_ES` holds the course's own); the sessions that build each lesson add
  them.

### Session 1 audit — 14 Dec 2026 · content, screens, logs, tracking, pacing, edge cases

A second pass over Session 1, before Session 2 (asked: verify content and
scalability, simulations and edge cases, style, logs, tracking, drills,
pacing to my rhythm and date). What it found and what changed:

**Bugs fixed.**
- **English on the Spanish screens:** dates («18 Jan 2027», «6 Jul 2027») —
  now `cxShortDate()` (course-de.js): the app's format in German, es-MX in
  French («18 ene 2027»); every course screen's `fmtShortDate` goes through
  it. The sheet's chip «📖 Course · Lo básico» → «📖 Curso · …»
  (grammar-ui.js, `cxT`). The runner's placeholders «the whole sentence…» /
  «the missing word…» → «la oración completa…» / «la palabra que falta…».
  `strings.mjs` now also reads grammar-ui.js and the `ph` placeholder picked
  into a variable (255 keys, 0 missing); `t-course-fr` now checks the sheet's
  steps (words and dates) and the placeholders (attributes: the text checks
  never saw them).
- **Two prompts that are odd French** (said aloud by the transform drill):
  «J'espère être en retard» → «Je promets de rentrer tard» (→ *Je promets de
  ne pas rentrer tard*); «Il essaie de trop manger» → «Il essaie de penser au
  travail» (→ *Il essaie de ne pas penser au travail*); their Spanish and
  voice (4 clips, 130 characters).
- **Simulators:** `sim-app` failed a French 150-day run on two checks that
  were wrong, not the app: «the day fits in Regular but Long brings more»
  (a lesson bigger than Regular's room left waits whole for the next session
  — designed, `pathGrammarFit`; the check now fails only when what Long adds
  would have fit), and «the usage report's sentence line doesn't say 0» (the
  report has no line when there were none). German results unchanged.

**New checks.** `tools/course-fr/t-edge-fr.mjs` (`fr.t-edge` in check-all;
36 checks now): the real keyboard, «Casi» and a double Enter, ✕ mid-test-out
and resume, HTML typed into an answer, a damaged `S.course`, 👵 Grandma and
🗣️ Speak, the sheet passed on another device, the day rolling over
mid-drill, a peek and back, **a day of Regular sessions only** (the lesson
comes whole the same day: session 5 on the French profile). The validator's
**sheet budget** (§7): ≤ 146 paced sheets, a break ≥ 0.75 at the start (≤ 140 and ≥ 0.85 until 24 Dec 2026).

**Verified, nothing to change.**
- *Content:* the pilot's French (agreement, elision, *ne* placement, *pas de*
  vs *pas un* with *être*), its Spanish (natural Mexican: «¿No vas a trabajar
  hoy en la noche?»), the diag messages, the accepted answers.
- *Style:* phone 390 px screenshots of 📖 Curso, the lesson, the sheet, every
  drill kind right and wrong, 🧩 Practicar, 📚 Por tema, Today, the Journey —
  the German app's look, no new chrome, nothing cut off. The app's own chrome
  (Today, Journey, Quick / Regular / Long) stays English by D1.
- *Logs:* a 150-day French app run (`sim-app --lang fr --days 150 --skip 0.2
  --mix 0.3`, 1,001 sessions, 28,509 answers, 3,063 course answers): the
  usage log's course line, ✍️ texts and words, mix-ups, bonus rounds and the
  learning log's course misses agree with what was done every 10 days; the
  state survives JSON and the cloud docs; no word record lost.
- *Tracking:* the course's answers count in the quests and today's plan, XP
  grows, the rules enter review (`cx_neg.*`) and come back the next day, the
  Journey's «📖 Gramática 1/81 · 🟠 justo» and its 📖 days, 🧩 Practicar's
  «Para hoy» count, a backup and gv5_fr carry `S.course`.
- *Drills:* tiles → typed (⌨️), pick, order, place, write; a miss shows the
  answer, what I wrote, why and the rule in Spanish, its sheet a tap away,
  and comes back once at the end; the counter never grows.
- *Rhythm and date:* §7's table (the clock adapts; the French runway is half
  the German one).

**Found, for later sessions.**
- The runway (§7): the sheet budget for Sessions 4–11, the levers if it must
  grow (a decision, none taken).
- A verb form asked in an old card's sentence is German-only today
  (`vxWithSentence` opts out in French) → Session 2, item 10.
- The readiness verdict and the exam row are English (hidden in French until
  Session 11) → `S11-bonus-exam.md`; the Hub summary's exam block →
  `S02-app-parity.md` item 9.
- A Stage 0 test-out lesson comes in the day's 5th Regular session (shared
  engine, as in German) → `S04-stage0.md`.

**Tests.** `node tools/check-all.mjs`: 33 / 36 passed — every French check
green (`fr.validate` 8,244 · `fr.t-unit` 77 · `fr.t-course` · `fr.t-edge` ·
`fr.sim` · `fr.sim-app` · `vt.test-content-fr` 47,926 · `day.t-travel-fr` 135 ·
`quests.t-quests-fr` · `sync.sim-two-devices-fr` 25); the 3 reds are the
pre-existing ones of Session 1, failing the same way (`de.t-course` ×2,
`quests.t-quests` seed 3 set 4, `audio.tests` the German `runtime.tsv`).
German: `de.validate` 107,049 (one more than Session 1: the new
`cxShortDate` declared once), `de.t-unit` 945, `de.t-edge`, `de.sim-app`, the
rest as before. `sim.mjs --app fr --on --matrix` 39/54 (§7; German 54/54).
A 150-day French app run (`sim-app --lang fr --days 150 --skip 0.2 --mix
0.3`, 981 sessions, 27,574 answers, 3,048 course answers): logs, state,
cloud docs, lengths and the writing plan all agree; one miss — on one day a
19-question session offered no bonus round (want 1). Cause, by reading
`buildPathQueue` (path.js, shared): a bonus round is placed after the card
where the count reaches its mark, never after the session's last card — so
when the last card is a big course drill that crosses the mark (5 word
cards + a 14-question drill), the session's one bonus round is dropped. The
German app has the same code; not changed here (the German app must not
change) → Session 2 fixes it for both apps (decided: §11).

### Session 2 — 19 Dec 2026 · everything outside the course (`plan-fr/S02-app-parity.md`)

**Branch.** `claude/amazing-galileo-mm3vuf`, on top of Session 1 and its audit
(§10 had both entries). D4 asked first: **no Personal Hub for French yet** —
the same logs, full parity minus the Hub (§2, §11).

**Built** (shared files, each French branch behind `IS_FRENCH_APP` / `GR_DE`;
the German paths untouched unless said).
1. **Tap / select to hear** in French (`ui-helpers.js` `sayTapOn`,
   `saySelectionOk`): French text plays on a tap; a selection is said only when
   it reads as French (`CXF.frenchish`) — the Spanish prompts and glosses never.
2. **Hint mask** (`hint.js` `askHintTextFr`): the asked word, its stem and a
   verb's forms after a subject are hidden; Spanish words (accents, -o/-os), the
   gender label before «:», gapped cues and the Spanish meaning stay. 304 French
   hints change; each read.
3. **Gender clue** (`grammar-fr.js` §4, through `genderRuleHtml`): Spanish
   ending rules (-tion, -ance/-ence, -ette, -ure, -té, -ée, -ie, -ade → f;
   -isme, -ment, -age, -eau, -oir, -ier, -eil/-ail → m), their exceptions
   (*la plage*, *l'eau*, *le musée*…), and «🇲🇽 Ojo, no como en español» when the
   Spanish noun has the other gender (*le lait* / *la leche*). 390 of 1,461
   nouns get a rule, 249 the Spanish note. Shown in 🎨 Le · La, True/False,
   the cloze's article trap, 🧩 Artículos and Today's typed article miss.
4. **Builder word order** (`grammar-fr.js` §5 `frWordOrderRuleHtml`, in
   Spanish): inversion / est-ce que, an imperative's hyphenated pronoun, ne … pas
   (round the auxiliary, before an infinitive), il y a, object pronouns / y / en
   before the verb (before the infinitive after a modal), a short adverb between
   auxiliary and participle, adjectives before the noun (BAGS), questions. And
   the Builder's grammar decoy tile in French: the other gender of a pure
   determiner (*une* for *un*, *ma* for *mon* — never *le/la*, pronouns too).
5. **🧩 Artículos** (`game-articles.js`, game id `cases`): the article the
   sentence needs — definite, indefinite, partitive, *à + le = au*, *de* after a
   negation or a quantity — 1,163 items (def 950 · indef 89 · à 80 · partitive 33
   · de 11), the right form computed by rule and checked against the sentence.
   Gold decoy *à le* / *de le*; typed ranks; each answer says why, in Spanish.
6. **🔢 Concordancia** (`game-agreement.js`, game id `plural`): 72 nouns'
   plurals (-al → -aux, -eau → -eaux, *œil → yeux*…; never a form the deck
   contradicts) and 207 adjectives in *Elle est · Ils sont · Elles sont* frames
   (`frAdjForms`: -eux, -if, doubling, -er → -ère, the irregulars; a deck's
   «femenino:» hint wins). Same ids as the German games, so the quests
   (`c_plural`, `b_plural`), bonus unlocks, difficulty and miss types apply as
   they are; titles in French.
7. **Collections**: «🔢 plurals & agreements of N»; **Today** asks a noun's
   plural as *les …* (`pathHasPlural` no longer German-only; accent slip =
   near miss) with the -aux / -s rule on the answer.
8. **Learning log**: a plural typed for the singular is logged as *plural*;
   new type *agreement* (adjective); French labels (articles, accents, word
   order); «Plurals I get wrong: … → les …» and «Adjective agreement I get
   wrong»; «ARTICLES & GRAMMAR (right/total)».
9. **No Hub** (D4): `hub-summary.js` stays German-only; nothing built.
10. **A verb exercise in an old card's sentence** in French
    (`verb-track.js` `vxSentenceBank` / `vxSentenceGap` / `vxSentenceFits`,
    `vxfSentSubject`): elision and hyphen split (*J'___ un café.*), the
    sentence's own subject decides the person (*je* / *il mange* share a form;
    a noun subject keeps the card's person), the whole sentence typed back is
    accepted (`vxGapTries`), and the sentence is what is said (`vxSayText`).
    603 of 613 retired cards' sentences are reachable; the 10 left are
    agreeing participles (*Elle est partie*) or a plural noun subject on an
    *il* card — never asked with a wrong person. `sim-app --lang fr --mix 0.3`:
    «verb cards in a sentence 158 (158 take their form)» (it was 0).
11. **The bonus-round edge, both apps** (`path.js` `pathPlaceBonus`): a mark
    that the session's last card crosses (a big course drill) now goes before
    that card and its sheet; a one-question last card keeps the old rule.
    **The sweep**, each decided (§11): `game-builder` decoy → French; the cloze's
    case/verb second step, `czFormIndex`, the conjugation game's whole-form
    rebuild, `germanPluralNoun`, the capital-letter slip, `CARD_MOVES`, the
    freeze gift → German-only on purpose.

**Tests.** New `tools/verb-track/t-french-parity.mjs` (27 checks, in
`check-all` as `vt.t-french-parity`); `tools/audio/tests/test_say.mjs` §6
flipped from «no tap-to-hear in French» to «French yes, Spanish never»
(38/38); `tools/day/t-bonus.mjs` + 2 checks for the edge (13/13).
French: `t-gamematrix` APP=fr 97 + 98 passed, 0 failed (every game × rank, twists, bonus, runs, rank-ups; Artículos and Concordancia reach 3★), `t-gamesweep` APP=fr 34 ✓ / 0
failed, `t-sounds` APP=fr 39/39, `t-screens` APP=fr phone + desktop 0 issues,
`t-quests` APP=fr passed, `sim-app --lang fr --mix 0.3` passed.
`node tools/check-all.mjs`: 34 / 37 passed (one check more: `vt.t-french-parity`);
the 3 reds are the baseline's, failing identically (`de.t-course` «saved: good
job» ×2, `quests.t-quests` seed 3 set 5, `audio.tests` the German
`runtime.tsv`, whose `--dry` list is byte-for-byte the baseline's). Baseline
taken first on a clean checkout of this branch: 33 / 36, the same 3 reds.
**German tests that moved:** none in result. Counts: `de.validate` 107,049 →
107,090 and `fr.validate` 8,244 → 8,304 — its «each name declared once» check
runs once per top-level name, and this session added 41 names to the scripts
the German app loads (`grammar-fr.js` is loaded there, its new sections stay
behind `GR_FR`) and 60 to the French app's. `vt.test-content` (26,473),
`vt.test-content-fr` (47,881) and `vt.t-buttons` (193) draw at random: the
clean baseline gives 26,394–26,472, 47,795–47,978 and 192–193 run to run.
German game sweep and German `t-gamematrix` (plural, builder, cases, gender,
truefalse, cloze) run on the baseline and on this tree side by side: 34 ✓ = 34 ✓,
64 / 64 = 64 / 64. `t-bonus` gains its 2 checks for the edge (13 / 13). The
only behaviour change in German is the approved one: a session whose last
card is a big drill crossing a bonus mark now gets its round.

**Voice.** `runtime.mjs` has a new source, `agree` (the Concordancia frames
and *les …* plurals): 638 phrases, 11,589 characters, recorded (Chirp 3 HD
Aoede); December now 22,799 of 900,000. 2 of 70 shards changed (3.8 MB for a
phone that has the pack). `status.mjs --lang fr --strict`: 19,584 / 19,584.
The verb sentences (item 10) are deck sentences, already recorded.

**Left for later.** Nothing of the session's list. The Hub (D4) if the learner
asks one day; A2/B1 French verb forms in the voice pack stay Session 3's.

### Session 2 audit — 19 Dec 2026 · content, tracking, logs, drills, style, scale

A second pass over Session 2 before Session 3 (asked: verify content and
scalability, simulations and edge cases, style and crowding, logs, tracking,
the drills and their integration). Every Artículos item (1,160), every
Concordancia noun (72) and adjective (207, 585 frames), the gender clue of
all 1,461 nouns and the 313 verb-in-sentence gaps were read or swept.

**Bugs fixed.**
- **Artículos offered a right answer as wrong** in two cases. A noun whose
  plural is the same (*le bras, le concours, le prix*: 39 items such as
  «J'ai mal ___ bras») was offered *les / des / aux*, which are also right.
  Now `sameSgPl` drops the plural articles. A person noun written the same in
  both genders (*le / la journaliste, juge, ministre, prof, baby-sitter*…)
  was offered the other gender. Now `FR_EPICENE` (`grammar-fr.js`, about 60
  people, -iste by rule) drops it, and that noun's ending rule is no longer
  shown either. 1,163 → 1,160 items (indef 89 → 86: three were left with one
  option).
- **Artículos reasons that said something false.** The indefinite *des* read
  «de + les»; it now reads «el plural de un / une…», and «de + les» stays
  only after *en haut de, jouer de…*. The quantity note («el español no pone
  nada») was shown on contractions (*joue du piano, viens du Mexique*); it is
  now shown only after a verb of having, eating or wanting
  (`ART_PART_BEFORE`), and «del / al» only after a word that takes *de / à*
  (`ART_CONTR_BEFORE`).
- **Concordancia's feminine-plural rule was wrong** for -al and -s/-x
  adjectives: «normales: -al → -aux en masculino plural» and «heureuses: el
  masculino plural no cambia». It is now always «the feminine + -s», with
  «(el masculino plural es normaux)» where the masculine plural is the trap.
- **A second accepted plural counted as wrong** (*les ciels* for *les
  cieux*, *des idéals* for *idéaux*). It was even offered as a wrong option.
  Now `FR_ALT_FORMS` + `frFormOk` accept it, typed, in the game and in Today,
  and never offer it as an option.
- **A false «Ojo, no como en español»**: *la femme au foyer = el ama de
  casa*. *Ama* is feminine (it takes *el* like *agua*). `ES_EL_FEM` gains
  *ama, alga, arpa*.
- **A Concordancia adjective miss had no repair of its own**: Today asked the
  word's meaning. Now a game miss of the agreement alone marks the word
  (`ws.fx = "ag"`, the plural's `"pl"` twin in `applyGameCredit`). Its fix,
  in a session and in the repair round, asks a frame («🔢 its agreement: you
  missed it in a game · Elle est ___»), with no 💡 hint. The masculine
  singular typed is a miss with a pointer; an accent slip is «almost»; the
  whole frame typed back is right. Right clears the mark; any other miss of
  the word asks the word again. Older app versions read `"ag"` as «ask the
  word»: safe.
- **Concordancia typed answers** now take the whole frame typed back («Elles
  sont heureuses.»).
- **Two German names in French examples** (*Jakob joue … du piano, Steffi
  joue … au tennis*) → *Hugo, Chloé*. Re-recorded (2 clips, 60 characters).
- The quest help «Collect genders or plurals» now says «…plurals or
  agreements» in French.

**Crowding trimmed.** An Artículos miss showed the gender rule after every
mistake. Now it shows only when the pick had the other gender (*la* for *le
nez* → «🇲🇽 Ojo… la nariz»); for *les*, *du* or *au* the reason alone says
why. The *de* reason named both cases every time; now it names its own:
negation (*pas de*) or quantity (*beaucoup de, un verre d'*).

**Checked and right, nothing changed.** The 72 plurals and their decoys;
all 207 adjectives' four forms; the frames (none odd); h-aspiré and *l'h*
items; the gender rules' exceptions (*la plage, le musée, le lycée,
l'incendie, le stade, le parapluie*) and the other 180 «Ojo» notes; the
313 verb-sentence gaps (the pronoun before the gap or a noun subject
always gives the right person; *Sa réponse m'___*, *___-vous*, *Je ne
t'___ pas ___*); hint masks (Session 2's read).

**Tracking.** A Concordancia miss flags (never demotes, like the German
Plural Hunt). The `plural` / `agreement` kinds reach the repair, the
learning log and the usage report; Artículos logs *article* misses (like
the German 🧩 Cases, it flags nothing). Quests `b_plural` / `c_plural`
count both games' answers; collections `S.games.collect.p`; no new state
keys (`fx` takes a new value only). Played for real (both games ×2, random
answers): the usage report, the learning log and `S.games.cases` give the
same numbers (Concordancia 8 right / 12 wrong = plural 6 + agreement 6;
Artículos 7 / 17 = article 17 = def 3/12 · indef 2/4 · à 2/8).

**Style and scale.** Screenshots at phone size: the Artículos miss, the
Concordancia miss, Today's agreement card and its miss. All are in the app's
style, with nothing new on screen. Timings over all 3,684 words:
`articleWords` 26 ms cold / 2 ms warm, `agreeWords` 10 ms,
`collectionsSummaryHtml` 10 ms, `buildLearningReport` 17 ms, a Today
session's start 44 ms; three times the decks: under 20 ms per call (the
caches key by word).

**Tests.** New `tools/verb-track/t-french-repair.mjs` (27 checks, in
`check-all` as `vt.t-french-repair`): the agreement repair from a game miss
through the repair round, the French plural repair, and the second plurals.
`t-french-parity` 27 → 34 checks: a **content sweep** of every Artículos and
Concordancia item (no wrong option that is also right, every item says why,
the feminine-plural rule), *el ama*, the second plurals, and the *de*
reason's case. A mutation (the invariable filter switched off) makes it fail
on *le mois*. German `t-plural` 30/30 (the Today plural check is shared).
`node tools/check-all.mjs`: 33 / 38. The three baseline reds again, failing
identically (`de.t-course` «saved: good job» ×2, `quests.t-quests` seed 3
set 5, `audio.tests` the German `runtime.tsv`, whose `--check` gives the same
+107 / −3 with and without this audit's changes). Two more reds, both
explained. `vt.t-french-repair` failed 1 of 27 in the suite's run: the test
picked an accented adjective but asked a frame without the accent. The test
now pins the frame; 27/27 on three runs since. `day.t-trips`: «clock.install:
Target page … has been closed» in one scenario, a different one each run
(east, home2), and the same on the last pushed commit with this audit's
changes set aside (wifi): the container's browser, not the app. Session 2
passed it; run it again on the next session's baseline. Counts: `de.validate`
107,090 → 107,094 and `fr.validate` 8,304 → 8,310, the «declared once» check
for the new names (`FR_EPICENE`, `frEpicene`, `FR_ALT_FORMS`, `frFormOk`…).
French: `t-gamematrix` APP=fr ONLY=cases,plural 25/25 (every rank, rank-ups to
3★), `t-gamesweep` APP=fr 0 failed, `sim-app` fr passed, `t-quests-fr`
passed, two-device sync (fr 25/25, de 126/126).

**For the sessions ahead.** Session 3 (new words): `plan-fr/S03-decks-voice.md`
§2b. New nouns and adjectives enter both games by rule. By hand: people with
one form go into `FR_EPICENE`, second plurals into `FR_ALT_FORMS`, Spanish
*el* feminines into `ES_EL_FEM`; irregular adjectives need their
«femenino:» hint; French names in the examples; the parity sweep must pass;
`runtime.mjs --lang fr` for the new frames. Session 12: `S12-closing.md`
gains these checks over the final decks. Not done, on purpose: an Artículos
miss doesn't flag the word for Today (the German 🧩 Cases doesn't either; the
learning log has it). An agreement missed twice isn't «watched» for days, as
a German plural is (`plw`): the repair is enough at this size. Both are
easy to add if the logs show the same adjectives coming back.

### Session 3 — 19 Dec 2026 · vocabulary parity and voice (`plan-fr/S03-decks-voice.md`)

**Branch.** `claude/amazing-hamilton-6fzk5e`, on top of Session 2 and its audit
(§10 had both; `afc3175`). No §2 decision open (D1–D4 confirmed, D5 agreed): no
question asked. Baseline first: `check-all` 35 / 38, the three known reds
(`de.t-course` «saved: good job», `quests.t-quests` seed 3 set 5, `audio.tests`
the German `runtime.tsv` +107 / −3 from `c6683ba`); `day.t-trips` passed (72),
so Session 2's flaky run was the container.

**1 · The deck audit** — `tools/decks/parity.mjs` (+ `parity-map.json`, report
`tools/decks/PARITY.md`, `README.md`). Every German deck read beside its French
twin, card by card (the German card's English against the French card's
Spanish); what had no counterpart there is listed with the French that carries
it or a reason; the script then finds that French in any deck of any level. A
gap fails it; so does a German deck that grows past what was read, and any
change to the French decks' first words (a fingerprint of each deck's 3,684
pre-session words: append-only proved, not assumed).

| Level | German | French before → now | matched | covered elsewhere | added | not needed | grammar decks | gaps |
|---|---|---|---|---|---|---|---|---|
| A1 | 1,001 | 835 → 875 | 700 | 37 | 24 | 29 | 211 | 0 |
| A2 | 959 | 778 → 788 | 567 | 83 | 10 | 24 | 275 | 0 |
| B1 | 2,149 | 2,071 → 2,104 | 1,029 | 435 | 48 | 140 | 497 | 0 |

«Not needed» are German-only concepts (*Feierabend*, *auf Wiederhören*, the
formal *Ehemann*, compounds French says in two words), each with its reason;
«grammar decks» are the conjugation / participle / declension decks the verb
track and the course carry. Real holes it found at A1: ***l'enfant, l'homme,
la famille, partir, entrer, sentir, ça, la poire*** were in no French deck.

**2 · 83 cards appended** (A1 +40, A2 +10, B1 +33; `tools/decks/additions-s3.mjs`
through `append.mjs`, which writes at a deck's end and proves it). 72 carry the
82 German cards French lacked; 11 are French-only, for life in France
(*enchanté, bonne soirée, zéro, soixante et onze, quatre-vingt-onze, sur place,
la baguette, le croissant, la confiture, avoir chaud, laid*). Second meanings
get their own card where Spanish splits them (*le temps* = el tiempo · el clima
exists; *si* = «sí» after a negative; *la demande* = la solicitud; *le lundi* =
los lunes). Mexican Spanish throughout (*estanquillo, lada, jalar, la comida
corrida, echarse un clavado, la recámara*); names *Hugo, Chloé, Lucía, Paul*.
One card was dropped before shipping as crowding (*l'addition, s'il vous
plaît*: A1's *l'addition* already teaches it with that sentence). Six hints
rewritten to survive the hint mask, which hides any word sharing the answer's
stem («no es «…»» → «para untar en el pan»; *pousser*: «lo contrario de
«tirer»»; *convenir*: «se conjuga como venir, pero con avoir»).

**§2b, by hand.** *l'enfant* `g:"mf"` (in `FR_EPICENE` already); *l'homme,
l'indicatif, l'exposé* `g:"m"`, *l'astuce* `g:"f"`; *laid* «femenino: laide»
(4 forms in Concordancia), *excellent* by rule, *magnifique* has two forms (out,
as it should), *préféré* a participle (out); no new `ES_EL_FEM` /
`FR_ALT_FORMS` case. Every new verb read in all its tenses, French and Spanish
(`frCell`, `esCellForm`): 23 verbs; the bank 468 → 490 (*partir* was there
through the conjugation decks, with no word card of its own until now).

**Bugs found and fixed.**
- **«je suis prévenu»**: a base verb's *être* passed to every prefixed compound
  (`grammar-fr.js` `frForms`), so the verb track taught *prévenir* and the new
  *convenir* with *être* — against the deck's own «auxiliar avoir» and *Tu as
  prévenu*. Now a compound takes *être* only through `FR_ETRE` (*devenir,
  revenir, parvenir…* yes; *prévenir, convenir* → *j'ai prévenu*). Checked
  over every *venir / tenir / partir / sortir / naître* compound.
- **12 nouns hidden from the grammar games** (`games-core.js` `_parseNoun`,
  French only): a hint that notes the plural («sustantivo — plural: les
  genoux») read as «plural-only noun», so *le jeu, le neveu, la peau, l'os, le
  genou, le bail, le rideau, le matériau, le chapeau, le réseau, le niveau, le
  morceau* — exactly the irregular plurals 🔢 Concordancia is for — never
  reached it, 🧩 Artículos, the gender clue or Today's plural check. «sustantivo
  plural» still marks a plural-only noun. German unchanged.
- `DONE_FR` was still 1 after Session 2 → 3 (`tools/course/session.mjs`).

**Numbers now.** French cards 3,684 → 3,767; nouns 1,461 → 1,498; Artículos
1,160 → 1,188 items (def 967 · indef 94 · à 80 · partitive 36 · de 11);
Concordancia 72 → 84 plurals, 207 → 209 adjectives; timings over all words
≤ 12 ms (Artículos 12, agreement 4, learning report 11).

**Pace.** `sim.mjs --app fr --on`: passed — every section done by 5 Jul 2027
(target 6 Jul), checkpoints 20/20 · 18/20 · 18/20, rules Known 392 / 392.
Path (`pathPaceFloor` / `pathPace`, test profile): **20 new words a day** for a
6 Jul 2027 finish (19 before), **15** for mid-August (unchanged); a learner
who hasn't met any of the 83 needs about 0.4 a day more. `t-plan` APP=fr 26/26.
One thing to know: the Path's frontier is the lowest level with words left, so
for someone past A1 the 40 new A1 words come first, 2–3 per topic (about three
days at the plan's pace), then A2 goes on. Tested with a state saved by the old
app: right frontier, no errors, home normal.

**Progress.** The French test profile before / after: 852 records, 0 lost, 0
pointing at another word. A state with progress on new cards opened and saved
by the **old** app keeps those records (nothing prunes unknown keys).

**Tooling for later sessions.** `check-all` gains `decks.parity` and
`decks.append` (40 checks); `append.mjs --file additions-sN.mjs` for any
session that adds words, `--check` proves every batch in order after the frozen
words (tested both ways, as is the fingerprint).

**Tests.** `node tools/check-all.mjs` (40 checks with the two new ones):
**same pass / fail as the baseline** — the three known reds failing
identically (`de.t-course` ×2, `quests.t-quests` seed 3 set 5; `audio.tests`
below), plus `day.t-trips` once («clock.install: Target page … closed», the
container's browser, as in the Session 2 audit; 72 / 72 run alone right after).
German counts unchanged: `de.validate` 107,094, `de.t-unit` 945,
`sync.test-merge` 87, two devices 126, `t-travel` 135; `vt.test-content`
26,494 and `vt.t-buttons` 192 are in their random range. French: `fr.validate`
8,310, `t-french` 36, `t-french-parity` 34, `t-french-repair` 27,
`test-content-fr` 47,896, `fr.sim`, `fr.sim-app`, `t-quests-fr`, two devices
25 / 25 (the profile now holds new A1 words). Also run in French:
`t-gamematrix` 88 + 75 + 23 passed (every game × rank, twists, bonus, runs,
rank-ups), `t-gamesweep` 0 failed, `t-drill` 38, `t-drillsweep` 57,
`t-gameverbs` 31, `t-session`, `t-sheetday`, `t-adopt` 24, `t-tense` 26,
`t-forms` 45,021 forms, `t-screens` 666 screens at phone and desktop with 0
issues, `t-plan` 26. `t-alwayson` fails one check in **both** apps, on the old
code too: the harness boots a blank state before loading the profile, and that
boot logs a switch-on as well («switched on once 2»); a stale test outside
`check-all`, left as it is (German tests unchanged).

**Voice.** `runtime.mjs --lang fr --levels a1,a2,b1` (the 🎧 forms said alone
still skipped): 39,049 phrases — the A2 / B1 verb forms (track, thread, verb
cards), every sheet quiz's right sentences (29,592, the verb forms they say
included), the sheet examples (99), Concordancia (655 frames and plurals, the
12 nouns above with them), the course (154). French verb tables are bare
endings (*parl**e***), which play nothing on a tap, as in German; the 5 table
cells that are sentences are recorded. `extract` found
no text the voice would read literally. **27,321 clips recorded** (Chirp 3 HD
Aoede, 0 refused): 463,981 characters (439,625 planned, plus the clips that
needed a full stop, sent again by `synth`); **December 486,840 of 900,000**.
`status --lang fr --strict`: **46,905 / 46,905**. The pack: 70 shards, 149.9 MB
(words 125.8 · sentences 24.0) — all 70 shards changed, since the new verb forms
sit in every shard: a phone that has the pack sees «New voice recordings ·
150 MB» and downloads it once, on a tap (over 8 MB never downloads by itself).
`tests/run.mjs pack games flag say runtime`: all French checks pass; the one red
is the German `runtime.tsv`, out of date by +107 / −3 since `c6683ba` (14 Dec,
before Session 1), the same with and without this session — not touched (the
German app must not change; its next German session re-runs `runtime.mjs --lang
de`, ~2,000 characters). No override needed for the new words.

**Audit after the session (20 Dec).** Run on the learner's request.
- **Bug: «ils sont allées»** (old, since Session 1). `frCell` (`grammar-fr.js`)
  agreed a feminine compound's participle but kept the masculine pronoun, so
  the spoken form of 🧵 Verb Thread's feminine items (30% of il / ils) and the
  phrases recorded for them said *il est allée, ils se sont mariées*: 328
  wrong phrases out of 984 feminine compounds. Now *elle est allée, elles se
  sont mariées*; the masculine is unchanged. `test-content-fr` gains a check
  over every bank verb's feminine passé composé / plus-que-parfait (pronoun
  and agreement); with the fix taken out it fails on *il s'est mariée*. The
  runtime list lost those 328 and gained 4 (*elle s'est rencontrée…*, said
  until now only as a wrong *il …*): recorded (80 characters; December
  **486,920**), `status --strict` **46,581 / 46,581**. Pack 148.8 MB; a phone
  that already holds the Session 3 pack downloads 48 of 70 shards (104 MB, on a
  tap), one with the older pack the whole pack once.
- All 39,312 verb cells (490 verbs × 7 tenses × 6 persons, compared with the
  code before the session): only *prévenir*'s 24 compound cells differ, as
  intended.
- The 83 new cards through every game builder: no throw; each finds a cloze,
  builder or scramble as often as the old cards (87 / 95 / 58% vs 94 / 97 /
  70%; short expressions give scramble less to shuffle), typed answers accept
  the card's own form.
- The recordings: median 6.5 syllables a second (p99 9.7, silent *e*'s), no
  clip near-silent or cut.
- `audio/tests/run.mjs`: every French check passes. The German reds failed
  identically on the code before Session 1's merge. `runtime` (+107 / −3, the
  verb forms of `c6683ba`): **recorded on the learner's go-ahead** — 107 clips,
  2,122 characters, December **489,042**; German 70,661 / 70,661, no German
  word or test changed (`PLAN.md` «Voice: what's left»). `update` (its test
  cards *der Bergsteiger…* live only in the test's own copy) fails because a
  German deck change touches ~6.9 MB sentence shards, over the 8 MB that
  updates without a tap — the re-split `PLAN.md` leaves for a quiet day.
  `logs` reads the usage archive by year, the app keeps it by month since
  `151b3d7`: read by month the day survives the cloud load (21 / 21) — a
  stale German test, no history lost; left as it is.
- `check-all` again after the fixes (20 Dec, a Sunday): 36 / 40. `fr.t-unit`
  failed once: its «j' before a vowel» check drew 10 of 12 *être / avoir*
  persons and so missed both *je* 1 time in 66 — a flake of the test, not
  the app; it now looks over 20 draws (30 / 30 runs green). `day.t-dayend`
  (German) throws on Sundays — `applyCorrect` gets no word — and does the
  same on the code before Session 1: a date-dependent German test, left as
  it is (it passed on 19 Dec). `de.t-course` ×2 (as at the baseline) and `audio.tests` as above;
  `quests.t-quests` and `day.t-trips` green this time. German counts the
  same: `de.validate` 107,094, `de.t-unit` 945, merge 87, two devices 126.

**Left for later.** Nothing of the session's list. See «Voice: what's left».

### Session 4 — 22 Dec 2026 · Stage 0 · Lo básico (A1) whole, and ✍️ Escritura (`plan-fr/S04-stage0.md`)

**Branch.** `claude/admiring-ritchie-9nni1k`, on `main` with Session 3 and its
audit (`e9f8cc4`; §10 had both). No §2 decision open: no question asked.
Baseline first, on a clean clone: 37 / 40 — `de.t-course` (2, «saved: good
job»), `day.t-dayend`, `sync.sim-two-devices` red before any change.

**1 · The lessons.** 14 packs in `js/course/fr/` (`s0-sounds … s0-verbs`,
`s0-recap`), beside the pilot: **20 new sheets, 66 rules, 130 drill sets,
1,148 items** (9 of the sets are tables made by the verb engine). Stage 0 is
now 15 lessons, 21 sheets, 70 rules, 142 sets, 1,266 items.

| Lesson | Sheets | Rules | Sets | Items |
|---|---:|---:|---:|---:|
| s0.sounds · Sonidos y ortografía | 1 | 4 | 8 | 86 |
| s0.gender · Género y sus pistas | 2 | 6 | 9 | 94 |
| s0.art · Artículos | 1 | 4 | 9 | 90 |
| s0.partitif · Partitivos | 2 | 6 | 10 | 100 |
| s0.plural · Plural y adjetivo | 2 | 6 | 10 | 98 |
| s0.pron · Pronombres sujeto | 2 | 6 | 10 | 100 |
| s0.cest · C'est / il est · il y a | 1 | 4 | 8 | 70 |
| s0.q · Preguntas sí / no | 2 | 6 | 10 | 86 |
| s0.wq · Palabras interrogativas | 1 | 4 | 8 | 70 |
| s0.num · Números, hora y fechas | 2 | 7 | 10 | 84 |
| s0.poss · Posesivos y demostrativos | 2 | 7 | 10 | 94 |
| s0.place · Lugares | 2 | 6 | 10 | 90 |
| s0.verbs · los verbos del A1 | (verb track) | (`gs:`) | 18 | 86 + tables |
| s0.recap · Prueba | — | 20 questions, 80 % | — | — |

- Written from Spanish outwards, not from the German course: *su* → son / sa /
  leur / votre, *la leche → le lait*, *tengo amigos → j'ai **des** amis*, *en
  México → **au** Mexique*, *son las dos → il est deux heures*.
- **38 typical mistakes** in the validator, each typed as a Spanish speaker
  would and required to name its rule (*la problème, j'aime fromage, suis
  mexicain, il a une pharmacie, a il faim, il est deux, le un mai, ma amie, je
  vais à le cinéma, je suis trente ans, je viens manger*…); no message may keep
  an unfilled `{right}` / `{typed}`.
- **🎧 items** (18, in f1.3 and fx.nbr.1): the word is said when the card
  opens and on 🔊 Escuchar, and the spelling is picked by ear (*vous / vu*,
  *62 / 72*). Who can't listen taps to see what it means.
- 5 cards appended (`tools/decks/additions-s4.mjs`): *trop, les États-Unis,
  l'Italie, l'Allemagne, l'Angleterre* — words the lessons use.
- Fixed in the adapter: *café* and *mis* were taken for Spanish words, so *Il
  n'aime pas le café* was never said aloud.

**2 · ✍️ Escritura** (`js/course/fr/writing.js`): **30 prompts** (12 A1 · 10 A2
· 8 B1, the B1 ones DELF-shaped: forum, complaint, article, story), 12 themes
with a line per level, 🎲. Tasks in Spanish, titles and starters in French;
40 · 80 · 160 words; 12 prompts open with their lesson. Writing days come in
Today; texts are saved to `S.writing` and listed in the learning log.

**3 · The review** (every pack read again in full, one reader — not the three
independent ones the recipe asks for: no subagents were used). Fixed: *Elle est
une bonne amie* and *Elle est une amie* accepted though s0.cest corrects them;
*vous* accepted for a plain *¿Tienes…?*; the silent *-r* of *parler* missing
from the sheet that says final *r* sounds; *bleus, festivals, la crème* missing
as exceptions; an option that said Spanish with the French voice; prices read
out with their label (*«12 €: Le menu…»*); right answers refused (*À huit
heures, le train part; Ce soir, mes amis viennent; Cette ville me plaît; Non,
je n'en mange pas; Y a-t-il du lait ?*); messages missing on *les animals, des
bureaus, on sommes, sœurs grands*.

**4 · Screens.** 15 of the 21 sheet tables were wider than a 360 px phone and
scrolled sideways, the pilot's included: in French the cells now wrap
(`gs-table fit`), and t-course checks every sheet at 360 px. «corregido en tu
Hub» → «lo corrige Claude» (no French Hub, D4).

**5 · Tests.** `course (fr)` 28,018 (8,312 before), `t-unit` 101 (77), `t-course`
(progress intact, a lesson end to end, every drill set right and wrong, 🎧,
✍️, a writing day, the checkpoint, every sheet at 360 px) and `t-edge` green;
a day of Regular sessions only gets its whole lesson in session 5. Sims:
`--on`, `--arrive --grow 1.3` and `sim-app` pass — Stage 0 ends about 23 Jan
2027, the course on 5 July (target 6 July), 27.7 grammar questions a day;
`--matrix` 39 / 54, the same scenarios as before the session. Sheet budget 138
of 140.
German: every check as at the baseline (`de.t-unit` 945, two devices 126,
merge 88; `de.validate` +3 only because it counts the shared files' functions,
three more now). Red before and after: `de.t-course` (2), `day.t-dayend`, and at random
`day.t-trips` / `sync.sim-two-devices` — all five were wrong **tests**, not a
wrong app; found and fixed in the audit below.
`t-edge-fr` pressed the digit of an unshuffled option: the test was wrong, the
app right; fixed. `audio.tests` green on the new pack.

**Voice.** 1,483 clips (35,395 characters by the list; the month's count went from
489,042 to **524,515**), 48,064 / 48,064, none refused, none silent or cut. 20
of 70 shards changed: a phone with the pack downloads 50.6 MB, on a tap.

**Left for later.**
- The three independent readers of the recipe (above): worth doing in the
  audit, a native speaker's ear above all.
- 30 prompts are about 10 weeks at 3 a week; after that the oldest come again.
- `s0.verbs` drills the verb sheets' rules but has no sheet of its own, by
  design.

### Session 4 audit — 22 Dec 2026

Asked by the learner: the content again, simulations and edge cases, the logs,
the tracking, the drills, the screens, and the German reds.

**1 · Content, second reading** (every Stage 0 pack and the writing prompts,
one reader again). Fixed:
- *¿Qué tiempo hace?* isn't said in Mexico → *¿Cómo está el clima?* (a drill,
  two writing prompts).
- *J'ai mal à la dent* → *La dent est blanche*; *J'ai ___ chance* offered
  *une*, which exists in French → *de*; *un café et une baguette* in a café →
  *un café et un croissant*.
- **Right answers that were refused**, about 30 more now accepted: 24-hour
  times (*Il est quatorze heures, Le train part à vingt heures*), *Tous les
  lundis…*, *C'est loin d'ici ?*, *Combien ça fait ? · Combien coûte-t-il ?*,
  *Combien as-tu d'enfants ?*, *La clé est où ?*, *Mes copains…*, *… s'il vous
  plaît ?*, *dur*, *du café et un croissant*; *clef* counts as *clé* everywhere.
- A number typed in digits where letters are asked is still wrong, and now says
  why («El número va con letras»).

**2 · Logs and tracking.** Six days played in the real app, one answer in five
wrong, 99 course answers: the drill counts of `S.course.ds` (77 right of 99),
the usage report by mode and by day (✎), its «Mistakes by type: grammar 22»,
the learning log's section and the rule words all say the same. A missed rule
drops, comes back and is named to the tutor; test-outs, quiz scores, texts and
the Journey's 📖 x / 81 agree. `sim-app` and the two-device sims check the cloud
round trip and the merge. Fixed: a mock's name was half English in French
(«End-of-diciembre» → «fin de diciembre»); three comments still said the course
was German only.

**3 · The German reds were wrong tests** — no German behaviour changed:
- `de.t-course`: expected words the app stopped using («saved: good job»).
- `day.t-dayend`: needed a typed word past 🌱 in a Quick session; some days
  there is none. It now tries the longer ones.
- `day.t-trips`, `sync.sim-two-devices`: opened a page while the last one was
  still closing. `tools/day/close-page.mjs` waits for it; use it in new tests.
- Found by running ~40 scripts `check-all` never ran: `t-lucky` (a 10 % dice
  win reset its counter) and `t-alwayson` (counted the empty app's own log
  line). All of them are in `check-all` now, 10 in French too (`sim-journey.mjs`, a
  study tool for a real backup, stays apart; 8 days of it pass).

**4 · Scale.** `--arrive`, and `--arrive --grow 1.3`, pass: the course done by 5
July, at most 52 grammar questions a day, 57 rule reviews due at most, 43 ms of
work on the slowest day. Weak spot: 30 % more sheets **and** 65 % right **and**
a quarter of days skipped, all at once, ends 11 Aug with 202 of 486 rules
Known; with the planned sheets the same learner lands. So the 140-sheet budget
matters: **138 are used, 2 are free for Sessions 5–11.**

**5 · Screens.** Today, 📖 Curso, a lesson, a sheet, quiz, drill, 🎧, ✍️, 🧩 and the
Journey at 360 px, four of them on a desktop, beside German: same layout,
nothing cut off, nothing added. (Today's quests and the Journey's own labels
are still English in the French app, as before the course.)

**Voice.** 33 clips, 907 characters; 48,095 / 48,095.

**For the next sessions.** `CONTENT-RECIPE.md` §1 has the answers most often
missed. Still open: a native speaker has not read or heard Stage 0.

### Session 5 — 22 Dec 2026 · Stage 1A: order, negation, pronouns, questions (`plan-fr/S05-stage1a.md`)

**Branch.** `claude/clever-faraday-9sya26`, on `main` with Session 4 and its
audit (`f4fe86e`; §10 had both). No §2 decision open: no question asked.
Baseline first, on an untouched copy: all green but `sync.test-hub` and
`-fr` (one check, at random: see Tests).

**1 · The lessons.** 7 packs in `js/course/fr/` (`s1-order, s1-negation2,
s1-responses, s1-passe, s1-objects, s1-yen, s1-quel`; the four object-pronoun
lessons share one): **14 sheets, 48 rules, 104 drill sets, 917 items** (4 of the
sets are tables made by the verb engine, on top).

| Lesson | Sheets | Rules | Sets | Items |
|---|---:|---:|---:|---:|
| s1.order · Orden de la oración | 2 | 6 | 12 | 112 |
| s1.neg2 · jamais, rien, personne, plus, que | 1 | 4 | 10 | 94 |
| s1.resp · si, moi aussi, saludos | 1 | 4 | 8 | 76 |
| s1.pc · Passé composé completo | (verb track) | (`gs:`) | 13 | 86 + tables |
| s1.cod · le, la, l', les | 2 | 6 | 12 | 109 |
| s1.coi · lui, leur · me, te, nous, vous | 2 | 7 | 11 | 99 |
| s1.verbcod · ¿directo o con à? | 1 | 4 | 8 | 74 |
| s1.codcoi · Contraste | 1 | 3 | 7 | 64 |
| s1.yen · y y en | 2 | 7 | 11 | 98 |
| s1.quel · qui, que, quoi, quel, lequel | 2 | 7 | 12 | 105 |

- Written from Spanish outwards: *sí, voy → oui, j'**y** vais*; *tengo dos →
  j'**en** ai deux*; *le ayudo → je **l'**aide* but *le contesto → je **lui**
  réponds*; *le doy el libro a Ana* without the doubled pronoun; *quiero verlo*
  has one place in French; *te extraño → tu me manques*.
- **53 typical mistakes** in the validator, typed as a Spanish speaker would,
  each named by its rule (*je souvent mange, je ne vois pas rien, je n'ai
  personne vu, j'ai allé, je m'ai levé, je veux voir le, je leurs écris, j'aide
  à Marie, oui, je vais, j'ai deux, qu'est-ce qui tu fais*…).
- The course's Spanish: 816 new lines (1,913 of 1,913).
- ✍️ 5 new A2 prompts (35 in all), each opening with its lesson: habits, never /
  no longer, a present, the market, an interview.
- No deck addition was needed: every word of the lessons is in the A1–B1 decks.
- The inventory: 148 of 430 exercises covered (34.4 %).

**2 · Reading.** One reader (Claude), three separate passes, **not three
people**: French forms; naturalness and rules; right answers refused. About 25
fixes: *bonsoir* «desde la tarde» → «desde las seis, más o menos» (the Mexican
*tarde* starts at noon), a wrong option that literary French allows, *Qu'est-ce
qu'il se passe ?* now accepted, eight mistakes that were refused without saying
why now say it. All 1,820 accepted forms pass typed plainly (lower case, no
final point, *est-ce que*); no wrong option and no «Corrige» prompt is accepted.

**3 · Tests.** `check-all` before (untouched copy) and after: 94 / 96 → 95 / 96. The only
red, before and after, is one check of `sync.test-hub` (*the deleted text is
gone*), at random: it saves several texts in the same millisecond and expects
their order, which a random id decides. It passes when run again; the test is
older than this session and was left as it is (mended in the audit below). Every German check passes as in
the baseline (`de.validate` 107,102, `de.t-unit` 945), and no shared or German
app file changed. French: `fr.validate` 28,186 → 44,621, `fr.t-unit` 115 → 171
(Stage 1A's other right answers and close wrong ones), `t-course` (each new
set right and wrong, each new sheet at 360 px, a saved profile unchanged),
`t-edge`. Pacing: `sim --on` and `--arrive --grow 1.3` pass, the course done by
5 July; `--matrix` 41 / 54 (39 at Session 4). Sheet budget still 138 of 140.

**Voice.** 1,480 clips (39,979 characters), none refused; 49,575 /
49,575. December: 565,548 of the 900,000 guard.

**Left for later.**
- A native speaker has not read or heard these lessons.
- *Personne a téléphoné* (without *ne*) is taken as spoken French, as at A1.
- The participle's agreement with *la / les* before it is only announced here;
  the rule is s4.ppacc's.

### Session 5 audit — 22 Dec 2026

Asked by the learner: verify content and scale, simulations and edge cases, the
logs, the tracking, the drills and how they fit in, the screens, and German.

**1 · Content** (all ten lessons read again, by the same one reader; 13,417
altered answers put through the checker). Fixed:
- Two things that taught something wrong: *Bonne nuit* as the goodbye after a
  dinner, against the lesson's own sheet (→ *Bonne soirée*); *Oui, je **vous**
  comprends* accepted as the answer to a question asked with *tu*. The second
  now says why it's wrong.
- About 30 right answers that were refused (*Le marché ? Le samedi, j'y vais*;
  *Oui, je veux bien*; *est-ce que vous…*; *Oui, je la connais bien*; other
  ways to mend a «Corrige»).
- Explanations that weren't true of the sentence shown: *personne* and *rien /
  jamais* spoke of a participle that wasn't there; the agreement message
  corrected *heures*. And «d' eau» is written «d'eau» in every explanation.

**2 · Tracking.** The rules of the nine rule lessons rise, fall, come back when due and
survive the cloud round trip. Two gaps found and closed:
- **The verb lessons left almost nothing in the verb log.** The code expected
  one-word forms; in French *j'ai pris, n'est pas venue, s'est levée* are
  several. French has its own reader now (`cxfNoteVerbs`), and 80 more
  sentences of `s0.verbs` and `s1.pc` say which form they check. *J'ai allé* now
  shows up as a miss of *aller* in the learning log.
- **Five rules had too few questions of the right level** once strong (*lui /
  leur*, *le / la / les*, *y*, *en*, greetings), so review repeated them: 30
  sentences that already exercised them now count for them, and 2 greetings are new.

**3 · Drills in the day.** Played for 105 days in the real app, the nine rule lessons
get 47–120 answers each. The passé composé got **2**: a verb lesson has no
drill day, its sentences come only in the mixed days (German too). In French, 2
of a mixed day's 6 questions are now a verb lesson's: same length, no extra load.

**4 · The logs** (this plan, the inventory, the voice count, the learning and
usage reports) agree with the app. Corrected here: the matrix figure (39 → 41
of 54) in three places.

**5 · Tests.**
- **The new lessons had never been played day by day:** `fr.sim-app` stops at
  45 days, at the first two. `fr.sim-app-long` (105 days, in `check-all`) fails
  if one of the ten isn't reached, done and asked.
- `sync.test-hub`, red at random in both apps, was a wrong test: it wrote
  several texts in one millisecond and expected an order nothing promises. The
  app was right.
- `sim-app` under stress (65 % right, days skipped, constant mix-ups) reported
  a word pushed back by a verb: two separate queues; the test now compares like
  with like. That learner gets 19 lessons in 105 days instead of 32, as the
  clock is meant to do.
- German: its lessons and behaviour are unchanged. Shared code (`course-de.js`)
  was touched in six places; 80,874 altered German answers give the same
  verdict and message as before. `check-all`: **96 of 97** in
  one run on the final code; the red, `de.t-fixes`, was one more wrong test (a
  weight that grows with time, compared exactly at two different milliseconds)
  and passes three times out of three since it was mended. French: `fr.validate`
  44,899, `fr.t-unit` 247.

**6 · Style and scale.** A sheet averages 574 characters of rules (German 619),
4 table rows, 4 examples; 10 sets a lesson (German 9): nothing crowded. The
course done by 5 July in `--on` and `--arrive --grow 1.3`, 54 grammar questions
a day at most; `--matrix` 41 of 54, as before. Sheets 138 of 140. **To watch: the size of
the voices.** The app's files are 433 MB (audio 429); the git history is
1.5 GB, as each recording session rewrites whole voice files (about 4 MB each).
No limit is near for the app itself, but Sessions 6–11 should record once,
at the end, not after every fix.

**Voice.** 34 new texts, 1,024 characters.

**For the next sessions.** `CONTENT-RECIPE.md` §1 and §4 and `S06-stage1b.md`
carry these lessons. Left open here and taken up in the next entry: a teacher's
reading of everything, and the reason for refusing a number in digits.

### Teacher's reading — 22 Dec 2026

Asked by the learner: read all the material as a French teacher and judge it;
explain why a number in digits is refused.

**Read, in full:** the lessons of Stages 0 and 1A (sheets, quizzes, drills,
models), every verb sheet and verb-track text, the 1,915 Spanish glosses, the
writing journal, and the three decks (3,772 cards with their examples). The
reader is the same AI that writes the course, playing the teacher: **it is not
a native speaker, and nothing was listened to.**

**Verdict.** The lessons are sound: the rules are true and the French is what
one says. About 15 corrections in all. The decks were the weak spot, B1 above
all.

- **Decks: 153 French examples rewritten, 57 more Spanish glosses, 27 hints.** The
  recurring fault: the card's *le / la* kept in an example where French wants
  *un / du / mon* (*J'ai acheté la douzaine d'œufs*). A few outright errors
  (*il n'a plus l'appétit*; *on a eu mauvais temps*; *en vélo* → *à vélo*).
  Three hints taught a wrong sound (*record* and *budget* end silent, *outil*
  has no final *l*). Glosses in Spain's Spanish now read as Mexican; where the
  card's own word is Spain's (*piscina, ascensor*), the hint adds «en México:
  la alberca», because the card itself is frozen (append-only).
- **Lessons:** *Vous êtes médecin ?*, said to a doctor → *Vous êtes libre
  lundi ?*; *Les prix sont chers* → *élevés*; *pas de lait **non plus***;
  *personne ne **passe** dans la rue*; *à ma **cheffe***; *parce qu'il a plu*;
  the exception *le bonheur*; *Quel est votre nom ?* glossed «nombre», as the
  lessons do. Eight more right answers accepted (*Que c'est bon !*, *Je viens juste
  de manger*, *Il ne reste plus de pain*…).
- **Verb sheets:** *Je viens d'**entendre** la nouvelle*; *aimée de tous* says
  that *par tous* is heard too.

**Numbers in digits.** Still refused where the answer is in words, and now told
the words in every French lesson: *J'ai 10 euros* → «El número va con letras:
**dix**»; *18h* → **dix-huit heures**. One function (`cxfDigits`), so Sessions
6–11 get it for nothing; the old detector of `s0.numbers` is gone. Answers that
accept digits (*le 5 juin*) are untouched. A unit test types every spelled
number of the course in digits.

**Checks.** `check-all` **97 of 97** on the final code; `fr.validate`
44,953, `fr.t-unit` 268. German: 80,874 altered answers, same verdict and
message. `--on` and `--arrive --grow 1.3` pass; `--matrix` 41 of 54, as before.
The decks keep their 3,772 cards, order and headwords: progress is untouched.

Still open: a human native speaker has not read or heard Stages 0 and 1A.

### Session 6 — 22 Dec 2026 · Stage 1B: places, time, joining, modals, pronominal verbs, imparfait (`plan-fr/S06-stage1b.md`)

**Branch.** `claude/eloquent-brown-h704z4`, on `main` with Session 5, its audit
and the teacher's reading. No §2 decision open: no question asked. Baseline
first, on an untouched copy.

**1 · The lessons.** 7 packs in `js/course/fr/` (`s1-prep, s1-time, s1-conj,
s1-modal, s1-pronominal, s1-imparfait, s1-verbprep`): **14 sheets, 53 rules, 89
drill sets, 793 items** (2 of the sets are tables made by the verb engine).

| Lesson | Sheets | Rules | Sets | Items |
|---|---:|---:|---:|---:|
| s1.prep · Preposiciones de lugar | 1 | 4 | 10 | 96 |
| s1.time · depuis, il y a, pendant, pour, en, dans | 2 | 7 | 11 | 102 |
| s1.conj · et, mais, donc, parce que, quand, si, que | 2 | 8 | 11 | 100 |
| s1.modal · pouvoir, vouloir, devoir, il faut | 2 | 7 | 11 | 99 |
| s1.savoir · savoir o connaître | 1 | 4 | 8 | 70 |
| s1.refl · Verbos pronominales | 2 | 8 | 11 | 99 |
| s1.im · Imparfait | (verb track) | (`gs:`) | 8 | 54 + tables |
| s1.pcim · passé composé o imparfait | 2 | 8 | 9 | 82 |
| s1.verbprep · Verbo + à / de | 2 | 7 | 10 | 91 |

- From Spanish outwards: *hace* → **il y a** or **depuis**; *regreso en diez
  minutos* → **dans**; *sino* → **mais**; *tengo que* → je dois, with nothing
  between; *me quedo, se cayó* lose their *se*; *comí = he comido* = j'ai mangé;
  *viví tres años* → j'ai habité; *pensar en* → penser **à**, *soñar con* →
  rêver **de**.
- `vf` on the written sentences of s1.im and s1.pcim: the verb log learns
  whether the imparfait or the passé composé is the weak one.
- **58 typical mistakes** in the validator, each named by its rule.
- 736 new Spanish glosses (2,650 of 2,650). ✍️ 5 new A2 prompts (40 in all).
- No deck addition: rare words were replaced; *skier* stays, glossed.
- The inventory: 200 of 430 exercises covered (46.5 %).
- Sheet budget: still 138 of 140 (s1.prep 1 sheet, s1.time 2: §11).

**2 · Reading.** One reader (Claude), **not a native speaker**, for forms,
naturalness and rules, and right answers refused. What it changed: *il ne faut
pas* is a prohibition, not «no hace falta» (a drill had it wrong, the sheet now
says it); *deux fois **par semaine*** is a habit, so imparfait; *besoin **du**
livre de Paul* keeps its article; a wrong option that spoken French says (*je me
suis mangé trois tacos*); about 55 more right answers accepted (*déjeunait*,
*du coup*, the *vous* of a question, *quand…* first or last). All 5,632 accepted
forms pass typed plainly; no wrong option and no «Corrige» prompt is accepted.

**3 · A bug mended (French only, `js/course-fr.js`).** A table's form typed with
its pronoun before *é / ê* was said «je j'écoute»: two such clips were in the
pack since Session 4. Now said as typed, with a test.

**4 · Pacing.** `sim --on` and `--arrive --grow 1.3` pass, the course done by 5
July. `--matrix`: **40 / 54, one under the 41 asked**. The one that changed is
«half the days skipped», seed 3 (17 July, was 13 July; 6 July + its margin). It
looks like chance: over 12 seeds of that scenario 10 now finish the course
before the exam, 8 did before, and 1 against 2 pass. Left as it is.

**5 · Tests.** `fr.validate` 44,953 → 60,118, `fr.t-unit` 268 → 429,
`t-course`, `t-edge`, `strings` pass; German `de.validate` 107,103 and
`de.t-unit` 945, as before. Full `check-all`: **97 / 97**.
The untouched copy gave 96 / 97: `day.t-sounds` (German) missed one line once
and passed when run again, so it is intermittent. `fr.sim-app-long` now also
asks for the nine lessons of Stage 1B: 105 days still reach them all.

**Voice.** 1,391 clips (45,166 characters), none refused; 51,032 / 51,032.
December: 618,366 of the 900,000 guard.

**Left for later.** A native speaker has not read or heard these lessons, and
nobody has listened to the new clips.

### Session 6 audit — 22 Dec 2026

Run on the learner's request, on the pushed session (`400feb9`). Read again in
full: the seven packs, every sheet, rule, drill, message, and the writing
prompts. **One reader (Claude), not a native speaker; nothing listened to.**

**1 · Content — found and mended.**
- **A hint that made another answer right:** *Je pars une semaine à Rome* was
  refused though its hint allowed it. The hint is clearer and both ways pass.
- **Right answers refused:** *Les dimanches, nous mangions…*; *Il leur faut du
  temps*.
- **The same sentence too often:** 44 sentences were in two or more sets of a
  lesson, some in four. 28 are left, never in more than two (chosen once,
  written later).
- **Thin rules:** *car* had 4 sentences and none written whole; *se laver les
  mains, comí = he comido, pour + tiempo* 6–7. And one of Session 4 («vous
  también es ustedes») had 3. Now 6 at least, 7 for Session 6.
- Items now: s1.prep 96 · s1.time 104 · s1.conj 103 · s1.modal 99 · s1.savoir
  70 · s1.refl 101 · s1.im 54 + tables · s1.pcim 84 · s1.verbprep 91 = **802**
  (the table above is the session as first pushed). Glosses 2,677 of 2,677.

**2 · Tracking and logs — nothing wrong.** Checked in the real app by a new
test, `tools/course-fr/t-upgrade-fr.mjs` (`fr.t-upgrade` in check-all): real
progress made without the last session's packs, then the update.
- 1,011 words and rules, the lessons done, XP, days and texts: unchanged. The
  nine lessons come next, in order. An older app opening the newer state (a
  phone not updated yet) keeps the new lessons and rules. The same run against
  the whole pre-Session-6 app: passes too.
- All 89 drill sets played to their end with a miss in each: no right answer
  refused, no wrong one passed, nothing wider than 360 px.
- Each new rule climbs to learned; a first miss opens its 🩹 repair, a second
  one takes it down a stage; both come back the same day. A miss counts
  against the rule the checker recognises, else the sentence's first `r`.
- The learning log quotes what was written with the right sentence; the usage
  log says the same; the verb log counts présent and imparfait, right and wrong.

**3 · Scale.** The saved state with every word met and every rule of the course
at its fullest: about 1.7 MB in the phone; in the cloud its largest part (the
rules) about 420 KB of the 1 MB a document may hold. The French course files:
888 KB, 220 KB compressed. The French voice: 169 MB. **To watch: the
repository's history is 1.6 GB**, since a re-recorded voice file stays in it for
good: record once per session, at the end.

**4 · Style.** The lesson page, 📖 Curso and ✍️ Escritura at 360 px match the
earlier lessons; same number of sheets, rules and questions a lesson. Nothing
added to any screen. Seen and left: in 📖 Curso at 360 px «Conversación»
touches its date by 1 px (shared style; from 390 px it doesn't).

**5 · German.** No German lesson, deck, voice or shared engine file is changed.
The red line of Session 6 (`day.t-sounds`) was the **test**: it tapped 🧵 Verb
Thread's buttons at random and sometimes never pressed Check with a word
chosen. Now it plays as a person does. The French 🎧 check waited a fixed half
second; it now waits for the word.

**6 · Guards for Sessions 7–11** (`fr.validate`): from Session 6 on, each rule
has **7 sentences or more, 2 of them written whole**, and no sentence is in 3
sets of a lesson; earlier lessons at least 6. `fr.t-upgrade` picks up the newest
session by itself.

**Checks.** `fr.validate` 60,118 → 61,276, `fr.t-unit` 429, `de.validate`
107,103, `de.t-unit` 945 as before; full `check-all`: **98 / 98**.

**Voice.** 50 clips (1,487 characters), none refused; 51,080 / 51,080.

### Session 7 — 23 Dec 2026 · Stage 1C: futur, comparison, adverbs, adjectives, infinitives, conditionnel, tout, orders with pronouns, the checkpoint (`plan-fr/S07-stage1c.md`)

**Branch.** `claude/nifty-brown-bujjbj`, on `main` with Session 6 and its
audit. No §2 decision open: no question asked. Baseline first, on an untouched
copy.

**1 · The lessons: Stage 1 is whole.** 8 packs in `js/course/fr/` (`s1-future,
s1-comp, s1-adverbs, s1-adjectives, s1-inf, s1-tout, s1-impron, s1-recap`):
**9 sheets, 36 rules, 84 drill sets, 741 items** (3 of the sets are tables made
by the verb engine).

| Lesson | Sheets | Rules | Sets | Items |
|---|---:|---:|---:|---:|
| s1.fu · Futur simple | (verb track) | (`gs:`) | 10 | 74 + tables |
| s1.comp · Comparativo y superlativo | 2 | 8 | 11 | 105 |
| s1.adv · Adverbios: -ment, bien / bon | 1 | 4 | 10 | 90 |
| s1.adj · beau / bel / belle, posición, colores | 2 | 8 | 11 | 106 |
| s1.inf · Verbo + à / de + infinitivo, pour, avant de | 2 | 8 | 13 | 116 |
| s1.co · Conditionnel | (verb track) | (`gs:`) | 10 | 80 + tables |
| s1.tout · tout, chaque, chacun, quelques | 1 | 4 | 9 | 81 |
| s1.impron · Imperativo con pronombres | 1 | 4 | 10 | 89 |
| s1.recap · Prueba: construir oraciones | — | (all of Stage 1) | 20 questions, 80 % | |

- From Spanish outwards: *como* and *que* are both **que**; *mejor* is
  **meilleur** or **mieux**; *la ciudad más cara* needs a second article; *cada /
  cada uno* → **chaque / chacun**; *cuando llegue* → quand + **futur**; *si
  tuviera* → si + **imparfait**; *voy **a** comer* with nothing, *olvidé comer*
  with **de**; *después de comer* → **après avoir mangé**; *dámelo* → donne-**le-moi**.
- *-rai / -rais* sound alike: a 1/2 choice by meaning (`fx.co.1`).
- **93 typical mistakes** in the validator, each named by its rule and a word of
  its message.
- 702 new Spanish glosses (3,379 of 3,379). ✍️ 5 new A2 prompts (45 in all).
- No deck addition. The inventory: 244 of 430 exercises covered (56.7 %).
- Sheet budget: still 138 of 140, each lesson with the sheets the plan estimated.

**2 · Reading.** One reader (Claude), **not a native speaker**: forms, rules,
naturalness, right answers refused, then as a demanding teacher. Changed on the
way: *une rue chère* → *une montre chère*, *chaque pays a une langue* → *un
drapeau*, *ne m'aide pas* → *ne m'oublie pas*; about 15 more right answers
accepted; messages that were vague or false on a neighbouring mistake (*prends-le*
for *les* was told about the **-s** of *manges-en*; *N'achète-le pas*, *chaque
jours*, *la ville plus grande*, *quand j'arrive*). Every accepted form passes
typed without accents, punctuation or hyphens.

**3 · A bug mended (French only, `js/verb-track-fr.js`).** The *tu* order of
*envoyer* (and *renvoyer*) was taught as «Envoies !». Now **Envoie !**, its voice
too, with a test.

**4 · Pacing.** `sim --on` and `--arrive --grow 1.3` pass, the course done by 5
July. `--matrix` **42 / 54**; the untouched copy, run the same day, 41 / 54, and
no scenario that passed there fails here. `fr.sim-app-long` now runs **135 days**
and asks for every lesson of Stage 1, the checkpoint included: all done, and
every rule asked.

**5 · Tests.** `fr.validate` 61,276 → 76,395 (give or take a few: random draws),
`fr.t-unit` 429 → 564, `t-course`, `t-edge`, `t-upgrade` (the new lessons over
real progress: nothing earlier changes), `strings` pass. German `de.validate`
107,103 and `de.t-unit` 945, as before; no German file changed. Full `check-all`:
**98 / 98**, as on the untouched copy.

**Voice.** 1,488 clips (47,445 characters), none refused; 52,567 / 52,567.
December: 667,611 of the 900,000 guard.

**Left for later.** A native speaker has not read or heard these lessons, and
nobody has listened to the new clips.

### Session 7 audit — 23 Dec 2026

Run on the learner's request, on the pushed session (`58a1a6b`). Read again in
full: the eight lessons, every sheet, rule, drill, message, the writing prompts.
Then tried by machine: 135 natural answers written on purpose, and about 80,000
answers with one slip in them. **One reader (Claude), not a native speaker;
nothing listened to.**

**1 · Content — found and mended.**
- **Right answers refused:** about 100 more forms pass now (*la semaine passée,
  lorsque / dès que, J'ai dormi très mal, Je prendrais un thé, avant de dîner,
  après avoir déjeuné, Ne t'en fais pas*…).
- **Wrong or odd answers accepted:** *très sérieuse et très sérieuse* (built by
  combining alternatives). Out, with a test for every lesson.
- **A sheet that called correct French wrong:** *la fois prochaine*. The
  question asks something else now. The validator also held *J'ai dormi très mal*
  as a mistake: it is right.
- **A message about another mistake:** *moin* was told «falta la concordancia»;
  *te clés* got the **-s** of *manges-en*; *entre elles* got *d'autres*.
- **Compared with the wrong answer:** with several right answers, *Quelle joli
  journée* was compared with *belle*. A tie now goes to the nearest spelling
  (French only). A message quotes what I wrote with its accents.
- Left as decided: *ne* dropped is right with a note, in all lessons; an answer
  in another tense or a fragment, where the drill trains the form, is refused.

**2 · Screens — two bugs since Session 4, mended.**
- **A blank tile in the word bank**, in 178 French sentences: the space before
  «?» or «:» became an empty piece. The bank also gave the first word away by its
  capital (*J'ai, Est-ce*), and wrote *marie, paul* small.
- **Asterisks shown as text** (*¿\*Bueno\* o bien?*) after «¿», before «…» and in
  two rule names and a title. The shared `gsMd` opens italics there too; in German
  no text had this, checked on every screen of the course.

**3 · Tracking and logs — nothing wrong.** `fr.t-upgrade` over real progress:
words, rules, XP, days and texts unchanged; every new rule climbs, a first miss
opens its 🩹 repair, a second takes it down a stage; the learning log, the usage
log and the verb log say the same. The verb log gets 56 sentences in futur, 48 in
conditionnel. **The Stage 1 checkpoint, played in the app:** 20 different
questions from 13–14 lessons; at 75 % it doesn't pass and comes back the next
day; at 80 % it passes, and the next lesson is Stage 2's first.

**4 · Scale.** French course files: 1.21 MB, 300 KB compressed (888 / 220 at
Session 6): at this pace about 2.4 MB / 600 KB when the course is whole. The
saved state grows only with rules met, about 170 bytes each: the
Session 6 estimate stands (420 KB of the 1 MB a cloud document holds). The voice:
177 MB. The repository: 1.65 GB. `--matrix` 42 / 54, as before.

**5 · Style.** Nothing added to any screen. A Session 7 lesson has 1.5 sheets,
6 rules, 98 questions, and 303 words a sheet (Session 6: 1.8, 6.6, 94, 329).
Nothing wider than 360 px.

**6 · German.** No German lesson, deck or voice is changed. Three shared places
are: no blank tile (German had none), an endings pattern means only those
endings, and italics after «¿». Its checks: `de.validate` 107,103 as before,
`de.t-unit` 945 → 948 (three new ones). One shared test
mended (below).

**7 · Guards for Sessions 8–11** (in `fr.t-unit`): no blank tile; no answer that
says the same thing twice; no markup in a name, none left over in a text; the
bank's capitals. And a new reader, `node tools/course-fr/slips.mjs`: every right
answer of a session with one slip in it. Session 7: 26,474 slips, 2 let pass,
both correct French (*J'ai d'autres projets demain*). The recipe's §2 asks for it.

**Checks.** `fr.validate` 76,950, `fr.t-unit` 564 → 576, `de.validate` 107,103,
`de.t-unit` 948. Full `check-all` on the final tree: **97 / 98**.
The red one, `day.t-sounds-fr`, was the test: Verb Thread counts a word missed on
its last column's own tone, and the test took that for silence. Seen again with
the old test (1 game in 28), 0 in 28 with the mended one; both languages pass.

**Voice.** 99 clips (3,587 characters), none refused; 52,664 / 52,664.
December: 671,198 of the 900,000 guard.

### Session 8 — 23 Dec 2026 · Stage 2A: relatives, y / en, two pronouns, subjonctif, conjunctions, quand, indirect questions, reported speech (`plan-fr/S08-stage2a.md`)

**Branch.** `claude/beautiful-cannon-wk113f`, on `main` with Session 7 and its
audit. No §2 decision open: no question asked. Baseline first, on an untouched
copy.

**1 · The lessons: the first ten of B1.** 7 packs in `js/course/fr/` (`s2-rel,
s2-relprep, s2-yen, s2-dpron, s2-subj, s2-conj, s2-disc`): **14 sheets, 53
rules, 94 drill sets, 812 items** (2 of the sets are tables made by the verb
engine).

| Lesson | Sheets | Rules | Sets | Items |
|---|---:|---:|---:|---:|
| s2.rel · Relativos: qui, que, où | 2 | 7 | 11 | 103 |
| s2.relprep · dont, ce qui / ce que, lequel | 2 | 8 | 10 | 90 |
| s2.yen · y / en con verbos | 1 | 4 | 9 | 81 |
| s2.dpron · Dos pronombres: me le, le lui, y en | 1 | 4 | 9 | 79 |
| s2.sj · Subjonctif | (verb track) | (`gs:`) | 9 | 63 + tables |
| s2.sjuse · ¿Indicativo o subjuntivo? | 2 | 7 | 10 | 88 |
| s2.conj · bien que, pour que, avant que · après que | 2 | 7 | 10 | 87 |
| s2.quand · Contraste: quand + futur · si o quand | 1 | 4 | 8 | 67 |
| s2.indq · Preguntas indirectas: si, ce que, où | 1 | 4 | 8 | 69 |
| s2.disc · Discurso indirecto y concordancia | 2 | 8 | 10 | 85 |

- From Spanish outwards: *que* is **qui** or **que**; *el día **que*** → le jour
  **où**; *lo que* → **ce qui / ce que**; *pienso **en** eso* → j'**y** pense; *se
  lo doy* → je **le lui** donne; *espero que vengas* → j'espère que +
  **indicatif**; *cuando llegues* → quand + **futur**; *aunque* → **bien que**
  + subjonctif, **même si** + indicatif; *me pidió que cerrara* → il m'a
  demandé **de fermer**.
- **76 typical mistakes** in the validator, each named by its rule and
  a word of its message; 50 right variants and 26 close wrong ones in `fr.t-unit`;
  every rule is produced at least twice (compose, answer, translate).
- 803 new Spanish glosses (4,182, none missing). ✍️ 6 new B1 prompts (51 in all).
- No deck addition. The inventory: 302 of 430 exercises covered (70.2 %).
- Sheet budget: still 138 of 140.

**2 · Reading.** One reader (Claude), **not a native speaker**: forms, rules,
naturalness, right answers refused, then each message on a wrong answer. Changed
on the way: sentences where the two subjects were the same person after *avant
que* and *à condition que* (against the sheet's own rule); an accepted-looking
wrong option; many more natural answers (*il se peut que, ce qu'il s'est passé,
le jour suivant, demain, s'il fait beau*…); messages that spoke of another
mistake (*dont … en, avant de que, peur que je*…). `slips.mjs 8`: 41,120 answers
with one slip, none let pass.

**3 · Engine (French only).** The optional *ne* of *avant qu'il **ne** parte* is
no negation: leaving it out no longer gets the «ne dropped» note.

**4 · Tests that were wrong, mended.** The table check took *que je parle* for
two subjects; the upgrade test wanted the first right answer in the log, where
the app rightly quotes the nearest one.

**5 · Pacing.** `sim --on` and `--arrive --grow 1.3` pass, all rules Known.
`--matrix` **42 / 54**, as at Session 7. `fr.sim-app-long` now runs **170 days**
and asks for these ten lessons too.

**6 · Tests.** `fr.validate` 76,950 → 95,842 (give or take a few: random draws),
`fr.t-unit` 576 → 673, `t-course`, `t-edge`, `t-upgrade` (the new lessons over
real progress: nothing earlier changes), `strings` pass. German `de.validate`
107,103 and `de.t-unit` 948, as before; no German file changed. Full `check-all`
on the untouched copy: 98 / 98; on this tree, see the audit below.

**Voice.** 1,957 clips (74,169 characters), none refused; 54,621 / 54,621.
December: 745,367 of the 900,000 guard.

**Left for later.** A native speaker has not read or heard these lessons, and
nobody has listened to the new clips. The plus-que-parfait of reported speech is
shown ready-made (*avait / était* + participle): its own lesson is Session 9's.

### Session 8 audit — 23 Dec 2026

Run on the learner's request, on the pushed session (`b0fd576`). Read again in
full: the ten lessons, every sheet, rule, quiz, all 812 items. Then tried by
machine: 139 natural answers written on purpose, 41,500 answers with one
slip and their messages read, every right answer of both courses typed the way
phones type it (170,000). **One reader (Claude), not a native speaker; nothing
listened to.**

**1 · Bugs in both apps, there before Session 8, mended.**
- **An answer without its *Oui, / Non,* (*Ja, / Nein,*) was refused:** «Tu penses
  souvent à ton pays ? (oui)» — *J'y pense souvent.* 496 French and 190 German
  answers. Now right, and the full answer is shown. Not where the little word is
  the point (*si*, *doch*, the lesson s1.resp), and never with the opposite word.
- **Wie geht’s with the curly apostrophe was refused in German:** iPhones
  type that one by default. *geht's, geht’s, gehts* are all right now.
- *E Mail, Email* for *E-Mail*; *A t il faim ?* without its hyphens: right (in
  French with the note about the hyphen).
- **The verb message dropped the accents of what I wrote** (*du fährt* → «not
  fahrt»): it quotes it as written.
- New check for all this: `tools/course/keys.mjs` (`de.keys`, `fr.keys`).

**2 · Content of Session 8 — found and mended.**
- **Correct French called wrong:** *appelle-moi quand tu arrives* and *dès que tu
  arrives*. The sheet now says they are heard, and the drill asks another
  sentence.
- **Explanations that weren't true of what was written:** *si tu m'accompagnes*
  was told about *bien que*; *je m'en souviens* (of a person) about à / de; the
  thing repeated was called a missing *lo*; *dè que*, «sobra de»; *ce que est
  arrivé*, about *qu'est-ce que*; *votres*, about the subjonctif; *Elle est où*
  without its *où*, about relatives.
- **Odd answers accepted:** *soyez patient* said to several people, *je sache
  français*.
- **More right answers:** about 25 (*c'est possible que, la fête où je suis
  invité, puisse m'entendre, dès que j'ai fini*…).
- **Rules made exact:** the *si* of a condition never takes the futur, the *si*
  of «no sé si» does; *il est probable que* + indicatif is the usual, the
  subjonctif is sometimes seen.

**3 · Tracking and logs — nothing wrong.** `fr.t-upgrade`: words, rules, XP, days
and texts unchanged by the update; every new rule climbs, a first miss opens its
🩹 repair, a second takes it down a stage; the learning log, the usage log and the
verb log agree; an older app keeps what it doesn't know.

**4 · Scale.** French course files: 1.55 MB, 385 KB compressed (1.21 / 300 at
Session 7); the German ones are 2.7 MB / 716 KB. Saved state in the upgrade
test: 401 KB of the 1 MB a cloud document holds. The voice: 188 MB.
`--matrix` 42 / 54, as before.

**5 · Style.** **«También correcto» was a wall:** it listed every accepted answer,
up to 81 sentences (200 French and 100 German items had more than three). Now the
three that differ most, and «+22» for the rest. A *Non,* left out is no longer
marked as a mistake in the correction. Nothing added to any screen. A Session 8 lesson has 1.5 sheets, 6
rules and 81 questions (Session 7: 1.5, 6, 98). Nothing wider than 360 px.

**6 · German.** No lesson, deck or voice is changed; the mends of point 1
only accept more or quote better, and point 5 shortens a list. `de.t-unit` 948 → 957.

**Checks.** `fr.validate` 95,988, `fr.t-unit` 682, `fr.keys` 71,440, `de.validate`
107,110 (it varies by a few), `de.t-unit` 957, `de.keys` 98,842; both courses' `t-course`, `t-edge`
and `sim` pass. The full `check-all` on the final tree: **100 / 100**
(the 98 of before, all as in the baseline, and `de.keys`, `fr.keys`).

**Voice.** 2,315 characters, none refused; 54,646 / 54,646. December:
747,682 of the 900,000 guard.

### Session 9 — 23 Dec 2026 · Stage 2B: plus-que-parfait, si, conditionnel passé, gérondif, passive, on, faire, compound modals, connectors, spoken French, emphasis, negation III, indefinites, the checkpoint (`plan-fr/S09-stage2b.md`)

**Branch.** `claude/pensive-fermat-8h9izc`, on `main` with Session 8 and its
audit. No §2 decision open: no question asked. Baseline first, on an untouched
copy.

**1 · The lessons: all fourteen, so Stage 2 (B1) is whole.** 12 packs in
`js/course/fr/` (`s2-pq, s2-cond, s2-ge, s2-passive, s2-faire, s2-modpf,
s2-connect, s2-oral, s2-relief, s2-neg3, s2-indef, s2-recap`): **11 sheets, 44
rules, 108 drill sets, 892 items** (some sets are tables made by the verb engine).

| Lesson | Sheets | Rules | Sets | Items |
|---|---:|---:|---:|---:|
| s2.pq · Plus-que-parfait | (verb track) | (`gs:`) | 9 | 69 + tables |
| s2.cond · Si: si + présent · si + imparfait | 2 | 8 | 11 | 92 |
| s2.cp · Conditionnel passé | (verb track) | (`gs:`) | 8 | 58 + tables |
| s2.ge · Gérondif y participe présent | (verb track) | (`gs:`) | 9 | 68 + tables |
| s2.pv · Voz pasiva | (verb track) | (`gs:`) | 7 | 60 |
| s2.on · on, se + verbo, se faire + infinitivo | 1 | 4 | 7 | 59 |
| s2.faire · faire / laisser + infinitivo | 1 | 4 | 8 | 65 |
| s2.modpf · j'ai dû, j'aurais dû / pu / voulu | 1 | 4 | 8 | 67 |
| s2.connect · Conectores para escribir | 2 | 8 | 10 | 87 |
| s2.oral · Francés hablado | 1 | 4 | 8 | 70 |
| s2.relief · Énfasis: c'est … qui / que, moi, je … | 1 | 4 | 8 | 67 |
| s2.neg3 · ni … ni, aucun, nulle part | 1 | 4 | 7 | 62 |
| s2.indef · quelqu'un, quelque chose, n'importe qui | 1 | 4 | 8 | 68 |
| s2.recap · Prueba: oraciones largas | — | — | (drawn from Stage 2) | — |

- From Spanish outwards: *si **tuviera*** → si j'**avais**, never *si j'aurais*;
  *¡ojalá…!* → **si seulement** or *j'espère que*; *estoy comiendo* → je mange /
  **en train de**, never *je suis mangeant*; *se habla, me robaron* → **on**;
  *mando arreglar* → je **fais réparer**; *tuve que / tenía que / debí haber* →
  **ai dû / devais / aurais dû**; *por lo tanto* is **donc**, not *pourtant*;
  *algo bueno* → quelque chose **de** bon; *cualquiera* → **n'importe qui**.
- The third *si* (*si j'avais su, je serais venu*) is trained in s2.cp.
- **70 typical mistakes** in the validator; about 100 right variants and 14
  close wrong ones in `fr.t-unit`.
- 845 new Spanish glosses, none missing. ✍️ 6 new B1 prompts (57 in all).
- No deck addition. The inventory: 367 of 430 exercises covered (85.3 %).
- Sheet budget: under the 140 (validator).

**2 · Reading.** One reader (Claude), **not a native speaker**: every sheet and
item read twice, natural answers written on purpose, 38,344 answers with one slip
tried (one passes: *elle elle*, harmless) and their messages read. Changed on the
way: messages that spoke of another mistake (*aurai* for *aurais*, *doit* for *a
dû*, *ici où*…), odd sentences, *ni allemand ni **le** russe* accepted, about 60
more right answers.

**3 · Engine (French only).** An item can say `ne: true`: there the *ne* is what
is asked (s2.oral, «escríbelo como se escribe»), and leaving it out is a miss;
everywhere else it stays right with its note. One line of the shared
`js/course-de.js`, behind `CX_FR`. *On va nulle part* gets the spoken note too.

**4 · Voice of the dropped *ne*.** *Y a plus de lait* (*ya no hay*) carries a sound
hint so that *plus* is said /ply/: with its *s* it would mean the opposite.

**5 · Pacing.** `sim --on` and `--arrive --grow 1.3` pass, the course done by 5
July, all rules Known. `--matrix` **42 / 54**, as at Session 8.

**6 · Tests.** `fr.validate` 95,988 → 115,201 (it varies a little: random draws),
`fr.t-unit` 682 → 831, `fr.keys` 71,440 → 88,053, none refused; `t-course`, `t-edge`,
`t-upgrade` (the new lessons over real progress) pass. German as in the baseline:
`de.validate` 107,116, `de.t-unit` 957, `de.keys` 98,842. The full `check-all`: 98 of
100 in the first run, the other two mended and passing since — `fr.sim-app-long`
stopped at day 170, before the last lessons (now **215 days**, about 14 minutes),
and `t-sounds`' random taps in 🔤 Scramble sometimes undid its own letters
(it now taps free ones).

**Voice.** 1,944 clips (75,473 characters), none refused; 56,590 / 56,590.
December: 823,426 of the 900,000 guard. The French voice: 202 MB (188 before).

**Left for later.** A native speaker has not read or heard these lessons, and
nobody has listened to the new clips. *Non, il y en a plus* is one recording for
two meanings (*hay más* and, spoken, *ya no hay*): it keeps the Session 7 clip.

### Session 9 audit — 23 Dec 2026

Run on the learner's request, on the pushed session (`bb5b5c2`). The fourteen
lessons read again (sheets, quizzes, sets, models). Then tried by machine: 215
natural answers and 114 wrong ones written on purpose, 39,667 answers with one slip, every
right answer typed the way phones type it, 2,493 screens at 360 px. **One reader
(Claude), not a native speaker; nothing listened to.**

**1 · The gap: right French refused.** 108 of the 215 natural answers. Now 169 are
right; the 46 left are refused on purpose (another word, digits, *parce que
il*, a plural for a singular, *tu* where *t'* is drilled…) or are rare. Mended in the checker
(French only), so in **all** the lessons:
- **A woman speaking:** *je suis fatiguée, nous sommes sorties* where the answer
  only said *fatigué*: right, with a note. Never a false agreement (*je me suis
  lavée les mains, faite couper*), nor when the question names a man. (Its first version let *arrivéee, je suis pase* through: 50,454 answers with a wrong ending found it, and it was rewritten from a list of real words.)
- ***Je paye* = *je paie*** (and *essayer*…): it was told «el verbo es paie, no paye».
- ***T'as, t'es*** for *tu as, tu es*: right, with a note, except where the written
  form is asked. It was told «falta el sujeto».
- ***Je t'aide si tu veux*** for *Si tu veux, je t'aide* (also *quand, lorsque, dès que*).
- And about 70 answers added item by item (*à moins qu'il pleuve* with the futur, *il
  fallait que j'aille, c'est pourquoi, il paraît que*…).

**2 · Messages that weren't true of what was written:** *car* («falta que»); *il
avait neigé* («va con être»); the futur with *à moins que* («después de si no va
futur»); *fut construite* («falta été»: it is the passé simple, and now it says
so); *quand je suis arrivé, la bouche pleine* («raíz + -ant»). A set's swap message
is no longer said of a whole other sentence (seven or more words apart).

**3 · Content mended.** *Debiste haberme dicho* took the odd *Tu aurais dû me dire*:
now *habérmelo dicho* → *me **le** dire*. A quiz to put in order had two right orders
(*nulle part*). «(tú)» took *Fermez*. *Aucune de mes amies* was accepted for *amigos*. *Las
cartas **son** escritas* → *están*. **En effet** (not *en fait*) was in the plan (§5) and
nowhere in the course: it is in s2.connect, with a quiz.

**4 · Tracking and logs — nothing wrong.** `fr.t-upgrade` (46): the lessons arrive over
real progress and nothing earlier changes; every new rule climbs, a miss opens its
🩹 repair, a second one drops it; the learning log, the usage log and the verb log agree; an
older app keeps what it doesn't know. The new notes are never logged as mistakes.

**5 · Scale.** French course files: 1.91 MB, 481 KB compressed (1.55 / 385 at Session
8). Saved state in the upgrade test: 422 KB of the 1 MB a cloud document holds (401). A
wrong answer is checked in 0.6 ms on average. The site: 469 MB, half of the 1 GB GitHub Pages allows; the repository's
history: 1.8 GB (each recording adds up to 70 MB: record once a session).

**6 · Style.** Nothing wider than 360 px; nothing added to any screen. A Session 9
lesson: 1 sheet or none (two have 2), at most 8 rules, 7–11 sets.

**7 · German.** No lesson, deck or voice changed; the shared files only gained
lines behind `CX_FR`. `de.validate` 107,116, `de.t-unit` 957, `de.keys` 98,842: as in the
baseline.

**Tests.** `tools/course-fr/natural.txt`: the answers tried by hand, right and
wrong, run by `fr.t-unit` from now on. `fr.validate` 115,530, `fr.t-unit` 831 → 1,144,
`fr.keys` 88,712, none refused. The full `check-all`:
**100 / 100**; the French checks run again after the last change pass too.
`--matrix` 42 / 54, as at Sessions 8 and 9; `--on` and `--arrive --grow 1.3` pass.

**Voice.** 67 texts (2,419 characters), none refused; 56,648 / 56,648. December:
825,845 of the 900,000 guard.

### Session 10 — 23 Dec 2026 · 💬 the seven conversation units (`plan-fr/S10-conversation.md`)

**Built.** s3.greet, s3.way, s3.shop, s3.food, s3.health, s3.travel, s3.opinion:
14 sheets, 42 rules, 63 drill sets (567 items), 109 quiz questions, 7 writing prompts,
723 Spanish lines in `es.js`. Each sheet is a **conversation** (10 or so lines in chat
bubbles, 140 lines in all; every line plays on a tap, its Spanish under it) between the
same people: Ana and Diego, Mexicans in France. Inventory 19.6–19.40. Each unit: what
do you answer · the missing word · put the conversation in order · the missing line
(«…» — ___ — «…») · mend it or say it more politely (or from *tu* to *vous*) · your own answers · build ·
translate · eight things to write.

- **For a Mexican in France:** *la carte* isn't *le menu*, *un café* is an espresso, *à
  point* is redder than at home, *je n'ai plus faim* (never *je suis plein*); *gripa* is
  *un rhume* (*la grippe* frightens people), *une ordonnance* isn't *une recette*; *je le
  prends* without *me*; *tout droit* / *à droite*; *la bise*, *tu / vous*; *il
  manque une serviette*, *serait-il possible de…*
- **s3.opinion** is the DELF oral, part 3: topic, opinion, two reasons with an example, the
  other side, conclusion — then the examiner disagrees.
- The German *school* slot is *Médico y farmacia*; the bus unit lives inside *Pedir el camino*.

**The checker (French only, 💬 units only).** *Bonjour, … s'il vous plaît / merci / madame*
around a right line is right; around a wrong one, the line keeps its own message.
*S'il te plaît* with *vous* is told not to mix. `CXF.polite`, `js/course-fr.js`.

**Read and tried.** 226 natural answers and 49 wrong ones tried before recording: 132 of the natural ones were
refused at first. 114 were added, a few left out on purpose (digits, *la grippe*, another
word), and wrong answers that got no message now get one. The list is in `natural.txt`. 33,040 answers
with one slip: 8 let pass, all a doubled polite word (*merci, merci*); the messages read by sample. Then the seven units read whole as a strict teacher would.
**One reader (Claude), not a native speaker; nothing listened to.**

**Mended on the way.** `cxJournal` drops a second prompt with the same id without a word: two
of the new prompts were lost that way. Now the validator compares what is written with what
the app holds. In French the shared screens said "Conversation" in English: now Spanish.

**Tests.** `fr.validate` 130,626, `fr.t-unit` 1,144 → 1,425, `fr.keys` 106,117, none refused.
German as in the baseline: `de.validate` 107,116, `de.t-unit` 957, `de.keys` 98,842.
`--matrix` **43 / 54** (42 before, the same scenarios plus one); `--on` and `--arrive --grow 1.3`
pass. `fr.sim-app-long` must now also reach the seven units. The full `check-all`: **100 / 100**.

**Voice.** 1,830 clips (67,840 characters); 58,478 / 58,478. December: 893,685 of the
900,000 guard.

**Left for later.** A native speaker's reading, and listening to the clips. What is said by
several speakers is all in one voice (Aoede), as in German.

### Session 10 audit — 23 Dec 2026

Run on the learner's request, on the pushed session (`c88aa64`). The seven units read
again whole. Then tried by machine: 629 natural answers and about 200 wrong ones
written by hand, 33,040 answers with one slip, every right answer typed the way phones
type it, every question of the course in its wrong orders. **One reader (Claude), not a native
speaker; nothing listened to.**

**1 · Wrong French that counted as right.** *Est-ce que tu as quel âge ?*, *As-tu quel
âge ?*: a question word may come last only in the plain question (*Tu as quel âge ?*). In
29 sets, since the first sessions, the checker built those forms itself: 174 of 174 were
let pass. Now none, with a message that says why (`CXF.wrongOrder`), and it never speaks on any
of the course's 20,000 right lines.

**2 · Nonsense taken as right.** In answers of two sentences the checker moved words from one
into the other (*Est-ce que je ne peux pas. C'est possible mercredi ?*): seven sets in French, and
one in **German** (d31.7, *Wir schon? jetzt müssen noch viel einkaufen.*). Mended in both.

**3 · Right French refused.** 264 of 354 new natural answers. Now 28, on purpose (another
word, no *por favor* where it is asked). About 420 lines went into a new field, **`also`**: accepted, but not
taught: never recorded, never shown, never taken as the closest answer. So accepting more costs no
voice and doesn't crowd the screen.

**4 · Messages.** 162 wrong answers: none let pass. Some 35 frequent mistakes of a Spanish
speaker had no reason given and now do (*en pied, j'ai fièvre, constipé, sort* for *part, il
faut* for *il manque, tu as la raison*…). For every lesson: *à le dos* → **au**, *de le sport* → **du**,
*du âge* → **de l'**; and the **wrong gender of a noun** says so from the decks (*la musée* → «**musée** es
masculino: **le musée**»; *ta adresse* → **ton adresse**): of 1,257 sentences typed with the other article, 848 name it, and
it keeps quiet about jobs a woman has too (*ma chef*). *Je pense que ce n'est pas possible* is told it is right French, not a mistake. Rarer mistakes
still get only the lesson's rule.

**5 · Content mended.** One quiz said *il* of *la veste*. Nothing else.

**6 · Tracking and logs.** One bug, older than this session: *pourriez-vous, feras-tu, as-tu
fait* were read as one word, so the **verb log** noted a miss for a right verb when another word of the
sentence was wrong (some 20 questions). Mended; and a line right with another verb no longer credits the one
it didn't use. What was logged before is left as it is. The rest agrees: every rule climbs, a miss opens its 🩹 repair,
a second one drops it; learning, usage and verb logs say the same; an older app keeps
what it doesn't know. The upgrade test now types a real mistake in **every** new lesson (it did in four of seven).

**6b · A verb lesson that never came back.** The long simulation (215 days) found it: on mixed days two
questions come from the verb lessons, picked by exercise set, so with ten lessons the **passive** (s2.pv) was
never asked once done. Now one question each from the two lessons asked least (`cxPartList`, French only):
three seeds, 3 to 8 answers a lesson, none left out.

**7 · Scale.** French course files: 2.23 MB, 566 KB compressed (German 2.4 MB). Saved state in the
upgrade test: 419 KB of the 1 MB a cloud document holds. A wrong answer is checked in about 1 ms
(44 ms the first time). The site: 529 MB of the 1 GB GitHub Pages allows (213 MB is the French voice);
the history: 1.9 GB.

**8 · Style.** Nothing wider than 360 px. Each unit: 2 sheets, 6 rules, 9 sets, 81 items (German
units: 2, 7, 7–13, 71–132). An accepted line with a slip showed the same sentence twice: once now.

**9 · German.** One bug found and mended (point 2). No lesson, deck or voice changed; the rest of what
the shared files gained is behind `CX_FR`. `de.validate` 107,117 and `de.t-unit` 958: the baseline plus one check each, both new.
`de.keys` 98,842, as before.

**Tests.** `natural.txt` holds the new answers; `fr.t-unit` 1,425 → 1,936, `fr.validate` 130,635,
`fr.keys` 106,117, none refused. `--matrix` 43 / 54 (the misses are the long breaks and the late starts, as always);
`--on` and `--arrive --grow 1.3` pass. The full `check-all`: 99 / 100, the miss being 6b;
mended, then every French check and the quick German ones run again: 
**33 / 33** and **19 / 19**.

**Voice.** Nothing recorded, nothing needed: 58,478 / 58,478. December stays at 893,685.

### Session 11 — 23 Dec 2026 · the bonus after B1, 🎓 Examen and its mocks (`plan-fr/S11-bonus-exam.md`)

**Branch.** `claude/determined-johnson-rmo5xc`, on `main` with Session 10 and its audit
(`6af4e96`). No §2 decision open. Baseline first (`check-all --fast`, on a clean copy): 32 / 32.

**1 · The bonus.** s4.ps, s4.sjp, s4.fa, s4.ppacc, s4.nom, s4.pvx, s4.ne: 7 sheets, 28 rules,
52 drill sets (453 items), 52 quiz questions, 7 writing prompts, 455 Spanish lines in `es.js`.
They open when everything else is done (in the simulation, 10 July 2027, all seven by 10 August).

- **Passé simple** is only read: a pick, the passé composé of a story's verb, the order of a
  story. Never asked for as an answer. *Fue* → *il fut* or *il alla*.
- **Futur antérieur**: *cuando hayas terminado* → *quand tu **auras** fini*, no subjunctive.
- **Subjonctif passé**: *que se haya ido* → *qu'il **soit** parti*; *j'espère que* + indicative.
- ***ne* expletivo**: the comparison is *hasta que **no** llegue*; without it is right too.

**2 · 🎓 Examen.** ☰ row, 📖 Curso row, Today line, and the screen, all in Spanish (*simulacro*):
the DELF B1 countdown, where I stand, two mocks a month (the same calendar as in German), and
what each of the four parts asks, in the app and outside it. **New in French: the mock's text.** After the
20 questions, one writing task and then a checklist to read it as an examiner would. It
doesn't change the result. Level: A1 40 words, A2 80, B1 160 — because the first mock comes after three
lessons, when 160 words would be out of reach. It is an ordinary journal entry with two more fields (`m`, `k`),
so sync, logs and backups carry it with no change.

**3 · The engine.** Two new tenses in the French verb engine, `fa` (futur antérieur) and `sp`
(subjonctif passé), read by the checker, the verb bridge and the verb log.

**4 · Coverage and parity.** 430 of 430 exercises (100 %), every German lesson carried or dropped with its reason.

**5 · Mended on the way.** With a bonus lesson next, `cxLevel()` fell back to A1, so the texts asked would
have been A1 ones after finishing B1. Mended in French. German has the same thing (once only
s4.ext is left, checked on the model) and is **left as it is**: this session doesn't touch German. For Session 12.

**6 · German.** Exam screen, ☰ menu, Course row, Today line and mock result compared before and after in 116
states: identical to the letter. German tests: not one line changed.

**Read and tried.** The seven lessons read whole again as a strict teacher; natural answers tried by hand
(`natural.txt`); 12,152 answers with one slip, 29 let pass (right variants or commas). One thing mended in the reading (a drill
said «la única forma que existe» with *perdition* among the options, which does exist).
**One reader (Claude), not a native speaker; nothing listened to.**

**Tests.** `fr.validate` 138,941, `fr.t-unit` 1,936 → 2,265, `fr.keys` 111,217, none refused. German:
`de.validate` 107,129, `de.t-unit` 958, none failed. `--on` and `--arrive --grow 1.3` pass.
The full `check-all`: **98 / 100**. The two misses:

- `audio.tests`: the French list of phrases was out of date (mended), and it asks for a recording of every
  line: **red until the 737 clips are recorded in January.** The test isn't loosened.
- `vt.t-slots-tense` (German game): *heißen*, Konjunktiv II, *du*: *hießt* graded instead of pointed out. Taken here for a chance of
  the test; **it was a real bug of the app**, rare and older than this session: mended in the audit below.

Afterwards one drill instruction, comments and the long run's list were touched; the checks they concern ran
again, all green. `fr.sim-app-long` now lasts **245 days** (215) and must reach the seven bonus lessons: it does.

`--matrix` **42 / 54** (43 before): *half the days skipped*, seed 3, ends with 335 rules of 346 consolidated instead of 342
(339 needed). Over 24 seeds of that scenario: 2 pass with the old code, 1 with the new; on average some 3.5 rules
fewer, with single seeds from −34 to +22, and the last lesson on the same day in every one. It looks like chance; a small cost of the bonus
when half the days are skipped isn't ruled out.

**Voice.** Nothing recorded: December has 6,315 characters left and this session needs about 29,000. See below.

**Left for later.** The voice (January); a native speaker's reading. (The German `cxLevel()`: mended in the audit below.)

### Session 11 audit — 23 Dec 2026

Run on the learner's request, on the pushed session (`24af698`). 474 natural answers and 193 wrong ones written
by hand over the seven bonus lessons; 12,152 answers with one slip; every form of every German verb typed for
every other tense; the Exam and its text driven in the real app through their edge cases; every page of the seven
sheets measured on a 360 px phone. **One reader (Claude), not a native speaker; nothing listened to.**

**1 · German: two bugs, both older than the French session.**

- **The Verb game counted another tense as a plain mistake.** When two tenses share one form (*du hießest*), the
  game gave up looking at the whole other tense, so *du hießt* typed for Konjunktiv II was simply wrong, with no
  “that's the past”. 90 forms of some 26 verbs (*gehen, bleiben, halten, lassen*…); now 0 of 144,343. `t-slots-tense`
  tries them all, no longer by chance. French: 0 of 397,040, before and after.
- **The writing level.** With only the C1 bonus lesson left, the texts asked would have gone back to A1. Now B1.

**2 · Right French refused.** 206 of the 474. Now 53, on purpose: another idea, a fragment where the
task wants the sentence, digits where it asks for words, or right French that dodges the point (it says
so). None of the 193 wrong ones passes. The accepted lines went into `also`: no voice, nothing on screen.
One gap was general: **a woman speaking after *d'être***. *Je suis désolée d'être arrivée* was refused in several places, and
the mixed *désolée d'être arrivé* passed in two. Now both words must agree, whoever speaks (`cxfInfSelf`).

**3 · Messages.** Some said a false rule about right French (*quand il sera réparé*, *plus de places*): taken out, and the answer accepted.
About 40 new ones for a Spanish speaker's slips (*content de que, dedans deux ans, vivu, boivable, annulement*…).
They were then tried on 13,798 made-up mistakes, and the six that spoke out of place were narrowed.

**4 · Logs.** The learning log and the copied texts didn't say which text belongs to a mock: they do now, with the
checklist (“the text of the … mock, my own checklist 4/6”); the report says if the text is still to write. The rest agrees:
the mock's score, its missed rules, the bonus rules, the tenses.

**5 · Two devices.** Ticks made on one device could be lost to the other's older copy. A line ticked on either stays ticked.

**6 · Long texts.** A text was cut at 2,000 characters without a word (some 340 words). Now 4,000, and the box takes no more than it keeps. Both apps.

**7 · Tracking.** Every rule a mock misses waits at the head of the reviews; the 28 bonus rules enter them; a miss marks its rule.
Tried and right: a practice mock (nothing kept, no text), a mock late, one missed, the text left half-written and taken up again,
written after the next mock opened, corrected, deleted; no finish date, one past, today, tomorrow, 2030.

**8 · Style.** The bonus sheets are as dense as B1's: 4 pages each, 99 words a page on average (93), 154 at most (146);
nothing wider than 360 px. On a computer, Enter on the mock's result now goes to the text, not to *Después*.

**9 · Scale.** French course files 2.46 MB, 625 KB compressed (German 2.71 MB, 720 KB). A wrong answer is checked in 0.7 ms on average
(42 ms the first time). The site 529 MB of 1 GB, the history 1.9 GB: as before.

**Tests.** `fr.validate` some 138,944 (it shuffles: one more or less each run), `fr.t-unit` 2,265 → 2,889, `fr.keys` 111,217;
`de.validate` 107,130, `de.t-unit` 958 → 959, `de.keys` 98,842; none failed. The full `check-all`: **99 / 100** (98 before);
the miss is `audio.tests`, only for the 737 recordings that wait for January. `--matrix` 42 / 54, the same as before the audit;
`--arrive --grow 1.3` passes, 346 / 346 rules known.

**Voice.** Nothing recorded. No line to be said changed: still 737 clips (29,062 characters) for January; December stays at 893,685.

### Session 12 — 24 Dec 2026 · the closing audit (`plan-fr/S12-closing.md`)

**Branch.** `claude/trusting-mayer-e4oyrf`. No §2 decision open. Baseline first (`check-all --fast`, on a clean copy): 32 / 32.

**1 · Feature by feature.** `tools/fr-parity/CHECKLIST.md`: no open row. Every screen of both real apps opened side by side, phone and
desktop (`t-screens-parity.mjs`, new), and the German app's own tests run on the French one: the 22 that hold as they are
(games at every rank and twist, bonus rounds, the day's end, the logs…) are now in `check-all`. The others play German words;
French has its own. What was open, and is closed:

- **✍️ The day's text ran out of topics** in French long before the finish date and began to repeat; in German it has a bank of its own.
  Now 60 French topics by level (`writing-bank.js`): none repeats before the finish date.
- The learning log and one screen still said “German”.
- The Spanish of some verb forms (*desconfiar*, pronouns joined to the verb).

**2 · Three readers** (independent agents, a third of the course each, not native speakers). Between them they typed some 4,300 answers of their own.

- **40 defects mended**: some 32 glosses that didn't match or weren't Mexican (*alcaldía* → *ayuntamiento*, *lavavajillas*…), a few
  unnatural or ungrammatical taught answers, two rules that said too much.
- **1,478 right answers that were refused** are now accepted (`also`: no voice, nothing on screen), and stay in `natural.txt`. 29 stay out on
  purpose: another idea, or French that dodges the point.
- **Messages that said something false** about a right sentence: the engine now looks at the rest of the line before it speaks
  (options `if`, `no`, `next`, `same`, `lone`, `end`), and some 55 detectors were narrowed or added. 24 checks keep them so.
- `prn.pl` and `dmo.de` have 7 sentences; the validator asks 7 of every rule.

**Known, and left.** A right sentence that dodges the drill can still get a message about the drill rather than about the sentence;
*Moi, je…* in front of an answer is refused where the lesson isn't about it; some short answers get no message.

**3 · German.** Not one test changed. The Anki forecast (German only) is 19 px wider than a 360 px phone: older than this work, left as it is.

**4 · Tests.** `fr.validate` 139,222, `fr.t-unit` 2,889 → 4,400, `de.validate` 107,132, `de.t-unit` 959, `de.keys` 98,842; none failed. Both test
profiles load with the same word records under the old and the new code. The full `check-all`: **121 / 123**. The two misses:

- `audio.tests`: only for the 746 recordings that wait for January. The test isn't loosened.
- `fr.t-edge`: it swaps *le* and *la* and wants every line refused, but *elle nous **la** dira* (la réponse) is right and accepted since this
  session: a pronoun, not an article. The test now knows that one case (a pronoun after *nous, vous, me…* and a line the lesson accepts); run again, passes.

`--matrix` **42 / 54**, as at Session 11, the same four situations three seeds each: half the days skipped (17 July to 11 August), a 45-day break
in spring (21–23 July), a start 5 or 6.5 months late (less than a day a sheet: it can't be met). German's 54 / 54 is from an earlier session, not run again here.
Instead of the 150 days asked, `fr.sim-app-long` plays 245, to the finish date: passes.

**5 · Voice.** Nothing recorded: see below.

**6 · Size.** The site's voice files are 478 MB (of GitHub Pages' 1 GB); the repository with its history, 2.0 GB, nearly all of it voice. Every recording
rewrites whole voice files of up to 13 MB, so it's better to record rarely and all at once. Nothing to do yet; cutting the history down is a decision of the learner.

**Still wanted.** A native speaker's reading; somebody listening to the voice.

### Session 12 audit — 24 Dec 2026 · content, safety of the progress, scale, messages, German, voice

**1 · 🔴 Progress could be wiped (both apps, older than the French plan) — fixed.** If the phone's own copy was ever cut or
unreadable while its sync record survived, the app took the cloud as «already here» and sent its empty copy **over it**. Shown
with two simulated devices (0 of 1,082 word records left), then fixed (`state.js loadState`: no copy → no sync record → the cloud
comes down whole first). New scenario `damaged` in `sync/sim-two-devices.mjs`, both apps: every record, the streak, the XP and the settings come back.

**2 · A year didn't fit the phone — fixed.** After 330 simulated days one app's saved state is 3.5–3.9 million characters. A phone gives
the whole site about 5 MB, for both apps, and may count two bytes a character; a refused save was only written to the console. Past 600,000 characters the
phone's copy is now stored **packed** (3.8 million → 0.41 million, read back and compared before it's trusted); under it, plain as always. Only the
device's storage: the cloud, the sync and the backup file don't change. If the phone is still full, the app says so. `sync/test-local-pack.mjs`, new.
The largest cloud document after a year: 303 KB (limit 1,024). With every word of the decks known, at a quarter of the computer's speed: Today's session is built in 0.55 s, a wrong answer explained in 0.2 s at most.

**3 · Content.** All 60 writing topics and all 1,478 `also` answers read again: one wrong (*cinq heures moins quart*), removed. «Désolée» is right wherever «désolé» is.
An `also` answer without its *Oui, / Non, / bien sûr* was refused (392 ways of typing): accepted. `keys` now types the `also` answers too (140,522 lines, in two halves).

**4 · «Why it's wrong».** Every kind of message of both courses, listed on real sentences and read. **German**: some 40 of 292 kinds said something untrue of some
sentence (a modal «very last», «no *ein* with a job» for *eine Laptop*…): detectors take conditions now and a true, plain message is the fallback. **French**: some 20
the same way. 22 new checks hold them. What counts as right didn't change in German.

**5 · Style.** 536 screens, sheets, lessons and drills of both apps measured at 360 px: nothing overflows, no text cut (`course/t-width.mjs`, new, in check-all).
German's Anki forecast: 19 px too wide, **its bars invisible**, and its day table read as ✓ / ✗ on a phone: the three fixed.

**6 · Tracking.** 330 days of each app, day by day: logs, usage report, course credits, cloud round trips agree. Two of the simulation's own
expectations were wrong and are corrected: a 30-question test-out is one card, with no place for a bonus round between questions.
Two real slips, both apps, fixed: after a passed test-out the day's plan asked one answer more than the course has (a half rounded up twice); with two
quests open, one needing less than its share, the rest of the room went unused (Regular 28 cards, Long 30, for the same day).

**7 · Voice.** The 746 recordings that waited are made (29,485 characters; December **923,170**, stop set at 930,000, nothing charged).

**8 · Tests.** The full `check-all`: **127 / 127**, `audio.tests` among them (123 before, 1 split in two and 3 new). `--matrix`: German **54 / 54**, French **42 / 54**, the same four
situations as before (half the days skipped, a long break in spring, a start months late). No German check was loosened.

**For whoever comes next.** (a) December is closed for voice: some 26,000 characters to the ceiling. (b) `thread-ear`, about 216,000, is optional: the phone's voice reads those forms.
(c) A version older than this one can't read a packed copy: don't publish an older `state.js` again. (d) `sim-app` for over 200 days needs some 6 GB of memory: one at a time.
(e) Still wanted: a native speaker's reading, somebody listening to the voice, a decision on the repository's size.

### After closing — 24 Dec 2026 · lesson order and what French was missing (asked for by the learner)

**Order.** `s0.etre` is new, second after the sounds: être, avoir, *aller, faire, venir, prendre*, *vouloir, pouvoir,
devoir* and the *-er* verbs, whose sheets (`pr1–pr4`, `pr7`) `s0.verbs` used to give after twelve lessons that already
needed them; `s0.verbs` keeps the rest. The plus-que-parfait comes before reported speech, the adverbs before their
comparison. German: only `s1.conj2` (weil, dass, wenn) moved, to just before `s1.pf`.

**New points, in lessons that were there** (the 140-sheet budget is now full, so only one new sheet):
celui, celle, ceux, celles · le mien, la tienne · c'est à moi (`cxf.clu1`, third sheet of `s2.rel`, exercises 3.25–3.30);
*avec moi, pour lui, sans eux* (`prn.ton`, in `s0.pron`); *non seulement … mais aussi*, *si / tellement … que*, *malgré*
(`s2.connect`); *soit … soit* (`s2.neg3`); *au cas où* + conditionnel (`cjs.cas`, in `s2.conj`).

**More verb practice.** passé composé +55 sentences, passive +36, subjonctif +18, imparfait +18, and one more set each for the
futur, conditionnel, plus-que-parfait, gérondif and conditionnel passé.

**Progress.** No id changed. `cxfNewRules` (`js/course-fr.js`, once a day): a rule added to a sheet already passed goes into
review like one just learned; nothing that has a record is touched. Checked in both apps, old version against new, on the same
saved progress: every word, rule, verb sheet and finished lesson identical.

### After closing II — 24–25 Dec 2026 · work, housing, offices; reading and listening (asked for by the learner)

- **Three 💬 units (82 → 85 lessons):** `s3.home` (renting and living in a flat, after `s1.recap`), `s3.work` (the interview and the
  office, after `s2.cond`), `s3.office` (the counter, papers, deadlines, after `s2.indq`); inventory 19.41–19.55. They are *Should*:
  behind schedule they give way.
- **📖 Leer y escuchar** (`js/course-read.js`, shared; data `js/course/fr/reading.js`, `listening.js`, `soundpairs.js`): 9 texts and 8
  recordings by level, 12 groups of words that sound alike, in 🧩 Practicar. Optional: it touches no lesson, review, quest or pace.
- **The mock follows the DELF's papers:** after the 20 questions, a recording (5 kept for them), a text to read (6) and the text to
  write it had. Each has its own score; a mock already done asks for nothing new.
- **The sheet budget:** 140 → **146** (145 used), so the break at the start is 0.76 study day instead of 0.9 (§7, §11).
- **Voice:** 1,244 texts (55,499 characters) wait for January; `s0.pron` and `s0.etre` were recorded on 25 Dec (86 clips, 2,201 characters), and
  the sentence files re-split to about 2 MB (48): that update is 102 MB once, later ones a fraction.
- **25 Dec 2026, audit** (PLAN.md, *Session 10 audit*): 1,159 cards take 1,691 alternatives (*je vous en prie, que se passe-t-il ?, déposer
  plainte*; the rules in PLAN.md, *Every other right answer*) through `also: […]`; the learning log lists the texts and sounds done; both checked by `t-also.mjs` (APP=fr) and `t-read.mjs --lang fr`.
- **The matrix** with the new sheets: 42/54, as before (half the days skipped, a 45-day break in spring and very late starts miss the date).

### Voice: what's left (French)

**30 Dec 2026:** 118,420 characters wait for 1 January, with the new texts and the men's voice. The steps are in `PLAN.md`, *Voice: what's left*.

**⛔ NEVER SPEND MONEY ON THE VOICE.** Google gives 1,000,000 characters a month
free and **charges by itself** past that (US$30 a million). The scripts stop at
900,000 a month, and no option can take them past 950,000.
What doesn't fit waits for the next month.

*(kept up to date by every session that records)*

- 14 Dec 2026 (Session 1): nothing — every text the French app can say has its
  recording (18,946). Each content session records its own lessons.
- 14 Dec 2026 (audit): 4 clips re-recorded for the two new f5.5 prompts (130
  characters; December 11,174); still 18,946 / 18,946.
- 19 Dec 2026 (Session 2): 638 clips for 🔢 Concordancia (its frames and
  *les …* plurals; 11,589 characters; December 22,799); 19,584 / 19,584.
  Still to record: the A2 and B1 verb forms (runtime levels = a1) — Session 3.
- 19 Dec 2026 (Session 2 audit): 2 example sentences re-recorded (*Hugo / Chloé*
  for *Jakob / Steffi*; 60 characters; December 22,859); 19,584 / 19,584.
- 20 Dec 2026 (Session 3): 27,321 clips — the A2 and B1 verb forms, the sheet
  quizzes, the 83 new cards and their examples, the new Concordancia frames
  (463,981 characters; December 486,840); 46,905 / 46,905. Still to record: the
  🎧 forms said alone (`thread-ear`, about 216,000 characters for A1–B1; today
  the phone's voice says them) — in a month with room after the content
  sessions' lessons. December has about 413,000 left for Sessions 4+.
- 20 Dec 2026 (Session 3 audit): 4 clips for the feminine compounds now said
  with *elle / elles*, 328 wrong *il / ils* phrases dropped from the pack (80
  characters; December 486,920); 46,581 / 46,581. Same day, German's 107
  unrecorded verb forms (2,122 characters): **December 489,042 — about
  411,000 left** for Sessions 4+.
- 22 Dec 2026 (Session 4): 1,483 clips — Stage 0's sentences, quizzes and table
  cells, the 5 new cards; 48,064 / 48,064. **December 524,515 — about 375,000
  left** for Session 5+. Still to record: the 🎧 forms said alone
  (`thread-ear`, about 216,000).
- 22 Dec 2026 (Session 4 audit): 33 clips (907 characters); 48,095 / 48,095.
  **December 525,422 — about 374,000 left** for Session 5+.
- 22 Dec 2026 (Session 5): 1,480 clips — the ten Stage 1A lessons (39,979
  characters); 49,575 / 49,575. **December 565,548 — about 334,000 left** for
  Session 6+. Still to record: `thread-ear` (about 216,000).
- 22 Dec 2026 (Session 5 audit): the corrected sentences (1,024 characters);
  49,602 / 49,602. **December 566,572 — about 333,000 left** for Session 6+.
- 22 Dec 2026 (teacher's reading): the rewritten sentences (6,628 characters);
  49,643 / 49,643. **December 573,200 — about 327,000 left** for Session 6+.
- 22 Dec 2026 (Session 6): 1,391 clips — the nine Stage 1B lessons (45,166
  characters); 51,032 / 51,032. **December 618,366 — about 281,000 left** for
  Session 7+. Still to record: `thread-ear` (about 216,000). Run `runtime.mjs
  --lang fr` first: `run_all.py` alone doesn't see new lessons.
- 22 Dec 2026 (Session 6 audit): the new sentences (1,487 characters); 51,080 /
  51,080. **December 619,853 — about 280,000 left** for Session 7+.
- 23 Dec 2026 (Session 7): 1,488 clips — the lessons of Stage 1C and *envoie !*
  (47,445 characters); 52,567 / 52,567. **December 667,611 — about 232,000
  left** for Session 8+. Still to record: `thread-ear` (about 216,000): leave it
  for a month after the content sessions.
- 23 Dec 2026 (Session 7 audit): the new right answers (3,587 characters);
  52,664 / 52,664. **December 671,198 — about 228,000 left** for Session 8+.
- 23 Dec 2026 (Session 8): 1,957 clips — the ten lessons of Stage 2A, their
  longer sentences and more right answers (74,169 characters); 54,621 / 54,621.
  **December 745,367 — about 154,000 left** for Session 9 (four more lessons
  than this one: count about 100,000). Still to record: `thread-ear` (about
  216,000), in a month after the content sessions.
- 23 Dec 2026 (Session 8 audit): the new right answers (2,315 characters);
  54,646 / 54,646. **December 747,953 — about 152,000 left** for Session 9 (with the 271
  characters of the German re-recordings merged from main the same day).
- 23 Dec 2026 (Session 9): 1,944 clips — the fourteen lessons of Stage 2B (75,473
  characters); 56,590 / 56,590. **December 823,426 — about 76,000 left** for an
  audit; Session 10's dialogues (about 40,000) fit too, or go in January. Still to
  record: `thread-ear` (about 216,000), after the content sessions.
- 23 Dec 2026 (Session 9 audit): the new right answers (2,419 characters);
  56,648 / 56,648. **December 825,845 — about 74,000 left.**
- 23 Dec 2026 (Session 10): 1,830 clips — the seven conversation units (67,840
  characters); 58,478 / 58,478. **December 893,685 — about 6,300 left: nothing more in
  December but a mended clip or two.** Session 11 records in January (or later), when the count starts
  again. Still to record: `thread-ear` (about 216,000).
- 23 Dec 2026 (Session 11): **nothing recorded. Waiting for January: 737 clips (29,062
  characters)**, the seven bonus lessons. `runtime.tsv` already lists them:
  58,478 / 59,215. Until then the phone's own voice reads those lines. To record, from 1 January: the usual
  `run_all.py` for French (`tools/audio/README.md`). December stays at 893,685.
- 24 Dec 2026 (Session 12): **nothing recorded. Waiting for January: 746 clips (29,401 characters)**: the 737 of the bonus
  lessons and 9 short sentences new or mended in this session (339 characters). The 9 would have fitted in December's last 6,315, but
  each batch rewrites whole voice files for good in the history, so they go with the rest. 58,460 / 59,206; 18 recordings no
  longer used drop out with the next pack.
- 24 Dec 2026 (Session 12 audit): **all recorded: 746 clips; 59,206 / 59,206. December 923,170** (the learner allowed going past
  900,000, strictly below 950,000; run with `--max-chars-month 930000`). **Nothing more in December.** Only `thread-ear` is left (about 216,000), if wanted.

- 24 Dec 2026 (after closing): **nothing recorded. Waiting for January: the new sentences of the lessons above** (about 510
  phrases, 17,700 characters; `status.mjs --lang fr` counts them). Until then the phone's voice says them.

---

## 11. Decisions log

- 14 Dec 2026 — Plan written. French course reuses the German engine through a
  French adapter (`js/course-fr.js`, the `verb-track-fr.js` pattern); the book
  is replaced by our own inventory in the blueprint's shape; a parity map proves
  every German lesson is carried or dropped with a reason.
- 14 Dec 2026 — Decks stay append-only (progress keyed by `deckId_idx`).
- 14 Dec 2026 — Pilot lesson: *ne … pas / pas de* (the twin of the German
  pilot *nicht / kein*).
- 14 Dec 2026 (Session 1) — **D1, D2, D3 confirmed** as proposed: the course in
  Spanish (México); DELF B1 with the app's finish date (the French profile's
  2027-08-15); France plus the learner's Mexican life, standard French.
- 14 Dec 2026 — The exam row, its route and the mocks are hidden in French
  (`CXF_EXAM.screen/mocks = false`) until Session 11 builds them. *(Built and shown since 23 Dec 2026.)*
- 14 Dec 2026 — Spoken *ne*: *je parle pas*, *j'ai pas de …* are right at A1
  with a note that writing keeps the *ne* (taught as such in s2.oral). Not with
  *ne pas* + infinitive: its block is what neg.inf teaches.
- 14 Dec 2026 — A missing apostrophe (*j ai*) is a soft slip, never «missing
  ne»; a wrong elision (*je ai*) is a miss.
- 14 Dec 2026 — French writing prompts keep the field name `de` (the engine's)
  for their French text.
- 14 Dec 2026 — A drill set whose prompts are wrong on purpose («Corrige el
  error») is marked `fix: true`: its prompts are never said or offered on a tap
  (the French validator checks it).
- 14 Dec 2026 — The German validator's and t-course's «the French app loads
  nothing of the course» became «none of the German course» (and the German app
  none of the French one): the French course is now meant to be there.
- 14 Dec 2026 — `sim.mjs --app fr` starts on 14 Dec 2026, with no verb sheets
  passed (the French profile's own), so the whole skeleton is paced from today.
- 14 Dec 2026 (audit) — **The French sheet budget: 140 paced sheets** (139
  today), checked by the validator: the French runway is 204 days, half the
  German one per lesson (G 0.9 vs 2.1). Raising it — or a later finish date,
  or `CX_LAG` 30 for French, or more Should / Could lessons — is the
  learner's decision; none taken.
- 14 Dec 2026 (audit) — Course dates in French use the learner's locale
  (`cxShortDate`: es-MX); German keeps `fmtShortDate`.
- 14 Dec 2026 (audit) — The shared engine is not changed for French pacing
  (the second sheet when behind, the Regular session's room): the German app
  must not change. French-only levers are listed in §7.
- 14 Dec 2026 (audit) — `sim-app`'s «Regular = Long» check counts a lesson
  that waits whole for the next session as designed; its usage-report check
  expects no sentence line when there were none.
- 14 Dec 2026 — **The bonus-round edge is fixed for both apps** (the
  learner's decision): in Session 2, `buildPathQueue` places a bonus
  round's mark before a last card that crosses it, in German too — the one
  approved change to the German app's behaviour (`S02-app-parity.md` item 11).
- 19 Dec 2026 (Session 2) — **D4 confirmed: no Personal Hub for French yet**
  (the learner: «Just the same logs … full parity minus the hub»). French keeps
  its usage report and learning log; `hub-summary.js` stays German-only and is
  not loaded in `fr/index.html`.
- 19 Dec 2026 (Session 2) — The two French games reuse the German games' ids
  (`cases` = 🧩 Artículos, `plural` = 🔢 Concordancia): their quests, bonus
  unlocks, difficulty, stats (`S.games.cases`) and miss types carry over with
  no new keys in the state. The German games are not registered in French and
  the French ones not in German.
- 19 Dec 2026 (Session 2) — The gender clue speaks of endings only where the
  rule holds for the deck's nouns (exceptions listed by name); never for
  people (*le / la camarade*, *-é / -ée*) or hyphenated compounds. The
  Spanish-gender note is shown whenever *el / la* in the Spanish prompt
  disagrees (*el agua* counted feminine).
- 19 Dec 2026 (Session 2) — The French hint mask hides the answer, its stem
  and a verb's forms after a subject, but never a Spanish word (accents,
  -o/-os) or the gender label before «:».
- 19 Dec 2026 (Session 2) — Concordancia asks an adjective only where its four
  forms are sure (rule or table, and the deck's «femenino: / plural:» hint
  agrees); invariable ones (*marron, chic, super*…) and -eur / -an / -c / -g
  adjectives outside the table are left out rather than guessed.
- 19 Dec 2026 (Session 2) — A verb exercise takes an old card's sentence only
  with the person the sentence's subject says (the pronoun before the gap; a
  noun subject → the card's own person); sentences whose participle agrees
  (*Elle est partie*) are not asked — the form wouldn't match.
- 19 Dec 2026 (Session 2) — The Builder's French grammar decoy is the other
  gender of a pure determiner (un/une, mon/ma, ton/ta, son/sa) — never le/la,
  which are pronouns too.
- 19 Dec 2026 (Session 2) — **German-only on purpose** (each a German
  grammar fact or the German learner's history, no French counterpart):
  the cloze's second step (case / verb / adjective ending, `clozeFormStep`) and
  its form index (`czFormIndex`: French cloze gaps match the card's own form);
  the conjugation game's whole-form rebuild (`genForm`: German separable and
  reflexive forms; a French cell already is the whole form); `germanPluralNoun`
  (French has `frNounPlural`); the capital-letter soft slip (French nouns
  aren't capitalised); `CARD_MOVES` and the 30 Nov freeze gift (the German
  learner's data).
- 19 Dec 2026 (Session 2) — The bonus-round edge fixed for both apps
  (`pathPlaceBonus`): a last card that crosses a mark (a big course drill) takes
  the round before it and its sheet; a one-question last card keeps the old
  rule. German behaviour otherwise unchanged.
- 19 Dec 2026 (Session 2 audit) — **A wrong option is never also right.**
  Artículos drops the plural articles for a noun whose plural is the same
  (*le bras*), and the other gender for a person noun written the same in
  both (`FR_EPICENE`). Concordancia never offers an accepted second plural
  (`FR_ALT_FORMS`: *ciels, idéals, finaux*) and takes it typed.
  `t-french-parity`'s sweep enforces this on every item.
- 19 Dec 2026 (Session 2 audit) — **A Concordancia agreement miss is repaired
  as an agreement** (`ws.fx = "ag"`): Today's fix asks a frame, like the
  plural's `"pl"`; no multi-day watch (the plural's `plw`) for now.
- 19 Dec 2026 (Session 2 audit) — **Reasons name only what applies**: the
  gender rule on an Artículos miss only when the pick had the other gender;
  the *de* reason only its own case (negation or quantity); «del / al» and
  the quantity note only after the words that call for them.
- 19 Dec 2026 (Session 2 audit) — French examples use French names (*Jakob,
  Steffi* → *Hugo, Chloé*); the deck's words and order are unchanged
  (append-only holds: only two example texts changed).
- 19 Dec 2026 (Session 3) — **Deck parity is by concept, not by card.** A
  German card counts as carried when its concept is in any French deck (any
  level); German-only concepts are «not needed» with a reason; conjugation /
  declension decks are carried by the verb track and the course. The map
  (`tools/decks/parity-map.json`) is checked in `check-all`, so a German deck
  that grows, or a French deck edited in its old words, fails until read.
- 19 Dec 2026 (Session 3) — **Words are added in session batches**
  (`tools/decks/additions-sN.mjs` → `append.mjs`), at the end of their deck,
  never moved afterwards; French-only words are welcome when daily life in
  France needs them (*enchanté, sur place, la baguette*), each with its why in
  the map. A card that only repeats another's sentence is not added.
- 19 Dec 2026 (Session 3) — A French hint may note a noun's plural («plural:
  les genoux»): that marks a singular noun with a plural worth asking, and
  brings it into Concordancia; «sustantivo plural» marks a plural-only noun.
- 19 Dec 2026 (Session 3) — A prefixed verb takes *être* only when it is in
  `FR_ETRE` (*devenir, revenir…*), never because its base does (*prévenir,
  convenir* → *avoir*).
- 19 Dec 2026 (Session 3) — Voice: the A2 / B1 verb forms and sheet quizzes are
  recorded; the 🎧 forms said alone (`thread-ear`, about 216,000 characters for
  A1–B1) stay on the phone's voice, as at A1, so December keeps room for the
  content sessions' lessons; they go in a month with room to spare.
- 22 Dec 2026 (Session 4) — **s0.art is one sheet**, not two: definite,
  indefinite and *en general* fit together; the course is at 138 paced sheets
  of 140, so two are free for Stages 1–2.
- 22 Dec 2026 (Session 4) — The words a French text asks are fixed by level (40
  · 80 · 160, `CXF.journalMin`); German's own rule is unchanged.
- 22 Dec 2026 (Session 4) — 🎧 items are a French-only mark on a pick item
  (`ear: true`), always with a way through for who can't listen.
- 22 Dec 2026 (Session 4) — Inside a set where the three question forms are
  the point (f4.1–f4.3, f4.9) only the asked one is right; everywhere else all
  three are.
- 22 Dec 2026 (Session 5) — The four object-pronoun lessons share one pack
  (`s1-objects.js`): their sets keep separate rules and diagnoses.
- 22 Dec 2026 (Session 5) — Set ids: *f5.9* and *f5.10* belong to the pilot, so
  the inventory's 5.9–5.13 are `fn5.9` … `fn5.13`.
- 22 Dec 2026 (Session 5) — *Jamais* waits for s1.neg2: s1.order drills only
  *pas, pas encore* and the short adverbs in the passé composé.
- 22 Dec 2026 (Session 5 audit) — **French mixed days keep 2 of their 6
  questions for the verb lessons done** (`CX_CONTRAST_VERB`): same length, and
  the passé composé is practised in sentences. German keeps its own mix.
- 22 Dec 2026 (Session 5 audit) — A question asked with *tu* is answered with
  *te*, not *vous*; both are accepted only where the prompt leaves it open.
- 22 Dec 2026 (teacher's reading) — A number in digits where the answer is in
  words stays **wrong, with the reason**, in all lessons (`cxfDigits`): the
  point is to be able to write and say it.
- 22 Dec 2026 (teacher's reading) — A card's Spanish word is frozen; when it is
  Spain's, the Mexican one goes in the hint («en México: …»).
- 22 Dec 2026 (Session 6) — s1.prep has **one** sheet and s1.time **two** (the
  plan estimated the reverse): Spanish *hace* and *en* need the room, places
  don't. The total stays at 138.
- 22 Dec 2026 (Session 6 audit) — A rule needs at least **7 sentences, 2 of them
  written whole**, and a sentence is in at most 2 sets of a lesson: reviews last
  months, and with few sentences I'd learn them by heart, not the rule.
- 23 Dec 2026 (Session 7) — A lesson accepts the answer in the
  person its Spanish asks: *deberías* is *tu*, not *vous*. In s1.fu the futur
  proche is refused with the reason (both are future; the drill trains one).
- 23 Dec 2026 (Session 7 audit) — When two right answers are equally far from
  what I wrote, the feedback compares with the one **spelt nearest** (French
  only).
- 23 Dec 2026 (Session 8) — *Il a dit qu'il **viendra*** is said and correct when
  the thing is still to come: the sheet says so. The drills train the agreement
  of tenses (*viendrait*), which always works, and refuse the other with the reason.
- 23 Dec 2026 (Session 8) — *Je m'en rappelle* is heard a lot, but the drills ask
  for the standard *je m'en souviens* / *je me la rappelle*. A pronoun answer is
  right without repeating the «Le livre ?» of the question.
- 23 Dec 2026 (Session 8 audit) — **An answer without its *Oui, / Non,* (*Ja, /
  Nein,*) is right** in both courses, only in the drills that ask a question; the
  full answer is shown. *Si* and *doch* stay asked, and s1.resp asks them all.
- 23 Dec 2026 (Session 8 audit) — *Quand* and *dès que* + présent are heard, above
  all in orders: the sheet says so, the drills train the futur. *Il est probable
  que* is taught with the indicatif.
- 23 Dec 2026 (Session 8 audit) — «Also right / También correcto» shows **three
  answers at most**, the ones that differ most, in both courses (`cxAlso`): accept as
  many as are right, the screen stays short.
- 23 Dec 2026 (Session 9) — In s2.oral the drills say **which French they ask
  for**: spoken (*Je sais pas*) or written, and in the written ones a missing *ne*
  is a miss (`ne: true`). Everywhere else it stays right, with its note.
- 23 Dec 2026 (Session 9) — *Si seulement* is taught for what isn't so; *¡ojalá
  venga!* is *j'espère qu'il viendra*. *Sauf si* + présent stands for *a menos
  que*; *à moins que* + subjonctif is accepted, not taught.
- 23 Dec 2026 (Session 9 audit) — **Who speaks can be a woman:** *je, tu, nous, vous* +
  *être* take the feminine in every French lesson, with a note, unless the question
  names a man. *T'as* and *je paye* are right too; the *si / quand* clause may come last.
- 23 Dec 2026 (Session 9 audit) — Right French that isn't what the item practises is
  refused **with a message that says it is right French** (item `diag`), never with a
  false rule.
- 23 Dec 2026 (Session 10) — In a 💬 unit **politeness is never a mistake**: *Bonjour,
  pardon, merci, s'il vous plaît, madame* may stand around any right line. In a grammar
  lesson the sentence asked for is still the one asked for.
- 23 Dec 2026 (Session 10) — *Gripa* → **un rhume**; *la grippe* is refused with its reason
  (influenza).
- 23 Dec 2026 (Session 10 audit) — **The question word last** (*Tu as quel âge ?*) is right in the
  plain question only, never with *est-ce que* or the verb first.
- 23 Dec 2026 (Session 10 audit) — `a` holds what is **taught** (shown, recorded); `also` what is
  only **accepted**. Accept as many as are right.
- 23 Dec 2026 (Session 11) — **The mock has a text** in French (German's doesn't): after the 20
  questions, at my level (40 · 80 · 160 words), with a checklist I tick; it never changes the result.
- 23 Dec 2026 (Session 11) — **Passé simple is only recognised**, never asked for; the *ne* that doesn't
  negate is always optional, except in the drills that practise it.
- 23 Dec 2026 (Session 11) — The bonus's voice waits for **January**: no money is spent, and the bonus opens last.
- 23 Dec 2026 (Session 11) — `fr.sim-app-long` plays 245 days, up to the finish date: the bonus opens around day 208.
- 23 Dec 2026 (Session 11 audit) — ***Se voir / se laisser* + infinitive**: the course teaches *vu / laissé* unchanged
  (*elle s'est vu refuser*) and also accepts the agreement (*vue, laissée*), which France's 1976 tolerances
  allow and many people write. Same in every item.
- 23 Dec 2026 (Session 11 audit) — German mended on the learner's word («Fix its tests or whatever is wrong»):
  `vxOtherTense`, `cxLevel()`, and the 4,000 characters of a text.
- 24 Dec 2026 (Session 12) — French has a bank of writing topics of its own (60, by level); a done lesson's prompt still goes first.
- 24 Dec 2026 — A right answer a learner could type but the course doesn't teach goes in `also`, never in `a`: accepted, not shown,
  not recorded. Every one tried by hand stays in `natural.txt`, so it can't be refused again.
- 24 Dec 2026 — A message says nothing rather than something false: when unsure what the learner meant, the app shows the right answer alone.
- 24 Dec 2026 — *mairie* is *ayuntamiento* in the whole course (*alcaldía* is only Mexico City's).
- 24 Dec 2026 — **Plan closed.** What remains is dated or needs a person: January's voice, a native reader, a listener.
- 24 Dec 2026 (Session 12 audit) — The learner allowed voice past the scripts' usual 900,000 this month, strictly below 950,000: January's voice is made.
- 24 Dec 2026 — No copy on the phone (or an unreadable one) means a new device: its sync record goes too, and the cloud comes first.
- 24 Dec 2026 — être, avoir and the everyday verbs are the second lesson. **The 140-sheet budget is full:** a new French point goes into a sheet that exists.
- 25 Dec 2026 — The learner asked for work, housing and offices: the sheet budget goes from 140 to **146** and the break at the start
  from 0.85 to **0.75**. A *Should* unit gives way when behind, so the *Must* lessons lose nothing. This one is full too.
- 25 Dec 2026 — The mock's recording and reading have their own scores and never enter the mock's result. *(Changed on 30 Dec: the recording is now part of the mark.)*
- 25 Dec 2026 — Full check of the French content (cards, verb track, course, games, idioms) and its fixes. No card, lesson, question or id
  added, removed or moved. The hints of revoir / refaire / relire never say «verbo»: that would add them to the verb track.
- 25 Dec 2026 — *carro*, not *coche*, and *la radio*, in the whole course. Idiom cards explain themselves in Spanish.
- 25 Dec 2026 — «Elle est chaude / bonne» is crude of a person: 🔢 Concordancia asks those two with a thing (`AGREE_THINGS`).
- 25 Dec 2026 — Voice: 41 clips, 59,207 / 59,207. December 925,172 with the German fix of the same day, under the 950,000 the learner allowed.
- 25 Dec 2026 — 🔁 Both directions from 🌿 to ⭐, as in the German app (`PLAN.md`, decisions log): *le poisson* → *(el) pescado* or *(el) pez*.
- 30 Dec 2026 (both apps, the learner's wish) — **The mock's recording is part of the mark /20**: 5 questions at A1/A2, two recordings of 5 at B1, two hearings,
  notes, help that costs, to stop and carry on. The DELF's text to read (its own score) and the text to write (never marked) follow as before.
  Results of before stay as they were. The whole of it: `PLAN.md`, Session 11.
- 30 Dec 2026 — **Five big exercises a week in Today**, three texts to write and two to read or listen to. 110 French texts, written for French and not
  translated from the German ones, every one read again by a teacher.
