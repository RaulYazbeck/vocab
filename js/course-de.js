// ── THE COURSE (German) ───────────────────────
// The grammar book as the backbone (PLAN.md): stages → sections, each
// section with its sheet(s), rules and drill sets — all our own content.
// The verb track (verb-track.js) keeps its tense units and sheets; the
// course links them in as sections and adds everything else.
//
//   Data files (js/course/*.js) call cxDefine() (the skeleton: stages,
//   chapters, every planned section in order) and cxPack() (a section's
//   content) and cxCover() (what each book exercise became). A section
//   with no content shows as "coming" — adding one is a data file plus
//   its script tag; the validator (tools/course) checks the rest.
//
//   Rules are review items next to the words in S.words, "cx_<rule>",
//   on the same 0–7 stages (srs.js): introduced when the sheet is passed
//   (or the test-out), asked each review with another of the rule's
//   drill items, the format climbing with the stage — pick → type →
//   tiles → production. A miss goes back to its rule. A rule counts as
//   learned at stage 2: right twice, on separate days.
//
//   S.course (meta doc, synced — sync-merge.js):
//     v      version
//     since  the first study day the course ran
//     sec    { section: { st, to?, sh?, at? } } — st: 1 sheet due · 2 sheet
//            passed · 3 done (sheet + first drill, or the test-out); to: test-
//            out score %; sh: best quiz %; at: the day it was done
//     ds     { set: [right, asked, next] } — next: where its rotation stands
//     rot    { rule: n } — where each rule's review rotation stands
//     qm     { "sheet:point": [missed, right] } — sheet quiz first tries
//     last   the day the last sheet was learned (the next is spaced from it)
//     seen   the days I opened the app (the last 60): my rhythm
//     cd     the last contrast day
//     day / dd / dq — today, the parts done today, today's plan answers
//     idle   the days (last 28) the course had nothing new: not held
//            against my pace
//
//   S.writing (synced, one cloud doc a year): the writing journal —
//     { year: [{ id, d: day, p: prompt id, t: text, w: words, c?: day corrected }] }
//
// Both apps since PLAN-FR.md Session 1: the French app loads js/course-fr.js
// (CXF) first, and wherever German and French differ this file asks CXF
// (CX_FR); without it every German behaviour is exactly as it was.
// ─────────────────────────────────────────────

// The French side (js/course-fr.js), when the French app loaded it.
const CX_FR = typeof CXF !== "undefined" && !!CXF;
const CX_LANG = CX_FR ? CXF.lang : "de";
// A word's letters, its capitals, its small letters (for the regexes below).
const CX_LET = CX_FR ? CXF.let : "A-Za-zÄÖÜäöüß";
const CX_UPC = CX_FR ? CXF.up : "A-ZÄÖÜ";
const CX_LOW = CX_FR ? "a-zàâäçéèêëîïôöùûüÿœæ" : "a-zäöü";
// A string on screen: English as written here, Spanish in the French app
// (CXF_ES). {0}, {1}…: the values, in order.
function cxT(s, ...a) {
  const t = CX_FR ? (CXF.t(s) ?? s) : s;
  return a.length ? String(t).replace(/\{(\d)\}/g, (m, i) => a[+i] !== undefined ? a[+i] : m) : t;
}

const CX_DECK = "cx";
const CX_LAG = 40;            // days: every sheet passed ≈ early July for 15 Aug (PLAN.md §9)
const CX_DRILL_N = [10, 14];  // the day's drill: items (min, max)
const CX_REVIEW = [6, 30];    // rule reviews a day (min, max): never starved, never a flood
const CX_DAY_Q = 50;          // the day's grammar questions the reviews fill up to (never under CX_REVIEW[0])
const CX_WARM_MAX = 8;        // yesterday's slips in the warm-up (the rest join the review)
const CX_Q_MIN = 0.5;         // minutes a review question takes
const CX_TESTOUT = { n: 8, miss: 1 }; // a test-out: questions, misses allowed
const CX_LEARNED = 2;         // a rule is learned from this stage on
const CX_MIN = { warm: 5, testout: 5, sheet: 10, drill: 15, review: 10, write: 5 }; // minutes (PLAN.md §8)
const CX_KINDS = ["pick", "type", "transform", "compose", "open", "translate", "write", "respond", "order", "answer"];
const CX_PRODUCTION = new Set(["compose", "write", "translate", "answer", "open"]);

// ── REGISTRY ──────────────────────────────────
const CX = { stages: [], chapters: {}, sections: [], byId: {}, sheets: {}, rules: {}, sets: {}, cov: {}, packs: [], journal: [], themes: [], wbank: [] };
// (CX_TEST_OFF: the older test scripts measure Today without the course.)
function cxOn() { return typeof WORD_KEY !== "undefined" && (WORD_KEY === "de" || (CX_FR && WORD_KEY === CXF.lang)) && CX.sections.length > 0 && !(typeof window !== "undefined" && window.CX_TEST_OFF); }
// The skeleton: { stages: [{ id, name, sub }], chapters: { c5: "title" },
// sections: [{ id, stage, title, level, prio, book: [[ch, heading]], n?,
// verb?: [sheet ids], kind? }] } — in the order the learner meets them.
function cxDefine(def) {
  (def.stages || []).forEach(s => { if (!CX.stages.some(x => x.id === s.id)) CX.stages.push(s); });
  Object.assign(CX.chapters, def.chapters || {});
  (def.sections || []).forEach(s => {
    if (CX.byId[s.id]) return;
    const sec = Object.assign({ n: 1, prio: "M", book: [], sheets: [], sets: [], rules: [], built: false }, s);
    CX.byId[s.id] = sec; CX.sections.push(sec);
  });
}
// A section's content: { sections: { id: { sheets: [...], rules: { id:
// title }, drills: [...], diag: [...], testout? } } }.
function cxPack(pack) {
  CX.packs.push(pack.id || "?");
  Object.entries(pack.sections || {}).forEach(([id, c]) => {
    const sec = CX.byId[id];
    if (!sec) { CX.orphans = (CX.orphans || []).concat(id); return; }
    sec.built = true;
    sec.diag = c.diag || [];
    if (c.testout !== undefined) sec.testout = c.testout;
    // A stage's checkpoint (a recap section): { n: questions, pass: share }.
    if (c.checkpoint) sec.checkpoint = Object.assign({ n: 20, pass: 0.8 }, c.checkpoint);
    // (an id used twice would silently replace the first — and a sheet's id
    // carries the learner's progress: the validator fails on CX.dups)
    const once = (map, k, what) => { if (map[k]) CX.dups = (CX.dups || []).concat(`${what} ${k} (${id})`); };
    (c.sheets || []).forEach(sh => {
      once(CX.sheets, sh.id, "sheet");
      Object.assign(sh, { cx: true, sec: id });
      CX.sheets[sh.id] = sh; sec.sheets.push(sh.id);
      (sh.rid || []).forEach((rid, i) => {
        once(CX.rules, rid, "rule");
        CX.rules[rid] = { id: rid, title: (c.rules || {})[rid] || rid, text: (sh.rules || [])[i] || "", sheet: sh.id, at: "r" + (i + 1), sec: id };
        sec.rules.push(rid);
      });
    });
    (c.drills || []).forEach(d => {
      once(CX.sets, d.id, "drill set");
      Object.assign(d, { sec: id });
      // fixed: the order is the point (a fronting drill) — no other order counts.
      // (flip: true beside it — a side sentence may still go in front or last)
      if (d.fixed) (d.items || []).forEach(it => { it.fixed = true; });
      CX.sets[d.id] = d; sec.sets.push(d.id);
    });
  });
}
// What each book exercise became: { "5.4": "d5.4" } (mirrored by that
// set), or { st: "generated" | "skipped" | "planned", set?, sec?, why? }.
function cxCover(map) { Object.assign(CX.cov, map); }
// The writing journal's prompts (js/course/writing.js; packs may add).
function cxJournal(list) { (list || []).forEach(p => { if (p && p.id && !CX.journal.some(q => q.id === p.id)) CX.journal.push(p); }); }
// Its themes: { id, ico, name, de, A1, A2, B1 (a one-line task each) }.
// The writing plan's topics (js/course/writing-bank.js), in their order.
function cxWriteBank(list) { (list || []).forEach(p => { if (p && p.id && !CX.wbank.some(q => q.id === p.id)) CX.wbank.push(p); }); }
function cxJournalThemes(list) { (list || []).forEach(t => { if (t && t.id && !CX.themes.some(x => x.id === t.id)) CX.themes.push(t); }); }
function cxSheet(id) { return CX.sheets[id] || null; }
// A section the learner can work through: a lesson (its sheets) or a
// stage's checkpoint. (Verb-track sections live in the verb track.)
function cxLearnable(s) { return !!s && s.built && (s.sheets.length > 0 || !!s.checkpoint); }
function cxSection(id) { return CX.byId[id] || null; }
function cxStage(id) { return CX.stages.find(s => s.id === id) || null; }
function cxSet(id) { return CX.sets[id] || null; }
function cxRule(id) { return CX.rules[id] || null; }
// A rule to show on a miss: the course's own, or a verb sheet's point
// ("gs:pr4.r2" — the verb lesson's book drills): { title, text, sheet }.
function cxRuleView(id) {
  const r = cxRule(id);
  if (r) return r;
  const m = /^gs:(\w+)\.(\w+)$/.exec(String(id || "")), sh = m && typeof vxSheet === "function" ? vxSheet(m[1]) : null;
  if (!sh) return null;
  const i = /^r(\d)$/.exec(m[2]);
  return { id, title: sh.title, text: i ? (sh.rules || [])[+i[1] - 1] || sh.why : m[2] === "trap" ? sh.trap : sh.why, sheet: sh.id, verb: true };
}
function cxWordKey(rule) { return CX_DECK + "_" + rule; }

// ── STATE ─────────────────────────────────────
function migrateCourse() {
  if (!cxOn()) return;
  if (!S.course || typeof S.course !== "object") S.course = {};
  const C = S.course;
  C.v = 1;
  ["sec", "ds", "rot", "qm", "dd", "dq"].forEach(k => { if (!C[k] || typeof C[k] !== "object" || Array.isArray(C[k])) C[k] = {}; });
  if (typeof C.day !== "string") C.day = "";
  if (typeof C.since !== "string") C.since = "";
  delete C.mins; // (a setting of the first build: the date sets the pace now)
  cxWritingStore();
  cxRollDay();
}
function cxRollDay() {
  const C = S.course, today = studyToday();
  if (C.day === today) return;
  // Days the course had nothing new to give (every built section done)
  // don't count against my pace: today, and the days since the last open
  // when nothing was waiting then either.
  if (!Array.isArray(C.idle)) C.idle = [];
  if (C.since && !cxNextSections(1).length) {
    const from = C.day && C.idle.includes(C.day) && daysBetween(C.day, today) <= 28 ? C.day : today;
    for (let d = from; d <= today; d = addDays(d, 1)) if (!C.idle.includes(d)) C.idle.push(d);
    C.idle = C.idle.sort().slice(-28);
  }
  // The days I open the app (the last 60): my rhythm (cxAttend).
  if (!Array.isArray(C.seen)) C.seen = [];
  if (!C.seen.includes(today)) { C.seen.push(today); C.seen = C.seen.filter(d => typeof d === "string").sort().slice(-60); }
  C.day = today; C.dd = {}; C.dq = {};
  // (the French app's: a rule added to a lesson already done goes into review)
  if (typeof cxfNewRules === "function") cxfNewRules();
}
function cxSecState(id) { return (S.course && S.course.sec && S.course.sec[id]) || null; }
// A section linked to the verb track is done when its verb sheets are.
function cxSecDone(id) {
  const sec = cxSection(id);
  if (!sec) return false;
  if (sec.verb && sec.verb.length) return sec.verb.every(s => typeof vxSheetPassed === "function" && vxSheetPassed(s));
  const st = cxSecState(id);
  return !!st && st.st >= 3;
}
function cxSheetPassed(id) {
  const sh = cxSheet(id), st = sh && cxSecState(sh.sec);
  return !!st && (st.st >= 2 || (st.ok && st.ok[id] > 0));
}
function cxSecSet(id, patch) {
  const C = S.course, cur = C.sec[id] || (C.sec[id] = { st: 0 });
  Object.entries(patch).forEach(([k, v]) => { cur[k] = typeof v === "number" && typeof cur[k] === "number" && k !== "at" ? Math.max(cur[k], v) : v; });
  return cur;
}

// ── RULE ITEMS ────────────────────────────────
function cxRuleWS(rule) { return S.words[cxWordKey(rule)] || null; }
function cxRuleLearned(rule) { const ws = cxRuleWS(rule); return !!ws && (ws.st || 0) >= CX_LEARNED && !ws.lrn && !ws.rp && !ws.fl; }
// A section's rules go into review: after its sheet (stage 1, a check
// due now — the drill that follows confirms it), or after a test-out
// (stage 3: light review only). Never lowers a rule already started.
// rules: only these (one sheet's, in a section of several sheets).
function cxIntroduceRules(secId, stage = 1, rules = null) {
  const sec = cxSection(secId);
  if (!sec) return 0;
  let n = 0;
  const now = Date.now();
  (rules || sec.rules).forEach(r => {
    const ws = getWS(CX_DECK, r);
    if (ws.st) return;
    if (stage <= 1) { introduceWord(ws, now); n++; return; }
    ws.st = stage; ws.pk = Math.max(ws.pk || 0, stage); ws.lrn = 0; ws.metOn = studyToday();
    scheduleStage(ws, now); n++;
  });
  if (n && typeof invalidatePathScan === "function") invalidatePathScan();
  return n;
}
// Every rule item that's started: { fix: [...], due: [...] }.
// A rule met today (its sheet passed today) and not missed yet is neither:
// the lesson's drill practises it today; from tomorrow, if it's still in
// its learning step, it's one to fix (as words met today — path.js).
function cxRuleFresh(ws, today = studyToday()) { return !!ws.lrn && !ws.rp && !ws.fl && !ws.wrong && ws.metOn === today; }
// A rule of the post-B1 bonus (a "Could" lesson's).
function cxRuleBonus(r) { const s = CX.byId[(CX.rules[r] || {}).sec]; return !!s && s.prio === "C"; }
function cxDueRules(now = Date.now()) {
  const fix = [], due = [], today = studyToday();
  Object.keys(CX.rules).forEach(r => {
    const ws = cxRuleWS(r);
    if (!ws || !ws.st || cxRuleFresh(ws, today)) return;
    if (ws.rp || ws.fl || ws.lrn) fix.push(r);
    else if (ws.dueAt && ws.dueAt <= now) due.push(r);
  });
  const last = r => cxRuleWS(r).lastAnsweredAt || 0;
  // The longest waiting first — the rules due (by their due date: it was the
  // lowest stage first, which left the higher ones unasked for weeks behind
  // a pile) and the slips (the longest unasked): more than a day holds take
  // turns, never the same first ones in the course's order every day.
  // The post-B1 bonus ("Could", PLAN.md §5) never takes a place from the
  // course for the exam: its rules come after the others' in both lists —
  // whenever there's room, they're asked like any (Session 9: at every
  // other day, the bonus's new rules had kept B1 rules from Known).
  const bonus = r => (cxRuleBonus(r) ? 1 : 0);
  due.sort((a, b) => bonus(a) - bonus(b) || cxRuleWS(a).dueAt - cxRuleWS(b).dueAt);
  fix.sort((a, b) => bonus(a) - bonus(b) || last(a) - last(b));
  return { fix, due };
}

// ── TEXT ──────────────────────────────────────
// Strict key: case and punctuation don't count. Loose key: ß/ss and a
// missing umlaut don't either (a soft slip, said in the feedback).
// Umlauts are never typed (agreed): a missing one is never a mistake;
// for a verb form that is ambiguous without it, see cxUmlautChoice.
function cxStrict(s) {
  if (CX_FR) return CXF.strict(s);
  // (geht's · geht’s, as a phone types it · gehts: all three are the same word)
  return String(s || "").normalize("NFC").toLowerCase().replace(/([a-zäöüß]) ?['’‘`´ʼ] ?s(?![a-zäöüß])/g, "$1s")
    .replace(/[.,!?;:„“"«»‚‘’()…–—]/g, " ").replace(/\s+/g, " ").trim();
}
// (any accent, as everywhere in the app: cafe = Café, Muller = Müller)
function cxLoose(s) { if (CX_FR) return CXF.loose(s); return cxStrict(s).replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC"); }
// (German: a hyphen left out is a spelling, not a mistake — E-Mail, E Mail, Email)
function cxSame(s) { return CX_FR ? cxLoose(s) : cxLoose(s).replace(/(^| )email/g, "$1e mail").replace(/-/g, " ").replace(/\s+/g, " ").trim(); }
function cxToks(s) { if (CX_FR) return CXF.toks(s); return cxLoose(s).split(" ").filter(Boolean); }
// An umlaut in what was typed where the answer has the plain vowel (the
// two equal otherwise): → { typed, right } — the two words — or null.
function cxExtraUmlaut(answer, typed) {
  const n = s => cxStrict(s).replace(/ß/g, "ss");
  const A = n(answer), T = n(typed);
  if (A.length !== T.length) return null;
  for (let i = 0; i < T.length; i++) {
    if (/[äöü]/.test(T[i]) && A[i] !== T[i]) {
      const word = (S, k) => { let b = k, e = k; while (b > 0 && S[b - 1] !== " ") b--; while (e < S.length && S[e] !== " ") e++; return S.slice(b, e); };
      return { typed: word(T, i), right: word(A, i) };
    }
  }
  return null;
}
function cxLev(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 2) return 3;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
// Words that carry the grammar: a slip in one of them is a mistake, never "almost".
// (the modals and wissen too: mögst for magst is the grammar, not a slip)
const CX_GRAMMAR_TOK = /^(k?ein\w*|d(er|ie|as|en|em|es)|mein\w*|dein\w*|sein\w*|ihr\w*|unser\w*|eu(er|r)\w*|dies\w*|jed\w*|welch\w*|nicht\w*|nie\w*|sondern|aber|doch|ja|nein|und|oder|ma[gc]\w*|mo[gc]\w*|kann\w*|konn\w*|muss\w*|darf\w*|durf\w*|will\w*|woll\w*|soll\w*|weiss\w*|wiss\w*|wuss\w*)$/;
function cxBag(toks) { const m = new Map(); toks.forEach(t => m.set(t, (m.get(t) || 0) + 1)); return m; }
function cxBagEq(a, b) { if (a.length !== b.length) return false; const A = cxBag(a); for (const t of b) { const k = A.get(t); if (!k) return false; A.set(t, k - 1); } return true; }
// Two spellings that differ only in their last letter or two, and only by
// ending letters (Leute / Leuten · nette / netten · spielst / spielt): an
// ending — the grammar itself, so never "almost, check the spelling".
function cxEndingSlip(a, b) {
  if (CX_FR) return CXF.endingSlip(a, b);
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return /^[enrmst]{0,2}$/.test(a.slice(i)) && /^[enrmst]{0,2}$/.test(b.slice(i));
}
// Tokens of `a` not matched in `b` (multiset difference).
function cxMinus(a, b) { const B = cxBag(b), out = []; a.forEach(t => { const k = B.get(t); if (k) B.set(t, k - 1); else out.push(t); }); return out; }

// ── THE WORD-ORDER RULES ───────────────────────
// More than one order is right: German keeps the verb second, and a time
// phrase can start the sentence (then the subject follows the verb) or
// sit after the verb (and its pronoun objects). From each answer the
// checker builds the other order by that rule, so "Heute habe ich keine
// Zeit" and "Ich habe heute keine Zeit" are both right without listing
// both. Only pronoun subjects and time phrases move (nothing it could get
// wrong) — and with es gibt / es gab, a place too (cxGibtOrders); never in a nicht … sondern sentence (the place of nicht is
// the point there).
const CX_PRON_SUBJ = /^(ich|du|er|sie|es|wir|ihr|man)$/;
const CX_PRON_OBJ = /^(mich|dich|ihn|sie|es|uns|euch|ihnen|mir|dir|ihm|sich)$/;
const CX_TIME1 = /^(heute|morgen|gestern|jetzt|bald|dann|später|sonntags|montags|samstags|abends|morgens|manchmal|oft|immer|leider|hier)$/;
const CX_TIME2A = /^(am|im|um|nächste[ns]?|letzte[ns]?|diese[ns]?|jeden|heute|morgen|gestern)$/;
const CX_TIME2B = /^(tag|abend|morgen|mittag|nachmittag|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|wochenende|sommer|winter|herbst|frühling|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|woche|monat|jahr|acht|neun|zehn|elf|zwölf|eins|zwei|drei|vier|fünf|sechs|sieben|früh)$/;
// A first word written small in the tiles (a name keeps its capital).
function cxSmallStart(w) { return CX_FR ? CXF.smallStart(w) : CX_SMALL_START.test(w); }
function cxTimeLen(w, i) {
  const a = (w[i] || "").toLowerCase(), b = (w[i + 1] || "").toLowerCase();
  // (um acht Uhr: the Uhr moves with it)
  // (um zehn Minuten is no time of day)
  if (CX_TIME2A.test(a) && CX_TIME2B.test(b)) return /^uhr$/i.test(w[i + 2] || "") ? 3 : a === "um" && /^[A-ZÄÖÜ]/.test(w[i + 2] || "") ? 0 : 2;
  return CX_TIME1.test(a) ? 1 : 0;
}
// es gibt / es gab with a place or a time: «In der Stadt gibt es einen Zoo»,
// «Es gibt einen Zoo in der Stadt» and «Es gibt in der Stadt einen Zoo» are
// all right. From one, the other two. What moves: a phrase that starts with
// a preposition (in der Stadt, zum Mittagessen, zwischen der Bank und der
// Post), a place or time word (hier, da, dort, heute…) or a time phrase
// (diese Woche). Never a fronted object («Ein billigeres Hotel gibt es hier
// nicht»), a question word, sonst / so (their meaning hangs on the place).
const CX_GIBT_PREP = /^(in|im|ins|an|am|ans|auf|aufs|bei|beim|zum|zur|aus|vom|von|nach|mit|für|unter|über|vor|hinter|neben|zwischen|seit|ab|während|außerhalb|innerhalb|überall|gegenüber)$/;
const CX_GIBT_ADV = /^(hier|da|dort|drüben|draußen|drinnen|oben|unten|überall|heute|morgen|gestern|jetzt|bald|später|manchmal|oft|immer|früher|damals)$/;
// The words before the verb are one place or time phrase → true.
function cxGibtPlace(p) {
  if (!p.length || p.some(x => /[,;:]$/.test(x))) return false;
  const a = p[0].toLowerCase();
  if (p.length === 1) return CX_GIBT_ADV.test(a);
  if (cxTimeLen(p, 0) === p.length) return true;
  // (uns gegenüber: the preposition after its pronoun)
  if (p.length === 2 && /^gegenüber$/i.test(p[1]) && CX_PRON_OBJ.test(a)) return true;
  return CX_GIBT_PREP.test(a) && a !== "überall" && a !== "gegenüber";
}
// w: a main clause's words (no end mark) → the other orders, as word lists.
function cxGibtOrders(w) {
  const out = [], small = s => s.charAt(0).toLowerCase() + s.slice(1);
  const vi = w.findIndex((x, i) => i > 0 && /^(gibt|gab)$/i.test(x) && /^es$/i.test(w[i + 1] || ""));
  // Place + gibt es + rest → Es gibt place rest · Es gibt rest place
  if (vi > 0) {
    const place = w.slice(0, vi), rest = w.slice(vi + 2);
    if (rest.length && cxGibtPlace(place) && !CX_PRON_OBJ.test(rest[0].toLowerCase())) {
      const p = [small(place[0]), ...place.slice(1)];
      out.push(["es", w[vi], ...p, ...rest], ["es", w[vi], ...rest, ...p]);
    }
    return out;
  }
  // Es gibt … place … → Place gibt es … (and the place in the other spot)
  if (!/^es$/i.test(w[0] || "") || !/^(gibt|gab)$/i.test(w[1] || "")) return out;
  const verb = w[1], R = w.slice(2);
  if (R.length < 2) return out;
  const front = (place, rest) => { if (rest.length && !CX_PRON_OBJ.test(rest[0].toLowerCase())) out.push([small(place[0]), ...place.slice(1), verb, "es", ...rest]); };
  // right after es gibt: es gibt hier / es gibt in der Stadt einen Zoo
  const n0 = CX_GIBT_ADV.test(R[0].toLowerCase()) ? 1 : cxTimeLen(R, 0);
  if (n0) { const place = R.slice(0, n0), rest = R.slice(n0); front(place, rest); out.push(["es", verb, ...rest, ...place]); return out; }
  // at the end: a place word, or the last phrase that starts with a preposition
  const last = R.length - 1;
  let at = CX_GIBT_ADV.test(R[last].toLowerCase()) ? last : -1;
  if (at < 0) for (let i = 1; i < R.length - 1; i++) if (CX_GIBT_PREP.test(R[i].toLowerCase()) && cxGibtPlace(R.slice(i))) { at = i; break; }
  if (at > 0) { const place = R.slice(at), rest = R.slice(0, at); front(place, rest); out.push(["es", verb, ...place, ...rest]); }
  return out;
}
// ── The side sentence in front, or last ──
// «Ich gehe nicht joggen, weil es regnet» = «Weil es regnet, gehe ich nicht
// joggen»: from one the other, by the rule the course teaches — in front, the
// side sentence is place 1, so the main verb comes right after the comma.
// Only the joining words that can go both ways (never dass, ob, als ob, a
// relative clause), one comma, and a main sentence whose subject is a pronoun
// or a plain noun phrase. Not where the exercise says which part comes first
// (cxFlipOff). A question or a command keeps its own order behind it.
const CX_SIDE = /^(weil|wenn|obwohl|damit|bevor|nachdem|während|da|falls|sobald|solange|seit|seitdem|bis|als|um|ohne|anstatt|statt)$/i;
const CX_NP_DET = /^(der|die|das|ein|eine|(?:mein|dein|sein|ihr|unser|kein)e?|eure?|euer|diese[rs]?|jede[rs]?|alle|viele)$/i;
const CX_NOT_VERB = /^(hier|dort|da|noch|bitte|doch|mal|kurz|draußen|zuerst|den|dem|des|einen|einem|einer|eines|in|im|ins|an|am|auf|aus|bei|beim|mit|nach|von|vom|zu|zum|zur|für|ohne|um|über|unter|vor|hinter|neben|zwischen|seit|und|oder|aber|auch|nicht|sehr|so|zu|sich|mich|dich|uns|euch|ihn|ihm|ihr|mir|dir)$/i;
// A noun phrase that can be the subject, at w[i]: its length (0: none).
function cxSubjLen(w, i) {
  const up = x => /^[A-ZÄÖÜ]/.test(x || "");
  if (CX_PRON_SUBJ.test((w[i] || "").toLowerCase()) || /^(das|es|alles|jemand|niemand)$/i.test(w[i] || "") && !up(w[i + 1])) return 1;
  if (CX_NP_DET.test(w[i] || "")) { for (let j = i + 1; j < Math.min(w.length, i + 4); j++) { if (up(w[j])) return j - i + 1; if (!/e[nr]?s?$/.test(w[j])) return 0; } return 0; }
  if (/^(Herr|Frau)$/.test(w[i] || "") && up(w[i + 1])) return 2;
  return up(w[i]) && !CX_TIME1.test(w[i].toLowerCase()) && !CX_TIME2A.test(w[i].toLowerCase()) && !CX_GIBT_PREP.test(w[i].toLowerCase()) && !CX_SIDE.test(w[i]) ? 1 : 0;
}
// One answer → { lead, side, main, end, first } (the words of its two parts;
// first: the side sentence is in front), or null.
function cxSideSplit(ans) {
  const m = /^((?:nein|ja|doch)(?:, danke)?, )?([^,.!?;:–—…]+), ([^,.!?;:–—…]+)([.!?]*)$/i.exec(String(ans || "").trim());
  if (!m) return null;
  const A = m[2].trim().split(/\s+/), B = m[3].trim().split(/\s+/);
  // (um, ohne, statt: only with zu + infinitive · bis zur Ampel, damit bin ich …, als wärst du …, als ob: no side sentence)
  const zu = w => w[w.length - 2] === "zu" || /^[a-zäöü]+zu[a-zäöüß]+n$/.test(w[w.length - 1]);
  const side = w => CX_SIDE.test(w[0]) && w.length >= 3 && (/^(um|ohne|anstatt|statt)$/i.test(w[0]) ? zu(w) : !(/^als$/i.test(w[0]) && /^(ob|dass|wenn|wär\S*|hätt\S*|würd\S*|könnt\S*)$/i.test(w[1])) && (!/^(da|damit|bis|seit|während)$/i.test(w[0]) || cxSubjLen(w, 1) > 0 || w.length > 3 && !CX_NOT_VERB.test(w[1]) && !/^(bin|bist|ist|sind|seid|war\S*|hab\S*|hat\S*|kann\S*|könn\S*|muss\S*|müss\S*|will\S*|woll\S*|soll\S*|darf\S*|dürf\S*|wird|werd\S*|geh\S*|mach\S*|komm\S*)$/.test(w[1])));
  if (A.length < 2 || B.length < 2) return null;
  // (Es ist schwierig, um fünf aufzustehen · alt genug, um … · zu müde, um …: the zu-part belongs to that word)
  if (!side(A) && /^(um|ohne|statt|anstatt)$/i.test(B[0]) && (/^es (ist|war|wäre|macht)$/i.test(A.slice(0, 2).join(" ")) || A.some(x => /^(genug|zu)$/i.test(x)) && /^um$/i.test(B[0]))) return null;
  if (side(A) && !side(B)) return { lead: m[1] || "", side: A, main: B, end: m[4], first: true };
  // (größer, als ich dachte · nur, wenn … · so, als … · es dauert, bis …: the word before the comma belongs to it)
  if (side(B) && !side(A) && !/^(nur|immer|erst|auch|besonders|so|außer|jedes Mal|dann|deshalb|kaum|anders|mehr|weniger|lieber|besser)$/i.test(A[A.length - 1]) && !(/^als$/i.test(B[0]) && A.some(x => /^(zu|so|nichts|anders|lieber|besser|mehr)$|..er$/.test(x) && !CX_PRON_SUBJ.test(x) && !CX_NP_DET.test(x) && !/^(aber|immer|wieder|oder|über|unter|hinter|leider)$/.test(x)))) return { lead: m[1] || "", side: B, main: A, end: m[4], first: false };
  return null;
}
function cxSideFlips(ans) {
  const x = cxSideSplit(ans), out = [];
  if (!x) return out;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1), low = s => s.charAt(0).toLowerCase() + s.slice(1);
  const { side, main: M } = x, S = side.map((w, i) => i ? w : low(w));
  const say = (a, b) => { const t = a.join(" ") + ", " + b.join(" "); out.push(x.lead + (x.lead ? t : cap(t)) + x.end); };
  // (a word that opens the sentence is written small behind the comma — a noun, a name and Sie keep their capital)
  const inner = w => /^(ich|du|er|es|wir|ihr|man|das|jemand|niemand|alles)$/i.test(w) || CX_NP_DET.test(w) || !/^[A-ZÄÖÜ]/.test(w) ? low(w) : w;
  if (x.first) {
    // Weil …, gehe ich … → Ich gehe …, weil …
    const dann = /^(dann|so)$/i.test(M[0]) ? 1 : 0, m = M.slice(dann);
    if (/[?]/.test(x.end) || /!/.test(x.end) && (cxSubjLen(m, 1) !== 1 || m[1] === "Sie") || m[1] === "Sie" && m.includes("bitte")) { say(m, S); return out; }
    let k = 1; const n0 = cxSubjLen(m, 1);
    if (!n0) while (k < m.length && CX_PRON_OBJ.test(m[k])) k++; // (freut sich der Chef)
    const n = n0 || cxSubjLen(m, k);
    // (Wenn Peter Zeit hat, kommt er → «Er kommt, wenn Peter …» would be someone else; so would «Wir nehmen sie, obwohl die Wohnung …»)
    const noun = cxSubjLen(side, 1) && !CX_PRON_SUBJ.test(side[1].toLowerCase());
    if (!n || noun && m.some(w => /^(er|sie|es|ihn|ihm|ihnen)$/.test(w))) return out;
    say([...m.slice(k, k + n), m[0], ...m.slice(1, k), ...m.slice(k + n)], S);
    return out;
  }
  // Ich gehe …, weil … → Weil …, gehe ich …
  const W = M.slice(), verb = i => W[i] && !/^[A-ZÄÖÜ]/.test(W[i]) && !CX_NOT_VERB.test(W[i]) && !CX_NP_DET.test(W[i]), n0 = cxSubjLen(W, 0), n = verb(n0) && !/^(ich|du|er|wir|man)$/.test(W[n0 + 1] || "") ? n0 : 0;
  // (Sie bleibt, she — or they; Sie only where the side sentence says Sie too, or it's a question)
  if (/^Sie$/.test(W[0]) && !(/en$|^sind$/.test(W[1]) && S.some(w => /^(Sie|Ihnen|Ihre?[nmrs]?)$/.test(w)))) W[0] = "sie";
  // (a question, a command: its verb is first already — it stays as it is)
  // (Das kann ich nicht …, weil …: something else in front already — left alone)
  if (!n && verb(n0) && n0) return out;
  if (/\?/.test(x.end) || /^bitte$/i.test(W[0]) || !n && !cxTimeLen(W, 0) && !CX_NOT_VERB.test(W[0]) && !CX_NP_DET.test(W[0]) && !/^leider$/i.test(W[0])) { if (!/^(wer|wen|wem|was|wann|wo|wohin|woher|warum|wie|wieso|welche[rsnm]?)$/i.test(W[0]) || /^wenn$/i.test(S[0])) say(S, W.map((w, i) => i ? w : low(w))); return out; }
  if (n) say(S, [W[n], ...W.slice(0, n).map((w, i) => i || w === "sie" ? w : inner(w)), ...W.slice(n + 1)]);
  return out;
}
// The exercise says which part comes first («Start with the side sentence»,
// «Begin with …», «Finish …»), or its word order is its point: no other order
// of the two parts. (An item outside the packs: none is ruled out.)
const CX_SAYS_ORDER = CX_FR ? /empie(za|ce)|mismo orden|orden no cambia|va primero/i : /\b(start|starts|starting|begin|begins|finish|first|front)\b/i;
let _cxFlips = null; // item → may its two parts turn?
function cxFlipOff(item) {
  if (item.noflip !== undefined) return !!item.noflip;
  if (item.k === "order") return true;
  if (!_cxFlips) {
    _cxFlips = new WeakMap();
    Object.values(CX.sets).forEach(set => { const on = !!set.flip || !set.fixed && !CX_SAYS_ORDER.test((set.title || "") + " " + (set.how || "")); (set.items || []).forEach(it => _cxFlips.set(it, on)); });
  }
  return _cxFlips.has(item) ? !_cxFlips.get(item) : !!item.fixed;
}
const _cxOrders = new WeakMap();
function cxOrders(item) {
  if (_cxOrders.has(item)) return _cxOrders.get(item);
  const own = cxAnswers(item), flip = !cxFlipOff(item);
  // (fixed: the place of the words is the point — only its two parts may turn, where the set allows it)
  const out = item.fixed ? [] : CX_FR ? own.flatMap(a => CXF.orders(a, flip)) : cxMainOrders(own);
  // (the side sentence in front or last; then the time phrase of the turned one moves too)
  if (!CX_FR && flip) { const f = [...own, ...out].flatMap(cxSideFlips); out.push(...f, ...(item.fixed ? [] : cxMainOrders(f))); }
  const res = [...new Set(out)].filter(v => !own.some(a => cxStrict(a) === cxStrict(v)));
  _cxOrders.set(item, res);
  return res;
}
function cxMainOrders(answers) {
  const out = [];
  answers.forEach(ans => {
    if (/\bsondern\b/i.test(ans)) return;
    // (two sentences — «Jetzt schon? Wir müssen noch viel einkaufen.» — nothing moves from one into the other)
    if (/[.!?…]\s+\S/.test(ans)) return;
    // A main clause, then ", weil … / , dass … / , denn …": only the main
    // clause in front moves (Heute gehe ich nicht joggen, weil es regnet);
    // the rest goes after it unchanged. (A side clause in front — Wenn …,
    // Weil … — starts with neither a pronoun nor a time word: nothing moves.)
    const lead = (/^(nein|ja|doch)(, danke)?,/i.exec(ans) || [""])[0], comma = ans.indexOf(",", lead.length);
    const tail = comma >= 0 ? ans.slice(comma) : "", head = comma >= 0 ? ans.slice(0, comma) : ans;
    const end = tail || (head.match(/[.!?]+$/) || [""])[0];
    let w = head.replace(/[.!?]+$/, "").split(/\s+/), pre = [];
    const m = /^(nein|ja|doch),?$/i.exec(w[0] || "");
    if (m) { pre = [w[0]]; w = w.slice(1); if (/^danke,?$/i.test(w[0] || "")) { pre.push(w[0]); w = w.slice(1); } }
    if (w.length < 3) return;
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    const small = s => CX_PRON_SUBJ.test(s.toLowerCase()) || CX_TIME1.test(s.toLowerCase()) || CX_TIME2A.test(s.toLowerCase()) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
    const join = list => { const s = [...pre, ...list].join(" "); return (pre.length ? s : cap(s)) + end; };
    // (a) Pronoun + verb + … time … → Time + verb + pronoun + …
    if (CX_PRON_SUBJ.test(w[0].toLowerCase())) {
      for (let j = 2; j < w.length; j++) {
        const n = cxTimeLen(w, j);
        // (nor a time word that belongs to a preposition: bis heute, seit gestern, ab morgen)
        if (!n || /^(nicht|bis|seit|ab|von|für|vor|nach|zu)$/i.test(w[j - 1])) continue;
        const chunk = w.slice(j, j + n), rest = [...w.slice(2, j), ...w.slice(j + n)];
        if (!rest.length) continue;
        out.push(join([...chunk.map((x, i) => i ? x : x), w[1], small(w[0]), ...rest]));
        break;
      }
    }
    // (b) Time + verb + pronoun + … → Pronoun + verb + (pronoun objects) + time + …
    const n = cxTimeLen(w, 0);
    // (not «Immer wenn es regnete, …»: the word after the time word must be the verb, not a joining word)
    if (n && w[n + 1] && CX_PRON_SUBJ.test(w[n + 1].toLowerCase()) && w.length > n + 2 && !/^(wenn|als|weil|dass|ob|bevor|nachdem|obwohl|damit|falls|sobald|seit|seitdem|bis|während|wo|was|wer|wie|wann|warum)$/i.test(w[n])) {
      const chunk = w.slice(0, n).map(small), verb = w[n], subj = w[n + 1], rest = w.slice(n + 2);
      let k = 0; while (k < rest.length && CX_PRON_OBJ.test(rest[k].toLowerCase())) k++;
      out.push(join([subj, verb, ...rest.slice(0, k), ...chunk, ...rest.slice(k)]));
    }
    // (c) es gibt / es gab: the place or time can go anywhere around it (see cxGibtOrders)
    if (!/[.!?]\s/.test(head)) cxGibtOrders(w).forEach(v => out.push(join(v)));
  });
  return out;
}

// ── CHECKING AN ANSWER ────────────────────────
// → { ok, soft: [notes], right, near?, rule?, msg?, empty? }
//   ok: one of the accepted answers, give or take capitals, punctuation,
//   ß/ss and an umlaut (soft: said, still right). Several word orders are
//   accepted when the item lists them. A wrong answer is diagnosed by the
//   section's detectors (cxDiagnose) to name the rule it broke.
// A gap with letters attached ("Z___t (time)") is answered with the letters
// that fill it (ei) — or the whole word (zeit): both are right.
const CX_GAP = new RegExp(`([${CX_LET}]*)___([${CX_LET}]*)`);
// A bare gap (not one inside a word).
const CX_BARE_GAP = new RegExp(`(^|[^${CX_LET}])___([^${CX_LET}]|$)`);
function cxAnswers(item) {
  const a0 = (item.a || []).map(String), m = typeof item.q === "string" ? CX_GAP.exec(item.q) : null;
  // gern and gerne are the same word: wherever an answer has one, the other is right too
  const a = item.k === "order" ? a0 : [...a0, ...a0.map(cxGerne).filter(x => x && !a0.includes(x))];
  if (!m || !(m[1] || m[2]) || item.k === "order") return a;
  const full = a.map(x => m[1] + x + m[2]).filter(x => !a.includes(x));
  return [...a, ...full];
}
// gern ↔ gerne (Gern geschehen · Gerne!) → the other spelling, or "" when there's none.
function cxGerne(s) {
  if (CX_FR) return "";
  const t = String(s).replace(/\b([Gg])ern(e?)\b/g, (w, g, e) => g + (e ? "ern" : "erne"));
  return t !== String(s) ? t : "";
}
// A conversation's missing line — «Wohin gehst du?» — ___ — «Holst du …?» —
// is no gap in a sentence: its answers are whole lines, checked as they are
// (Session 8: the gap logic took «Sie Nora» for «Sie heißt Nora.», the
// words around the gap being another speaker's line).
function cxLineGap(q) {
  const tpl = String(q || "").replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
  return /«/.test(tpl) && tpl.split(/\s+[—–]\s+/).some(x => x.trim() === "___");
}
// A sentence item shown with a bare gap — "(Museum) ___ ist am Montag zu." —
// also accepts just what fills the gap ("das Museum"): the words of the
// answer that sit where the ___ is, the rest of the sentence being given.
function cxGapFills(item) {
  if (item.k === "order" || typeof item.q !== "string" || !CX_BARE_GAP.test(item.q) || cxLineGap(item.q)) return [];
  const tpl = item.q.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
  const parts = tpl.split("___");
  if (parts.length !== 2 || !(parts[0].trim() || parts[1].trim())) return [];
  const esc = s => s.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // (a gap that closes the sentence — "…, aber ___." — has only the full stop after it, no space)
  // (so has a gap followed by a comma — "Der Zug, ___, hat Verspätung.")
  const tail = parts[1].trim(), punct = /^[.!?,;:]/.test(tail);
  const re = new RegExp("^" + (esc(parts[0]) ? esc(parts[0]) + "\\s+" : "") + "(.+?)" + (tail ? (punct ? "\\s*" : "\\s+") + esc(parts[1]) : "") + "$", "i");
  const out = [];
  (item.a || []).map(String).forEach(a => { const m = re.exec(a.trim()); if (m && m[1] && !out.includes(m[1])) out.push(m[1]); });
  return out;
}
// The other way round: the whole sentence typed where only the gap was
// asked — "(der Park) Die Kinder rennen durch ___." answered «Die Kinder
// rennen durch den Park.» — is checked as the words that sit in the gap
// (the rest must be the sentence as shown). → those words, or null.
function cxGapInner(item, typed) {
  if (item.k === "order" || typeof item.q !== "string" || !CX_BARE_GAP.test(item.q) || cxLineGap(item.q)) return null;
  const tpl = item.q.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
  if (tpl.split("___").length !== 2) return null;
  // The sentence the gap sits in: the whole prompt, or — in a two-part one —
  // the part with the gap ("Ich habe einen Termin. → Ich habe ___ Termin.":
  // what comes after the arrow · "___ wartest du? — Auf das Tram.": the question).
  const segs = [tpl];
  const cut = t => t.split(/\s*→\s*|\s+[—–]\s+/).find(x => x.includes("___"));
  if (cut(tpl) && cut(tpl) !== tpl) segs.push(cut(tpl).trim());
  const T = cxToks(typed);
  const W = CX_FR ? CXF.words(String(typed).replace(/→/g, " ")) : String(typed).replace(/[.,!?;:„“"«»‚‘’()…–—→]/g, " ").split(/\s+/).filter(Boolean);
  const fills = [...(item.a || []).map(String), ...cxGapFills(item)].map(cxLoose);
  let full = null;
  for (const seg of segs) {
    const parts = seg.split("___"), P0 = cxToks(parts[0]), P1 = cxToks(parts[1]);
    if (!P0.length && !P1.length) continue;
    // (only where the answers are the gap's words: an item whose answers are whole sentences checks those)
    const holds = a => { const A = cxToks(a); return A.length > P0.length + P1.length && P0.every((x, i) => A[i] === x) && P1.every((x, i) => A[A.length - P1.length + i] === x); };
    if (seg === tpl && (item.a || []).some(holds)) return null;
    // i words of the sentence before the gap, j after it — typed around the gap's own
    for (let i = P0.length; i >= 0; i--) for (let j = P1.length; j >= 0; j--) {
      if (!i && !j || T.length <= i + j) continue;
      if (P0.slice(P0.length - i).some((x, k) => T[k] !== x) || P1.slice(0, j).some((x, k) => T[T.length - j + k] !== x)) continue;
      const text = (W.length === T.length ? W : T).slice(i, T.length - j).join(" ");
      const out = { text, whole: fill => tpl.replace("___", fill) };
      // the gap's words right, with some of the sentence around them: that's the answer
      if (fills.includes(cxLoose(text))) return out;
      // the whole sentence, the gap's words not right: its slip is the gap's (shown whole)
      if (i === P0.length && j === P1.length && !full) full = out;
    }
  }
  return full;
}
// ── WHAT IS SAID AFTER AN ANSWER ──────────────
// The one place that says what the course speaks (course-ui.js after an
// answer, the sheet quiz in grammar-ui.js) — and what the voice packs
// record (tools/audio/runtime.mjs calls these very functions).
// It is always the WHOLE right sentence: a gap filled in, the cue in
// brackets and the instruction left out — "Wir haben ___ Hund. (der Hund ·
// einen Hund)" + keinen → "Wir haben keinen Hund." Spoken only once the
// question is answered (a recording exists only for right German, so
// hearing it earlier would give the answer away). "" = nothing German to say
// (an English prompt around a bare answer: "your mother: ___" + du).
// English words that never stand in a German sentence (an, so, will, was,
// her, die, man are German too, so they're not on the list).
const CX_EN_WORDS = new Set("the your his their its it is are object subject sounds like word words verb not allowed they you he she we of to with and or what which who me him them us this that at end says my our a plural singular polite formal friend friends someone something question answer yes no one two three how why when where after before let lets would should could couldn wouldn find almost hungry ill but working now greet politely conversation dative accusative nominative genitive umlaut both then i m t ll re ve don can".split(" "));
function cxEnglish(s) { if (CX_FR) return CXF.foreign(s); return String(s || "").toLowerCase().split(/[^a-zäöüß]+/).some(w => CX_EN_WORDS.has(w)); }
function cxSayClean(s) {
  const t = String(s == null ? "" : s).replace(/\*+|\{\{|\}\}|\(\(|\)\)|\[\[|\]\]|~~/g, "")
    .replace(/[«»„“”]/g, "").replace(/\([^()]*\)/g, " ").replace(/\s+([.,!?;:])/g, "$1").replace(/\s+/g, " ").trim();
  // (French: a gap filled with an elided word — «Il n' habite» → «Il n'habite»)
  return CX_FR ? t.replace(new RegExp(`([${CX_LET}])['’]\\s+`, "g"), "$1'") : t;
}
const CX_UP_START = new RegExp(`^[${CX_UPC}]`), CX_UP_START0 = new RegExp(`^[${CX_UPC}0-9]`), CX_LOW_START = new RegExp(`^[${CX_LOW}]`);
const CX_NOT_LET = new RegExp(`[^${CX_LET}]`, "g");
const cxSaySentence = s => CX_UP_START.test(s) && /[.!?]$/.test(s) && s.split(" ").length > 1;
// The German parts of a prompt said together: a space after a full stop,
// ! or ? before a capital ("Wer ist das? Das ist …"); otherwise the dash
// the prompt had ("Die Suppe ist zu heiß — ich esse sie später.").
const cxSayJoin = parts => parts.reduce((acc, p) => !acc ? p : acc + (/[.!?]$/.test(acc) && CX_UP_START0.test(p) ? " " : " — ") + p, "");
// A noun the decks know, with its capital ("schule" → "Schule"), else "".
let _cxNouns = null;
function cxDeckNoun(w) {
  if (CX_FR) return ""; // (French nouns are written small)
  if (!_cxNouns) {
    _cxNouns = new Map();
    try {
      for (const g of ALL_GROUPS) for (const d of g.decks) for (const x of d.words || []) {
        const m = String(x.de || "").match(/^(?:der|die|das)\s+([A-ZÄÖÜ][a-zäöüß]+)$/);
        if (m) _cxNouns.set(m[1].toLowerCase(), m[1]);
      }
    } catch (e) {}
  }
  return _cxNouns.get(String(w || "").toLowerCase()) || "";
}
// A template with one ___ and the answer that fills it → the sentence, or "".
function cxSayFill(q, ans) {
  ans = cxSayClean(ans);
  if (!ans) return "";
  if (typeof q !== "string" || !q.includes("___")) return ans;
  // A conversation's missing line («…» — ___ — «…»): the line you gave, not the other speaker's
  if (cxLineGap(q)) return ans;
  let t = cxSayClean(q);
  if (t.split("___").length !== 2) return cxSaySentence(ans) ? ans : "";
  // "Ich habe einen Termin. → Ich habe ___ Termin." : the part with the gap.
  if (t.includes("→")) t = t.split("→").map(x => x.trim()).find(x => x.includes("___")) || "";
  // "100 − 1 = ___", "Er ist kaputt. Er = ___": what the gap equals is said alone.
  if (/=\s*[^=]*___[^=]*$/.test(t)) t = t.slice(t.lastIndexOf("=") + 1).trim();
  // "___ ist das? — Das ist eine Steckdose.": German on both sides, both said;
  // an English side ("Den Bus nehme ich nicht. — the object: ___") goes.
  // An English label before the gap goes too ("die Rechnung → a: ___ Rechnung").
  let parts = t.split(/\s+[—–]\s+/).filter(Boolean).filter(p => p.includes("___") || !cxEnglish(p)).filter(p => !(CX_FR && CXF.tensePart.test(p.trim())))
    .map(p => p.includes("___") ? p.replace(/^([^:]*):\s*(?=.*___)/, (m, l) => cxEnglish(l) ? "" : m) : p);
  const gp = parts.find(p => p.includes("___"));
  const others = parts.filter(p => p !== gp);
  // The gap stands alone after its cue ("mit — ein, alt, Freund: ___",
  // "Den Bus nehme ich nicht. — the object: ___"): the German sentence
  // beside it is said, else the answer alone (mit einem alten Freund).
  if (gp && /^([^:]*:\s*)?___$/.test(gp.trim())) { const full = others.filter(cxSaySentence); return full.length ? cxSayJoin(full) : ans; }
  // The gap sits in English ("Every Sunday we call grandma. ___"): only an
  // answer that is a sentence of its own is said.
  // (a gap inside a word — "Z___t (time)" — is judged by the word filled in: "Z t" alone reads as English)
  const inWord = gp && new RegExp(`[${CX_LET}]___|___[${CX_LET}]`).test(gp);
  if (!gp || cxEnglish(inWord ? gp.replace("___", ans) : gp.replace("___", " "))) return others.length ? cxSayJoin(others) : cxSaySentence(ans) ? ans : "";
  const [p0, p1] = gp.split("___");
  // The answer may already hold the words around the gap ("Ich weiß, dass ___" + the whole sentence).
  const tk = x => x.toLowerCase().replace(/[.,!?;:]/g, " ").split(/\s+/).filter(Boolean);
  const A = tk(ans), P0 = tk(p0), P1 = tk(p1);
  const whole = P0.length + P1.length > 0 && A.length > P0.length + P1.length
    && P0.every((x, i) => A[i] === x) && P1.every((x, i) => A[A.length - P1.length + i] === x);
  let s = (whole ? ans : p0 + ans + p1).replace(/\s+/g, " ").replace(/\s+([.,!?;:])/g, "$1").trim();
  // (an answer that opens a new sentence after . ! ? takes the capital: "Chef? Kaum zu glauben!")
  if (!whole && /[.!?]\s*$/.test(p0) && CX_LOW_START.test(ans)) s = (p0 + ans.charAt(0).toUpperCase() + ans.slice(1) + p1).replace(/\s+/g, " ").replace(/\s+([.,!?;:])/g, "$1").trim();
  // A gap that opens a sentence: its first word takes the capital (am → Am Wochenende …).
  if (!p0.trim() && cxSaySentence(s.charAt(0).toUpperCase() + s.slice(1))) s = s.charAt(0).toUpperCase() + s.slice(1);
  // (a noun built from its letters keeps its capital: ___ule + sch → Schule)
  else if (!p0.trim() && new RegExp(`^[${CX_LOW}]+$`).test(s) && cxDeckNoun(s)) s = cxDeckNoun(s);
  // (French: an elided word in the gap joins the next — «n' habite» → «n'habite»)
  if (CX_FR) s = cxSayClean(s);
  return cxSayJoin(parts.map(p => p === gp ? s : p));
}
// What the course says once an item is answered: the whole sentence of
// `ans` (an accepted answer — default the first). Kinds: write / open say
// their model; order says its lines one after another (the caller speaks
// each); a sounds or English-only item says "".
function cxSayText(item, set, ans) {
  const k = cxItemKind(set || {}, item);
  // (a model of loose endings — "…, um … zu · …" — is no sentence to say)
  if (k === "write" || k === "open") { const m = cxSayClean((item.model || [])[0] || ""); return /…|\.\.\.| · /.test(m) ? "" : m; }
  if (k === "order") return "";
  const a = ans != null ? ans : (item.a || [])[0];
  // A generated conjugation item: the person and its form (er ist), a command as said (Komm!).
  if (item.gen && a && CX_FR) return CXF.genSay(item, a);
  if (item.gen && a) return item.t === "im" ? cxSayClean(a).replace(/^./, c => c.toUpperCase()) + "!" : `${item.p === "er" ? "er" : item.p} ${cxSayClean(a)}`;
  const s = cxSayFill(k === "compose" ? "" : item.q, a);
  // Nothing German to say: a lone letter or sound ("k", "ei")
  return s.replace(CX_NOT_LET, "").length < 2 ? "" : s;
}
// Every text an item can say (all its accepted answers' sentences, the
// lines of a conversation, a respond item's line, the write model) — the
// list the voice pack records.
function cxSayAll(item, set) {
  const k = cxItemKind(set || {}, item), out = [];
  if (k === "order") (item.a || []).forEach(l => out.push(cxSayClean(l)));
  else if (k === "write" || k === "open") out.push(cxSayText(item, set));
  else {
    (item.a || []).forEach(a => out.push(cxSayText(item, set, a)));
    // (the line you answer or transform, when it is a German sentence of its own —
    // never one that holds the mistake to fix: a set marked fix)
    if ((k === "respond" || k === "answer" || k === "transform") && typeof item.q === "string" && !/___|…/.test(item.q) && !(set && set.fix)) out.push(cxSayClean(item.q));
  }
  return [...new Set(out.filter(t => t && !cxEnglish(t)))];
}
// Every item a set can ask: its own, or every verb × person a generated set can draw.
function cxSayItems(set) {
  if (!set.gen) return set.items || [];
  const g = set.gen, t = g.tense || "pr", out = [];
  if (g.kind !== "conj" || typeof vxVerb !== "function") return out;
  const persons = g.persons || (CX_FR ? CXF.genPersons(t) : t === "im" ? ["du", "ihr", "Sie"] : ["ich", "du", "er", "wir", "ihr", "sie"]);
  g.verbs.map(vxVerb).filter(Boolean).forEach(x => persons.forEach(p => { const f = cxGenForm(x, t, p); if (f) out.push({ k: "type", q: "", a: f.acc || [f.ans], gen: true, inf: x.inf, p, t }); }));
  return out;
}
// German words the decks know (lowercase): an option made of words that
// mostly aren't German ("mixed", "oy", "soft, as in huge") isn't said.
let _cxDeWords = null;
function cxGermanish(s) {
  if (CX_FR) return CXF.frenchish(s);
  if (!_cxDeWords) {
    _cxDeWords = new Set();
    try {
      for (const g of ALL_GROUPS) for (const d of g.decks) for (const w of d.words || []) {
        [w.de, ...(w.examples || []).map(e => e && e.de)].forEach(t => String(t || "").toLowerCase().split(/[^a-zäöüß]+/).forEach(x => x && _cxDeWords.add(x)));
      }
      // (and every answer of the course's own drills, and the verbs' forms the track asks)
      const put = t => String(t || "").toLowerCase().split(/[^a-zäöüß]+/).forEach(x => x && _cxDeWords.add(x));
      // (not the sounds lesson's: its answers are English sound names — "oy", "shp")
      Object.values(CX.sets).filter(set => !/sound|snd/.test(set.sec)).forEach(set => (set.items || []).forEach(it => (it.a || []).forEach(put)));
      if (typeof vxVerbs === "function") vxVerbs().forEach(x => { put(x.inf); ["pr", "pt", "im", "pf"].forEach(t => (typeof VX_PERSONS !== "undefined" ? VX_PERSONS : []).forEach(p => { try { const f = vxForm(x, t, p); if (f) put(f.ans); } catch (e) {} })); });
    } catch (e) {}
  }
  // (names and nouns, capitalised, are left out of the count: "Lea", "Velo")
  const toks = String(s || "").split(/[^A-Za-zÄÖÜäöüß]+/).filter(t => t && /^[a-zäöüß]/.test(t));
  if (!toks.length) return !cxEnglish(s);
  // (a number written out is German: fünfundvierzig, zweitausendfünfundzwanzig, am zwölften)
  const num = t => /^(ein|eins|zwei|drei|vier|fünf|sechs|sieben|sieb|acht|neun|zehn|elf|zwölf|zwan|dreißig|zig|hundert|tausend|und)+(s?te[nrms]?|ste[nrms]?)?$/.test(t);
  return !cxEnglish(s) && toks.filter(t => _cxDeWords.has(t) || num(t)).length * 2 >= toks.length;
}
// ── IN ENGLISH ──
// Once a question is answered, its right sentence comes with its English
// (js/course/en.js, CX_EN: the German exactly as cxSayText / cxQuizSayText
// give it → its English). Shown under the German, never before the answer.
// A verb form the track makes ("er geht") gets its verb's meaning instead.
function cxEnOf(de) { return CX_FR ? (de && typeof CX_ES !== "undefined" && CX_ES[de]) || "" : (de && typeof CX_EN !== "undefined" && CX_EN[de]) || ""; }
function cxVerbEn(inf) {
  const x = inf && typeof vxVerb === "function" ? vxVerb(inf) : null, m = x && typeof vxMeaningCue === "function" ? vxMeaningCue(x) : "";
  return m ? `${x.inf} · ${m}` : "";
}
// An answered course item: the English of the answer it was checked
// against, else of its first answer (the accepted answers mean the same).
function cxItemEn(item, set, ans) {
  if (item.gen) return cxVerbEn(item.inf);
  return (ans != null && cxEnOf(cxSayText(item, set, ans))) || cxEnOf(cxSayText(item, set));
}
// An answered sheet-quiz question (grammar-ui.js).
function cxQuizEn(Q) {
  if (!Q) return "";
  if (!Q.cx && Q.inf && Q.t && Q.p) return cxVerbEn(Q.inf);
  return cxEnOf(cxQuizSayText(Q));
}
function cxEnHtml(en) { return en ? `<div class="tr-en" lang="${CX_FR ? "es" : "en"}">${escapeHtml(en)}</div>` : ""; }
// "Advice: An deiner Stelle …", "Plusquamperfekt: wir waren …": the label goes.
const CX_SAY_LABEL = /^(advice|example|note|tip|answer|polite|formal|informal|spoken|written|präsens|präteritum|perfekt|plusquamperfekt|futur|imperativ|konjunktiv|passiv|nominativ|akkusativ|dativ|genitiv)\s*:\s+/i;
// The sheet quiz (grammar-ui.js): the whole right sentence, or "".
function cxQuizSayText(Q) {
  if (!Q || Q.k === "why") return "";
  // A question made from one of your verbs (grammar-quiz.js gqResolve: "du ___ (fahren)",
  // "ich ___ gefahren (fahren) · Perfekt"): the form as the verb track says it (vxSayText) —
  // its label and context aren't a sentence, and the track's clip is recorded.
  if (!Q.cx && Q.inf && Q.t && Q.p && typeof vxVerb === "function" && typeof vxSayText === "function") {
    const x = vxVerb(Q.inf), t = Q.t === "p2only" ? "p2only" : Q.t;
    const form = x && vxForm(x, t, Q.p, { modal: Q.modal || "" });
    // (French: a participle asked alone — "payé" — is said alone, not "il payé")
    if (CX_FR && t === "pp") return form ? form.ans : "";
    return form ? vxSayText({ kind: t, x, p: Q.p, form }) : "";
  }
  if (CX_FR && CXF.quizNotSaid(Q)) return "";
  const right = Q.k === "type" ? (Q.a || [])[0] : Q.k === "order" ? (Q.a || []).join(" ") : (Q.o || [])[Q.a];
  // (built from tiles, with the full stop or question mark of its English)
  const end = (String(Q.q || "").trim().match(/[.?!]$/) || ["."])[0];
  let s = Q.k === "order" ? cxSayClean(right).replace(/([^.?!])$/, "$1" + end) : cxSayFill(Q.q, right);
  s = s.replace(CX_FR ? CXF.sayLabel : CX_SAY_LABEL, "");
  // (an English label before the German — "Surprised: Du bist ja …" — is never said)
  s = s.replace(new RegExp(`^([^:]{1,40}):\\s+(?=[${CX_UPC}])`), (m, l) => cxEnglish(l) || !cxGermanish(l.toLowerCase()) ? "" : m);
  if (CX_LOW_START.test(s) && cxSaySentence(s.charAt(0).toUpperCase() + s.slice(1)) && Q.k !== "order") s = s.charAt(0).toUpperCase() + s.slice(1);
  // (an English option — "he works and he is working — both", "mixed" — says nothing)
  // (French: nor a tense's name picked as the answer — "passé composé")
  if (CX_FR && CXF.tensePart.test(s.replace(/[.!?]$/, "").trim())) return "";
  return s.replace(CX_NOT_LET, "").length < 2 || !cxGermanish(s) ? "" : s;
}
// ── «JA, …» LEFT OUT ──
// A question answered in a whole sentence, without the Ja, / Nein, (Oui, /
// Non,) in front: «Hast du ein Auto? (nein)» — «Ich habe kein Auto.» That is
// a right answer, in both languages. Only in the drills that ask a question
// (t: "answer"); Doch, and Si, stay: there the little word is the answer.
// (oui / non / si is what the French lesson s1.resp trains: there too it stays.)
// (one word alone — Ja, bitte. — is no sentence without it: it stays too.)
// → { item: the same item with answers without it, full: answer → as listed }, or null.
const CX_LEAD = CX_FR ? /^(Oui|Non), +/ : /^(Ja|Nein), +/;
const CX_LEAD_TYPED = CX_FR ? /^\s*(oui|non|si\s*,|mais oui|mais non|bien s[uû]r)(?![a-zà-ÿ])/i : /^\s*(ja|nein|doch)(?![a-zäöüß])/i;
let _cxAskItems = null;
function cxLeadless(item, typed) {
  if (!item || item.o || !typed) return null;
  // («Oui, bien sûr, …» is among the answers: «Bien sûr, …» is it without its Oui)
  const sure = CX_FR && /^\s*bien s/i.test(typed) && [...(item.a || []), ...(item.also || [])].some(a => /^(Oui|Non), +bien s/i.test(a));
  if (!sure && CX_LEAD_TYPED.test(typed)) return null;
  if (!_cxAskItems) {
    _cxAskItems = new WeakSet();
    Object.values(CX.sets).forEach(set => { if (set.t === "answer" && set.sec !== "s1.resp") (set.items || []).forEach(it => _cxAskItems.add(it)); });
  }
  if (!_cxAskItems.has(item) || !(item.a || []).some(a => CX_LEAD.test(a))) return null;
  const full = new Map(), bare = l => [...new Set((l || []).map(x => { let y = x.replace(CX_LEAD, "").replace(/^./, c => c.toUpperCase()); if (cxToks(y).length < 2) y = x; if (!full.has(y)) full.set(y, x); return y; }))];
  return { item: Object.assign({}, item, { noflip: cxFlipOff(item), a: bare(item.a) }, item.also ? { also: bare(item.also) } : {}), full: x => full.get(x) || x };
}
// «Also right»: at most three, the ones that say it most differently — an item
// may accept eighty (every word order), and a wall of them teaches nothing.
// → { list, more: how many are not shown }.
const CX_ALSO_MAX = 3;
function cxAlso(item, right) {
  const all = (item.a || []).filter(a => a !== right);
  if (all.length <= CX_ALSO_MAX) return { list: all, more: 0 };
  const T = new Map([right, ...all].map(a => [a, cxToks(a)])), list = [];
  const far = a => Math.min(...[right, ...list].map(b => cxMinus(T.get(a), T.get(b)).length + cxMinus(T.get(b), T.get(a)).length));
  while (list.length < CX_ALSO_MAX) {
    let best = null, d = -1;
    all.forEach(a => { if (list.includes(a)) return; const x = Math.min(far(a), 4); if (x > d) { d = x; best = a; } }); // (a tie: the first listed)
    list.push(best);
  }
  return { list: all.filter(a => list.includes(a)), more: all.length - list.length };
}
const _cxAlsoItem = new WeakMap();
// ── EVERYDAY SYNONYMS (German) ──
// A translation asks for the meaning, not for one word of two that mean the
// same: Meine Eltern leben in Zürich is as right as wohnen. Each group's
// words swap freely in a "translate" item's answers — unless its prompt
// names one of them («(gehören)», «Say it with daheim»). Only accepted: what
// is shown, recorded and compared with a miss stays the taught line.
const CX_SWAPS = [
  [/\bzu Hause\b/, ["zuhause", "daheim"], /\b(zu ?hause|daheim)\b/i],
  [/\bwohn(?=(e|st|t|en|te|test|ten|tet)\b)/, ["leb"], /\b(wohn|leb)en\b/i],
  [/\bWohn(?=(e|st|t|en)\b)/, ["Leb"], /\b(wohn|leb)en\b/i],
  [/\bgewohnt\b/, ["gelebt"], /\b(wohn|leb)en\b/i],
  [/\bWarum\b/, ["Wieso", "Weshalb"], /\b(warum|wieso|weshalb)\b/i],
  [/\bwarum\b/, ["wieso", "weshalb"], /\b(warum|wieso|weshalb)\b/i],
  [/\bdeshalb\b/, ["darum", "deswegen", "daher", "also"], /\b(deshalb|darum|deswegen|daher|also)\b/],
  [/\boffen(?=[ ,.?!]|$)/, ["geöffnet"], /\b(offen|geöffnet)\b/i],
  [/\bschon\b/, ["bereits"], /\b(schon|bereits)\b/i, /\b(already|yet)\b/i],
  [/\b(Müll)\b/, ["Abfall"], /\b(Müll|Abfall)\b/i],
  [/\b(Abfall)\b/, ["Müll"], /\b(Müll|Abfall)\b/i],
  [/\bSchirm\b/, ["Regenschirm"], /schirm/i],
  [/\bLift\b/, ["Aufzug"], /\b(Lift|Aufzug)\b/],
  [/\bFahrrad\b/, ["Velo"], /\b(Fahrrad|Velo)\b/],
  [/\bVelo\b/, ["Fahrrad"], /\b(Fahrrad|Velo)\b/],
  [/\bSpital\b/, ["Krankenhaus"], /\b(Spital|Krankenhaus)\b/],
  [/\bTicket(?=s?\b)/, ["Billett"], /\b(Ticket|Billett)\b/],
];
const CX_SWAP_MAX = 60;
let _cxTransItems = null;
function cxSwaps(item) {
  if (CX_FR || item.fixed || item.o || item.k === "order") return [];
  if (!_cxTransItems) {
    _cxTransItems = new WeakSet();
    Object.values(CX.sets).forEach(set => (set.items || []).forEach(it => { if (cxItemKind(set, it) === "translate" && !/spelling/i.test(set.how || "")) _cxTransItems.add(it); }));
  }
  if (!_cxTransItems.has(item)) return [];
  const own = [...(item.a || []), ...(item.also || [])], q = String(item.q || ""), all = new Set(own);
  for (const [re, to, named, only] of CX_SWAPS) {
    if (named && (q.match(/\([^)]*\)|\*[^*]+\*/g) || []).some(x => named.test(x)) || only && !only.test(q)) continue;
    [...all].forEach(a => { if (re.test(a)) to.forEach(x => { if (all.size < own.length + CX_SWAP_MAX) all.add(a.replace(re, x)); }); });
  }
  own.forEach(a => all.delete(a));
  return [...all];
}
function cxCheck(item, typed, sec) {
  const ll = cxLeadless(item, typed);
  if (ll) { const r = cxCheck(ll.item, typed, sec), right = ll.full(r.right); return Object.assign(r, { right, lead: (right.match(CX_LEAD) || [""])[0] }); }
  const fills = cxGapFills(item), answers = [...cxAnswers(item), ...fills, ...(item.k === "order" ? [] : cxOrders(item))];
  let t = String(typed || "").trim(), inner = null;
  if (t && !answers.some(a => cxLoose(a) === cxLoose(t))) { inner = cxGapInner(item, t); if (inner) t = inner.text; }
  // (the whole sentence typed: the answer shown is the whole sentence too, so a miss marks only the slip)
  if (inner) { const r = cxCheck(Object.assign({}, item, { q: "", noflip: cxFlipOff(item) }), t, sec); return Object.assign(r, { right: inner.whole(r.right) }); }
  if (!t) return { ok: false, empty: true, soft: [], right: answers[0] || "" };
  for (const a of answers) {
    if (cxStrict(a) === cxStrict(t)) {
      const soft = [];
      const strip = s => s.normalize("NFC").replace(/[.,!?;:„“"«»‚‘’()…–—]/g, " ").replace(/\s+/g, " ").trim();
      // A noun (or Sie) written small, mid-sentence: say so.
      const at = strip(a).split(" "), tt = strip(t).split(" ");
      if (at.length === tt.length && at.some((w, i) => i > 0 && w !== tt[i] && CX_UP_START.test(w))) soft.push("caps");
      return { ok: true, soft, right: a };
    }
  }
  // (French: «je parle pas» — the ne dropped as French speakers do: right at A1, with a note that writing keeps it)
  // (`ne: true` — the ne is what the item asks for: s2.oral's written French — it is a miss there)
  if (CX_FR) for (const a of answers) if (CXF.payPaie(a, t)) return { ok: true, soft: [], right: a };
  if (CX_FR && !item.ne) for (const a of answers) if (CXF.spokenNe(a, t)) return { ok: true, soft: ["spoken"], right: a };
  let extraUml = null;
  for (const a of answers) {
    if (cxSame(a) === cxSame(t)) {
      // An umlaut typed where the answer has none is no forgiven slip: it
      // makes another word (müssten for mussten, schön for schon) — umlauts
      // are never needed, so one typed is meant (as in the verb track).
      // (French: an accent typed on à / où / là … where the plain word goes — à for the verb a)
      const x = CX_FR ? CXF.extraAccent(a, t) : cxExtraUmlaut(a, t);
      if (x) { extraUml = extraUml || { a, ...x }; continue; }
      if (CX_FR) return { ok: true, soft: CXF.soft(a, t), right: a };
      const plain = s => cxStrict(s).replace(/ß/g, "ss").replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u");
      // (a missing é is no mistake worth a note — only ß and the umlauts)
      return { ok: true, soft: plain(a) !== plain(t) ? [] : [/ß/.test(a) && !/ß/.test(t) ? "ss" : "umlaut"], right: a };
    }
  }
  // (Wenn ich Zeit habe, dann komme ich mit: the dann is free)
  if (!CX_FR && /\bdann\b/i.test(t)) for (const a of answers) {
    const x = cxSideSplit(a);
    if (x && x.first && /^(wenn|falls)$/i.test(x.side[0]) && !/[?]/.test(x.end) && !/^dann$/i.test(x.main[0]) && cxSame(x.lead + x.side.join(" ") + ", dann " + x.main.join(" ") + x.end) === cxSame(t) && !cxExtraUmlaut(a, t)) return { ok: true, soft: [], right: a };
  }
  // (French: «t'as faim» for tu as — right too, with its note)
  if (CX_FR && !item.ne) for (const a of answers) if (CXF.spokenTu(a, t)) return { ok: true, soft: ["spokenTu"], right: a };
  // («je suis fatiguée» where the answers only say fatigué: right too, with its note)
  if (CX_FR) for (const a of answers) if (CXF.femSelf(item, a, t)) return { ok: true, soft: ["fem"], right: a };
  // (`also`: other lines as right as the answers, only accepted — never shown, recorded or taken as the closest one)
  // (German: and a translation with its everyday synonyms — leben for wohnen, daheim for zu Hause: see cxSwaps)
  const more = CX_FR ? item.also : _cxAlsoItem.has(item) ? 1 : [...(item.also || []), ...cxSwaps(item)];
  if (more && (more === 1 || more.length)) {
    let it = _cxAlsoItem.get(item);
    if (!it) _cxAlsoItem.set(item, it = Object.assign({}, item, { a: more, also: null, noflip: cxFlipOff(item) }));
    const r = cxCheck(it, t, sec);
    if (r.ok) return Object.assign(r, r.soft.length ? {} : { right: answers[0] });
  }
  // (the 💬 units: Bonjour, … s'il vous plaît around a right line — right too; around a wrong one, the line itself is judged)
  if (CX_FR) {
    const p = CXF.polite(item, t, answers, sec);
    if (p && p.msg) return { ok: false, soft: [], right: answers[0] || "", rule: (item.r || [])[0] || null, msg: p.msg };
    const q = CXF.polite(item, t, answers, sec, true), r = q && q.t && (!p || q.t !== p.t) ? cxCheck(item, q.t, sec) : null;
    if (r && r.ok) return r;
    if (p) return cxCheck(item, p.t, sec);
  }
  // (right German, but the exercise says which part comes first: said so, and one more try)
  if (!extraUml && item.k !== "order" && cxFlipOff(item)) for (const a of answers) {
    const f = (CX_FR ? CXF.flips(a) : cxSideFlips(a)).find(x => cxSame(x) === cxSame(t) && !(CX_FR ? CXF.extraAccent(x, t) : cxExtraUmlaut(x, t)));
    if (f) return { ok: false, near: true, order: true, soft: [], right: a, rule: (item.r || [])[0] || null, msg: (CX_FR ? CXF.sideFirst(a) : (cxSideSplit(a) || {}).first) ? cxT("The sentence is right, but here start with the other part: **{0}** …", a.split(/\s+/)[0]) : cxT("The sentence is right, but here this part goes last.") };
  }
  if (extraUml) return { ok: false, soft: [], right: extraUml.a, rule: (item.r || [])[0] || null, msg: cxT("No umlaut here: **{0}** (not {1}).", extraUml.right, extraUml.typed) };
  // The closest accepted answer, for the feedback and the diagnosis.
  const T = cxToks(t);
  let best = answers[0] || "", bestD = Infinity;
  // (a tie: the one in your word order — the diff then marks only the slip)
  let bestL = -1;
  const lcs = (X, Y) => { const L = Array.from({ length: X.length + 1 }, () => new Array(Y.length + 1).fill(0)); for (let i = 1; i <= X.length; i++) for (let j = 1; j <= Y.length; j++) L[i][j] = X[i - 1] === Y[j - 1] ? L[i - 1][j - 1] + 1 : Math.max(L[i - 1][j], L[i][j - 1]); return L[X.length][Y.length]; };
  // (the gap's own words count too: a gap answered alone, with a slip, is
  // compared with what fills the gap — not with the whole sentence, whose
  // other words were never asked for)
  answers.forEach(a => { const A = cxToks(a); const d = cxMinus(A, T).length + cxMinus(T, A).length; const l = d === bestD || d < bestD ? lcs(A, T) + (CX_FR ? CXF.nearness(cxMinus(A, T), cxMinus(T, A)) : 0) : 0; if (d < bestD || (d === bestD && l > bestL)) { bestD = d; best = a; bestL = l; } });
  if (CX_FR && /\d/.test(t) && !/\d/.test(best)) best = CXF.digitsBest(t, answers) || best;
  const A = cxToks(best);
  const res = { ok: false, soft: [], right: best };
  // One letter off in an ordinary word (not one that carries the grammar):
  // almost — one more try.
  const miss = cxMinus(A, T), extra = cxMinus(T, A);
  if (miss.length === 1 && extra.length === 1 && miss[0].length >= 4 && !(CX_FR ? CXF.grammarTok : CX_GRAMMAR_TOK).test(miss[0]) && cxLev(miss[0], extra[0]) === 1 && !cxEndingSlip(miss[0], extra[0])) res.near = true;
  // (French: 10 euros, 18h — a number is written in words here, whatever the lesson)
  const dig = CX_FR ? CXF.digits(t, best) : "";
  // (French: «est-ce que tu as quel âge ?» — the question word last goes only in the plain question)
  const wo = CX_FR && !dig && CXF.wrongOrder(t);
  let d = wo ? { rule: (item.r || [])[0] || null, msg: cxT("With **est-ce que** or the verb first, the question word opens the question: **Quel âge** as-tu ? It goes last only in the plain one: Tu as **quel âge** ?"), hard: true } : dig ? { rule: (item.r || [])[0] || null, msg: dig, hard: true } : cxDiagnose(item, T, A, sec, CX_FR ? CXF.words(String(best)) : String(best).normalize("NFC").replace(/[.,!?;:„“"«»‚‘’()…–—]/g, " ").split(/\s+/).filter(Boolean), best, CX_FR ? CXF.words(t) : t.normalize("NFC").replace(/[.,!?;:„“"«»‚‘’()…–—]/g, " ").split(/\s+/).filter(Boolean));
  // (French: je ai, de le, ne il… — the elision is the mistake, whatever the lesson)
  if (!d && CX_FR) { const el = CXF.elision(T, A); if (el) d = { rule: (item.r || [])[0] || null, msg: cxT("{0} is elided before a vowel: **{1}**.", el.w, el.el + "…"), hard: true }; }
  // (French: à le dos, de le sport, du âge, la musée — the article, whatever the lesson)
  if (!d && CX_FR) { const m = [best, ...answers].reduce((m, a, i) => { if (m) return m; const B = cxToks(a), x = !i || cxMinus(B, T).length + cxMinus(T, B).length <= 3 ? CXF.contract(T, B) || CXF.genderMiss(T, B, a) : ""; if (x) res.right = a; return x; }, ""); if (m) d = { rule: (item.r || [])[0] || null, msg: m, hard: true }; }
  // Only the verb form is off (du wohnt for du wohnst): say so — the item's
  // rule is about something else (a pronoun, the word order) and was right.
  // (a lesson's own diagnosis comes first: it names the rule behind the slip)
  const v = d ? "" : cxVerbSlip(item, T, A, t);
  if (d) { res.rule = d.rule; res.msg = d.msg; if (d.hard) delete res.near; }
  else if (v) { res.msg = v; res.verb = true; delete res.near; }
  if (!res.rule) res.rule = (item.r || [])[0] || null;
  return res;
}
// A miss whose only wrong words are the verb form an item checks (vf, or a
// generated item's inf): the message naming the right form, else "".
// The words you wrote instead must be forms of the same verb (another
// person or tense) — a different word is a different mistake.
function cxVerbSlip(item, T, A, raw) {
  if (typeof vxVerb !== "function" || typeof vxForm !== "function") return "";
  const vf = item.inf ? [[item.inf, item.t || "pr", item.p || "er"]] : item.vf || [];
  const miss = cxMinus(A, T), extra = cxMinus(T, A);
  if (!miss.length || !extra.length) return "";
  // (quoted as written, umlauts and accents kept: «du fährt» is not told "not fahrt")
  const own = CX_FR ? CXF.words(raw) : cxStrict(raw).split(" "), wrote = w => (own.find(o => cxLoose(o) === w) || w).toLowerCase();
  const persons = typeof VX_PERSONS !== "undefined" && VX_PERSONS.length ? VX_PERSONS : ["ich", "du", "er", "wir", "ihr", "sie"];
  for (const [inf, t, p] of vf) {
    const x = vxVerb(inf); let f = null;
    try { f = x && vxForm(x, t, p); } catch (e) {}
    if (!f) continue;
    const want = new Set((f.acc || [f.ans]).flatMap(a => cxToks(a)));
    if (!miss.every(w => want.has(w))) continue;
    // every form of the verb in this tense, and the stem it shares
    const forms = new Set();
    persons.forEach(pp => { try { const g = vxForm(x, t, pp); if (g) (g.acc || [g.ans]).forEach(a => cxToks(a).forEach(w => forms.add(w))); } catch (e) {} });
    const stem = CX_FR ? CXF.stem(x.inf) : cxLoose(x.inf).replace(/^sich /, "").replace(/(e?n)$/, "");
    const isForm = w => forms.has(w) || (stem.length >= 3 && w.startsWith(stem.slice(0, Math.max(3, stem.length - 1))));
    if (!extra.every(isForm)) continue;
    // (*je voudrais* for *je veux*: a right form of that person, only more polite)
    if (CX_FR && t === "pr") { const g = vxForm(x, "co", p); if (g && extra.every(w => (g.acc || [g.ans]).some(a => cxToks(a).includes(w)))) return ""; }
    const right = (f.acc || [f.ans])[0], typed = extra.map(wrote).join(" ");
    // (ich, du, wir, ihr name the subject; er and sie can stand for many)
    return (CX_FR ? CXF.namePersons : ["ich", "du", "wir", "ihr"]).includes(p) ? cxT("With **{0}**, the verb is **{1}**, not {2}.", p, right, typed)
      : cxT("The verb form here is **{0}**, not {1}.", right, typed);
  }
  return "";
}
// ── UMLAUTS: NEVER TYPED (agreed) ─────────────
// The learner never has to type an umlaut (or ß): a missing one is never
// a mistake, anywhere in the app — cxCheck accepts it (soft: the spelling
// is shown). Only when the plain spelling is itself another real form of
// a verb (fahrt: er fährt, or ihr fahrt?) is it asked, untimed, which one
// was meant: the verb track's small 1 / 2 choice (vxUmlautChoice,
// vxUmlautAsk in grammar-ui.js), here for the verb forms an item checks
// (inf, or vf). Asked even when the plain form is the right one: typing it
// didn't say which. Picking right is right; picking the other is a miss.
// Tiles never ask (they carry the umlaut). → the choice + the word typed, or null.
function cxUmlautChoice(item, typed) {
  const ll = cxLeadless(item, typed);
  if (ll) item = ll.item;
  // French: à / où / là / dû / sûr typed without the accent (course-fr.js)
  if (CX_FR) return CXF.choice(item, typed, cxAnswers(item));
  if (typeof vxUmlautChoice !== "function" || typeof vxVerb !== "function" || typeof vxForm !== "function") return null;
  const vf = item.inf ? [[item.inf, item.t || "pr", item.p || "er"]] : item.vf || [];
  const W = String(typed || "").replace(/[.,!?;:„“"«»()…–—]/g, " ").split(/\s+/).filter(Boolean);
  const key = w => cxLoose(w);
  for (const [inf, t, p] of vf) {
    const x = vxVerb(inf), f = x && vxForm(x, t, p);
    if (!f) continue;
    // (the form's first word: ruf … an, fahren Sie — the word that can carry an umlaut)
    const acc = [...new Set((f.acc || [f.ans]).map(a => String(a).split(" ")[0]))];
    for (const w of W) {
      if (/[äöüÄÖÜ]/.test(w) || !acc.some(a => key(a) === key(w))) continue;
      const ch = vxUmlautChoice(w, acc, x);
      if (ch && !ch.wrong) return { ...ch, word: w };
    }
  }
  return null;
}
// The detectors a section names (its `diag`), in order; the first that
// fits explains the miss:
//   swap    { from, to }  you wrote a `from` word where a `to` word goes
//   ending  { stem }      the right word, the wrong ending
//   seq     { seq: [a, b] } you wrote a, then b (nicht ein…)
//   pos     { tok }       the same words, `tok` in another place
//   missing { tok } / extra { tok }   (whole: true — really absent, not misspelt;
//                        comma: true with count — the one right after a comma;
//                        missing + count: true — left out, though
//                        another word of its kind is in the sentence)
//   grow    { add }      the right word is yours plus an ending (Auto → Autos: add "e?s")
//   order                the same words, another order (a lesson's own message for it)
// When a message is only true of some sentences, the detector says of which
// (German — cxDiagWhere; French has its own, course-fr.js):
//   ifA / noA { rx }     a word the right answer must / must not have
//   is { rx }            the right word itself (is: "\\w+en" — an -en ending)
//   prev / noPrev, next / noNext { rx }   the word before / after it
//   clause               it opens a part (first, or right after a comma)
//   last                 it closes a part (last, or right before a comma)
//   prevV                right after a verb · prevN after a noun · noun: a noun (false: not one)
//   of { rx }            order: the words the message is about, besides the verbs
//                        (only: true — instead of them)
// A pos or order message is given only when those words are what moved: another
// word out of place gets the plain "«…» goes …".
// hard: true on a detector — what it finds is the grammar, never "almost,
// check the spelling" (teuerer for teurer is one letter off, but it's the rule)
// Messages fill {right} (the word that goes there), {typed} and {where}
// (where tok goes: "before «in die Stadt»" / "at the end").
const cxRx = x => x instanceof RegExp ? x : new RegExp("^(?:" + String(x) + ")$"); // (the group: «e|s|es» means those three endings, nothing else)
// orig: the answer's own words, as written (A is lowercased for matching).
function cxWhere(A, tok, orig = null) {
  const i = A.findIndex(t => cxRx(tok).test(t));
  if (i < 0) return "";
  if (i === A.length - 1) return cxT("at the very end");
  const W = orig && orig.length === A.length ? orig : A;
  return cxT("right before «{0}»", `${W.slice(i + 1, i + 3).join(" ").replace(/['’] /g, "'")}${A.length > i + 3 ? " …" : ""}`);
}
// A noun's article, from the word decks (das Café) — null if unknown.
const CX_GENDER_NAME = { der: "masculine", die: "feminine", das: "neuter" };
let _cxGender = null;
function cxNounGender(noun) {
  if (!_cxGender) {
    _cxGender = new Map();
    try {
      for (const g of ALL_GROUPS) for (const d of g.decks) for (const w of d.words || []) {
        const np = typeof nounParts === "function" ? nounParts(w) : null;
        const key = np && np.noun && normalize(np.noun);
        if (!key || !(CX_FR ? CXF.genderName : CX_GENDER_NAME)[np.answer]) continue;
        // (two genders for one spelling — der/das See… — : say nothing)
        if (_cxGender.has(key) && _cxGender.get(key) !== np.answer) _cxGender.set(key, null);
        else _cxGender.set(key, np.answer);
      }
    } catch (e) {}
  }
  return _cxGender.get(normalize(String(noun || "").replace(/[.,!?;:]+$/, ""))) || null;
}
// The German verb forms, loose (gehst, ging, gegangen, gehen), from the verb track.
let _cxVerbWords = null;
function cxVerbWords() {
  if (_cxVerbWords) return _cxVerbWords;
  const S = _cxVerbWords = new Set("sein bin bist ist sind seid war warst waren wart ware warst waren haben habe hast hat habt hatte hattest hatten hattet werden werde wirst wird werdet wurde wurdest wurden wurdet worden gewesen gehabt mochte mochtest mochten mochtet solle konne musse durfe wolle".split(" "));
  try {
    for (const x of vxVerbs()) {
      S.add(cxLoose(x.inf).split(" ").pop());
      for (const t of ["pr", "pt", "k2s"]) for (const p of ["ich", "du", "er", "wir", "ihr"]) { let f = null; try { f = vxForm(x, t, p); } catch (e) {} if (f) (f.acc || [f.ans]).forEach(a => S.add(cxLoose(a).split(" ")[0])); }
      if (x.F && x.F.pp) String(x.F.pp).split(/[\s/,]+/).forEach(w => w && S.add(cxLoose(w)));
    }
  } catch (e) {}
  // (these are nearly always the possessive, the pronoun or the noun)
  ["meine", "mein", "deine", "sich"].forEach(w => S.delete(w));
  return S;
}
// Is the message true of this sentence? (the conditions listed above)
// k: where the right word stands in the answer; raw: the answer's words with their commas.
const CX_NOUN_UP = /^[„"«»(]*[A-ZÄÖÜ]/;
function cxDiagWhere(d, A, k, raw) {
  const W = raw && raw.length === A.length ? raw : null;
  // (a gap alone, «den alten Schrank»: nothing around it to look at)
  const short = A.length <= 2 || W && A.length <= 4 && !CX_NOUN_UP.test(W[0]);
  const hit = (rx, x) => x !== undefined && cxRx(rx).test(x);
  if (d.is && !hit(d.is, A[k])) return false;
  if (d.prev && !(k === 0 ? short : hit(d.prev, A[k - 1]))) return false;
  if (d.noPrev && hit(d.noPrev, A[k - 1])) return false;
  if (d.next && !(k === A.length - 1 ? A.length === 1 : hit(d.next, A[k + 1]))) return false;
  if (d.noNext && hit(d.noNext, A[k + 1])) return false;
  if (d.clause && !(k === 0 ? short || d.clause === "first" : W && /[,;:]$/.test(W[k - 1]))) return false;
  if (d.last && !(k === A.length - 1 || W && /[,.;:!?]$/.test(W[k]))) return false;
  if (d.noun !== undefined && !(W && CX_NOUN_UP.test(W[k]) === d.noun)) return false;
  if (d.prevN && !(k === 0 ? short : W && k > 1 && CX_NOUN_UP.test(W[k - 1]))) return false;
  if (d.prevV && !(k > 0 && cxVerbWords().has(A[k - 1]))) return false;
  return true;
}
// Are these words (a test) all that is out of place? Without them, the two run the same.
function cxOnlyMoved(T, A, test) { const a = T.filter(x => !test(x)), b = A.filter(x => !test(x)); return a.length === b.length && a.every((x, i) => x === b[i]); }
// The same words, one of them moved: which, and where it goes — «ist» goes
// right before «die Ärztin …». (Two words swapped is one move too.) → text or "".
function cxMovedWord(T, A, orig = null, first = null) {
  if (!cxBagEq(T, A) || T.length < 2) return "";
  const W = orig && orig.length === A.length ? orig : A;
  const same = (x, y) => x.length === y.length && x.every((t, i) => t === y[i]);
  // (of two neighbours swapped, name the one the lesson is about — the verb)
  const I = T.map((_, i) => i);
  if (first) I.sort((a, b) => first(T[b]) - first(T[a]) || a - b);
  for (const i of I) {
    const t2 = T.filter((_, k) => k !== i);
    for (let j = 0; j < A.length; j++) {
      if (A[j] !== T[i] || !same(t2, A.filter((_, k) => k !== j))) continue;
      const word = W[j];
      const where = j === A.length - 1 ? cxT("at the very end") : j === 0 ? cxT("first") : cxT("right before «{0}»", `${W.slice(j + 1, j + 3).join(" ").replace(/['’] /g, "'")}${A.length > j + 3 ? " …" : ""}`);
      return cxT("«{0}» goes {1}", word, where);
    }
  }
  return "";
}
// Is the next word the noun this ending goes with? (not the verb's subject —
// «brachten Wein» — nor a word of the next part — «Neues? — Nichts»)
function cxNounAfter(A, k, raw) {
  if (raw && raw.length === A.length && /[,.;:!?]$/.test(raw[k])) return false;
  return !/^(sie|ihnen)$/.test(A[k + 1]) && !(cxVerbWords().has(A[k]) && !/^(sein|ihr)$/.test(A[k]));
}
function cxDiagnose(item, T, A, sec, orig = null, best = "", wrote = null) {
  const list = [...(item.diag || []), ...((sec && sec.diag) || [])];
  // the right word as the answer spells it (möchte, not mochte), small
  const W0 = orig && orig.length === A.length ? orig : null;
  // (a noun keeps its capital — Hauses, not hauses; a sentence's first word is written small)
  const spell = t => { const k = A.indexOf(t); return W0 && k >= 0 ? (k === 0 && A.length > 1 ? W0[k].toLowerCase() : W0[k]) : t; };
  const fill = (m, o) => String(m || "").replace(/\{(\w+)\}/g, (s, k) => o[k] !== undefined ? o[k] : s);
  // (French: *là* is no article — it is read with its accent here)
  if (CX_FR) { T = CXF.keepLa(T, wrote); A = CXF.keepLa(A, W0); }
  const raw = CX_FR ? null : String(best || "").trim().split(/\s+/).filter(w => /[\p{L}\d]/u.test(w));
  const at = (d, k) => CX_FR || cxDiagWhere(d, A, k, raw);
  // Weil es regnet, ich gehe … — with the side sentence in front the main verb comes next (whatever the lesson)
  if (!CX_FR) {
    const x = cxSideSplit(best);
    if (x && x.first && !/[?]/.test(x.end)) {
      const c = cxToks(x.lead + x.side.join(" ")).length, n = Math.max(1, cxSubjLen(x.main, 1)), M = A.slice(c);
      if (T.slice(0, c).join(" ") === A.slice(0, c).join(" ") && cxSubjLen(x.main, 1) && T.slice(c, c + n).join(" ") === M.slice(1, n + 1).join(" ") && T[c + n] === M[0])
        return { rule: ((item.diag || []).find(d => d.t === "order") || {}).rule || ["sub.first", "cj.first", "cond.order", "zu.front"].find(id => sec && (sec.rules || []).includes(id)) || (item.r || [])[0], msg: cxT("With the side sentence in front, the main verb comes right after the comma: …, **{0}** …", x.main.slice(0, n + 1).join(" ")), hard: true };
    }
  }
  // (German: which of two «die» was missed — the one you wrote something else for)
  const where = w => { const k = CX_FR || T.length !== A.length ? -1 : A.findIndex((x, i) => x === w && T[i] !== w); return k < 0 ? A.indexOf(w) : k; };
  const isVerb = CX_FR ? null : x => cxVerbWords().has(x);
  for (const d of CX_FR ? list.concat(CXF.diag) : list) {
    let o = null;
    if (CX_FR && !CXF.diagFits(d, T, A)) continue;
    if (!CX_FR && (d.ifA && !A.some(x => cxRx(d.ifA).test(x)) || d.noA && A.some(x => cxRx(d.noA).test(x)))) continue;
    if (d.t === "swap") {
      const f = cxRx(d.from), to = cxRx(d.to);
      let tf = cxMinus(T, A).find(x => f.test(x)), ra = cxMinus(A, T).find(x => to.test(x));
      if (CX_FR && tf && ra && !(item.diag || []).includes(d)) [tf, ra] = CXF.swapPair(d, cxMinus(T, A).filter(x => f.test(x)), cxMinus(A, T).filter(x => to.test(x)), T, A);
      // (French: one word taken for another, in the sentence asked — when seven or more
      // words differ it is another sentence, and the swap's message wouldn't be true of it)
      const other = CX_FR && !(item.diag || []).includes(d) && cxMinus(T, A).length + cxMinus(A, T).length > 6;
      if (tf && ra && !other && at(d, where(ra))) o = { typed: tf, right: spell(ra) };
    } else if (d.t === "ending") {
      const re = new RegExp("^" + d.stem + "\\w*$");
      const tf = cxMinus(T, A).find(x => re.test(x)), ra = cxMinus(A, T).find(x => re.test(x));
      if (tf && ra && at(d, where(ra))) {
        o = { typed: tf, right: spell(ra) };
        // The noun it goes with, and its gender when the decks know it:
        // "ein Café … It's das Café (neuter)" says why at once.
        const k = where(ra), W = orig && orig.length === A.length ? orig : null;
        const noun = W && W[k + 1] && CX_UP_START.test(W[k + 1]) && (CX_FR || cxNounAfter(A, k, raw)) ? W[k + 1] : "";
        if (noun) { o.right = `${spell(ra)} ${noun}`; const g = cxNounGender(noun); if (g) o.gender = cxT("It's **{0} {1}** ({2}).", g, noun, (CX_FR ? CXF.genderName : CX_GENDER_NAME)[g]); }
      }
    } else if (d.t === "seq") {
      if (d.more && cxBagEq(T, A)) continue;
      const [a, b] = d.seq.map(cxRx);
      // (French: an *à* typed with its accent is never the verb *a*)
      const prepA = i => CX_FR && T[i] === "a" && wrote && wrote.length === T.length && /^à$/i.test(wrote[i]) && a.test("ont");
      for (let i = d.end ? Math.max(0, T.length - 2) : 0; i + 1 < T.length; i++) if (!prepA(i) && a.test(T[i]) && b.test(T[i + 1]) && !A.some((x, k) => a.test(x) && k + 1 < A.length && b.test(A[k + 1]))) { o = { typed: wrote && wrote.length === T.length ? `${wrote[i]} ${wrote[i + 1]}`.toLowerCase() : T[i] + " " + T[i + 1] }; break; }
    } else if (d.t === "pos") {
      const re = cxRx(d.tok);
      if (cxBagEq(T, A) && T.some(x => re.test(x)) && T.findIndex(x => re.test(x)) !== A.findIndex(x => re.test(x)) && (CX_FR ? !CXF.inPlace(T, A, re) : cxOnlyMoved(T, A, x => re.test(x)) && at(d, A.findIndex(x => re.test(x))))) o = { where: cxWhere(A, d.tok, orig) };
    } else if (d.t === "missing") {
      // (French: «Falta **à**» is about the preposition, never about the verb *a* of *elle a pris*)
      if (CX_FR && W0 && /\*\*à\*\*/.test(d.msg) && cxRx(d.tok).test("a") && !W0.some(x => /^(à|aux?)$/i.test(x))) continue;
      // (only when that word is what's missing — another sentence altogether
      // is not "a missing nicht": it stays the item's own rule)
      const re = cxRx(d.tok);
      // (count: the word was simply left out — nothing else differs — even when
      // another word of its kind is there: «der Schirm, ich gekauft habe» lacks
      // its den although der is in the sentence)
      if (d.count) {
        const lost = cxMinus(A, T);
        if (lost.length === 1 && re.test(lost[0]) && !cxMinus(T, A).length) {
          // comma: only the one right after a comma — the relative pronoun, not the
          // noun's article («Das ist Ärztin, die …» lacks an article, not its pronoun)
          let k = -1; for (let i = 0; i < A.length; i++) if (A[i] === lost[0] && cxBagEq(A.filter((_, j) => j !== i), T) && A.filter((_, j) => j !== i).every((x, j) => x === T[j])) { k = i; break; }
          const raw = String(best || "").trim().split(/\s+/);
          if (at(d, A.indexOf(lost[0])) && (!d.comma || (k > 0 && raw.length === A.length && /,$/.test(raw[k - 1])))) o = { right: spell(lost[0]) };
        }
      }
      // (whole: not when the word is there, misspelt — «mic» for mich is a slip, not a missing word)
      else if (A.some(x => re.test(x)) && !T.some(x => re.test(x)) && at(d, A.findIndex(x => re.test(x))) && !(CX_FR && !d.lone && CXF.replaced(T, A, re)) && cxMinus(A, T).filter(x => !re.test(x)).length <= 1
        && !(d.whole && cxMinus(A, T).filter(x => re.test(x)).some(x => cxMinus(T, A).some(y => cxLev(x, y) <= (x.length <= 4 ? 1 : 2) && y.length >= 2 && y[0] === x[0])))) o = { right: spell(A.find(x => re.test(x))) };
    } else if (d.t === "extra") {
      const re = cxRx(d.tok);
      // (count: exactly that word too many — «Wessen die Jacke ist das?» — even when
      // the answer has another word of its kind)
      if (d.count) { const more = cxMinus(T, A); if (more.length === 1 && re.test(more[0]) && !cxMinus(A, T).length) o = { typed: more[0] }; }
      else if (T.some(x => re.test(x)) && !A.some(x => re.test(x)) && cxMinus(T, A).filter(x => !re.test(x)).length <= 1) o = { typed: T.find(x => re.test(x)) };
    } else if (d.t === "grow") {
      // grow { add }: the right word is the one you wrote plus an ending
      // (des Auto → des Autos · des Mann → des Mannes) — add: a regex of endings;
      // tok (optional): the right words it may speak about (a participle, not «heures»).
      const more = cxMinus(T, A), lost = cxMinus(A, T);
      for (const x of more) { const ra = lost.find(y => y.startsWith(x) && y.length > x.length && cxRx(d.add).test(y.slice(x.length)) && (!d.tok || cxRx(d.tok).test(y)) && at(d, A.indexOf(y))); if (ra) { o = { typed: x, right: spell(ra) }; break; } }
    }
    // order: the right words in another order — the lesson says which order
    // it teaches (the verb last in a side sentence) instead of the bare
    // "another order". Put it last: a pos detector that fits says more.
    else if (d.t === "order") { if (cxBagEq(T, A)) {
      // (German: one word moved, and not one the lesson speaks of — say only where it goes)
      const of = CX_FR ? null : x => !!(d.of && cxRx(d.of).test(x) || !d.only && isVerb(x));
      const mv = cxMovedWord(T, A, orig, of);
      if (mv && of && !cxOnlyMoved(T, A, of)) continue;
      o = {}; if (mv) o.tail = cxT(" Here: {0}.", mv); } }
    if (o) {
      // (French: what you wrote, said with its accents — *achèterai*, not *acheterai*)
      if (wrote && wrote.length === T.length && T.includes(o.typed)) o.typed = wrote[T.indexOf(o.typed)].toLowerCase();
      // (a rule that exists: the course's own, or a verb sheet's point — gs:fu1.r1)
      const rule = d.rule && (!item.r || item.r.includes(d.rule) || cxRule(d.rule) || cxRuleView(d.rule)) ? d.rule : (item.r || [])[0];
      return { rule, msg: fill(d.msg, o) + (o.gender ? " " + o.gender : "") + (o.tail || ""), hard: !!d.hard };
    }
  }
  if (cxBagEq(T, A)) {
    const mv = cxMovedWord(T, A, orig, isVerb);
    return { rule: (item.r || [])[0], msg: mv ? cxT("All the right words — only one is out of place: {0}.", mv) : cxT("All the right words, in another order — compare your line with the answer.") };
  }
  return null;
}

// ── DRILL ITEMS ───────────────────────────────
// A drill set: { id, ex, t: kind, title, how, items: [...], d?: [distractor
// tiles], gen? }. An item: { q, a: [answers], r: [rules], k?, hl?, en?,
// o?, model?, check?, w? (compose: the cue words), tiles?, cap?, fixed? }
// (order: a = the lines in their order).
function cxItemKind(set, item) { return item.k || set.t; }
// A generated set's items, from the verb engine (grammar-de.js): pure
// conjugation is never hand-written (PLAN.md §7). gen: { kind: "conj",
// verbs, tense?: "pr" | "pt" | "im" | "pf" | "pq" | "k2", persons? } — a command (im) asks
// du · ihr · Sie and its answer is the whole command (komm · kommt · kommen Sie);
// the Perfekt (pf) wants the auxiliary and the participle (hat gegessen), the
// Plusquamperfekt (pq) the same with hatte / war (war gegangen); the Konjunktiv II
// (k2) its own form where the verb has one that is said (wäre, hätte, könnte,
// wüsste), else würde + the infinitive, the one-word form accepted too (käme).
const CX_GEN_LABEL = { pr: { er: "er/sie/es", sie: "sie (they)" }, pt: { er: "er/sie/es", sie: "sie (they)" }, pf: { er: "er/sie/es", sie: "sie (they)" }, pq: { er: "er/sie/es", sie: "sie (they)" }, k2: { er: "er/sie/es", sie: "sie (they)" }, im: { du: "du:", ihr: "ihr:", Sie: "Sie:" } };
function cxGenForm(x, t, p) { if (CX_FR) return CXF.genForm(x, t, p); return t === "k2" ? vxForm(x, x.F.k2special ? "k2o" : "k2w", p) : vxForm(x, t, p); }
function cxGenItems(set, n = 10) {
  const g = set.gen;
  if (!g || g.kind !== "conj" || typeof vxVerb !== "function") return [];
  const t = g.tense || "pr", label = CX_GEN_LABEL[t] || {};
  const out = [], persons = g.persons || (CX_FR ? CXF.genPersons(t) : t === "im" ? ["du", "ihr", "Sie"] : ["ich", "du", "er", "wir", "ihr", "sie"]);
  const verbs = g.verbs.map(vxVerb).filter(Boolean);
  const q = (x, p) => CX_FR ? CXF.genQ(x, t, p) : t === "im" ? `${label[p] || p} ___! (${x.inf})` : `${label[p] || p} ___ (${x.inf})`;
  // (each verb goes through its persons in its own order: no question twice, and
  // the drill is always as long as it says — drawn blindly, haben and sein gave 7 of 8)
  const left = new Map();
  for (let i = 0, none = 0; out.length < n && none < verbs.length; i++) {
    const x = verbs[i % verbs.length];
    if (!left.has(x)) left.set(x, shuffle(persons.slice()));
    let f = null, p;
    while (!f && left.get(x).length) { p = left.get(x).pop(); f = out.some(o => o.q === q(x, p)) ? null : cxGenForm(x, t, p); }
    if (!f) { none++; continue; }
    none = 0;
    out.push({ k: "type", q: q(x, p), a: f.acc || [f.ans], r: set.r || [], gen: true, inf: x.inf, p, t });
  }
  return out;
}
function cxSetItems(set) { return set.gen ? cxGenItems(set, set.n || 10) : set.items || []; }
// The tiles of a build-it item: the answer's words (or the item's own
// tiles), the first one small unless it's a name or noun (cap), plus up to
// two wrong ones that would fit (the set's d). A set marked low writes
// every first word small (a question's verb, a command) — its items that
// start with a noun or a name say cap.
const CX_SMALL_START = /^(ich|du|er|sie|es|wir|ihr|man|das|der|die|den|dem|ein|eine|einen|kein\w*|mein\w*|dein\w*|sein\w*|unser\w*|heute|morgen|gestern|jetzt|hier|dort|da|im|am|in|um|nein|ja|nicht|warum|wann|wo|wie|was|wer|hast|hat|habt|haben|bist|ist|sind|seid|bin|kommst|kommt|wohnst|wohnt|gehst|geht|kannst|kann|willst|will|musst|muss|arbeitest|arbeitet|trinkst|trinkt|isst|fährst|fährt|spielst|spielt|siehst|sieht|brauchst|braucht|kaufst|kauft|wird|werden|wirst)$/i;
function cxTiles(set, item) {
  // (French writes a space before ? ! : ; — what is left of them is no word, so no tile)
  const src = (item.tiles || String(item.a[0]).replace(/[.!?]+$/, "").split(/\s+/).map(w => w.replace(/[,;:]$/, ""))).filter(Boolean);
  const tiles = src.map((w, i) => i === 0 && !item.cap && (set.low || cxSmallStart(w)) ? w.toLowerCase() : w);
  const have = new Set(tiles.map(w => w.toLowerCase()));
  const given = (item.d || set.d || []).filter(w => !have.has(String(w).toLowerCase()));
  const extra = shuffle(cxSameFew(item, [...given, ...cxDecoys(set, item, have).filter(w => !given.some(g => String(g).toLowerCase() === w.toLowerCase()))], given.length ? 3 : 2));
  return { tiles, extra };
}
// Decoys for a build-it item (13 Nov 2026): the cue's words that the answer
// changed — der Zug → den Zug brings «der» to choose against «den», sich
// freuen → freue mich brings «sich» and «freuen» — so the tiles never hold
// the forms ready-made. Never a word any accepted answer has.
function cxDecoys(set, item, have) {
  if (cxItemKind(set, item) !== "compose" || !(item.w || []).length || set.decoys === false) return [];
  const used = new Set(cxAnswers(item).concat(cxOrders(item)).flatMap(a => cxToks(a)));
  const out = [];
  item.w.forEach(c => String(c).replace(/\([^)]*\)/g, " ").split(/\s+/).forEach(w => {
    w = w.replace(/[,;:]$/, "");
    if (!w || !new RegExp(`^[${CX_LET}]+$`).test(w) || have.has(w.toLowerCase()) || used.has(cxLoose(w)) || out.some(x => x.toLowerCase() === w.toLowerCase())) return;
    out.push(w);
  }));
  return cxSameFew(item, out, 2);
}
// The same few of these words every time for an item: by its text, not at random
// (wrong words that change from one time to the next show which ones are right).
function cxSameFew(item, words, n) {
  const h = [...String(item.q || (item.w || []).join(" "))].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
  return words.map((w, i) => ({ w, k: (h + i * 2654435761) >>> 0 })).sort((a, b) => a.k - b.k).slice(0, n).map(x => x.w);
}
// A compose item built from tiles shows no cue: its words are the tiles. What
// of the cue no tile says stays, as one quiet line (30 Dec 2026):
//   • its brackets — the tense, who «sie» is, an order: "(Perfekt)", "sie (she)";
//   • a figure the tiles spell out: "Fr. 4.20" → vier Franken zwanzig;
//   • what the answer replaces, where the set says so (keep: a pattern):
//     "à Paul" → lui.
// → the pieces, as the cue writes them.
function cxCueKeep(item, set) {
  const w = (item.w || []).map(String), have = new Set(cxTiles(set, item).tiles.map(String));
  return w.map((c, i) => {
    if (/^\(.*\)$/.test(c)) return i && /^(sie|vous|celui)$/i.test(w[i - 1]) ? `${w[i - 1]} ${c}` : c;
    if (/\(.*\)/.test(c)) return c;
    if (/\d/.test(c) && !c.split(/\s+/).filter(x => /\d/.test(x)).every(x => have.has(x))) return c;
    return set.keep && set.keep.test(c) ? c : "";
  }).filter(Boolean);
}
// The start every answer shares, when the task gives it word for word (the
// prompt or the instruction: "Start with Ich weiß nicht, …", "(Weißt du, …)",
// a main clause to copy): written in for you — up to its last comma.
// Never a gap item, never words the task doesn't show. → the start, or "".
function cxLead(item, set) {
  const k = cxItemKind(set, item);
  if (!["transform", "compose", "answer", "translate"].includes(k) || /___/.test(item.q || "") || !(item.a || []).length || set.lead === false) return "";
  const W = item.a.map(a => String(a).trim().split(/\s+/));
  let p = 0; while (W.every(w => w[p] !== undefined && w[p] === W[0][p])) p++;
  let c = -1; for (let i = 0; i < p; i++) if (/,$/.test(W[0][i])) c = i;
  if (c < 1) return "";
  const lead = W[0].slice(0, c + 1).join(" ");
  return cxLoose((item.q || "") + " " + (set.how || "") + " " + (set.title || "")).includes(cxLoose(lead)) ? lead : "";
}

// ── PLACE THE WORD ────────────────────────────
// "Put nicht in", "say it again with sehr": the sentence is given and one
// word (or a short phrase) goes into it — nothing else changes. Such an item
// is answered by placing that word in the sentence (course-ui.js), not by
// writing the sentence again. Only when the word itself is given: the cue
// in brackets, or a plain negation word — never a form to work out (kein →
// keinen, meine Schwester → meiner Schwester: those stay tiles / typed).
// → { words, run, end, slots: the right places } or null. A set opts out
// with place: false.
const CX_PLACE_GIVEN = /^(nicht|nie|gar|gar nicht|überhaupt nicht|nicht mehr|noch nicht|auch|schon|noch)$/i;
function cxPlace(item, set) {
  if (!item || (set && set.place === false) || item.place === false || typeof item.q !== "string" || /___|→/.test(item.q) || !(item.a || []).length) return null;
  const cue = (/\(([^()]+)\)\s*$/.exec(item.q) || [])[1] || "";
  const bare = item.q.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
  const end = (bare.match(/[.!?]+$/) || [""])[0];
  const split = t => String(t).replace(/[.!?]+$/, "").trim().split(/\s+/).filter(Boolean);
  const key = w => cxLoose(w);
  const Q = split(bare);
  if (Q.length < 2) return null;
  let run = null; const slots = [];
  for (const a of item.a) {
    const A = split(a), k = A.length - Q.length;
    if (k < 1 || k > 3) return null;
    let at = -1;
    for (let i = 0; i <= Q.length && at < 0; i++) if (Q.slice(0, i).every((w, j) => key(w) === key(A[j])) && Q.slice(i).every((w, j) => key(w) === key(A[i + k + j]))) at = i;
    if (at < 0) return null;
    const r = A.slice(at, at + k).join(" ").replace(/[,;:]$/, "");
    if (run !== null && key(run) !== key(r)) return null;
    run = r; if (!slots.includes(at)) slots.push(at);
  }
  const given = CX_FR ? CXF.placeGiven : CX_PLACE_GIVEN;
  if (!(given.test(run) || (cue && key(cue) === key(run)))) return null;
  return { words: Q, run: run.charAt(0).toLowerCase() === run.charAt(0) ? run : (given.test(run) || CX_LOW_START.test(cue) ? run.toLowerCase() : run), end, slots };
}
// The sentence with the word placed before words[at] (at = words.length: at
// the end). In first place it takes the capital; the old first word gives it
// up unless it is a noun or a name.
function cxPlaceText(pl, at) {
  const w = pl.words.slice();
  let run = pl.run;
  if (at === 0) { run = run.charAt(0).toUpperCase() + run.slice(1); if (cxSmallStart(w[0])) w[0] = w[0].charAt(0).toLowerCase() + w[0].slice(1); }
  w.splice(at, 0, run);
  return w.join(" ") + pl.end;
}

// ── PICKING ITEMS ─────────────────────────────
// Rotation through a set: least asked first, never the same twice in a row.
// allow: only items whose section rules are all in it (a sheet passed).
function cxSetPick(set, n, avoid = new Set(), allow = null) {
  const items = cxSetItems(set);
  if (!items.length) return [];
  if (set.gen) return items.slice(0, n).map(item => ({ set: set.id, item }));
  const C = S.course, ds = C.ds[set.id] || (C.ds[set.id] = [0, 0, 0]);
  const fits = item => !allow || (item.r || []).every(r => allow.has(r) || !cxRule(r) || cxRule(r).sec !== set.sec);
  const out = [];
  let last = -1;
  for (let k = 0; k < items.length && out.length < n; k++) {
    const i = (ds[2] + k) % items.length;
    if (avoid.has(set.id + "#" + i) || !fits(items[i])) continue;
    out.push({ set: set.id, i, item: items[i] }); last = i;
  }
  if (last >= 0) ds[2] = (last + 1) % items.length;
  return out;
}
// The order a section's drill climbs: recognise, then supply, then
// build, then produce (PLAN.md §7: pick → type → tiles → free production).
const CX_LADDER = { pick: 0, respond: 0, type: 1, transform: 2, order: 2, answer: 3, compose: 3, translate: 4, open: 4, write: 5 };
function cxSecSets(secId) { const sec = cxSection(secId); return sec ? sec.sets.map(cxSet).filter(Boolean) : []; }
// The day's drill for a section: 10–14 items, a few from every set in
// ladder order, ending with its production drill(s).
function cxDrillPlan(secId, n = CX_DRILL_N[1], allow = null) {
  const sets = cxSecSets(secId).filter(s => !s.gen && !s.mix && (!allow || (s.items || []).some(it => (it.r || []).some(r => allow.has(r)))));
  if (!sets.length) return [];
  // (more sets than a drill has room for — the verb lesson's book
  // exercises: the ones asked least so far, in turn; production too)
  const asked = s => ((S.course && S.course.ds && S.course.ds[s.id]) || [0, 0])[1] || 0;
  const least = (list, k) => list.length <= k ? list : list.map((s, i) => ({ s, i })).sort((a, b) => asked(a.s) - asked(b.s) || a.i - b.i).slice(0, k).sort((a, b) => a.i - b.i).map(o => o.s);
  const prod = least(sets.filter(s => CX_PRODUCTION.has(s.t) && s.end), 2);
  const room = Math.max(1, n - prod.length);
  const main = least(sets.filter(s => !(CX_PRODUCTION.has(s.t) && s.end)), room).sort((a, b) => (CX_LADDER[a.t] || 0) - (CX_LADDER[b.t] || 0));
  const per = Math.max(1, Math.floor(room / Math.max(1, main.length)));
  const out = [];
  main.forEach(s => out.push(...cxSetPick(s, per, new Set(), allow)));
  // Spare room: more from the fullest sets.
  for (let pass = 0; pass < 3 && out.length < room; pass++)
    for (const s of main.slice().sort((a, b) => cxSetItems(b).length - cxSetItems(a).length)) {
      if (out.length >= room) break;
      out.push(...cxSetPick(s, 1, new Set(out.map(e => e.set + "#" + e.i)), allow));
    }
  const lv = e => CX_LADDER[cxItemKind(cxSet(e.set), e.item)] || 0;
  out.sort((a, b) => lv(a) - lv(b));
  prod.forEach(s => out.push(...cxSetPick(s, 1, new Set(), allow)));
  return out.slice(0, n);
}
// All of a section's items (or one set) for practice outside Today.
function cxPracticePlan(secId, setId, n = 12) {
  if (setId) { const s = cxSet(setId); return s ? cxSetPick(s, n) : []; }
  return cxDrillPlan(secId, n);
}
// The items that can review a rule, in the format its stage asks for.
function cxRulePool(rule) {
  const out = [];
  Object.values(CX.sets).forEach(s => { if (s.gen) return; (s.items || []).forEach((item, i) => { if ((item.r || []).includes(rule)) out.push({ set: s.id, i, item }); }); });
  return out;
}
// A question answered by typing or building — not a choice, not my own text.
function cxTypedEntry(e) { return !["pick", "respond", "open", "write"].includes(cxItemKind(cxSet(e.set), e.item)); }
// A rule with nothing but choices: a right choice is all it can be asked.
function cxChoiceOnly(rule) { const p = cxRulePool(rule); return p.length > 0 && !p.some(cxTypedEntry); }
function cxReviewFor(rule, avoid = new Set()) {
  const ws = cxRuleWS(rule), st = (ws && ws.st) || 1;
  const pool = cxRulePool(rule).filter(e => !avoid.has(e.set + "#" + e.i));
  if (!pool.length) return null;
  const lv = e => CX_LADDER[cxItemKind(cxSet(e.set), e.item)] || 0;
  // Stage 1–2: recognise or supply · 3–4: build or transform · 5+: produce.
  const want = st <= 2 ? [0, 1, 2] : st <= 4 ? [1, 2, 3] : [3, 4, 2];
  const fit = pool.filter(e => want.includes(lv(e)) && !["open", "write"].includes(cxItemKind(cxSet(e.set), e.item)));
  let list = fit.length ? fit : pool;
  // (a miss is only cleared by a typed answer: a rule whose easy questions are
  // all choices gets the easiest of its others — it was asked for ever, stuck)
  if (ws && (ws.lrn || ws.fl || ws.rp) && !list.some(cxTypedEntry)) {
    const typed = pool.filter(cxTypedEntry), low = Math.min(...typed.map(lv));
    if (typed.length) list = typed.filter(e => lv(e) === low);
  }
  // Never the question it asked last time, while the rule has another one that
  // can move it on (the list changes with the stage: the turn alone brought
  // one question three times running). ws.lq: the last one asked.
  const key = e => e.set + "#" + e.i, last = (ws && ws.lq) || "";
  if (last && list.every(e => key(e) === last)) {
    const must = ws.lrn || ws.fl || ws.rp || st >= STAGE_RECOG_CAP;
    const rest = pool.filter(e => key(e) !== last && !["open", "write"].includes(cxItemKind(cxSet(e.set), e.item)) && (!must || cxTypedEntry(e)));
    const near = Math.min(...rest.map(e => Math.abs(lv(e) - want[0])));
    if (rest.length) list = rest.filter(e => Math.abs(lv(e) - want[0]) === near);
  }
  const C = S.course;
  let k = C.rot[rule] || 0;
  if (list.length > 1 && key(list[k % list.length]) === last) k++;
  C.rot[rule] = k + 1;
  const e = list[k % list.length];
  if (ws) ws.lq = key(e);
  return Object.assign({ rule, review: true }, e);
}
// A test-out: two questions per rule (typed where it can), mixed.
function cxTestoutPlan(secId) {
  const sec = cxSection(secId), out = [], seen = new Set();
  if (!sec) return out;
  const n = (sec.testout && sec.testout.n) || CX_TESTOUT.n;
  const per = Math.ceil(n / Math.max(1, sec.rules.length));
  sec.rules.forEach(r => {
    const pool = shuffle(cxRulePool(r).filter(e => cxSet(e.set).sec === secId && !["open", "write"].includes(cxItemKind(cxSet(e.set), e.item))).slice());
    pool.sort((a, b) => (CX_LADDER[cxItemKind(cxSet(b.set), b.item)] >= 1) - (CX_LADDER[cxItemKind(cxSet(a.set), a.item)] >= 1));
    let k = 0;
    for (const e of pool) { if (k >= per) break; const key = e.set + "#" + e.i; if (seen.has(key)) continue; seen.add(key); out.push({ ...e, testout: true }); k++; }
  });
  return shuffle(out).slice(0, n);
}

// ── THE ORDER ─────────────────────────────────
// A checkpoint opens once every other section of its stage is done.
function cxCheckpointReady(sec) {
  const late = cxLate();
  return CX.sections.filter(s => s.stage === sec.stage && s !== sec && !(s.kind === "recap")).every(s => cxSecDone(s.id) || cxGivesWay(s, late));
}
// The stage's lesson sections done, and the rules they taught.
function cxStageRules(stage) {
  return CX.sections.filter(s => s.stage === stage && s.built && s.sheets.length && cxSecDone(s.id)).flatMap(s => s.rules);
}
// A checkpoint: the stage's rules, round and round, typed where it can.
function cxCheckpointPlan(secId) {
  const sec = cxSection(secId), cp = sec && sec.checkpoint;
  if (!cp) return [];
  const rules = shuffle(cxStageRules(sec.stage).slice()), out = [], avoid = new Set();
  for (let pass = 0; pass < 6 && out.length < cp.n; pass++)
    for (const r of rules) {
      if (out.length >= cp.n) break;
      const pool = cxRulePool(r).filter(e => !avoid.has(e.set + "#" + e.i) && !["write", "open"].includes(cxItemKind(cxSet(e.set), e.item)));
      const typed = pool.filter(e => (CX_LADDER[cxItemKind(cxSet(e.set), e.item)] || 0) >= 1);
      const e = (typed.length ? typed : pool)[Math.floor(Math.random() * (typed.length || pool.length))];
      if (e) { avoid.add(e.set + "#" + e.i); out.push({ ...e, rule: r, checkpoint: true }); }
    }
  return out;
}
// A contrast day — mixed items from the sections done — about every 5th
// day once two sections are done, on a day between new sheets (at one
// sheet a day it takes that day's sheet slot).
function cxContrastDue(today = studyToday()) {
  const C = S.course;
  if (!C.since) return false;
  const done = CX.sections.filter(s => s.built && cxSecDone(s.id)).length;
  return done >= 2 && (!C.cd || daysBetween(C.cd, today) >= 5);
}
// ── THE PLANNER: THE LESSON CLOCK (PLAN.md §9) ─
// Lesson, consolidate, lesson, consolidate. One lesson at a time, in
// course order; its sheets on consecutive study days (one a day, each
// course sheet with its drill); then a break of G study days with no new
// sheet — the drill, reviews, mixed practice and writing of what I just
// learned — the same G after every lesson, 1 sheet or 10:
//   G = (study days left − sheets left) ÷ lessons left
// counted to the target (the finish date − CX_LAG), the study days scaled
// by my rhythm (cxAttend). Recomputed every day; a lesson under way is
// never stretched. The fraction is carried from lesson to lesson, so the
// breaks alternate around G (2.3 → 2, 2, 3, 2, 2, 3…).
// The verb lessons are lessons like any other: the clock says when their
// sheets come, the verb track brings them (cxVerbClock). A lesson not
// built yet counts its estimated sheets (`n` in plan.js), so the pace is
// the complete course's. The post-B1 bonus ("Could") isn't paced to the
// target: it comes after the rest, spread to the finish date itself.
const CX_GAP_MAX = 7;         // a break is never longer than a week
const CX_SECOND_MAX = 2;      // behind: at most this many new sheets a day

function cxIsVerb(s) { return !!(s && s.verb && s.verb.length); }
function cxIsRecap(s) { return !!(s && (s.kind === "recap" || s.checkpoint)); }
// A lesson's sheets: the verb track's, a built lesson's own (a checkpoint
// counts 1), or — not built yet — the estimate.
function cxLessonSize(s) {
  if (cxIsVerb(s)) return s.verb.length;
  if (cxIsRecap(s)) return 1;
  return s.built && s.sheets.length ? s.sheets.length : Math.max(1, s.n || 1);
}
// Its sheets still to learn (0 once they're passed, though its drill may
// still be open that day).
function cxLessonLeft(s) {
  if (cxSecDone(s.id)) return 0;
  if (cxIsVerb(s)) return s.verb.filter(id => !(typeof vxSheetPassed === "function" && vxSheetPassed(id))).length;
  if (cxIsRecap(s)) return 1;
  if (!s.built || !s.sheets.length) return Math.max(1, s.n || 1);
  const st = cxSecState(s.id);
  return st && st.st >= 2 ? 0 : s.sheets.filter(id => !cxSheetPassed(id)).length;
}
// Built: a pack loaded (a verb lesson: its sheets in the verb track, which is on).
function cxLessonBuilt(s) {
  if (cxIsVerb(s)) return typeof vxOn === "function" && vxOn() && typeof vxSheet === "function" && s.verb.every(id => !!vxSheet(id));
  return cxLearnable(s);
}
// The post-B1 bonus waits for every other lesson.
function cxBonusOpen() { return CX.sections.every(s => s.prio === "C" || cxSecDone(s.id)); }
// ── BEHIND: WHAT GIVES WAY (PLAN.md §5) ──
// Behind — red: more sheets left than study days — a Should lesson not
// begun gives its place to the Must ones: it comes as soon as no Must
// lesson is ready, so nothing is ever skipped; if the date comes first,
// it is what's left. A stage's checkpoint stops waiting for it. Never a
// verb lesson (it paces the verb track), never a checkpoint, never a
// lesson under way. Caught up again: the usual order.
function cxLate(today = studyToday()) { return cxStatusOf(cxClock(today)) === "red"; }
function cxGivesWay(s, late) { return !!late && s.prio === "S" && !cxIsVerb(s) && !cxIsRecap(s) && !cxLessonStarted(s); }
// The lessons ready now, in the order the clock takes them.
function cxReadyInOrder(late = cxLate()) {
  const r = CX.sections.filter(cxLessonReady);
  return late ? [...r.filter(s => !cxGivesWay(s, true)), ...r.filter(s => cxGivesWay(s, true))] : r;
}
// Can it be learned now: built, not done, every lesson it builds on
// (`after`) done; a checkpoint once its stage is; the bonus after the rest.
function cxLessonReady(s) {
  if (!s || cxSecDone(s.id) || !cxLessonBuilt(s)) return false;
  if ((s.after || []).some(id => !cxSecDone(id))) return false;
  if (s.checkpoint && !cxCheckpointReady(s)) return false;
  if (s.prio === "C" && !cxBonusOpen()) return false;
  return true;
}
// Begun and not finished: a sheet passed (or a sheet, test-out or
// checkpoint tried and missed).
function cxLessonStarted(s) {
  if (cxSecDone(s.id)) return false;
  if (cxIsVerb(s)) return s.verb.some(id => vxSheetPassed(id));
  const st = cxSecState(s.id);
  return !!st && (st.st === 1 || st.st === 2 || !!(st.ok && Object.keys(st.ok).length) || !!(s.checkpoint && st.tries));
}
// The lesson under way: carried on whatever the break says.
function cxCurrentLesson() {
  return CX.sections.find(s => cxLessonStarted(s) && cxLessonReady(s)) || null;
}
// The lesson the clock takes next: the one under way, else the first
// ready one in course order (an earlier lesson built later comes first).
function cxClockLesson() {
  return cxCurrentLesson() || cxReadyInOrder()[0] || null;
}
// The next lessons in the clock's order (built and ready).
function cxNextSections(n = 1) {
  const cur = cxCurrentLesson(), out = cur ? [cur] : [];
  for (const s of cxReadyInOrder()) { if (out.length >= n) break; if (s !== cur) out.push(s); }
  return out.slice(0, n);
}
// My rhythm: the share of days I opened the app over the last 4 weeks
// (1 before a week of it is recorded; never under a quarter).
function cxAttend(today = studyToday()) {
  const C = S.course;
  if (!C || !Array.isArray(C.seen) || !C.seen.length) return 1;
  // (from the first day recorded: an older copy of the app kept none)
  const first = C.seen[0], from = first > addDays(today, -27) ? first : addDays(today, -27);
  const days = daysBetween(from, today) + 1;
  if (days < 7) return 1;
  // (today counts: the app is open — before or after the day rolls over)
  const n = C.seen.filter(d => d >= from && d <= today).length + (C.seen.includes(today) ? 0 : 1);
  return Math.max(0.25, Math.min(1, n / days));
}
// The clock's numbers today: the lessons and sheets left (paced: Must and
// Should; once they're all done, the bonus to the finish date), the study
// days left and G. No finish date: lesson after lesson (G 0).
function cxClock(today = studyToday()) {
  const deadline = typeof pathDeadlineOn === "function" && pathDeadlineOn() ? S.path.deadline : "";
  let bonus = false, L = 0, Sh = 0;
  const count = s => { if (!cxSecDone(s.id)) { L++; Sh += cxLessonLeft(s); } };
  CX.sections.forEach(s => { if (s.prio !== "C") count(s); });
  if (!L) { bonus = true; CX.sections.forEach(s => { if (s.prio === "C") count(s); }); }
  if (!deadline) return { deadline: "", target: "", days: 0, D: 0, L, S: Sh, G: 0, bonus };
  const target = bonus ? deadline : addDays(deadline, -CX_LAG);
  const days = daysBetween(today, target), D = Math.max(0, days) * cxAttend(today);
  const G = L ? Math.max(0, Math.min(CX_GAP_MAX, (D - Sh) / L)) : 0;
  return { deadline, target, days, D, L, S: Sh, G, bonus };
}
// The break after a lesson: G rounded down. The fraction isn't lost: the
// days it leaves stay in the days left, so G grows as the course goes on
// and the harder lessons at the end get the longer breaks (2 2 2 … 3 3 3).
// (k, the lessons done: kept for the callers)
function cxBreakAfter(k, G) { return Math.floor(G + 1e-9); }
function cxLessonsDone() { return CX.sections.filter(s => cxSecDone(s.id)).length; }
function cxBreak(today = studyToday()) { return cxBreakAfter(cxLessonsDone(), cxClock(today).G); }
// (kept for the screens and the tests: days from one lesson's start to
// the next one's, a one-sheet lesson — the break plus its day)
function cxGap(today = studyToday()) { return cxBreak(today) + 1; }
// The verb sheets of the course's lessons.
let _cxVerbIds = null;
function cxVerbLessonIds() {
  if (!_cxVerbIds) { _cxVerbIds = new Set(); CX.sections.forEach(s => (s.verb || []).forEach(id => _cxVerbIds.add(id))); }
  return _cxVerbIds;
}
// New sheets begun today: the course's passed today, the verb lessons'
// opened today (a verb sheet opened uses up its day — verb-track.js).
function cxSheetsToday() {
  const C = S.course, dd = (C && C.dd) || {};
  let n = 0;
  Object.keys(dd).forEach(k => { if (k.startsWith("sheet:")) n += +dd[k] || 1; });
  if (S.verb && S.verb.day === studyToday() && S.verb.su) Object.keys(S.verb.su).forEach(id => { if (cxVerbLessonIds().has(id)) n++; });
  return n;
}
// A lesson piece learned today (a sheet passed, a test-out or checkpoint done).
function cxLearnedToday() {
  const C = S.course;
  return !!C && (C.last === studyToday() || Object.keys(C.dd || {}).some(k => /^(sheet|to|sec):/.test(k)));
}
// The day the next new sheet comes: today while a lesson is under way;
// after a lesson, once its break (study days) is over — or at once, back
// after a long time away (twice the break in the calendar).
function cxNextLessonDay(today = studyToday()) {
  const C = S.course;
  if (!C || cxCurrentLesson()) return today;
  if (!C.last) return today;
  // (today counts: the app is open)
  const n = (C.seen || []).filter(d => d > C.last && d < today).length + (today > C.last ? 1 : 0), b = cxBreak(today);
  if (n > b || daysBetween(C.last, today) >= 2 * (b + 1)) return today;
  return addDays(today, b + 1 - n);
}
// The planner's status from the clock's numbers (see cxPlanner).
function cxStatusOf(K) { return !K.target ? "none" : !K.L ? "green" : K.days <= 0 ? "red" : K.D >= K.S + K.L ? "green" : K.D >= K.S ? "amber" : "red"; }
// Behind: a second sheet today (every other day, or on an easy day) —
// never while rules are failing or the reviews pile up.
function cxSecondToday(scan) {
  if (cxStatusOf(cxClock()) !== "red") return false;
  const { fix, due } = cxDueRules(), C = S.course;
  return fix.length <= CX_WARM_MAX && due.length <= 3 * CX_REVIEW[1]
    && (!!C.since && daysBetween(C.since, studyToday()) % 2 === 0 || cxBudget(scan).easy);
}
// The second lesson this morning's plan counts, until it is done: it comes
// whatever the clock says since. The first sheet passed can put the course back
// on time — asked again then, the second lesson went (or became another one),
// its answers stayed in the plan, and the day could not be finished.
function cxSecondOwed() {
  const P = S.path && S.path.plan, id = P && P.day === studyToday() && P.cx && P.cx.second;
  return id && !cxSecDone(id) && !(S.course.dd || {})["sec:" + id] && cxSection(id) || null;
}
// Today's lessons and how many new sheets each may still give:
// [{ s, sheets }] — the lesson under way (or the next one, its break
// over); behind, a second sheet, then the next lesson may start the same
// day. [] on a break day.
function cxDayLessons(scan) {
  if (!cxOn()) return [];
  const today = studyToday(), owed = cxSecondOwed(), behind = cxSecondToday(scan), learned = cxLearnedToday();
  if (cxNextLessonDay(today) > today && !(owed && learned)) return [];
  const allow = owed || behind ? CX_SECOND_MAX : 1;
  let room = Math.max(0, allow - cxSheetsToday());
  const out = [], cur = cxCurrentLesson();
  // A lesson finished today (its break starts) brings no other one today
  // unless behind.
  if (!cur && learned && allow < 2) return [];
  let list = cur ? [cur, ...cxReadyInOrder().filter(s => s !== cur)] : cxReadyInOrder();
  if (owed) list = [...new Set([...(cur ? [cur] : learned ? [] : list.slice(0, 1)), owed, ...(behind ? list : [])])];
  for (const s of list) {
    const left = cxLessonLeft(s), k = Math.min(left, room);
    out.push({ s, sheets: k });
    room -= k;
    // One lesson at a time: the next only when this one has nothing left
    // after today and there's room for another sheet.
    if (left - k > 0 || room <= 0 || allow < 2) break;
  }
  return out;
}
// The verb track's sheets as the clock gives them (verb-track.js):
// today's — the verb lesson's next sheet(s) on its days; next — the verb
// lesson under way or next in line, its sheets still to learn (the
// grammar screen's "next lesson"); inLesson — every verb sheet of a
// lesson (the others the verb track paces itself). null: no course.
function cxVerbClock(scan) {
  if (!cxOn()) return null;
  migrateCourse();
  const today = [];
  cxDayLessons(scan).forEach(({ s, sheets }) => { if (cxIsVerb(s)) today.push(...s.verb.filter(id => !vxSheetPassed(id)).slice(0, sheets)); });
  const nx = cxClockLesson(), next = nx && cxIsVerb(nx) ? nx.verb.filter(id => !vxSheetPassed(id)) : [];
  return { today, next, inLesson: cxVerbLessonIds() };
}
// The course lesson a verb sheet belongs to (null: none, or no course) —
// so Today and the sheet name the lesson the Course shows, with its count.
function cxVerbLessonOf(id) {
  if (!cxOn() || !cxVerbLessonIds().has(id)) return null;
  const s = CX.sections.find(x => cxIsVerb(x) && x.verb.includes(id));
  return s ? { s, n: s.verb.indexOf(id) + 1, of: s.verb.length, sign: (cxStage(s.stage) || {}).sign || "" } : null;
}
// A verb sheet of a course lesson learned: the break is counted from it.
function cxVerbSheetLearned(id) {
  if (!cxOn() || !cxVerbLessonIds().has(id)) return;
  migrateCourse();
  S.course.last = studyToday();
  if (!S.course.since) S.course.since = studyToday();
  _cxSimMemo = null;
}

// ── THE CLOCK, FORWARD ────────────────────────
// The days to come (≈, if I come every day): when each lesson starts and
// ends at today's G. complete: every lesson as if built (the estimates —
// the course's dates); else only what is built (the coming days).
// → { days: [{ d, lesson: id | null }], start: { id: day }, end: { id: day }, last: day }
let _cxSimMemo = null;
function cxClockSim(n = 400, complete = true) {
  const today = studyToday();
  const late = cxLate(today);
  const key = [today, complete, n, CX.packs.length, S.course && S.course.last, cxSheetsToday(), cxLessonsDone(), cxSheetsLeft(), S.path && S.path.deadline, Object.keys((S.course && S.course.dd) || {}).length, late].join("|");
  if (_cxSimMemo && _cxSimMemo.key === key) return _cxSimMemo.out;
  const G = cxClock(today).G, done = new Set(CX.sections.filter(s => cxSecDone(s.id)).map(s => s.id));
  const left = {};
  CX.sections.forEach(s => { if (!done.has(s.id)) left[s.id] = cxLessonLeft(s); });
  const isDone = id => done.has(id);
  // (behind: a Should lesson not begun gives way — as cxReadyInOrder)
  const gives = s => cxGivesWay(s, late);
  const ready = s => !isDone(s.id) && (complete || cxLessonBuilt(s)) && (s.after || []).every(isDone)
    && (!cxIsRecap(s) || CX.sections.filter(x => x.stage === s.stage && x !== s && !cxIsRecap(x)).every(x => isDone(x.id) || gives(x)))
    && (s.prio !== "C" || CX.sections.every(x => x.prio === "C" || isDone(x.id)));
  let k = done.size, last = (S.course && S.course.last) || "", cur = cxCurrentLesson();
  const out = { days: [], start: {}, end: {}, last: "" };
  const finish = (s, d) => { done.add(s.id); out.end[s.id] = d; k++; last = d; cur = null; };
  // Today: what the day holds (or already did).
  const day0 = cxDayLessons();
  let lessonToday = null;
  day0.forEach(({ s, sheets }) => {
    lessonToday = lessonToday || s.id;
    if (!out.start[s.id]) out.start[s.id] = today;
    left[s.id] = Math.max(0, (left[s.id] || 0) - sheets);
    if (left[s.id] <= 0) finish(s, today); else cur = s;
  });
  if (!lessonToday && cxLearnedToday()) { lessonToday = (cur && cur.id) || "·"; if (!cur) last = today; }
  out.days.push({ d: today, lesson: lessonToday });
  for (let i = 1; i < n; i++) {
    const d = addDays(today, i);
    let id = null;
    if (!cur && (!last || daysBetween(last, d) > cxBreakAfter(k, G))) {
      cur = CX.sections.find(s => ready(s) && !gives(s)) || CX.sections.find(ready) || null;
      if (cur && !out.start[cur.id]) out.start[cur.id] = d;
    }
    if (cur) {
      id = cur.id;
      left[cur.id] = (left[cur.id] || 1) - 1;
      if (left[cur.id] <= 0) finish(cur, d);
    }
    out.days.push({ d, lesson: id });
    if (!cur && CX.sections.every(s => isDone(s.id) || !ready(s)) && !CX.sections.some(ready)) {
      // Nothing left that can come: the rest of the days are empty.
      if (complete || CX.sections.every(s => isDone(s.id))) { for (let j = i + 1; j < n; j++) out.days.push({ d: addDays(today, j), lesson: null }); break; }
    }
  }
  CX.sections.forEach(s => { if (s.prio !== "C" && out.end[s.id] && out.end[s.id] > out.last) out.last = out.end[s.id]; });
  _cxSimMemo = { key, out };
  return out;
}
// A verb tense's sheets all learned, on the clock (≈ days from today) —
// for the verb track's pace (verb-track.js vxUnitOpenDays); null when
// its sheets aren't all in the course's lessons; -1 when they're in the
// post-B1 bonus ("if time allows": not paced to the date).
function cxVerbUnitDays(unit) {
  if (!cxOn() || typeof vxSheetIds !== "function") return null;
  const ids = vxSheetIds(unit).filter(id => !vxSheetPassed(id));
  if (!ids.length) return 0;
  if (!ids.every(id => cxVerbLessonIds().has(id))) return null;
  if (CX.sections.some(s => cxIsVerb(s) && s.prio === "C" && s.verb.some(id => ids.includes(id)))) return -1;
  const sim = cxClockSim(), today = studyToday();
  let d = 0;
  for (const s of CX.sections) {
    if (!cxIsVerb(s) || !s.verb.some(id => ids.includes(id))) continue;
    const e = sim.end[s.id];
    if (!e) return null;
    d = Math.max(d, daysBetween(today, e));
  }
  return d;
}

// ── THE PLANNER'S STATUS ──────────────────────
// green — a break of a day or more after every lesson keeps the date ·
// amber — lessons back to back (no break) · red — more sheets than study
// days: a second sheet on some days, past 1.5 a day a later date.
function cxSheetsLeft(prio = null) {
  let n = 0;
  CX.sections.forEach(s => { if (!prio || prio.includes(s.prio)) n += cxLessonLeft(s); });
  return n;
}
// The paced lessons' sheets still to learn (Must and Should).
function cxCourseSheetsLeft(could = false) { return cxSheetsLeft(could ? null : ["M", "S"]); }
function cxPlanner(today = studyToday()) {
  // left: every sheet still to learn; cl: the paced ones (Must, Should).
  const K = cxClock(today), left = cxSheetsLeft(), must = cxSheetsLeft(["M", "S"]), cl = must;
  const target = K.target, days = K.days;
  // Sheets a study day still needed.
  const need = target ? K.S / Math.max(1, K.D) : 0;
  const status = cxStatusOf(K);
  // When the last paced lesson ends at this pace (≈, coming every day);
  // and my own pace over the last 4 weeks (for the report).
  const sim = target ? cxClockSim() : null;
  const eta = sim && sim.last ? sim.last : today;
  const pace = cxPace(today);
  const built = CX.sections.filter(s => s.built || cxIsVerb(s)).length;
  return { left, cl, must, target, days, need, eta, pace, status, built, total: CX.sections.length, G: K.G, L: K.L, S: K.S, D: K.D, brk: cxBreak(today), waiting: !!K.L && !cxClockLesson() };
}
// The sheets I passed a day over the last 4 weeks (sections finished in
// the course; the verb track keeps its own pace) — null before a week of it.
function cxPace(today = studyToday()) {
  const C = S.course;
  if (!C || !C.since) return null;
  const from = C.since > addDays(today, -27) ? C.since : addDays(today, -27);
  const days = daysBetween(from, today) + 1;
  const idle = (C.idle || []).filter(d => d >= from && d <= today).length;
  if (days - idle < 7) return null;
  let n = 0;
  CX.sections.forEach(s => { const st = cxSecState(s.id); if (!s.verb && st && st.at && st.at >= from && st.at <= today && !s.checkpoint) n += s.n || 1; });
  return n / (days - idle);
}
// The day's minutes (PLAN.md §8–9): the words' share estimated from
// today's plan, the grammar block fitted around it — the review and the
// writing prompt give way first; the sheet and its drill never do.
const CX_WORD_MIN = { review: 0.3, fresh: 1.2 };
// The hour a day the plan is built around (PLAN.md §1) — not a setting:
// the finish date sets the pace; this only keeps a heavy word day from
// also getting a flood of grammar reviews.
const CX_DAY_MIN = 60;
// lesson: today brings a sheet and its drill (their minutes come first).
function cxBudget(scan, lesson = true) {
  const mins = CX_DAY_MIN;
  let words = 0;
  try {
    // Today's plan when it's made (never made from here: the plan asks
    // the course for its own numbers), else the Path's numbers.
    const plan = S.path && S.path.plan && S.path.plan.day === studyToday() ? S.path.plan : null;
    scan = scan || (typeof pathScan === "function" ? pathScan() : null);
    const reviews = plan ? plan.reviews : scan ? scan.due : 0, fresh = plan ? plan.pace : (S.path && S.path.newPerDay) || 0;
    words = reviews * CX_WORD_MIN.review + fresh * CX_WORD_MIN.fresh;
  } catch (e) {}
  const left = Math.max(0, mins - words);
  const core = lesson ? CX_MIN.sheet + CX_MIN.drill : 0;
  return { mins, words: Math.round(words), left: Math.round(left), review: Math.max(CX_REVIEW[0], Math.min(CX_REVIEW[1], Math.round((left - core - CX_MIN.warm) / CX_Q_MIN))),
    write: left - core - CX_MIN.review >= CX_MIN.write, easy: words < mins * 0.4 };
}

// ── TODAY ─────────────────────────────────────
// The course's parts of today's loop, not done yet, in order:
//   warm     yesterday's misses (rules being fixed)
//   testout  a Stage 0 section's first look: pass → done, light review
//   sheet    the next sheet + its quiz
//   drill    the sheet's drill set, same day
//   review   due rule items (and, on a contrast day, mixed items)
//   write    a short writing prompt
// Each is one card in a Today session that runs several questions.
// A course lesson's pieces today: its checkpoint, or a test-out (Stage 0,
// before its first sheet), today's sheet (`sheets` new ones allowed) and
// its drill — none once today's part of it is finished.
// 👵 Grandma mode: lessons and their practice only — no test before a lesson,
// no texts to write.
function cxSimple() { return typeof grandmaOn === "function" && grandmaOn(); }
// A lesson opens with its short test: every one of Stage 0, and any the
// placement test wasn't sure about (sec.q — placement.js).
function cxTestoutOffered(sec, st) { return !cxIsVerb(sec) && (sec.stage === 0 || !!st.q) && sec.testout !== false && st.to === undefined && !(st.st >= 2); }
function cxLessonParts(sec, sheets, dd, add) {
  if (dd["sec:" + sec.id] || cxSecDone(sec.id)) return; // today's part of it, finished
  if (sec.checkpoint) { add({ part: "checkpoint", sec: sec.id }); return; }
  const st = cxSecState(sec.id) || { st: 0 };
  const sheetDone = (dd["sheet:" + sec.id] || 0) > 0;
  if (!cxSimple() && cxTestoutOffered(sec, st) && !sheetDone && !(st.ok && Object.keys(st.ok).length)) add({ part: "testout", sec: sec.id });
  // One sheet a day (two when behind); a sheet missed twice today waits
  // for tomorrow (new questions then) — and its drill with it.
  if (!(st.st >= 2) && sheets > 0) {
    if ((dd["try:" + sec.id] || 0) >= 2 && !sheetDone) return;
    add({ part: "sheet", sec: sec.id, sheet: sec.sheets.find(id => !cxSheetPassed(id)) || sec.sheets[0] });
  }
  add({ part: "drill", sec: sec.id });
}
function cxUnderway() { return !!cxCurrentLesson(); }
function cxTodayParts(scan) {
  if (!cxOn()) return [];
  migrateCourse();
  const C = S.course, dd = C.dd, parts = [];
  const { fix, due } = cxDueRules();
  if (fix.length && !dd.warm) parts.push({ part: "warm", rules: fix.slice(0, CX_WARM_MAX) });
  // Today's lesson (the lesson clock: cxDayLessons) — its sheet with its
  // drill, a test-out first in Stage 0, or its checkpoint; none on a break
  // day. A contrast day falls on a break day only. A verb lesson's sheet
  // comes through the verb track (cxVerbClock).
  const lessons = cxDayLessons(scan);
  const contrast = !!dd.contrast || cxContrastDue() && !lessons.length;
  lessons.forEach(({ s: sec, sheets }, li) => {
    if (cxIsVerb(sec)) return;
    // (a second lesson — behind — only if the day's grammar has room for it)
    const mine = [];
    cxLessonParts(sec, sheets, dd, p => mine.push(p));
    if (li > 0 && parts.reduce((n, p) => n + cxPartSize(p), 0) + mine.reduce((n, p) => n + cxPartSize(p), 0) > CX_DAY_Q) return;
    parts.push(...mine);
  });
  // The reviews fit around the day: all the room a day without a new
  // sheet leaves, at least CX_REVIEW[0] even on a heavy one.
  const B = cxBudget(scan, parts.some(p => p.part === "sheet" || p.part === "drill" || p.part === "checkpoint"));
  // (a pile of due rules is cleared over about three days, even on a heavy
  // word day: rules left waiting never reach Known)
  const pile = (dd.warm ? fix.length : Math.max(0, fix.length - CX_WARM_MAX)) + due.length;
  // — and the reviews stop where the day reaches CX_DAY_Q questions.
  const asked = parts.reduce((n, p) => n + cxPartSize(p), 0);
  const revN = Math.min(Math.max(B.review, Math.min(CX_REVIEW[1], Math.ceil(pile / 3))), Math.max(CX_REVIEW[0], CX_DAY_Q - asked));
  // (slips first — but more slips than room never shut out the rules due:
  // they keep a third of the reviews)
  // (the post-B1 bonus's rules only take the room the course's leave: its
  // slips never shrink the share of the rules due — cxRuleBonus)
  const slipsAll = dd.warm ? fix : fix.slice(CX_WARM_MAX), slips = slipsAll.filter(r => !cxRuleBonus(r)), dueC = due.filter(r => !cxRuleBonus(r));
  const dueN = Math.min(dueC.length, Math.max(revN - slips.length, Math.floor(revN / 3)));
  let rev = [...slips.slice(0, revN - dueN), ...dueC.slice(0, dueN)];
  if (rev.length < revN) rev = rev.concat([...slipsAll.filter(cxRuleBonus), ...due.filter(cxRuleBonus)].slice(0, revN - rev.length));
  // A contrast day: the due reviews and a few mixed items on top.
  if (contrast && !dd.contrast) parts.push({ part: "review", rules: rev, contrast: true });
  else if (rev.length && !dd.review) parts.push({ part: "review", rules: rev });
  // The day's big exercise (cxBigDue): a text to write, or one to read or to listen to.
  const big = !cxSimple() && !dd.write && !dd.text ? cxBigDue() : "";
  if (big === "write") parts.push({ part: "write" });
  else if (big === "text") { const t = cxrTodayPick(); if (t) parts.push({ part: "text", id: t.id, k: t.k }); }
  return parts;
}
// The course's next days for the Journey's forecast (≈, if I come every
// day): a lesson day (the lesson clock, with what is built — cxClockSim),
// the grammar rules coming due, a writing prompt — the same rules as
// cxTodayParts. Today is what's planned or done today.
// [{ d, lesson, sec, rules, write, text: "read" | "listen" | "" }]
function cxForecastDays(n = 8) {
  if (!cxOn()) return [];
  migrateCourse();
  const today = studyToday(), C = S.course, dd = C.dd || {}, parts = cxTodayParts();
  const sim = cxClockSim(n, false);
  const wdays = cxWriteDays(), tdays = cxTextDays(), can = cxBigCan(), simple = cxSimple();
  let lastK; // (the kind of the last text given: reading and listening take turns)
  const out = [];
  for (let i = 0; i < n; i++) {
    const d = addDays(today, i), sd = sim.days[i] || {};
    const lesson = !!sd.lesson, sec = sd.lesson && sd.lesson !== "·" ? sd.lesson : "";
    // Rules: today, the ones due now (as Today counts them); a later day,
    // the ones coming due that day.
    const end = studyDayStart(i + 1), start = studyDayStart(i);
    const rules = i === 0 ? (({ fix, due }) => fix.length + due.length)(cxDueRules())
      : Object.keys(CX.rules).filter(r => { const ws = cxRuleWS(r); return ws && ws.st && !(ws.rp || ws.fl || ws.lrn) && ws.dueAt >= start && ws.dueAt < end; }).length;
    // (a later day: if every big exercise before it is done)
    const p0 = i === 0 ? parts.find(p => p.part === "text") : null;
    const big = i === 0 ? "" : simple ? "" : cxBigDue(d, wdays, tdays, can);
    const write = i === 0 ? parts.some(p => p.part === "write") || !!dd.write : big === "write";
    const text = i === 0 ? (p0 ? p0.k : dd.text ? cxrKindOf(cxrDays()[d]) : "") : big === "text" ? cxrNextKind(lastK) : "";
    if (write && !wdays.includes(d)) wdays.push(d);
    if (text) { lastK = text; if (!tdays.includes(d)) tdays.push(d); }
    out.push({ d, lesson, sec, rules, write, text });
  }
  return out;
}
// The right answers the course adds to each coming day's plan (≈, the
// Journey's "Coming up"; today's is the plan's own): a lesson day its
// sheet (a course lesson's with its drill), the rules coming due, the
// writing prompt — counted as cxPlanTarget counts them.
function cxForecastAnswers(n = 8) {
  if (!cxOn()) return [];
  const sheetQ = (sh, dflt) => sh && typeof gqSheetSize === "function" ? gqSheetSize(sh) : dflt;
  return cxForecastDays(n).map(x => {
    let q = x.rules + (x.write || x.text ? 1 : 0);
    const s = x.sec && cxSection(x.sec);
    if (s) q += cxIsVerb(s) ? sheetQ(typeof vxSheet === "function" ? vxSheet(s.verb.find(id => !vxSheetPassed(id)) || s.verb[0]) : null, 4)
      : sheetQ(cxSheet(s.sheets.find(id => !cxSheetPassed(id)) || s.sheets[0]), 3) + CX_DRILL_N[1];
    return cxPlanTarget({ q });
  });
}
// The finish date out of reach for the course? At the fastest the planner
// goes (a second sheet every other day: 1.5 a day), when the last paced
// sheet would come, plus the time its rules take to be Known (path.js
// pathDeadlineStatus).
function cxFastestEta(today = studyToday()) {
  if (!cxOn()) return null;
  const K = cxClock(today);
  if (!K.L || K.bonus) return null;
  return addDays(today, Math.ceil(K.S / 1.5 / cxAttend(today)) + (typeof KNOWN_LAG === "number" ? KNOWN_LAG : 30));
}
// Questions each part asks (the session's count; fixed when it's built).
function cxPartSize(p) {
  if (p.part === "warm") return p.rules.length;
  if (p.part === "testout") { const s = cxSection(p.sec); return Math.min((s && s.testout && s.testout.n) || CX_TESTOUT.n, cxTestoutPlan(p.sec).length); }
  if (p.part === "checkpoint") return cxCheckpointPlan(p.sec).length;
  if (p.part === "sheet") { const sh = cxSheet(p.sheet); return sh && typeof gqSheetSize === "function" ? gqSheetSize(sh) : 3; }
  if (p.part === "drill") {
    // (its real length: a drill kept to the sheets read can be shorter —
    // counted without moving the sets' turns, cxSetPick)
    if (!cxSection(p.sec)) return CX_DRILL_N[1];
    const ds = (S.course && S.course.ds) || {}, turn = new Map(Object.entries(ds).map(([k, v]) => [k, v[2]]));
    const n = cxPartList(p).length;
    Object.keys(ds).forEach(k => { if (!turn.has(k)) delete ds[k]; else ds[k][2] = turn.get(k); });
    return Math.max(1, n);
  }
  if (p.part === "review") return p.rules.length + (p.contrast ? CX_CONTRAST_MIX : 0);
  if (p.part === "write" || p.part === "text") return 1;
  return 0;
}
// A part of a section starts: that section is one of today's.
function cxPartBegin(p) {
  migrateCourse();
  if (p.sec && (p.part === "testout" || p.part === "sheet" || p.part === "drill")) S.course.dd["new:" + p.sec] = 1;
  if (!S.course.since) S.course.since = studyToday();
}
// Does a part built into this session still apply (a test-out passed
// since makes its sheet and drill unnecessary; a sheet passed elsewhere…)?
function cxPartLive(p) {
  if (!cxOn()) return false;
  const st = p.sec ? cxSecState(p.sec) || { st: 0 } : null;
  if (p.part === "testout") return st.to === undefined && !(st.st >= 2);
  if (p.part === "sheet") return !(st.st >= 2);
  // A sheet not passed today: its drill still comes, as practice (the
  // section isn't done then — the sheet comes back tomorrow).
  if (p.part === "drill" || p.part === "checkpoint") return !cxSecDone(p.sec) && !S.course.dd["sec:" + p.sec];
  if (p.part === "warm") return cxDueRules().fix.length > 0 && !S.course.dd.warm;
  // (✅ Due today asks the rules due whatever Today did)
  if (p.part === "review") return !!p.dues || !S.course.dd[p.contrast ? "contrast" : "review"];
  if (p.part === "write") return !S.course.dd.write;
  if (p.part === "text") return !S.course.dd.text && !cxrDays()[studyToday()] && !!CXR.byId[p.id];
  return true;
}
// What a part asks, in order (course-ui.js runs it; sim.mjs answers it).
const CX_CONTRAST_MIX = 6;    // mixed items a contrast day adds
const CX_CONTRAST_VERB = 2;   // … of them from the verb lessons done (French only)
// The sections mixed practice draws on: the lessons done — and the verb
// lessons done whose book exercises have their drills here (their sheets
// live in the verb track; these are the book's Übungen for them).
function cxMixSections() {
  return CX.sections.filter(s => s.built && cxSecDone(s.id) && (s.sheets.length || cxIsVerb(s) && s.sets.some(id => !cxSet(id).gen)));
}
function cxPartList(p) {
  if (p.part === "testout") return cxTestoutPlan(p.sec);
  if (p.part === "checkpoint") return cxCheckpointPlan(p.sec);
  if (p.part === "drill") {
    // A section of several sheets, not all passed yet: today's drill keeps
    // to the sheets passed — and, when today's sheet was tried and missed,
    // that sheet too (its drill still comes, as practice). Never a sheet not
    // read yet: with none passed, the first sheet's rules.
    const sec = cxSection(p.sec), st = cxSecState(p.sec) || {}, dd = (S.course && S.course.dd) || {};
    if (!sec) return [];
    let allow = null;
    if (!(st.st >= 2) && sec.sheets.length > 1) {
      const k = sec.sheets.findIndex(id => !cxSheetPassed(id));
      const missedToday = dd["try:" + p.sec] && !dd["sheet:" + p.sec];
      const upTo = k < 0 ? sec.sheets.length : (missedToday || k === 0 ? k + 1 : k);
      allow = new Set(sec.sheets.slice(0, upTo).flatMap(id => cxSheet(id).rid || []));
    }
    return cxDrillPlan(p.sec, CX_DRILL_N[1], allow);
  }
  const reviews = () => { const avoid = new Set(); return (p.rules || []).map(r => { const e = cxReviewFor(r, avoid); if (e) avoid.add(e.set + "#" + e.i); return e; }).filter(Boolean); };
  if (p.part === "warm" || (p.part === "review" && !p.contrast)) return reviews();
  if (p.part === "review" && p.contrast) {
    // Contrast: the day's reviews, then items from every section done, mixed.
    const mix = [];
    cxMixSections().forEach(s => mix.push(...cxDrillPlan(s.id, 4).filter(e => !["write", "open"].includes(cxItemKind(cxSet(e.set), e.item)))));
    // (French: a verb lesson has no drill day of its own, so two of these are
    // its sentences — passé composé, présent… —, one each from the two lessons
    // asked least: by exercise set, a late lesson could wait months for its turn)
    if (CX_FR) {
      const isV = e => cxIsVerb(cxSection(cxSet(e.set).sec)), asked = e => ((S.course.ds || {})[e.set] || [0, 0])[1] || 0;
      const secOf = e => cxSet(e.set).sec, total = id => cxSection(id).sets.reduce((n, x) => n + (cxSet(x).gen ? 0 : asked({ set: x })), 0);
      const first = new Map();
      shuffle(mix.filter(isV)).sort((a, b) => asked(a) - asked(b)).forEach(e => { if (!first.has(secOf(e))) first.set(secOf(e), e); });
      const verb = [...first.values()].map(e => [total(secOf(e)), e]).sort((a, b) => a[0] - b[0]).slice(0, CX_CONTRAST_VERB).map(x => x[1]);
      return [...reviews(), ...shuffle([...verb, ...shuffle(mix.filter(e => !isV(e))).slice(0, CX_CONTRAST_MIX - verb.length)])];
    }
    return [...reviews(), ...shuffle(mix).slice(0, CX_CONTRAST_MIX)];
  }
  if (p.part === "write" || p.part === "text") return []; // the journal, the text (course-ui.js renderPathCx)
  return [];
}
function cxPartDone(p) {
  const C = S.course;
  cxRollDay();
  // (a card cut to fit its session — path.js pathGrammarFit — leaves its
  // other rules for the next session: the part stays open)
  // (and what it counted in the plan carries over: the part's next card
  // counts its own questions on top — cxPlanTake)
  if (p.cut && (p.part === "warm" || p.part === "review") && !p.dues) { const k = p.part + ":" + (p.sec || ""); C.dd["cut:" + k] = C.dq[k] || 0; }
  if (p.part === "warm") { if (!p.cut) C.dd.warm = 1; }
  // (✅ Due today doesn't close Today's reviews: rules it left, or due later
  // today, still come — Today's card only holds the rules still due)
  else if (p.part === "review" && !p.dues) { if (!p.cut || p.contrast) C.dd[p.contrast ? "contrast" : "review"] = 1; if (p.contrast) C.cd = studyToday(); }
  else if (p.part === "write" || p.part === "text") C.dd[p.part] = 1;
  else if (p.part === "testout") C.dd["to:" + p.sec] = 1;
  else if (p.part === "sheet") { if (!C.dd["sheet:" + p.sec]) C.dd["sheet:" + p.sec] = 1; } // (counted when passed: cxSheetResult)
  else if (p.part === "drill" || p.part === "checkpoint") C.dd["sec:" + p.sec] = 1;
  saveState();
}
// What the Today card counts: rules to fix / due, and the day's lesson.
// The course's share of the Today card: the rules today's parts still ask
// (the warm-up's slips, the review block) — due: all of them, fix: the
// slips among them. Rules due past the day's review block, or slipped
// after it was done, are the next days' (cxTodayParts): not in today's
// numbers (29 Nov 2026 — they kept 📚 from ever reaching 0). dueAll /
// fixAll: every rule due now (the ✅ Due today screen, the reports).
function cxTodayCounts() {
  if (!cxOn()) return { due: 0, fix: 0, dueAll: 0, fixAll: 0, lesson: null, parts: 0 };
  migrateCourse();
  const { fix, due } = cxDueRules();
  const parts = cxTodayParts();
  const lesson = parts.find(p => p.part === "sheet" || p.part === "testout" || p.part === "drill") || null;
  const asked = new Set(parts.filter(p => p.part === "warm" || p.part === "review").flatMap(p => p.rules || []));
  const slips = new Set(fix);
  return { due: asked.size, fix: [...asked].filter(r => slips.has(r)).length, dueAll: due.length + fix.length, fixAll: fix.length,
    lesson, write: parts.some(p => p.part === "write"), text: parts.find(p => p.part === "text") || null, parts: parts.length };
}
// The day's plan (made once in the morning, path.js): the right answers
// the course adds to the target.
function cxPlanNumbers(scan) {
  if (!cxOn()) return null;
  const parts = cxTodayParts(scan);
  // A test-out may make its sheet and drill unnecessary: they count half.
  const to = new Set(parts.filter(p => p.part === "testout").map(p => p.sec));
  const q = Math.round(parts.reduce((n, p) => n + cxPartSize(p) * (to.has(p.sec) && p.part !== "testout" ? 0.5 : 1), 0));
  // (half of each test-out's sheet and drill: taken off again if it's passed — cxPlanTrim)
  const cut = {};
  parts.forEach(p => { if (to.has(p.sec) && p.part !== "testout") cut[p.sec] = (cut[p.sec] || 0) + cxPartSize(p) * 0.5; });
  // (the second lesson these numbers count — cxSecondOwed; a verb lesson's are the verb track's)
  const second = cxDayLessons(scan).slice(1, 2).find(({ s }) => cxIsVerb(s) || parts.some(p => p.sec === s.id));
  return { parts: parts.map(p => p.part), q, ...(second ? { second: second.s.id } : {}), ...(Object.keys(cut).length ? { cut } : {}) };
}
// (one right answer a question: a miss is asked again in the same run, course-ui.js)
function cxPlanTarget(cx) { return cx ? Math.round((cx.q || 0) * (typeof PLAN_K === "object" ? PLAN_K.CX : 1)) : 0; }
// A test-out passed: its sheet and drill won't come, so today's plan
// stops counting their half (the target only ever goes down here).
function cxPlanTrim(secId) {
  const plan = S.path && S.path.plan;
  if (!plan || plan.day !== studyToday() || !plan.cx || !plan.cx.cut || !plan.cx.cut[secId]) return;
  // (down: half of 17 is 8.5 and q was already rounded up with it — rounded up again, the plan asked one answer more than the course has)
  plan.cx.q = Math.max(0, Math.floor(plan.cx.q - plan.cx.cut[secId]));
  delete plan.cx.cut[secId];
  if (typeof planTarget !== "function") return;
  const t = typeof planTargetOf === "function" ? planTargetOf(plan) : plan.target;
  if (t < plan.target) { plan.target = plan.goal = t; if (typeof planSyncQuest === "function") planSyncQuest(plan); }
}

// ── RESULTS ───────────────────────────────────
// A course sheet's quiz is over (grammar-ui.js). Passing puts the
// section's rules into review; the drill comes next.
function cxSheetResult(id, score, all, where) {
  migrateCourse();
  const sh = cxSheet(id);
  if (!sh) return false;
  const passed = all && score >= 1 - 1e-9, pct = Math.round(score * 100);
  cxRollDay();
  S.course.dd["try:" + sh.sec] = (S.course.dd["try:" + sh.sec] || 0) + 1;
  if (!S.course.since) S.course.since = studyToday();
  if (passed && !cxSheetPassed(id)) {
    S.course.last = studyToday(); // a sheet learned today: the next one is spaced from here
    // (the day's new sheets, wherever it was passed: one a day — cxDayLessons)
    S.course.dd["sheet:" + sh.sec] = (S.course.dd["sheet:" + sh.sec] || 0) + 1;
    _cxSimMemo = null;
  }
  if (passed) {
    const st = cxSecSet(sh.sec, { sh: Math.max(1, pct) });
    st.ok = Object.assign(st.ok || {}, { [id]: Math.max(1, pct) });
    const sec = cxSection(sh.sec);
    // Each sheet's rules go into review when that sheet is passed (a
    // section of 2–3 sheets takes 2–3 days); the section's drill is done
    // once every sheet is.
    cxIntroduceRules(sh.sec, 1, sh.rid || []);
    if (sec.sheets.every(s => cxSheetPassed(s))) { cxSecSet(sh.sec, { st: 2 }); cxIntroduceRules(sh.sec, 1); }
  } else cxSecSet(sh.sec, { st: 1 });
  if (typeof logEvent === "function") logEvent("cx_sheet", { id, pct, ok: passed, where: where || "" });
  // The "Pass today's grammar sheet" quest counts course sheets too (it used
  // to hear only the verb track's), wherever the sheet was passed.
  if (passed && typeof questEvent === "function") questEvent("vx_sheet", { id });
  saveState();
  return passed;
}
// A test-out is over: right of n. Pass → the section is done (its rules
// in light review); a miss → its sheet is next.
function cxTestoutResult(secId, right, n) {
  migrateCourse();
  const sec = cxSection(secId);
  const miss = n - right, pass = n > 0 && miss <= ((sec && sec.testout && sec.testout.miss !== undefined) ? sec.testout.miss : CX_TESTOUT.miss);
  const pct = n ? Math.round(right / n * 100) : 0;
  if (!S.course.since) S.course.since = studyToday();
  const cur = S.course.sec[secId] || (S.course.sec[secId] = { st: 0 });
  cur.to = Math.max(cur.to || 0, pct);
  // (one the placement test was unsure about: no days off after it — the next lesson comes at once)
  if (pass) { cxSecSet(secId, { st: 3 }); cur.at = studyToday(); if (!cur.q) S.course.last = studyToday(); cxIntroduceRules(secId, 3); cxPlanTrim(secId); }
  else cxSecSet(secId, { st: 1 });
  if (typeof logEvent === "function") logEvent("cx_testout", { sec: secId, right, n, ok: pass });
  saveState();
  return pass;
}
// A checkpoint is over: pass (≥ its share right first time) → done; below,
// the rules missed are already back in review (fixed first, in the warm-up
// of the next days) and the checkpoint comes again tomorrow. It never holds
// the course up for good: after CX_CP_TRIES tries the stage moves on anyway
// (the weak rules keep coming back in review) — the date matters more.
const CX_CP_TRIES = 3;
function cxCheckpointResult(secId, right, n) {
  migrateCourse();
  const sec = cxSection(secId), cp = (sec && sec.checkpoint) || { pass: 0.8 };
  const pct = n ? Math.round(right / n * 100) : 0, pass = n > 0 && right / n >= cp.pass - 1e-9;
  const cur = S.course.sec[secId] || (S.course.sec[secId] = { st: 0 });
  cur.cp = Math.max(cur.cp || 0, pct); cur.tries = (cur.tries || 0) + 1;
  S.course.last = studyToday();
  if (pass || cur.tries >= CX_CP_TRIES) { cxSecSet(secId, { st: 3 }); cur.at = studyToday(); if (!pass) cur.on = 1; }
  if (typeof logEvent === "function") logEvent("cx_checkpoint", { sec: secId, right, n, ok: pass });
  saveState();
  return pass;
}
// The day's drill of a section is over: the section is done.
function cxDrillDone(secId, right, n) {
  migrateCourse();
  const st = cxSecState(secId);
  // (the lesson ends: its break is counted from today)
  if (st && st.st >= 2 && st.st < 3) { cxSecSet(secId, { st: 3 }); st.at = studyToday(); S.course.last = studyToday(); }
  if (typeof logEvent === "function") logEvent("cx_drill", { sec: secId, right, n });
  saveState();
}
// One answered drill item. ok: true / false. opts.kind: "recognition" for
// a choice (a miss flags its rule for a typed check, as with words),
// else "recall". A right answer is a review
// of each rule it tests (it only moves a rule that's due — srs.js); a
// wrong one goes to the rule it broke. Returns { from, to, rule }.
function cxRecordAnswer(e, ok, res, opts = {}) {
  migrateCourse();
  const set = cxSet(e.set), item = e.item;
  if (set && !set.gen) {
    const ds = S.course.ds[set.id] || (S.course.ds[set.id] = [0, 0, 0]);
    ds[1]++; if (ok) ds[0]++;
  }
  const rules = (item.r || []).filter(r => cxRule(r));
  const out = { rule: null, from: 0, to: 0, events: [] };
  // (a lesson the placement test took as known: its rules' first answers tell)
  if (typeof placeRuleAnswered === "function") {
    const missed = !ok && res && res.rule && cxRule(res.rule) ? res.rule : null;
    (ok ? rules : [missed || rules[0]].filter(Boolean)).forEach(r => placeRuleAnswered(r, ok));
  }
  if (ok) {
    rules.forEach(r => {
      const ws = cxRuleWS(r);
      if (!ws || !ws.st) return;
      const from = ws.st;
      // (practice, or your own writing — not checked here: no step up)
      const free = opts.practice || opts.self;
      const rr = free ? null : applyCorrect(ws, { quiet: true, kind: opts.kind === "recognition" && !cxChoiceOnly(r) ? "recognition" : "recall" });
      if (free) { ws.lastAnsweredAt = Date.now(); ws.correct++; }
      if (r === e.rule || !out.rule) { out.rule = r; out.from = from; out.to = ws.st; out.events = rr ? rr.events : []; }
    });
  } else {
    const r = res && res.rule && cxRule(res.rule) ? res.rule : rules[0];
    const ws = r && cxRuleWS(r);
    out.rule = r || null;
    if (ws && ws.st) { out.from = ws.st; const rr = applyWrong(ws, { kind: opts.kind || "recall" }); out.to = ws.st; out.events = rr.events; }
    // What I wrote, for the learning log: [day, where, "grammar", given, right].
    if (ws && opts.typed && String(opts.given || "").trim() && typeof _clip === "function") {
      const mh = ws.mh || (ws.mh = []);
      mh.push([studyToday(), "course:" + (opts.where || "drill"), "grammar", _clip(opts.given), _clip(res && res.right || (item.a || [])[0] || "")]);
      if (mh.length > LEARN_HIST) mh.splice(0, mh.length - LEARN_HIST);
    }
  }
  if (item.inf && typeof learnNoteVerb === "function" && typeof vxVerb === "function") {
    const x = vxVerb(item.inf);
    if (x) learnNoteVerb(x.F, item.t || "pr", item.p || "er", !!ok, opts.given || "", (item.a || [])[0] || "");
  }
  // A verb lesson's own sentence: each verb form it checks (vf) goes to the
  // verb log too — right when the form is in what I wrote, whatever else
  // the sentence got wrong; a miss logs the word I wrote in its place.
  // A missing umlaut is never a mistake here either (see cxUmlautChoice):
  // fahrt for fährt counts right — unless the 1 / 2 choice was asked and I
  // picked the other form (res.umlaut: the form I picked).
  // (French: its own, course-fr.js — j'ai is two words, ne … pas goes inside)
  if (CX_FR) { if (item.vf && !item.inf) CXF.noteVerbs(item, ok, opts.given); }
  else if (item.vf && !item.inf && typeof learnNoteVerb === "function" && typeof vxVerb === "function") item.vf.forEach(([inf, t, p]) => {
    const x = vxVerb(inf), f = x && typeof vxForm === "function" ? vxForm(x, t, p) : null;
    if (!f) return;
    const W = String(opts.given || "").replace(/[.,!?;:„“"«»()…–—]/g, " ").split(/\s+/).filter(Boolean), T = W.map(w => cxToks(w)[0] || "");
    // (a word typed with an umlaut the form doesn't have is another form: müssten ≠ mussten)
    const same = (aw, i) => T[i] === (cxToks(aw)[0] || "") && !cxExtraUmlaut(aw, W[i]);
    const has = a => { let i = 0; return String(a).split(/\s+/).filter(w => cxToks(w).length).every(aw => { while (i < T.length && !same(aw, i)) i++; return i++ < T.length; }); };
    const head = cxToks(f.ans)[0] || "";
    // (the log keeps the engine's tenses: würde kommen and käme are the
    // Konjunktiv II; a passive form is checked but not logged — no tense of its own)
    const lt = t === "p2only" ? "pf" : (typeof VX_KIND_TENSE !== "undefined" && VX_KIND_TENSE[t]) || t;
    if (typeof TENSE_BY_ID !== "undefined" && !TENSE_BY_ID[lt]) return;
    if (res && res.umlaut && cxLoose(res.umlaut) === head) { learnNoteVerb(x.F, lt, p, false, res.umlaut, f.ans); return; }
    const right = W.length ? (f.acc || [f.ans]).some(has) : !!ok;
    let k = 0;
    T.forEach((w, i) => { if (cxLev(w, head) < cxLev(T[k], head)) k = i; });
    // (a participle on its own, p2only, counts as the Perfekt there)
    learnNoteVerb(x.F, lt, p, right, W.length && cxLev(T[k], head) <= 2 ? W[k] : opts.given || "", f.ans);
  });
  if (!ok && typeof _learnDay === "function") _learnDay("mk", "grammar");
  if (typeof logEvent === "function") logEvent("answer", { m: "course:" + (opts.where || "drill"), ok: !!ok, typed: !!opts.typed, set: e.set, rule: out.rule || "", ...(opts.ms > 0 ? { ms: opts.ms } : {}) });
  saveState();
  return out;
}
// A quiz answer on a course sheet: its point, for the weak-points list.
function cxQuizAnswer(Q, ok, first) {
  if (!first || !Q || !Q.sid) return;
  migrateCourse();
  const k = Q.sid + ":" + Q.at, m = S.course.qm[k] || (S.course.qm[k] = [0, 0]);
  m[ok ? 1 : 0]++;
}
// May this answer count in the day's plan? Each part counts its own
// questions once a day (as the verb sheets do) — a part cut over two
// sessions, each card's (the first card's counted questions, then the
// next card's on top: a run left and opened again still counts once).
function cxPlanTake(key, n, ok) {
  migrateCourse();
  cxRollDay();
  n += S.course.dd["cut:" + key] || 0;
  const k = S.course.dq[key] || 0;
  if (k >= n) return false;
  if (ok) S.course.dq[key] = k + 1;
  return true;
}

// ── COVERAGE (the book map) ───────────────────
// Every book exercise: mirrored · generated · skipped (each counts as
// covered) · planned (a section still coming) · none yet.
function cxCovOf(exId) {
  const c = CX.cov[exId];
  if (!c) return { st: "none" };
  if (typeof c === "string") return { st: "mirrored", set: c };
  return c;
}
function cxCovCounts(exercises) {
  const n = { mirrored: 0, generated: 0, skipped: 0, planned: 0, none: 0 };
  exercises.forEach(e => { const c = cxCovOf(e.id); n[c.st] = (n[c.st] || 0) + 1; });
  n.done = n.mirrored + n.generated + n.skipped;
  n.total = exercises.length;
  return n;
}
// The skeleton's sections that draw on a chapter.
function cxSectionsOfChapter(ch) { return CX.sections.filter(s => (s.book || []).some(b => b[0] === ch)); }

// ── 🎓 THE MOCKS, TWICE A MONTH (PLAN.md §10, Session 9) ─
// A mixed checkpoint across everything learned so far — every stage done,
// A1 to B1 (and the conversation units, once they're done): CX_MOCK.n
// questions, one rule each, typed where it can, a few of them production
// (build · translate · answer), easiest first. No hints of a lesson's
// sheet; every answer counts for its rule as in a review, a miss goes back
// to it — but not for the day's quests (course-ui.js: a mock is extra).
// Each mock's result is kept — the first attempt counts; after it a
// practice mock can be run any time (not kept).
//   Two a month (29 Nov 2026, my wish — one a month was too few), each
// named by its deadline: the Mid-month mock, due the 15th, and the
// End-of-month mock, due the month's last day. Each opens CX_MOCK.lead days
// before its deadline (the 8th · the 23rd of a 30-day month), a week to do
// it on time. Past its deadline it can still be done, late, until the next
// one opens; then it's missed. The very first opens the day three lessons
// are done when that's in a mock's week with CX_MOCK.minLeft days or more
// to go — else it waits for the next one to open.
//   S.course.mock (synced — sync-merge.js): { open: { key: day opened },
//   hist: { key: { d, r, n, by, late?, st: { stage: [right, asked] },
//   pr: [right, asked] (production), miss: [rules], min } } }; a key is
//   "YYYY-MM-a" (due the 15th) or "YYYY-MM-b" (due the month's end). The
//   monthly mocks of before ("YYYY-MM") go to the half they were taken in
//   (cxMockData).
// of: the mark a mock is out of · hear: hearings a recording has · x3: what a third
// one costs, in points · text: what's left of a recording's points once its text was read.
const CX_MOCK = { n: 20, prod: 6, mid: 15, lead: 7, minSecs: 3, minLeft: 3, of: 20, hear: 2, x3: 1, text: 0.5, notes: 3000 };
function cxMonthEnd(m) { const y = +m.slice(0, 4), mo = +m.slice(5, 7); return `${m}-${String(new Date(Date.UTC(y, mo, 0)).getUTCDate()).padStart(2, "0")}`; }
function cxMonthAfter(m) { const y = +m.slice(0, 4), mo = +m.slice(5, 7); return mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, "0")}`; }
function cxMonthBefore(m) { const y = +m.slice(0, 4), mo = +m.slice(5, 7); return mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, "0")}`; }
// A day as the course writes it: the app's own format in German; in French
// the learner's locale (es-MX: «18 ene 2027»).
function cxShortDate(d) {
  if (CX_FR) { const t = new Date(d + "T12:00"); return isNaN(t) ? d : t.toLocaleDateString(CXF.locale, { day: "numeric", month: "short", year: "numeric" }).replace(/\.(?= |$)/g, ""); }
  return typeof fmtShortDate === "function" ? fmtShortDate(d) : d;
}
function cxMonthName(m, long = true) { return new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 15).toLocaleDateString(CX_FR ? CXF.locale : "en-GB", { month: long ? "long" : "short" }); }
// A mock's deadline, the day it opens, the next one and the one before.
function cxMockBy(k) { const m = k.slice(0, 7); return k.endsWith("-a") ? `${m}-${String(CX_MOCK.mid).padStart(2, "0")}` : cxMonthEnd(m); }
function cxMockOpens(k) { return addDays(cxMockBy(k), -CX_MOCK.lead); }
function cxMockNextKey(k) { const m = k.slice(0, 7); return k.endsWith("-a") ? m + "-b" : cxMonthAfter(m) + "-a"; }
function cxMockPrevKey(k) { const m = k.slice(0, 7); return k.endsWith("-b") ? m + "-a" : cxMonthBefore(m) + "-b"; }
// The mock whose time a day is in: from the day it opens until the next one opens.
function cxMockKeyAt(day) {
  const m = day.slice(0, 7);
  return day >= cxMockOpens(m + "-b") ? m + "-b" : day >= cxMockOpens(m + "-a") ? m + "-a" : cxMonthBefore(m) + "-b";
}
// Its name: "Mid-December" · "End-of-December" — short (a column): "15 Dec" · "31 Dec".
function cxMockName(k, short = false) {
  if (!/^\d{4}-\d{2}-[ab]$/.test(String(k || ""))) return "";
  if (short) return `${+cxMockBy(k).slice(8, 10)} ${cxMonthName(k.slice(0, 7), false)}`;
  if (CX_FR) return `${k.endsWith("-a") ? "mediados" : "fin"} de ${cxMonthName(k.slice(0, 7))}`;
  return `${k.endsWith("-a") ? "Mid" : "End-of"}-${cxMonthName(k.slice(0, 7))}`;
}
// The mocks kept: { open, hist } — the monthly ones of before (key
// "YYYY-MM", also when a sync brings one from a device not updated yet) go
// to the half they were taken in (opened in, if never taken): up to the
// 15th the Mid-month mock, after it the End-of-month one. Idempotent.
function cxMockData() {
  const M = S.course && S.course.mock;
  if (!M || typeof M !== "object" || Array.isArray(M)) return { open: {}, hist: {} };
  ["open", "hist"].forEach(k => { if (!M[k] || typeof M[k] !== "object" || Array.isArray(M[k])) M[k] = {}; });
  const old = [...new Set([...Object.keys(M.open), ...Object.keys(M.hist)])].filter(k => /^\d{4}-\d{2}$/.test(k));
  old.forEach(m => {
    const h = M.hist[m], o = M.open[m];
    const day = h && typeof h.d === "string" ? h.d : typeof o === "string" ? o : m + "-01";
    const key = m + (day.slice(0, 7) === m && +day.slice(8, 10) <= CX_MOCK.mid ? "-a" : "-b");
    if (h && typeof h === "object" && (!M.hist[key] || String(h.d || "") < String(M.hist[key].d || ""))) M.hist[key] = h;
    if (typeof o === "string" && (!M.open[key] || o < M.open[key])) M.open[key] = o;
    delete M.hist[m]; delete M.open[m];
  });
  return M;
}
function cxMockStore() {
  migrateCourse();
  const C = S.course;
  if (!C.mock || typeof C.mock !== "object" || Array.isArray(C.mock)) C.mock = {};
  return cxMockData();
}
// Enough to make a mock of: three lessons done (their rules, their drills).
function cxMockReady() { if (CX_FR && !CXF.exam.mocks) return false; return cxOn() && cxMixSections().filter(s => s.prio !== "C").length >= CX_MOCK.minSecs; }
// The mock as it stands today — nothing saved (cxMockTouch keeps the day
// it opened). m: its key · by: its deadline · opens · next: the day the
// next one opens. st: off (not enough learned yet) · wait (the first one
// opens on `next`) · open · soon (due today or tomorrow) · late (past `by`,
// the next one not open yet) · done (taken: `res`).
function cxMockState(today = studyToday()) {
  const m = cxMockKeyAt(today), by = cxMockBy(m), base = { m, by, opens: cxMockOpens(m), next: cxMockOpens(cxMockNextKey(m)) };
  if (!cxOn()) return { st: "off", ...base, lessons: 0 };
  const M = cxMockData(), open = M.open, hist = M.hist;
  if (hist[m]) return { st: "done", ...base, res: hist[m] };
  if (cxMockRun(m)) base.run = cxMockStep(m); // (begun, stopped half-way: it carries on from there)
  if (!base.run && !cxMockReady()) return { st: "off", ...base, lessons: cxMixSections().filter(s => s.prio !== "C").length };
  let o = typeof open[m] === "string" ? open[m] : "";
  if (!o) {
    const before = Object.keys(hist).length > 0 || Object.keys(open).length > 0;
    // the very first: today, with its week still ahead — else the next one
    // (nor the one that was open the day the placement test put me past the first lessons)
    if (!before && (today > by || daysBetween(today, by) + 1 < CX_MOCK.minLeft || (S.placement && S.placement.mk === m && S.placement.n > (S.placement.un || 0)))) return { st: "wait", ...base };
    o = before ? base.opens : today;
  }
  const left = daysBetween(today, by);
  return { st: left < 0 ? "late" : left <= 1 ? "soon" : "open", ...base, open: o, left };
}
// The mock is due (open, due soon or late): it shows on Today until it's done.
function cxMockDue(today = studyToday()) { const s = cxMockState(today); return ["open", "soon", "late"].includes(s.st) ? s : null; }
// Keep the day the month's mock opened (its deadline counts from it).
function cxMockTouch(today = studyToday()) {
  cxMockSettle(today);
  const s = cxMockDue(today);
  if (!s) return s;
  const M = cxMockStore();
  if (M.open[s.m] !== s.open) { M.open[s.m] = s.open; saveState(); }
  return s;
}
// The mocks missed (opened, not taken before the next one opened), oldest first.
function cxMockMissed(today = studyToday()) {
  const M = cxMockData(), m = cxMockKeyAt(today);
  return Object.keys(M.open).filter(k => k < m && !M.hist[k]).sort();
}
// What a mock can ask: every item of the lessons done (and of the verb
// lessons done whose book exercises have their drills), but your own writing
// — and not the post-B1 bonus: the fide asks A1 to B1.
function cxMockPool() {
  const out = [];
  cxMixSections().filter(s => s.prio !== "C").forEach(s => s.sets.map(cxSet).filter(set => set && !set.gen).forEach(set => (set.items || []).forEach((item, i) => {
    const k = cxItemKind(set, item);
    if (k === "write" || k === "open") return;
    out.push({ set: set.id, i, item, sec: s.id, stage: s.stage, rule: (item.r || [])[0] || "", k });
  })));
  return out;
}
// A mock: n questions, one rule each, spread over the stages done by their
// share of the rules — the production ones first (CX_MOCK.prod), then typed
// ones where there are; then in order of difficulty (pick → type → build →
// produce), shuffled within each step.
function cxMockPlan(n = CX_MOCK.n) {
  const pool = shuffle(cxMockPool());
  if (!pool.length) return [];
  const out = [], used = new Set(), rules = new Set(), key = e => e.set + "#" + e.i;
  const take = e => { used.add(key(e)); if (e.rule) rules.add(e.rule); out.push({ ...e, mock: true }); };
  const free = e => !used.has(key(e)) && !rules.has(e.rule);
  const stages = [...new Set(pool.map(e => e.stage))].sort((a, b) => a - b);
  // (each stage's share: its rules among all the rules a mock can ask)
  const share = {}; stages.forEach(st => { share[st] = new Set(pool.filter(e => e.stage === st).map(e => e.rule)).size; });
  const all = stages.reduce((a, st) => a + share[st], 0) || 1;
  // (the conversation units — the oral test's scenes — never fewer than 3 once they're done)
  const quota = {}; stages.forEach(st => { quota[st] = Math.max(st === 3 ? 3 : 1, Math.round(n * share[st] / all)); });
  const have = st => out.filter(e => e.stage === st).length;
  // 1. production, round and round the stages
  for (let pass = 0; pass < CX_MOCK.prod && out.filter(e => CX_PRODUCTION.has(e.k)).length < Math.min(CX_MOCK.prod, n); pass++)
    for (const st of stages) {
      if (out.filter(e => CX_PRODUCTION.has(e.k)).length >= Math.min(CX_MOCK.prod, n)) break;
      const e = pool.find(x => x.stage === st && CX_PRODUCTION.has(x.k) && free(x));
      if (e) take(e);
    }
  // 2. each stage up to its share, typed where it can (the conversation units first: their 3 are kept)
  [...stages].sort((a, b) => (b === 3) - (a === 3) || a - b).forEach(st => {
    // (production has had its share: here the typed ones first — type, transform, order — then any)
    const mine = pool.filter(x => x.stage === st), typed = mine.filter(x => !CX_PRODUCTION.has(x.k) && (CX_LADDER[x.k] || 0) >= 1), other = mine.filter(x => !CX_PRODUCTION.has(x.k));
    for (const list of [typed, other, mine]) for (const e of list) { if (have(st) >= quota[st] || out.length >= n) break; if (free(e)) take(e); }
  });
  // 3. short (few stages, few rules): anything not asked yet, a new rule first
  for (const e of pool) { if (out.length >= n) break; if (free(e)) take(e); }
  for (const e of pool) { if (out.length >= n) break; if (!used.has(key(e))) take(e); }
  const lv = e => CX_LADDER[e.k] || 0;
  return out.slice(0, n).map(e => [e, Math.random()]).sort((a, b) => lv(a[0]) - lv(b[0]) || a[1] - b[1]).map(x => x[0]);
}
// A mock is over: its result (the first attempt) — or, for a practice
// mock, nothing kept. entries: the runner's (each { stage, k, ok, first,
// res }). → the result, with its key (m).
// opts.ls: its recordings, submitted (cxMockListenRows) — then the mark is out of 20
// over all its questions, what the extra help cost taken off (cxMockScore).
function cxMockResult(entries, opts = {}) {
  const today = studyToday();
  // (the mock it was started as: one begun the evening before the next opens and finished after the day's end is still that one's)
  let st = cxMockState(today);
  if (opts.m && opts.m !== st.m) { const M0 = cxMockData(); st = !M0.hist[opts.m] && M0.open[opts.m] ? { st: "late", m: opts.m, open: M0.open[opts.m], by: opts.by || today } : { st: "done", m: opts.m }; }
  const first = (entries || []).filter(e => e.first);
  const right = first.filter(e => e.ok).length;
  const by = {};
  first.forEach(e => { const k = String(e.stage); by[k] = by[k] || [0, 0]; by[k][1]++; if (e.ok) by[k][0]++; });
  const prod = first.filter(e => CX_PRODUCTION.has(e.k));
  const miss = [...new Set(first.filter(e => !e.ok).map(e => (e.res && e.res.rule) || e.rule).filter(Boolean))].slice(0, 20);
  const rec = { d: opts.d || today, r: right, n: first.length, by: st.by || today, st: by, pr: [prod.filter(e => e.ok).length, prod.length], miss };
  if (opts.d ? opts.d > rec.by : st.st === "late") rec.late = 1;
  if (opts.min) rec.min = opts.min;
  if (opts.ls) {
    rec.ls = opts.ls;
    rec.s = cxMockScore(rec).s;
    if (opts.z) rec.z = 1;           // (the next mock opened before its listening was done: 0 for it)
    if (opts.sit > 1) rec.sit = opts.sit;
    // (what I got wrong, to see it again: [set, question, what I answered])
    rec.mq = first.filter(e => !e.ok && e.set).map(e => [e.set, e.i, String(e.given || "").slice(0, 120)]);
    // (French: the DELF's reading still comes after it, with a score of its own — course-read.js)
    if (CX_FR) rec.t = 1;
  }
  const practice = !!opts.practice || !["open", "soon", "late"].includes(st.st);
  if (typeof logEvent === "function") {
    const ls = rec.ls || [], sum = k => ls.reduce((a, l) => a + (+l[k] || 0), 0);
    logEvent("cx_mock", { right, n: first.length, practice, late: !!rec.late, m: st.m || "", ...(ls.length ? { s: rec.s, lr: sum("r"), ln: sum("t"), h: sum("h"), x3: sum("x3"), tx: sum("tx"), notes: ls.reduce((a, l) => a + (l.nt || "").length, 0), min: rec.min || 0, sit: rec.sit || 1, z: rec.z || 0 } : {}) });
  }
  if (practice) return { ...rec, practice: true, m: st.m };
  const M = cxMockStore();
  if (!M.hist[st.m]) { M.hist[st.m] = rec; if (!M.open[st.m]) M.open[st.m] = st.open || today; }
  saveState();
  return { ...rec, m: st.m };
}
// The weakest part of a mock: the stage with the lowest share right (two
// questions or more), or null.
function cxMockWeakest(res) {
  const rows = Object.entries((res && res.st) || {}).filter(([, v]) => v[1] >= 2).map(([k, v]) => ({ stage: +k, r: v[0], n: v[1], p: v[0] / v[1] }));
  if (!rows.length) return null;
  rows.sort((a, b) => a.p - b.p || b.n - a.n);
  return rows[0].p < 1 ? rows[0] : null;
}
// The mark, out of 20, to one decimal: every question weighs the same — the 20
// questions and the recordings' (A2: 20 + 5 = 25, B1: 20 + 10 = 30) —, then what the
// help cost: the text read halves that recording's points, a third hearing takes one
// point off them. Both used: both are paid. A recording never goes below 0, so help
// never touches the 20 questions' points.
// → { s, q: the questions' points, parts: [{ full, pts, x3, tx }], cost }
function cxMockScore(res) {
  const L = (res && res.ls) || [], N = (res ? res.n || 0 : 0) + L.reduce((a, l) => a + (l.t || 0), 0);
  if (!N) return { s: 0, q: 0, parts: [], cost: 0 };
  const u = CX_MOCK.of / N, one = x => Math.round(x * 10) / 10;
  const parts = L.map(l => {
    const full = (l.r || 0) * u, half = l.tx ? full * CX_MOCK.text : full, pts = l.x3 ? Math.max(0, half - CX_MOCK.x3) : half;
    return { full, pts, tx: full - half, x3: half - pts };
  });
  const q = (res.r || 0) * u, sum = parts.reduce((a, p) => a + p.pts, 0);
  return { s: one(q + sum), q: one(q), parts, cost: one(parts.reduce((a, p) => a + p.full - p.pts, 0)) };
}
// A mock's mark out of 20 (one done before the listening counted: its 20 questions alone).
function cxMockMark(res) { return !res || !res.n ? null : typeof res.s === "number" ? res.s : Math.round(res.r / res.n * CX_MOCK.of * 10) / 10; }
function cxMockPct(res) { return !res || !res.n ? null : typeof res.s === "number" ? Math.round(res.s / CX_MOCK.of * 100) : Math.round(res.r / res.n * 100); }

// Its listening in a few words, for the logs: "4/5, 2 hearings" · "7/10, 5 hearings, a third hearing −1".
function cxMockHeard(res) {
  const L = res.ls || [], sum = k => L.reduce((a, l) => a + (+l[k] || 0), 0), n = sum("h"), x3 = sum("x3"), tx = sum("tx");
  return `${sum("r")}/${sum("t")}, ${n} hearing${n === 1 ? "" : "s"}${x3 ? `, third hearing ×${x3} (−1 each)` : ""}${tx ? `, text read ×${tx} (half points)` : ""}${res.z ? ", not finished in time" : ""}`;
}

// ── A MOCK UNDER WAY ──────────────────────────
// A mock can be stopped at any point and carried on later, here or on another
// device: S.course.mock.run[its key] is saved after every answer —
//   { d: its last day, q: [[set, question]…], a: [[1 | 0, rule missed, my answer]…],
//     rp: missed ones asked again so far, ms: time spent, sit: sittings,
//     ls: [{ id, ord, sel, h, cut, x3, tx, nt, ms, done }…], once its questions are done }
// ls: h hearings started · cut: the line a hearing was cut at (it goes on from
// there: leaving, a call or a reload never costs one) · x3 / tx: the help paid
// for · nt: my notes. No mark before the listening is done; when the next mock
// opens first, the listening counts 0 (cxMockSettle) — and a mock whose 20
// questions weren't finished is a missed one, as always.
function cxMockRun(m) {
  const R = cxMockData().run, r = R && typeof R === "object" && !Array.isArray(R) ? R[m] : null;
  return r && Array.isArray(r.q) && r.q.length && Array.isArray(r.a) ? r : null;
}
function cxMockRunPut(m, run) {
  const M = cxMockStore();
  if (M.hist[m]) return null;
  if (!M.run || typeof M.run !== "object" || Array.isArray(M.run)) M.run = {};
  run.d = studyToday();
  run.at = Date.now();
  M.run[m] = run;
  saveState();
  return run;
}
function cxMockRunDrop(m) { const M = cxMockData(); if (M.run && M.run[m]) { delete M.run[m]; if (!Object.keys(M.run).length) delete M.run; } }
// Where a mock under way stands: { part: "q", n: questions answered, of } · { part: "ls", n: recordings done, of }.
function cxMockStep(m) {
  const r = cxMockRun(m);
  if (!r) return null;
  if (r.a.length < r.q.length) return { part: "q", n: r.a.length, of: r.q.length };
  return { part: "ls", n: (r.ls || []).filter(l => l.done).length, of: (r.ls || []).length || cxMockListenPick().length };
}
// Its questions as the runner takes them (course-ui.js cxRun), the ones answered marked. A
// question the course no longer has (an update in between) gives way to another one.
function cxMockRunList(run) {
  const out = [], one = (set, i) => {
    const S0 = cxSet(set), item = S0 && (S0.items || [])[i], sec = S0 && cxSection(S0.sec);
    return item && sec ? { set, i, item, sec: sec.id, stage: sec.stage, rule: (item.r || [])[0] || "", k: cxItemKind(S0, item), mock: true } : null;
  };
  let spare = null;
  run.q.forEach(([set, i], j) => {
    let e = one(set, i);
    if (!e) {
      if (!spare) spare = cxMockPlan(CX_MOCK.n * 2).filter(x => !run.q.some(q => q[0] === x.set && q[1] === x.i));
      e = spare.shift();
      if (!e) return;
      run.q[j] = [e.set, e.i];
    }
    const a = run.a[j];
    if (a) { e.ok = !!a[0]; e.given = a[2] || ""; e.res = a[1] ? { rule: a[1] } : {}; }
    out.push(e);
  });
  return out;
}
// The recordings a mock ends with: one at A1/A2, two at B1, five questions each.
function cxMockListenPick() { return typeof cxrMockListen === "function" ? cxrMockListen() : []; }
// The questions are done: its recordings, chosen once.
function cxMockListenRows(m) {
  const run = cxMockRun(m);
  if (!run) return null;
  if (!Array.isArray(run.ls)) {
    run.ls = cxMockListenPick().map(t => ({ id: t.id, ord: t.q.map(q => cxrOrder(q.o)), sel: t.q.map(() => null), h: 0, nt: "", ms: 0 }));
    cxMockRunPut(m, run);
  }
  return run.ls;
}
// The mock is over: its mark, kept (the first try of each mock). z: what isn't done counts 0.
function cxMockFinish(m, z = false) {
  const run = cxMockRun(m);
  if (!run) return null;
  const list = cxMockRunList(run).map((e, j) => ({ ...e, first: true, ok: !!e.ok, j })).filter(e => e.j < run.a.length);
  const rows = (z && !Array.isArray(run.ls) ? cxMockListenPick().map(t => ({ id: t.id, sel: [] })) : run.ls || []).map(l => {
    const t = typeof CXR !== "undefined" && CXR.byId[l.id], of = t ? t.q.length : (l.sel || []).length;
    const sel = l.done ? (l.sel || []).slice(0, of) : [];
    const row = { id: l.id, r: sel.filter(x => x === 0).length, t: of, h: l.h || 0, sel };
    if (l.x3) row.x3 = 1;
    if (l.tx) row.tx = 1;
    if (l.nt) row.nt = String(l.nt).slice(0, CX_MOCK.notes);
    if (l.ms) row.min = Math.max(1, Math.round(l.ms / 60000));
    return row;
  }).filter(l => l.t);
  const ms = (run.ms || 0) + (run.ls || []).reduce((a, l) => a + (l.ms || 0), 0);
  const rec = cxMockResult(list, { m, by: cxMockBy(m), d: run.d, min: Math.max(1, Math.round(ms / 60000)), ls: rows, sit: run.sit || 1, z });
  // (a recording heard here is one done: 📖 Read and listen shows it, no mock asks it again)
  if (!rec.practice) rows.forEach(l => { if (l.sel.length && typeof cxrKeep === "function") cxrKeep(l.id, l.r, l.t); });
  cxMockRunDrop(m);
  saveState();
  return rec;
}
// Mocks left half-way whose time is over (the next one has opened).
function cxMockSettle(today = studyToday()) {
  const M = cxMockData();
  if (!M.run || typeof M.run !== "object") return;
  const now = cxMockKeyAt(today);
  Object.keys(M.run).sort().forEach(m => {
    if (M.hist[m] || !cxMockRun(m)) { cxMockRunDrop(m); saveState(); }
    else if (m < now) {
      const st = cxMockStep(m);
      if (st.part === "ls") cxMockFinish(m, true); else { cxMockRunDrop(m); saveState(); }
    }
  });
}
// The mocks taken, oldest first: [{ m, ...result }], the missed ones among them (missed: true).
function cxMockHistory(today = studyToday()) {
  const M = cxMockData();
  const rows = Object.entries(M.hist).map(([m, h]) => ({ m, ...h }));
  cxMockMissed(today).forEach(m => rows.push({ m, missed: true }));
  return rows.sort((a, b) => (a.m < b.m ? -1 : a.m > b.m ? 1 : 0));
}

// ── THE MOCK'S TEXT (French: DELF B1's written production) ──
// After the 20 questions, one text to write: a prompt of the journal at my
// level — B1's asks 160 words, as the DELF does. It's an ordinary journal
// entry (saved, synced and corrected like the others) that says which mock it
// belongs to (m) and what I ticked on its checklist (k: [1, 0, …]) — never
// scored, never part of the mock's result. German: none (the fide's writing is A1–A2).
function cxMockHasText() { return !!(CX_FR && CXF.exam.text); }
// A mock's text, once written (the first one, should two devices write one each).
function cxMockText(m) { return cxMockHasText() && m ? cxJournalList().find(e => e.m === m) || null : null; }
// The prompt a mock gives: at my level, never written first; the same one until it's written.
function cxMockTextPrompt() {
  const lv = cxLevel(), used = new Set(cxJournalList().map(e => e.p)), ids = cxJournalPool("", lv);
  return cxJournalPrompt(ids.find(id => !used.has(id)) || ids[0]) || cxJournalPick(0);
}
// Is a text still to write for the mock done? { m, p } — until the next mock opens.
function cxMockTextDue(today = studyToday()) {
  if (!cxMockHasText()) return null;
  const s = cxMockState(today);
  if (s.st !== "done" || cxMockText(s.m)) return null;
  const p = cxMockTextPrompt();
  return p ? { m: s.m, p } : null;
}
function cxMockChecks(p) { return CXF.exam.text[p && p.lv] || CXF.exam.text.B1; }
// For the logs: which mock a text belongs to, and what I ticked on its checklist.
function cxMockTextNote(e) { return e && e.m ? `, the text of the ${cxMockName(e.m) || e.m} mock${Array.isArray(e.k) ? `, my own checklist ${e.k.filter(Boolean).length}/${e.k.length}` : ""}` : ""; }
// The text saved is this mock's; a line of its checklist ticked or not.
function cxMockTextKeep(e, m) { if (e && m && !cxMockText(m)) { e.m = m; e.k = cxMockChecks(cxJournalPrompt(e.p)).map(() => 0); saveState(); } return e; }
function cxMockTextTick(id, i) {
  const e = cxJournalList().find(x => x.id === id);
  if (!e || !Array.isArray(e.k) || !(i in e.k)) return null;
  e.k[i] = e.k[i] ? 0 : 1;
  saveState();
  return e;
}

// ── 🎓 READINESS (the Exam screen's hint) ────
// Where I stand for the fide test on the finish date: the course's pace
// (the lesson clock), the rules learned, the words (the word planner's own
// status), the conversation units, and the last mock. One verdict — green
// on course · amber keep an eye on it · red behind — and the one thing that
// would help most, in plain words. Never more than the numbers say.
function cxReadiness(today = studyToday()) {
  if (!cxOn()) return null;
  migrateCourse();
  const P = cxPlanner(today);
  const paced = CX.sections.filter(s => s.prio !== "C");
  const lessons = { done: paced.filter(s => cxSecDone(s.id)).length, total: paced.length };
  const ruleIds = Object.keys(CX.rules).filter(r => { const s = cxSection(CX.rules[r].sec); return s && s.prio !== "C"; });
  const rules = { learned: ruleIds.filter(cxRuleLearned).length, started: ruleIds.filter(r => (cxRuleWS(r) || {}).st).length, total: ruleIds.length };
  let words = null;
  try {
    if (typeof pathScan === "function") {
      const scan = pathScan(), ds = typeof pathDeadlineStatus === "function" ? pathDeadlineStatus(scan, today) : { ok: true, eta: "" };
      words = { known: scan.known, total: scan.total, met: scan.met, ok: ds.ok !== false, eta: ds.eta || "" };
    }
  } catch (e) {}
  const talkSecs = CX.sections.filter(s => s.kind === "scenario"), talk = { done: talkSecs.filter(s => cxSecDone(s.id)).length, total: talkSecs.length };
  const hist = cxMockHistory(today).filter(h => !h.missed), last = hist[hist.length - 1] || null, prev = hist[hist.length - 2] || null;
  const mock = { last, before: prev, pct: cxMockPct(last), prev: cxMockPct(prev), count: hist.length, weak: cxMockWeakest(last), missed: cxMockMissed(today).length };
  const deadline = typeof pathDeadlineOn === "function" && pathDeadlineOn() ? S.path.deadline : "";
  const days = deadline ? daysBetween(today, deadline) : null;
  // The verdict, and the one thing to say.
  const red = [], amber = [];
  if (P.status === "red") red.push("lessons");
  else if (P.status === "amber") amber.push("lessons");
  if (words && !words.ok) red.push("words");
  if (mock.pct !== null) { if (mock.pct < 60) red.push("mock"); else if (mock.pct < 80) amber.push("mock"); }
  if (mock.missed && !red.length) amber.push("missed");
  const level = !deadline ? "none" : red.length ? "red" : amber.length ? "amber" : lessons.done + (mock.count ? 1 : 0) === 0 ? "start" : "green";
  const weakName = mock.weak ? [(cxStage(mock.weak.stage) || {}).sign, (cxStage(mock.weak.stage) || {}).name].filter(Boolean).join(" · ") : "";
  const fd = d => cxShortDate(d);
  const date = deadline ? fd(deadline) : "", mark = mock.last ? String(cxMockMark(mock.last)).replace(".", CX_FR ? "," : ".") : "";
  let title = "", hint = "";
  if (level === "none") { title = cxT("No exam date yet"); hint = cxT("Set your finish date in ⚙️ Study plan: the countdown, the pace and the mocks all follow it."); }
  else if (level === "start") { title = cxT("Just starting"); hint = cxT("Your first mock opens once three lessons are done. Until then, the daily hour does the work — for {0}.", date); }
  else if (level === "green") { title = cxT("On course for {0}", date); hint = mock.pct !== null ? cxT("Your last mock: {0} out of 20. Keep the daily hour and your weekly conversations — that is what the oral test rewards.", mark) : cxT("Lessons and words are on pace. Keep the daily hour and your weekly conversations — that is what the oral test rewards."); }
  else if (red.includes("words")) { title = cxT("The words are behind"); hint = cxT("At the fastest pace, your words would be Known by {0} — after {1}. Short sessions every day help more than long ones now.", fd(words.eta), date); }
  else if (red.includes("lessons")) { title = cxT("The lessons are behind"); hint = cxT("Some days bring a second sheet now, so the course still ends before {0}. Coming every day keeps it there.", date); }
  else if (red.includes("mock")) { title = cxT("Your last mock was hard"); hint = cxT("{0} out of 20{1}. The rules you missed come first in your reviews; the next mock will show the difference.", mark, weakName ? cxT(" — the weakest part: {0}", weakName) : ""); }
  else if (amber.includes("mock")) { title = cxT("Nearly there"); hint = cxT("Your last mock: {0} out of 20{1}. Its missed rules come first in your reviews. 16 is the mark to aim for.", mark, weakName ? cxT(" — the weakest part: {0}", weakName) : ""); }
  else if (amber.includes("lessons")) { title = cxT("Tight but on course"); hint = cxT("The lessons come back to back to finish before {0}. Studying every day keeps the date.", date); }
  else { title = cxT("A mock was missed"); hint = cxT("A mock went by without being done. The next one shows where you stand — do it before its deadline."); }
  return { level, title, hint, deadline, days, lessons, rules, words, talk, mock, planner: P.status };
}

// ── THE WRITING JOURNAL ───────────────────────
// Free writing on a situation, at least N words; saved as it is (never
// graded here — "always done"), for a tutor to correct from the learning
// log. My level follows the course: the level of the next section.
const CX_JOURNAL_MIN = { A1: 30, A2: 60, B1: 90 }; // (a prompt's level when the ramp has none)
// The writing plan (28 Nov 2026, my wish — the same topics every day had
// worn me out): three texts a week (Monday to Sunday), never two days in a
// row; a writing day skipped simply waits for the next day. Its topics
// never repeat (writing-bank.js, my level first: cxWritePick), and the
// words asked grow 5 at a time with the texts of a level:
//   [from, to, texts before each +5] — A1 30 → 35, A2 40 → 65, B1 70 → 90.
const CX_WRITE_WEEK = 3;
const CX_WRITE_GAP = 2;       // days at least from one text to the next
const CX_WRITE_RAMP = { A1: [30, 35, 6], A2: [40, 65, 10], B1: [70, 90, 10] };
const CX_JOURNAL_LEN = 4000;  // characters kept of one text (the box takes no more: nothing is cut unseen)
// Every text is kept, never dropped: S.writing = { year: [entry] }, one
// cloud doc a year (sync.js). (The first build kept them in S.learn.wr:
// moved here, also when an older copy of the app syncs some back.)
function cxWritingStore() {
  if (!S.writing || typeof S.writing !== "object" || Array.isArray(S.writing)) S.writing = {};
  const old = S.learn && Array.isArray(S.learn.wr) ? S.learn.wr : null;
  if (old) {
    old.forEach(e => {
      if (!e || !e.id || !e.d) return;
      const y = String(e.d).slice(0, 4), list = S.writing[y] || (S.writing[y] = []);
      const had = list.find(x => x.id === e.id);
      if (!had) list.push(e); else if (e.c && !had.c) had.c = e.c;
    });
    delete S.learn.wr;
    Object.values(S.writing).forEach(l => l.sort((a, b) => String(a.d).localeCompare(String(b.d))));
  }
  return S.writing;
}
// All my texts, oldest first — without the ones I deleted (in the Hub:
// js/hub-summary.js hubApplyMarks). A deleted text stays as a tombstone
// { id, d, p, x: day, t: "" } so another device's copy can't bring it
// back (sync-merge.js syncWritingUnion); nothing here counts it.
function cxJournalList() {
  return cxJournalAll().filter(e => e && !e.x);
}
// Every entry, tombstones included (only for applying deletes).
function cxJournalAll() {
  const W = cxWritingStore();
  return Object.keys(W).sort().flatMap(y => Array.isArray(W[y]) ? W[y] : []);
}
function cxLevel() {
  const next = cxNextSections(1)[0] || [...CX.sections].reverse().find(s => s.built && cxSecDone(s.id));
  const lv = next && next.level;
  // (a C1 bonus lesson next is no reason to go back to A1's texts)
  if (lv !== "B1" && lv !== "B2" && lv !== "C1") return lv === "A2" ? "A2" : "A1";
  // B1 begins once A2's lessons are done: one B1 lesson that comes early (the strong
  // Präteritum, in the middle of A2) doesn't make everything B1. (A lesson put off
  // because I'm behind — cxGivesWay — doesn't hold it back.)
  const late = cxLate();
  return CX.sections.some(s => s.built && (s.level === "A1" || s.level === "A2") && !cxSecDone(s.id) && !cxGivesWay(s, late)) ? "A2" : "B1";
}
// The words a text asks: the level's ramp by the plan's texts of that
// level written so far (cxWriteDone) — a prompt's own min first.
function cxJournalMin(p) {
  if (p && p.min) return p.min;
  if (CX_FR) return CXF.journalMin[p && p.lv] || CXF.journalMin.A1;
  const r = p && CX_WRITE_RAMP[p.lv];
  if (!r) return (p && CX_JOURNAL_MIN[p.lv]) || 30;
  return Math.min(r[1], r[0] + 5 * Math.floor(cxWriteDone(p.lv) / r[2]));
}
// The plan's texts written at a level (its topics: writing-bank.js).
function cxWriteDone(lv) {
  const ids = new Set(CX.wbank.filter(p => p.lv === lv).map(p => p.id));
  return cxJournalList().filter(e => ids.has(e.p)).length;
}
// French: every topic of a level — the lessons' own prompts (writing.js), then
// the bank's (fr/writing-bank.js) —, and those not written yet that are open to me.
function cxfTopics(lv) { return [...CX.journal, ...CX.wbank].filter(p => p.lv === lv); }
function cxfNewTopics(lv) {
  const used = new Set(cxJournalList().map(e => e.p));
  const l = cxfTopics(lv).filter(p => !used.has(p.id) && (!p.sec || cxSecDone(p.sec)));
  return [...l.filter(p => p.sec), ...l.filter(p => !p.sec)];
}
// The days I wrote a text (not a drill's "write your own"), oldest first.
function cxWriteDays() { return cxJournalList().filter(e => !/^drill:/.test(e.p)).map(e => e.d).sort(); }
// The Monday of a day's week.
function cxWeekStart(d) { const wd = new Date(Date.parse(String(d).slice(0, 10) + "T12:00:00Z")).getUTCDay(); return addDays(d, -((wd + 6) % 7)); }
// Is a writing day due on day d (today by default)? Nothing written that
// day, none the day before, fewer than three this week.
function cxWriteDue(d = studyToday(), days = cxWriteDays()) {
  const before = days.filter(x => x <= d);
  if (before.includes(d)) return false;
  const last = before[before.length - 1];
  if (last && daysBetween(last, d) < CX_WRITE_GAP) return false;
  return cxWriteWeek(d, days) < CX_WRITE_WEEK;
}
// ── THE DAY'S BIG EXERCISE ──
// One a day, five a week: three texts to write and two with questions — one to read, one
// to listen to (course-read.js) — turn and turn about: write, text, write, text, write. A
// day skipped moves the rest along, never two on one day; the week (Monday to Sunday)
// starts again with writing. Like the writing it's part of the day: Today asks it until
// it's done, and one done from 🧩 Practise or ✍️ Writing counts as the day's.
const CX_TEXT_WEEK = 2;
function cxTextDays() { return typeof cxrDays === "function" ? Object.keys(cxrDays()).sort() : []; }
function cxTextWeek(d = studyToday(), days = cxTextDays()) { return cxWriteWeek(d, days); }
// Is there anything to give, of each kind?
function cxBigCan() { return { write: !!cxJournalPick(), text: typeof cxrTodayPick === "function" && !!cxrTodayPick() }; }
// → "write" · "text" · "" (done, or the week's five are)
function cxBigDue(d = studyToday(), wdays = cxWriteDays(), tdays = cxTextDays(), can = cxBigCan()) {
  if (wdays.includes(d) || tdays.includes(d)) return "";
  const w = can.write && cxWriteDue(d, wdays), t = can.text && cxTextWeek(d, tdays) < CX_TEXT_WEEK;
  if (!w || !t) return w ? "write" : t ? "text" : "";
  const mon = cxWeekStart(d), last = l => l.filter(x => x >= mon && x < d).sort().pop() || "";
  return last(wdays) > last(tdays) ? "text" : "write";
}
// The next day each comes, if the ones before it are done (today's too), or "".
function cxBigNextDay(kind) {
  const today = studyToday(), w = cxWriteDays().slice(), t = cxTextDays().slice(), can = cxBigCan();
  for (let i = 0; i < 14; i++) { const d = addDays(today, i), k = cxBigDue(d, w, t, can); if (k === kind) return d; if (k) (k === "write" ? w : t).push(d); }
  return "";
}
// Texts written in day d's week (up to d).
function cxWriteWeek(d = studyToday(), days = cxWriteDays()) { const mon = cxWeekStart(d); return days.filter(x => x >= mon && x <= d).length; }
// The plan's topics not written yet, my level first, then the levels above,
// then below (a level's own order) — never one already written.
function cxWritePick() {
  if (!CX.wbank.length) return [];
  const used = new Set(cxJournalList().map(e => e.p)), order = ["A1", "A2", "B1"], top = order.indexOf(cxLevel());
  const lvs = [...order.slice(top), ...order.slice(0, top).reverse()];
  return lvs.flatMap(lv => CX.wbank.filter(p => p.lv === lv && !used.has(p.id)));
}
// Where a plan topic stands in its level: [n, of].
// (French: how many of its level I've written, and this one.)
function cxWritePos(p) {
  if (CX_FR) { const l = cxfTopics(p.lv), used = new Set(cxJournalList().map(e => e.p)), n = l.filter(q => used.has(q.id)).length; return [Math.min(l.length, n + (used.has(p.id) ? 0 : 1)), l.length]; }
  const lv = CX.wbank.filter(q => q.lv === p.lv); return [lv.findIndex(q => q.id === p.id) + 1, lv.length];
}
function cxWordCount(t) { return (String(t || "").match(/[\p{L}\p{N}]+(?:[-'’.][\p{L}\p{N}]+)*/gu) || []).length; }
// The prompts open to me: my level and below, a section's once it's done.
// skip: offer the next one instead ("another topic").
function cxJournalPick(skip = 0) {
  // The writing plan's topics first (never one written before)…
  // (French: a done lesson's prompt before them, then the levels below, then above)
  const lvs = ["A1", "A2", "B1"], at = lvs.indexOf(cxLevel());
  const plan = CX_FR ? [...lvs.slice(0, at + 1).reverse(), ...lvs.slice(at + 1)].flatMap(cxfNewTopics) : cxWritePick();
  if (plan.length) return plan[skip % plan.length];
  // …and once they're all written, the older prompts as before.
  if (!CX.journal.length) return null;
  const order = ["A1", "A2", "B1"], top = order.indexOf(cxLevel());
  const open = CX.journal.filter(p => order.indexOf(p.lv) <= top && (!p.sec || cxSecDone(p.sec)));
  if (!open.length) return null;
  const last = {};
  cxJournalList().forEach(e => { if (!last[e.p] || e.d > last[e.p]) last[e.p] = e.d; });
  // Never written first — my own level, then a done section's prompt —
  // then the one written longest ago.
  const rank = p => [last[p.id] ? 1 : 0, p.lv === order[top] ? 0 : 1, p.sec ? 0 : 1, last[p.id] || ""];
  const sorted = open.map((p, i) => ({ p, i, k: rank(p) })).sort((a, b) => {
    for (let j = 0; j < 4; j++) if (a.k[j] !== b.k[j]) return a.k[j] < b.k[j] ? -1 : 1;
    return a.i - b.i;
  });
  return sorted[skip % sorted.length].p;
}
// q: the task, for a text that isn't one of the journal's prompts (a
// drill's "write your own").
function cxJournalSave(promptId, text, q = "") {
  const t = String(text || "").trim().slice(0, CX_JOURNAL_LEN), w = cxWordCount(t);
  if (!w) return null;
  const W = cxWritingStore(), d = studyToday(), y = d.slice(0, 4);
  const e = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), d, p: promptId, t, w, ...(q ? { q: String(q).replace(/\*\*/g, "").slice(0, 200) } : {}) };
  (W[y] || (W[y] = [])).push(e);
  if (typeof logEvent === "function") logEvent("cx_write", { w, p: promptId });
  saveState();
  return e;
}
// Corrected with the tutor: it moves to the log's "corrected" list (kept).
function cxJournalMark(id, on = true) {
  const e = cxJournalList().find(x => x.id === id);
  if (!e) return;
  if (on) e.c = studyToday(); else delete e.c;
  saveState();
}
// A theme's own task at a level ("th.<theme>.<level>") when no prompt of
// the theme is written for that level.
function cxJournalPrompt(id) {
  const p = CX.journal.find(x => x.id === id) || CX.wbank.find(x => x.id === id);
  if (p) return p;
  const m = /^th\.([a-z]+)\.(A1|A2|B1)$/.exec(String(id || "")), t = m && cxJournalTheme(m[1]);
  return t && t[m[2]] ? { id, lv: m[2], th: t.id, de: t.de, t: t[m[2]] } : null;
}
function cxJournalTheme(id) { return CX.themes.find(t => t.id === id) || null; }
// What I can write at a level, on a theme ("" = any): its prompts open to
// me, never written first, then a done section's, then the oldest
// written; a theme without one at that level gives its own task.
function cxJournalPool(th, lv) {
  const last = {};
  cxJournalList().forEach(e => { if (!last[e.p] || e.d > last[e.p]) last[e.p] = e.d; });
  const rank = p => [last[p.id] ? 1 : 0, p.sec ? 0 : 1, last[p.id] || ""];
  // (French: the bank's topics have a theme too, and come after the lessons' prompts)
  const open = (CX_FR ? cxfTopics(lv) : CX.journal).filter(p => p.lv === lv && (!th || p.th === th) && (!p.sec || cxSecDone(p.sec)));
  const ids = open.map((p, i) => ({ p, i, k: rank(p) })).sort((a, b) => {
    for (let j = 0; j < 3; j++) if (a.k[j] !== b.k[j]) return a.k[j] < b.k[j] ? -1 : 1;
    return a.i - b.i;
  }).map(o => o.p.id);
  if (!ids.length && cxJournalPrompt(`th.${th || "free"}.${lv}`)) ids.push(`th.${th || "free"}.${lv}`);
  // 🎲 Surprise me: the plan's topics of that level not written yet first
  if (!th && !CX_FR) { const used = new Set(Object.keys(last)); return [...CX.wbank.filter(p => p.lv === lv && !used.has(p.id)).map(p => p.id), ...ids]; }
  return ids;
}
// A text's short name: its prompt's title, or its drill's section.
function cxJournalTitle(e) {
  const p = cxJournalPrompt(e.p);
  if (p) return p.de;
  const set = /^drill:/.test(e.p) && cxSet(e.p.slice(6).split("#")[0]), sec = set && cxSection(set.sec);
  return sec ? sec.title : e.p;
}

// ── LOGS ──────────────────────────────────────
// For the learning log (a tutor reads it, so in English).
function cxLearnLines() {
  if (!cxOn() || !S.course) return [];
  const out = [``, `## GRAMMAR COURSE (sections · rules in review)`];
  const done = CX.sections.filter(s => s.built && s.sheets.length && cxSecDone(s.id)).map(s => { const st = cxSecState(s.id) || {}; return `${s.title}${st.sh ? ` (quiz ${st.sh}%)` : st.to !== undefined ? ` (tested out ${st.to}%)` : ""}`; });
  out.push(`Sections done: ${done.join(" · ") || "none yet"}`);
  const rules = Object.values(CX.rules).map(r => ({ r, ws: cxRuleWS(r.id) })).filter(o => o.ws && o.ws.st);
  if (rules.length) out.push(`Rules in my reviews: ` + rules.map(o => `${o.r.title} ${tierOfStage(o.ws.st).icon}${o.ws.rp ? "🩹" : o.ws.fl || o.ws.lrn ? "⚠️" : ""} ${o.ws.correct || 0}✓/${o.ws.wrong || 0}✗`).join(" · "));
  const weak = rules.filter(o => (o.ws.wrong || 0) >= 2 && (o.ws.wrong || 0) * 2 >= (o.ws.correct || 0));
  if (weak.length) out.push(`Grammar rules I slip on — please practise them with me: ${weak.map(o => `${o.r.title} (“${o.r.text.replace(/\*\*|~~/g, "").slice(0, 80)}”)`).join(" · ")}`);
  // 🎓 the mocks (two a month): each one's score, its weakest part, the rules it missed
  const mocks = cxMockHistory();
  if (mocks.length) out.push(`Mocks (🎓 Exam, two a month): ` + mocks.map(h => h.missed ? `${cxMockName(h.m) || h.m} missed` : `${cxMockName(h.m) || h.m} ${h.ls && h.ls.length ? `${h.s}/20 (questions ${h.r}/${h.n}, listening ${cxMockHeard(h)}` : `${cxMockPct(h)}% (grammar only: ${h.r}/${h.n}`}${h.pr && h.pr[1] ? `, production ${h.pr[0]}/${h.pr[1]}` : ""}${h.late ? ", late" : ""}${(h.miss || []).length ? `; missed: ${h.miss.map(r => (cxRule(r) || cxRuleView(r) || { title: r }).title).join(", ")}` : ""})`).join(" · "));
  // (what I didn't understand in their recordings: the question, what I answered, the right answer)
  const ears = mocks.filter(h => h.ls).slice(-3).flatMap(h => h.ls.map(l => { const t = typeof CXR !== "undefined" && CXR.byId[l.id];
    const w = t ? t.q.map((q, i) => l.sel.length && l.sel[i] !== 0 ? `${q.q} "${q.o[l.sel[i]]}" → ${q.o[0]}` : "").filter(Boolean) : [];
    return w.length ? `"${t.title}" (${t.lv}): ${w.join(" | ")}` : ""; })).filter(Boolean);
  if (ears.length) out.push(`Mock listening questions I got wrong (what I answered → right): ${ears.join(" · ")}`);
  out.push(...cxJournalLines());
  const miss = rules.filter(o => (o.ws.mh || []).length);
  if (miss.length) {
    out.push(`Course sentences I got wrong (rule: what I wrote → right):`);
    miss.forEach(o => out.push(`${o.r.title}: ` + o.ws.mh.map(h => `"${h[3] || "—"}" → ${h[4] || "?"}`).join(" | ")));
  }
  return out;
}
function cxReportLines() {
  if (!cxOn() || !S.course) return [];
  const done = CX.sections.filter(s => s.built && cxSecDone(s.id)).map(s => s.title);
  const learned = Object.keys(CX.rules).filter(cxRuleLearned).length;
  const started = Object.keys(CX.rules).filter(r => (cxRuleWS(r) || {}).st).length;
  const P = cxPlanner(), T = cxTodayCounts();
  const tiers = {};
  Object.keys(CX.rules).forEach(r => { const ws = cxRuleWS(r); if (ws && ws.st) { const t = tierOfStage(ws.st).icon; tiers[t] = (tiers[t] || 0) + 1; } });
  const sets = Object.values(S.course.ds || {}).reduce((a, d) => [a[0] + (d[0] || 0), a[1] + (d[1] || 0)], [0, 0]);
  return [`Course: ${done.length} section(s) done${done.length ? " (" + done.join(", ") + ")" : ""} · rules ${learned} learned / ${started} started / ${Object.keys(CX.rules).length}${started ? " (" + Object.entries(tiers).map(([t, n]) => t + n).join(" ") + ")" : ""}`,
    (() => { const m = cxMockState(), R = cxReadiness(); return `Mock: ${cxMockName(m.m)} ${m.st}${["open", "soon", "late"].includes(m.st) ? ` (due ${m.by}${m.st === "late" ? ", late" : ""})` : ` (next opens ${m.st === "done" ? m.next : m.st === "wait" ? m.next : m.opens})`}${m.run ? ` · under way: ${m.run.part === "q" ? "question" : "recording"} ${m.run.n}/${m.run.of} done` : ""}${m.res ? ` · ${cxMockMark(m.res)}/20${m.res.ls ? ` (questions ${m.res.r}/${m.res.n}, listening ${cxMockHeard(m.res)}, in ${m.res.sit || 1} sitting(s), ${m.res.min || "?"} min)` : ""}` : ""}${cxMockHasText() && m.st === "done" ? (cxMockText(m.m) ? " · its text written" : " · its text to write") : ""} · readiness ${R ? R.level : "—"}${R && R.days !== null ? ` · ${R.days} days to the exam` : ""}`; })(),
    `Course drills: ${sets[0]}/${sets[1]} right · today ${T.parts} part(s), ${T.dueAll} rule(s) due${T.fixAll ? ` (${T.fixAll} to fix)` : ""}${T.dueAll > T.due ? ` — ${T.due} of them in today's parts` : ""} · ${P.cl} course sheets ahead (${P.left} with the verb track's), planner ${P.status}${P.target ? ` (all passed by ${P.target}, the last at this pace ${P.eta})` : ""} · lesson clock: ${(cxClockLesson() || {}).id || "waiting for new lessons"}${cxCurrentLesson() ? " under way" : ""}, breaks ≈ ${P.G.toFixed(1)} day(s) (this one ${cxBreak()}), next sheet ${cxNextLessonDay()}${P.pace !== null ? ` · my pace over 4 weeks: ${P.pace.toFixed(2)} sheets a day` : ""}`,
    ...(typeof cxrReportLine === "function" && cxrReportLine() ? [cxrReportLine()] : [])];
}
// My writing not corrected yet, oldest first, for the tutor to correct.
function cxJournalLines() {
  const all = cxJournalList();
  if (!all.length) return [];
  const open = all.filter(e => !e.c), done = all.filter(e => e.c);
  const head = e => { const p = cxJournalPrompt(e.p); return `[${e.d}] ${p ? `${p.de} — ${p.t}` : e.q || e.p} (${e.w} words${p ? `, level ${p.lv}` : ""}${cxMockTextNote(e)})`; };
  const out = [``, `## MY WRITING (${all.length} text${all.length === 1 ? "" : "s"} since ${all[0].d}; ${open.length} to correct)`];
  if (open.length) {
    out.push(`Please correct each text below: my mistakes explained, a corrected version, one tip.`);
    open.forEach(e => out.push(``, head(e), e.t));
  }
  if (done.length) out.push(``, `Already corrected (date · topic · words · corrected on): ` + done.map(e => { const p = cxJournalPrompt(e.p); return `${e.d} ${p ? p.de : cxJournalTitle(e)} ${e.w}w ✓${e.c}`; }).join(" · "));
  out.push(``, `(A text is ticked once it's corrected: by my tutor in the Hub, or by hand in 📖 Course › ✍️ Writing. Every text stays saved there.)`);
  return out;
}
// ✍️ Writing › Copy: every text in full, with its date — for a tutor.
function cxJournalCopyText() {
  const all = cxJournalList();
  const line = e => { const p = cxJournalPrompt(e.p); return `[${e.d}] ${p ? `${p.de} — ${p.t}` : e.q || e.p} (${e.w} words${p ? `, level ${p.lv}` : ""}${cxMockTextNote(e)}${e.c ? `, corrected ${e.c}` : ""})\n${e.t}`; };
  const open = all.filter(e => !e.c), done = all.filter(e => e.c);
  return [`# My ${CX_FR ? CXF.langName : "German"} writing — ${all.length} text${all.length === 1 ? "" : "s"}, ${open.length} to correct`,
    open.length ? `\n## To correct (oldest first) — for each: my mistakes explained, a corrected version, one tip\n\n` + open.map(line).join("\n\n") : "",
    done.length ? `\n## Already corrected — to see how I progress\n\n` + done.map(line).join("\n\n") : ""].filter(Boolean).join("\n");
}
// For the learning log's JSON: sections, rules (stage, right, wrong, last misses), drill sets.
function cxLearnJson() {
  if (!cxOn() || !S.course) return null;
  const rules = {};
  Object.keys(CX.rules).forEach(r => { const ws = cxRuleWS(r); if (ws && ws.st) rules[r] = [ws.st, ws.correct || 0, ws.wrong || 0, (ws.mh || []).map(h => [h[0], h[3], h[4]])]; });
  return { sec: S.course.sec, rules, sets: S.course.ds, since: S.course.since || null, mock: cxMockData().hist, writing: cxJournalList().map(e => e.c ? [e.d, e.p, e.w, e.c] : [e.d, e.p, e.w, e.t]) };
}

if (typeof module !== "undefined") module.exports = { CX, cxCheck, cxDefine, cxPack, cxCover };
