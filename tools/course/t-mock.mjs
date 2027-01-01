// 🎓 The mock exam's engine (js/course-de.js, course-read.js), without a browser: a mock
// stopped and carried on, its recordings, its mark out of 20 and what help costs, one left
// unfinished, two devices — and Today's five "big" exercises a week.
//   node tools/course/t-mock.mjs [--lang fr]
import fs from "node:fs";
import vm from "node:vm";
import { loadCourse, LANG } from "./load.mjs";
const FR = LANG === "fr", C = loadCourse();
let pass = 0, fail = 0;
const J = JSON.stringify, near = (a, b) => Math.abs(a - b) < 1e-9;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log("  ✗ " + m + (x !== undefined ? "  " + (typeof x === "string" ? x : J(x)) : "")); } };
const src = fs.readFileSync(new URL("../../js/sync-merge.js", import.meta.url), "utf8"), Y = {};
vm.createContext(Y); vm.runInContext(src + "\n;this.mergeStates = mergeStates;", Y);
const copy = x => JSON.parse(J(x));

// what the page around it gives
C.getWS = (d, i) => C.S.words[d + "_" + i] || (C.S.words[d + "_" + i] = { correct: 0, wrong: 0 });
C.introduceWord = ws => { if (ws.st) return false; ws.st = 1; return true; };
C.fmtShortDate = d => d; C.vxOn = () => true; C.gsSayText = x => x;
const LOG = []; C.logEvent = (k, o) => LOG.push([k, o]);
let voice = true; C.audioOk = () => voice;
C.cxOn = () => true;
// lv: every lesson done up to that level
function learner(lv, day) {
  C.S = { words: {}, verb: { sh: {}, on: "2026-10-01" }, path: {}, course: { sec: {}, ds: {}, mock: {} }, writing: {} };
  const top = { A1: 0, A2: 1, B1: 2 }[lv];
  C.CX.sections.filter(s => s.prio !== "C" && (s.stage <= top || (lv === "B1" && s.stage === 3))).forEach(s => { C.S.course.sec[s.id] = { st: 3, at: "2026-10-01" }; (s.verb || []).forEach(v => { C.S.verb.sh[v] = 100; }); });
  // (A1: its last lesson still to do — all of them done, I'm at A2)
  if (lv === "A1") { const s = C.CX.sections.filter(s => s.stage === 0 && s.prio !== "C").pop(); delete C.S.course.sec[s.id]; (s.verb || []).forEach(v => { delete C.S.verb.sh[v]; }); }
  C.__today = day;
  LOG.length = 0;
}
const T = id => C.CXR.byId[id];

// ── the mark ──
{
  const S = (r, ls, n = 20) => C.cxMockScore({ r, n, ls });
  const l = (r, o = {}) => ({ r, t: 5, ...o });
  ok(S(20, [l(5)]).s === 20 && S(0, [l(0)]).s === 0 && S(20, [l(5), l(5)]).s === 20, "all right: 20; nothing: 0 — one recording or two");
  ok(S(16, [l(4)]).s === 16 && S(15, [l(5)]).s === 16 && S(15, [l(4), l(5)]).s === 16, "every question weighs the same: 25 (A2) or 30 (B1) of them", [S(15, [l(5)]).s, S(15, [l(4), l(5)]).s]);
  ok(S(20, [l(5, { x3: 1 })]).s === 19 && S(20, [l(5), l(5, { x3: 1 })]).s === 19, "a third hearing: one point of 20");
  ok(S(20, [l(5, { tx: 1 })]).s === 18 && S(20, [l(5, { tx: 1 }), l(5)]).s === 18.3, "the text read: half of that recording's points, the other one's whole", [S(20, [l(5, { tx: 1 })]).s, S(20, [l(5, { tx: 1 }), l(5)]).s]);
  ok(S(20, [l(5, { x3: 1, tx: 1 })]).s === 17, "both: both are paid");
  ok(S(20, [l(1, { x3: 1, tx: 1 })]).s === 16 && S(20, [l(0, { x3: 1 })]).s === 16, "never below 0 for the recording: the 20 questions keep all their points", [S(20, [l(1, { x3: 1, tx: 1 })]).s]);
  for (let r = 0; r <= 20; r++) for (let a = 0; a <= 5; a++) for (const o of [{}, { x3: 1 }, { tx: 1 }, { x3: 1, tx: 1 }]) {
    const x = S(r, [l(a, o)]), base = S(r, [l(a)]);
    ok(x.s >= Math.round(r * 0.8 * 10) / 10 - 1e-9 && x.s <= base.s && x.s >= 0 && x.s <= 20, `${r}/20 and ${a}/5 with ${J(o)}: between the questions' points and the same without help`, x);
    ok(near(Math.round(x.parts.reduce((s, p) => s + p.full + p.tx * -1 - p.x3 - p.pts, 0) * 1e6), 0), "what each help took adds up", x);
  }
  ok(C.cxMockMark({ r: 17, n: 20 }) === 17 && C.cxMockPct({ r: 17, n: 20 }) === 85 && C.cxMockMark(null) === null, "a mock of before: its 20 questions, as it was");
}

// ── a mock, stopped and carried on ──
function answer(run, upTo, wrongEvery = 5) { // (what course-ui.js cxRun keeps at every answer)
  for (let j = run.a.length; j < upTo; j++) { const [set, i] = run.q[j], bad = j % wrongEvery === 0; run.a.push(bad ? [0, (C.cxSet(set).items[i].r || [])[0] || "", "xx"] : [1]); }
}
for (const [lv, n] of [["A1", FR ? 1 : 0], ["A2", 1], ["B1", 2]]) {
  learner(lv, "2027-01-09");
  C.S.course.mock = { open: { "2026-12-b": "2026-12-24" }, hist: { "2026-12-b": { d: "2026-12-28", r: 18, n: 20, st: {} } } };
  ok(C.cxLevel() === lv, `the level: ${lv}`, C.cxLevel());
  let s = C.cxMockTouch(); const m = s.m;
  ok(s.st === "open" && m === "2027-01-a" && !s.run, "the Mid-January mock is open");
  const plan = C.cxMockPlan();
  C.cxMockRunPut(m, { q: plan.map(e => [e.set, e.i]), a: [], ms: 0, sit: 1 });
  let run = C.cxMockRun(m);
  answer(run, 7); C.cxMockRunPut(m, run);
  s = C.cxMockState(); ok(J(s.run) === J({ part: "q", n: 7, of: 20 }) && s.st === "open", "stopped after 7: it says so, and it's still open", s.run);
  // carried on later, from what was saved
  C.S = copy(C.S); run = C.cxMockRun(m);
  const list = C.cxMockRunList(run);
  ok(list.length === 20 && list.filter(e => e.ok !== undefined).length === 7 && list.every((e, j) => e.set === plan[j].set && e.i === plan[j].i), "carried on: the same 20 questions, 7 answered");
  answer(run, 20); C.cxMockRunPut(m, run);
  ok(C.cxMockStep(m).part === "ls" && C.cxMockState().st === "open" && !C.S.course.mock.hist[m], "the 20 done: no mark yet, the listening is still to do");
  const rows = C.cxMockListenRows(m);
  ok(rows.length === n && rows.every(l => T(l.id).k === "listen" && T(l.id).q.length === 5 && l.sel.length === 5) && new Set(rows.map(l => l.id)).size === n, `${n} recording(s) of five questions at ${lv}`, rows.map(l => l.id));
  ok(rows.every(l => T(l.id).lv === lv && T(l.id).mock && C.cxrOpen(T(l.id))), "…at my level, kept for the mocks, their lesson done", rows.map(l => l.id));
  ok(J(C.cxMockListenRows(m).map(l => l.id)) === J(rows.map(l => l.id)), "…chosen once: the same ones every time I come back");
  rows.forEach((l, i) => { l.sel = [0, 0, 0, 0, 1]; l.h = 2; l.nt = i ? "" : "acht Uhr"; l.ms = 200000; if (!i) l.x3 = 1; l.done = 1; });
  C.cxMockRunPut(m, C.cxMockRun(m));
  C.__today = "2027-01-10";
  const res = C.cxMockFinish(m), right = 16 + 4 * n, N = 20 + 5 * n;
  ok(res.r === 16 && res.n === 20 && res.ls.length === n && res.s === Math.round((right * 20 / N - (n ? 1 : 0)) * 10) / 10, `the mark: ${right} of ${N} less a third hearing = ${res.s}/20`, res);
  ok(!res.late && res.m === m && res.mq.length === 4 && res.mq[0][2] === "xx" && (!n || (res.ls[0].nt === "acht Uhr" && res.ls[0].x3 === 1)) && res.miss.length <= 4, "kept: what I missed, what I had answered, my notes, the help", res);
  ok(!C.cxMockRun(m) && !C.S.course.mock.run && C.cxMockState().st === "done", "nothing under way any more: the mock is done");
  ok((res.t === 1) === FR && J(C.cxrMockKinds(res)) === J(FR ? ["read"] : []), FR ? "the DELF's reading still follows, with its own score" : "nothing else follows");
  ok(rows.every(l => C.S.course.rd[l.id].b === 4), "its recordings are done: Read and listen has them");
  const e = LOG.find(x => x[0] === "cx_mock")[1];
  if (n) ok(e.right === 16 && e.s === res.s && e.lr === 4 * n && e.ln === 5 * n && e.h === 2 * n && e.x3 === 1 && e.tx === 0 && e.notes === 8 && e.z === 0, "logged: the mark, the listening, the hearings, the help, the notes' length", e);
  // the next mock asks others, while there are any
  const seen = new Set(rows.map(l => l.id));
  ok(C.cxMockListenPick().every(t => !seen.has(t.id)), "the next mock: other recordings");
  // a second try is practice, and never touches it
  const before = J(C.S.course.mock);
  C.cxMockResult(plan.map(x => ({ ...x, first: true, ok: true })), { practice: true });
  ok(J(C.S.course.mock) === before, "a practice mock changes nothing");
}

// ── left unfinished when the next mock opens ──
{
  learner("B1", "2027-01-09");
  C.S.course.mock = { open: { "2026-12-b": "2026-12-24" }, hist: { "2026-12-b": { d: "2026-12-28", r: 18, n: 20, st: {} } } };
  const m = C.cxMockTouch().m, plan = C.cxMockPlan(), put = a => { C.cxMockRunPut(m, { q: plan.map(e => [e.set, e.i]), a: [], ms: 60000, sit: 2 }); const r = C.cxMockRun(m); answer(r, a, 99); C.cxMockRunPut(m, r); };
  put(20);
  const L = C.cxMockListenRows(m); L[0].sel = [0, 0, 0, 0, 0]; L[0].h = 2; L[0].done = 1; L[1].sel = [0, 0, null, null, null]; L[1].h = 1; C.cxMockRunPut(m, C.cxMockRun(m));
  C.__today = "2027-01-23"; C.cxMockTouch(); ok(!C.S.course.mock.hist[m] && C.cxMockState().st === "late", "its last day (the 23rd): still mine to finish");
  C.__today = "2027-01-24"; const s = C.cxMockTouch(), h = C.S.course.mock.hist[m];
  ok(h && h.z === 1 && h.r === 19 && h.ls[0].r === 5 && h.ls[1].r === 0 && h.ls[1].t === 5 && h.s === 16, "the next one opens: the recording handed in counts, the other 0", h);
  ok(h.d === "2027-01-09" && !h.late && !C.S.course.mock.run && s.m === "2027-01-b" && s.st === "open", "…dated the day I last worked on it; the End-of-January mock is open", [h.d, s.m]);
  ok(!C.S.course.rd[L[1].id] && C.S.course.rd[L[0].id], "…the recording never finished can come again");
  // the 20 questions not finished: a missed mock, as always
  delete C.S.course.mock.hist[m]; C.__today = "2027-01-09"; put(12); C.__today = "2027-01-24"; C.cxMockTouch();
  ok(!C.S.course.mock.hist[m] && !C.S.course.mock.run && C.cxMockMissed().includes(m), "stopped in the 20 questions and never finished: missed");
}
// an update took a question out of the course: another takes its place
{
  learner("A2", "2027-01-09");
  C.S.course.mock = { open: { "2026-12-b": "2026-12-24" }, hist: { "2026-12-b": { d: "2026-12-28", r: 18, n: 20, st: {} } } };
  const m = C.cxMockTouch().m, q = C.cxMockPlan().map(e => [e.set, e.i]); q[3] = ["gone.set", 2]; q[4] = [q[4][0], 9999];
  C.cxMockRunPut(m, { q, a: [], ms: 0, sit: 1 });
  const l = C.cxMockRunList(C.cxMockRun(m)); ok(l.length === 20 && l.every(e => e.item) && new Set(l.map(e => e.set + e.i)).size === 20, "a question gone from the course: another one, never twice");
}

// ── A2 to B1: only once the A2 lessons are all done ──
{
  learner("A2", "2027-01-09");
  const last = C.CX.sections.filter(s => s.stage === 1 && s.prio !== "C").pop(), b1 = C.CX.sections.find(s => s.stage === 2);
  delete C.S.course.sec[last.id]; (last.verb || []).forEach(v => { delete C.S.verb.sh[v]; });
  C.S.course.sec[b1.id] = { st: 3, at: "2027-01-01" };
  ok(C.cxLevel() === "A2" && C.cxMockListenPick().length === 1, "one A2 lesson left, a B1 one done: still A2, one recording", C.cxLevel());
}

// ── two devices ──
{
  const base = { savedAt: 1, words: {}, course: { sec: {}, mock: { open: { "2027-01-a": "2027-01-08" }, hist: {} } } };
  const run = (a, at, ls) => ({ q: Array.from({ length: 20 }, (_, i) => ["s", i]), a: Array.from({ length: a }, () => [1]), at, sit: 1, d: "2027-01-09", ...(ls ? { ls } : {}) });
  const st = (r, x = {}) => { const b = copy(base); b.course.mock.run = { "2027-01-a": r }; Object.assign(b, x); return b; };
  const both = (a, b) => [true, false].map(w => Y.mergeStates(copy(a), copy(b), { localWins: w }).course.mock);
  ok(both(st(run(5, 100)), st(run(12, 50))).every(m => m.run["2027-01-a"].a.length === 12), "two devices in the questions: the one further on");
  ok(both(st(run(5, 100)), base).every(m => m.run["2027-01-a"].a.length === 5), "…begun on one only: the other has it too");
  const l = (o = {}) => ({ id: "x", ord: [[0, 1, 2]], sel: [null], h: 0, nt: "", ms: 0, ...o });
  const r1 = both(st(run(20, 100, [l({ h: 2, x3: 1, nt: "a" })])), st(run(20, 200, [l({ h: 1, sel: [0], nt: "ab" })])));
  ok(r1.every(m => m.run["2027-01-a"].ls[0].h === 2 && m.run["2027-01-a"].ls[0].x3 === 1), "the hearings and the help already used are never given back", r1);
  ok(r1.every(m => m.run["2027-01-a"].ls[0].sel[0] === 0 && m.run["2027-01-a"].ls[0].nt.includes("ab")), "…my last answers and notes", r1);
  const r2 = both(st(run(20, 100, [l({ sel: [1], done: 1 })])), st(run(20, 200, [l({ sel: [0] })])));
  ok(r2.every(m => m.run["2027-01-a"].ls[0].done && m.run["2027-01-a"].ls[0].sel[0] === 1), "a recording handed in stays as handed in", r2);
  const fin = copy(base); fin.course.mock.hist["2027-01-a"] = { d: "2027-01-09", r: 18, n: 20, s: 17.5, ls: [{ id: "x", r: 4, t: 5, h: 2, sel: [0] }] };
  ok(both(fin, st(run(20, 300, [l()]))).every(m => m.hist["2027-01-a"].s === 17.5 && !(m.run && m.run["2027-01-a"])), "finished on one device: nothing left under way on the other");
  const z = copy(fin); z.course.mock.hist["2027-01-a"] = { ...z.course.mock.hist["2027-01-a"], z: 1, s: 14 };
  ok(both(fin, z).every(m => m.hist["2027-01-a"].s === 17.5), "closed unfinished on one, really done on the other: the real one", both(fin, z));
  // Today's texts: the days of both
  const td = x => { const b = copy(base); b.course.td = x; return b; };
  ok([true, false].every(w => J(Y.mergeStates(td({ "2027-01-05": "rd.a" }), td({ "2027-01-07": "ls.b|2|3" }), { localWins: w }).course.td) === J({ "2027-01-05": "rd.a", "2027-01-07": "ls.b|2|3" })), "the days a text was the day's: both sides'");
  ok(Y.mergeStates(copy(base), copy(base), {}).course.td === undefined && Y.mergeStates(copy(base), copy(base), {}).course.mock.run === undefined, "nothing there: no new key");
}

// ── Today's big exercise: five a week, one a day ──
{
  const write = d => { const y = d.slice(0, 4); (C.S.writing[y] = C.S.writing[y] || []).push({ id: "w" + d, d, p: "x" + d, t: "a b c", w: 90 }); };
  const texts = []; // (what was read or heard, in order)
  const play = (start, days, skip = () => false) => { let out = ""; for (let i = 0; i < days; i++) {
    const d = C.__today = C.addDays(start, i); if (skip(i)) { out += "·"; continue; }
    const k = C.cxBigDue();
    if (k === "write") { out += "W"; write(d); } else if (k === "text") { const t = C.cxrTodayPick(); texts.push(t.id); out += t.k === "read" ? "R" : "L"; C.cxrKeepDay(t.id); C.cxrKeep(t.id, 4, 5); } else out += "-";
  } return out; };
  learner("A2", "2027-01-04");
  let r = play("2027-01-04", 14);
  ok(r === "WRWLW--WRWLW--", "a full week: write, read, write, listen, write, then two days free", r);
  learner("A2", "2027-01-04");
  r = play("2027-01-04", 7, i => i === 1 || i === 2); ok(r === "W··RWLW", "two days skipped: the rest moves along, still one a day", r);
  learner("A2", "2027-01-04");
  r = play("2027-01-04", 14, i => i < 3); ok(r === "···WRWLWRWLW--", "a week begun on Thursday: what fits in it; Monday starts again with writing", r);
  // this very week: two texts written before the texts came to Today
  learner("A2", "2026-12-31"); write("2026-12-28"); write("2026-12-30");
  r = play("2026-12-31", 4); ok(r === "RWL-", "this week (written Monday and Wednesday): Thursday a text to read, Friday writing, Saturday one to listen to", r);
  // the voice off: something to read instead, never nothing
  learner("A2", "2027-01-04"); voice = false; r = play("2027-01-04", 7); ok(r === "WRWRW--", "the sound off: reading in its place", r); voice = true;
  // to the finish date and beyond: never the same text twice, never a mock's, and the level climbs
  texts.length = 0; learner("A1", "2027-01-04");
  C.CX.sections.filter(s => s.stage === 0).forEach(s => { C.S.course.sec[s.id] = { st: 3, at: "2026-10-01" }; (s.verb || []).forEach(v => { C.S.verb.sh[v] = 100; }); });
  const order = C.CX.sections.filter(s => s.stage >= 1 && s.stage <= 3 && s.prio !== "C"), span = 200, weeks = [];
  for (let i = 0, k = 0; i < 224; i++) { const d = C.addDays("2027-01-04", i); while (k < order.length && k / order.length <= i / span) { const s = order[k++]; C.S.course.sec[s.id] = { st: 3, at: d }; (s.verb || []).forEach(v => { C.S.verb.sh[v] = 100; }); } const x = play(d, 1); weeks[i / 7 | 0] = (weeks[i / 7 | 0] || 0) + (/[RL]/.test(x) ? 1 : 0); if (process.env.SHOW) process.stdout.write(x + (i % 7 === 6 ? " " : "")); }
  const lvs = texts.map(id => T(id).lv), rank = { A1: 0, A2: 1, B1: 2 };
  // (a beginner's first weeks have few open yet: from the eighth on, two every week)
  ok(texts.length >= 60 && texts.length - new Set(texts).size <= 8 && weeks.slice(8).every(n => n === 2), `to 15 August: ${texts.length} texts, ${texts.length - new Set(texts).size} of them again a month or more later (${C.CXR.texts.filter(t => !t.mock).length} there are), two a week`, weeks.join(""));
  ok(texts.every(id => !T(id).mock), "none of the mocks'");
  const first = ["A1", "A2", "B1"].map(l => lvs.indexOf(l)); ok(first[0] === 0 && first[1] > 0 && first[2] > first[1] && lvs.filter(l => l === "B1").length >= 25, "the level climbs with the lessons", lvs.join(" "));
}
console.log(`mock (${LANG}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
