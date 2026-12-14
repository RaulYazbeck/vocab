# The prompts — one session at a time

**How to run a session**

1. Make sure the previous session's work is **merged into `main`** (each
   session works on its own branch; the next one starts from `main`).
2. Start a **new chat** on the repo.
3. Paste the **shared prompt** below, with `N` and the issues filled in, then
   that session's line.
4. When it's done: test in the French app (the checklist it gives you), merge,
   and bring anything that's off to the next session's "Issues" line.

---

## Shared prompt (paste first, every session)

> Today we're working on **Session N of 12** of the French parity plan.
> Read `PLAN-FR.md` first, then `plan-fr/SNN-*.md` (this session's file), and
> for Sessions 4–11 also `plan-fr/CONTENT-RECIPE.md`. Then check that
> `PLAN-FR.md` §10 has the entry of Session N−1 (skip for Session 1): if it
> doesn't, stop and tell me — the previous session isn't merged.
> Before building, ask me any decision of `PLAN-FR.md` §2 this session needs
> that is still marked *confirm* (one question each) and run the baseline
> checks the session file names. The German app must not change: every German
> test stays as it was. My progress in both apps must stay intact; decks are
> append-only. Write natural French and Mexican-natural Spanish, and think as a
> Spanish speaker learning French — never translate the German course word for
> word. Follow CLAUDE.md, run the checks and tests, record the voice the
> session needs within the month's room, update `PLAN-FR.md` §10, then push
> **all** changed files together and tell me exactly what was pushed (and
> what wasn't), with a short checklist to test on my phone.
> Issues from my last test: *(list them, or "none")*

---

## The session lines (paste after the shared prompt)

**Session 1 of 12**
> Session 1: build the French course system — the French side of the engine
> (`js/course-fr.js`), Spanish on screen, the whole French skeleton, the
> inventory and the parity map, the tools with `--lang fr`, the one-command
> regression check (`tools/check-all.mjs`) — piloted on *ne … pas / pas de*.

**Session 2 of 12**
> Session 2: everything outside the course — tap- and select-to-hear, hints
> that don't give the word away, gender clues, the Builder's word-order rules,
> French replacements for 🧩 Cases and 🔢 Plurals, quests and collections, the
> learning log, and the Personal Hub decision.

**Session 3 of 12**
> Session 3: vocabulary parity (append-only, with the deck audit report) and
> the French voice catch-up — verb forms A1–B1, the sheets' tables and
> quizzes, every new word.

**Session 4 of 12**
> Session 4: Stage 0 — Lo básico (A1), every lesson with its test-out, the
> Stage 0 checkpoint, and the ✍️ writing journal.

**Session 5 of 12**
> Session 5: Stage 1A — order, negation II, set responses, the passé composé's
> drills, COD and COI pronouns, direct or with à, the contrast, y and en,
> qui / que / quel.

**Session 6 of 12**
> Session 6: Stage 1B — prepositions of place, depuis / il y a / pendant,
> joining words, modals, savoir vs connaître, pronominal verbs, the
> imparfait's drills, passé composé vs imparfait, verb + à / de.

**Session 7 of 12**
> Session 7: Stage 1C — the futur's drills, comparison, adverbs, adjectives,
> the infinitive with à / de / pour / sans, the conditionnel's drills, tout /
> chaque, the imperative with pronouns, and the Stage 1 checkpoint.

**Session 8 of 12**
> Session 8: Stage 2A — relatives (qui / que / où, dont, ce qui / ce que,
> lequel), y / en with verbs, two pronouns, the subjonctif's drills and when
> to use it, the conjunctions, quand + futur, indirect questions, reported
> speech.

**Session 9 of 12**
> Session 9: Stage 2B — plus-que-parfait, si-clauses, conditionnel passé,
> gérondif, passive, on / se, faire + infinitive, compound modals,
> connectors, spoken French, emphasis, negation III, indefinites, and the
> Stage 2 checkpoint.

**Session 10 of 12**
> Session 10: the seven 💬 conversation units — greetings, the way and
> transport, café and restaurant, shopping, doctor and pharmacy, travel and
> hotel, giving your opinion (DELF oral) — plus anything Session 9 left
> planned for this session.

**Session 11 of 12**
> Session 11: the ✦ after-B1 bonus lessons, the 🎓 DELF B1 exam screen with
> its two mocks a month, and coverage and parity at 100 %.

**Session 12 of 12**
> Session 12: the closing — the parity checklist feature by feature in both
> apps, the independent review of all the French, the full test run with the
> matrix, the voice audit, and the docs. Close every gap that's still open.

---

## Order and flexibility

- 1 must come first. 2 and 3 can run in either order after 1 (and before or
  between the content sessions) — they don't touch the course content.
- 4 → 11 are in order (each needs the lessons before it).
- 12 is last.
- If a session runs out of room, it marks what's left `planned` for the next
  session (the validator holds the next one to it) and says so: nothing is
  dropped silently.
