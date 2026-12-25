// ── GETTING AROUND ────────────────────────────
// 1. The tabs: Today · Course · Games · Journey, one tap away — a bar at the
//    bottom of a phone (under the thumb), in the header on a wide screen.
//    Shown on Today and on every screen you browse; never while you answer
//    (a session, a sheet, a drill, a game, a text). 👵 Grandma mode has its
//    own five, bigger (GM_TABS, grandma.js): Settings is a tab, there is no ☰.
//    A browse screen says so itself: data-nav="course" on its .screen (the
//    tab it belongs to, "" for the ones reached from ☰); data-root marks a
//    tab's own screen, which needs no back button.
// 2. The phone's back (button or swipe): one step back inside the app —
//    a dialog, a sheet, a screen — instead of closing it.
// Both follow what's on screen (a MutationObserver), so no screen has to
// call anything when it opens or closes.

const NAV_TABS = [
  { id: "today", icon: "☀️", label: () => "Today" },
  { id: "course", icon: "📖", label: () => navCourse() ? cxT("Course") : "Grammar" },
  { id: "games", icon: "🎮", label: () => "Games" },
  { id: "journey", icon: "🗺️", label: () => "Journey" },
];
function navTabs() { return grandmaOn() ? GM_TABS.filter(t => !t.show || t.show()) : NAV_TABS; }
function navCourse() { return typeof cxOn === "function" && cxOn(); }
function navMainOpen() { return document.getElementById("main-screen").style.display === "block"; }
function navScreen() { return navMainOpen() ? document.querySelector("#main-screen > .screen") : null; }

// The tab you're on: "today", "course"…, "" (a ☰ screen), null: no tabs here.
function navWhere() {
  if (!navMainOpen()) return "today";
  const s = navScreen();
  return s && s.dataset.nav !== undefined ? s.dataset.nav : null;
}
function navGo(id) {
  if (id === "today") { goHome(); return; }
  const s = navScreen();
  // On that tab's own screen already: up to the top.
  if (s && s.dataset.root !== undefined && s.dataset.nav === id) { scrollPageTop(true); return; }
  showScreen(id === "course" && !navCourse() ? "grammar" : id, null);
}
let _navDrawn = "";
function navDrawTabs() {
  const on = navWhere();
  // (the Library's start panel takes the bottom of the screen while decks are picked)
  const show = on !== null, low = show && !document.getElementById("floating-island");
  document.body.classList.toggle("has-tabs", show);
  document.body.classList.toggle("tabs-low", low);
  const html = !show ? "" : navTabs().map(t => `<button class="tab ${t.id === on ? "on" : ""}" onclick="navGo('${t.id}')" ${t.id === on ? `aria-current="page"` : ""}><span class="tab-i" aria-hidden="true">${t.icon}</span><span class="tab-l">${escapeHtml(t.label())}</span></button>`).join("");
  if (html === _navDrawn) return;
  _navDrawn = html;
  document.querySelectorAll(".tabs").forEach(el => { el.innerHTML = html; });
}

// ── THE PHONE'S BACK ──────────────────────────
// Each step forward adds a history entry (inside the tap that made it: a
// browser skips entries added without one); back takes one off and closes
// what's on top. On Today with nothing open the entries are given back, so
// there back leaves the app as it always did.
let _navDepth = 0, _navKey = "", _navBackAt = 0, _navFlush = 0;
function navModal() { const m = document.querySelectorAll("body > .modal-overlay"); return m[m.length - 1] || null; }
// What's on screen, as one string: a change is a step.
function navKey() {
  const m = navModal(), out = [];
  if (navMainOpen()) {
    const s = navScreen();
    // (inside a session or a game every card is the same step)
    out.push(s && s.dataset.nav !== undefined ? "s:" + ((s.querySelector(".screen-top") || {}).textContent || "").replace(/\d+/g, "#") : "run");
  }
  if (sheetOpen()) out.push("p:" + settingsPage);
  if (m) out.push("m:" + m.id);
  return out.join("|");
}
function navPush() {
  try { history.pushState({ nav: _navDepth + 1 }, ""); _navDepth++; } catch (e) {} // (Safari: too many in a row)
}
function navSyncHistory() {
  if (_navFlush) return; // entries are being given back: again once done
  const key = navKey();
  if (key === _navKey) return;
  _navKey = key;
  if (!key) {
    if (!_navDepth) return;
    const n = _navDepth;
    _navDepth = 0;
    _navFlush = setTimeout(navFlushed, 600); // (should the browser never answer)
    history.go(-n);
    return;
  }
  // A step taken by back itself adds nothing, unless none is left to take.
  if (!_navDepth || Date.now() - _navBackAt > 400) navPush();
}
function navFlushed() { clearTimeout(_navFlush); _navFlush = 0; navSyncHistory(); }
// Close what's on top. A dialog: as a tap beside it (no answer given).
function navBack() {
  const m = navModal();
  if (m && m.id === "chest-modal") { (m.querySelector("#chx-reveal:not([hidden]) #chx-ok") || m.querySelector("#chx-skip")).click(); return; }
  if (m && m.id === "unlock-modal") { cancelUnlock(); return; }
  if (m && m.id === "word-editor-modal") { closeWordEditor(); return; }
  if (m) { m.click(); return; }
  if (sheetOpen()) { const b = document.querySelector("#settings-panel .set-back"); if (b) b.click(); else closeSettings(); return; }
  if (!navMainOpen()) return;
  const ctx = typeof activeGame !== "undefined" && activeGame && activeGame.ctx;
  if ((typeof pathSession !== "undefined" && pathSession) || (ctx && ctx.started && !ctx.finished)) { goHome(); return; } // (asks first)
  const b = document.querySelector("#main-screen .screen-top .back-btn") || document.querySelector("#main-screen .p-top .g-hud-btn");
  if (b) b.click(); else goHome();
}
window.addEventListener("popstate", e => {
  if (_navFlush) { navFlushed(); return; }
  const to = e.state && typeof e.state.nav === "number" ? e.state.nav : 0, forward = to > _navDepth;
  _navDepth = to;
  if (forward) return; // (the browser's forward button: nothing to reopen)
  if (!navKey()) { if (to) { _navDepth = 0; _navFlush = setTimeout(navFlushed, 600); history.go(-to); } return; }
  _navBackAt = Date.now();
  navBack();
  // Still open (a chest mid-opening, a question asked): back must keep working.
  setTimeout(() => { if (!_navFlush && !_navDepth && navKey()) navPush(); }, 0);
});

let _navT = 0;
function navSync() {
  _navT = 0;
  if (!document.getElementById("main-screen")) return; // (a test page holding one exercise only)
  navDrawTabs(); navSyncHistory();
}
function navInit() {
  document.querySelector(".hdr-title").closest("h1").insertAdjacentHTML("afterend", `<nav class="tabs tabs-top" aria-label="Main"></nav>`);
  document.body.insertAdjacentHTML("beforeend", `<nav class="tabs tabs-bottom" aria-label="Main"></nav>`);
  // Reloaded with a sheet or a screen open: the entries of before are given back.
  const left = history.state && history.state.nav;
  if (left > 0) { _navFlush = setTimeout(navFlushed, 600); history.go(-left); }
  const seen = new MutationObserver(() => { if (!_navT) { _navT = 1; Promise.resolve().then(navSync); } });
  seen.observe(document.getElementById("main-screen"), { childList: true, attributes: true, attributeFilter: ["style"] });
  seen.observe(document.getElementById("settings-panel"), { childList: true, attributes: true, attributeFilter: ["style", "class"] });
  seen.observe(document.body, { childList: true, attributes: true, attributeFilter: ["class"] });
  navSync();
}
navInit();
