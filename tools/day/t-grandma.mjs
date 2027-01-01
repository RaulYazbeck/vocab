// 👵 Grandma mode (js/grandma.js), in both apps (APP=fr for the French one):
//   • five tabs, each a plain screen; no ☰, no stars, quests, chest or XP
//   • one goal a day; a session with one question a card and a short end
//   • six calm games without a clock, the others behind "More games"
//   • a lesson: its page, its questions, its practice, done
//   • Settings as a screen; the full app and back, nothing lost
//   • rewards are recorded but nothing pops up; the phone's back works
// Serve the repo (node run-suite.mjs t-grandma.mjs).
import { openApp } from "../verb-track/browser.mjs";
const app = process.env.APP || "de", fr = app === "fr";
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x); } };
const J = JSON.stringify;
const { browser, page, errors } = await openApp({ course: true, width: 360, height: 640 });
page.setDefaultTimeout(8000);
const pause = ms => page.waitForTimeout(ms);
// (without the list of missed words: "krank", "the boss" are words to learn)
const text = () => page.evaluate(() => { const m = document.querySelector(".g-missed"), s = (navMainOpen() ? document.getElementById("main-screen") : document.getElementById("home")).innerText; return m ? s.replace(m.innerText, "") : s; });
const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const JARGON = /★|⭐|⚡|🩹|\b(XP|quests?|chests?|streak|ranks?|badges?|repair|boss)\b/i;
await page.evaluate(() => {
  window.speak = () => {}; window.__pops = [];
  showCelebrateToast = (...a) => { __pops.push(a[1]); }; confettiBurst = () => { __pops.push("confetti"); };
  S.prefs.speak = false; toggleGrandma();
});
await pause(150);

// ── the five tabs ──
const tabs = () => page.evaluate(() => [...document.querySelectorAll(".tabs-bottom .tab")].map(b => ({ l: b.querySelector(".tab-l").textContent, on: b.classList.contains("on"), h: b.getBoundingClientRect().height })));
let t = await tabs();
ok(J(t.map(x => x.l)) === J(["Today", "Games", fr ? "Lecciones" : "Lessons", "Journey", "Settings"]) && t[0].on && t.every(x => x.h >= 56), "five big tabs, Today lit", J(t));
ok(await page.evaluate(() => getComputedStyle(document.getElementById("menu-btn")).display === "none" && getComputedStyle(document.getElementById("exp-bar")).display === "none" && !document.getElementById("hdr-meta").innerHTML.trim()), "no ☰, level, XP line or streak in the header");
const home = await text();
ok(/Start|Keep going/.test(home) && /right answers today/.test(home) && !JARGON.test(home), "Today: one goal, one button, nothing to decode", home.slice(0, 200));
ok(await page.evaluate(() => document.querySelectorAll("#home .tc-start").length === 1 && !document.querySelector("#home .gm-quest, #home .tc-chest, #home .tc-len-btn")), "…no quests, chest or length buttons");
for (const [n, id] of [[2, "games"], [3, "course"], [4, "journey"], [5, "settings"]]) {
  await page.click(`.tabs-bottom .tab:nth-child(${n})`); await pause(60);
  const r = await page.evaluate(() => ({ nav: navScreen().dataset.nav, root: navScreen().dataset.root !== undefined })), x = await text(); t = await tabs();
  ok(r.nav === id && r.root && t[n - 1].on && !JARGON.test(x) && await wide() <= 0, `tab ${n}: ${id}, lit, plain, fits a small phone`, J([r, await wide(), (x.match(JARGON) || [])[0]]));
}
await page.setViewportSize({ width: 1200, height: 800 }); await pause(60);
ok(await page.evaluate(() => getComputedStyle(document.querySelector(".tabs-top")).display !== "none" && document.querySelector(".hdr-title").scrollWidth <= document.querySelector(".hdr-title").clientWidth + 1), "wide screen: the tabs in the header, the title whole");
await page.setViewportSize({ width: 360, height: 640 }); await pause(60);

// ── games ──
await page.evaluate(() => navGo("games")); await pause(60);
let g = await page.evaluate(() => [...document.querySelectorAll("#main-screen .gm-tile")].map(b => { const p = b.querySelector(".gm-pic"); return { t: b.querySelector(".gm-tile-n").textContent, pic: p.childNodes.length > 0 && p.scrollWidth <= p.clientWidth, say: b.getAttribute("aria-label"), b: b.getBoundingClientRect().bottom }; }));
ok(g.length === 6 && g.every(x => x.t && x.pic && x.say.length > x.t.length + 5), "six games first, each a picture of itself with a short name", J(g));
ok(g.every(x => x.b <= 640 - 70), "…all six on one small screen", J(g.map(x => x.b)));
await page.click(".gm-more"); await pause(60);
g = await page.evaluate(() => ({ n: document.querySelectorAll("#main-screen .gm-tile").length, clock: /with a clock/.test(document.getElementById("main-screen").innerText), boss: /boss/i.test(document.getElementById("main-screen").innerText) }));
ok(g.n > 5 && g.clock && !g.boss, "More games: the rest, those with a clock apart, no boss", J(g));
for (const id of ["match", "truefalse", "gender", "listen", "cloze", "builder"]) {
  const r = await page.evaluate(async id => {
    const pool = buildGamePool(null), stars = J(S.games[id] || S.games.best && S.games.best[id] || {});
    function J(x) { return JSON.stringify(x); }
    launchGame(id, { pool });
    await new Promise(r => setTimeout(r, 250));
    const c = activeGame && activeGame.ctx, scr = document.querySelector(".game-screen");
    const vis = s => { const e = scr.querySelector(s); return !!e && e.getClientRects().length > 0; };
    const out = { started: !!(c && c.started), calm: !!c.calm, twist: c.twist || null, clock: (scr.querySelector(".g-clock") || {}).textContent || "", score: vis(".g-score"), combo: vis(".g-combo"), overlay: !!document.querySelector(".g-overlay .g-card"), wide: document.documentElement.scrollWidth - innerWidth };
    return out;
  }, id);
  ok(r.started && r.calm && !r.twist && !r.overlay && !r.score && !r.combo && !/s$/.test(r.clock) && r.wide <= 0, `${id}: starts at once, no clock, score or combo`, J(r));
  await page.evaluate(() => quitAllGames());
}
// a whole round of True or False: 12 questions, then a plain end
await page.evaluate(() => { launchGame("truefalse", { pool: buildGamePool(null) }); window.__rk = JSON.stringify([S.games.stars, S.games.ranks, S.games.best]); });
for (let i = 0; i < 90 && !(await page.$(".gm-end")); i++) { await pause(120); await page.evaluate(() => { const c = document.getElementById("g-continue"), y = document.getElementById("tf-yes"); if (c && c.getClientRects().length) c.click(); else if (y && !y.disabled) y.click(); }); }
let x = await text();
ok(/of 12 right/.test(x) && /Play again/.test(x) && /Done/.test(x) && !JARGON.test(x), "a round is 12 questions and ends plainly", x.slice(0, 160));
ok(await page.evaluate(() => __rk === JSON.stringify([S.games.stars, S.games.ranks, S.games.best])), "…no star, rank or best kept from it");
await pause(500); await page.click("#gm-act1"); await pause(80);
ok(await page.evaluate(() => navScreen() && navScreen().dataset.nav === "games"), "Done: the games again");
await page.evaluate(() => gmPlay("blitz")); await pause(200);
ok(await page.evaluate(() => !!document.getElementById("g-go") && !activeGame.ctx.started), "a game with a clock waits for Start");
await page.evaluate(() => { quitGame(); }); await pause(400);
ok(await page.evaluate(() => /More games/.test((document.querySelector("#main-screen .screen-label") || {}).textContent)), "…and leaving it goes back to More games", (await text()).slice(0, 80));
await page.evaluate(() => quitAllGames());

// ── a session ──
await page.evaluate(() => { backToMenu(); __pops.length = 0; S.path.sessionLen = "quick"; gmStart(); }); await pause(100);
ok(await page.evaluate(() => !!pathSession && getComputedStyle(document.querySelector(".header")).display === "none" && document.querySelector(".tabs-bottom").getClientRects().length === 0), "a session: no header, no tabs");
const seen = await page.evaluate(async () => {
  const s = pathSession, bad = [], kinds = {}; let n = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  while (pathSession === s && s.cur && n++ < 160) {
    const it = s.cur, scr = document.getElementById("path-screen"); if (!scr) break;
    kinds[it.t + (it.w && it.w.vx ? "-vx" : "")] = 1;
    if (it.t === "cx" && (it.part === "testout" || it.part === "write" || it.part === "text")) bad.push("part " + it.part);
    if (it.golden) bad.push("golden");
    if (scr.querySelector(".p-meta, .p-chip, .tier-badge, .pips")) bad.push("decoded " + it.t);
    if (/🩹|badge|step up|Repair/i.test(scr.innerText)) bad.push("words: " + it.t);
    const act = scr.querySelector(".p-actions"); if (act && [...act.children].some(b => b.getBoundingClientRect().right > innerWidth)) bad.push("buttons too wide " + it.t);
    if (document.getElementById("p-input").offsetParent && ![...scr.querySelectorAll(".p-actions button")].some(b => /I don't know/.test(b.textContent))) bad.push("no I don't know");
    if (it.t === "choice" || it.t === "listen") { pathAnswerChoice(n % 3 ? it.opts.findIndex(o => o.correct) : -1); }
    else if (document.getElementById("p-repair-go")) { document.getElementById("p-later").click(); await wait(20); continue; }
    else if (it.t === "learn" || it.t === "cx" || it.t === "sheet") { pathNext(); continue; }
    else if (it.w && it.w.vx) pathGradeVerb(n % 3 ? it.w.vx.form.ans : "", !!(n % 3));
    else if (document.getElementById("p-input").offsetParent) { document.getElementById("p-input").value = n % 3 ? gameForm(it.w) : "x"; pathCheckTyped(); }
    if (scr.querySelector(".p-chip, .vx-chip") || /No step up|badge/i.test(scr.innerText)) bad.push("feedback " + it.t);
    pathNext();
  }
  return { bad: [...new Set(bad)], kinds: Object.keys(kinds), n, over: !document.getElementById("path-screen") };
});
ok(seen.over && !seen.bad.length, "a whole session: plain cards, no test-out or text to write", J(seen));
await pause(200); x = await text();
ok(/right/.test(x) && !JARGON.test(x) && await page.evaluate(() => document.querySelectorAll(".gm-acts button").length === 2), "its end: what went right, two buttons", x.slice(0, 200));
ok(await page.evaluate(() => { addExp(5000); questEvent("answer", { mode: "path", ok: true }); return __pops.every(p => p === "confetti") && __pops.length <= 1; }), "nothing popped up on the way", J(await page.evaluate(() => __pops)));
ok(await page.evaluate(() => { S.goalDates = [...(S.goalDates || []), todayISO()]; backToMenu(); const t = document.getElementById("home").innerText; return /Done for today/.test(t) && /Practise more/.test(t) && document.querySelector(".gm-day.now.on"); }), "goal reached: done for today, today ticked");

// ── a lesson ──
await page.evaluate(() => { navGo("course"); }); await pause(60);
const les = await page.evaluate(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), out = {};
  const s = gmLessons().find(s => !cxIsVerb(s) && !s.checkpoint && !cxSecDone(s.id) && s.sheets.length === 1);
  renderGmLesson(s.id); out.steps = document.querySelectorAll(".gm-step").length;
  document.querySelector("#main-screen .gm-start").click(); await wait(30); out.page = !!document.getElementById("gs-viewer");
  for (let i = 0; i < 20 && document.getElementById("gs-next"); i++) gsGo(1);
  const end = right => { const q = _gs.quiz; q.i = q.list.length; q.done = true; q.firstRight = right; q.missed = []; gsQuizSettle(); };
  end(0); out.almost = !!document.querySelector('[onclick="gsRestart()"]') && !!document.querySelector('[onclick="gsQuizRetake()"]');
  gsQuizRetake(); end(_gs.quiz.n); out.passed = cxSheetPassed(s.sheets[0]);
  document.querySelector(".gs-result-act .g-big-btn").click(); await wait(30); out.practice = !!document.getElementById("cx-run");
  const r = _cx; r.i = r.list.length; r.done = true; r.firstRight = r.n; cxSettle(); cxRender(); out.done = cxSecDone(s.id);
  cxFinish(); await wait(30); out.back = !!document.querySelector(".gm-say.ok") && !!document.querySelector("#main-screen .gm-start.calm");
  const c = gmLessons(0).find(s => s.checkpoint); if (c) { renderGmLesson(c.id); out.check = !!document.querySelector("#main-screen .gm-start"); }
  return out;
});
ok(les.steps === 2 && les.page && les.almost && les.passed && les.practice && les.done && les.back && les.check !== false, "a lesson: read, questions, practise, done; never a dead end", J(les));
if (fr) ok(await page.evaluate(() => { renderGmLessons(); return !/\b(Lesson|lessons|Start|Keep going|Next)\b/.test(document.getElementById("main-screen").innerText); }), "the French app's lessons are in Spanish");

// ── journey ──
const jr = await page.evaluate(() => { navGo("journey"); const g = pathScan().groups[0], d = g.decks[0]; const a = document.querySelectorAll(".gm-row").length; renderGmLevel(g.id); const b = document.querySelectorAll(".gm-row").length; renderGmTopic(d.id); return [a, b, document.querySelectorAll(".gm-word").length]; });
ok(jr.every(n => n > 0), "Journey: levels, topics, words", J(jr));
const back = async () => { await page.evaluate(() => history.back()); await pause(500); };
await pause(60); await back(); ok(await page.evaluate(() => !document.querySelector(".gm-word") && !!document.querySelector(".gm-row")), "the phone's back: the level");
await back(); await back(); ok(await page.evaluate(() => !navMainOpen()), "…then Journey, then Today");

// ── settings, the full app and back ──
await page.evaluate(() => navGo("settings")); await pause(60);
const st = await page.evaluate(() => { const o = {}; o.sheet = sheetOpen(); gmSetLen("long"); o.len = S.path.sessionLen; const was = SOUND.tts && !quietActive(); gmToggleSound(); o.snd = (SOUND.tts && !quietActive()) !== was; gmToggleSound(); toggleSpeakMode(); o.speak = speakOn(); toggleSpeakMode(); o.still = !!document.getElementById("gm-settings"); return o; });
ok(!st.sheet && st.len === "long" && st.snd && st.speak && st.still, "Settings: a screen; each switch works and it stays open", J(st));
const met0 = await page.evaluate(() => pathScan(true).met);
await page.evaluate(() => { gmLeave(); }); await pause(60);
ok(await page.evaluate(() => !!document.getElementById("app-confirm") && grandmaOn()), "the full app: asked first");
await page.evaluate(() => document.getElementById("ac-yes").click()); await pause(200);
ok(await page.evaluate(m => !grandmaOn() && !navMainOpen() && document.querySelectorAll(".tabs-bottom .tab").length === 4 && !!document.querySelector("#home .quest, #home .gm-quest, #home .tc-len-btn") && pathScan(true).met === m, met0), "the full app: its own home and tabs, every word kept");
await page.evaluate(() => { openSettings("modes"); toggleGrandma(); }); await pause(100);
ok(await page.evaluate(() => grandmaOn() && !sheetOpen() && !navMainOpen()), "and back from its Settings: Grandma's Today");
ok(!errors.length, "no page errors", J(errors.slice(0, 3)));
await browser.close();

// ── a new account ──
{
  const { browser, page, errors } = await openApp({ course: true, profile: false, width: 360, height: 640 });
  const r = await page.evaluate(() => { window.speak = () => {}; toggleGrandma(); const h = document.getElementById("home").innerText; navGo("games"); const g = document.getElementById("main-screen").innerText; navGo("journey"); navGo("settings"); backToMenu(); gmStart(); return { h, g, s: !!pathSession }; });
  ok(/Welcome|Bienvenido/.test(r.h) && /Start|Empieza/.test(r.h) && /First, a few words/.test(r.g) && r.s && !errors.length, "a new account: welcome, Start; games say what to do first", J([r, errors.slice(0, 2)]));
  await browser.close();
}
// ── the page from before an update, with the new scripts ──
{
  const { browser, page, errors } = await openApp({ course: true });
  await page.evaluate(() => { S.prefs.grandma = true; localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(S)); });
  const old = (await (await fetch(`${process.env.BASE || "http://localhost:8765"}/${app}/index.html`)).text()).replace(/.*js\/grandma\.js.*\n|.*grandma\.css.*\n/g, "");
  const p2 = await (await browser.newContext({ serviceWorkers: "block", storageState: await page.context().storageState(), viewport: { width: 390, height: 844 } })).newPage();
  p2.on("pageerror", e => errors.push(String(e)));
  await p2.route(/gstatic\.com|googleapis\.com|firebaseio|google\.com/, r => r.abort());
  await p2.route("**/index.html", r => r.fulfill({ body: old, contentType: "text/html" }));
  await p2.goto(page.url()); await p2.waitForTimeout(700);
  const r = await p2.evaluate(() => { const b = q => document.querySelector(q).getBoundingClientRect(), c = b("#today-card"), h = b(".header"), t = b(".tabs-bottom"); return { g: grandmaOn(), linked: !!document.querySelector('link[href*="grandma.css"]'), tabs: document.querySelectorAll(".tabs-bottom .tab").length, start: !!document.querySelector("#home .gm-start"), above: Math.round(c.top - h.bottom), below: Math.round(t.top - c.bottom) }; });
  ok(!/grandma/.test(old) && r.g && r.linked && r.tabs === 5 && r.start && !errors.length, "an old page with the new scripts still opens Grandma mode", J([r, errors.slice(0, 2)]));
  ok(r.above > 40 && Math.abs(r.above - r.below) <= 24, "Today sits in the middle, between the header and the tabs", J(r));
  await browser.close();
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
