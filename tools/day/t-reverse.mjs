// 🔁 Both directions (js/path.js BOTH DIRECTIONS — 25 Dec 2026): from 🌿 on
// a review is the usual way (English → the word) or reversed (the word →
// its meaning), about half each.
//
// Checked, through Today's own queue and grading: the rule (even, then
// leaning to the way not asked, never the same way three times; none at 🌱
// or 💎; a ⭐ word never asked reversed gets it); the run moves on an answer,
// never when a session is only built; a climb 🌿 → 💎 always meets both ways;
// a session holds no more cards than before; a reversed miss is repaired
// reversed, a typed one typed; a fast reversed answer doesn't stretch the
// gaps; which cards are never reversed; which meanings are accepted; the
// logs, the reports and the Hub's summary. APP=fr for the French app.
// Serve the repo (node run-suite.mjs t-reverse.mjs).
import { openApp } from "../verb-track/browser.mjs";
const FR = process.env.APP === "fr";
const { browser, page, errors } = await openApp();
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x); } };
const J = JSON.stringify;

const r = await page.evaluate(FR => {
  const out = {};
  window.mistakeHeld = () => false; window.holdAfterMistake = () => {};
  const all = [];
  vocabGroups().forEach(g => g.decks.forEach(d => d.words.forEach((x, i) => all.push(pathWord(d.id, i)))));
  const met = all.filter(w => { const ws = S.words[wordKey(w)]; return ws && ws.st >= 2 && !ws.rt && pathCanReverse(w) && /^[a-zäöüß ]{4,}$/i.test(w[WORD_KEY]) && !w.en.includes("("); });
  const fresh = (st, x = {}) => ({ correct: 5, wrong: 0, streak: 1, displayStreak: 1, st, pk: st, k: 1, sAt: Date.now() - 20 * 864e5, dueAt: Date.now() - 864e5, lastAnsweredAt: Date.now() - 20 * 864e5, anki: freshAnki(), ...x });
  const put = (w, ws) => (S.words[wordKey(w)] = ws);

  // ── the rule ──
  const p = (st, x) => pathReverseChance(fresh(st, x));
  out.rule = { learn: [p(1), p(2, { dr: -2 })], even: [p(3), p(4), p(5)], after: [p(3, { dr: 1 }), p(3, { dr: -1 })], sure: [p(4, { dr: 2 }), p(4, { dr: -2 })], strong: [p(6), p(6, { rv: [1, 0] }), p(6, { rv: [0, 1], dr: 1 })], locked: p(7, { dr: -2 }), none: pathReverseChance(null) };
  // ── climbs, by the queue's own item and grading ──
  startPathSession("regular");
  const s = pathSession;
  const grade = (it, good = true) => { s.cur = it; s.answered = false; s.pendingReverse = null; s.shownAt = Date.now() - 9000; pathGradeTyped(good ? (it.t === "reverse" ? gamePrompt(it.w) : it.t === "cloze" ? (it.cloze = clozeTarget(it.w)).answer : it.w[WORD_KEY]) : "zzz qqq", good); };
  const W = met[3];
  let nRev = 0, n = 0, three = 0, oneWay = 0, stuck = 0;
  for (let k = 0; k < 400; k++) {
    const ws = put(W, fresh(3)); let seq = "";
    for (let i = 0; i < 4; i++) {
      ws.dueAt = Date.now() - 1000;
      const it = pathItemFor(W, ws); seq += it.t === "reverse" ? "R" : "P";
      grade(it);
      if (S.words[wordKey(W)].st !== 4 + i) stuck++;
    }
    n += 4; nRev += (seq.match(/R/g) || []).length;
    if (/RRR|PPP/.test(seq)) three++;
    if (!/R/.test(seq.slice(0, 3)) || !/P/.test(seq.slice(0, 3))) oneWay++;
  }
  out.climb = { share: nRev / n, three, oneWay, stuck };
  // ── building a queue asks nothing ──
  const before = {}; Object.entries(S.words).forEach(([k, ws]) => { before[k] = [ws.dr, ws.rv]; });
  buildPathQueue("regular"); buildPathQueue("long");
  out.build = Object.entries(S.words).filter(([k, ws]) => JSON.stringify([ws.dr, ws.rv]) !== JSON.stringify(before[k] || [undefined, undefined])).length;
  // ── the same number of cards with and without it ──
  {
    const keepVx = window.vxOn; window.vxOn = () => false; const keepPath = JSON.stringify(S.path); S.path.deadline = ""; S.path.newPerDay = 0; S.path.plan = null;
    const saved = JSON.stringify(S.words);
    Object.values(S.words).forEach(ws => { if (ws && ws.dueAt) ws.dueAt = Date.now() + 30 * 864e5; ['lrn', 'rp', 'fl'].forEach(f => { if (ws) delete ws[f]; }); });
    met.slice(10, 50).forEach((w, i) => put(w, fresh(3 + i % 4)));
    invalidatePathScan();
    const count = share => { REVERSE.SHARE = share; const keep = window.pathCanReverse; if (share < 0) window.pathCanReverse = () => false; const q = buildPathQueue("regular").items.filter(x => x.w && x.t !== "learn"); window.pathCanReverse = keep; REVERSE.SHARE = 0.5; return [q.length, q.filter(x => x.t === "reverse").length]; };
    out.count = { off: count(-1), on: count(0.5) };
    S.words = JSON.parse(saved); window.vxOn = keepVx; S.path = JSON.parse(keepPath); invalidatePathScan();
  }
  // ── misses: repaired the way they were missed ──
  const A = met[5], B = met[6];
  put(A, fresh(4)); grade({ t: "reverse", w: A }, false);
  let a = S.words[wordKey(A)];
  out.miss = { fx: a.fx, st: a.st, rv: [...a.rv], dr: a.dr, next: pathItemFor(A, a).t, mh: a.mh[a.mh.length - 1], mx: { ...a.mx } };
  grade({ t: "reverse", w: A, fix: true, repair: true });
  a = S.words[wordKey(A)];
  out.fixed = { fx: a.fx, lrn: a.lrn, rv: [...a.rv], dr: a.dr };
  put(B, fresh(4)); grade({ t: "typed", w: B }, false);
  out.typedMiss = { fx: S.words[wordKey(B)].fx, next: pathItemFor(B, S.words[wordKey(B)]).t };
  // both in the repair round
  put(A, fresh(5)); grade({ t: "reverse", w: A }, false);
  s.missed = [A, B];
  const start = s.items.length;
  s.cur = { t: "repairOffer", list: pathRepairList() };
  pathRepair(true);
  out.round = Object.fromEntries(s.items.slice(start).map(x => [wordKey(x.w) === wordKey(A) ? "A" : "B", x.t]));
  s.repairPhase = false;
  // "≈ Close" on a reversed card: its try is reversed too
  put(A, fresh(4)); s.missed = []; s.cur = { t: "reverse", w: A, said: true }; s.answered = false; s.shownAt = Date.now() - 9000; pathGradeTyped("", "near");
  const st2 = s.items.length; s.cur = { t: "repairOffer", list: pathRepairList() }; pathRepair(true);
  out.near = s.items.slice(st2).map(x => [x.t, !!x.practice]); s.repairPhase = false;
  // ── a fast answer: the gaps ──
  const ease = t => { put(A, fresh(4)); s.cur = { t, w: A }; s.answered = false; s.shownAt = Date.now() - 1000; pathGradeTyped(t === "reverse" ? gamePrompt(A) : A[WORD_KEY], true); return S.words[wordKey(A)].k; };
  out.ease = { typed: ease("typed"), reverse: ease("reverse") };
  // ── "my typo" on a typed card counts its direction once ──
  put(A, fresh(4)); s.cur = { t: "typed", w: A }; s.answered = false; s.shownAt = Date.now() - 9000; pathGradeTyped(A[WORD_KEY] + "xyz", false); pathSecretOk();
  out.typo = S.words[wordKey(A)].dr;

  // ── cards never reversed ──
  const legacy = all.filter(w => VX_LEGACY_DECKS.has(w.deckId));
  out.never = { legacy: legacy.length, legacyRev: legacy.filter(pathCanReverse).length, gaps: all.filter(w => pathCanReverse(w) && (/^-|-$/.test(w[WORD_KEY]) || /_{2,}|→/.test(w.en.replace(/\(.*?\)/g, "")))).length, can: all.filter(pathCanReverse).length, all: all.length };
  // ── every card that can be reversed takes its own meanings ──
  const bare = a => a.replace(/\(.*?\)/g, " ").replace(/\s+/g, " ").trim();
  const noArt = a => bare(a).replace(FR ? /^(el|la|los|las|un|una|unos|unas)\s+/i : /^(the|a|an|to)\s+/i, "");
  const bad = [];
  all.filter(pathCanReverse).forEach(w => bare(w.en).split("/").map(x => x.trim()).filter(Boolean).forEach(a => { if (!reverseOk(a, w) || !reverseOk(noArt(a), w) || !reverseOk(a.toUpperCase(), w)) bad.push(w[WORD_KEY] + " = " + w.en + " | " + a); }));
  out.refused = [bad.length, bad.slice(0, 5)];
  // ── through the input: right, another card's meaning, wrong ──
  const card = f => all.find(w => w[WORD_KEY] === f[0] && w.en.includes(f[1]));
  const type = (w, val) => { put(w, fresh(4)); s2.items.splice(s2.i + 1, 0, { t: "reverse", w }); s2.answered = true; s2.pendingReverse = null; pathNext(); document.getElementById("p-input").value = val; pathCheckTyped(); const x = { fb: document.getElementById("p-fb").textContent.replace(/\s+/g, " ").trim().slice(0, 90), pending: s2.pendingReverse !== null, rv: S.words[wordKey(w)].rv }; return x; };
  endPathSession(true); startPathSession("regular"); const s2 = pathSession;
  const T = FR ? [["le poisson", "pescado"], "pescado", "pez", "mesa"] : [["die Rechnung", "bill"], "bill", "the invoice", "table"];
  out.typed = { w: card(T[0]).en, own: type(card(T[0]), T[1]), twin: type(card(T[0]), T[2]), wrong: type(card(T[0]), T[3]) };
  pathReverseResolve(false);
  out.resolved = { rv: S.words[wordKey(card(T[0]))].rv, fx: S.words[wordKey(card(T[0]))].fx };
  if (!FR) out.brackets = type(card(["schmecken", "taste"]), "to taste").pending;
  endPathSession(true);

  // ── logs ──
  const day = usageDay();
  out.day = { rev: day.ans["path:reverse"], mk: day.mk.reverse, dirs: usageDirections([["x", day]]).map(x => [x.tier.id, x.use, x.rev]) };
  out.report = (buildUsageReport().split("\n").find(l => l.startsWith("Today by direction")) || "");
  const L = buildLearningReport();
  out.learn = { head: L.includes("## BOTH DIRECTIONS"), missed: (L.split("\n").find(l => l.startsWith("Meanings I miss")) || "").slice(0, 200), json: JSON.parse(L.split("--- JSON ---\n")[1]).reversed.length, label: MISTAKE_LABEL.reverse };
  // ── the Hub (German app only) ──
  if (!FR) {
    const w = card(["die Rechnung", "bill"]), al = card(["die Rechnung", "bill"]);
    const ws = S.words[wordKey(w)]; ws.mh = [[studyToday(), "path:reverse", "reverse", "the bell"], [studyToday(), "path:typed", "gender", "der Rechnung"], [studyToday(), "path:reverse", "reverse", "die Rechnung"]]; ws.mx = { reverse: 2, gender: 1 }; ws.wrong = 9; ws.st = 4; day.mk.gender = 1; delete ws.mastered;
    const h = hubSummary(), l = h.learning.find(x => x.w === "die Rechnung"), m = h.mistakes.find(x => x.t === "reverse");
    out.hub = { last: l && l.last, ex: m && m.ex.find(x => x.gave === "the bell"), label: m && m.label, gender: (h.mistakes.find(x => x.t === "gender") || { ex: [] }).ex.find(x => x.gave === "der Rechnung") };
  }
  return out;
}, FR);
const near = (a, b, d) => Math.abs(a - b) <= d;
ok(J(r.rule.learn) === "[0,0]" && r.rule.locked === 0 && r.rule.none === 0, "🌱 and 💎: never reversed", J(r.rule));
ok(J(r.rule.even) === "[0.5,0.5,0.5]", "🌿 and 🌳: even at first");
ok(J(r.rule.after) === "[0.25,0.75]" && J(r.rule.sure) === "[0,1]", "one way asked: 75 % the other; twice: the other for sure");
ok(J(r.rule.strong) === "[1,0.5,0.25]", "⭐ never asked reversed: now; else the same rule");
ok(near(r.climb.share, 0.5, 0.06) && !r.climb.three && !r.climb.oneWay && !r.climb.stuck, "400 climbs 🌿 → 💎: about half reversed, never three alike, both ways within three reviews, every answer steps up", J(r.climb));
ok(r.build === 0, "building a session counts nothing as asked", r.build);
ok(r.count.on[0] === r.count.off[0] && r.count.off[1] === 0 && r.count.on[1] > 5, "a session has the same number of cards", J(r.count));
ok(r.miss.fx === "rv" && r.miss.st === 3 && J(r.miss.rv) === "[0,1]" && r.miss.next === "reverse", "a reversed miss: down a stage, its fix is reversed", J(r.miss));
ok(r.miss.mh[1] === "path:reverse" && r.miss.mh[2] === "reverse" && r.miss.mx.reverse === 1, "…and its own kind of mistake");
ok(!r.fixed.fx && !r.fixed.lrn && J(r.fixed.rv) === "[1,1]" && r.fixed.dr === r.miss.dr, "fixed: the mark goes, a repair isn't a turn", J(r.fixed));
ok(!r.typedMiss.fx && r.typedMiss.next === "typed", "a typed miss: its fix is typed", J(r.typedMiss));
ok(r.round.A === "reverse" && r.round.B === "typed", "the repair round asks each the way it was missed", J(r.round));
ok(J(r.near) === J([["reverse", true]]), "a “Close” reversed card: its try is reversed", J(r.near));
ok(r.ease.typed === 1.08 && r.ease.reverse === 1.02, "a fast reversed answer doesn't stretch the gaps", J(r.ease));
ok(r.typo === -1, "“my typo”: the direction counts once", r.typo);
ok(r.never.legacy > 100 && !r.never.legacyRev && !r.never.gaps && r.never.can > r.never.all * 0.7, "verb forms, gaps and endings are never reversed", J(r.never));
ok(r.refused[0] === 0, "every card takes each of its meanings, with or without the article", J(r.refused));
ok(/Correct/.test(r.typed.own.fb) && !r.typed.own.pending, "the card's own meaning", J(r.typed.own));
ok(/Also right/.test(r.typed.twin.fb) && !r.typed.twin.pending, "the meaning of a card written the same: right too", J(r.typed.twin));
ok(r.typed.wrong.pending && !r.typed.wrong.rv, "another meaning: asked first, nothing counted yet", J(r.typed.wrong));
ok(J(r.resolved.rv) === "[0,1]" && r.resolved.fx === "rv", "“I was wrong”: counted once", J(r.resolved));
if (!FR) ok(r.brackets === false, "schmecken = to taste (good/bad): “to taste” is right");
ok(r.day.rev[0] > 100 && r.day.mk >= 3 && r.day.dirs.some(x => x[2][0] > 0 && x[1][0] > 0), "the day's log: both directions by tier", J(r.day));
ok(/reversed/.test(r.report) && /Familiar \d+\/\d+% · \d+\/\d+%/.test(r.report), "the usage report compares them", r.report);
ok(r.learn.head && r.learn.missed && r.learn.json > 0 && r.learn.label.includes(FR ? "French → Spanish" : "German → English"), "the learning log too", J(r.learn));
if (!FR) {
  ok(r.hub.last && r.hub.last.some(x => x.gave === "the bell" && /bill/.test(x.right)) && r.hub.last.some(x => x.gave === "die Rechnung") && r.hub.last.every(x => x.gave !== "der Rechnung" || !("right" in x)), "Hub: a reversed miss carries the meaning as what was right", J(r.hub));
  ok(r.hub.ex && /bill/.test(r.hub.ex.w) && r.hub.ex.en === "die Rechnung" && r.hub.gender.w === "die Rechnung", "Hub: the mistake examples too", J(r.hub));
}
ok(!errors.length, "no errors", errors.join(" | ").slice(0, 400));
console.log(`reverse${FR ? " (fr)" : ""}: ${pass} passed, ${fail} failed`);
await browser.close(); process.exit(fail ? 1 : 0);
