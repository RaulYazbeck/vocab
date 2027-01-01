// 🎓 The mock exam and Today's texts, in the real app: a mock stopped and carried on through a
// reload, its recording (two hearings, one cut short, the help and what it costs), my notes,
// the mark, the result seen again; Today's reading and listening; the logs that keep it all.
//   node t-mock-ui.mjs [--lang fr] [--shots dir] [--width 360]      (serve the repo root on :8765 first)
import { openApp } from "../verb-track/browser.mjs";
const app = process.argv.includes("fr") ? "fr" : "de", FR = app === "fr", arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; }, dir = arg("shots", "");
let n = 0, bad = 0;
const ok = (c, m, x) => { if (c) n++; else { bad++; console.log("✗ " + m + (x !== undefined ? "  " + JSON.stringify(x) : "")); } };
const { browser, page, errors } = await openApp({ course: true, width: +arg("width", 360), height: 740, app });
const text = () => page.evaluate(() => document.getElementById("main-screen").innerText);
page.setDefaultTimeout(25000);      // (a dialogue of 14 lines, 0.9 s between two: longer than the usual 8 s)
const home = async () => { await page.evaluate(() => backToMenu()); await page.waitForTimeout(150); return page.evaluate(() => document.body.innerText); };
const fits = async w => ok(await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth + 1), `${w}: fits the phone`);
const shot = async x => { await fits(x); if (dir) await page.screenshot({ path: `${dir}/${app}-mock-${x}.png`, fullPage: true }); };
// no string left in English in the French app
const spanish = async w => { if (FR) { const t = await text(), m = t.match(/\b(recording|hearing|hearings|listening|questions|mark|your|the|text read|points?)\b/i); ok(!m, `${w}: all in Spanish`, m && t.slice(Math.max(0, m.index - 40), m.index + 40)); } };
// the voice said at once (or held: a hearing under way) and a day in the course with every A2 lesson done
const prep = first => page.evaluate(first => {
  window.__said = []; window.__on = true; window.__hold = false; audioOk = () => __on; setSoundPref = () => { __on = true; }; mutedToday = () => false;
  speak = (t, r, o) => { __said.push(t); if (o && o.then && !__hold) setTimeout(o.then, 1); };
  mistakeHeld = () => false; holdAfterMistake = () => {}; confettiBurst = () => {}; rewardToast = () => {};
  if (first) {
    migrateCourse(); S.course.sec = {}; S.verb.sh = {};
    CX.sections.filter(s => s.stage === 0 || (s.level === "A2" && s.id !== "s1.recap")).forEach(s => { S.course.sec[s.id] = { st: 3, at: "2026-10-01" }; (s.verb || []).forEach(v => { S.verb.sh[v] = 100; }); });
    S.course.mock = { open: {}, hist: {} }; delete S.course.rd; delete S.course.td; S.writing = {};
    // (whatever day this runs: a mock is open — the one before it taken, before the listening counted)
    const s = cxMockState(), p = cxMockPrevKey(s.m); S.course.mock.open[p] = cxMockOpens(p); S.course.mock.hist[p] = { d: cxMockBy(p), r: 17, n: 20, st: { 0: [9, 10], 1: [8, 10] }, pr: [5, 6], miss: [] };
    invalidatePathScan(); saveState();
  }
  return cxMockState().st + " " + cxLevel();
}, first);
ok(/^(open|soon|late) A2$/.test(await prep(true)), "a mock is due, at A2", await prep(false));

// ── the Exam page before it ──
await page.evaluate(() => renderExam()); let t = await text();
ok(FR ? /un audio con 5 preguntas/.test(t) && /17/.test(t) : /a recording with 5 questions/.test(t) && /17/.test(t), "what's asked, before it starts; the old mock's 17", t.slice(0, 600)); await shot("exam"); await spanish("the Exam page");
const old = await page.evaluate(() => { const m = Object.keys(cxMockData().hist)[0]; renderMockResult(m); return [cxMockPct(cxMockData().hist[m]), JSON.stringify(cxMockData().hist[m])]; });
t = await text(); ok(old[0] === 85 && /17\/20|17\s*\/20/.test(t.replace(/\n/g, "")) && (FR ? /antes de que contara el audio/ : /before the listening counted/).test(t), "a mock of before: 17/20 as it was, and it says why", t.slice(0, 300)); await shot("old");

// ── the questions, stopped after seven ──
await page.evaluate(() => renderMock(false));
const ans = (k, wrong = []) => page.evaluate(([k, wrong]) => { for (let i = 0; i < k; i++) { const r = _cx; if (!r || r.done) break; const c = r.list[r.i], right = !wrong.includes(i); cxAnswered(right, right ? "x" : "falsch", { ok: right, soft: [], right: (c.item.a || [])[0] || "", rule: (c.item.r || [])[0] }, true); cxNext(); } }, [k, wrong]);
await ans(7, [2, 5]);
await page.evaluate(() => cxMockLeave()); await page.waitForTimeout(80);
t = await text(); ok(await page.evaluate(() => { const r = cxMockState().run; return r && r.part === "q" && r.n === 7; }) && (FR ? /pregunta 8 de 20/ : /question 8 of 20/).test(t), "left after seven: saved, and where I stopped is said", t.slice(0, 500));
await shot("stopped"); await spanish("stopped");
const appConf = await page.evaluate(() => !!document.querySelector("#ac-yes")); ok(!appConf, "leaving asks nothing: it's all kept");
await page.evaluate(() => { saveState(); if (typeof flushSave === "function") flushSave(); }); await page.waitForTimeout(900);
await page.reload(); await page.waitForFunction(() => typeof S !== "undefined" && S.words && Object.keys(S.words).length > 500); await page.waitForTimeout(300); await prep(false);
t = await home(); ok((FR ? /sigue donde ibas|seguir/i : /carry on/i).test(t), "after a reload, Today says to carry on"); await shot("today-run");
await page.evaluate(() => renderMock(false));
ok(await page.evaluate(() => _cx.i === 7 && _cx.list.filter(e => e.ok === false).length === 2), "carried on at the eighth, the two misses known");
await ans(13); ok(await page.evaluate(() => !cxMockData().hist[cxMockState().m]), "the 20 done: no mark yet");
await ans(2); // (what was missed, asked again)
await page.waitForTimeout(80); if (await page.locator("#cx-next").count()) await page.click("#cx-next").catch(() => {});

// ── the recording ──
ok(await page.locator("#cxl-page").count() === 1, "straight on to the recording: no question whether, no Later", (await text()).slice(0, 200));
const ls = await page.evaluate(() => ({ id: _cxl.id, m: _cxl.m, lines: cxrLines(_cxl.t).map(l => cxrSay(_cxl.t, l)), words: cxrLines(_cxl.t)[1][1], of: _cxl.of, q: _cxl.t.q.length }));
t = await text(); ok(ls.of === 1 && ls.q === 5 && !t.includes(ls.words), "one recording at A2, five questions, its text not shown"); await shot("listen"); await spanish("the recording");
const pos = await page.evaluate(() => { const r = q => { const e = document.querySelector(q).getBoundingClientRect(); return [e.top, e.height]; }; const ta = document.getElementById("cxr-nt"); return { notes: r("#cxr-notes"), q: r(".cxr-q"), font: parseFloat(getComputedStyle(ta).fontSize), h: ta.offsetHeight }; });
ok(pos.notes[0] < pos.q[0] && pos.font >= 16 && pos.h >= 84, "my notes: above the questions, big, text a phone doesn't zoom into", pos);
await page.evaluate(() => document.querySelectorAll(".cxr-q")[3].scrollIntoView()); await page.waitForTimeout(60);
ok(await page.evaluate(() => { const b = document.getElementById("cxr-notes").getBoundingClientRect(); return b.top >= -2 && b.bottom < innerHeight * 0.6; }), "…and in sight all the way down, leaving room for the questions", await page.evaluate(() => { const b = document.getElementById("cxr-notes").getBoundingClientRect(); return [b.top, b.bottom, innerHeight]; }));
if (dir) await page.screenshot({ path: `${dir}/${app}-mock-sticky.png` });
ok(await page.evaluate(() => __said.length) === 0 && await page.locator("#cxl-x3").isDisabled(), "nothing plays by itself; the third hearing waits for the first two");
await page.evaluate(() => { __hold = true; }); await page.click("#cxl-go"); await page.waitForTimeout(80);
await page.fill("#cxr-nt", "acht Uhr\n<b>Zettelwort</b>");
ok(await page.getAttribute("#cxl-go", "aria-label") === (FR ? "Pausa" : "Pause") && await page.locator("#cxl-tx").isDisabled(), "while it plays: ▶ is a pause, no help");
// paused: the exact place kept, no hearing spent, and no way to go back or slower
await page.click("#cxl-go"); await page.waitForTimeout(60); await shot("paused"); await spanish("paused");
ok(await page.evaluate(() => !!_cxp && !_cxp.on && !cxrPlaying() && cxlRow().h === 1 && cxlRow().cut === 0) && await page.getAttribute("#cxl-go", "aria-label") === (FR ? "Reproducir" : "Play"), "paused: the same hearing waits");
ok(await page.locator(".rp.exam .rp-b, .rp.exam .rp-knob, .rp.exam [role=slider]").count() === 0, "the mock's player: nothing to go back with, no slower speed");
await page.click("#cxl-go"); await page.waitForTimeout(60); ok(await page.evaluate(() => cxrPlaying() && cxlRow().h === 1), "▶ again: it goes on, still the first hearing"); if (dir) await page.screenshot({ path: `${dir}/${app}-mock-playing.png` });
await page.evaluate(() => { _cxp.i = 2; if (_cxp.o.onLine) _cxp.o.onLine(2); cxlLeave(); }); await page.waitForTimeout(60);
await page.evaluate(() => { __hold = false; __said = []; renderMock(false); }); t = await text();
ok(await page.evaluate(() => { const l = cxMockRun(cxMockState().m).ls[0]; return l.h === 1 && l.cut === 2; }) && await page.inputValue("#cxr-nt") === "acht Uhr\n<b>Zettelwort</b>", "left in the middle: the hearing isn't lost, my notes are there"); await shot("cut"); await spanish("cut short");
await page.click("#cxl-go"); await page.waitForFunction(k => __said.length >= k, ls.lines.length - 2); await page.waitForFunction(() => !cxrPlaying());
ok(JSON.stringify(await page.evaluate(() => __said)) === JSON.stringify(ls.lines.slice(2)), "it goes on from the line it stopped at");
// the sound off: its place kept
await page.evaluate(() => { __on = false; cxlDraw(); }); await shot("sound-off"); await spanish("sound off"); ok(!(await page.locator("#cxl-go").isVisible()), "sound off: it says so, with the button to turn it on"); await page.evaluate(() => cxlSound());
await page.evaluate(() => { __said = []; }); await page.click("#cxl-go"); await page.waitForFunction(k => __said.length >= k && !cxrPlaying(), ls.lines.length);
ok(await page.locator("#cxl-go").isDisabled() && !(await page.locator("#cxl-x3").isDisabled()), "two hearings and no more — but the help");
// the help: its price first
await page.click("#cxl-x3"); await page.waitForTimeout(80); const c3 = await page.evaluate(() => document.querySelector("#ac-yes").closest("div[role], .ac-box, .app-confirm, body").innerText);
ok((FR ? /1 punto/ : /1 point/).test(c3) && (FR ? /3 puntos como máximo, en vez de 4/ : /3 points at most, instead of 4/).test(c3), "a third hearing: its price said first", c3.slice(-300)); if (dir) await page.screenshot({ path: `${dir}/${app}-mock-help.png` });
await page.click("#ac-no").catch(() => page.keyboard.press("Escape")); await page.waitForTimeout(60);
ok(await page.evaluate(() => !cxMockRun(cxMockState().m).ls[0].x3), "Keep trying: nothing paid");
await page.click("#cxl-x3"); await page.waitForTimeout(60); await page.click("#ac-yes"); await page.waitForTimeout(60);
await page.click("#cxl-go"); await page.waitForFunction(() => cxMockRun(cxMockState().m).ls[0].h === 3 && !cxrPlaying());
ok(await page.locator("#cxl-x3").isDisabled() && await page.locator("#cxl-go").isDisabled(), "the third heard: once only");
ok(!(await text()).includes(ls.words), "the text still hidden");
// the answers: four right; then in
await page.evaluate(() => { [0, 0, 1, 0, 0].forEach((x, i) => { const j = cxlRow().ord[i].indexOf(x); document.querySelectorAll(".cxr-q")[i].querySelectorAll(".gs-opt")[j].click(); }); }); await shot("ready"); await spanish("ready");
await page.click("#cxl-send"); await page.waitForTimeout(120); t = await text();
const res = await page.evaluate(() => cxMockData().hist[cxMockState().m]);
ok(res.r === 18 && res.ls[0].r === 4 && res.ls[0].h === 3 && res.ls[0].x3 === 1 && !res.ls[0].tx && res.s === 16.6, "the mark: (18 + 4) of 25 on 20, less one = 16.6", res);
ok(t.replace(/\s/g, "").includes(FR ? "16,6/20" : "16.6/20") && t.includes(ls.words) && t.includes("<b>Zettelwort</b>") && await page.locator(".cxr-why").count() === 5 && await page.locator(".ex-miss-q").count() === 2, "handed in: the mark, the text, why for each, my notes, the two questions missed", t.slice(0, 400)); await shot("result"); await spanish("the result");
await page.evaluate(() => { __said = []; cxlAgain(0); }); await page.waitForFunction(k => __said.length >= k, ls.lines.length); ok(true, "it can be heard again");
await page.click("#cx-done"); await page.waitForTimeout(80); t = await text(); ok(t.includes(FR ? "16,6" : "16.6") && await page.locator(".ex-key-from").count() === 1, "the Exam page: the mark, and where the new way of marking starts"); await shot("exam-done"); await spanish("the Exam page, done");
ok(await page.evaluate(old => { const k = Object.keys(cxMockData().hist).sort()[0]; return JSON.stringify(cxMockData().hist[k]) === old; }, old[1]), "the old mock: not a thing changed");
ok(await page.evaluate(FR => FR ? cxrMockDue() && cxrMockDue().k === "read" : cxrMockDue() === null, FR), FR ? "the DELF's reading waits, with its own score" : "nothing else asked");

// ── Today's texts ──
const big = () => page.evaluate(() => { invalidatePathScan(); return [cxBigDue(), cxTodayParts().filter(p => p.part === "write" || p.part === "text").map(p => p.part + (p.k ? ":" + p.k : ""))]; });
await page.evaluate(() => { const y = addDays(studyToday(), -1); S.writing = {}; S.course.td = {}; if (cxWeekStart(studyToday()) <= y) (S.writing[y.slice(0, 4)] = []).push({ id: "a", d: y, p: "x", t: "a", w: 90 }); });
const monday = await page.evaluate(() => cxWeekStart(studyToday()) === studyToday());
if (!monday) {
  const b = await big(); ok(b[0] === "text" && b[1].join() === "text:read", "written yesterday: today a text to read", b);
  t = await home(); ok((FR ? /Para leer:/ : /Reading:/).test(t), "Today's card says so"); if (dir) await page.screenshot({ path: `${dir}/${app}-mock-today-text.png`, fullPage: true });
  for (const k of ["read", "listen"]) {
    await page.evaluate(k => { S.course.td = {}; delete S.course.dd.text; if (k === "listen") S.course.td[addDays(studyToday(), -8)] = "rd.x"; invalidatePathScan(); startPathSession("long", { noBonus: true }); if (!pathSession.items.some(x => x.t === "cx" && x.part === "text")) return console.error("no text: " + pathSession.items.map(x => x.t + (x.part || "")).join(" ")); let g = 0; while (pathSession && pathSession.cur && !(pathSession.cur.t === "cx" && pathSession.cur.part === "text") && g++ < 400) { if (pathSession.cur.t === "bonus") pathBonus(false); else pathNext(); } }, k);
    ok(await page.evaluate(k => !!_cxr && _cxr.t.k === k && !!_cxr.host, k), `Today, ${k}: the text's card`, await page.evaluate(() => [cxTodayParts().map(p => p.part), cxBigDue(), (cxrTodayPick() || {}).id, !!pathSession, pathSession && pathSession.items.map(x => x.t + (x.part || "")).join(" "), _cxr && _cxr.t.id])); await shot("today-" + k); await spanish("today " + k);
    if (k === "listen") { for (let i = 0; i < 4; i++) { await page.evaluate(() => { __said = []; }); await page.click("#cxr-play"); await page.waitForFunction(() => __said.length > 1 && !cxrPlaying()); } ok(await page.evaluate(() => _cxr.plays) === 4, "as many hearings as I like, and nothing costs"); await page.fill("#cxr-nt", "Notiz"); }
    await page.evaluate(() => _cxr.t.q.forEach((q, i) => { const j = _cxr.ord[i].indexOf(i ? 0 : 1); document.querySelectorAll(".cxr-q")[i].querySelectorAll(".gs-opt")[j].click(); }));
    await page.click("#cxr-check"); await page.waitForTimeout(80);
    const v = await page.evaluate(() => [S.course.td[studyToday()], _cxr.t.id]); ok(v[0] === v[1] + "|1" + (k === "listen" ? "|4" : ""), "kept: the day's text, the question missed, the hearings", v); await shot(`today-${k}-done`);
    ok((await big())[1].length === 0, "done: nothing more to write or read today");
    await page.click("#cxr-done"); await page.waitForTimeout(80); await page.evaluate(() => { if (pathSession) endPathSession(true); });
  }
}
ok(await page.evaluate(() => { const g = grandmaOn; grandmaOn = () => true; const cs = cxSimple; cxSimple = () => true; S.course.td = {}; delete S.course.dd.text; S.writing = {}; invalidatePathScan(); const n = cxTodayParts().filter(p => p.part === "write" || p.part === "text").length; grandmaOn = g; cxSimple = cs; return n; }) === 0, "Grandma mode: none of it");

// The Today card's line of the day's exercise: on its own line, a lesson that day or not (1 Jan 2027).
const lines = (part, lesson, len = "long") => page.evaluate(([part, lesson, len]) => {
  const parts = cxTodayParts, waits = pathTextWaits, id = k => (CXR.texts.find(t => t.k === k && !t.mock) || {}).id;
  cxTodayParts = () => [...(lesson ? [{ part: "sheet", sec: "s0.art", sheet: "cx.art1" }, { part: "drill", sec: "s0.art" }] : []), ...(part === "write" ? [{ part }] : part ? [{ part: "text", k: part, id: id(part) }] : [])];
  pathTextWaits = l => l === "quick"; const len0 = S.path.sessionLen; S.path.sessionLen = len;
  backToMenu(); renderHome();
  const r = [...document.querySelectorAll("#today-card .cx-today")].map(b => ({ t: b.innerText.replace(/\s+/g, " "), big: b.classList.contains("cx-big"), to: b.getAttribute("onclick") }));
  cxTodayParts = parts; pathTextWaits = waits; S.path.sessionLen = len0;
  return r;
}, [part, lesson, len]);
const SAYS = FR ? { write: /^✍️ Escritura: .+ — texto 1 de 3/, read: /^📖 Para leer: .+ · texto 1 de 2/, listen: /^🎧 Para escuchar: .+ · texto 1 de 2/ } : { write: /^✍️ Writing: .+ — text 1 of 3/, read: /^📖 Reading: .+ — text 1 of 2/, listen: /^🎧 Listening: .+ — text 1 of 2/ };
const GRAM = FR ? /^📖 Gramática:/ : /^📖 Grammar:/;
await page.evaluate(() => { S.writing = {}; S.course.td = {}; invalidatePathScan(); });
for (const k of ["write", "read", "listen"]) {
  const both = await lines(k, true); await shot(`today-line-${k}`); await spanish(`the line, ${k}`);
  ok(both.length === 2 && GRAM.test(both[0].t) && SAYS[k].test(both[1].t) && both[1].big && !/Quick/.test(both[1].t), `a lesson day, ${k}: the lesson's line, then the exercise's`, both);
  const alone = await lines(k, false); ok(alone.length === 1 && alone[0].t === both[1].t && alone[0].to === both[1].to, `no lesson, ${k}: the same line, alone`, alone);
  const quick = await lines(k, true, "quick"); ok(/Quick/.test(quick[1].t) && !/Quick/.test(quick[0].t), `Quick picked, ${k}: its line says it isn't in it, the lesson's doesn't`, quick);
}
t = await lines("", true); ok(t.length === 1 && GRAM.test(t[0].t), "the exercise done: the lesson's line alone", t);
ok((await lines("", false)).length === 0, "nothing left of either: no line");
await lines("listen", true); await page.click("#today-card .cx-big"); ok(await page.locator("#main-screen .course").count() > 0, "a tap opens the Course, as the writing's always did");
await page.evaluate(() => backToMenu());

// ── the logs ──
const L = await page.evaluate(() => ({ u: buildUsageReport(), l: buildLearningReport(), h: typeof hubSummary === "function" ? hubSummary() : null }));
ok(/mock 18\/20.*= 16\.6\/20 🎧4\/5 \(3 hearings/.test(L.u), "usage report: the mock's mark, its listening, the hearings", (L.u.match(/.*mock.*/g) || []).slice(0, 4));
ok(/16\.6\/20 \(questions 18\/20, listening 4\/5, 3 hearings, third hearing ×1/.test(L.l), "the tutor's log: the same, with the help", (L.l.match(/.*Mocks.*/g) || []));
ok(!L.u.includes("Zettelwort") && !JSON.stringify(L.h || "").includes("Zettelwort") && L.l.split("Zettelwort").length === 2 && L.l.indexOf("Zettelwort") > L.l.indexOf('"hist"'), "my notes: kept with the mock (the tutor's log has them in its data), in no report's lines");
if (L.h) ok(L.h.exam.mocks[0].mark === 16.6 && L.h.exam.mocks[0].listening.join("/") === "4/5" && L.h.exam.mocks[1].mark === 17 && (monday || L.h.texts), "the Hub: the last mocks and the texts", [L.h.exam.mocks, L.h.texts]);
ok(!errors.length, "no page error: " + errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`t-mock-ui (${app}): ${n} passed, ${bad} failed`);
process.exit(bad ? 1 : 0);
