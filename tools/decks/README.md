# tools/decks — the French decks beside the German ones

The French decks are **append-only**: progress is keyed by `deckId_idx`, so a
card inserted, moved or removed in the middle would put every later card's
record on the wrong word. New cards go at the end of a deck, always.

```bash
node tools/decks/parity.mjs            # the audit: check + write PARITY.md
node tools/decks/parity.mjs --check    # check only (check-all: decks.parity)
node tools/decks/append.mjs --file additions-s4.mjs   # append a session's new cards
node tools/decks/append.mjs --check    # every batch where it belongs (check-all: decks.append)
node tools/decks/hints.mjs             # German: no hint gives its answer (check-all: decks.hints)
node tools/decks/hints.mjs fr          # French: the same (check-all: decks.hints-fr)
```

## parity.mjs and parity-map.json

Session 3 read every German deck beside its French twin (a1_greetings ↔
a1_saludos …), card by card. `parity-map.json` holds what that reading found:

- `frBefore` — each French deck's size before Session 3 and a fingerprint of
  those words. `--check` fails if any of them changed or moved (append-only).
  It covers the Spanish too: correcting a card's Spanish on purpose means
  refreshing that deck's `fp`, once every French word is proved to be in its
  old place (25 Dec 2026: 14 decks, after the full check of the cards).
  `--freeze` records decks that have no entry yet (a new French deck): run it
  **before** appending to such a deck.
- `decks` — per German deck: its French twin (`fr`), how many German cards were
  read (`read`; a German deck that grows past it fails as "not read yet"),
  `grammar` (a reason) for decks the verb track / course carries instead, and
  `miss`: the German cards with no counterpart in the twin deck, each with the
  French that carries the concept elsewhere — `"a|b"` (either), `"mot~glosa"`
  (that French card whose Spanish contains *glosa*: two cards with one French
  word, *le temps* = el clima / el tiempo) — or `"- reason"` when French
  doesn't need it. A key `"Wort@12"` picks one of two German cards with the
  same word.
- `frExtra` — French-only additions (no German card asks them) and why.

A French word that is found nowhere is a **gap** (exit 1). `PARITY.md` is the
report: per level and per deck, matched / covered elsewhere / added / not
needed / grammar.

## append.mjs and additions-sN.mjs

One file per session: `additions-s3.mjs`, `additions-s4.mjs`… each
`export const ADDITIONS = { deckId: [{ en, fr, g?, hint, examples: [{ fr, en }] }] }`
(the deck's own format: `en` is the Spanish, `g` the gender an *l'* hides).
`append.mjs` writes the cards that aren't in their deck yet at its end
(idempotent: same `fr` + `en` = already there). `--check` proves each batch is
one run, in order, after the frozen words and after the batch before it.

Before writing a card, the checks the Session 2 / 3 audits taught
(plan-fr/S03-decks-voice.md §2b):
- the hint is shown **masked** while you answer (`askHintText`, js/hint.js):
  any word sharing the answer's stem becomes «…». Write hints that still mean
  something then («para untar en el pan», not «no es «confitura»»);
- a noun with a plural worth asking notes it as `plural: les …` (it then
  comes in 🔢 Concordancia); `sustantivo plural` marks a plural-only noun;
- people with one form for both genders: `g:"mf"` / `FR_EPICENE`;
  adjectives: «femenino: …» where the rule can't guess;
- a verb's hint contains «verbo»: the card enters the verb bank — check its
  Spanish conjugates (`esCellForm`) and its *avoir / être*.

## hints.mjs — a hint never gives the answer (both apps)

A hint says what kind of word is asked ("masculine noun", "verb regular",
"preposition + Dativ") or how it is used — never the word, a word built on it
(*Arbeitsamt* for *das Amt*, *from trennen* for *die Trennung*), its long or
short form (*zum Beispiel* for *z.B.*) or the ending being asked. A verb's
principal parts may stand in the data (the verb engine reads them) in the
usual shape, `ging · ist gegangen`: `askHintText` (js/hint.js) shows them, and
a noun's gender, as "…" until the card is answered. `hints.mjs` checks what
each card really shows; `--list` prints them all.

French (`hints.mjs fr`): the hints are Spanish and may keep a useful note
after the label, as long as `askHintTextFr` hides it until the answer:
`femenino: la veuve`, `plural: les genoux`, `participio de recevoir`, `como
suivre`, `livrer = entregar`, `abreviatura de faculté`, a sigla's full words,
how a word sounds (`la t no se pronuncia`, `h aspirada`) and how it is built
(`femenino irregular — nouveau → nouvelle`). It also hides the
word in front of a gap that tells a le / la noun's gender (`faire la ___` is
shown as `faire … ___`).
