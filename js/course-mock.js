// ═══════════════════════════════════════════════
//  🎓 THE MOCK'S LISTENING, ITS RESULT, ITS REVIEW
//
//  After its 20 questions (course-ui.js) a mock goes straight on to its
//  recording — one at A1/A2, two at B1, five questions each — and only then
//  has it a mark, out of 20 (course-de.js cxMockScore):
//    · two hearings each; I start every one myself, and one cut short (a
//      call, the screen off, leaving) goes on from the line it stopped at
//    · a big box for my notes, above the questions, never graded
//    · help that costs points, once each: a third hearing (one point), the
//      text to read (half of the recording's points) — the price is said first
//    · the text only once it's handed in — then the answers, why, and the
//      recording again, there for good on the 🎓 Exam page
//  Everything is saved as I go (S.course.mock.run): I can stop anywhere and
//  carry on later, here or on another device.
// ═══════════════════════════════════════════════
"use strict";

// A number of points as it's read: 18.4 (18,4 in the French app), 20.
function cxNum(x) { const s = String(Math.round((+x || 0) * 10) / 10); return CX_FR ? s.replace(".", ",") : s; }
// A mock's mark on screen: "18.4/20".
function cxMarkText(res) { const x = cxMockMark(res); return x === null ? "" : `${cxNum(x)}/${CX_MOCK.of}`; }
// Where a mock under way stands, in words: "question 12 of 20" · "the listening is still to do".
function cxMockStepText(s) {
  return !s ? "" : s.part === "q" ? cxT("question {0} of {1}", s.n + 1, s.of) : s.n ? cxT("recording {0} of {1}", s.n + 1, s.of) : cxT("the listening is still to do");
}

// ── THE PAGE ──────────────────────────────────
// _cxl: { m, id, k: which recording, of, t, wake }. The recording's own state is always read
// again from S (cxlRow): another device, or a sync, can have moved it.
let _cxl = null;
function cxlRow() {
  const run = _cxl && cxMockRun(_cxl.m), row = run && Array.isArray(run.ls) && run.ls.find(l => l.id === _cxl.id);
  return row && !row.done ? row : null;
}
// Saved: the time on this page (a pause of over five minutes isn't time spent), my notes.
function cxlSave() {
  const r = _cxl, row = cxlRow();
  if (!r || !row) return null;
  const now = Date.now(), ta = document.getElementById("cxl-page") && document.getElementById("cxr-nt");
  row.ms = (row.ms || 0) + Math.min(5 * 60000, Math.max(0, now - r.tick));
  r.tick = now;
  if (ta) row.nt = ta.value;
  cxMockRunPut(r.m, cxMockRun(r.m));
  return row;
}
let _cxlNoteT = 0;
function cxlNote() { clearTimeout(_cxlNoteT); _cxlNoteT = setTimeout(cxlSave, 600); }
function cxlLog(a, x = {}) { if (_cxl && typeof logEvent === "function") logEvent("cx_listen", { a, id: _cxl.id, m: _cxl.m, ...x }); }

function renderMockListen(m) {
  if (typeof cxOn !== "function" || !cxOn()) return;
  const rows = cxMockListenRows(m);
  if (!rows) return renderExam();
  const k = rows.findIndex(l => !l.done && CXR.byId[l.id]);
  // (all handed in — or nothing to listen to yet: the mark)
  if (k < 0) { cxMockFinish(m); return renderMockResult(m, true); }
  showGameScreen();
  cxClose(); cxrStop();
  const row = rows[k], t = CXR.byId[row.id];
  _cxl = { m, id: row.id, k, of: rows.length, t, tick: Date.now() };
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar gs-screen cxr ex-run cxl" id="cxl-page" style="${CX_EXAM_STYLE}">
    <div class="screen-top"><div class="screen-label">🎓 ${cxT("The mock's listening")}</div>${cxBackHtml("cxlLeave()", cxT("Exam"))}</div>
    <div class="cxr-h"><b>${escapeHtml(t.kind)}</b><span>${rows.length > 1 ? cxT("Recording {0} of {1}", k + 1, rows.length) + " · " : ""}${cxT("{0} questions", t.q.length)}</span></div>
    ${cxrWhoHtml(t)}<div class="cxl-play" id="cxl-play"></div>
    <div class="cxr-stick"><div class="cxl-prog" id="cxl-prog" hidden><span></span><i><b></b></i></div>${cxrNotesHtml(row.nt, "cxlNote()")}</div>
    <div id="cxl-text"></div>
    ${cxrQsHtml(t, row.ord, row.sel, false, "cxlPick")}
    <div id="cxl-help"></div>
    <div class="cxr-act" id="cxl-act"></div></div>`;
  cxlDraw();
  scrollPageTop();
  if (typeof logScreen === "function") logScreen("mocklisten");
}
// What changes as I go: the player, the help, the hand-in button — never the notes (I may be typing).
function cxlDraw() {
  const row = cxlRow(), t = _cxl && _cxl.t, on = !!cxrPlaying(), $ = id => document.getElementById(id);
  if (!row || !$("cxl-page")) return;
  const sound = typeof audioOk === "function" && audioOk(), h = row.h || 0, cut = row.cut >= 0 && h > 0, all = CX_MOCK.hear + (row.x3 ? 1 : 0), left = all - h;
  const btn = (txt, sub) => `<button type="button" class="g-big-btn cxl-go" id="cxl-go" onclick="cxlPlay()">${txt}</button>${sub ? `<div class="cxr-plays">${sub}</div>` : ""}`;
  $("cxl-play").innerHTML = on ? `<div class="cxl-on" role="status"><span class="cxl-wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span>${cxT("Hearing {0} of {1}", h, all)}</div>`
    : !sound ? `<div class="gr-unote cxl-off">🔇 ${cxT(typeof mutedToday === "function" && mutedToday() ? "The app is muted until tomorrow. Your place is kept: turn the sound on to listen." : "The sound is off. Your place is kept: turn it on to listen.")}</div><button type="button" class="g-big-btn" onclick="cxlSound()">🔊 ${cxT("Turn the sound on")}</button>`
    : cut ? btn(`▶ ${cxT("Go on listening")}`, cxT("Hearing {0} was cut short: it goes on from there, nothing is lost.", h))
    : !h ? btn(`▶ ${cxT("Start the recording")}`, cxT("Read the questions first. You can hear it twice; it starts when you press."))
    : left > 0 ? btn(`▶ ${cxT(row.x3 && h >= CX_MOCK.hear ? "Start your third hearing" : "Start your second hearing")}`, cxT(left === 1 ? "1 hearing left" : "{0} hearings left", left))
    : `<div class="cxr-plays cxl-none">${cxT(row.x3 ? "All three hearings used." : "Both hearings used.")}</div>`;
  const pr = $("cxl-prog");
  pr.hidden = !on;
  // the help: what each costs, before it's asked
  const p3 = cxlPrice("x3"), pt = cxlPrice("tx");
  $("cxl-help").innerHTML = `<div class="cxl-help"><div class="cxl-help-h">🆘 ${cxT("Stuck? Extra help costs points")}</div>
    <button type="button" class="cxl-hb ${row.x3 ? "used" : ""}" id="cxl-x3" ${row.x3 || on || h < CX_MOCK.hear || cut ? "disabled" : ""} onclick="cxlHelp('x3')"><span>🎧 ${cxT("A third hearing")}<small>${row.x3 ? cxT("used") : h < CX_MOCK.hear || cut ? cxT("after your two hearings") : cxT("once")}</small></span><b>−${cxNum(p3.cost)}</b></button>
    <button type="button" class="cxl-hb ${row.tx ? "used" : ""}" id="cxl-tx" ${row.tx || on ? "disabled" : ""} onclick="cxlHelp('tx')"><span>📖 ${cxT("Read the text")}<small>${row.tx ? cxT("used") : cxT("half of this recording's points")}</small></span><b>÷2</b></button></div>`;
  if (row.tx && !$("cxl-text").firstChild) $("cxl-text").innerHTML = cxrTextHtml(t, false);
  const n = row.sel.filter(x => x === null).length;
  $("cxl-act").innerHTML = `<button type="button" class="g-big-btn cxr-go" id="cxl-send" ${n ? "disabled" : ""} onclick="cxlSend()">${n ? cxrLeftText(n) : cxT("Hand in")}</button><div class="cxr-plays">${!n && !on && left > 0 && sound ? cxT(left === 1 ? "You still have a hearing." : "You still have {0} hearings.", left) + " " : ""}${cxT("Once handed in, your answers stay as they are.")}</div>`;
}
// What help costs here: { cost: what it takes at most, max: what this recording can still give after it, full }.
function cxlPrice(k) {
  const row = cxlRow() || {}, run = cxMockRun(_cxl.m), N = run.q.length + run.ls.reduce((a, l) => a + ((CXR.byId[l.id] || { q: [] }).q.length), 0);
  const full = _cxl.t.q.length * CX_MOCK.of / N, pts = (x3, tx) => Math.max(0, full * (tx ? CX_MOCK.text : 1) - (x3 ? CX_MOCK.x3 : 0));
  const now = pts(row.x3, row.tx), then = pts(row.x3 || k === "x3", row.tx || k === "tx");
  return { full, max: then, cost: k === "x3" ? CX_MOCK.x3 : now - then };
}
function cxlHelp(k) {
  const row = cxlRow();
  if (!row || row[k] || cxrPlaying()) return;
  const p = cxlPrice(k), both = row.x3 || row.tx, r = _cxl;
  const most = cxT("This recording can then give {0} points at most, instead of {1}. Your {2} questions keep all their points.", cxNum(p.max), cxNum(p.full), CX_MOCK.n);
  appConfirm({ title: cxT(k === "x3" ? "A third hearing?" : "Read the text?"),
    body: (k === "x3" ? cxT("It takes 1 point off your mark out of 20.") : cxT("It halves the points you get for this recording.")) + (both ? " " + cxT("You've already used the other help: both are counted.") : "") + " " + most,
    ok: cxT(k === "x3" ? "Yes, −1 point" : "Yes, half the points"), cancel: cxT("Keep trying"), focus: "cancel" }).then(yes => {
    const now = yes && _cxl === r && cxlRow();
    if (!now || now[k]) return;
    now[k] = 1;
    cxlSave();
    cxlLog("help", { k });
    cxlDraw();
    if (k === "tx") { const el = document.getElementById("cxl-text"); if (el) try { el.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {} }
  });
}
function cxlSound() { if (typeof mutedToday === "function" && mutedToday() && typeof toggleQuiet === "function") toggleQuiet(); setSoundPref("sound", true); cxlDraw(); }

// ── A HEARING ─────────────────────────────────
// Counted when it starts. Cut, it goes on from the line it stopped at (row.cut).
function cxlPlay() {
  const row = cxlRow(), r = _cxl;
  if (!row || cxrPlaying()) return;
  const again = row.cut >= 0 && row.h > 0, max = CX_MOCK.hear + (row.x3 ? 1 : 0);
  if (!again) { if ((row.h || 0) >= max) return; row.h = (row.h || 0) + 1; row.cut = 0; }
  const n = cxrLines(r.t).length, from = again ? row.cut : 0;
  cxlSave();
  cxlLog(again ? "go" : "start", { h: row.h, at: from });
  cxlWake(true);
  cxrRun(r.t, { from, alive: () => _cxl === r && !!document.getElementById("cxl-page"),
    onLine: i => {
      const w = cxlRow();
      if (!w) return;
      w.cut = i;
      cxlSave();
      const box = document.getElementById("cxl-prog");
      if (box) { box.hidden = false; box.querySelector("span").textContent = "🔊 " + cxT("Hearing {0} of {1}", w.h, max); box.querySelector("b").style.width = Math.round((i + 0.5) / n * 100) + "%"; }
    },
    onEnd: () => { const w = cxlRow(); if (w) delete w.cut; cxlSave(); cxlLog("end", { h: row.h }); cxlWake(false); cxlDraw(); },
    onCut: i => { cxlSave(); cxlLog("cut", { h: row.h, at: i }); cxlWake(false); cxlDraw(); } });
  cxlDraw();
}
// Cut by me (leaving) or by the phone (the app hidden): its place is already saved.
function cxlCut(why) {
  if (!_cxl || !cxrPlaying() || cxrPlaying().t !== _cxl.t || !document.getElementById("cxl-page")) return;
  const row = cxlRow();
  cxrStop(); cxlSave(); cxlWake(false);
  cxlLog("cut", { h: row ? row.h : 0, at: row ? row.cut : 0, why });
  cxlDraw();
}
// The screen stays on while it plays: a phone that locks would cut it.
async function cxlWake(on) {
  const r = _cxl;
  try {
    if (!on) { if (r && r.wake) { const w = r.wake; r.wake = null; await w.release(); } return; }
    if (r && navigator.wakeLock) { const w = await navigator.wakeLock.request("screen"); if (_cxl === r && cxrPlaying()) r.wake = w; else await w.release(); }
  } catch (e) {}
}
document.addEventListener("visibilitychange", () => { if (document.hidden && _cxl && document.getElementById("cxl-page")) { cxlCut("hidden"); cxlSave(); } });

// ── ANSWERS ───────────────────────────────────
function cxlPick(i, oi) {
  const row = cxlRow();
  if (!row) return cxlGone();
  row.sel[i] = oi;
  cxrPicked(row.ord, i, oi);
  cxlSave();
  // (the button's line only: the rest doesn't depend on it)
  cxlDraw();
}
// The recording was handed in on another device while this page was open.
function cxlGone() { cxrStop(); cxlWake(false); _cxl = null; renderExam(); }
function cxlLeave() {
  cxlCut("left"); cxlSave(); cxlWake(false); cxrStop();
  _cxl = null;
  cxlSaved();
  renderExam();
}
function cxlSaved() { if (typeof showCelebrateToast === "function") showCelebrateToast("🔖", cxT("Saved"), cxT("Carry on whenever you like")); }
function cxlSend() {
  const row = cxlRow(), r = _cxl;
  if (!row) return cxlGone();
  if (row.sel.includes(null)) return;
  const go = () => {
    const w = _cxl === r && cxlRow();
    if (!w) return;
    cxrStop(); cxlWake(false);
    cxlSave();
    if (typeof dayNoteStudy === "function") dayNoteStudy();
    w.done = 1;
    delete w.cut;
    cxMockRunPut(r.m, cxMockRun(r.m));
    cxlLog("in", { right: w.sel.filter(x => x === 0).length, n: w.sel.length, h: w.h || 0, x3: w.x3 || 0, tx: w.tx || 0, notes: (w.nt || "").length });
    _cxl = null;
    if (r.k + 1 < r.of && typeof showCelebrateToast === "function") showCelebrateToast("🎧", cxT("Handed in"), cxT("Now recording {0} of {1}", r.k + 2, r.of));
    renderMockListen(r.m);
  };
  // (nothing heard, or a hearing still running or left: asked once)
  if (!row.h) return appConfirm({ title: cxT("Hand in without listening?"), body: cxT("You haven't played the recording yet. Once handed in, your answers stay as they are."), ok: cxT("Hand in"), cancel: cxT("Listen first"), focus: "cancel" }).then(yes => { if (yes) go(); });
  go();
}

// ── THE RESULT ────────────────────────────────
// Of any mock done, today's or an old one: its mark and where it comes from, what I missed,
// and each recording with its text, my answers, why, my notes — to hear again.
let _cxlRes = null;
function renderMockResult(m, fresh = false) {
  if (typeof cxOn !== "function" || !cxOn()) return;
  const res = cxMockData().hist[m];
  if (!res) return renderExam();
  showGameScreen();
  cxClose(); cxrStop();
  _cxlRes = { m };
  const pct = cxMockPct(res) || 0, S1 = cxMockScore(res), L = res.ls || [], N = res.n + L.reduce((a, l) => a + l.t, 0), old = typeof res.s !== "number";
  const icon = pct >= 80 ? "🏅" : pct >= 60 ? "📈" : "📖";
  const word = cxT(pct >= 80 ? "Exam-ready on what you've learned" : pct >= 60 ? "Nearly there" : "Work to do — and now you know where");
  const weak = cxMockWeakest(res), ws = weak && cxStage(weak.stage);
  // where the points come from
  const line = (ico, name, r, t, pts, cls = "") => `<div class="ex-pt ${cls}"><span class="ex-pt-n">${ico} ${name}</span><span class="ex-pt-r">${r === null ? "" : `${r}/${t}`}</span><b>${pts}</b></div>`;
  const pts = old ? "" : `<div class="ex-pts">${line("📝", cxT("Questions"), res.r, res.n, cxNum(S1.q))}${L.map((l, i) => {
    const p = S1.parts[i], name = L.length > 1 ? cxT("Recording {0}", i + 1) : cxT("Listening");
    return line("🎧", name, l.r, l.t, l.sel.length ? cxNum(p.full) : `0 <small>${cxT("not done in time")}</small>`) + (l.tx ? line("", cxT("you read the text: half"), null, 0, "−" + cxNum(p.tx), "cost") : "") + (l.x3 ? line("", cxT("a third hearing"), null, 0, "−" + cxNum(p.x3), "cost") : "");
  }).join("")}<div class="ex-pt sum"><span class="ex-pt-n">${cxT("Your mark")}<small>${cxT("{0} questions, all worth the same", N)}</small></span><span class="ex-pt-r"></span><b>${cxNum(res.s)}<small>/${CX_MOCK.of}</small></b></div></div>`;
  const bar = L.length ? (() => { const r = L.reduce((a, l) => a + l.r, 0), t = L.reduce((a, l) => a + l.t, 0); return `<div class="ex-bar"><span class="ex-bar-k">🎧</span><span class="ex-bar-n">${cxT("Listening")}</span><span class="ex-bar-t"><i style="width:${Math.max(t ? Math.round(r / t * 100) : 0, 3)}%"></i></span><span class="ex-bar-v">${r}/${t}</span></div>`; })() : "";
  const small = [res.pr && res.pr[1] ? `✍️ ${cxT("Building and translating:")} <b>${res.pr[0]}/${res.pr[1]}</b>` : "", res.min ? `⏱ ${res.min} min${res.sit > 1 ? " · " + cxT("in {0} goes", res.sit) : ""}` : ""].filter(Boolean).join(" · ");
  // (the texts that came after it, each with its own score: the reading, and before 2027 the listening too)
  const own = ["listen", "read"].map(k => [k, cxrMockGot(m, k)]).filter(x => x[1]).map(([k, e]) => `<div class="ex-res-line">${k === "listen" ? "🎧 " + cxT("Listening:") : "📖 " + cxT("Reading:")} <b>${e.r}/${e.t}</b> · ${cxT("a score of its own")}</div>`).join("");
  const missed = (res.mq || []).map(([set, i, given]) => cxlMissHtml(set, i, given)).filter(Boolean).join("");
  const recs = L.map((l, i) => cxlRecHtml(l, i, L.length, fresh)).join("");
  // French: what's still to come after it (the DELF's reading, the text to write)
  const last = m === cxMockState().m, rd = last && cxrMockDue(), text = last && !rd && cxMockTextDue();
  const next = rd ? `<button class="g-big-btn" id="cx-mtext" onclick="cxlOut(renderMockRead)">${cxT(rd.k === "listen" ? "Now the listening 🎧" : "Now the reading text 📖")}</button>` : text ? `<button class="g-big-btn" id="cx-mtext" onclick="cxlOut(renderMockText)">${cxT("Now the text ✍️")}</button>` : "";
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar gs-screen ex-run cxr ex-review" id="cxl-res" style="${CX_EXAM_STYLE}">
    <div class="screen-top"><div class="screen-label">🎓 ${escapeHtml(cxT("{0} mock", cxMockName(m) || m))}</div>${cxBackHtml("cxlOut(renderExam)", cxT("Exam"))}</div>
    <div class="gs-result ex-result ${pct >= 80 ? "ok" : pct >= 60 ? "mid" : "bad"}"><div class="gs-result-icon">${icon}</div>
      <div class="ex-res-pct">${cxNum(cxMockMark(res))}<small>/${CX_MOCK.of}</small></div><div class="gs-result-title">${escapeHtml(word)}</div>
      <div class="ex-res-line">${pct}% · ${escapeHtml(cxDayName(res.d))}${res.late ? cxT(" · a few days late") : ""}</div></div>
    ${pts}
    <div class="ex-bars">${cxMockBarsHtml(res)}${bar}</div>
    ${small ? `<div class="ex-res-line">${small}</div>` : ""}
    ${own}<div class="gr-unote">${old ? cxT("This mock is from before the listening counted: its mark is the 20 questions alone.") + " " : ""}${weak && ws ? cxT("The weakest part: <b>{0}</b>.", `${escapeHtml(ws.sign)} · ${escapeHtml(ws.name)}`) + " " : ""}${cxT("The rules you missed come first in your reviews.")}</div>
    ${recs ? `<div class="gr-h">🎧 ${cxT("The listening, again")}</div>${recs}` : ""}
    ${missed ? `<div class="gr-h">📝 ${cxT("The questions to look at again")}</div><div class="ex-miss">${missed}</div>` : ""}
    <div class="cxr-act">${next}<button class="${next ? "g-sec-btn" : "g-big-btn"}" id="cx-done" onclick="cxlOut(renderExam)">${cxT(next ? "Later" : "Done ✓")}</button></div></div>`;
  scrollPageTop();
  if (fresh) { if (pct >= 60) { if (typeof playSuccess === "function") playSuccess(); } if (pct >= 80 && typeof rewardConfetti === "function") rewardConfetti(30); }
  if (typeof logScreen === "function") logScreen("mockresult");
}
function cxlOut(go) { cxrStop(); _cxlRes = null; go(); }
// A question missed: what it was, the right answer (a tap says it), what I had answered, its rule.
function cxlMissHtml(setId, i, given) {
  const set = cxSet(setId), item = set && (set.items || [])[i];
  if (!item) return "";
  const k = cxItemKind(set, item), opts = item.o || set.o || [];
  const right = k === "order" ? (item.a || []).join(" / ") : (item.a || [])[0] !== undefined ? item.a[0] : opts[0] || "", say = k === "order" ? "" : cxSayText(item, set);
  const q = item.q ? cxQHtml(item) : escapeHtml((item.w || []).join(" / ")), ru = cxRuleView((item.r || [])[0]);
  return `<div class="ex-miss-q"><div class="ex-miss-t">${q}</div><div class="ex-miss-a">✓ <b${say ? sayTapAttrs(say) : ""}>${escapeHtml(right)}</b></div>${given ? `<div class="ex-miss-g">✗ ${escapeHtml(given)}</div>` : ""}${ru ? `<button class="tc-link" onclick="gsPeek('${ru.sheet}')">📏 ${escapeHtml(ru.title)} ›</button>` : ""}</div>`;
}
// A recording handed in: closed but for the first one just after the mock.
function cxlRecHtml(l, i, n, fresh) {
  const t = CXR.byId[l.id];
  if (!l.sel.length || !t) return `<div class="gr-unote">${n > 1 ? cxT("Recording {0}", i + 1) + ": " : ""}${cxT("not done before the next mock opened, so it counts 0.")}</div>`;
  // (the options in a fixed order, not the right one first)
  const ord = t.q.map(q => q.o.length === 2 ? cxrOrder(q.o) : q.o.map((_, j) => j).sort((a, b) => q.o[a] < q.o[b] ? -1 : 1));
  const on = typeof audioOk === "function" && audioOk();
  return `<details class="ex-rec" id="ex-rec-${i}" ${fresh && i === 0 ? "open" : ""}><summary><span>${n > 1 ? `${i + 1}. ` : ""}${escapeHtml(t.title)}<small>${t.lv} · ${escapeHtml(t.kind)} · ${cxT(l.h === 1 ? "heard once" : "heard {0} times", l.h || 0)}</small></span><b>${l.r}/${l.t}</b></summary>
    ${on ? `<div class="cxr-play"><button type="button" class="g-big-btn" onclick="cxlAgain(${i})">▶ ${cxT("Listen again")}</button><button type="button" class="g-sec-btn" onclick="cxlAgain(${i}, 0.6)">🐢 ${cxT("Slower")}</button><button type="button" class="g-sec-btn" onclick="cxrStop();cxrMark(document.getElementById('ex-rec-${i}'), -1)" aria-label="${cxT("Stop")}">⏹</button></div><div class="cxr-plays">${cxT("Tap a line to hear it alone.")}</div>` : ""}
    ${cxrTextHtml(t, on)}${cxrGlossHtml(t)}
    ${cxrQsHtml(t, ord, l.sel, true, "")}
    ${l.nt ? `<div class="ex-nt"><b>📝 ${cxT("My notes")}</b><div>${escapeHtml(l.nt)}</div></div>` : ""}</details>`;
}
function cxlAgain(i, rate = 0.85) {
  const res = _cxlRes && cxMockData().hist[_cxlRes.m], l = res && (res.ls || [])[i], t = l && CXR.byId[l.id], r = _cxlRes;
  if (!t) return;
  const box = () => document.getElementById("ex-rec-" + i);
  if (typeof logEvent === "function") logEvent("cx_listen", { a: "again", id: l.id, m: r.m });
  cxrRun(t, { rate, alive: () => _cxlRes === r && !!document.getElementById("cxl-res"), onLine: j => cxrMark(box(), j), onEnd: () => cxrMark(box(), -1) });
}
