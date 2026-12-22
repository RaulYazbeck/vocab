// 🍀 Lucky drops follow the work (js/quests.js LUCKY): one roll per 40
// right answers, made when a session or game round ends — 10 %, sure by
// the 7th roll, 2 a day at most. Entering a session, answering twice and
// leaving, again and again, earns nothing; a mock's answers neither.
// Serve the repo (node ../day/run-suite.mjs ../quests/t-lucky.mjs).
import { openApp } from "../verb-track/browser.mjs";
const { browser, page, errors } = await openApp();
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x); } };

const r = await page.evaluate(() => {
  window.saveState = () => {}; window.showCelebrateToast = () => {};
  questEnsureToday();
  const Q = S.quests, out = {};
  const fresh = () => { Q.lucky = 0; Q.luckySince = 0; Q.luckPts = 0; Q.luckyToday = 0; Q.luckyDay = Q.day; Q.pending = []; };
  const session = (right, abandoned = false) => {
    for (let i = 0; i < right; i++) questEvent("answer", { mode: "path", ok: true, typed: true });
    questEvent("session_end", { kind: "path", len: "regular", abandoned, stats: { answered: right, correct: right }, ms: 60000 });
  };
  // 1. the old trick: enter, two answers, leave — fifty times
  // (no luck in the dice here: only what the work earns can show)
  const rnd = Math.random; Math.random = () => 0.5;
  fresh();
  for (let k = 0; k < 50; k++) session(2, true);
  out.farm = { lucky: Q.lucky, pts: Q.luckPts, rolls: Q.luckySince };
  Math.random = rnd;
  // …a hundred answers in those fifty visits are still worth their rolls (two), nothing more
  // 2. the pity: 7 rolls' worth (280 right answers) brings one for sure
  let always = true;
  for (let t = 0; t < 40; t++) { fresh(); for (let k = 0; k < 7; k++) session(40); if (Q.lucky < 1) always = false; }
  out.pity = always;
  // 3. never more than 2 a day, however much is done
  fresh(); for (let k = 0; k < 40; k++) session(40);
  out.cap = { lucky: Q.lucky, pts: Q.luckPts };
  // 4. a day of ~200 right answers in 7 sessions, over many days: about one
  let total = 0; const days = 400;
  fresh(); Q.luckySince = 0;
  for (let d = 0; d < days; d++) { Q.luckyDay = ""; Q.lucky = 0; for (let k = 0; k < 7; k++) session(29); total += Q.lucky; }
  out.perDay = total / days;
  // 5. a game round's right answers count; a mock's don't
  // (no luck in the dice here either: a chest won would start the count again)
  Math.random = () => 0.5;
  fresh(); questEvent("game_end", { id: "gender", size: "bonus", stars: 1, result: { correct: 40, goalCorrect: 40 } });
  out.game = Q.luckPts + Q.luckySince * 40;
  Math.random = rnd;
  fresh(); for (let i = 0; i < 60; i++) questEvent("answer", { mode: "grammar", ok: true, typed: true, mock: true });
  out.mock = Q.luckPts;
  // 6. a new day: points carried over are one roll at most
  fresh(); Q.luckPts = 39 * 5; Q.luckyDay = "2000-01-01"; questMaybeLucky();
  out.morning = Q.luckPts;
  return out;
});
ok(r.farm.lucky === 0 && r.farm.rolls <= 2, "enter, answer twice, leave — 50 times: no chest (100 answers: 2 rolls at most)", JSON.stringify(r.farm));
ok(r.pity, "7 rolls' worth of work (280 right answers): always one");
ok(r.cap.lucky === 2 && r.cap.pts < 40, "1,600 right answers in a day: 2 chests, no more (and nothing saved up)", JSON.stringify(r.cap));
ok(r.perDay > 0.7 && r.perDay < 1.3, `a normal day (≈200 right answers): ${r.perDay.toFixed(2)} a day`);
ok(r.game === 40, "a game round's right answers earn their roll", r.game);
ok(r.mock === 0, "a mock's answers earn nothing", r.mock);
ok(r.morning <= 40, "the next morning: one roll at most from the day before", r.morning);
ok(!errors.length, "no page errors", errors.slice(0, 3).join("\n"));
console.log(`\nlucky drops: ${pass} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
