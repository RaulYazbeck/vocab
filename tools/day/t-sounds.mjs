// Every game's answers have a sound a phone can play (feedback.js, GAME
// SOUNDS): each Today bonus game is played by random taps and typed
// answers, right and wrong; every answer it scores (ctx.award) or counts
// as a miss (ctx.missed) must come with an answer cue — playRight,
// playCombo, playSuccess, playMiss, playNear or playBossHit; a tap's pop
// or the clock's tick doesn't count. And each cue's notes sit where a
// phone's speaker plays (some note ≥ 300 Hz, loud enough), the miss too
// (it was at 185–220 Hz: silent on a phone). Also: the sound wakes up
// from any stopped state (iOS "interrupted"), not only "suspended".
// Serve the repo (node run-suite.mjs t-sounds.mjs); APP=fr for French.
import { openApp } from "../verb-track/browser.mjs";
const APP = process.env.APP || "de";
const { browser, page, errors } = await openApp({ app: APP });
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x); } };

const r = await page.evaluate(async () => {
  window.saveState = () => {}; window.speak = () => {}; window.showCelebrateToast = () => {}; window.confettiBurst = () => {};
  SOUND.sfx = true; if (typeof S.mutedUntil !== "undefined") S.mutedUntil = 0;
  const out = { games: [], notes: {}, wake: null };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // Every note a cue plays, by cue — the notes themselves, not the speaker.
  let calls = [], within = "";
  // (Verb Thread sounds each column as you check it: a word whose last column is right, after a wrong
  // one, is counted missed on the column's own right tone — its miss sounded where it happened.
  // That tone, played directly, is a cue too — 23 Dec 2026: one red run in several, nothing silent.)
  window.playNotes = (notes, volume) => { if (!within && volume >= 0.18) calls.push({ name: "columnTone", t: performance.now() }); if (within) (out.notes[within] = out.notes[within] || []).push({ f: notes.map(n => n.freq), v: volume }); };
  const CUES = ["playRight", "playCombo", "playSuccess", "playMiss", "playNear", "playBossHit"];
  [...CUES, "playPop", "playTick"].forEach(name => {
    const f = window[name];
    window[name] = function (...a) { calls.push({ name, t: performance.now() }); const was = within; within = name; try { return f.apply(this, a); } finally { within = was; } };
  });
  // playSuccess / playFailure (Today's chimes) play without playNotes for the failure: note it as a call only
  startPathSession("regular", { noBonus: true });
  const base = uniqWords(pathSession.items.map(x => x.w).filter(Boolean)).filter(w => !w.vx && isMet(w.deckId, w.idx));
  const pool = uniqWords(base).slice(0, 24).map(w => ({ ...w, anki: false }));
  endPathSession(true);
  for (const id of PATH_BONUS_IDS) {
    const g = getGame(id);
    if (!g || !gameUsableNow(g)) continue;
    const req = gameRequirement(g, pool, "bonus");
    if (!req.ok) { out.games.push({ id, skipped: req.reason }); continue; }
    try { localStorage.setItem("gv_game_intro_" + id, "1"); } catch (e) {}
    gameRun = { kind: "surprise", ids: [id], i: 0, summaries: [], pool, size: "bonus", title: "🎁 Bonus", onDone: () => {} };
    launchGame(id, { pool, size: "bonus", twist: "" });
    for (let t = 0; t < 30 && document.getElementById("g-go"); t++) { await wait(150); const b = document.getElementById("g-go"); if (b) b.click(); }
    await wait(2300); // countdown
    const ctx = activeGame && activeGame.ctx;
    if (!ctx) { out.games.push({ id, skipped: "no game" }); continue; }
    // the answers the game scores or counts as missed
    const answers = [];
    const aw = ctx.award, ms = ctx.missed;
    ctx.award = function (...a) { answers.push({ k: "right", t: performance.now() }); return aw.apply(this, a); };
    ctx.missed = function (...a) { answers.push({ k: "miss", t: performance.now() }); return ms.apply(this, a); };
    calls = [];
    for (let step = 0; step < 45 && activeGame && !activeGame.ctx.finished; step++) {
      const scr = document.getElementById("game-screen");
      if (!scr) break;
      const input = scr.querySelector("input[type=text]:not([disabled])");
      const cont = scr.querySelector(".g-continue-btn, #g-continue, .g-teach button");
      if (cont && cont.offsetParent && Math.random() < 0.7) cont.click();
      else if (input && input.offsetParent) {
        const w = pool.find(w => scr.innerText.includes(gamePrompt(w)));
        input.value = !w || step % 3 === 0 ? "falsch" : gameForm(w);
        input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      } else {
        // Verb Thread: a choice in the open column, then Check, as a person plays it. (Random taps among its
        // 14 buttons sometimes never reached Check with something chosen: no answer at all, a red run
        // with nothing wrong in the game — 22 Dec 2026.)
        // (Scramble: a free letter or Reveal — random taps on the filled slots and ⌫ take letters back, and
        // some runs never finished a word — 23 Dec 2026.)
        const check = scr.querySelector("#vt-check:not([disabled])");
        const bs = [...scr.querySelectorAll(scr.querySelector("#vt-wrap") ? ".vt-row.on .vt-chip" : scr.querySelector(".sc-tile:not([disabled])") ? ".sc-tile, #sc-give" : "#g-stage button, #g-stage [role=button], #g-stage .tf-btn")].filter(b => b.offsetParent && !b.disabled);
        if (check && check.offsetParent) check.click();
        else if (bs.length) bs[Math.floor(Math.random() * bs.length)].click();
      }
      await wait(240);
    }
    // each answer: an answer cue within 60 ms of it
    const cueAt = calls.filter(c => CUES.includes(c.name) || (id === "thread" && c.name === "columnTone")).map(c => c.t);
    const silent = answers.filter(a => !cueAt.some(t => Math.abs(t - a.t) < 60));
    out.games.push({ id, right: answers.filter(a => a.k === "right").length, miss: answers.filter(a => a.k === "miss").length, silent: silent.map(a => a.k), cues: [...new Set(calls.map(c => c.name))] });
    if (typeof quitAllGames === "function") quitAllGames(); else stopActiveGame();
    gameRun = null;
    await wait(100);
  }
  // every cue, played once on its own (the notes it makes)
  within = ""; out.notes = {};
  ["playRight", "playMiss", "playNear", "playBossHit", "playSuccess"].forEach(n => window[n]());
  window.playCombo(5);
  // waking: a context that iOS left "interrupted" is resumed (not only "suspended")
  let resumed = 0;
  audioCtx = { state: "interrupted", resume() { resumed++; this.state = "running"; return Promise.resolve(); } };
  audioWake();
  const afterInterrupted = resumed;
  audioCtx.state = "suspended"; document.dispatchEvent(new Event("pointerdown"));
  out.wake = { interrupted: afterInterrupted, onTap: resumed };
  audioCtx = null;
  return out;
});
for (const g of r.games) {
  if (g.skipped) { console.log(`  · ${g.id}: not offered here (${g.skipped})`); continue; }
  // (a generated verb form — Conjugation Slots, Verb Thread — is no deck word: it's neither scored nor
  // missed through the word's hooks, but its cue still plays)
  ok(g.right + g.miss > 0 || g.cues.some(c => c !== "playPop" && c !== "playTick"), `${g.id}: answered (${g.right} right, ${g.miss} missed${g.right + g.miss ? "" : " — generated forms, by their cues"})`);
  ok(!g.silent.length, `${g.id}: every answer has its sound (${g.cues.join(", ")})`, `silent: ${g.silent.join(", ")}`);
}
const played = r.games.filter(g => !g.skipped);
ok(played.length >= 12, `${played.length} games played`);
ok(played.some(g => g.miss > 0) && played.some(g => g.right > 0), "right and wrong answers among them");
for (const [cue, list] of Object.entries(r.notes)) {
  const loud = list.flatMap(c => c.f.filter(f => f >= 300).map(() => c.v)).reduce((a, b) => Math.max(a, b), 0);
  ok(loud >= 0.1, `${cue}: a note a phone's speaker plays (≥ 300 Hz, volume ${loud})`, JSON.stringify(list));
}
ok(["playRight", "playMiss", "playNear", "playBossHit", "playSuccess", "playCombo"].every(c => r.notes[c]), "every cue makes notes", Object.keys(r.notes).join(","));
ok(r.wake.interrupted === 1 && r.wake.onTap === 2, "the sound wakes from \"interrupted\" (iOS), and on a tap", JSON.stringify(r.wake));
ok(!errors.length, "no page errors", errors.slice(0, 3).join("\n"));
console.log(`\nsounds (${APP}): ${pass} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
