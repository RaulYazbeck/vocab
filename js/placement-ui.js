// ── 🎯 THE PLACEMENT TEST: ITS SCREENS ────────
// (placement.js holds the logic.) Both apps; every string through cxT —
// English here, Spanish in the French app (course-fr.js CXF_ES).
//   • first open, nothing studied: Today asks who you are (placeWelcomeHtml)
//   • ⚙️ › Study plan (and 👵 Settings): take it any time, take it back
//     within a week
//   • the test: one question at a time, never graded on screen; "Pause"
//     keeps it on this device, ↶ takes the last answer back
//   • the result: here, a bit earlier, or from the start — nothing is
//     changed before one is picked
// ─────────────────────────────────────────────

let _pl = null; // { T: { w: [...], g: [...], day }, cur, skills, earlier, told }

// Nobody has studied here yet: no word, lesson, verb sheet or card of any kind.
function placeIsNew() {
  if (!placeOn() || !S.path || S.path.welcomed || placeData()) return false;
  if (typeof currentUser !== "undefined" && currentUser && !cloudLoadedOnce) return false; // (signed in: its progress may be on its way)
  if (Object.values(S.words).some(ws => ws && (ws.st || ws.correct || ws.wrong || (ws.anki && ws.anki.reps)))) return false;
  if (S.course && Object.keys(S.course.sec || {}).length) return false;
  return !(S.verb && Object.keys(S.verb.sh || {}).length);
}
function plLang() { return plT(IS_FRENCH_APP ? "French" : "German"); }
// The first screen a new learner sees, in Today's place.
function placeWelcomeHtml() {
  const L = plLang(), row = (cls, icon, name, sub, go) => `<button class="pl-choice ${cls}" onclick="${go}"><span class="pl-ci" aria-hidden="true">${icon}</span><span class="pl-ct"><b>${name}</b><small>${sub}</small></span><span class="set-chev" aria-hidden="true">›</span></button>`;
  const d = plDraft();
  return `<div class="today-card pl-welcome" id="today-card">
    <div class="pl-hello">👋 ${plT("Welcome!")}</div>
    <p class="pl-lead">${plT("Where do you want to start?")}</p>
    ${row("tc-new", "🌱", plT("I'm new to {0}", L), plT("Start from the very first words"), "placeStartNew()")}
    ${row("", "🎯", plT("I already know some {0}", L), d ? plT("Continue the placement test where you left off") : plT("A 5 to 10 minute test finds your place, even in the middle of a level"), "renderPlacement()")}
    ${row("", "☁️", plT("I already have an account"), plT("Sign in and get your progress back"), "handleAuth()")}
  </div>`;
}
function placeStartNew() {
  S.path.welcomed = true;
  plClearDraft();
  if (typeof logEvent === "function") logEvent("placement_new", {});
  saveState();
  renderHome();
}
// Today: what is still assumed (never in Grandma mode: she has one number a screen).
function placeTodayHtml() {
  const n = placeChecksLeft();
  return !n ? placeHintHtml() : `<div class="tc-note pl-note">🎯 ${plT("{0} words taken as known from your test are still to check, about {1} a day. They come with your reviews.", n.toLocaleString(), S.placement.per || PL.PER_DAY)}</div>`;
}
// Tried the app a little without the welcome (or before there was a test): the
// test is offered on Today too, until 30 words, a test, "I'm new" or ✕.
function placeHintOn() {
  if (!placeOn() || !S.path || S.path.welcomed || placeData() || placeIsNew()) return false;
  if (typeof currentUser !== "undefined" && currentUser && !cloudLoadedOnce) return false; // (signed in: its progress may be on its way)
  let n = 0;
  for (const k in S.words) { const ws = S.words[k]; if (ws && !ws.vx && !/^[cv]x_/.test(k) && (ws.st || (ws.anki && ws.anki.reps)) && ++n >= PL.HINT_WORDS) return false; }
  return true;
}
function placeHintHtml() {
  if (!placeHintOn()) return "";
  return `<div class="pl-hint"><button class="pl-hint-go" onclick="renderPlacement()"><span aria-hidden="true">🎯</span><span><b>${plT("Already know some {0}?", plLang())}</b><small>${plDraft() ? plT("Continue the placement test where you left off") : plT("Find your level in 5 to 10 minutes")}</small></span><span class="set-chev" aria-hidden="true">›</span></button><button class="pl-hint-x" onclick="placeHintClose()" aria-label="${plT("Close")}" title="${plT("Close")}">✕</button></div>`;
}
function placeHintClose() { S.path.welcomed = true; saveState(); renderHome(); }
function placeSettingsHtml() {
  if (!placeOn()) return "";
  const D = placeData(), d = plDraft(), live = D && D.n > (D.un || 0);
  const left = live ? placeChecksLeft() : 0;
  const sub = d ? plT("Continue the placement test where you left off")
    : live ? plT("Taken on {0}", fmtShortDate(D.day)) + (left ? " · " + plT("{0} words still to check", left.toLocaleString()) : "")
    : plT("Know some {0} already? 5 to 10 minutes find your place. What you studied here stays as it is.", plLang());
  return setNavHtml("🎯", plT(d ? "Placement test: continue" : live ? "Take the placement test again" : "Placement test"), sub, "closeSettings();renderPlacement()")
    + (placeCanUndo() ? setNavHtml("↶", plT("Take the placement back"), plT("Everything it skipped comes back. What you answered since stays."), "confirmPlaceUndo()") : "");
}
async function confirmPlaceUndo() {
  if (!placeCanUndo()) return;
  if (!await appConfirm({ title: plT("Take the placement back?"), body: plT("The words and lessons it took as known start from zero again, on all your devices. What you answered since stays."), ok: plT("Take it back"), cancel: plT("Cancel"), focus: "cancel" })) return;
  placeUndo();
  showCelebrateToast("↶", plT("Placement taken back"), "");
  renderSettingsPanel();
  renderHome();
}

// ── THE DRAFT (this device, a week) ───────────
function plDraft() {
  try { const d = JSON.parse(localStorage.getItem(PL_DRAFT) || "null"); return d && Array.isArray(d.w) && Array.isArray(d.g) && (d.w.length || d.g.length) && Date.now() - d.at < 7 * 864e5 ? d : null; } catch (e) { return null; }
}
function plSave() { try { localStorage.setItem(PL_DRAFT, JSON.stringify({ w: _pl.T.w, g: _pl.T.g, told: _pl.told, at: Date.now() })); } catch (e) {} }
function plClearDraft() { try { localStorage.removeItem(PL_DRAFT); } catch (e) {} }

// ── THE SCREENS ───────────────────────────────
function plScreen(html, o = {}) {
  showGameScreen();
  const ms = document.getElementById("main-screen");
  ms.style.paddingBottom = "";
  ms.innerHTML = `<div class="screen pl-screen ${grandmaOn() ? "gm-screen" : ""}">
    <div class="screen-top"><div class="screen-label">🎯 ${plT("Placement test")}</div><button class="back-btn" onclick="${o.back || "plPause()"}">${o.backTxt || "← " + plT("Pause")}</button></div>
    ${o.bar !== undefined ? `<div class="p-bar pl-bar"><i style="width:${Math.round(o.bar * 100)}%"></i></div>` : ""}
    <div id="pl-host">${html}</div></div>`;
  scrollPageTop();
}
function plLeave() { cxClose(); _pl = null; backToMenu(); }
function plPause() {
  const had = _pl && (_pl.T.w.length || _pl.T.g.length);
  plLeave();
  if (had) showCelebrateToast("⏸", plT("Test paused"), plT("Continue it whenever you like"));
}
function renderPlacement() {
  if (!placeOn()) return;
  if (typeof cxrStop === "function") cxrStop();
  cxClose();
  const d = plDraft();
  _pl = { T: { w: [], g: [] }, cur: null, prev: null, skills: null, earlier: false, told: false };
  plScreen(`<div class="pl-intro">
      <h2>${plT("Find your place")}</h2>
      <ul class="pl-points">
        <li><span>🌱</span><span>${plT("<b>Words:</b> pick what a word means. It stops at the level that gets hard.")}</span></li>
        <li><span>📖</span><span>${plT("<b>Grammar:</b> type or build short answers. Each one picks the next question.")}</span></li>
        <li><span>🤷</span><span>${plT("Not sure? Tap <b>I don't know</b>. A lucky guess would start you too far.")}</span></li>
        <li><span>✋</span><span>${plT("Nothing changes until you accept the result. What you already studied here stays as it is.")}</span></li>
      </ul>
      <button class="g-big-btn" id="pl-go" onclick="${d ? "plResume()" : "plBegin()"}">${d ? plT("Continue ▶") : plT("Start the test ▶")}</button>
      <div class="pl-under">${d ? `<button class="tc-link" onclick="plBegin()">${plT("Start over")}</button>` : plT("5 to 10 minutes · you can pause")}</div>
    </div>`, { back: "plLeave()", backTxt: "← " + plT("Back") });
  if (typeof logScreen === "function") logScreen("placement");
}
function plBegin() { plClearDraft(); _pl = { T: { w: [], g: [] }, cur: null, prev: null, skills: null, earlier: false, told: false }; plNext(); }
function plResume() { const d = plDraft(); if (!d) return plBegin(); _pl = { T: { w: d.w, g: d.g }, cur: null, prev: null, skills: null, earlier: false, told: !!d.told }; plNext(); }

function plNext() {
  const p = _pl;
  if (!p) return;
  cxClose();
  const W = plWordState(p.T.w, vocabGroups().length);
  if (W.next >= 0) {
    const q = plWordPick(p.T.w, W.next);
    if (q) { p.cur = { ...q, kind: "w" }; plWordRender(); return; }
  }
  // Hardly a word of the first level: the grammar starts at the start too.
  if (plWordPos(W.pos) <= 0 && !(W.levels[0] && W.levels[0].share >= PL.ASK_MIN)) return plShowResult();
  if (!p.skills) p.skills = plSkills();
  const s = plGramNext(p.skills, p.T.g, plAt(W.pos));
  const e = s >= 0 ? plGramPick(p.skills[s], p.T.g) : null;
  if (!e) return plShowResult();
  if (!p.told && !p.T.g.length) return plBetween();
  p.cur = { kind: "g", s, e };
  plGramRender();
}
function plBetween() {
  plScreen(`<div class="pl-intro"><h2>${plT("Words done ✓")}</h2>
    <p class="pl-lead">${plT("Now the grammar: up to {0} short answers to type or build. Endings and word order count; a missing accent or umlaut doesn't.", PL.G_MAX)}</p>
    <button class="g-big-btn" id="pl-go" onclick="_pl.told=true;plSave();plNext()">${plT("Continue ▶")}</button></div>`, { bar: 0.5 });
}
function plUndoHtml() { return _pl.prev ? `<button class="tc-link pl-undo" onclick="plUndoLast()">↶ ${plT("Previous question")}</button>` : ""; }
function plWordRender() {
  const p = _pl, q = p.cur, n = p.T.w.length;
  plScreen(`<div class="g-question pl-q"><div class="g-q-label">${plT("What does it mean?")}</div><div class="g-q-word target">${colorArticleHtml(gameForm(q.w))}</div></div>
    ${mcOptionsHtml(q.opts.map(o => ({ text: o.t })))}
    <div class="pl-acts"><button class="dontknow-btn p-wide" id="pl-dk" onclick="plWordAnswer(-1)">${plT("I don't know")}</button>${plUndoHtml()}</div>`,
    { bar: 0.5 * n / (n + 6) });
  document.querySelectorAll("#pl-host .g-opt").forEach(b => { b.onclick = () => plWordAnswer(+b.dataset.i); });
}
function plWordAnswer(i) {
  const p = _pl, q = p && p.cur;
  if (!q || q.kind !== "w" || q.done) return;
  q.done = true;
  if (typeof haptic === "function") haptic("select");
  const b = document.querySelector(`#pl-host .g-opt[data-i="${i}"]`); if (b) b.classList.add("pl-picked");
  p.T.w.push({ g: q.g, d: q.d, i: q.i, r: i < 0 ? -1 : q.opts[i].ok ? 1 : 0, ...(i >= 0 && !q.opts[i].ok ? { a: q.opts[i].t } : {}) });
  p.prev = q;
  plSave();
  setTimeout(() => { if (_pl === p) plNext(); }, 180);
}
function plGramRender() {
  const p = _pl, n = p.T.g.length, c = p.cur;
  plScreen("", { bar: 0.5 + 0.5 * n / (n + 8) });
  cxRun(document.getElementById("pl-host"), [{ ...c.e, place: true }], { mode: "menu", kind: "placement", title: plT("Grammar"),
    foot: `<button class="dontknow-btn" id="pl-dk" type="button" onclick="plGramAnswer(-1,'')">${plT("I don't know")}</button>${plUndoHtml()}`,
    quiet: (ok, given) => plGramAnswer(ok ? 1 : 0, given) });
}
function plGramAnswer(r, given) {
  const p = _pl, c = p && p.cur;
  if (!c || c.kind !== "g" || c.done) return;
  c.done = true;
  if (typeof haptic === "function") haptic("select");
  p.T.g.push({ s: c.s, q: c.e.set + "#" + c.e.i, r, ...(r === 0 && given ? { a: String(given).slice(0, 120) } : {}) });
  p.prev = c;
  plSave();
  setTimeout(() => { if (_pl === p) plNext(); }, 120);
}
// The last answer taken back: the same question again.
function plUndoLast() {
  const p = _pl, q = p && p.prev;
  if (!q) return;
  cxClose();
  (q.kind === "w" ? p.T.w : p.T.g).pop();
  p.prev = null; p.cur = { ...q, done: false };
  plSave();
  if (q.kind === "w") plWordRender(); else plGramRender();
}
// (1–4: the answers of a word question)
document.addEventListener("keydown", e => {
  if (!_pl || !_pl.cur || _pl.cur.kind !== "w" || !document.querySelector("#pl-host .g-options") || document.querySelector("body > .modal-overlay")) return;
  const k = +e.key;
  if (k >= 1 && k <= _pl.cur.opts.length) { e.preventDefault(); plWordAnswer(k - 1); }
});

// ── THE RESULT ────────────────────────────────
function plPlaceName(at) {
  const G = vocabGroups(), g = Math.min(G.length, Math.floor(at + 1e-6)), f = at - g, lv = x => ["A1", "A2", "B1"][x] || G[x].name;
  if (g >= G.length) return plT("You know the words up to {0}", lv(G.length - 1));
  if (f < 0.1) return g ? plT("You start at {0}", lv(g)) : plT("You start at the beginning");
  return plT(f < 0.4 ? "You start a quarter into {0}" : f < 0.65 ? "You start half-way through {0}" : "You start three quarters into {0}", lv(g));
}
function plShowResult() {
  const p = _pl;
  p.cur = null;
  const R = plResult(p.T, p.earlier), full = plResult(p.T, false), G = vocabGroups(), empty = plEmpty(full);
  p.R = R;
  const live = placeData() && S.placement.n > (S.placement.un || 0);
  const studied = live || Object.values(S.words).some(ws => ws && ws.st && !ws.pc && !ws.pl) || (S.course && Object.values(S.course.sec || {}).some(x => x && x.st > 0 && !x.pl));
  const nw = R.decks.reduce((n, id) => n + getDeck(id).words.filter((_, i) => { const ws = S.words[id + "_" + i]; return !ws || !ws.st || ws.pc; }).length, 0);
  // (what a learner with progress has done already stays as it is: not part of the news)
  const had = s => s.unit ? s.sheets.every(id => vxSheetPassed(id) && S.verb.sh[id] !== 1) : (x => !!x && !x.pl && (x.st > 0 || x.to !== undefined))(cxSecState(s.sec));
  const known = R.skills.filter(s => s.st === "known" && !had(s)), unsure = R.skills.filter(s => s.st === "unsure" && !had(s)), next = R.skills.find(s => s.st !== "known" && !had(s));
  const past = studied && !nw && !known.length && !unsure.length;
  const secOf = s => { const x = cxSection(s.sec); return s.unit && VX_UNIT[s.unit] ? VX_UNIT[s.unit].name : x.title; };
  const bar = (v, cls) => `<span class="pl-lv-bar ${cls}"><i style="width:${Math.round(v * 100)}%"></i></span>`;
  const table = `<div class="pl-levels">${G.map((g, i) => { const L = R.skills.filter(s => s.lv === i), k = L.filter(s => s.st === "known").length;
    return `<div class="pl-lv"><b>${["A1", "A2", "B1"][i] || escapeHtml(g.name)}</b>
      <span class="pl-lv-r"><small>${plT("Words")}</small>${bar(R.pos[i], "w")}<small>${Math.round(R.pos[i] * 100)}%</small></span>
      <span class="pl-lv-r"><small>${plT("Grammar")}</small>${bar(L.length ? k / L.length : 0, "g")}<small>${k}/${L.length}</small></span></div>`; }).join("")}</div>`;
  const facts = [];
  if (nw) facts.push(["🌱", plT("<b>{0} words</b> are taken as known. Each is still asked once, about {1} a day. The ones you miss are taught like new words.", nw.toLocaleString(), placePerDay(nw))]);
  if (R.ask.length) facts.push(["❓", plT("New words are asked first: the ones you know are skipped, so you never sit through them.")]);
  if (known.length) facts.push(["✅", plT("<b>{0} grammar topics</b> are done. Their rules come back for review over the next weeks.", known.length)]);
  if (unsure.length && !cxSimple()) facts.push(["📝", plT("<b>{0} topics</b> I couldn't tell start with a short test: pass it and you skip the lesson.", unsure.filter(s => !s.unit).length || unsure.length)]);
  if (next) facts.push(["📖", plT("Your first lesson: <b>{0}</b>", escapeHtml(secOf(next)))]);
  const missW = p.T.w.filter(a => a.r !== 1), missG = p.T.g.filter(a => a.r !== 1);
  const you = a => a.a ? `<small class="pl-you">${plT("You answered: {0}", escapeHtml(a.a))}</small>` : "";
  const misses = missW.length + missG.length ? `<details class="p-more pl-miss"><summary>${plT("What you missed ({0})", missW.length + missG.length)}</summary>
      ${missW.map(a => { const w = pathWord(a.d, a.i); return `<div class="pl-m"><b>${colorArticleHtml(gameForm(w))}</b> = ${escapeHtml(gamePrompt(w))}${you(a)}</div>`; }).join("")}
      ${missG.map(a => { const [sid, i] = a.q.split("#"), set = cxSet(sid), it = set && set.items[+i]; return it ? `<div class="pl-m"><span class="pl-mq">${cxQHtml(it)}</span><b>${escapeHtml(it.a[0])}</b>${you(a)}</div>` : ""; }).join("")}</details>` : "";
  const zero = studied ? plT("Change nothing") : plT("Start from zero");
  plScreen(past ? `<div class="pl-intro pl-result"><h2>${plT("You're already past this here")}</h2>
      <p class="pl-lead">${plT("The test found nothing to skip that you haven't studied already. Everything stays as it is.")}</p>
      <button class="g-big-btn" id="pl-ok" onclick="plAccept(false)">${plT("Continue ▶")}</button>${misses}</div>`
    : empty ? `<div class="pl-intro pl-result"><h2>${plT("You start at the beginning")}</h2>
      <p class="pl-lead">${plT("Most of this is still new to you, so the first lessons are the right place. If a lesson turns out to be easy, its short test lets you skip it.")}</p>
      <button class="g-big-btn" id="pl-ok" onclick="plAccept(false)">${plT("Start ▶")}</button>${misses}</div>`
    : `<div class="pl-intro pl-result"><h2>${plPlaceName(R.at)}</h2>${table}
      <ul class="pl-points">${facts.map(f => `<li><span>${f[0]}</span><span>${f[1]}</span></li>`).join("")}</ul>
      <button class="g-big-btn" id="pl-ok" onclick="plAccept(true)">${plT("Start here ▶")}</button>
      <button class="g-sec-btn" id="pl-early" onclick="_pl.earlier=!_pl.earlier;plShowResult()">${p.earlier ? plT("Back to the test's result") : plT("Start a bit earlier")}</button>
      <button class="g-sec-btn" id="pl-zero" onclick="plAccept(false)">${zero}</button>
      <div class="pl-under">${plT("You can take it back for {0} days in Settings.", PL.UNDO_DAYS)}</div>${misses}</div>`, { back: "plPause()", backTxt: "← " + plT("Later") });
  if (typeof logEvent === "function") logEvent("placement_result", { at: R.at, w: p.T.w.length, g: p.T.g.length, known: known.length, unsure: unsure.length, early: !!p.earlier });
}
function plAccept(yes) {
  const p = _pl;
  if (!p || !p.R) return;
  if (yes) placeApply(p.R); else { S.path.welcomed = true; saveState(); }
  plClearDraft();
  plLeave();
  if (yes) showCelebrateToast("🎯", plPlaceName(p.R.at), plT("Tap Start for your first session"));
}

// ── A NEW WORD, ASKED FIRST ───────────────────
// (mode-path.js renderPathLearn: a level known in part — placeAsks)
function renderPathAsk(it) {
  const w = it.w, say = speakOn();
  document.getElementById("p-card").innerHTML = `<div class="p-kicker">❓ ${plT("New word. Do you know it already?")}</div>
    <div class="word-display p-word">${grandmaOn() ? `<div class="g-q-label">${gmAskLabel(w)}</div>` : ""}<div class="english-word">${escapeHtml(w.en)}</div><div class="word-hint">${grandmaOn() ? gmHintHtml(w) : askHintHtml(w)}</div></div><div id="p-hint"></div>`;
  if (say) {
    pathShowTyped(false);
    pathSetActions(`<button class="g-sec-btn" id="pl-ask-no" onclick="pathAskNo()">${plT("No, show me")}</button><button class="g-big-btn p-main" id="pl-ask-yes" onclick="pathAskSaid()">${plT("I know it")}</button>`);
    return;
  }
  pathShowTyped(true, grandmaOn() ? "type it here…" : "type the answer…", true);
  pathSetActions(`<button class="dontknow-btn" id="pl-ask-no" onclick="pathAskNo()">${plT("No, show me")}</button><button class="g-big-btn p-main" id="p-check" onclick="pathCheckTyped()">${plT("Check")}</button>`);
  pathPreventBlur();
}
// Said, not typed: see it, then say honestly whether that was it.
function pathAskSaid() {
  const s = pathSession, it = s && s.cur; if (!it || !it.asking) return;
  document.getElementById("p-hint").innerHTML = `<div class="p-ok">${colorArticleHtml(it.w[WORD_KEY])}</div>`;
  speak(it.w[WORD_KEY]);
  pathSetActions(`<button class="g-sec-btn" id="pl-ask-no" onclick="pathAskNo()">${plT("That wasn't it")}</button><button class="g-big-btn p-main" onclick="pathAskKnown()">${plT("I had it ✓")}</button>`);
}
function pathAskNo() { const s = pathSession, it = s && s.cur; if (!it || !it.asking) return; it.asking = false; it.asked = true; placeAsked(false); renderPathLearn(it); }
// Typed: right or a slip of the pen — known. Anything else: its card.
function pathAskTyped(val) {
  const w = pathSession.cur.w;
  if (!String(val || "").trim()) { shakeEl(document.getElementById("p-input")); return; }
  if (pathTypedOk(val, w) || isNearMiss(val, [w[WORD_KEY], gameForm(w)])) pathAskKnown(); else pathAskNo();
}
// Known: it's skipped, and the next new word takes its place in this session.
function pathAskKnown() {
  const s = pathSession, it = s.cur, w = it.w;
  it.asking = false;
  placeAsked(true); placeKnows(w);
  addExp(5); sessionCorrect++; s.stats.answered++; s.stats.correct++; s.knew = (s.knew || 0) + 1;
  questEvent("answer", { mode: "path", ok: true, typed: !speakOn(), st: 0, w, it: "typed", ms: Date.now() - s.shownAt });
  playSuccess(); haptic("select");
  const have = new Set(s.items.filter(x => x.w && !x.w.vx).map(x => wordKey(x.w)));
  const next = placeNextNew(w, have);
  if (next) { s.items.forEach((x, i) => { if (i >= s.i && x.w && !x.w.vx && sameWord(x.w, w)) x.w = next; }); }
  else {
    const n = s.items.filter((x, i) => i > s.i && x.w && !x.w.vx && sameWord(x.w, w) && !x.warm).length;
    s.items = s.items.filter((x, i) => i <= s.i || !(x.w && !x.w.vx && sameWord(x.w, w)));
    pathTopUp({ qn: n }, 0);
  }
  saveState();
  pathSetActions("");
  const fb = document.getElementById("p-fb");
  if (fb) fb.innerHTML = `<div class="p-ok">✓ ${colorArticleHtml(w[WORD_KEY])}</div>`;
  setTimeout(() => { if (pathSession !== s || s.cur !== it) return; if (fb) fb.innerHTML = ""; if (next) { s.shownAt = Date.now(); renderPathLearn(it); } else pathNext(); }, 650);
}
// The next new word: of the same topic, else of any other this level still has.
function placeNextNew(w, have) {
  const from = id => { const d = getDeck(id), i = d ? unmetIndices(d, 999).find(k => !have.has(id + "_" + k)) : undefined; return i === undefined ? null : pathWord(id, i); };
  const own = from(w.deckId);
  if (own) return own;
  const f = pathFrontier(pathScan(true));
  for (const d of f ? f.decks : []) { const x = d.id !== w.deckId && from(d.id); if (x) return x; }
  return null;
}
