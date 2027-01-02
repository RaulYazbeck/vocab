// 🎯 The placement test's screens, played by hand in the real app, both apps (APP=fr):
//   • a new learner's first screen: three choices; "I'm new" → Today as always
//   • the test, typed and tapped: nothing graded, ↶ back, pause, resume
//   • the result, "a bit earlier", accepted; Today and Settings after it
//   • new words asked first: known → skipped and replaced, unknown → taught
//   • a check in a session; taken back; 👵 Grandma mode; 🗣️ say it, don't type it
//   • a learner with progress never sees the welcome; one with a few words gets a card on Today
// SHOTS=dir: screenshots. Serve the repo (node tools/day/run-suite.mjs tools/placement/t-place-ui.mjs).
import { openApp } from "../verb-track/browser.mjs";
const app = process.env.APP || "de", fr = app === "fr", shots = process.env.SHOTS || "";
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, typeof x === "string" ? x : JSON.stringify(x)); } };
const { browser, page, errors } = await openApp({ course: true, profile: false, width: 360, height: 700 });
page.setDefaultTimeout(8000);
const pause = ms => page.waitForTimeout(ms);
const shot = async n => { if (shots) await page.screenshot({ path: `${shots}/${app}-${n}.png`, fullPage: true }); };
const text = sel => page.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText : ""; }, sel);
const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
await page.evaluate(() => { window.speak = () => {}; audioPrefs().asked = true; audioSavePrefs(); document.querySelectorAll("body > .modal-overlay").forEach(m => m.click()); });

// ── first open ──
await pause(200);
let h = await text("#home");
ok(await page.locator(".pl-choice").count() === 3 && await wide() <= 0, "first open: three choices, fits a small phone", h);
if (fr) ok(!/\b(the|you|start|already)\b/i.test(h), "…in Spanish", h);
await shot("1-welcome");
await page.click(".pl-choice.tc-new"); await pause(80);
ok(await page.locator(".tc-start").count() === 1 && !await page.evaluate(() => placeIsNew()), "“I'm new”: Today, as always");
await page.reload(); await pause(400);
ok(await page.locator(".pl-choice").count() === 0, "…and it isn't asked again");
await page.evaluate(() => { S.path.welcomed = false; saveState(); renderHome(); }); await pause(50);

// ── the test ──
await page.click(".pl-choice:nth-of-type(2)"); await pause(80);
ok(await page.locator("#pl-go").count() === 1 && await wide() <= 0, "how it works, then Start"); await shot("2-intro");
await page.click("#pl-go"); await pause(60);
ok(await page.locator("#pl-host .g-opt").count() === 4 && await page.locator("#pl-dk").count() === 1 && await page.evaluate(() => navWhere() === null), "a word, four meanings, “I don't know”, no tabs"); await shot("3-word");
// (knows level 1, half of level 2; grammar half-way)
// (each tap here is one meant: the guard against a double tap — ui-helpers.js, 0.6 s on the same spot; t-stray-tap.mjs —
// would drop the next word's answer whenever it happened to stand where the last one was)
const playWord = async right => { await page.evaluate(() => { _stray = null; }); const i = await page.evaluate(() => _pl.cur.opts.findIndex(o => o.ok)); if (right) await page.locator("#pl-host .g-opt").nth(i).click(); else await page.click("#pl-dk"); await pause(200); };
await playWord(true);
const one = await page.evaluate(() => _pl.T.w.length);
await page.click(".pl-undo"); await pause(60);
ok(one === 1 && await page.evaluate(() => _pl.T.w.length === 0 && document.querySelectorAll("#pl-host .g-opt").length === 4), "↶ takes the last answer back");
const seen = await page.evaluate(() => { const w = _pl.cur.w.en; return w; });
await page.keyboard.press("1"); await pause(230);
ok(await page.evaluate(() => _pl.T.w.length === 1), "1–4 answer too");
ok(!await page.evaluate(() => /correct|wrong|✓|✗/.test(document.getElementById("pl-host").innerHTML.replace(/pl-\w+/g, ""))), "nothing says right or wrong", seen);
await page.click(".pl-undo").catch(() => {}); await pause(60);
for (let k = 0; k < 3; k++) await playWord(true);
await page.click(".screen-top .back-btn"); await pause(80);
ok(await page.locator(".pl-choice").count() === 3 && await page.evaluate(() => !!plDraft() && !Object.keys(S.words).some(k => S.words[k].st)), "paused: nothing changed");
await page.reload(); await pause(400);
await page.click(".pl-choice:nth-of-type(2)"); await page.click("#pl-go"); await pause(80);
ok(await page.evaluate(() => _pl.T.w.length === 3), "…and continued after closing the app");
let n = 0;
while (await page.evaluate(() => !!(_pl.cur && _pl.cur.kind === "w" && !_pl.cur.done)) && n++ < 50) { const g = await page.evaluate(() => [_pl.cur.g, _pl.T.w.length]); await playWord(g[0] === 0 || (g[0] === 1 && g[1] % 2 === 0)); }
ok(await page.locator("#pl-go").count() === 1, "between words and grammar: a word about what comes"); await shot("4-between");
await page.click("#pl-go"); await pause(100);
ok(await page.locator("#cx-run").count() === 1 && await page.locator("#pl-dk").count() === 1 && await wide() <= 0 && !/lección:|lesson:/i.test(await text("#pl-host")), "a grammar question, without its lesson's name", await text("#pl-host")); await shot("5-grammar");
let typed = 0, tiles = 0; n = 0; const half = await page.evaluate(() => _pl.skills.length * 0.45);
while (await page.locator("#cx-run").count() && n++ < 40) {
  const c = await page.evaluate(() => { const e = _cx.list[_cx.i]; return { s: _pl.cur.s, n: _pl.T.g.length, a: e.item.a[0], typed: !!document.getElementById("cx-input"), tiles: !!document.getElementById("cx-built") }; });
  if (n === 4) { await page.click(".pl-undo"); await pause(80); ok(await page.evaluate(x => _pl.T.g.length === x - 1, c.n), "↶ in the grammar too"); continue; }
  if (c.s > half) await page.click("#pl-dk");
  else if (c.typed) { typed++; await page.fill("#cx-input", c.a); await page.keyboard.press("Enter"); }
  else { tiles++; await page.evaluate(() => { const r = _cx, cur = r.list[r.i]; cxTypeInstead(); }); await pause(20); await page.fill("#cx-input", c.a); await page.keyboard.press("Enter"); }
  await pause(170);
}
console.log("    grammar questions:", await page.evaluate(() => _pl.T.g.length), "typed", typed, "tiles", tiles);
ok(typed > 0 && await page.evaluate(() => _pl.T.g.length <= PL.G_MAX && !Object.keys(S.words).some(k => S.words[k].st)), "the grammar test ends; still nothing changed");

// ── the result ──
let r = await text("#pl-host");
ok(await page.locator("#pl-ok, #pl-early, #pl-zero").count() === 3 && /A2/.test(r) && await wide() <= 0, "the result: a place, three ways to take it", r); await shot("6-result");
const at = () => page.evaluate(() => _pl.R.at), a0 = await at();
await page.click("#pl-early"); await pause(60); const a1 = await at(); await shot("7-earlier"); await page.click("#pl-early"); await pause(60);
ok(a1 === a0 - 0.5 && await at() === a0, "“a bit earlier” and back", [a0, a1]);
await page.locator(".pl-miss summary").click(); await pause(50);
ok(await page.locator(".pl-m").count() > 3 && await wide() <= 0, "what was missed, with the answers"); await shot("8-missed");
await page.click("#pl-ok"); await pause(300);
const D = await page.evaluate(() => ({ p: S.placement && S.placement.n, n: placeChecksLeft(), draft: !!plDraft(), note: (document.querySelector(".pl-note") || {}).innerText }));
ok(D.p === 1 && D.n > 700 && !D.draft && /🎯/.test(D.note || ""), "accepted: Today says what's still to check", D); await shot("9-today");
await page.evaluate(() => { openSettings("plan"); }).catch(() => {}); await pause(100);
const set = await page.evaluate(() => { const d = document.createElement("div"); d.innerHTML = placeSettingsHtml(); return [...d.querySelectorAll(".settings-item")].map(b => b.innerText); });
ok(set.length === 2 && set[1].includes("↶"), "Settings: take it again, or take it back", set); await shot("10-settings");
await page.evaluate(() => closeSettings()); await pause(50);

// ── a session: new words asked first ──
const ask = await page.evaluate(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), out = { asks: 0, knew: [], taught: [], len: [] };
  startPathSession("regular"); out.len.push(pathSession.items.length); const met0 = pathScan(true).metToday, rightWord = w => w[WORD_KEY];
  for (let k = 0; k < 90 && pathSession; k++) {
    const it = pathSession.cur; if (!it) break;
    if (it.asking) {
      out.asks++; const w = it.w, key = wordKey(w);
      if (out.asks === 1) out.html = document.getElementById("path-screen") ? document.getElementById("main-screen").innerText.slice(0, 200) : "";
      if (out.asks % 2) { document.getElementById("p-input").value = rightWord(w); pathCheckTyped(); await wait(720); out.knew.push([key, S.words[key].st, !!S.words[key].metOn, pathSession.cur.w !== w, pathSession.items.filter((x, i) => i > pathSession.i && x.w && !x.w.vx && sameWord(x.w, w)).length]); out.len.push(pathSession.items.length); }
      else { pathAskNo(); out.taught.push([key, S.words[key].st, !!document.getElementById("p-go")]); pathNext(); }
      if (out.asks >= 4) break; continue;
    }
    pathSession.items.splice(pathSession.i, 0); pathNext();
  }
  out.aq = S.placement.aq; out.met = pathScan(true).metToday - met0; endPathSession(true); backToMenu(); return out;
});
console.log("   ", JSON.stringify(ask));
ok(ask.asks === 4 && ask.knew.every(k => k[1] === 6 && !k[2] && k[3] && !k[4]), "a word I know: ⭐, not one of today's new words, the next takes its place", ask);
ok(ask.taught.every(t => t[1] === 1 && t[2]) && ask.len.every(l => l === ask.len[0]) && ask.aq[0] === 4 && ask.aq[1] === 2 && ask.met === 2, "one I don't: taught; the session keeps its length", ask);

// ── a check in a session, typed ──
const chk = await page.evaluate(async () => {
  placeCheckKeys().slice(0, 40).forEach(k => { S.words[k].dueAt = studyDayStart(0); }); invalidatePathScan(); S.path.plan = null;
  startPathSession("long"); const it = pathSession.items.find(x => x.check); if (!it) return { none: 1 };
  while (pathSession.cur !== it) { pathSession.i = pathSession.items.indexOf(it) - 1; pathNext(); }
  const k = document.getElementById("p-card").innerText, key = wordKey(it.w); document.getElementById("p-input").value = it.w[WORD_KEY]; pathCheckTyped();
  const a = [k, S.words[key].st, !!S.words[key].pc, document.getElementById("p-fb").innerText];
  const jt = pathSession.items.find((x, i) => i > pathSession.i && x.check); pathSession.i = pathSession.items.indexOf(jt) - 1; pathNext(); const k2 = wordKey(jt.w); pathDontKnow();
  const b = [S.words[k2].st, !!S.words[k2].pc, document.getElementById("p-fb").innerText, !!document.querySelector("#p-fb .p-chip.warn")];
  return { a, b };
});
ok(chk.a && /🎯/.test(chk.a[0]) && chk.a[1] === 6 && !chk.a[2], "a check, right: scheduled", chk);
ok(chk.b && chk.b[0] === 1 && !chk.b[1] && /🌱/.test(chk.b[2]) && !chk.b[3], "a check, wrong: a new word to learn, no loss shown", chk.b); await shot("11-check");
await page.evaluate(() => { endPathSession(true); backToMenu(); }); await pause(60);

// ── a lesson's page, the journey, the course screen: no errors, no "1%" ──
const scr = await page.evaluate(() => { const o = []; const s = CX.sections.find(x => (cxSecState(x.id) || {}).pl && cxSecState(x.id).st === 3 && !cxIsVerb(x)), v = CX.sections.find(x => cxIsVerb(x) && x.verb.some(i => S.verb.sh[i] === 1)); [s, v].forEach(x => { if (!x) return o.push("none"); renderCourseSection(x.id); o.push(document.getElementById("main-screen").innerText); }); renderCourse(); o.push(document.getElementById("main-screen").innerText); showScreen("journey", null); o.push(document.getElementById("main-screen").innerText); backToMenu(); return o; });
ok(scr.slice(0, 2).every(x => /🎯/.test(x) && !/(^|\D)1%/.test(x)) && scr[3].length > 50, "lesson pages say they come from the test", scr.slice(0, 2).map(x => x.slice(0, 300)));

// ── taken back ──
await page.evaluate(() => { placeUndo(); renderHome(); }); await pause(60);
ok(await page.evaluate(() => placeChecksLeft() === 0 && !placeCanUndo() && !document.querySelector(".pl-note")), "taken back: nothing left to check");
await page.reload(); await pause(400);
ok(await page.evaluate(() => placeChecksLeft() === 0 && document.querySelectorAll(".tc-start").length === 1), "…also after a reload");

// ── 👵 and 🗣️ ──
const gm = await page.evaluate(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), o = {};
  S.prefs.speak = false; toggleGrandma(); await wait(50); renderGmSettings(); o.set = document.getElementById("main-screen").innerText.includes("🎯");
  renderPlacement(); plBegin(); o.word = document.querySelectorAll("#pl-host .g-opt").length; o.wide = document.documentElement.scrollWidth - innerWidth;
  const h = [...document.querySelectorAll("#pl-host .g-opt")].map(b => b.getBoundingClientRect().height); o.h = Math.min(...h); return o;
});
await shot("12-grandma");
ok(gm.set && gm.word === 4 && gm.wide <= 0 && gm.h >= 56, "👵 Grandma mode: in its Settings, big answers", gm);
const sp = await page.evaluate(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)); plLeave(); plClearDraft(); toggleGrandma(); if (!speakOn()) toggleSpeakMode();
  const D0 = { pos: [0.5, 0, 0], at: 0.5, ask: [vocabGroups()[0].id], decks: vocabGroups()[0].decks.slice(0, 6).map(d => d.id), skills: plSkills().map(s => ({ ...s, items: 0, p: 0, st: "new" })), levels: [] };
  placeApply(D0); startPathSession("regular"); for (let k = 0; k < 60 && pathSession && !(pathSession.cur && pathSession.cur.asking); k++) pathNext();
  if (!pathSession || !pathSession.cur.asking) return { none: 1 };
  const key = wordKey(pathSession.cur.w); const typed = document.getElementById("p-typed").style.display; document.getElementById("pl-ask-yes").click(); const shown = document.getElementById("p-hint").innerText; document.querySelector("#p-actions .p-main").click(); await wait(720);
  const r = [typed, shown.length > 0, S.words[key].st]; endPathSession(true); backToMenu(); return r;
});
ok(sp[0] === "none" && sp[1] && sp[2] === 6, "🗣️ say it: shown, then I say if I had it", sp);
await page.evaluate(() => { toggleSpeakMode(); });
// ── someone with progress ──
await page.evaluate(() => { delete S.placement; S.path.welcomed = false; introduceWord(getWS(DECKS_A1.decks[0].id, 0)); renderHome(); }); await pause(50);
ok(await page.locator(".pl-choice").count() === 0, "someone who has studied never sees the welcome");
const ex = await page.evaluate(() => {
  const d = DECKS_A1.decks[1]; for (let i = 0; i < 6; i++) { introduceWord(getWS(d.id, i)); getWS(d.id, i).lastAnsweredAt = Date.now(); } const kept = JSON.stringify(S.words[d.id + "_2"]);
  renderPlacement(); _pl.T.w = Array.from({ length: 8 }, (_, i) => ({ g: 0, d: vocabGroups()[0].decks[i].id, i: 0, r: 1 })).concat(Array.from({ length: 5 }, (_, i) => ({ g: 1, d: vocabGroups()[1].decks[i].id, i: 0, r: -1 }))); plShowResult();
  const a = document.getElementById("pl-zero").innerText; plAccept(true); const b = placeChecksLeft(), k = JSON.stringify(S.words[d.id + "_2"]) === kept;
  renderPlacement(); _pl.T.w = Array.from({ length: 5 }, (_, i) => ({ g: 0, d: vocabGroups()[0].decks[i].id, i: 0, r: -1 })); plShowResult(); const c = document.getElementById("pl-ok").innerText; plAccept(false);
  return { a, b, k, c, still: placeChecksLeft() === b };
});
ok(ex.k && ex.b > 500 && /nothing|nada/i.test(ex.a) && ex.still, "with progress: what was studied stays; a bad second try changes nothing", ex);
ok(!errors.length, "no page errors", errors.slice(0, 3));

// ── used a little, never asked: the card on Today ──
{
  const b2 = await openApp({ course: true, profile: false, width: 360, height: 700 }), p = b2.page;
  await p.evaluate(() => { window.speak = () => {}; audioPrefs().asked = true; audioSavePrefs(); document.querySelectorAll("body > .modal-overlay").forEach(m => m.click()); });
  const has = () => p.evaluate(() => { renderHome(); return document.querySelectorAll(".pl-hint").length; });
  const meet = n => p.evaluate(n => { let k = 0; for (const d of vocabGroups()[0].decks) for (let i = 0; i < d.words.length; i++) { if (k++ >= n) { saveState(); return; } if (!getWS(d.id, i).st) introduceWord(getWS(d.id, i)); } }, n);
  const none = await has(); await meet(1); const one = await has(), txt = await p.evaluate(() => document.querySelector(".pl-hint").innerText);
  ok(none === 0 && one === 1 && await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, "one word learned: the test offered on Today; a new learner has the welcome instead", { none, one });
  ok(fr ? /¿Ya sabes algo/.test(txt) && !/\b(the|your|find)\b/i.test(txt) : /Already know some/.test(txt), "…in the app's language", txt);
  if (shots) await p.screenshot({ path: `${shots}/${app}-13-hint.png`, fullPage: true });
  const gm = await p.evaluate(() => { S.prefs.grandma = true; applyPrefClasses(); renderHome(); return document.querySelectorAll(".pl-hint").length; });
  if (shots) await p.screenshot({ path: `${shots}/${app}-14-hint-grandma.png`, fullPage: true });
  await p.evaluate(() => { S.prefs.grandma = false; applyPrefClasses(); });
  const load = await p.evaluate(() => { currentUser = { uid: "x" }; cloudLoadedOnce = false; const a = placeHintOn(); cloudLoadedOnce = true; const b = placeHintOn(); currentUser = null; return [a, b]; });
  ok(gm === 1 && !load[0] && load[1], "in Grandma mode too; signed in: only once the progress is here", { gm, load });
  await meet(29); const at29 = await has(); await meet(30); const at30 = await has();
  ok(at29 === 1 && at30 === 0, "until 30 words", { at29, at30 });
  await p.evaluate(() => { Object.keys(S.words).slice(5).forEach(k => delete S.words[k]); invalidatePathScan(); renderHome(); });
  await p.click(".pl-hint-go"); await p.waitForTimeout(80); const opened = await p.locator("#pl-go").count();
  await p.click(".screen-top .back-btn"); await p.waitForTimeout(80);
  const before = await p.evaluate(() => JSON.stringify(S.words)); await p.click(".pl-hint-x"); await p.waitForTimeout(80); const gone = await has();
  await p.reload(); await p.waitForFunction(() => document.readyState === "complete" && typeof renderHome === "function" && typeof placeSettingsHtml === "function" && typeof S !== "undefined" && !!S.words); await p.waitForTimeout(300);
  ok(opened === 1 && gone === 0 && await has() === 0 && await p.evaluate(() => /placement|nivel/i.test(placeSettingsHtml())) && before.length > 50, "a tap opens the test; ✕ closes it for good (still in Settings)", { opened, gone });
  errors.push(...b2.errors); await b2.browser.close();
  const b3 = await openApp({ course: true }); ok(await b3.page.evaluate(() => { renderHome(); return !document.querySelector(".pl-hint, .pl-welcome"); }), "someone who has used the app for a while: neither card nor welcome"); await b3.browser.close();
}
console.log(`\n${fail ? "FAILED" : "ok"}: ${pass} passed, ${fail} failed (${app})`);
await browser.close();
process.exit(fail ? 1 : 0);
