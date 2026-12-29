// A new word's typed checks survive leaving the session (srs.js ws.nw,
// path.js pathUnfinishedNew / pathReviewItems): a word met in Today is
// typed twice that day after its multiple choice — whatever card the
// session is left at, however it ends (✕, the app closed), whatever was
// answered, in every length, a "+5" and an Explorer session too. Before
// 29 Dec 2026 the checks were only in the open session's queue: a word left
// after its choice was typed once, after its first typed check not at all.
//   --part quick | regular | long | mess | rest: one part of it (all, without).  APP=fr: the French app. Serve the repo (node run-suite.mjs t-unfinished.mjs does).
import { openApp } from "../verb-track/browser.mjs";
const { browser, page, errors } = await openApp();
const _p = process.argv.indexOf("--part"), PART = _p > 0 ? process.argv[_p + 1] : "", part = p => !PART || PART === p;
page.setDefaultTimeout(0);
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x); } };

await page.evaluate(() => {
  mistakeHeld = () => false; holdAfterMistake = () => {}; speak = () => {}; audioOk = () => false; saveState = () => {};
  confettiBurst = () => {}; rewardToast = () => {}; playSuccess = playFailure = () => {};
  const RealDate = Date; let off = 0;
  window.Date = class extends RealDate { constructor(...a) { a.length ? super(...a) : super(RealDate.now() + off); } static now() { return RealDate.now() + off; } };
  const T = window.T = { log: new Map(), ends: [] };
  T.day = n => { off += n * 864e5; invalidatePathScan(); invalidatePathOwed(); };
  T.dice = n => { let s = n * 7919 % 2147483647 || 1; T.rnd = () => (s = s * 16807 % 2147483647) / 2147483647; Math.random = T.rnd; };
  // (a dozen reviews due, not the profile's pile: a day of a few sessions)
  let keep = 12; Object.values(S.words).forEach(ws => { if (ws && ws.st && (ws.dueAt || ws.lrn || ws.rp || ws.fl) && isDue(ws) && keep-- <= 0) { ws.lrn = ws.rp = ws.fl = 0; ws.dueAt = Date.now() + 20 * 864e5; } });
  if (S.path) S.path.plan = null;
  const clone = JSON.stringify(S);
  T.reset = seed => { if (pathSession) endPathSession(true); pathSession = null; off = 0; S = JSON.parse(clone); T.log.clear(); T.dice(seed); invalidatePathScan(); invalidatePathOwed(); };
  // the app closed in the middle: only what was saved is left
  T.kill = () => { pathSession = null; S = JSON.parse(JSON.stringify(S)); invalidatePathScan(); invalidatePathOwed(); };
  const note = (w, k) => { const key = wordKey(w); if (!T.log.has(key)) T.log.set(key, ""); T.log.set(key, T.log.get(key) + k); };
  // One card. how(it) → "T" right · "h" right with a hint · "n" almost · "x" wrong
  T.step = how => {
    const s = pathSession, it = s.cur; if (!it) return;
    if (it.t === "repairOffer") return pathRepair(T.repair !== false);
    if (it.t === "learn") { if (!it.w.vx) note(it.w, "L"); return pathNext(); }
    if (it.t === "bonus") return it.minion ? pathMinion(false) : pathBonus(false);
    if (it.t === "sheet" || it.t === "cx") return pathNext();
    if (it.w.vx) { document.getElementById("p-input").value = it.w.vx.form.ans; pathCheckTyped(); return pathNext(); }
    const a = how(it);
    if (it.t === "choice" || it.t === "listen") { const i = it.opts.findIndex(o => o.correct); note(it.w, a === "x" ? "k" : "c"); pathAnswerChoice(a === "x" ? (i + 1) % it.opts.length : i); }
    else { note(it.w, a); if (a === "h") it.usedHint = true; pathGradeTyped("zz", a === "x" ? false : a === "n" ? "near" : true); }
    pathNext();
  };
  T.play = (max, how) => { let n = 0; while (pathSession && n < max) { T.step(how); n++; } return n; };
  T.wordsLeft = () => { const o = pathOwed(true); return o.words + o.fresh; };
  T.rest = (len, how) => { let n = 0; while (T.wordsLeft() > 0 && n < 25) { startPathSession(len); if (!pathSession) break; T.play(400, how); n++; } return n; };
  T.new = () => [...T.log.entries()].filter(([, v]) => v[0] === "L");
  T.typed = v => v.replace(/[Lck]/g, "");
  T.open = () => Object.values(S.words).filter(ws => ws && ws.nw && ws.metOn === studyToday() && !slipWaits(ws)).length;
});

// ── every card a session can be left at, everything right ──
for (const len of ["quick", "regular", "long"]) if (part(len)) {
  const r = await page.evaluate(len => {
    const bad = [], right = () => "T"; let cuts = 0, base = 0;
    for (let k = 1; k < 200; k++) {
      T.reset(5); startPathSession(len); T.play(k, right);
      const whole = !pathSession;
      if (!whole) { cuts++; if (k % 2) endPathSession(true, "quit"); else T.kill(); }
      const n = T.rest(len, right);
      T.new().forEach(([key, v]) => { if (T.typed(v) !== "TT") bad.push([k, key, v]); });
      if (T.wordsLeft() || T.open()) bad.push([k, "owed", T.wordsLeft(), T.open()]);
      if (whole) { base = T.new().filter(([, v]) => v !== "LcTT").length; break; }
    }
    return { cuts, bad, base };
  }, len);
  ok(r.cuts > 5 && !r.bad.length, `${len}: left at each of ${r.cuts} cards — every new word typed twice, the day ends with nothing owed`, JSON.stringify(r.bad.slice(0, 5)));
  ok(r.base === 0, `${len}: played to its end — learn, choice, typed, typed: as before`);
}

// ── mistakes, near misses, hints; several sessions left in a day ──
if (part("mess")) {
const m = await page.evaluate(() => {
  const bad = []; let words = 0, left = 0; const lens = Object.keys(PATH.SESSION_LENGTHS);
  for (let seed = 1; seed <= 40; seed++) {
    T.reset(seed);
    const how = () => { const x = T.rnd(); return x < 0.7 ? "T" : x < 0.85 ? "x" : x < 0.93 ? "n" : "h"; };
    for (let c = 0; c < 1 + seed % 4; c++) {
      startPathSession(lens[Math.floor(T.rnd() * lens.length)]); if (!pathSession) break;
      const b = pathSession.budget, q = pathSession.items.filter(x => !["learn", "bonus", "sheet", "cx"].includes(x.t) && !x.warm).length + pathSession.items.reduce((n, x) => n + (x.t === "cx" ? x.qn || 0 : 0), 0);
      if (q > b && b > 20) bad.push([seed, "over its length", q, b]);
      T.play(1 + Math.floor(T.rnd() * 45), how);
      if (pathSession) { left++; if (T.rnd() < 0.5) endPathSession(true, "quit"); else T.kill(); }
    }
    T.rest("long", how);
    T.new().forEach(([key, v]) => {
      words++; const t = T.typed(v), ws = S.words[key];
      if (t.length < 2) bad.push([seed, key, v]);
      // missed or almost: one more try than the two — unless it waits for tomorrow
      if (/[xn]/.test(t) && t.length < 3 && !slipWaits(ws)) bad.push([seed, key, v, "no second try"]);
    });
    if (T.wordsLeft() || T.open()) bad.push([seed, "owed", T.wordsLeft(), T.open()]);
  }
  return { bad, words, left };
});
ok(!m.bad.length && m.words > 200, `40 days of mistakes, almosts and hints, ${m.left} sessions left: ${m.words} new words, none short of its checks, nothing owed at the end`, JSON.stringify(m.bad.slice(0, 6)));

}

if (part("rest")) {
// ── a day played to its end asks nothing more than it did ──
const e = await page.evaluate(() => {
  const bad = [];
  for (const [name, script] of [["x then right", "xT"], ["right then x", "Tx"], ["both missed", "xx"], ["almost twice", "nn"], ["hint, right", "hT"]]) {
    T.reset(9); startPathSession("long");
    const seen = {}, how = it => { const k = wordKey(it.w); if (!it.fresh || it.t !== "typed") return "T"; seen[k] = seen[k] || 0; return script[seen[k]++] || "T"; };
    T.play(400, how);
    const w = T.new().filter(([k]) => S.words[k].nw || S.words[k].lrn);
    if (w.length) bad.push([name, w.slice(0, 2)]);
  }
  return bad;
});
ok(!e.length, "a whole session with its repair round leaves no new word open, whatever was missed", JSON.stringify(e));

// ── the ✗ taken back as a typo; the repair round put off ──
const u = await page.evaluate(() => {
  const o = {};
  T.reset(4); startPathSession("long");
  while (pathSession.cur.t !== "typed" || !pathSession.cur.fresh || pathSession.cur.w.vx) T.step(() => "T");
  const w = pathSession.cur.w, ws = S.words[wordKey(w)];
  o.before = JSON.stringify(ws.nw); pathGradeTyped("zz", false); o.miss = JSON.stringify(ws.nw); pathSecretOk(); o.typo = JSON.stringify(ws.nw);
  T.reset(4); T.repair = false; startPathSession("long"); const seen = new Set();
  T.play(400, it => it.fresh && it.t === "typed" && !seen.has(wordKey(it.w)) ? (seen.add(wordKey(it.w)), "x") : "T"); T.repair = true;
  o.later = T.new().every(([k]) => newChecksLeft(S.words[k]) === 1) && T.open() > 0; const n0 = T.open();
  startPathSession("long"); o.next = pathSession.items.filter(x => x.t === "typed" && x.fresh && x.second && !x.w.vx).length >= n0; T.rest("long", () => "T"); T.play(400, () => "T"); o.done = T.open();
  return o;
});
ok(u.before === "[2,0]" && u.miss === "[2,1]" && u.typo === "[1,0]", "“my typo” counts the check as given", JSON.stringify(u));
ok(u.later && u.next && u.done === 0, "the repair round put off: its tries open the next session, as it says", JSON.stringify(u));

// ── past midnight: typed, not picked ──
const d = await page.evaluate(() => {
  const o = {};
  T.reset(6); startPathSession("long");
  while (![...T.log.values()].some(v => v === "LcT")) T.step(() => "T");
  endPathSession(true, "quit");
  const once = T.new().filter(([, v]) => v === "LcT").map(([k]) => k), none = T.new().filter(([, v]) => T.typed(v) === "").map(([k]) => k);
  T.day(1); const scan = pathScan(true); o.again = scan.again; o.n = [once.length, none.length];
  T.log.clear(); T.rest("long", () => "T");
  o.typed = [...once, ...none].every(k => /T/.test(T.log.get(k) || "")); o.up = once.every(k => S.words[k].st === 2 && !S.words[k].nw);
  o.left = T.wordsLeft();
  return o;
});
ok(d.n[0] > 0 && d.typed && d.up && d.again === 0 && d.left === 0, "left before midnight: the next day types them, asks nothing twice, and they move up", JSON.stringify(d));

// ── "+5", an Explorer session; words met before this existed ──
const x = await page.evaluate(() => {
  const o = {}, right = () => "T";
  T.reset(8); T.rest("long", right); T.log.clear(); pathLearnExtra(); startPathSession("quick", { extra: true }); T.play(6, right); endPathSession(true, "quit"); T.rest("quick", right);
  o.extra = T.new().length === PATH.EXTRA_NEW && T.new().every(([, v]) => T.typed(v) === "TT");
  T.reset(8); const deck = pickClusterDeck(pathScan(true)).id; startPathSession("quick", { focus: "new", param: deck }); T.play(5, right); endPathSession(true, "quit"); T.rest("long", right);
  o.explore = T.new().length > 0 && T.new().every(([, v]) => T.typed(v) === "TT");
  T.reset(8); const f = pathFrontier(pathScan(true)).decks[0], g = getDeck(f.id), i = unmetIndices(g, 1)[0];
  if (i !== undefined) { const ws = getWS(f.id, i); introduceWord(ws); srsReview(ws, true); const c = pathScan(true); o.old = c.again === 0 && !pathUnfinishedNew().length; } else o.old = true;
  return o;
});
ok(x.extra, "a “+5” round left half-way: its words are finished in the next session");
ok(x.explore, "an Explorer session left half-way: the same");
ok(x.old, "words met before this was kept: nothing asked again");

// ── the card, and two devices ──
const s = await page.evaluate(() => {
  const o = {}; T.reset(5); startPathSession("long"); while (![...T.log.values()].some(v => v === "LcT")) T.step(() => "T");
  endPathSession(true, "quit"); backToMenu(); o.start = document.querySelector(".tc-start").textContent; o.due = +document.querySelector(".tc-stats").textContent.match(/📚 (\d+)/)[1] > 0;
  const k = T.new().find(([, v]) => v === "LcT")[0], a = JSON.parse(JSON.stringify(S.words[k])), b = JSON.parse(JSON.stringify(a));
  newCheckDone(b, true); b.correct++; b.lastAnsweredAt += 5000; // (finished on the other device)
  if (typeof syncMergeWord === "function") { o.m1 = syncMergeWord(a, b, true, null).nw; o.m2 = syncMergeWord(b, a, true, null).nw; }
  return o;
});
ok(/Start/.test(s.start) && s.due, "Today still says Start, with what's left in its count", JSON.stringify(s));
ok(s.m1 === undefined && s.m2 === undefined, "finished on another device: finished here after a sync", JSON.stringify(s));

}
ok(!errors.length, "no page errors", errors.slice(0, 2).join("\n"));
console.log(`\nunfinished (${process.env.APP || "de"}): ${pass} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
