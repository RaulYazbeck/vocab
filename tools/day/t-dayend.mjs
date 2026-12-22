// The day's end, case by case (29 Nov 2026):
//   • a slip missed again in its repair round waits for the next day — in no
//     count, no session, no practice, no mix-up partner today; a right answer
//     by recognition (a game) leaves it waiting, a typed one puts it right;
//     the next day it is a fix again, right after the repairs, and the plan counts it
//   • the Today card counts what Today still asks today: not the backlog the
//     plan spreads over the next days; Start turns calm at 0 even with one
//   • a session over its length loses the padding first, then plain reviews —
//     never a fix, a new word or a mix-up partner while a plain review is left
// Serve the repo (node run-suite.mjs t-dayend.mjs).
import { openApp } from "../verb-track/browser.mjs";
const { browser, page, errors } = await openApp();
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x); } };

const r = await page.evaluate(() => {
  window.saveState = () => {}; window.showCelebrateToast = () => {}; window.confettiBurst = () => {}; window.speak = () => {};
  const out = {};
  // the fake clock
  const real = Date.now.bind(Date), RD = Date; let off = 0;
  Date.now = () => real() + off;
  window.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(RD.now() + off); } static now() { return real() + off; } };
  const at = h => { const d = new RD(Date.now()); d.setHours(h, 0, 0, 0); off += d.getTime() - Date.now(); };
  at(10); pathRollDay(); questEnsureToday();
  // ── 1. a slip missed again in its repair round ──
  // a session: its first typed word missed, the repair round taken, missed again
  // (what a quick session holds depends on the date: when none of its typed
  // words is past Learning, the next, longer session is taken)
  let w = null;
  for (const len of ["quick", "regular", "long", "long"]) {
  if (w) break;
  startPathSession(len, { noBonus: true });
  const s = pathSession;
  let guard = 0;
  while (pathSession === s && s.cur && guard++ < 200) {
    const it = s.cur;
    if (it.t === "repairOffer") { pathRepair(true); continue; }
    if (it.t === "learn" || it.t === "bonus" || it.t === "sheet") { if (it.t === "bonus") pathBonus(false); else pathNext(); continue; }
    if (it.w && it.w.vx) { document.getElementById("p-input").value = it.w.vx.form.ans; pathCheckTyped(); pathNext(); continue; }
    if (it.t === "choice" || it.t === "listen") { pathAnswerChoice(it.opts.findIndex(o => o.correct)); pathNext(); continue; }
    const ans = it.t === "cloze" ? it.cloze.answer : it.t === "reverse" ? gamePrompt(it.w) : it.w[WORD_KEY];
    const miss = !w && ["typed", "cloze", "reverse", "spot"].includes(it.t) && (S.words[wordKey(it.w)] || {}).st >= 2;
    const again = w && it.repair && sameWord(it.w, w);
    if (miss) w = it.w;
    pathGradeTyped(miss || again ? "zzz qqq" : ans, !(miss || again));
    pathNext();
  }
  if (pathSession) endPathSession(true);
  }
  if (!w) throw new Error("no session held a typed word past Learning to miss");
  const k = w && wordKey(w), ws = k && S.words[k];
  out.waits = !!ws && slipWaits(ws);
  invalidatePathScan();
  const inScan = () => { const t = pathTodaySummary(); return t; };
  const cand = pathReviewCandidates();
  out.notCandidate = ![...cand.fix, ...cand.due].some(x => x.d.id + "_" + x.i === k);
  out.notFocus = !focusWords("hard").some(x => x.d.id + "_" + x.i === k) && !focusWords("stale").some(x => x.d.id + "_" + x.i === k);
  out.notQueue = ["quick", "regular", "long"].every(len => !buildPathQueue(len).items.some(x => x.w && wordKey(x.w) === k));
  out.notDue = !isDue(ws);
  // as a mix-up partner: another word paired with it, in today's session — it doesn't come along
  const other = Object.keys(S.words).find(x => x !== k && S.words[x].st >= 2 && !S.words[x].rt && !S.words[x].lrn && /^a1_/.test(x));
  const ow = mixKeyWord(other);
  mixNote(ow, k);
  S.words[other].dueAt = Date.now() - 864e5; invalidatePathScan();
  out.notPartner = !buildPathQueue("long").items.some(x => x.mix && wordKey(x.w) === k);
  // a recognition answer (a game) leaves it waiting; a typed one puts it right
  const snap = JSON.stringify(ws);
  applyCorrect(ws, { kind: "recognition", quiet: true, w });
  out.recogKeeps = slipWaits(ws);
  Object.assign(ws, JSON.parse(snap));
  // ── 2. the next morning ──
  off += 864e5; at(9); pathRollDay(); questEnsureToday(); invalidatePathScan();
  out.nextDue = isDue(ws) && !slipWaits(ws);
  const fix = pathReviewCandidates().fix.map(x => x.d.id + "_" + x.i), rp = fix.filter(x => S.words[x].rp).length;
  out.nextFirst = fix.indexOf(k) === rp; // right after the repairs
  out.inFirstSession = buildPathQueue("regular").items.some(x => x.w && wordKey(x.w) === k);
  out.nextScanFix = pathScan(true).fix >= 1;
  // the typed answer puts it right
  applyCorrect(ws, { kind: "recall", quiet: true, w });
  out.typedClears = !ws.tmw && !ws.lrn;
  // ── 3. the card: today's share, not the backlog ──
  const now = Date.now();
  let n = 0;
  Object.values(S.words).forEach(x => { if (x && x.st && !x.rt) { delete x.lrn; delete x.rp; delete x.fl; delete x.tmw; x.dueAt = n++ < 40 ? now - 3 * 864e5 : now + 20 * 864e5; } });
  S.path.plan = null; invalidatePathScan(); pathEnsurePlan(pathScan(true));
  S.path.plan.leave = 30; // the plan leaves 30 of the 40 for the coming days
  invalidatePathScan(); invalidatePathOwed();
  out.owedWords = pathOwed(true).words;
  // every owed word done: the 10 the plan keeps for today
  const keep = pathReviewCandidates().due.slice(0, 10);
  keep.forEach(x => { x.ws.dueAt = now + 5 * 864e5; });
  S.path.newPerDay = 0; S.path.plan.pace = 0;
  if (typeof vxOn === "function" && vxOn()) { window.vxDueItems = () => ({ fix: [], due: [] }); window.vxQuotas = () => ({ itemsLeft: 0, cellsLeft: 0 }); window.vxSheetsToday = () => []; }
  invalidatePathScan(); invalidatePathOwed();
  const ow2 = pathOwed(true);
  document.getElementById("main-screen").style.display = "none";
  renderHome();
  const stats = document.querySelector(".tc-stats").innerText, start = document.querySelector(".tc-start");
  out.card = { owed: ow2.total, words: ow2.words, stats: stats.replace(/\n/g, " "), calm: start.classList.contains("calm"), backlog: pathScan(true).due };
  // ── 4. the cap: padding first, then plain reviews; never a fix, a new word, a partner while a plain review is left ──
  const pw = k => mixKeyWord(k);
  const ks = Object.keys(S.words).filter(x => /^a1_/.test(x) && S.words[x].st >= 2).slice(0, 40);
  const items = [
    ...ks.slice(0, 5).map(x => ({ t: "typed", w: pw(x), fix: true })),
    ...ks.slice(5, 10).map(x => ({ t: "typed", w: pw(x), fresh: true })),
    ...ks.slice(10, 22).map(x => ({ t: "typed", w: pw(x) })),
    ...ks.slice(22, 24).map(x => ({ t: "typed", w: pw(x), extra: true, mix: ks[10] })),
    ...ks.slice(24, 30).map(x => ({ t: "typed", w: pw(x), practice: true })),
  ];
  const cut = pathCapToBudget(items, 20);
  out.cap = { left: items.length, cut, fix: items.filter(x => x.fix).length, fresh: items.filter(x => x.fresh).length, mix: items.filter(x => x.mix).length, pad: items.filter(x => x.practice).length, plain: items.filter(x => !x.fix && !x.fresh && !x.mix && !x.practice).length };
  // ── 5. new words: never more owed than the decks can give today ──
  const sc = pathScan(true), q0 = pathNewQuota(sc);
  out.quota = { left: pathNewQuota({ ...sc, avail: 2 }).left, none: pathNewQuota({ ...sc, avail: 0 }).left, normal: q0.left, avail: sc.avail };
  return out;
});
ok(r.quota.left <= 2 && r.quota.none === 0 && r.quota.normal <= r.quota.avail, "new words owed today: never more than the decks can give (2 left → at most 2, none → 0)", JSON.stringify(r.quota));
ok(r.waits, "a word missed, then missed again in the repair round: it waits for the next day");
ok(r.notDue && r.notCandidate, "…not due today, not among today's reviews");
ok(r.notQueue, "…in no session today (Short, Regular, Long)");
ok(r.notFocus, "…nor in practice (the hard ones, refresh)");
ok(r.notPartner, "…nor as a mix-up partner");
ok(r.recogKeeps, "…a right answer by recognition (a game) leaves it waiting");
ok(r.nextDue && r.nextScanFix, "the next morning: a fix again, counted by the plan");
ok(r.nextFirst, "…right after the repairs");
ok(r.inFirstSession, "…in the first session");
ok(r.typedClears, "…a typed right answer puts it right (and the wait is over)");
ok(r.owedWords === 10, `the card counts today's share: 10 of the 40 due (the plan leaves 30 for the next days) — ${r.owedWords}`);
ok(r.card.owed === 0 && /📚 0 due/.test(r.card.stats) && !/🩹/.test(r.card.stats) && r.card.calm && r.card.backlog > 0,
  `today's share done: 📚 0, no 🩹, Start calm — with ${r.card.backlog} still due later`, JSON.stringify(r.card));
ok(r.cap.left === 20 && r.cap.pad === 0 && r.cap.fix === 5 && r.cap.fresh === 5 && r.cap.mix === 2 && r.cap.plain === 8,
  "a session over its length: the padding goes, then the last plain reviews — fixes, new words, partners stay", JSON.stringify(r.cap));
ok(!errors.length, "no page errors", errors.slice(0, 3).join("\n"));
console.log(`\nday's end: ${pass} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
