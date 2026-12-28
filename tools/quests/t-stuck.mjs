// Extra practice and quests that ask for words "up a stage" (28 Dec 2026: with
// the day's work done and "3 words of a deck up a stage" one short, every
// session was one card, the same word each time — one that couldn't move up).
//   • nothing owed: every plain start is a whole session, the words take turns;
//   • such a quest is brought words an answer can move, and gets finished;
//   • one that can't be finished any more today is swapped, for free;
//   • its target never asks for more words than can move today;
//   • Blitz's points add up over the day, bonus rounds too, and fit the rank;
//     an open quest from before gets the smaller target;
//   • "Rank up X" never comes for a game already at the last rank;
//   • the usage log keeps every event's time.
//   node tools/day/run-suite.mjs tools/quests/t-stuck.mjs      (APP=fr: the French app)
import { openApp } from "../verb-track/browser.mjs";
const { browser, page, errors } = await openApp();
const out = await page.evaluate(() => {
  const res = [], ok = (c, m, x) => res.push([!!c, m + (x !== undefined ? " — " + x : "")]);
  window.saveState = () => {}; window.saveLocalOnly = () => {}; window.saveToCloud = () => {};
  const DAY = 864e5, now = Date.now();
  // a day whose work is done: every met word well before its review
  const words = [];
  vocabGroups().forEach(g => g.decks.forEach(d => d.words.forEach((w, i) => { const ws = S.words[d.id + "_" + i]; if (ws && ws.st && !ws.rt && !ws.sk) words.push({ d, i, k: d.id + "_" + i, ws }); })));
  const rest = (ws, st = 5) => { ["lrn", "rp", "fl", "tmw", "pc", "cf", "mix"].forEach(f => delete ws[f]); Object.assign(ws, { st, pk: Math.max(ws.pk || 0, st), k: 1, sAt: now - DAY, dueAt: now + 20 * DAY, lastAnsweredAt: now - 3 * DAY }); };
  words.forEach(({ ws }, n) => { rest(ws, 2 + n % 4); ws.lastAnsweredAt -= n * 60000; });
  const movable = ws => { ws.sAt = now - 6 * DAY; ws.dueAt = now + 2 * DAY; };
  const by = {}; words.forEach(x => (by[x.d.id] = by[x.d.id] || []).push(x));
  const deck = Object.values(by).sort((a, b) => b.length - a.length)[0], id = deck[0].d.id;
  S.path.deadline = addDays(studyToday(), 200);
  window.pathOwed = () => ({ words: 0, fresh: 0, vxDue: 0, vxNew: 0, cells: 0, sheets: 0, cx: 0, total: 0 });
  window.pathNewQuota = () => ({ left: 0, quota: 0, reason: "done" });
  window.vxDueItems = () => ({ fix: [], due: [] }); window.vxNewCandidates = () => []; window.vxOpenCells = () => []; window.vxSheetsToday = () => [];
  questEnsureToday();
  const q = (tpl, target, p = {}, slot = byId(tpl).slot) => ({ tpl, slot, p, prog: 0, done: false, doneAt: 0, target });
  const quests = (b, c = q("c_games", 20)) => { S.quests.m = freshQuestCounters(); S.quests.m.ok = 50; S.quests.weekend = null;
    S.quests.list = [Object.assign(q("a_plan", 20), { done: true, prog: 20 }), b, c, Object.assign(q("d_night", 1), { done: true, prog: 1 })]; invalidatePathScan(); };
  const crown = () => q("b_crown", 3, { deck: id });
  // answers every card of the open session right, as the app books them
  const play = () => { const s = pathSession, keys = []; s.items.forEach(it => { if (!it.w || it.w.vx || it.t === "learn" || it.warm) return; const ws = getWS(it.w.deckId, it.w.idx); keys.push(wordKey(it.w));
    applyCorrect(ws, { w: it.w, quiet: true }); }); endPathSession(false); return keys; };

  // 1. the bug itself: two of three done, no word of the deck can move
  quests(crown()); S.quests.m.upDeck[id] = 2; questRecompute(true);
  // (the lowest-stage word: the one that used to come every time)
  rest(deck[0].ws, 1);
  ok(S.quests.list[1].prog === 2 && !S.quests.list[1].done, "the deck quest stands at 2/3");
  ok(!deck.some(x => canStepUp(x.ws)), "no word of its deck can move up today");
  const seen = [];
  for (let r = 0; r < 4; r++) { startPathSession("quick"); ok(pathSession && pathSession.practice, `round ${r + 1}: extra practice`); seen.push(play()); }
  ok(seen.every(k => k.length === 15), "four rounds with nothing owed: whole sessions", seen.map(k => k.length).join(" "));
  ok(new Set(seen.flat()).size === 60, "no word came twice in the four", new Set(seen.flat()).size);
  // (a deck, a level… with nothing due: the words take turns there too)
  const f1 = focusWords("deck", id).slice(0, 5).map(x => x.d.id + x.i); focusWords("deck", id).slice(0, 5).forEach(x => { x.ws.lastAnsweredAt = Date.now(); });
  ok(!focusWords("deck", id).slice(0, 5).some(x => f1.includes(x.d.id + x.i)), "a deck's focus session: other words the next time");

  // 2. it can't be finished today: swapped for free, for one that can
  const tok = S.quests.tokens;
  questSwapStuck();
  const nb = S.quests.list[1];
  ok(nb.tpl !== "b_crown" && nb.slot === "B" && !nb.done && !questStuck(nb), "a quest no answer can finish is swapped", nb.tpl);
  ok(S.quests.tokens === tok, "…without a reroll token");
  // 3. one word can move: it is the one that comes, and it finishes the quest
  quests(crown()); S.quests.m.upDeck[id] = 2; questRecompute(true);
  const last = deck[deck.length - 1]; movable(last.ws); last.ws.st = 4;
  questSwapStuck();
  ok(S.quests.list[1].tpl === "b_crown", "one word left that can move: the quest stays");
  startPathSession("quick");
  ok(pathSession.items.some(x => x.nudge && wordKey(x.w) === last.k), "…and that word is in the session");
  play();
  ok(S.quests.list[1].done, "…which finishes it");
  // …during a session nothing is swapped
  quests(crown()); startPathSession("quick"); questSwapStuck();
  ok(S.quests.list[1].tpl === "b_crown", "never swapped in the middle of a session"); endPathSession(true);

  // 4. targets: never more words than can move today
  const ups = words.filter((_, n) => n % 3 === 0); words.forEach(x => rest(x.ws, x.ws.st)); ups.forEach((x, n) => { movable(x.ws); x.ws.st = 2 + n % 4; if (n % 2) x.ws.pk = 6; });
  quests(crown()); const c = questContext();
  c.scan.due = 200; c.st4due = c.st5due = 60; // (much due, all of it for the first time after a miss: none of it moves up)
  let n = 0;
  QT.filter(t => t.up).forEach(t => { if (!t.ok(c)) return; for (let s = 1; s <= 5; s++) { const x = makeQuest(t, c, seededRandom(s), t.slot); n++; if (questStuck(x)) ok(false, `${t.id}: ${x.target} asked, more than can move`); } });
  ok(n >= 15, "up-a-stage quests drawn: every one can be finished", n);
  words.forEach(x => rest(x.ws, x.ws.st)); invalidatePathScan();
  const c0 = questContext(); c0.scan.due = 200; c0.st4due = c0.st5due = 60;
  const none = QT.filter(t => t.up && t.ok(c0)).map(t => t.id);
  ok(!none.length, "none drawn on a day no word can move up", none.join(" "));

  // 5. Blitz
  const blitz = (score, size = "full") => questEvent("game_end", { id: "blitz", size, stars: 1, rank: 4, result: { score, correct: 6, stats: { fast: 1 }, cleared: true } });
  S.games.rank.blitz = 4;
  quests(q("b_up", 5), q("c_blitz", 300)); questEase();
  ok(S.quests.list[2].target === 200, "an open Blitz quest at 💎: 300 → 200", S.quests.list[2].target);
  blitz(80, "bonus"); blitz(70); ok(S.quests.list[2].prog === 150 && !S.quests.list[2].done, "rounds add up, a bonus round too", S.quests.list[2].prog);
  blitz(60); ok(S.quests.list[2].done, "…and finish it");
  const g = getGame("blitz"), st = g.ranks.map(r => (r.stars || g.stars).join("/"));
  ok(g.ranks.every((r, i) => !i || (r.stars || g.stars).every((x, j) => x <= (g.ranks[i - 1].stars || g.stars)[j])), "Blitz's stars never ask more at a harder rank", st.join(" · "));
  // (a round without a mistake at a steady 2.8 s a question reaches 3★ at every rank)
  const perfect = r => { let p = 0; for (let k = 1; k <= Math.floor(r.limit / 2800); k++) p += 10 * comboMult(k); return p; };
  ok(g.ranks.every(r => perfect(r) >= (r.stars || g.stars)[2]), "3★ can be reached at every rank", g.ranks.map(perfect).join(" "));

  // 6. rank-ups
  GAMES.forEach(x => { S.games.rank[x.id] = 4; S.games.rankStars[x.id] = [3, 3, 3, 3, 2]; });
  const c6 = questContext();
  ok(!byId("c_rankgame").ok(c6) && !byId("c_rankup").ok(c6), "no rank-up quest with every game at 💎");

  // 7. the log
  logEvent("vx_ans", { k: "x", t: "pr", ok: true });
  const e = _usageLog().slice(-1)[0];
  ok(typeof e.t === "number" && e.tn === "pr" && e.e === "vx_ans", "an event's own time is never replaced", JSON.stringify(e));
  const old = [{ t: "pf", e: "vx_ans" }, { t: 5, e: "answer" }, { t: "pr", e: "vx_ans" }, { t: 9, e: "answer" }]; _usageFixTimes(old);
  ok(old.map(x => x.t).join() === "5,5,5,9" && old[2].tn === "pr", "old events get their time back", JSON.stringify(old));
  return res;
});
await browser.close();
out.push([!errors.length, "no page errors" + (errors.length ? " — " + errors[0] : "")]);
out.forEach(([c, m]) => console.log(c ? "✓" : "✗", m));
const bad = out.filter(x => !x[0]).length;
console.log(bad ? `${bad} FAILED` : `all ${out.length} passed`);
process.exit(bad ? 1 : 0);
