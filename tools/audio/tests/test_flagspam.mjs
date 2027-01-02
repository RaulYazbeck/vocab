// The ⚑ beside the word, under spam: real taps, clicks and keys on it, in its sheet and all around it, in
// any order, as fast as a finger and faster, on every kind of card. After each burst the app must still agree
// with itself: one sheet at most, the ⚑ lit only when flagged, no answer graded twice, nothing left behind.
//   node tools/audio/tests/run.mjs flagspam      (LANG_APP=fr: the French app · SEED=2 · ROUNDS=24)
import { launch, BASE as B, OUT } from "./common.mjs";
const app = process.env.LANG_APP || "de", rounds = +(process.env.ROUNDS || 24), seed = +(process.env.SEED || 1);
let s0 = seed * 7919 + 13; const rnd = () => (s0 = (s0 * 1103515245 + 12345) % 2147483648) / 2147483648, pick = a => a[Math.floor(rnd() * a.length)];
let pass = 0, fail = 0; const trail = [], seen = new Set();
const ok = (c, m, x = "") => { if (c) pass++; else if (fail++, !seen.has(m) && seen.add(m) && seen.size <= 25) console.log("  ✗ FAIL:", m, JSON.stringify(x), "\n      after:", trail.slice(-22).join(" ")); };
const said = (c, m, x) => { ok(c, m, x); if (c) console.log("  ✓", m); };
const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
const page = await ctx.newPage(), errs = []; page.on("pageerror", e => errs.push(e.message)); page.setDefaultTimeout(6000);
await page.addInitScript(() => {
  speechSynthesis.speak = () => {};
  // (how many keyboard listeners are on the document — the sheet's: an orphan would answer for a sheet long closed)
  window.__keys = new Set(); const A = document.addEventListener, R = document.removeEventListener;
  document.addEventListener = function (t, f, o) { if (t === "keydown") __keys.add(f); return A.call(this, t, f, o); };
  document.removeEventListener = function (t, f, o) { if (t === "keydown") __keys.delete(f); return R.call(this, t, f, o); };
});
await page.goto(`${B}/${app}/index.html`);
await page.waitForFunction(() => typeof AUDIO !== "undefined" && AUDIO.ready && AUDIO.remote, null, { timeout: 20000 });
await page.evaluate(() => { const o = document.getElementById("audio-offer"); if (o) o.remove(); return audioDownload(["w", "s"]); });
const wait = ms => page.waitForTimeout(ms);
await page.evaluate(() => {
  const d = vocabGroups()[0].decks[0]; d.words.forEach((w, i) => { const ws = getWS(d.id, i); ws.st = 3; ws.correct = 3; });
  window.__pool = ALL_GROUPS[0].decks.flatMap(d => d.words.map((w, i) => ({ ...w, deckId: d.id, deckName: d.name, idx: i, anki: false }))); __pool.forEach(w => { const ws = getWS(w.deckId, w.idx); ws.st = 3; ws.correct = 3; });
  const clean = () => { document.querySelectorAll(".modal-overlay").forEach(m => m.id === "audio-flag-sheet" ? m.querySelector("#af-no").click() : m.remove()); pathSession = null; if (document.getElementById("game-screen")) try { quitGame(); } catch (e) {} showGameScreen(); _mistakeHoldUntil = 0; };
  const today = (t, i) => { startPathSession("long"); const s = pathSession; s.items = [0, 7, 14, 21, 28].map(k => ({ t, w: pathWord(d.id, (i + k) % 40) })); s.i = -1; s.repairOffered = true; pathNext(); };
  window.SCENES = {
    typed: i => { clean(); today("typed", i); document.getElementById("p-input").value = "xq"; pathCheckTyped(); },
    right: i => { clean(); today("typed", i); document.getElementById("p-input").value = gameForm(pathSession.cur.w); pathCheckTyped(); },
    choice: i => { clean(); today("choice", i); pathAnswerChoice(pathSession.cur.opts.findIndex(o => o.correct)); },
    learn: i => { clean(); today("learn", i); },
    drill: i => { clean(); selectedIds.clear(); selectedIds.add(d.id); S.unlocked[d.id] = 40; activeMode = "drill"; voiceEnabled = false; startSession(); document.getElementById("german-input").value = "xq"; checkDrill(); },
    course: i => { clean(); const L = Object.values(CX.sets).flatMap(s => (s.items || []).filter(it => cxItemKind(s, it) === "type" && cxSayAll(it, s).some(audioHas)).slice(0, 1).map(it => ({ set: s.id, item: it, first: true }))); document.getElementById("main-screen").innerHTML = '<div class="screen grammar course"><div id="host"></div></div>'; cxRun(document.getElementById("host"), [L[i % L.length], L[(i + 1) % L.length]], { kind: "drill", onDone() {} }); cxAnswered(false, "xq", { ok: false, right: _cx.list[0].item.a[0] }); },
    game: async i => { clean(); launchGame("typerush", { pool: window.__pool, size: "full" });
      for (let k = 0; k < 40 && !document.querySelector("#game-screen input:not([disabled])"); k++) { const go = [...document.querySelectorAll("#game-screen .g-big-btn")].find(x => /let.?s go|start|play/i.test(x.textContent)); if (go) go.click(); await new Promise(r => setTimeout(r, 120)); }
      const q = document.querySelector("#game-screen input"); q.value = "xq"; q.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await new Promise(r => setTimeout(r, 150)); if (!document.querySelector(".g-teach-card .af-slot")) document.querySelector("#game-screen .g-big-btn").click(); },
  };
  window.ST = () => { const b = _audioSlot(), r = b && !b.hidden && b.getBoundingClientRect(), sh = document.querySelectorAll("#audio-flag-sheet"); return {
    sheets: sh.length, overlays: document.querySelectorAll(".modal-overlay").length, ids: [...document.querySelectorAll(".modal-overlay")].map(m => (m.id || m.className) + ":" + m.innerText.slice(0, 30)), t: b && b.dataset.flag, hidden: !b || b.hidden, lit: !!b && b.classList.contains("on"), flagged: !!b && audioFlagNote(b.dataset.flag) !== null, clip: !!b && audioHas(b.dataset.flag),
    box: r && r.width ? [r.x, r.y, r.width, r.height] : null, n: audioFlagCount(), keys: [...__keys].filter(f => String(f).includes("typing a note")).length, snd: !!AUDIO.el && !AUDIO.el.paused && !AUDIO.el.ended, edge: !!document.querySelector("#audio-flag.on"), wide: document.scrollingElement.scrollWidth <= innerWidth + 1, hold: !!document.querySelector(".af-slot.on") }; };
});
const st = () => page.evaluate(() => ST()), mid = b => [b[0] + b[2] / 2, b[1] + b[3] / 2];
// what an answer changes: the words, the verbs, the course, the plan — a ⚑ touches none of it
const graded = () => page.evaluate(() => JSON.stringify([S.words, S.verb, S.course, S.exp, pathSession && [pathSession.i, pathSession.items.length], typeof _cx !== "undefined" && _cx && _cx.i]));
const keys0 = (await st()).keys;
const scene = async (k, i) => { trail.push("‖" + k); await page.evaluate(([k, i]) => SCENES[k](i), [k, i]); await page.waitForFunction(() => _audioSlot() && !_audioSlot().hidden, null, { timeout: 4000 }).catch(() => {}); await wait(350); };
const tap = async (x, y, n = 1, gap = 0) => { for (let i = 0; i < n; i++) { await page.mouse.click(x, y); if (gap) await wait(gap); } };
const on = async sel => { const r = await page.evaluate(s => { const e = document.querySelector(s); if (!e || e.hidden) return null; const r = e.getBoundingClientRect(); return r.width ? [r.x, r.y, r.width, r.height] : null; }, sel); if (r) await tap(...mid(r)); return !!r; };
const closeAll = async () => { await page.evaluate(() => { const n = document.getElementById("af-no"); if (n) n.click(); document.querySelectorAll(".modal-overlay").forEach(m => m.remove()); }); await wait(60); };

console.log("1. hammered on the spot, every kind of card, every pace");
for (const k of ["typed", "right", "choice", "learn", "drill", "course", "game"]) {
  let bad = fail;
  for (const [n, gap] of [[2, 0], [3, 0], [5, 30], [8, 90], [12, 0]]) {
    await scene(k, n); let a = await st(); if (!a.box) { ok(false, k + ": no ⚑ on the card", a); break; }
    const g = await graded(), f = a.n; trail.push(`${n}×⚑ ${gap}ms`);
    await tap(...mid(a.box), n, gap); await wait(120); const b = await st();
    ok(b.sheets === 1 && b.overlays === 1, `${k}: ${n} taps ${gap} ms apart: one sheet, open`, b); ok(b.keys === keys0 + 1, `${k}: one listener for it`, [keys0, b.keys]);
    ok(b.n === f, `${k}: nothing flagged by it`, [f, b.n]); ok(await graded() === g, `${k}: the card hasn't moved, nothing graded`);
    await page.keyboard.press("Escape"); await wait(80); const c = await st(); ok(!c.sheets && !c.snd && c.keys === keys0 && c.n === f, `${k}: Esc: closed, silent, nothing left`, c);
  }
  if (fail === bad) console.log("  ✓", k);
}

console.log("2. the buttons of the sheet, hammered");
await page.evaluate(() => audioClearFlags());
await scene("typed", 3); let a = await st(); const W = a.t, flag = async () => { await wait(650); await tap(...mid((await st()).box)); await wait(700); };
await flag(); await page.evaluate(() => { const b = document.getElementById("af-yes"); b.click(); b.click(); b.click(); }); await wait(100);
said((await st()).n === 1 && await page.evaluate(t => _audioLogList("flags").find(f => f.t === t).ids.length, W) === 1, "Flag tapped three times at once: flagged once", await page.evaluate(() => S.voiceLog.flags));
await flag(); for (let i = 0; i < 7; i++) await on('.af-chip[data-why="voice cut off"]'); for (let i = 0; i < 4; i++) await on('.af-chip[data-why="unclear"]');
await tap(...mid(await page.evaluate(() => { const r = document.getElementById("af-play").getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })), 9); await wait(200);
said((await st()).sheets === 1 && (await st()).snd, "▶ nine times: it plays, one sound"); await on("#af-yes"); await wait(100);
said(await page.evaluate(t => audioFlagNote(t), W) === "voice cut off", "a reason tapped seven times is on, four times is off", await page.evaluate(t => audioFlagNote(t), W));
await flag(); await page.evaluate(() => { const b = document.getElementById("af-off"); b.click(); b.click(); b.click(); }); await wait(100); a = await st();
said(a.n === 0 && !a.lit && !a.sheets, "Remove tapped three times: gone, the ⚑ unlit", a);
// three fast taps on Flag, real ones: the 2nd and 3rd land on what was under the sheet
const g2 = await graded(); await flag(); { const r = await page.evaluate(() => { const r = document.getElementById("af-yes").getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }); await tap(...mid(r), 3); } await wait(200); a = await st();
said(a.n === 1 && !a.sheets && await graded() === g2, "Flag tapped three times by hand: flagged, and the card under it hasn't moved", a);
{ const g = await graded(); await flag(); const r = await page.evaluate(() => { const r = document.getElementById("af-no").getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }); await tap(...mid(r), 4); await wait(200); said(await graded() === g && !(await st()).overlays, "Cancel tapped four times: closed, nothing under it pressed"); }

console.log("3. from the keyboard");
await scene("typed", 5); await page.evaluate(() => audioClearFlags());
await page.evaluate(() => _audioSlot().focus()); await page.keyboard.press("Space"); await wait(150); ok((await st()).sheets === 1, "Space opens it");
for (let i = 0; i < 4; i++) { await page.keyboard.press("Space"); await wait(40); } a = await st(); said(a.sheets === 1 && a.keys === keys0 + 1, "Space again and again: still the one sheet, one listener", [a, keys0]);
await page.keyboard.press("Escape"); await wait(100); a = await st(); said(!a.sheets && a.keys === keys0, "Esc closes it for good", [a, keys0]);
{ const n = (await st()).n; await page.evaluate(() => { document.activeElement.blur(); }); await page.keyboard.press("Escape"); await wait(100); said((await st()).n === n && !(await st()).sheets, "a key after that flags nothing"); }
await scene("typed", 6); await page.evaluate(() => { audioClearFlags(); _audioSlot().focus(); }); await page.keyboard.down("Enter"); for (let i = 0; i < 8; i++) await page.keyboard.down("Enter"); await page.keyboard.up("Enter"); await wait(200); a = await st();
said(a.sheets === 1 && a.n === 0, "Enter held down on it: open, not flagged by itself", a); await closeAll();
await scene("typed", 8); await flag(); for (const k of ["1", "2", "3", "4", "ArrowLeft", "Tab", "Tab", "Tab", "x", "Backspace", " "]) await page.keyboard.press(k); a = await st(); said(a.sheets === 1 && await page.evaluate(() => !!pathSession && pathSession.i === 0), "any key with the sheet open: the card under it doesn't hear it", a); await closeAll();

// the sheet of a long recording (which sentence?) and the tab at the edge: the same
await scene("typed", 4); await page.evaluate(() => { audioClearFlags(); const t = Object.values(CX.sets).flatMap(x => (x.items || []).flatMap(i => cxSayAll(i, x))).find(t => audioHas(t) && rpCut(rpSentences(audioBare(t))).length > 1) || ""; window.LONG = t; if (t) { audioFlagSheet(t); audioFlagSheet(t); } });
if (await page.evaluate(() => !!LONG)) {
  a = await st(); ok(a.sheets === 1 && await page.locator(".af-it").count() > 1, "a long one: which sentence", a); await page.evaluate(() => document.activeElement.blur()); for (let i = 0; i < 6; i++) await page.keyboard.down("Enter"); await page.keyboard.up("Enter");
  a = await st(); ok(a.n === 1 && !a.sheets && a.keys === 0, "Enter held: flagged once", a); await page.evaluate(() => { audioClearFlags(); audioFlagSheet(LONG); const b = document.getElementById("af-yes"); b.click(); b.click(); }); a = await st();
  said(a.n === 1 && !a.sheets && a.keys === 0 && await page.evaluate(() => _audioLogList("flags")[0].ids.length) === 1, "a long recording's sheet, hammered: flagged once, closed", a);
} else console.log("  (no long line recorded on a card here)");
await page.evaluate(() => { pathSession = null; goHome(); audioClearFlags(); speak(vocabGroups()[0].decks[0].words[1][WORD_KEY]); }); await wait(400); ok((await st()).edge, "the tab at the edge, where there is no card");
{ const r = await page.evaluate(() => { const r = document.getElementById("audio-flag").getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }); await tap(...mid(r), 6); await wait(200); a = await st(); said(a.sheets <= 1 && a.n === 0 && !a.edge, "the tab tapped six times: nothing flagged by it", a); await closeAll(); }

console.log("4. the screen changes under it");
for (const k of ["typed", "course", "drill"]) { await scene(k, 2); await flag(); await page.evaluate(() => { pathSession = null; goHome(); }); await wait(200); a = await st(); await page.keyboard.press("Escape"); await wait(150); const b = await st(); ok(!b.sheets && b.keys <= keys0 && !b.snd, k + ": the screen left behind an open sheet: it still closes", [a, b]); }
await scene("typed", 1); await page.evaluate(() => { const b = _audioSlot(); b.click(); pathNext(); b.click(); }); await wait(300); a = await st(); said(a.sheets <= 1 && a.keys <= keys0 + 1, "tapped as the next card comes: one sheet at most", a); await closeAll();
for (let i = 0; i < 12; i++) await page.evaluate(i => { SCENES[["typed", "choice", "learn"][i % 3]](i); const b = _audioSlot(); if (b) b.click(); const n = document.getElementById("af-no"); if (n && i % 2) n.click(); }, i); await closeAll(); await wait(300); a = await st(); said(!a.sheets && a.keys === keys0, "twelve cards, a ⚑ on each, no pause at all: nothing left behind", [a, keys0]);

console.log(`5. anything, anywhere around it, ${rounds} rounds`);
await page.evaluate(() => audioClearFlags());
const kinds = ["typed", "typed", "right", "choice", "learn", "drill", "course", "game"]; let bursts = 0, taps = 0, flagged = 0, opened = 0;
while (bursts < rounds) { // (so many rounds, not so many seconds: the same on a slow machine)
  bursts++; await scene(pick(kinds), Math.floor(rnd() * 30)); let a = await st(); ok(a.box && a.clip, "the card has its ⚑", a); if (!a.box) continue;
  const [x0, y0] = mid(a.box), pace = pick([0, 0, 20, 70, 200]), k = 5 + Math.floor(rnd() * 22); trail.push("|" + pace + "ms:");
  for (let i = 0; i < k; i++) {
    const r = rnd(), c = await st(); taps++; opened += c.sheets; ok(c.sheets <= 1, "never two sheets", c);
    if (c.sheets && r < 0.7) { const s = pick([".af-chip:nth-child(1)", ".af-chip:nth-child(2)", ".af-chip:nth-child(3)", ".af-chip:nth-child(4)", "#af-play", "#af-play", "#af-note", "#af-yes", "#af-yes", "#af-no", "#af-off", ".modal-title"]); trail.push(s); await on(s); if (s === "#af-note" && rnd() < 0.7) await page.keyboard.type(pick(["abc", "a | b", "<i>", "é ß 🗣️"])); }
    else if (r < 0.4) { trail.push("⚑"); await tap(x0, y0, 1 + Math.floor(rnd() * 3)); }
    else if (r < 0.8) { const x = Math.min(385, Math.max(5, x0 + (rnd() - 0.5) * 200)), y = Math.min(835, Math.max(90, y0 + (rnd() - 0.5) * 140)); trail.push(`(${Math.round(x - x0)},${Math.round(y - y0)})`); await tap(x, y); }
    else if (r < 0.88) { const q = pick(["Escape", "Enter", "Space", "Tab", "1"]); trail.push(q); await page.keyboard.press(q); }
    else if (r < 0.94) { trail.push("drag"); await page.mouse.move(x0, y0); await page.mouse.down(); await page.mouse.move(x0 + 60, y0 - 50); await page.mouse.up(); }
    else { trail.push("say"); await page.evaluate(() => { const b = _audioSlot(); if (b) speak(vocabGroups()[0].decks[0].words[2][WORD_KEY]); }); }
    if (pace) await wait(pace);
  }
  await closeAll(); await wait(150); const b = await st();
  ok(!b.sheets && b.keys <= keys0, "closed: nothing of it left", [b, keys0]); ok(b.lit === b.flagged, "lit only when it is flagged", b); ok(b.hidden || b.clip, "it names a recording", b); ok(b.wide, "the screen hasn't moved sideways", b);
  flagged = Math.max(flagged, b.n);
  ok(await page.evaluate(() => _audioLogList("flags").every(f => audioHas(f.t) && f.ns.length <= 1 && !/\||\n/.test(f.ns.map(x => x.n).join())) && new Set(_audioLogList("flags").map(f => f.t)).size === audioFlagCount()), "the log: one entry a recording, every note clean", await page.evaluate(() => S.voiceLog.flags.slice(-3)));
}
ok(!errs.length, "no page errors", errs.slice(0, 4));
console.log(`   ${bursts} bursts, ${taps} taps and keys (${opened} with the sheet open), ${flagged} recordings flagged on the way`);
ok(taps > 50 && opened > 20 && flagged > 2, "it really was used", [taps, opened, flagged]);
await scene("typed", 9); await page.evaluate(() => audioClearFlags()); await flag(); await on(".af-chip:nth-child(1)"); await on("#af-yes"); await wait(150); a = await st();
said(a.n === 1 && a.lit && !a.sheets, "after all that it still works", a);
await wait(700); const i0 = await page.evaluate(() => pathSession.i); await on("#p-go"); await wait(400); said(await page.evaluate(() => pathSession.i) === i0 + 1, "…and so does Next");
ok(!errs.length, "no page errors", errs.slice(0, 4));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed (${app}, seed ${seed})`);
process.exit(fail ? 1 : 0);
