# PLAN-FR — the French app on par with the German one

The plan for bringing every German app addition to the French app. Drafted
11 December 2026; **step 1 (this parity map) is waiting for review**: nothing
below is built yet. PLAN.md stays the German plan; this file is the French one.

---

## 1. Goal and ground rules

- **Goal: French B1, then fluency.** Like the German course, minus fide: no
  exam format, no Exam-day mock in the fide shape.
- **The German course is the backbone, adapted smartly.** There is no French
  book. Every German lesson is a checklist item: it becomes a French lesson,
  merges into one, or is dropped because French has no such thing. French
  topics that German doesn't have are added. **Never the same sentences,
  never the same chapter order:** French gets its own sentences, its own
  order, and its own traps.
- **Taught to a Spanish speaker (México), like the rest of the French app.**
  The decks' meanings, the verb track and the grammar sheets are already in
  Spanish and lean on what Spanish does the same or differently. The course
  follows: explanations, feedback and translations in Spanish. *(To confirm.)*
- **Never the Personal Hub.** The French app never writes the Hub summary and
  never reads tutor ticks. **But the data layout stays the same as German's**
  (every synced doc, same shape), so a link could be switched on later
  without a migration.
- **Existing progress is sacred** in both apps (PLAN.md §2.7). German must
  behave exactly as it does today after every French change.
- **Same build rules as PLAN.md**: all content ours, a missing section shows as
  "coming", every session reviewed and voiced before it's done.

---

## 2. The parity map

Every German-only thing found in the code and in the history (May–Dec 2026).
Verdicts: **Port** (same feature, French data) · **Adapt** (the feature in a
French shape) · **N/A** (German grammar or German-only by decision) · **Shared**
(already common code, no German switch found; to be checked with French tests
in step 2).

### 2a. The course — German only today (`cxOn()` is `WORD_KEY === "de"`)

| German feature | French verdict | Notes |
|---|---|---|
| Course engine: registry, packs, rules as review items, drill runner (`course-de.js`) | **Port** | Make it language-neutral; French packs plug in as data. |
| Answer checkers and miss detectors (umlauts, V2, verb-last, case endings) | **Adapt** | French needs its own: accents, élision (j', l'), agreement (gender/number, participle), pronoun order, ne…pas placement. |
| Planner, lesson clock, test-outs, Today grammar block, rule reviews, warm-up, contrast days | **Port** | Constants (CX_LAG etc.) come from the French finish date and budget. |
| Course screen, By chapter, parts and progress, the Journey and date counting the course | **Port** | "By chapter" becomes "By topic" (no book chapters). |
| Writing journal, 3 a week, 130 topics, tappable starters | **Port** | New topics in Spanish prompts. Without the Hub, corrections are "copy for Claude" only. |
| Conversation units (greetings, the way, bus stop, shopping, school, travel) | **Adapt** | Same six situations, French dialogues; "school" becomes *étudier / apprendre / faire des études*. |
| Exam screen and the monthly mock | **Adapt** | A monthly **B1 level check** from the lessons' own items, no fide format. |
| Post-B1 bonus lessons | **Adapt** | French list in §3. |
| English of every answered sentence (`course/en.js`) | **Adapt** | `course/es.js`: the Spanish of every sentence. |
| Practise rows (Due today, Weak spots, Mixed) with course items | **Port** | Already shared for words; the course rows come with the engine. |
| Course tools: validator, coverage, sims (`sim-journey`), t-course/t-stage1/t-ux… | **Port** | Run for both apps. The blueprint/coverage step is replaced by the German→French map in §3. |

### 2b. Shared files with a German-only switch

| Feature | French verdict | Notes |
|---|---|---|
| Tap to hear a revealed word or sentence (`sayTapOn`) | **Port** | Needs the French pack to cover what's tapped. |
| Hints never give the answer away while a card asks (`askHintText`) | **Port** | French stems and articles (le, la, l', les, se). |
| Hub summary (`hub-summary.js`) and the bridge | **N/A** | Decision: never. Data layout kept identical. |
| Card moves (`CARD_MOVES`) | **N/A as is** | German deck housekeeping. The mechanism already works for any language if French cards ever move. |
| Plural Hunt, Cases games, plural counts in Collection and Path | **N/A** | French plurals are mostly silent. Optional: a French-only game for agreement or *du / de la / des* (§4, could). |
| Umlaut choice, "umlauts never typed", ß rules | **N/A** | French already has its own accent handling. |
| Conjugation Slots: whole verb asked (prefix, sich, Sie) | **Adapt** | French: the pronominal *se*, élision; check what French Slots already ask. |
| Slots: right verb in another tense gets one more try; "name the verb form when only the verb is wrong" | **Port / check** | Probably shared; confirm with French tests. |
| German sound hints in the voice pack (je … desto, um … zu) | **Adapt** | French pairs where the clip needs them (ne … que, plus … plus). |

### 2c. Verb track

The French track exists (Oct 2026, 38 sheets: pr, fp, pc, ip, im, fu, co, pq,
ge, sj, pv, cp) with the same engine. German got more after that: verb sheets
named by their course lesson, mastery quiz + tense drill, the verb lean in new
words, Konjunktiv II / Passiv cards reaching Known through their rule, old verb
sentences in Today. **Verdict: audit each one in step 2**; most sit in shared
`verb-track.js` and may already run in French.

### 2d. Already shared (check only)

SRS stages, Today/Path, repair round, bonus rounds, quests, chests, achievements,
streak + freezes ledger, finish date and brake, 💎 spot checks, mix-up pairs,
"my typo" override, sync merge, backup download, usage log + monthly archive,
learning log, voice log and its sync, Grandma / Speak modes, the minigames
(besides 2b), time-zone-safe review dates. **Verdict: Shared.** Step 2 runs the
day, quest and sync test suites with `WORD_KEY = "fr"` to prove it.

### 2e. Voice

The French pack has **18,518 texts**, the German one **70,551**. Everything
new the French app says (course, writing models, dialogues, tap-to-hear) gets
recorded per session, under the monthly character limit, the way PLAN.md's
"Voice: what's left" does it.

---

## 3. The French course: a first draft of the map

German lessons → French. **Draft for review**, not final; sessions will refine.

**Stage 0 · A1 basics**
- Sounds and spelling → accents, silent endings, liaison, élision
- Gender and its clues → *le / la* and the clues (-tion, -age, -eau)
- Articles → *le / un* **+ the partitive *du, de la, des*** (new, core French)
- Plurals → folded into articles (mostly spelling)
- Pronouns, *du / ihr / Sie* → *tu / vous / on*
- V2 and yes/no questions, W-questions → intonation, *est-ce que*, inversion; *qui, où, quand, combien*
- *nicht* or *kein* → *ne … pas*, and *pas de* after a negative
- Numbers, time, dates → incl. *soixante-dix, quatre-vingts*
- Accusative articles and pronouns → **direct object pronouns *le, la, les*** and their place
- Verb lesson → links the French sheets pr1–pr8, ip, fp1, pc1
- Checkpoint

**Stage 1 · A2 building sentences**
- Time–manner–place → position of adverbs and of adjectives (*un grand homme / un homme grand*)
- *und, aber, oder, denn* → *et, mais, ou, car, donc*
- *niemand, nichts, nie* → *ne … rien / personne / jamais / plus*
- Set responses → *ça marche, d'accord, volontiers*
- Perfekt complete → passé composé complete (pc2–pc4) **+ participle agreement with être**
- Dative + pronouns + two objects → **indirect pronouns *lui, leur* and the order of two pronouns**
- Dative verbs → verbs with *à* (*plaire à, téléphoner à*): the Spanish trap
- Accusative/dative contrast → COD vs COI
- Prepositions (acc/dat/two-way, wo/wohin) → ***à / en / au / aux / chez*, cities and countries**
- Verb + preposition → *penser à, avoir besoin de, parler de*
- wo- / da- words → ***y* and *en*** (moved earlier: A2 in French)
- *wer / wen / wem, welcher* → *qui / que / quoi, quel / lequel*
- Modals → *pouvoir, vouloir, devoir* + infinitive
- *wissen* vs *kennen* → *savoir* vs *connaître* (near one-to-one)
- Reflexives → pronominal verbs (pr8, pc4)
- Possessives → *mon / ma / mes*, *de* for possession
- Comparison → *plus / moins / aussi … que*, *meilleur / mieux*
- Adjective endings → agreement and the irregular forms (*beau / bel / belle*)
- *zu* + infinitive, *um … zu* → *à / de* + infinitive, *pour* + infinitive
- Regular Präteritum → **imparfait vs passé composé** (im1–im3)
- Future → futur proche vs futur (fp, fu)
- Checkpoint

**Stage 2 · B1 longer sentences**
- *weil, dass, bevor, obwohl, damit* → *parce que, que, avant que, bien que, pour que* (**+ subjonctif**)
- *als / wenn / wann* → *quand / lorsque / si*
- Konjunktiv II, if and wishes → conditionnel and *si* clauses (co, cp)
- Subjonctif: when (sj1–sj3) — new as its own lesson
- Indirect questions, *dass / ob* → *si, ce que, ce qui*; reported speech and the tense shift
- Relative clauses → *qui, que, où, dont*; *lequel, auquel, duquel*
- Strong Präteritum + Plusquamperfekt → plus-que-parfait (pq)
- Passive, *man* → passive (pv), *on*, *se faire*
- *lassen* → *faire* + infinitive, *laisser*
- Participles as adjectives → gérondif and participe présent (ge)
- Modal particles, short answers → spoken French: *bon, ben, du coup, quand même*; *c'est … qui / que*
- Genitive, n-nouns → **N/A**; replaced by demonstrative and possessive pronouns (*celui-ci, le mien*)
- Adverbs → *-ment* adverbs and their place
- Checkpoint

**Stage 3 · Conversation**: the six situations of 2a, each after its grammar.

**Stage 4 · After B1**: passé simple (to read), subjonctif passé, futur
antérieur, *ne* explétif, literary inversion.

**Dropped with no French twin:** cases, n-declension, genitive prepositions,
Konjunktiv I, separable prefixes, extended modifiers, double infinitive.

---

## 4. Build order (proposed)

1. **Parity map** — this file. *Review, then agreed.*
2. **Language-neutral systems** (no French content yet): the course engine
   keyed by language, French checkers, Spanish translations file,
   tap-to-hear and hint hiding on, the shared suites run for French. German
   unchanged, proven by its tests.
3. **French content in sessions**, like PLAN.md §12: Stage 0 → Stage 1 (two
   sessions) → Stage 2 (two) → conversation → post-B1 and the level check.
   Each with its review.
4. **French voice** after each content session.

## 5. Open questions

1. **The learner's starting point:** a French backup (like PLAN.md §1's) to
   see the words met, the verb sheets passed and the pace.
2. **Finish date and daily budget** for French (German: 15 Aug 2027, 60 min).
3. **Teaching language:** Spanish (México) for the course, as the rest of the
   French app? *(assumed yes)*
4. **Writing corrections** without the Hub: "copy for Claude" only, or a tutor?
5. **Could:** a French-only grammar game (agreement, partitive) in place of
   Plural Hunt and Cases?
