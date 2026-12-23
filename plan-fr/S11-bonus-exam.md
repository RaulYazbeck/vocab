# Session 11 of 12 — ✦ After B1 (bonus) + 🎓 the DELF exam screen and mocks + coverage 100 %

Follow `plan-fr/CONTENT-RECIPE.md` for the lessons. Read `PLAN.md` §12
"Session 9" and `tools/course/README.md` "🎓 The Exam and the mocks" first.

**From Session 10:** the voice has no room left in December 2026 (guard 900,000):
record in a new month, after checking `tools/audio/state/usage.json`. Prompt ids
in `writing.js` must be new (the validator says so if not); `w.museums`
is already a DELF monologue. s3.opinion teaches the plan the oral needs.

**From the Session 10 audit:** use `also` for the extra right answers (recipe): it
keeps the recording small. New verb kinds (subjonctif passé, futur antérieur) must reach the verb log
with an inversion too (*seras-tu parti ?*): `fr.t-unit` has the cases to copy. The mock takes its answers through the
same `cxCheck`, so `also` works there; check that its result screen shows the taught line.

## 1. The bonus lessons (C) — open once everything else is done, spread to the finish date

| id | Must teach | Notes |
|---|---|---|
| **s4.ps** | passé simple — recognise and understand it in stories (*il fut, elle alla, ils prirent*); never produce in speech | pick / match drills mostly; a short story to read |
| **s4.sjp** | subjonctif passé (*bien qu'il soit parti, je suis content que tu sois venu*) | build forms with the French engine (avoir / être subj + participle); check `vf` support, add the kind to the bridge if needed |
| **s4.fa** | futur antérieur (*quand tu auras fini, appelle-moi*; a guess about the past) | the German Futur II twin; same bridge note |
| **s4.ppacc** | the participle agreeing with a preceding direct object (*la lettre que j'ai écrite, je les ai vus*) | written French; light production |
| **s4.nom** | nominalisation and written register (*la construction du pont*, *l'arrivée de*) | the German extended-modifiers slot |
| **s4.pvx** | se voir + inf, se laisser + inf, être à + inf (*c'est à refaire*), *-able* | the German *sein … zu / -bar* twin |
| **s4.ne** | *ne* explétif (*avant qu'il ne parte*, *j'ai peur qu'il ne pleuve*), *ne* alone (*je ne sais*, *je n'ose*) | recognition |

## 2. 🎓 Examen — DELF B1 (per D2)

The German Exam screen and mock engine (`renderExam`, `CX_MOCK`) are shared
since Session 1; this session fills the French side (`CXF.exam`):
- the countdown to the French finish date; the four skills (compréhension
  orale, compréhension écrite, production écrite, production orale) with what
  the app trains for each and what is done outside it (listening and speaking
  with people);
- **two mocks a month** (as German since 29 Nov 2026): 20 questions across
  every lesson done, six production, one rule each, easiest first, typed, no
  sheet to peek at; the conversation units get 3 questions once done; the
  bonus never in the mock; **plus a DELF-style writing task** in the mock (a
  160-word prompt from the journal, self-checked against a checklist:
  connectors, tenses, register — never scored automatically);
- readiness (on course · nearly there · behind) and the one thing that helps
  most, in Spanish;
- the mocks in the learning log for Claude; the mock on Today while it's due.

## 3. Coverage 100 %

`node tools/course/coverage.mjs --lang fr --write` → `tools/course-fr/COVERAGE.md`:
every inventory exercise built, generated or skipped with a reason; the
validator fails on any without a status. `parity.json`: every German section
carried or dropped with a reason.

## The readiness verdict in Spanish (audit of 14 Dec 2026)

`cxReadiness()` (js/course-de.js) writes its `title` and `hint` in English
(«Tight but on course», «Your first mock opens once three lessons are done…»).
While the Exam is hidden in French nobody sees them on a screen, but the Hub
summary (`hub-summary.js` → `out.exam`) carries them, mocks included. When the
Exam goes live: every title and hint through `cxT()` with its Spanish in
`CXF_ES` (strings.mjs must list them: they are assignments, not `cxT(…)`
calls — teach it to read them, as it reads the `ph` placeholders), the
«days to go» / «Set your exam date» of `cxExamRowHtml`, and the Exam screen's
own lines; the dates through `cxShortDate` (already). The usage report's
`Mock:` line stays English (a report, like the rest of it).

## Tests

The Session 9 German tests' French twins: the bonus waits for everything
else; the mock's whole calendar (opens, due, late, missed, two a month); its
plan (20 questions, never the same item, 6 production, easiest first, only
lessons done); the result kept once per mock; readiness green / amber / red /
no date; the sync (the earlier attempt wins). `t-course --lang fr`: the Exam
screen and a whole mock on phone + desktop. Then `node tools/check-all.mjs`.

## Done when

The French course is complete: every lesson of `plan.js` built, coverage
100 %, parity 100 %, the Exam screen live; `DONE = 11`; §10 updated; pushed
with a checklist.
