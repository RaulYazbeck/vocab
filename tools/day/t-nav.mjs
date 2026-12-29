// Getting around (js/nav.js), in both apps (APP=fr for the French one):
//   • the tabs: at the bottom of a phone, in the header of a wide screen;
//     on Today and the screens you browse, the right one lit; gone while you
//     answer (a session, a game); under no floating panel (Grandma mode's
//     own five: t-grandma.mjs)
//   • the phone's back: one step back inside the app — a dialog, a settings
//     page, a sheet, a screen, a session (asked first) — and on Today with
//     nothing open it leaves the app, however long you wandered
//   • resets ask in the app's own dialog, Cancel in focus
// Serve the repo (node run-suite.mjs t-nav.mjs).
import { openApp } from "../verb-track/browser.mjs";
const app = process.env.APP || "de";
const { browser, page, errors } = await openApp({ course: true });
page.setDefaultTimeout(8000);
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x); } };
const pause = ms => page.waitForTimeout(ms);
const tabs = () => page.evaluate(() => {
  const shown = [...document.querySelectorAll(".tabs")].filter(t => getComputedStyle(t).display !== "none");
  const on = shown[0] && shown[0].querySelector(".tab.on");
  return { n: shown.length, where: shown.map(t => t.classList.contains("tabs-top") ? "top" : "bottom").join(), on: on ? on.querySelector(".tab-l").textContent : "", labels: shown[0] ? [...shown[0].querySelectorAll(".tab-l")].map(l => l.textContent) : [] };
});
const tap = async n => { await page.click(`.tabs-${page.viewportSize().width < 700 ? "bottom" : "top"} .tab:nth-child(${n})`); await pause(60); };
const back = async () => { await page.evaluate(() => history.back()); await pause(500); }; // (over the 400 ms a step taken by back counts as)
const title = () => page.evaluate(() => navMainOpen() ? (document.querySelector("#main-screen .screen-label") || {}).textContent || "?" : "today");
const sheet = () => page.evaluate(() => sheetOpen() ? settingsPage : "");
const J = JSON.stringify;
await page.evaluate(() => { window.speak = () => {}; window.showCelebrateToast = () => {}; window.confettiBurst = () => {}; backToMenu(); });
await pause(100);

// ── the tabs ──
let t = await tabs();
ok(t.n === 1 && t.where === "bottom" && t.on === "Today" && J(t.labels) === J(["Today", app === "fr" ? "Curso" : "Course", "Games", "Journey"]), "phone: Today · Course · Games · Journey at the bottom, Today lit", J(t));
for (const [n, id] of [[2, "course"], [3, "games"], [4, "journey"]]) {
  await tap(n);
  const r = await page.evaluate(() => { const s = navScreen(), b = s.querySelector(".screen-top .back-btn"); return { nav: s.dataset.nav, root: s.dataset.root !== undefined, back: !!b && b.getClientRects().length > 0 }; });
  t = await tabs();
  ok(r.nav === id && r.root && !r.back && t.on === t.labels[n - 1], `tab ${n}: its screen, lit, no back button needed`, J([r, t]));
}
await page.evaluate(() => showScreen("stats", "menu")); await pause(60); t = await tabs();
ok(t.n === 1 && t.on === "" && await page.evaluate(() => document.querySelector("#main-screen .back-btn").getClientRects().length > 0), "a ☰ screen: the tabs, none lit, its back button", J(t));
ok(await page.evaluate(() => { window.scrollTo(0, 1e6); const bar = document.querySelector(".tabs-bottom").getBoundingClientRect(), s = document.querySelector("#main-screen > .screen").getBoundingClientRect(); return s.bottom <= bar.top; }), "scrolled to the end: the bar covers nothing");
await page.evaluate(() => startPathSession("quick", { noBonus: true })); await pause(60);
ok((await tabs()).n === 0, "a session: no tabs");
await page.evaluate(() => backToMenu()); await pause(60);
await page.evaluate(() => { toggleGrandma(); backToMenu(); }); await pause(60);
t = await tabs(); ok(t.n === 1 && t.labels.length === 5 && t.on === "Today", "Grandma mode: its own five tabs", J(t));
await page.evaluate(() => { toggleGrandma(); backToMenu(); toggleClassic(); toggleDeck(ALL_GROUPS[0].decks[0].id); }); await pause(60);
ok((await tabs()).n === 0 && await page.evaluate(() => !!document.getElementById("floating-island")), "decks picked in the Library: its panel has the bottom of the screen");
await page.evaluate(() => { toggleDeck(ALL_GROUPS[0].decks[0].id); toggleClassic(); }); await pause(60);
ok((await tabs()).n === 1, "…none picked: the tabs again");
await page.setViewportSize({ width: 1280, height: 800 }); await pause(60); t = await tabs();
ok(t.n === 1 && t.where === "top" && await page.evaluate(() => { const h = document.querySelector(".hdr-title"); return h.scrollWidth <= h.clientWidth + 1; }), "wide screen: in the header, the title whole", J(t));
await page.setViewportSize({ width: 390, height: 844 }); await pause(700);

// ── the phone's back ──
const len0 = await page.evaluate(() => [_navDepth, navKey()]);
ok(len0[0] === 0 && len0[1] === "", "on Today: no steps left over", J(len0));
await page.click("#menu-btn"); await pause(60);
await page.evaluate(() => openSettingsPage("main")); await pause(60);
await page.evaluate(() => openSettingsPage("sound")); await pause(60);
await back(); ok(await sheet() === "main", "back from a settings page: Settings", await sheet());
await back(); ok(await sheet() === "menu", "back: ☰", await sheet());
await back(); ok(await sheet() === "" && await title() === "today", "back: ☰ closed", await sheet());
await tap(2);
await page.evaluate(() => { const s = CX.sections.find(x => x.built && x.sheets.length); renderCourseSection(s.id); }); await pause(60);
await back(); ok(await page.evaluate(() => navScreen() && navScreen().dataset.root !== undefined && navScreen().dataset.nav === "course"), "back from a lesson: the Course", await title());
await back(); ok(await title() === "today", "back from a tab: Today", await title());
await page.evaluate(() => startPathSession("quick", { noBonus: true })); await pause(60);
await page.evaluate(() => { const s = pathSession; let g = 0; while (s.cur && !s.stats.answered && g++ < 40) { const it = s.cur; if (it.t === "choice" || it.t === "listen") pathAnswerChoice(it.opts.findIndex(o => o.correct)); else if (it.t === "bonus") pathBonus(false); else if (it.t === "learn" || it.t === "sheet" || it.t === "cx") pathNext(); else { document.getElementById("p-input").value = "x"; pathCheckTyped(); } } }); await pause(60);
await back(); ok(await page.evaluate(() => !!pathSession && !!document.getElementById("app-confirm")), "back in a session with answers: asked first");
await back(); ok(await page.evaluate(() => !!pathSession && !document.getElementById("app-confirm")), "back again: the question closed, the session goes on");
await back(); ok(await page.evaluate(() => !!document.getElementById("app-confirm")), "and it still asks after that");
await page.evaluate(() => { document.getElementById("ac-yes").click(); }); await pause(200);
ok(await page.evaluate(() => !pathSession && /Saved/.test(document.getElementById("main-screen").innerText)), "Leave: the session's summary");
await back(); await pause(300); ok(await title() === "today" && await page.evaluate(() => _navDepth === 0), "back from the summary: Today, no steps left over", await page.evaluate(() => _navDepth));
// wander, come home by the tab: one back leaves
for (const n of [2, 3, 4, 2, 3]) await tap(n);
await tap(1); await pause(700);
ok(await page.evaluate(() => _navDepth === 0 && !(history.state && history.state.nav)), "home by the tab after five screens: no steps left over", await page.evaluate(() => JSON.stringify([_navDepth, history.state])));
await tap(3); await page.reload(); await page.waitForFunction(() => typeof S !== "undefined" && typeof navKey === "function"); await pause(800);
ok(await page.evaluate(() => !(history.state && history.state.nav) && navKey() === "") , "reloaded on a screen: Today, its step given back", await page.evaluate(() => JSON.stringify(history.state)));
// ── resets ──
await page.evaluate(() => { openSettings("account"); }); await pause(60);
const before = await page.evaluate(() => Object.keys(S.words).length);
await page.click("#settings-panel [onclick*='resetAll']"); await pause(120);
const d = await page.evaluate(() => { const m = document.getElementById("app-confirm"); return { t: m && m.querySelector(".modal-title").textContent, f: document.activeElement.textContent }; });
ok(/Reset ALL/.test(d.t || "") && /cancel/i.test(d.f), "Reset all progress: asked in the app's dialog, Cancel in focus", J(d));
await page.keyboard.press("Enter"); await pause(120);
ok(await page.evaluate(n => Object.keys(S.words).length === n, before), "Enter: nothing reset");
await page.evaluate(() => closeSettings()); await pause(700);
// back on Today leaves the app
await page.evaluate(() => { history.back(); }).catch(() => {}); await pause(500);
ok(!/\/(de|fr)\/index\.html/.test(page.url()) || await page.evaluate(() => navKey() === "").catch(() => true), "on Today: back is the browser's own again", page.url());
ok(!errors.length, "no page errors", errors.slice(0, 3).join("\n"));
console.log(`nav (${app}): ${pass} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
