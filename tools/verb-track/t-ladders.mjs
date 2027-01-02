// The achievement ladders' counts (js/achievements.js wordCounts, js/verb-track.js
// vxVerbsComplete) are quick ones, asked after every right answer. Here each is
// counted again the slow, plain way — in words anyone can check — on random
// states and along a few hundred answers: always the same number, and the
// level reached always the one its count earns.
//   node t-ladders.mjs        (APP=fr too; no browser)
import { openNode } from "../lib/app.mjs";
import { testProfile } from "../lib/profile.mjs";
const app = process.env.APP || "de";
const d = openNode({ app, state: testProfile(app) });
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) { pass++; console.log("✓", m); } else { fail++; console.log("✗", m, x === undefined ? "" : JSON.stringify(x).slice(0, 600)); } };
d.ev(() => {
  window.slow = () => {
    const words = ALL_GROUPS.filter(g => g.type !== "anki").flatMap(g => g.decks.flatMap(k => k.words.map((_, i) => ({ g: g.id, ws: S.words[k.id + "_" + i] })))).filter(o => o.ws);
    const st = ws => ws.st || 0, known = ws => !!ws.mastered || st(ws) >= 5, real = ws => ws.sk !== 1 && ws.sk !== 2, n = f => words.filter(o => f(o.ws)).length;
    const r = { road_b1: n(ws => known(ws) && real(ws)), explorer: n(ws => (st(ws) > 0 || ws.mastered) && ws.sk !== 2), perfectionist: n(ws => st(ws) >= 6 && !ws.sk), locked_in: n(ws => st(ws) >= 7), comeback: n(ws => (ws.wrong || 0) >= 3 && known(ws) && real(ws)) };
    ALL_GROUPS.filter(g => g.type !== "anki").forEach(g => { r["group_master_" + g.id] = words.filter(o => o.g === g.id && known(o.ws) && real(o.ws)).length; });
    // a verb is complete: meaning Known, every form card Known, every required tense produced
    const need = vxRequiredCells(), items = vxCatalog();
    r.vx_ledger = vxVerbs().filter(x => vxLemma(x).st >= 5 && need.filter(c => c.x === x).every(c => vxCovHas(x.inf, c.t)) && items.filter(it => it.x === x).every(it => ((S.words[vxKey(it.id)] || {}).st || 0) >= 5)).length;
    return r;
  };
  window.quick = () => Object.fromEntries(Object.keys(slow()).map(id => [id, ACHIEVEMENTS.find(a => a.id === id).value()]));
  window.same = () => { const a = slow(), b = quick(); return { ok: JSON.stringify(a) === JSON.stringify(b), slow: a, quick: b }; };
});
const first = d.ev(() => same());
ok(first.ok && Object.keys(first.slow).length >= 9, "the test learner: the same counts", first);
ok(d.ev(() => { const a = vxLedger(); return a.all.done === vxVerbsComplete() && a.levels.reduce((t, l) => t + l.done, 0) === a.all.done; }), "the ledger screen and the ladder agree");

// Random states: every stage, skipped levels, old "mastered" words, misses, Anki cards, finished verbs.
const states = d.ev(() => {
  const was = JSON.stringify(S), out = [];
  for (let run = 0; run < 12; run++) {
    S.words = {}; const full = Math.random();
    ALL_GROUPS.forEach(g => g.decks.forEach(k => k.words.forEach((_, i) => {
      if (Math.random() > full) return;
      const ws = S.words[k.id + "_" + i] = { st: Math.floor(Math.random() * 8), wrong: Math.floor(Math.random() * 5), correct: 1 };
      if (Math.random() < 0.1) ws.sk = 1 + Math.floor(Math.random() * 3);
      if (Math.random() < 0.05) { ws.mastered = true; ws.st = Math.floor(Math.random() * 8); }
    })));
    const good = Math.random();
    vxCatalog().forEach(it => { if (Math.random() < 0.9 + good / 10) S.words[vxKey(it.id)] = { st: 5 }; });
    vxRequiredCells().forEach(c => { if (Math.random() < 0.9 + good / 10) S.verb.cov[c.x.inf] = (S.verb.cov[c.x.inf] || 0) | (1 << VX_COV.indexOf(c.t)); });
    out.push(same());
  }
  S = JSON.parse(was); vxCatalogReset(); return out;
});
ok(states.every(s => s.ok), "12 random states: the same counts", states.find(s => !s.ok));
ok(new Set(states.map(s => JSON.stringify(s.slow))).size === 12 && states.some(s => s.slow.vx_ledger > 20) && states.some(s => s.slow.comeback > 20), "…12 different ones, with finished verbs and comebacks");

// Along a study session: counted after every answer, and the levels follow at once.
const run = d.ev(() => {
  window.showCelebrateToast = () => {}; window.confettiBurst = () => {};
  const bad = [], levels = () => Object.fromEntries(Object.entries(slow()).map(([id, v]) => [id, ACHIEVEMENTS.find(a => a.id === id).tiers.filter(t => v >= t).length]));
  const keys = Object.keys(S.words).filter(k => S.words[k].st > 0 && !k.startsWith("vx")); let up = 0;
  for (let i = 0; i < 300; i++) {
    const key = keys[Math.floor(Math.random() * keys.length)], j = key.lastIndexOf("_"), w = { deckId: key.slice(0, j), idx: +key.slice(j + 1) }, ws = S.words[key], was = ws.st;
    ws.dueAt = Date.now() - 1; ws.sAt = Date.now() - 40 * 864e5;
    const right = Math.random() >= 0.15;
    if (right) applyCorrect(ws, { w, quiet: true }); else applyWrong(ws, { w });
    if (ws.st > was) up++;
    const s = same(), lv = levels();
    if (!s.ok) bad.push([i, s]);
    if (right) Object.keys(lv).forEach(id => { if ((S.ach[id] || 0) < lv[id]) bad.push([i, id, S.ach[id], lv[id]]); }); // (levels are given out on a right answer)
  }
  return { bad: bad.slice(0, 2), up };
});
ok(!run.bad.length && run.up > 100, `300 answers (${run.up} words moved up): the same counts after each, every level given the moment it's earned`, run);
// A deck that gets words while the app is open (Anki import, a new deck): counted from then on.
const grown = d.ev(() => { const k = ALL_GROUPS[0].decks[0]; k.words.push(k.words[0]); S.words[k.id + "_" + (k.words.length - 1)] = { st: 7, correct: 9 }; const s = same(); k.words.pop(); return [s.ok, same().ok]; });
ok(grown[0] && grown[1], "a deck that grows or shrinks is counted right");
ok(!d.errors.length, "no errors", d.errors.slice(0, 2));
console.log(fail ? `${fail} FAILED` : `all ${pass} passed`);
process.exit(fail ? 1 : 0);
