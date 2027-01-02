// ▶ The player of the long recordings (js/course-play.js), with the real recordings of the
// published pack and real sound: its length, pause and go on from the same word, a jump, slower,
// another sound in between, the small one at the top, the mock's own (no way back), the phone's voice.
//   node t-player.mjs [--lang fr] [--shots dir] [--width 360]      (serve the repo root on :8765 first)
import { openApp } from "../verb-track/browser.mjs";
const app = process.argv.includes("fr") ? "fr" : "de", FR = app === "fr", arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; }, dir = arg("shots", "");
let n = 0, bad = 0;
const ok = (c, m, x) => { if (c) n++; else { bad++; console.log("✗ " + m + (x !== undefined ? "  " + JSON.stringify(x) : "")); } };
const { browser, page, errors } = await openApp({ course: true, width: +arg("width", 360), height: 740, app });
const wait = ms => page.waitForTimeout(ms);
const shot = async (x, full = false) => { ok(await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth + 1), `${x}: fits the phone`); if (dir) await page.screenshot({ path: `${dir}/${app}-player-${x}.png`, fullPage: full }); };
// The packs of two texts on the device (the whole pack is 250 MB), everything done up to B1.
const T = await page.evaluate(async () => {
  confettiBurst = () => {}; rewardToast = () => {}; mutedToday = () => false; mistakeHeld = () => false; holdAfterMistake = () => {};
  migrateCourse(); S.course.sec = {};
  CX.sections.forEach(s => { S.course.sec[s.id] = { st: 3, at: "2026-10-01" }; (s.verb || []).forEach(v => { S.verb.sh[v] = 100; }); });
  S.course.mock = { open: {}, hist: {} }; delete S.course.td; const s = cxMockState(), p = cxMockPrevKey(s.m); S.course.mock.open[p] = cxMockOpens(p); S.course.mock.hist[p] = { d: cxMockBy(p), r: 17, n: 20, st: {}, pr: [5, 6], miss: [] };
  const m = AUDIO.manifest = AUDIO.remote || await _audioFetchManifest(), c = await _audioCache();
  const two = k => CXR.texts.filter(t => t.k === "listen" && !t.mock === (k === "free") && t.voices && Object.values(t.voices).includes("m")).sort((a, b) => a.lines.join("").length - b.lines.join("").length)[1];
  const t = two("free"), rows = cxMockListenPick().map(l => l.id);
  const need = new Set([t, ...rows.map(i => CXR.byId[i])].flatMap(t => cxrLines(t).map(l => audioFind(cxrSay(t, l)))).map(e => e && e[0]));
  const word = Object.keys(S.words)[0];
  for (const i of need) { if (i === null) continue; const u = _audioUrl(m.shards[i].f); await c.put(u, await fetch(u)); AUDIO.have.add(i); }
  invalidatePathScan(); saveState();
  // how long the clips really are: decoded, one by one
  const ctx = new OfflineAudioContext(1, 48000, 48000), real = [];
  for (const l of cxrLines(t)) { const e = audioFind(cxrSay(t, l)); if (!e) { real.push(null); continue; } const b = await _audioShardBytes(e[0]); real.push((await ctx.decodeAudioData(b.slice(e[1], e[1] + e[2]))).duration); }
  window.__st = () => ({ on: !!cxrPlaying(), i: _cxp ? _cxp.i : -1, pos: rpPos(_rp.get(_rp.has("text") ? "text" : "mock")), el: AUDIO.el ? AUDIO.el.currentTime : 0, still: !AUDIO.el || AUDIO.el.paused, rate: AUDIO.el ? AUDIO.el.playbackRate : 0 });
  return { id: t.id, lines: t.lines.length, need: need.size, all: ![...need].includes(null), mine: new Set(cxrLines(t).map(l => audioFind(cxrSay(t, l))?.[0])).size, real, title: t.title };
});
ok(T.all, "every line of these texts is recorded", T); ok(T.mine === 1, "a text's lines are all in one file", T.mine);
const st = () => page.evaluate(() => __st()), label = s => page.getAttribute(s, "aria-label"), times = () => page.evaluate(() => [...document.querySelectorAll(".rp-time span")].map(x => x.textContent));
const secs = x => { const [m, s] = x.replace("≈ ", "").split(":").map(Number); return m * 60 + s; };

// ── an exercise ──
await page.evaluate(id => { renderText(id); }, T.id);
await page.waitForFunction(() => !document.querySelector(".rp-time").textContent.includes("≈"), null, { timeout: 15000 });
const len = await page.evaluate(() => rpLength(_cxr.t)), gap = await page.evaluate(() => CXR_GAP / 1000);
ok(len.exact && len.d.every((d, i) => Math.abs(d - T.real[i]) < 0.08), "the length of each line: the recording's own", [len.d, T.real]);
ok(secs((await times())[1]) === Math.round(T.real.reduce((a, b) => a + b, 0) + gap * (T.lines - 1)), "0:00 / the whole length, before it starts", await times());
ok((await times())[0] === "0:00" && await page.locator(".rp-track > i").count() === T.lines && (await st()).on === false, "a part of the track a line; nothing plays by itself"); await shot("ready");
await page.click("#cxr-play"); await page.waitForFunction(() => AUDIO.el && !AUDIO.el.paused && AUDIO.el.currentTime > 0.1 && cxrPlaying());
let a = await st(); await wait(1500); let b = await st();
ok(b.pos - a.pos > 1.2 && b.pos - a.pos < 1.9, "1.5 s later it stands 1.5 s further", [a, b]);
ok(await label("#cxr-play") === (FR ? "Pausa" : "Pause") && await page.locator(".rp-who span.now").count() === 1, "the button is a pause now; who speaks is marked"); await shot("playing");
ok(await page.evaluate(() => _cxr.plays) === 1, "played once");
// paused and on again
await page.click("#cxr-play"); a = await st(); await wait(900); b = await st();
ok(!b.on && b.still && Math.abs(a.pos - b.pos) < 0.05 && a.i === b.i, "paused: silent, and it stays there", [a, b]); ok(await label("#cxr-play") === (FR ? "Reproducir" : "Play"), "▶ again"); await shot("paused");
await page.click("#cxr-play"); await wait(700); let c = await st();
ok(c.on && !c.still && c.i === b.i && c.pos > b.pos + 0.4 && c.pos < b.pos + 1.0 && await page.evaluate(() => _cxr.plays) === 1, "it goes on from the same word; not one more hearing", [b, c]);
// slower, at once
await page.click(".rp-slow"); await wait(100); a = await st(); await wait(1400); b = await st();
ok(Math.abs(a.rate - 0.6 / 0.85) < 0.02 && b.pos - a.pos > 0.75 && b.pos - a.pos < 1.25 && b.i >= a.i, "🐢: slower at once, from the same place", [a, b]); await page.click(".rp-slow");
// the questions open: no jump on the track, no 5 s on; 5 s back three times a listening
const tap = async f => { const r = await page.locator(".rp-track").boundingBox(); await page.mouse.click(r.x + r.width * f, r.y + r.height / 2); await wait(500); };
c = await st(); await tap(0.6); a = await st(); ok(a.pos < c.pos + 1.2 && await page.locator(".rp-on, .rp-knob, .rp-sub").count() === 0, "a tap on the track does nothing, no 5 s on, nothing written", [c, a]);
await page.evaluate(() => rpSeek("text", 20)); await wait(300); const off = () => page.locator(".rp-dots i.off").count();
for (let k = 1; k <= 3; k++) { c = await st(); await page.click(".rp-back"); await wait(300); a = await st(); ok(c.pos - a.pos > 3.6 && c.pos - a.pos < 5.1 && await off() === k, `5 seconds back, ${k} of 3`, [c, a]); if (k === 1) await shot("back"); }
ok(await page.locator(".rp-back").isDisabled() && (await label(".rp-back")).includes("0"), "three used: no more", await label(".rp-back")); c = await st(); await page.evaluate(() => rpSkip("text", -5)); ok((await st()).pos >= c.pos, "…whoever asks");
await page.click(".rp-first"); await wait(400); a = await st(); ok(a.on && a.pos < 1 && await off() === 0 && await page.evaluate(() => _cxr.plays) === 2, "from the start: one more listening, three again", a);
await page.evaluate(() => { _cxr.plays = 1; });
// ⚑ with the questions open: it waits, only times to choose from, not a word of the text; then it goes on
const flags = () => page.evaluate(() => _audioLogList("flags").map(f => [f.t, _audioNotesText(f)])), lineTxt = i => page.evaluate(i => cxrSay(_cxr.t, cxrLines(_cxr.t)[i]).replace(/\s+/g, " ").trim(), i);
ok(await page.locator("#audio-flag.on").count() === 0, "the player's own ⚑: not the one at the edge too (its sheet shows the text)");
await page.evaluate(() => rpSeek("text", rpLength(_cxr.t).s[1] + 2.2)); await wait(400); ok(await page.locator(".rp-flag").isEnabled(), "⚑ while it plays"); await page.click(".rp-flag"); await page.waitForSelector("#audio-flag-sheet"); a = await st();
ok(!a.on && a.still, "⚑: it waits", a); await shot("flag-open");
const tx = await page.textContent("#audio-flag-sheet"); ok(!(await page.evaluate(tx => rpSubs(_cxr.t).some(x => x.x.length > 6 && tx.includes(x.x.slice(0, 12))), tx)) && await page.locator("#af-play").count() === 0, "nothing of the text in it", tx);
ok(await page.locator(".af-it.sel").count() === 1 && await page.locator(".af-it").count() <= 6, "one chosen already, the last ones heard");
await page.click('.af-chip[data-why="voice cut off"]'); await page.fill("#af-note", "odd"); await page.click("#af-yes"); await wait(300); b = await st(); let F = await flags();
ok(b.on && b.pos >= a.pos - 0.1 && b.pos < a.pos + 1, "then it goes on from the same place", [a, b]); ok(F.length === 1 && F[0][0] === await lineTxt(1) && /^«.+» \(\d:\d\d\) voice cut off · odd$/.test(F[0][1]), "flagged: that line, its sentence, its second, the reason and the note", F);
// across two lines: the pause between them, then the next one
await page.evaluate(() => rpSeek("text", rpLength(_cxr.t).s[1] - CXR_GAP / 1000 - 0.5)); await wait(900); a = await st();
await page.click("#cxr-play"); await wait(1500); b = await st(); ok(a.i === 0 && b.i === 0 && !b.on, "paused between two lines: the next one waits", [a, b]);
await page.click("#cxr-play"); await wait(600); b = await st(); ok(b.on && b.i === 1, "▶: the next line", b);
await page.evaluate(() => rpSeek("text", rpLength(_cxr.t).s[1] - CXR_GAP / 1000 - 0.4)); const t0 = Date.now(); await page.waitForFunction(() => _cxp && _cxp.i === 1 && AUDIO.el.currentTime > 0.02 && !AUDIO.el.paused); const g = Date.now() - t0;
ok(g > 1200 && g < 2300, "0.4 s left + the pause between two lines", g);
// the small one
ok(await page.locator(".rp-mini").isHidden(), "in sight: no small player"); await page.evaluate(() => { const q = document.querySelectorAll(".cxr-q"); q[q.length - 1].scrollIntoView(); }); await wait(400);
ok(await page.locator(".rp-mini").isVisible(), "scrolled away while it plays: a small one at the top"); await shot("mini");
const m = await page.evaluate(() => { const r = document.querySelector(".rp-mini").getBoundingClientRect(), b = document.querySelector(".rp-mini .rp-go").getBoundingClientRect(); return [r.top, r.bottom, b.width, b.height]; }); ok(m[0] >= -1 && m[1] < 740 * 0.62 && m[2] >= 44 && m[3] >= 44, "…within the screen, a full-size button", m);
await page.click(".rp-mini .rp-go"); ok(!(await st()).on, "its ⏸ works"); await page.click(".rp-mini .rp-go"); await wait(200); ok((await st()).on, "its ▶ too"); await page.evaluate(() => scrollTo(0, 0)); await wait(300);
// something else said: it waits; the headphones out: it waits
await page.evaluate(() => speak("Test")); await wait(500); a = await st(); ok(!a.on, "another sound asked for: this one waits", a); await page.click("#cxr-play"); await wait(500); b = await st(); ok(b.on && Math.abs(b.pos - a.pos) < 1, "…and goes on from there", [a, b]);
await page.evaluate(() => AUDIO.el.pause()); await wait(200); ok(!(await st()).on && await label("#cxr-play") === (FR ? "Reproducir" : "Play"), "the phone stopped it (a call): paused, not lost");
// to the end
await page.click("#cxr-play"); await page.evaluate(() => rpSeek("text", 1e9)); await page.waitForFunction(() => !_cxp, null, { timeout: 8000 }); ok((await times())[0] === "0:00" && (await st()).pos === 0 && await page.evaluate(() => _cxr.plays) === 1, "at the end: ready to start again", await times());
await page.click("#cxr-play"); await wait(400); ok(await page.evaluate(() => _cxr.plays) === 2, "from the start once more: played twice");
// answered: the text under it follows, the same player stays
await page.evaluate(() => _cxr.t.q.forEach((q, i) => cxrPick(i, _cxr.ord[i].indexOf(0)))); await page.click("#cxr-check"); await wait(300); ok(!(await page.evaluate(() => !!_cxp)), "handed in: it stops");
await page.click("#cxr-play"); await wait(500); ok(await page.locator(".cxr-text p.now").count() === 1, "the line being said is marked in the text"); await shot("after");
// handed in, everything opens: a tap on the track, 5 s back and on, paused too
await tap(0.6); c = await st(); ok(c.on && Math.abs(c.pos - len.all * 0.6) < 2, "a tap on the track: it goes on from there", [c, len.all * 0.6]);
await page.locator(".rp-back").click(); await wait(300); a = await st(); ok(a.on && c.pos - a.pos > 3.6 && c.pos - a.pos < 5.1, "5 seconds back", [c, a]);
await page.locator(".rp-on").click(); await wait(300); b = await st(); ok(b.pos - a.pos > 4.7 && b.pos - a.pos < 7, "5 seconds on", [a, b]);
await page.click("#cxr-play"); await tap(0.3); a = await st(); ok(!a.on && a.still && Math.abs(a.pos - len.all * 0.3) < 1, "paused, a tap moves it and starts nothing", a);
await page.click("#cxr-play"); await wait(700); b = await st(); ok(b.on && b.pos > a.pos + 0.3 && b.pos < a.pos + 1.2, "▶: from where I put it", [a, b]);
// …and the sentence being said, under it: one at a time, each at its own second
const sub = () => page.evaluate(() => [...document.querySelectorAll(".rp-sub p.now")].map(x => x.textContent));
await page.evaluate(() => rpSeek("text", rpLength(_cxr.t).s[2] + 0.3)); await wait(400); const s2 = await sub(), l2 = await page.evaluate(() => cxrLines(_cxr.t)[2].map(x => gsSayText(x))); ok(s2.length === 1 && s2[0].startsWith(l2[0]) && l2[1].startsWith(s2[0].slice(l2[0].length).trim().slice(0, 40)), "the line being said is written, with who says it", [s2, l2]); await shot("sub");
// ⚑ handed in: the sentences themselves, the one just heard chosen; ▶ says that one alone
await page.evaluate(() => rpSeek("text", rpLength(_cxr.t).s[2] + 2.4)); await wait(300); await page.click(".rp-flag"); await page.waitForSelector("#audio-flag-sheet"); await shot("flag-free");
const all = await page.evaluate(() => [rpSubs(_cxr.t).length, [...document.querySelectorAll(".af-it")].findIndex(e => e.classList.contains("sel")), rpSubs(_cxr.t).findIndex(x => x.l === 2), document.querySelectorAll(".af-it em").length]);
ok(await page.locator(".af-it").count() === all[0] && all[1] >= all[2] && all[3] === 1, "every sentence, the one just heard chosen, ⚑ on the one flagged before", all);
await page.click("#af-play"); await wait(500); ok((await st()).still === false, "▶: it's said again"); await page.locator(".af-it").first().click(); await wait(200); ok((await st()).still, "another chosen: silent"); await page.keyboard.press("Escape"); await wait(200);
ok(await page.locator("#audio-flag-sheet").count() === 0 && (await flags()).length === 1, "Esc: nothing flagged"); ok((await st()).on, "…and the recording goes on");
await page.evaluate(() => audioFlagMore(cxrSay(_cxr.t, cxrLines(_cxr.t)[1]), "«another» (0:09)")); F = await flags(); ok(F.length === 1 && F[0][1].includes(" odd / «another»"), "a second sentence of the same line: both kept", F);
ok((await page.evaluate(() => audioLogText())).includes(F[0][0] + " | " + F[0][1]), "both in the copy for Claude");
// a long line tapped alone, then the ⚑ at the edge: which sentence?
const lg = await page.evaluate(() => { const t = CXR.texts.filter(t => t.k === "listen"); for (const x of t) for (const l of cxrLines(x)) { const s = cxrSay(x, l); if (rpCut(rpSentences(audioBare(s))).length > 2) { audioFlagSheet(s); return document.querySelectorAll(".af-it").length; } } return 0; }); ok(lg > 2, "the ⚑ at the edge asks which sentence too", lg); await page.keyboard.press("Escape");
await page.evaluate(() => audioFlagSheet("der Tisch")); ok(await page.locator(".af-it").count() === 0 && await page.locator("#af-play").count() === 1, "a word: the small one, as before"); await page.keyboard.press("Escape");
const cut = await page.evaluate(() => { let n = 0, bad = []; CXR.texts.filter(t => t.k === "listen").forEach(t => { const j = rpSubs(t); cxrLines(t).forEach((l, i) => { n++; const m = j.filter(x => x.l === i); if (m.map(x => x.x).join(" ").replace(/\s+/g, "") !== gsSayText(l[1]).replace(/\s+/g, "")) bad.push(l[1]); }); }); return [n, bad.length, bad[0]]; }); ok(cut[0] > 200 && cut[1] === 0, "every recording's lines, cut into sentences: not a letter lost", cut);
// a long one: every sentence found in its sound, after its silence
const long = await page.evaluate(async () => { const t = CXR.texts.filter(t => t.k === "listen" && AUDIO.have.has((audioFind(cxrSay(t, cxrLines(t)[0])) || [])[0]) && cxrLines(t).every(l => (e => e && AUDIO.have.has(e[0]))(audioFind(cxrSay(t, l))))); let n = 0, none = []; for (const x of t) { await rpSubTimes(x); const L = rpLength(x), S = rpSubs(x); S.filter(s => s.i).forEach(s => { n++; const by = s.f * L.d[s.l]; if (s.a === null || Math.abs(s.a - by) > 3.5) none.push([x.id, s.x.slice(0, 40), s.a, by]); }); } return { texts: t.length, n, none }; });
console.log("  sentences timed by their silence:", long.n - long.none.length, "of", long.n, "in", long.texts, "recordings", JSON.stringify(long.none.slice(0, 6))); ok(long.n > 5 && long.none.length <= long.n * 0.1, "each sentence starts after its own silence");
await page.evaluate(() => showScreen("course")); await wait(500); ok(await page.evaluate(() => !_cxp && AUDIO.el.paused), "leaving stops it");
// the logs: how it was played, in the usage report's line of the day
const row = await page.evaluate(() => { usageDay().min = Math.max(1, usageDay().min); return buildUsageReport().split("\n").filter(x => /^\d{4}-.*📄/.test(x))[0] || ""; }); ok(/▶\(paused ×[1-9]\d*, 5 s back ×3, .*heard again after ×1\)/.test(row), "the usage report: paused, 5 s back, heard again after", row);
// the phone's own voice: an estimate, and it says so
await page.evaluate(id => { window.__k = audioReady; audioReady = () => false; AUDIO.manifestKept = AUDIO.manifest; AUDIO.manifest = null; speechSynthesis.speak = u => { window.__u = u; }; renderText(id); }, T.id); await wait(300);
ok((await times())[1].startsWith("≈"), "no recording on this phone: about how long", await times()); await page.click("#cxr-play"); await wait(1300); a = await st(); await page.click("#cxr-play"); b = await st();
ok(a.on && a.pos > 0.9 && !b.on && b.pos === 0, "the phone's voice: the time goes on; paused, its line starts again", [a, b]);
await page.click("#cxr-play"); await page.evaluate(() => __u.onend()); await wait(gap * 1000 + 300); ok((await st()).i === 1, "…and line after line"); await page.evaluate(() => { cxrStop(); audioReady = __k; AUDIO.manifest = AUDIO.manifestKept; });

// ── the mock ──
await page.evaluate(() => { const r = cxMockRun(cxMockState().m); renderMock(false); for (let i = 0; i < 20 && _cx && !_cx.done; i++) { const c = _cx.list[_cx.i]; cxAnswered(true, "x", { ok: true, soft: [], right: (c.item.a || [])[0] || "", rule: (c.item.r || [])[0] }, true); cxNext(); } });
await wait(300); if (!await page.locator("#cxl-go").count()) await page.evaluate(() => renderMock(false)); await wait(300);
const ids = await page.evaluate(() => [cxlRow().id, AUDIO.have.has(audioFind(cxrSay(_cxl.t, cxrLines(_cxl.t)[0]))[0])]); ok(ids[1], "the mock's recording is here", ids);
await page.waitForFunction(() => !document.querySelector(".rp-time").textContent.includes("≈"), null, { timeout: 15000 }); await shot("mock-ready");
const ms = () => page.evaluate(() => ({ h: cxlRow().h, cut: cxlRow().cut, ...__st() }));
await page.click("#cxl-go"); await wait(1500); a = await ms(); ok(a.on && a.h === 1 && a.pos > 0.8, "▶: the first hearing", a); await shot("mock-playing");
await page.click("#cxl-go"); a = await ms(); await wait(500); await shot("mock-paused"); await page.click("#cxl-go"); await wait(500); b = await ms(); ok(b.on && b.h === 1 && b.i === a.i && b.pos > a.pos && b.pos < a.pos + 1, "⏸ then ▶: the same word, the same hearing", [a, b]);
const r = await page.locator(".rp-track").boundingBox(); await page.mouse.click(r.x + r.width * 0.8, r.y + r.height / 2); await wait(300); c = await ms(); ok(c.pos < b.pos + 1.2, "a tap on the mock's track does nothing", [b, c]);
await page.click(".rp-flag"); await page.waitForSelector("#audio-flag-sheet"); await shot("mock-flag"); const mt = await page.textContent("#audio-flag-sheet"); a = await ms(); ok(!a.on && !(await page.evaluate(tx => rpSubs(_cxl.t).some(x => x.x.length > 6 && tx.includes(x.x.slice(0, 12))), mt)), "⚑ in the mock: it waits; only times", mt);
await page.click("#af-no"); await wait(300); b = await ms(); ok(b.on && b.h === 1 && b.pos >= a.pos - 0.1 && b.pos < a.pos + 1, "…and the same hearing goes on", [a, b]);
await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); }); await wait(200); a = await ms(); ok(!a.on && a.still && a.h === 1, "the app left for another: it waits", a); await page.evaluate(() => { delete document.hidden; });
await page.click("#cxl-go"); await page.evaluate(() => cxrJump(2, 0)); await wait(600); await page.evaluate(() => cxlLeave()); await wait(200); ok(await page.evaluate(() => !_cxp && AUDIO.el.paused), "left: silent"); await page.evaluate(() => renderMock(false)); await wait(300);
a = await ms(); ok(a.h === 1 && a.cut === 2 && a.pos > 1, "back: the track shows where it waits", a); await shot("mock-back"); await page.click("#cxl-go"); await wait(600); b = await ms(); ok(b.on && b.i === 2 && b.h === 1, "▶: from that line, the same hearing", b);
await page.evaluate(() => cxrJump(_cxp.L.length - 1, rpLength(_cxl.t).d.at(-1) - 0.5)); await page.waitForFunction(() => !_cxp, null, { timeout: 6000 }); a = await ms(); ok(a.h === 1 && a.cut === undefined && a.pos === 0, "to the end: the second hearing waits at 0:00", a);
await page.click("#cxl-go"); await wait(300); await page.evaluate(() => cxrJump(_cxp.L.length - 1, rpLength(_cxl.t).d.at(-1) - 0.5)); await page.waitForFunction(() => !_cxp, null, { timeout: 6000 }); a = await ms(); ok(a.h === 2 && await page.locator("#cxl-go").isDisabled(), "both used: nothing left to play", a); await shot("mock-used");
ok(!errors.length, "no error on the page", errors.slice(0, 4));
console.log(`t-player (${app}): ${n} passed, ${bad} failed`); await browser.close(); process.exit(bad ? 1 : 0);
