// 🎯 The placement test's logic in the real app (js/placement.js), both apps (APP=fr):
//   • simulated learners: beginner, mid-A1, A1, mid-A2, A2, mid-B1, all of B1 —
//     where the test puts them, how many questions it takes, how much it gets wrong
//   • the result applied: words, lessons, rules, verb tenses, due dates a day,
//     plan, mock, achievements; what was studied already untouched
//   • its checks: right, a slip, wrong, a choice; days missed; a finish date
//   • a lesson that wasn't known comes back; unsure lessons open with a test
//   • taking it back, and two devices
// Serve the repo (node tools/day/run-suite.mjs tools/placement/t-place.mjs).
import { openApp } from "../verb-track/browser.mjs";
const app = process.env.APP || "de";
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, typeof x === "string" ? x : JSON.stringify(x)); } };
const { browser, page, errors } = await openApp({ course: true, profile: false });
page.setDefaultTimeout(0);
await page.evaluate(() => {
  window.saveToCloud = () => {}; window.speak = () => {}; window.__pops = [];
  window.showCelebrateToast = (...a) => { __pops.push(a[1]); }; window.confettiBurst = () => { __pops.push("confetti"); };
  window.__empty = JSON.stringify(S);
  window.reset0 = extra => { S = JSON.parse(__empty); if (extra) extra(S); migrate(); invalidatePathScan(); _plTick = ""; vxCatalogReset(); questEnsureToday(); };
  let seed = 7; window.rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  // a learner: words known up to `w` levels, grammar up to `g` (0…1 of the skills), patchy by `p`
  window.learner = (w, g, p = 0.05) => {
    const T = { w: [], g: [] }, G = vocabGroups(), skills = plSkills(), know = {}, wk = {};
    const knows = (gi, d) => { const k = d + gi; const share = Math.max(0, Math.min(1, w - gi)); return rnd() < (share >= 1 ? 0.95 : share <= 0 ? 0.03 : share); };
    skills.forEach((s, i) => { const at = (i + 0.5) / skills.length; know[i] = Math.abs(at - g) < 0.04 ? rnd() < 0.5 : at < g ? rnd() > p : rnd() < p; });
    for (let k = 0; k < 60; k++) {
      const W = plWordState(T.w, G.length); if (W.next < 0) break;
      const q = plWordPick(T.w, W.next, rnd);
      T.w.push({ g: q.g, d: q.d, i: q.i, r: knows(q.g, q.d) ? 1 : rnd() < 0.6 ? -1 : rnd() < 0.25 ? 1 : 0 });
    }
    const W = plWordState(T.w, G.length);
    if (!(plWordPos(W.pos) <= 0 && !(W.levels[0].share >= PL.ASK_MIN))) for (let k = 0; k < 60; k++) {
      const s = plGramNext(skills, T.g, plAt(W.pos)); if (s < 0) break;
      const e = plGramPick(skills[s], T.g, rnd); if (!e) break;
      T.g.push({ s, q: e.set + "#" + e.i, r: rnd() < (know[s] ? 0.92 : 0.06) ? 1 : rnd() < 0.5 ? -1 : 0 });
    }
    return { T, know, skills };
  };
});

// ── the tested skills and questions ──
const sk = await page.evaluate(() => { reset0(); const s = plSkills(); return { n: s.length, few: s.filter(x => x.items.length < 3).map(x => x.id + ":" + x.items.length), lv: [0, 1, 2].map(l => s.filter(x => x.lv === l).length), pick: s.filter(x => x.items.every(e => cxItemKind(cxSet(e.set), e.item) === "pick")).map(x => x.id), units: s.filter(x => x.unit).map(x => x.id), ids: new Set(s.map(x => x.id)).size }; });
console.log("   ", JSON.stringify(sk));
ok(sk.n > 50 && sk.ids === sk.n && !sk.few.length && sk.lv.every(n => n >= 8), "every lesson and verb tense is a skill with questions of its own", sk);
const sc = await page.evaluate(() => { reset0(); const out = []; plSkills().forEach(s => s.items.forEach(e => { const r = cxCheck(e.item, e.item.a[0], cxSection(s.sec)); if (!r.ok) out.push(e.set + "#" + e.i); })); return out; });
ok(!sc.length, "every question of the test takes its own answer as right", sc.slice(0, 5));
const wq = await page.evaluate(() => { reset0(); const bad = [], used = [0, 1, 2].map(() => new Set()); [0, 1, 2].forEach(g => { const ans = []; for (let k = 0; k < 40; k++) { const q = plWordPick(ans, g, rnd); if (!q) { bad.push("none " + g); break; } ans.push({ g, d: q.d, i: q.i, r: 1 }); if (k < 10) used[g].add(q.d); const ts = q.opts.map(o => o.t.toLowerCase()); if (q.opts.length !== 4 || new Set(ts).size !== 4 || q.opts.filter(o => o.ok).length !== 1) bad.push(ts); if (plLookAlike(q.w)) bad.push("look " + q.w.en); } }); return { bad, topics: used.map(s => s.size) }; });
ok(!wq.bad.length && wq.topics.every(n => n === 10), "word questions: 4 different meanings, one right, 10 different topics a level, no look-alikes", wq);

// ── simulated learners ──
const cases = [["beginner", 0, 0], ["mid-A1", 0.5, 0.12], ["A1", 1, 0.25], ["mid-A2", 1.5, 0.5], ["A2", 2, 0.72], ["mid-B1", 2.5, 0.88], ["B1", 3, 1.05], ["words ahead of grammar", 2, 0.25], ["grammar ahead of words", 1, 0.7]];
for (const [name, w, g] of cases) {
  const r = await page.evaluate(([w, g]) => {
    reset0();
    const N = 40, o = { at: [], qw: [], qg: [], bad: [], miss: [], early: [] };
    for (let k = 0; k < N; k++) {
      const L = learner(w, g), R = plResult(L.T), E = plResult(L.T, true);
      o.at.push(R.at); o.qw.push(L.T.w.length); o.qg.push(L.T.g.length);
      o.bad.push(R.skills.filter((s, i) => s.st === "known" && !L.know[i]).length); o.miss.push(R.skills.filter((s, i) => s.st === "new" && L.know[i]).length);
      o.early.push(E.at <= R.at && E.skills.filter(s => s.st === "known").length <= R.skills.filter(s => s.st === "known").length && E.decks.length <= R.decks.length);
    }
    const s = a => a.slice().sort((x, y) => x - y), av = a => a.reduce((x, y) => x + y, 0) / a.length;
    return { at: +av(o.at).toFixed(2), p10: s(o.at)[4], p90: s(o.at)[35], qw: [Math.min(...o.qw), +av(o.qw).toFixed(1), Math.max(...o.qw)], qg: [Math.min(...o.qg), +av(o.qg).toFixed(1), Math.max(...o.qg)], bad: +av(o.bad).toFixed(2), miss: +av(o.miss).toFixed(2), early: o.early.every(Boolean) };
  }, [w, g]);
  console.log("   ", name.padEnd(24), JSON.stringify(r));
  ok(Math.abs(r.at - w) <= 0.3 && r.p10 >= w - 0.8 && r.p90 <= w + 0.5, `${name}: words land where they should (${r.at} for ${w})`, r);
  ok(r.qw[2] <= 45 && r.qg[2] <= 30, "…within 45 words and 30 grammar questions", r);
  ok(r.bad <= 3.5 && r.miss <= (g > 0.2 ? 4 : 6) && r.early, "…few lessons skipped wrongly or taught for nothing; 'a bit earlier' never places more", r);
}
const guess = await page.evaluate(() => { reset0(); let far = 0; for (let k = 0; k < 200; k++) { const T = { w: [], g: [] }; for (;;) { const W = plWordState(T.w, 3); if (W.next < 0) break; const q = plWordPick(T.w, W.next, rnd); T.w.push({ g: q.g, d: q.d, i: q.i, r: rnd() < 0.25 ? 1 : 0 }); } if (plWordPos(plWordState(T.w, 3).pos) > 0.25) far++; } return far; });
ok(guess <= 6, "someone only guessing stays at the start", String(guess));

// ── the result in place: mid-A2 ──
const ap = await page.evaluate(() => {
  reset0();
  // studied already: 5 words, a lesson, a verb sheet
  const d0 = DECKS_A1.decks[0]; for (let i = 0; i < 5; i++) { introduceWord(getWS(d0.id, i)); getWS(d0.id, i).lastAnsweredAt = Date.now() - 1000; getWS(d0.id, i).correct = 1; }
  const kept = JSON.stringify([0, 1, 2, 3, 4].map(i => S.words[d0.id + "_" + i]));
  const exp0 = S.exp, goal0 = JSON.stringify([S.goalDates, S.totalCorrect, S.loginDates]);
  __pops.length = 0;
  const G = vocabGroups(), skills = plSkills(), n = skills.length;
  const T = { w: [], g: [] };
  for (let k = 0; k < 8; k++) { const q = plWordPick(T.w, 0, rnd); T.w.push({ g: 0, d: q.d, i: q.i, r: 1 }); }
  for (let k = 0; k < 15; k++) { const q = plWordPick(T.w, 1, rnd); T.w.push({ g: 1, d: q.d, i: q.i, r: k % 2 ? 1 : -1 }); }
  for (;;) { const s = plGramNext(skills, T.g, plAt(plWordState(T.w, 3).pos)); if (s < 0) break; const e = plGramPick(skills[s], T.g, rnd); T.g.push({ s, q: e.set + "#" + e.i, r: s < n * 0.5 ? 1 : -1 }); }
  const R = plResult(T), res = placeApply(R);
  const scan = pathScan(true), F = pathFrontier(scan), due = {}, rul = {};
  Object.entries(S.words).forEach(([k, ws]) => { if (ws.pc) { const d = daysBetween(studyToday(), clockDayOf(ws.dueAt)); due[d] = (due[d] || 0) + 1; } if (ws.pl) { const d = daysBetween(studyToday(), clockDayOf(ws.dueAt)); rul[d] = (rul[d] || 0) + 1; } });
  const vals = o => Object.values(o), keys = o => Object.keys(o).map(Number);
  const known = R.skills.filter(s => s.st === "known"), part = CX.sections.filter(s => (cxSecState(s.id) || {}).q).map(s => s.id);
  const parts = cxTodayParts ? cxTodayParts() : [];
  pathEnsurePlan();
  const mock = typeof cxMockState === "function" ? cxMockState() : null;
  window.__R = R; window.__T = T;
  return { pos: R.pos, at: R.at, res, kept: kept === JSON.stringify([0, 1, 2, 3, 4].map(i => S.words[d0.id + "_" + i])), exp: S.exp === exp0, goal: goal0 === JSON.stringify([S.goalDates, S.totalCorrect, S.loginDates]), pops: __pops.slice(),
    front: F && F.id, g1: G[1].id, metA1: G[0].decks.every(d => (typeof vxGated === "function" && vxGated(d.id)) || d.words.every((_, i) => isMet(d.id, i) || vxRetired(d.id, i))),
    decks: R.decks.length, dueMax: Math.max(...vals(due)), dueFrom: Math.min(...keys(due)), dueTo: Math.max(...keys(due)), rulMax: Math.max(...vals(rul)), rulFrom: Math.min(...keys(rul)), rulTo: Math.max(...keys(rul)), rulN: vals(rul).reduce((a, b) => a + b, 0),
    metToday: scan.metToday, known: known.length, part, parts: parts.map(p => [p.part, p.sec]), done: known.filter(s => !s.unit).every(s => cxSecDone(s.sec)), at0: known.filter(s => !s.unit).every(s => !cxSecState(s.sec).at),
    tu: Object.fromEntries(VX_UNITS.map(u => [u.id, vxUnitState(u.id)])), sh: S.placement.sh, tenses: [...new Set(known.filter(s => s.unit).map(s => s.unit))].filter(u => vxUnitSheetsPassed(u)), shut: Object.keys(S.words).filter(k => S.words[k].pl && k.startsWith("vx_")).filter(k => { const it = vxCatalog().find(x => vxKey(x.id) === k); return !it || !vxUnitOpen(it.unit); }), mock: mock && mock.st, plan: !!S.path.plan === pathDeadlineOn(),
    ach: (() => { __pops.length = 0; checkAchievements(); return __pops.slice(); })(), quota: pathNewQuota(pathScan(true)) };
});
console.log("   ", JSON.stringify(ap));
ok(ap.at === 1.5 && ap.front === ap.g1 && ap.metA1, "half of A2: A1 done, new words come from the middle of A2", ap);
ok(ap.kept && ap.exp && ap.goal && !ap.pops.length && !ap.ach.length, "what was studied is untouched; no XP, streak, pop-up or achievement", ap);
ok(ap.res.words > 1000 && ap.dueFrom === 1 && ap.dueMax <= ap.res.per && ap.res.per <= 30, `the ${ap.res.words} words are checked ${ap.res.per} a day, from tomorrow, for ${ap.dueTo} days`, ap);
ok(ap.metToday === 5 && ap.quota.left > 0, "today's new words are still there", ap.quota);
ok(ap.done && ap.at0 && ap.rulFrom >= 1 && ap.rulTo <= 75 && ap.rulMax <= 4, `known lessons done; ${ap.rulN} rules over ${ap.rulTo} days, ${ap.rulMax} a day at most`, ap);
ok(ap.tenses.length && ap.tenses.every(u => ap.tu[u] >= 2) && ap.sh.length && !ap.shut.length, "the tenses known are open; no rule of a closed one", [ap.tenses, ap.tu, ap.shut]);
ok(ap.mock !== "open", "the mock that was open today waits for the next one", ap.mock);
const first = await page.evaluate(() => { const sec = CX.sections.find(s => !cxSecDone(s.id) && s.prio !== "C"); return { id: sec.id, kind: sec.kind, lv: sec.level, parts: cxTodayParts().map(p => p.part + ":" + (p.sec || "")) }; });
ok(first.parts.some(p => /^(testout|sheet)/.test(p)), "Today brings the first lesson that isn't known", first);

// ── its checks ──
const ch = await page.evaluate(() => {
  const keys = placeCheckKeys(), get = i => S.words[keys[i]], now = Date.now(), m0 = pathScan(true).metToday;
  const w = i => { const k = keys[i], j = k.lastIndexOf("_"); return pathWord(k.slice(0, j), +k.slice(j + 1)); };
  const item = pathItemFor(w(0), get(0));
  const a = applyCorrect(get(0), { quiet: true, kind: "recall", w: w(0) });
  const near = srsReview(get(1), "near", "recall");
  const b = applyWrong(get(2), { w: w(2) });
  const rec = applyCorrect(get(3), { quiet: true, kind: "recognition", w: w(3) });
  const recw = applyWrong(get(4), { w: w(4), kind: "recognition" });
  const days = x => daysBetween(studyToday(), clockDayOf(x.dueAt));
  return { t: item.t, a: [a.events, get(0).st, get(0).pc, get(0).sk, days(get(0))], near: [near.events, get(1).st, get(1).pc, days(get(1))], b: [b.events, b.demoted, get(2).st, get(2).lrn, get(2).pc, get(2).mastered, get(2).metOn === studyToday()], rec: [get(3).st, !!get(3).pc], recw: [get(4).st, !!get(4).pc, days(get(4))], met: pathScan(true).metToday - m0 };
});
ok(ch.t === "typed", "a check is typed", ch);
ok(ch.a[0].includes("confirmed") && ch.a[1] === 6 && !ch.a[2] && !ch.a[3] && ch.a[4] >= 25, "right: ⭐ for real, back in a month", ch.a);
ok(ch.near[1] === 5 && !ch.near[2] && ch.near[3] >= 7, "a slip of the pen: known, back in two weeks", ch.near);
ok(ch.b[0].includes("tolearn") && ch.b[2] === 1 && ch.b[3] === 1 && !ch.b[4] && !ch.b[5] && ch.b[6] && ch.met === 1, "wrong: a word to learn, one of today's new ones", ch.b);
ok(ch.rec[0] === 6 && ch.rec[1] && ch.recw[0] === 6 && ch.recw[1] && ch.recw[2] <= 0, "a choice never settles it; a wrong one brings the check today", ch);

// ── days missed, a finish date ──
const ti = await page.evaluate(() => {
  const RD = Date, real = Date.now.bind(Date); let off = 0; Date.now = () => real() + off; window.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(real() + off); } static now() { return real() + off; } };
  const spread = () => { const by = {}; placeCheckKeys().forEach(k => { const d = daysBetween(studyToday(), clockDayOf(S.words[k].dueAt)); by[d] = (by[d] || 0) + 1; }); return by; };
  off = 20 * 864e5; const before = spread(); placeTick(); const after = spread(), per = S.placement.per;
  const due = placeCheckKeys().filter(k => S.words[k].dueAt <= Date.now()).length, rdue = Object.keys(S.words).filter(k => S.words[k].pl && S.words[k].dueAt <= Date.now()).length;
  setPathDeadlineRaw = d => { S.path.deadline = d; invalidatePathScan(); };
  setPathDeadlineRaw(addDays(studyToday(), 100)); placeTick(); const dl = spread(), per2 = S.placement.per;
  S.path.deadline = ""; invalidatePathScan(); placeTick();
  return { late: Object.entries(before).filter(([d]) => +d < 0).reduce((a, [, n]) => a + n, 0), max: Math.max(...Object.values(after)), min: Math.min(...Object.keys(after).map(Number)), per, due, rdue, dlTo: Math.max(...Object.keys(dl).map(Number)), dlMax: Math.max(...Object.values(dl)), per2 };
});
ok(ti.late > 100 && ti.due <= ti.per && ti.rdue <= 4 && ti.min >= 0 && ti.max <= ti.per + 1, "20 days away: no pile, still " + ti.per + " a day", ti);
ok(ti.dlTo <= 60 && ti.dlMax <= 40, "a finish date in 100 days: all checked well before it", ti);

// ── a rule taken as known, answered ──
const rl = await page.evaluate(() => {
  const ks = Object.keys(S.words).filter(k => S.words[k].pl), f = (i, ok, due) => { const ws = S.words[ks[i]]; ws.dueAt = due ? Date.now() - 1000 : Date.now() + 9e8; ok ? applyCorrect(ws, { quiet: true, kind: "recall" }) : applyWrong(ws, {}); return [ws.st, !!ws.pl]; };
  return [f(0, true, true), f(1, false, true), f(2, true, false), ks.length];
});
ok(rl[0][0] === 5 && !rl[0][1] && rl[1][0] === 2 && !rl[1][1] && rl[2][0] === 3 && !rl[2][1], "a rule taken as known: right when due, 🌳 Known; missed, practised again", rl);

// ── a lesson that wasn't known · one that isn't sure ──
const le = await page.evaluate(() => {
  const s = CX.sections.find(s => (cxSecState(s.id) || {}).st === 3 && cxSecState(s.id).pl && !s.checkpoint && s.rules.length >= 3);
  const need = Math.max(2, Math.ceil(s.rules.length / 2)); const seen = [];
  s.rules.slice(0, need).forEach(r => { placeRuleAnswered(r, false); seen.push(cxSecDone(s.id)); });
  const q = CX.sections.find(x => (cxSecState(x.id) || {}).q && x.stage > 0 && x.kind !== "scenario") || CX.sections.find(x => (cxSecState(x.id) || {}).q);
  let ps = []; if (q) cxLessonParts(q, cxSheetsLeft ? q.sheets : q.sheets, {}, p => ps.push(p.part));
  return { id: s.id, seen, back: cxSecState(s.id), q: q && [q.id, q.stage], ps, plan: q && cxTestoutPlan(q.id).length };
});
ok(!le.seen[le.seen.length - 1] && le.seen[0], "half of a lesson's rules missed: it comes back", le);
const un2 = await page.evaluate(() => {
  const R = JSON.parse(JSON.stringify(__R)), cand = R.skills.filter(s => !s.unit && s.lv === 1 && cxSection(s.sec).stage > 0), [p, f, g] = cand;
  R.skills.forEach(s => { if (s.lv === 0 || (s.lv === 1 && ![p.id, f.id, g.id].includes(s.id))) s.st = "known"; }); [p, f, g].forEach(s => { s.st = "unsure"; });
  reset0(); placeApply(R);
  const parts = id => { const out = [], sec = cxSection(id); cxLessonParts(sec, 1, {}, x => out.push(x.part)); return out; };
  const scen = CX.sections.filter(x => x.kind === "scenario" && x.level === "A2" && x.prio !== "C").map(x => !!(cxSecState(x.id) || {}).q);
  const today = cxTodayParts().map(x => x.part + ":" + (x.sec || "")), before = [parts(p.sec)[0], parts(f.sec)[0]], n = cxTestoutPlan(p.sec).length;
  cxTestoutResult(p.sec, n, n); cxTestoutResult(f.sec, 1, n);
  const o = { n, before, scen, today, pass: [cxSecDone(p.sec), cxRuleWS(cxSection(p.sec).rules[0]).st, S.course.last || ""], fail: [cxSecDone(f.sec), parts(f.sec)[0]] };
  renderCourseSection(g.sec); o.page = document.getElementById("main-screen").innerText.slice(0, 400); backToMenu();
  S.prefs.grandma = true; o.gm = parts(g.sec)[0]; S.prefs.grandma = false; return o;
});
ok(un2.before.every(x => x === "testout") && un2.n >= 5 && un2.today.some(x => x.startsWith("testout")), "an A2 lesson it wasn't sure of opens with its short test, today", un2);
ok(un2.pass[0] && un2.pass[1] === 3 && !un2.fail[0] && un2.fail[1] === "sheet", "passed: the lesson is done; missed: its sheet comes, as for any lesson", un2);
ok(un2.scen.length && un2.scen.every(Boolean) && un2.gm !== "testout", "conversation units of a level known: a short test too; none in Grandma mode", un2);

// ── two devices ──
const sy = await page.evaluate(() => {
  reset0(); const base = JSON.parse(JSON.stringify(S)), other = JSON.parse(JSON.stringify(S));
  const k = DECKS_A1.decks[2].id + "_3";
  other.words[k] = { st: 2, pk: 2, streak: 2, displayStreak: 2, correct: 3, wrong: 1, dueAt: Date.now() + 1, lastAnsweredAt: Date.now() - 5e6, metOn: studyToday() };
  placeApply(__R); const mine = JSON.parse(JSON.stringify(S));
  const m1 = mergeStates(mine, other, { base, localWins: true }), m2 = mergeStates(other, mine, { base, localWins: false });
  // an old device without the test keeps its other data; undone on one
  S = JSON.parse(JSON.stringify(mine)); placeUndo(); const und = JSON.parse(JSON.stringify(S));
  const left = o => Object.values(o.words).filter(w => w.pc || w.pl).length;
  S = mergeStates(und, mine, { base: mine, localWins: false }); migrate(); const a = [left(S), Object.keys(S.course.sec).filter(i => S.course.sec[i].pl).length, Object.values(S.verb.sh).filter(x => x === 1).length];
  S = mergeStates(mine, und, { base: null, localWins: true }); migrate(); const b = [left(S), Object.keys(S.course.sec).filter(i => S.course.sec[i].pl).length, Object.values(S.verb.sh).filter(x => x === 1).length];
  const clean = [left(und), Object.keys(und.words).length, JSON.stringify(und.verb.tu) === JSON.stringify(base.verb.tu) || JSON.stringify([und.verb.tu, base.verb.tu]), Object.keys(base.unlocked).every(i => und.unlocked[i] === base.unlocked[i]), Object.keys(und.course.sec).length];
  const again = (() => { S = und; placeApply(__R); const n = left(S), x = mergeStates(S, mine, { base: null, localWins: true }); S = x; migrate(); return [n, left(S), S.placement.n, S.placement.un]; })();
  return { st: [m1.words[k].st, m2.words[k].st], pl: [m1.placement.n, m2.placement.n], a, b, clean, again };
});
console.log("   ", JSON.stringify(sy));
ok(sy.st[0] === 2 && sy.st[1] === 2, "a word studied on another device is never replaced by the test's guess", sy);
ok(sy.pl[0] === 1 && sy.pl[1] === 1, "…and the placement reaches the other device", sy);
ok(sy.clean[0] === 0 && sy.clean[2] === true && sy.clean[4] === 0 && sy.clean[3], "taken back: everything as it was before", sy);
ok(sy.a.concat(sy.b).every(x => x === 0), "…and stays so when another device syncs its copy", sy);
ok(sy.again[2] === 2 && sy.again[3] === 1 && sy.again[0] > 0 && sy.again[1] === sy.again[0], "taken again after that: the new one holds, the old one doesn't return", sy);
const un = await page.evaluate(() => { reset0(); placeApply(__R); const ks = placeCheckKeys(), [a, b] = ks; applyCorrect(S.words[a], { quiet: true, kind: "recall" }); applyWrong(S.words[b], {}); placeUndo(); const r = { a: S.words[a] && S.words[a].st, b: S.words[b] && S.words[b].st, c: !!S.words[ks[2]] }; S.words = {}; reset0(); placeApply(__R); S.resetAllAt = Date.now(); return r; });
ok(un.a === 6 && un.b === 1 && !un.c, "taken back after two answers: those two stay", un);

ok(!errors.length, "no page errors", errors.slice(0, 3));
console.log(`\n${fail ? "FAILED" : "ok"}: ${pass} passed, ${fail} failed (${app})`);
await browser.close();
process.exit(fail ? 1 : 0);
