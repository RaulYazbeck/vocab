// The player under spam: every button in any order, as fast as a finger and faster, with real sound.
// After each burst the sound, ▶/⏸, the time, the track, the subtitle and the counters must still agree.
//   node t-spam.mjs [--lang fr] [--mode work|free|mock] [--secs 50] [--seed 1]      (serve the repo root on :8765 first)
import { openApp } from "../verb-track/browser.mjs";
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const app = arg("lang", "de"), mode = arg("mode", "free"), secs = +arg("secs", 50), seed = +arg("seed", 1);
let s0 = seed * 7919 + 13; const rnd = () => (s0 = (s0 * 1103515245 + 12345) % 2147483648) / 2147483648, pick = a => a[Math.floor(rnd() * a.length)];
let n = 0, bad = 0; const trail = [];
const ok = (c, m, x) => { if (c) n++; else if (++bad <= 12) console.log("✗ " + m + "  " + JSON.stringify(x) + "\n    after: " + trail.slice(-26).join(" ")); };
const { browser, page, errors } = await openApp({ course: true, width: 360, height: 740, app });
const wait = ms => page.waitForTimeout(ms);
await page.evaluate(async mode => {
  confettiBurst = () => {}; rewardToast = () => {}; showCelebrateToast = () => {}; mutedToday = () => false; mistakeHeld = () => false; holdAfterMistake = () => {};
  migrateCourse(); S.course.sec = {};
  CX.sections.forEach(s => { S.course.sec[s.id] = { st: 3, at: "2026-10-01" }; (s.verb || []).forEach(v => { S.verb.sh[v] = 100; }); });
  S.course.mock = { open: {}, hist: {} }; delete S.course.td; const s = cxMockState(), p = cxMockPrevKey(s.m); S.course.mock.open[p] = cxMockOpens(p); S.course.mock.hist[p] = { d: cxMockBy(p), r: 17, n: 20, st: {}, pr: [5, 6], miss: [] };
  AUDIO.manifest = AUDIO.remote || await _audioFetchManifest(); const c = await _audioCache();
  const get = async t => { for (const l of cxrLines(t)) { const i = audioFind(cxrSay(t, l))[0]; if (AUDIO.have.has(i)) continue; const u = _audioUrl(AUDIO.manifest.shards[i].f); await c.put(u, await fetch(u)); AUDIO.have.add(i); } };
  window.KEY = mode === "mock" ? "mock" : "text";
  if (mode === "mock") {
    for (const l of cxMockListenPick()) await get(CXR.byId[l.id]);
    renderMock(false); for (let i = 0; i < 20 && _cx && !_cx.done; i++) { const c = _cx.list[_cx.i]; cxAnswered(true, "x", { ok: true, soft: [], right: (c.item.a || [])[0] || "", rule: (c.item.r || [""])[0] }, []); cxNext(); }
    await new Promise(r => setTimeout(r, 300)); if (!document.getElementById("cxl-go")) renderMock(false);
    window.TX = _cxl.t;
  } else {
    window.TX = CXR.texts.filter(t => t.k === "listen" && !t.mock && t.voices && Object.values(t.voices).includes("m") && cxrLines(t).some(l => rpSentences(l[1]).length > 2)).sort((a, b) => a.lines.join("").length - b.lines.join("").length)[0];
    await get(TX); renderText(TX.id);
    if (mode === "free") { _cxr.t.q.forEach((q, i) => cxrPick(i, 0)); cxrCheck(); }
  }
  // how loud two sounds at once would be: the clips started and not yet stopped (one <audio>, so never two)
  window.__tts = 0; window.__why = []; speechSynthesis.speak = u => { __tts++; __why.push([u.text.slice(0, 40), new Error().stack.split("\n").slice(2, 7).map(x => x.trim().replace(/https?:\S*\//, "")).join(" < ")]); };
  window.ST = () => { const u = _rp.get(KEY), el = AUDIO.el, p = _cxp, b = document.querySelector(".rp .rp-go"), box = document.querySelector(".rp"), now = [...document.querySelectorAll(".rp-sub p")].map((e, i) => e.classList.contains("now") ? i : -1).filter(i => i >= 0), x = rpPos(u), m = rpLength(u.t);
    return { on: !!(p && p.on), under: !!p, gap: !!(p && p.gap), i: p ? p.i : -1, x, all: m.all, exact: m.exact, playing: !!el && !el.paused && !el.ended, src: el && el.currentTime, rate: u.rate, erate: el ? el.playbackRate : 0, face: b && b.dataset.f, label: b && b.getAttribute("aria-label"), box: box.classList.contains("on"), now, want: document.querySelector(".rp-sub") ? rpSubAt(u.t, x) : -1,
      shown: document.querySelector(".rp-time span").textContent, tx: rpTime(x), plays: typeof _cxr !== "undefined" && _cxr ? _cxr.plays : 0, backs: typeof _cxr !== "undefined" && _cxr ? _cxr.backs || 0 : 0, off: document.querySelectorAll(".rp-dots i.off").length, slow: !!document.querySelector(".rp-slow.sel"), h: KEY === "mock" ? cxlRow().h || 0 : 0, sheet: document.querySelectorAll("#audio-flag-sheet").length, edge: !!document.querySelector("#audio-flag.on"), tts: __tts, marked: document.querySelectorAll(".cxr-text p.now").length, drag: u.drag }; };
}, mode);
await page.waitForFunction(() => rpLength(TX).exact, null, { timeout: 20000 });
const st = () => page.evaluate(() => ST());
const js = sel => page.evaluate(sel => { const b = document.querySelector(sel); if (b && !b.disabled && !b.hidden) b.click(); }, sel);
const track = async f => { const r = await page.locator(".rp-track").boundingBox(); if (r && r.y > 0 && r.y < 700) await page.mouse.click(r.x + r.width * f, r.y + r.height / 2); };
const OPS = {
  go: () => js(".rp .rp-go"), back: () => js(".rp-back"), on: () => js(".rp-on"), first: () => js(".rp-first"), slow: () => js(".rp-slow"),
  tap: () => track(rnd()), end: () => track(0.995), zero: () => track(0.001),
  slide: async () => { const r = await page.locator(".rp-track").boundingBox(); if (!r || r.y < 0 || r.y > 700) return; await page.mouse.move(r.x + r.width * rnd(), r.y + 9); await page.mouse.down(); for (let i = 0; i < 4; i++) await page.mouse.move(r.x + r.width * rnd(), r.y + 9); await page.mouse.up(); },
  line: () => page.evaluate(k => { const p = document.querySelectorAll(".cxr-text p"); if (p.length) p[k % p.length].click(); }, Math.floor(rnd() * 99)),
  key: () => page.evaluate(k => { const t = document.querySelector(".rp-track"); if (t) t.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true })); }, pick(["ArrowLeft", "ArrowRight", "Home"])),
  flag: async () => { await js(".rp-flag"); await wait(pick([0, 120, 400])); await page.evaluate(k => { const q = s => document.querySelector(s); const it = document.querySelectorAll(".af-it"); if (it.length && k % 3) it[k % it.length].click(); if (k % 5 === 1 && q("#af-play")) q("#af-play").click(); }, Math.floor(rnd() * 999)); await wait(pick([0, 60, 500])); await js(pick(["#af-no", "#af-yes"])); },
  flag2: async () => { await js("#af-no"); /* (one still open from before: a finger can't reach ▶ behind it) */ await page.evaluate(() => { const b = document.querySelector(".rp-flag"); if (!b.hidden && !b.disabled) { b.click(); b.click(); document.querySelector(".rp .rp-go").click(); } }); await wait(200); { const z = await st(); ok(z.sheet <= 1 && !(z.sheet && z.playing), "⚑⚑▶: one sheet, and quiet behind it", z); } await js("#af-no"); },
  hide: () => page.evaluate(() => { let h = true; Object.defineProperty(document, "hidden", { configurable: true, get: () => h }); document.dispatchEvent(new Event("visibilitychange")); h = false; document.dispatchEvent(new Event("visibilitychange")); }),
  call: () => page.evaluate(() => { if (AUDIO.el) AUDIO.el.pause(); }), other: () => page.evaluate(() => speak(cxrSay(TX, cxrLines(TX)[0]))),
  scroll: () => page.evaluate(y => scrollTo(0, y), pick([0, 0, 900])), mini: () => js(".rp-mini:not([hidden]) .rp-go"),
};
const names = { work: ["go", "go", "back", "back", "first", "slow", "tap", "slide", "flag", "flag2", "hide", "call", "other", "scroll", "mini"], free: ["go", "go", "go", "back", "back", "on", "on", "first", "slow", "slow", "tap", "tap", "slide", "end", "zero", "line", "key", "flag", "flag2", "hide", "call", "other", "scroll", "mini"], mock: ["go", "go", "go", "tap", "slide", "flag", "flag2", "hide", "call", "other", "scroll", "mini"] }[mode];
const until = Date.now() + secs * 1000; let solo = 0, bursts = 0, clicks = 0, most = 0, far = 0;
while (Date.now() < until) {
  bursts++;
  const pace = pick([0, 0, 15, 60, 180]), k = 3 + Math.floor(rnd() * 16), one = rnd() < 0.3 ? pick(names) : null, before = await st();
  trail.push("|" + pace + "ms:");
  for (let i = 0; i < k; i++) { const o = one || pick(names); trail.push(o); clicks++; if (o === "line" || o === "other") solo = Date.now(); await OPS[o](); if (pace) await wait(pace); }
  await wait(450);
  // (a flag sheet still opening when its turn was over)
  await js("#af-no"); await wait(mode === "mock" ? 450 : 350);
  let a = await st(); if (a.gap) { await wait(1300); a = await st(); } await wait(350); const b = await st();
  ok(!a.sheet, "no sheet left open", a);
  ok(a.x >= 0 && a.x <= a.all + 0.1, "the place: within the recording", a);
  ok(a.under || a.x < a.all - 0.3, "stopped: not stuck at the end", a);
  ok(b.face === (b.on ? "hold" : mode === "mock" && b.h >= 2 && !b.under ? b.face : "play") && b.box === b.on, "▶/⏸ shows what it does", b);
  if (a.on && b.on && !a.gap && !b.gap && a.i === b.i) { ok(b.playing, "⏸ shown: it sounds", [a, b]); ok(b.x > a.x + 0.12 && b.x < a.x + 1.2, "…and goes on", [a, b]); ok(Math.abs(b.erate - b.rate / 0.85) < 0.03 || b.erate === 0, "at the speed shown", b); }
  if (!a.under && !b.under && Date.now() - solo > 12000) ok(!b.playing, "nothing under way: silent", b);
  if (!a.on && !b.on && a.under) ok(Math.abs(a.x - b.x) < 0.02, "paused: it stays", [a, b]);
  ok(b.slow === (b.rate < 0.85) || mode === "mock", "🐢 lit when slower", b);
  ok(Math.abs(b.x - a.x) > 0.5 || b.shown === b.tx || b.on, "the time shown is the place", b);
  ok(b.edge === false || !b.on, "no ⚑ at the edge while it plays", b);
  if (mode === "free") { const w = await page.evaluate(() => { rpPaint(); return ST(); }); ok(w.now.length === 1 && w.now[0] === w.want, "one sentence written, the one being said", w); ok(w.marked <= 1, "one line marked in the text", w); }
  if (mode === "work") { ok(b.backs <= 3 && b.off === b.backs, "5 s back: 3 at most, the dots agree", b); ok(!b.now.length, "nothing written", b); ok(b.plays - before.plays <= k + 1, "hearings counted", [before.plays, b.plays]); }
  if (mode === "mock") { ok(b.h <= 2 && b.h >= before.h, "2 hearings at most", b); ok(b.h - before.h <= 1, "one burst can't use up two hearings", [before.h, b.h]); far = Math.max(far, b.x); }
  ok(b.tts === 0, "never the phone's own voice", b); most = Math.max(most, k);
}
// ▶/⏸ hammered: the last tap wins, whatever the pace, and what is shown is what sounds
if (mode !== "mock") for (const [times, pace] of [[2, 0], [3, 0], [2, 5], [3, 5], [2, 20], [5, 20], [6, 40], [7, 90], [10, 0], [11, 0]]) {
  await page.evaluate(() => { scrollTo(0, 0); cxrStop(); rpSeek(KEY, 0.5); }); await wait(80); trail.push(`|${times}×▶ ${pace}ms`);
  if (pace) for (let i = 0; i < times; i++) { await js(".rp .rp-go"); await wait(pace); } else await page.evaluate(k => { for (let i = 0; i < k; i++) document.querySelector(".rp .rp-go").click(); }, times);
  clicks += times; await wait(600); const z = await st(); ok(z.on === (times % 2 === 1) && z.playing === z.on, times + " taps " + pace + " ms apart: the last one wins", z);
}
// and then, left alone, it still works
if (mode !== "mock") {
  await page.evaluate(() => { scrollTo(0, 0); if (_cxp) cxrStop(); }); await js(".rp-first"); await js(".rp .rp-go"); await wait(900); let a = await st(); if (!a.on) { await js(".rp .rp-go"); await wait(900); a = await st(); }
  ok(a.on && a.playing && a.i === 0, "after all that: ▶ from the start", a);
  await page.evaluate(() => cxrJump(_cxp.L.length - 1, rpLength(TX).d.at(-1) - 0.6)); await wait(2200); a = await st(); ok(!a.under && a.x === 0 && a.face === "play", "…to its end, ready again", a);
}
if (await page.evaluate(() => __tts)) console.log("  phone's voice:", JSON.stringify(await page.evaluate(() => __why.slice(0, 4))));
// ── the buttons around the player: tapped twice or three times, each counts once ──
const mash = (sel, k = 3) => page.evaluate(([sel, k]) => { for (let i = 0; i < k; i++) { const b = [...document.querySelectorAll(sel)].pop(); if (b && !b.disabled) b.click(); } }, [sel, k]);
const overlays = () => page.evaluate(() => document.querySelectorAll(".modal-overlay").length);
if (mode === "mock") {
  const row = () => page.evaluate(() => { const r = cxlRow(); return r ? { h: r.h || 0, x3: r.x3 || 0, tx: r.tx || 0, done: r.done || 0, sel: r.sel.slice(), cut: r.cut } : null; });
  await page.evaluate(() => { cxrStop(); const r = cxlRow(); r.h = 2; delete r.cut; cxlSave(); cxlDraw(); });
  for (const k of ["x3", "tx"]) {
    await mash("#cxl-" + k); await wait(250); ok(await overlays() === 1, k + " tapped three times: asked once", await overlays());
    await mash(".modal-overlay .modal-btn.primary, .modal-overlay .modal-btn.danger, .modal-overlay .modal-btn:not(.secondary)", 2); await wait(300); const r = await row(); ok(r[k] === 1 && !await overlays(), k + ": paid once, nothing left open", [r, await overlays()]);
    await mash("#cxl-" + k); await wait(150); ok(!await overlays(), k + ": can't be paid again", await overlays());
  }
  await mash(".rp .rp-go", 5); await wait(700); let r = await row(); ok(r.h === 3, "the third hearing, ▶ tapped five times: one", r);
  // left and back, fast: same place, still the third
  for (let i = 0; i < 4; i++) { await page.evaluate(() => { renderExam(); renderMock(false); }); await wait(120); await mash(".rp .rp-go", 1); await wait(150); }
  await wait(500); r = await row(); ok(r.h === 3, "left and back four times: still the third hearing", r);
  await page.evaluate(() => _cxl.t.q.forEach((q, i) => { for (let k = 0; k < 7; k++) cxlPick(i, k % 2); cxlPick(i, 0); })); await wait(100);
  r = await row(); ok(r.sel.every(x => x === 0), "answers changed seven times each: the last one counts", r);
  const was = await page.evaluate(() => cxMockRun(_cxl.m).ls.filter(l => l.done).length);
  await mash("#cxl-send"); await wait(300); ok(await overlays() <= 1, "Hand in tapped three times: asked once at most", await overlays());
  if (await overlays()) await mash(".modal-overlay .modal-btn:not(.secondary)", 3); await wait(700);
  const z = await page.evaluate(() => { const s = cxMockState(), m = s.m; const all = [...Object.values(S.course.mock.open || {})].flatMap(x => (x && x.run && x.run.ls) || []); return { now: _cxl ? cxlRow() && cxlRow().id : "", ov: document.querySelectorAll(".modal-overlay").length, page: document.querySelector(".cxl") ? "listen" : document.getElementById("cxl-res") ? "result" : "other", snd: !!AUDIO.el && !AUDIO.el.paused }; });
  ok(!z.ov && !z.snd && z.page !== "other", "handed in once: the next recording or the result, silent", z);
} else {
  if (mode === "work") {
    await page.evaluate(() => { _cxr.t.q.forEach((q, i) => { for (let k = 0; k < 5; k++) cxrPick(i, k % 2); cxrPick(i, 0); }); window.__ev = []; const old = logEvent; window.logEvent = function (k, d) { if (k === "cx_text") __ev.push(d); return old.apply(this, arguments); }; });
    await js(".rp .rp-go"); await wait(300); await mash("#cxr-check", 4); await wait(500); let z = await page.evaluate(() => [_cxr.done, __ev.length, !!_cxp, __ev[0] && __ev[0].right, _cxr.t.q.length]);
    ok(z[0] && z[1] === 1 && !z[2] && z[3] === z[4], "Check tapped four times while it plays: counted once, silent", z);
  }
  // left and back, fast, ▶ each time
  for (let i = 0; i < 8; i++) { await page.evaluate(() => { const b = document.querySelector(".rp .rp-go"); if (b) b.click(); renderReading(); renderText(TX.id); document.querySelector(".rp .rp-go").click(); }); await wait(pick([0, 30, 150])); }
  await wait(900); const z = await st(); ok(z.on && z.playing && z.face === "hold" && await page.locator(".rp").count() <= 2, "left and back eight times: one recording, playing", z);
}
const log = await page.evaluate(() => ({ f: audioFlagCount(), t: audioFlagText().length, holds: (_rp.get(KEY) || {}).holds || 0 })); ok(log.holds >= 0, "pauses counted, never below 0", log);
await page.evaluate(() => showScreen("course")); await wait(400); ok(await page.evaluate(() => !_cxp && (!AUDIO.el || AUDIO.el.paused) && !document.getElementById("audio-flag-sheet")), "left: silent, nothing left behind");
ok(!errors.length, "no error on the page", errors.slice(0, 3));
console.log(`t-spam (${app}, ${mode}, seed ${seed}): ${clicks} clicks in ${bursts} bursts; ${n} passed, ${bad} failed`); await browser.close(); process.exit(bad ? 1 : 0);
