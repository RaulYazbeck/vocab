// The quests' own rules, one by one (29 Dec 2026: every quest was played by
// hand's pace — t-natural.mjs — and these could not be finished, or not the
// way their title says). Each is checked on the app's real counters:
//   • collections count a noun moved one day on (a noun takes three days);
//   • a round's best can be beaten; the world boss is there and has health;
//   • a run of 40 is two runs of 15; the word of the day can come today;
//   • "10 hits in a row", "from memory", "2 mistakes at most";
//   • a deck boss: the hits of every fight count;
//   • an hour that passed swaps the quest, and is never hidden in ❓;
//   • after midnight the study day goes on: night, never "early";
//   • the saga's full days are the week's;
//   • Start opens what is left (chain, twin decks); a verb form missed in a
//     bonus round doesn't stop the session; a meaning typed as shown is right.
//   node tools/day/run-suite.mjs tools/quests/t-rules.mjs      (APP=fr: the French app)
import { openApp } from "../verb-track/browser.mjs";
const { browser, page, errors } = await openApp();
const out = await page.evaluate(() => {
  const res = [], ok = (c, m, x) => res.push([!!c, m + (x !== undefined ? " — " + x : "")]);
  window.saveState = () => {}; window.saveLocalOnly = () => {}; window.saveToCloud = () => {};
  questEnsureToday();
  const Q = S.quests, rng = seededRandom(7);
  const T = id => byId(id), q = (tpl, target, p = {}) => ({ tpl, slot: T(tpl).slot, p, prog: 0, done: false, doneAt: 0, target });
  const fresh = () => { Q.m = freshQuestCounters(); return Q.m; };
  const RealDate = Date;
  const at = (h, f) => { const d = new RealDate(); d.setHours(h, 30, 0, 0); const t = d.getTime(); window.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(t); } static now() { return t; } }; try { return f(); } finally { window.Date = RealDate; } };

  // collections
  let m = fresh();
  const noun = (() => { for (const g of vocabGroups()) for (const d of g.decks) for (let i = 0; i < d.words.length; i++) { const w = pathWord(d.id, i), ws = getWS(d.id, i); if (posOf(w) === "noun" && !(ws.g && (ws.g.done || ws.g.d === todayISO()))) return w; } })();
  collectAttr(noun, "g"); collectAttr(noun, "g");
  ok(m.gSteps === 1 && T("b_gender").prog(m, q("b_gender", 5)) === 1, "a noun moved one day on counts, once a day", m.gSteps);

  // runs
  m = fresh();
  for (let i = 0; i < 40; i++) questEvent("answer", { mode: "path", ok: true, typed: true, w: noun, st: 3, it: "typed", ms: 3000 });
  ok(T("a_runs").prog(m, q("a_runs", 2, { len: 15 })) === 2, "40 in a row are two runs of 15", m.runs15);
  ok(T("a_runs").prog(m, q("a_runs", 2, { len: 8 })) >= 2, "…and more of 8", m.runs8);

  // best, world boss, word of the day
  const ctx = questContext();
  const best = S.games.rankBest; S.games.rankBest = {};
  ok(!T("c_best").ok(questContext()), "no best at your ranks: \"beat your best\" doesn't come");
  const g0 = ctx.games.find(id => { const g = getGame(id), r = gameRankOf(id), l = ((g.ranks || [])[r] || {}).stars || g.stars; return l; });
  const line = (g => ((g.ranks || [])[gameRankOf(g.id)] || {}).stars || g.stars)(getGame(g0));
  S.games.rankBest = { [g0]: [] }; S.games.rankBest[g0][gameRankOf(g0)] = line[2];
  ok(!bestBeatable(g0), "a best on the ★★★ line isn't asked for", g0);
  S.games.rankBest[g0][gameRankOf(g0)] = 1;
  ok(bestBeatable(g0) && T("c_best").ok(questContext()), "one with room above it is");
  S.games.rankBest = best;
  const wb = worldBossState(), hp = wb.hp, def = wb.defeated;
  wb.defeated = true; ok(!T("c_world").ok(questContext()) && T("c_world").left(q("c_world", 15)) === 0, "the world boss beaten: no quest for it, an open one is swapped");
  wb.defeated = false; wb.hp = 7; ok(T("c_world").ok(questContext()) && T("c_world").target(questContext()) === 7, "7 health left: 7 damage asked"); wb.hp = hp; wb.defeated = def;
  const wq = makeQuest(T("d_wotd"), questContext(), rng, "D"), ws = S.words[wq.p.key];
  ok(ws && !ws.sk && !ws.rt && !slipWaits(ws), "the word of the day can be asked today", wq.p.key);

  // games
  m = fresh();
  questEvent("game_end", { id: "rain", size: "full", stars: 1, result: { score: 50, correct: 12, wrong: 3, stats: { lostHearts: 3, clean: 11 } } });
  ok(m.rainClean === 1, "rain: 11 hits in a row, though the round ends with no heart left");
  questEvent("game_end", { id: "match", size: "full", stars: 1, result: { score: 50, correct: 24, wrong: 2, cleared: true, stats: { memory: true, clean: 2 } } });
  ok(m.memoryClear === 1 && m.matchClean === 2, "match: a round from memory with 2 mistakes counts, and its two clean boards");
  questEvent("game_end", { id: "timer", size: "full", stars: 1, result: { score: 50, correct: 25, wrong: 2, won: true } });
  ok(m.timerClean === 1, "timer: won with two mistakes");
  questEvent("game_end", { id: "timer", size: "full", stars: 1, result: { score: 50, correct: 25, wrong: 3, won: true } });
  ok(m.timerClean === 1, "…not with three");
  const d1 = vocabGroups()[0].decks[0].id, bq = q("c_deckboss", 30, { deck: d1 });
  questEvent("boss", { won: false, deck: d1, dealt: 12 }); questEvent("boss", { won: false, deck: d1, dealt: 9 });
  ok(T("c_deckboss").prog(m, bq) === 21, "a deck boss: two lost fights add up", T("c_deckboss").prog(m, bq));
  questEvent("boss", { won: true, perfect: true, deck: d1, dealt: 3 });
  ok(T("c_deckboss").prog(m, bq) === 30, "…beating it is enough");
  ok(T("c_deckboss").prog(m, q("c_deckboss", 1, { deck: d1 })) === 1 && T("c_deckboss").title(q("c_deckboss", 1, { deck: d1 })).startsWith("Beat"), "…and one drawn before stays \"Beat it\"");

  // hours
  fresh();
  for (const [id, h] of [["d_early", 10], ["d_lunch", 15], ["d_earlycore", 13], ["d_earlygrowth", 13], ["d_ankiwild", 19]]) {
    ok(at(h, () => questStuck(q(id, 1))), `${id}: swapped once its hour has passed`);
    ok(at(h - 7 < 5 ? 5 : h - 7, () => !questStuck(q(id, 1))), "…not before");
  }
  ok(at(1, () => { fresh().sessions.push({ t: Date.now(), n: 15, acc: 90, len: "quick" }); return T("d_night").prog(Q.m) === 1 && T("d_early").prog(Q.m) === 0; }), "a session at 01:30 is a late one, not an early one");
  let hid = 0, shown = 0; // (80 draws, more on a date that has few ❓: the draw depends on the day)
  { const L0 = Q.list, W0 = Q.weekend; at(7, () => { for (let i = 0; i < 80 || shown <= 3 && i < 800; i++) { questGenerate({ salt: i }); Q.list.filter(x => x.hidden).forEach(x => { shown++; const t = T(x.hidden.tpl); if (t.fam === "time" || t.late) hid++; }); } }); Q.list = L0; Q.weekend = W0; }
  ok(!hid && shown > 3, "❓ never hides a quest of an hour", shown + " drawn");

  // Start
  m = fresh();
  const [a, b] = ctx.metDecks.slice(0, 2).map(d => d.id), tw = q("a_twin", 20, { d1: a, d2: b });
  ok(T("a_twin").go(tw) === "focus:deck:" + a, "twin decks: the first"); m.decks[a] = 10; ok(T("a_twin").go(tw) === "focus:deck:" + b, "…then the second");
  const L = Q.list; Q.list = [Object.assign(q("a_plan", 1), { done: true }), q("b_gender", 5), q("c_games", 3), q("d_chain", 3)];
  ok(T("d_chain").go() === "game:gender", "the chain opens the next link", T("d_chain").go()); Q.list = L;

  // a meaning typed as the card shows it
  const w2 = (() => { for (const g of vocabGroups()) for (const d of g.decks) for (let i = 0; i < d.words.length; i++) { const w = pathWord(d.id, i); if (/ \/ /.test(String(w.en).replace(/\(.*?\)/g, "")) && pathCanReverse(w)) return w; } })();
  ok(w2 && reverseOk(gamePrompt(w2), w2) && !reverseOk(w2.en.split("/")[0] + "/ zebra", w2), "both meanings typed are right, one wrong is not", w2 && w2.en);

  // the weekly saga: "3 full quest days this week" counts the week's days, also those before its chapter began
  const sg = Q.saga, qd = Q.qdays; questEnsureWeek();
  Q.qdays = [todayISO(), todayISO()]; Q.saga = { week: Q.week.key, idx: 0, done: false, ch: [{ id: "days", target: 3, base: 2, title: "x" }, { id: "ok", target: 1e6, base: 0, title: "y" }, { id: "ok", target: 1e6, base: 0, title: "z" }] };
  ok(sagaProgress().prog === 2, "saga: full days before the chapter count", sagaProgress().prog);
  Q.saga = sg; Q.qdays = qd;

  // a verb form missed in a bonus round
  startPathSession("quick", { noBonus: true });
  const ex = vxPracticeItems(6)[0], vw = vxWord(ex);
  let threw = "";
  gameRun = { summaries: [{ result: { missed: [vw, noun] } }] };
  try { resumePathAfterBonus(); } catch (e) { threw = String(e); }
  ok(!threw && pathSession && document.getElementById("p-card"), "a verb form missed in a bonus round: the session goes on", threw || "ok");
  endPathSession(true);
  return res;
});
await browser.close();
out.push([!errors.length, "no page errors" + (errors.length ? " — " + errors[0] : "")]);
out.forEach(([c, m]) => console.log(c ? "✓" : "✗", m));
const bad = out.filter(x => !x[0]).length;
console.log(bad ? `${bad} FAILED` : `all ${out.length} passed`);
process.exit(bad ? 1 : 0);
