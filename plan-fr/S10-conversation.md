# Session 10 of 12 — 💬 Conversation: the seven units

Follow `plan-fr/CONTENT-RECIPE.md`. Read the German units first
(`js/course/s3-*.js`, `PLAN.md` §6 "Stage 3" and §12 "Session 8") for the shape:
a dialogue, key phrases, drills (order the conversation, pick the response,
fill the missing line, answer the other speaker), a short writing prompt, every
line of the dialogue playable on a tap. About two sheets each. They stay their
own part (💬) and outside the stages' checkpoints. First: finish anything
Session 9 left `planned` for this session.

## The units (each placed right after the grammar its dialogue needs — `after` in `plan.js`)

| id | Unit | P | After | Content |
|---|---|---|---|---|
| **s3.greet** | Saludos y presentaciones | M | s1.time | *la bise* vs a handshake; *tu / vous* and when to switch (*on peut se tutoyer ?*); *je m'appelle, je viens du Mexique, j'habite à … depuis …, je travaille comme …*; asking back; leaving (*bonne journée / bonne soirée*) |
| **s3.way** | Pedir el camino y moverse | M | s1.prep | *pardon, excusez-moi*; *c'est loin ?, tout droit, à gauche, au coin*; métro / bus / train (*un aller-retour, composter, la correspondance, quel quai ?*); the German *s3.way* + *s3.bus* in one |
| **s3.food** | Café y restaurante | M | s1.co | ordering (*je voudrais, je vais prendre, pour moi …*); *la carte* vs *le menu / la formule*; *l'addition, s'il vous plaît*; tap water (*une carafe d'eau*), *bien cuit / à point / saignant*; the café's *un café* = espresso |
| **s3.shop** | Compras y precios | M | s1.adj | *je cherche …, vous l'avez en 38 ?, une taille au-dessus, je peux l'essayer ?, c'est combien ?, je paie par carte*; the market, *la boulangerie* (*une baguette pas trop cuite*) |
| **s3.health** | Médico y farmacia | S | s1.recap | *prendre rendez-vous* by phone; *j'ai mal à la tête / au dos*; *depuis quand ?*; the pharmacy (*sans ordonnance*); the carte Vitale (if D3 is France) |
| **s3.travel** | Viaje y hotel | M | s2.cond | booking (*je voudrais réserver …, pour deux nuits*), *est-ce que le petit-déjeuner est compris ?*, a polite complaint (*il y aurait un problème …, serait-il possible de …*), a lost bag |
| **s3.opinion** | Dar tu opinión (DELF B1 oral, parte 3) | M | s2.connect | a short document → *à mon avis, d'un côté … de l'autre, je suis d'accord / pas d'accord parce que …, par exemple*; agreeing and disagreeing politely; a 2-minute monologue plan (*d'abord … ensuite … pour conclure*) — production drills that build the plan |

Every unit: ≥ 1 writing prompt (`js/course/fr/writing.js`), every dialogue
line recorded and tappable, its Spanish in `es.js`.

## Size guide

7 units, ≈ 14 sheets, ≈ 30 rules, ≈ 60 drill sets. The voice part is about
the dialogues' lines (the German units took ≈ 40k characters).

## From Session 9 (23 Dec 2026)

- **Spoken lines** (*T'as faim ?*, *Y a plus de pain*): s2.oral teaches them. An
  item whose point is the written *ne* takes `ne: true`; elsewhere a dropped *ne*
  is already right, with a note.
- **Voice:** a *plus* that means *ya no* without its *ne* needs the sound hint
  /ply/ in `tools/audio/overrides/fr.json` (as *Y a plus de lait*), or Google may
  say *more*. December has about 77,000 characters left; January starts again at 0.
- s2.connect teaches *à mon avis, selon moi, je trouve que*: s3.opinion builds on
  them. *En effet* (not *en fait*) is there too, since the audit.

From its audit (23 Dec 2026):

- **What the checker now takes by itself** (don't list it in `a`): the feminine
  of who speaks (*je suis fatiguée*, *nous sommes sorties*) with a note; *t'as,
  t'es* for *tu as, tu es* with a note; *je paye* = *je paie*; the clause with
  *si, quand, lorsque, dès que* put last. An item where the order is the point
  needs `fixed: true`; one where the question names a man (*toi et Tom*,
  «(él)», *un hombre*) stays masculine.
- A set's `swap` messages are not said when seven or more words differ. If a whole
  other sentence is right French but not what is practised (*la bouche pleine*
  for *en mangeant*), give the **item** its own `diag` that says so.
- Dialogues have more than one good answer: try 10–15 natural answers a lesson
  before recording. In Session 9, 108 of 215 were refused at first.
