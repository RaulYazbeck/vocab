// ─────────────────────────────────────────────
//  📖 READ AND LISTEN · 👂 SIMILAR SOUNDS (both apps)
//  Optional practice beside the lessons, in 🧩 Practise:
//    · short texts to read, and recordings to listen to, each with its
//      questions (as the fide / DELF ask them);
//    · word pairs that sound alike: one is said, which was it?
//  And the text of a mock exam (🎓): one to read after its 20 questions —
//  in French, one to listen to first.
//
//  It never touches the lessons, the reviews, the word queue or the pace:
//  everything it keeps is in one place of its own, S.course.rd —
//    rd[text id] = { n: times done, b: best score, t: its questions, d: "2026-12-24" }
//    rd[pair id] = the same, for a sound pair (out of the round's length)
//    rd["m:<mock>:read"] = { r, t }, the text of a mock already done
//  A mock done before this existed has no mark (rec.t) and never asks one.
//
//  Data (js/course/reading.js, listening.js, soundpairs.js · js/course/fr/…):
//    cxTexts([{ id, k: "read" | "listen", lv, sec, mock, kind, title, lines, q, gloss }])
//      sec: the lesson that must be done first · mock: kept for the mocks
//      lines: ["…"] or [["Anna", "…"]] — a paragraph or a turn each
//      q: [{ q, o: [right first], why }] — shown in another order
//      gloss: [["Wort", "word"]]
//    cxSoundPairs([{ id, title, how, pairs: [["Wien", "Wein"]] }])
// ─────────────────────────────────────────────
const CXR = { texts: [], byId: {}, sounds: [], sndId: {}, dups: [] };
const CXR_ROUND = 10; // sound pairs: words a round

function cxTexts(list) {
  list.forEach(t => { if (CXR.byId[t.id] || CXR.sndId[t.id]) CXR.dups.push(t.id); CXR.byId[t.id] = t; CXR.texts.push(t); });
}
function cxSoundPairs(list) {
  list.forEach(s => { if (CXR.byId[s.id] || CXR.sndId[s.id]) CXR.dups.push(s.id); CXR.sndId[s.id] = s; CXR.sounds.push(s); });
}

// ── STATE ─────────────────────────────────────
function cxrData() { const C = S.course; return C && C.rd && typeof C.rd === "object" && !Array.isArray(C.rd) ? C.rd : {}; }
function cxrGet(id) { const e = cxrData()[id]; return e && typeof e === "object" ? e : null; }
// Written only when something is finished: a learner who never opens this has no S.course.rd.
function cxrKeep(id, right, of) {
  if (!S.course || typeof S.course !== "object") return null;
  if (S.course.rd !== cxrData()) S.course.rd = {};
  const e = cxrGet(id) || { n: 0, b: 0 };
  S.course.rd[id] = { n: (+e.n || 0) + 1, b: Math.max(+e.b || 0, right), t: of, d: studyToday() };
  saveState();
  return S.course.rd[id];
}
function cxrLines(t) { return (t.lines || []).map(l => Array.isArray(l) ? l : ["", l]); }
// A text opens once its lesson is done.
function cxrOpen(t) { return !t.sec || cxSecDone(t.sec); }
const CXR_LV = { A1: 0, A2: 1, B1: 2 };
// The ones shown in Practise: the mocks' own once a mock has asked them.
function cxrShown(k) { return CXR.texts.filter(t => t.k === k && (!t.mock || cxrGet(t.id))).sort((a, b) => CXR_LV[a.lv] - CXR_LV[b.lv]); }

// Everything this says aloud, for the recorded voice (tools/audio/runtime.mjs).
function cxrSayAll() {
  return [...CXR.texts.flatMap(t => cxrLines(t).map(l => [gsSayText(l[1]), "s"])), ...CXR.sounds.flatMap(s => s.pairs.flat().map(w => [w, "w"]))];
}

// ── THE MOCK'S TEXT ───────────────────────────
// Which kinds a mock asks, in order. German: the fide's reading; its listening is
// part of the talk. French: the DELF has a listening and a reading paper.
function cxrMockKinds() { return CX_FR ? ["listen", "read"] : ["read"]; }
function cxrMockKey(m, k) { return `m:${m}:${k}`; }
function cxrMockGot(m, k) { return cxrGet(cxrMockKey(m, k)); }
// The text a mock gives: at my level (else the nearest below), never done — the ones
// kept for the mocks first; all done, the one done longest ago.
function cxrMockPick(k) {
  const my = CXR_LV[cxLevel()], open = CXR.texts.filter(t => t.k === k && cxrOpen(t) && CXR_LV[t.lv] <= my);
  const fresh = open.filter(t => !cxrGet(t.id));
  const by = (a, b) => (CXR_LV[b.lv] - CXR_LV[a.lv]) || ((b.mock ? 1 : 0) - (a.mock ? 1 : 0));
  if (fresh.length) return fresh.slice().sort(by)[0];
  return open.slice().sort((a, b) => (cxrGet(a.id).d < cxrGet(b.id).d ? -1 : 1))[0] || null;
}
// Is a text still to do for the mock done? { m, k, t } — until the next mock opens.
function cxrMockDue(today = studyToday()) {
  if (!CXR.texts.length) return null;
  const s = cxMockState(today);
  if (s.st !== "done" || !s.res || !s.res.t) return null;
  // (the voice off, or muted for today: what can be read comes first, the recording waits)
  const mute = typeof audioOk === "function" && !audioOk(), kinds = cxrMockKinds();
  const k = (mute ? kinds.slice().reverse() : kinds).find(k => !cxrMockGot(s.m, k) && cxrMockPick(k));
  return k ? { m: s.m, k, t: cxrMockPick(k) } : null;
}

// ── SCREENS ───────────────────────────────────
// One text under way: { t, sel: [option index…], ord: [[…]…], done, m, plays, seen }
let _cxr = null;
function cxrStop() { if (_cxr) _cxr.at = -1; if (typeof speakStop === "function") speakStop(); }
function cxrLeave(go) { cxrStop(); _cxr = null; go(); }

function cxrRow(ico, title, sub, go, done, off) {
  return `<button class="gr-sheet cx-prow ${done ? "done" : ""} ${off ? "off" : ""}" ${off ? "disabled" : `onclick="${go}"`}><span class="gr-sn">${done ? "✓" : ico}</span><span class="gr-stt">${title}<small>${sub}</small></span>${off ? "" : `<span class="set-chev">›</span>`}</button>`;
}
function cxrBest(e) { return e ? ` · ${cxT("best {0}/{1}", e.b, e.t)}` : ""; }
function cxrListHtml(k) {
  const all = cxrShown(k), open = all.filter(cxrOpen), next = all.find(t => !cxrOpen(t));
  const rows = open.map(t => cxrRow(k === "listen" ? "🎧" : "📖", escapeHtml(t.title), `${t.lv} · ${escapeHtml(t.kind)}${cxrBest(cxrGet(t.id))}`, `renderText('${t.id}')`, !!cxrGet(t.id)));
  if (next) rows.push(cxrRow("🔒", cxT("{0} more to come", all.length - open.length), cxT("the next one opens after the lesson “{0}”", escapeHtml(cxSection(next.sec).title)), "", false, true));
  return rows.join("");
}
function renderReading() {
  if (typeof cxOn !== "function" || !cxOn()) return;
  cxrStop(); _cxr = null;
  showGameScreen();
  cxClose();
  migrateCourse();
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar course" data-nav="course">
    <div class="screen-top"><div class="screen-label">📖 ${cxT("Read and listen")}</div>${cxBackHtml("renderDrills()", cxT("Practise"))}</div>
    <div class="gr-unote">${cxT("Extra practice, whenever you like: it changes nothing in your lessons or reviews.")}</div>
    <div class="gr-h">🎧 ${cxT("Listen")}</div><div class="gr-sheets">${cxrListHtml("listen")}</div>
    <div class="gr-h">📖 ${cxT("Read")}</div><div class="gr-sheets">${cxrListHtml("read")}</div>
    <div class="gr-h">👂 ${cxT("Similar sounds")}</div><div class="gr-sheets">${CXR.sounds.map(s => cxrRow("👂", escapeHtml(s.title), `${s.pairs.slice(0, 2).map(p => escapeHtml(p.join(" / "))).join(" · ")}${cxrBest(cxrGet(s.id))}`, `renderSounds('${s.id}')`, !!cxrGet(s.id))).join("")}</div>
  </div>`;
  scrollPageTop();
  if (typeof logScreen === "function") logScreen("reading");
}

// A text and its questions. m: the mock it belongs to.
function renderText(id, m = null) {
  const t = CXR.byId[id];
  if (!t || typeof cxOn !== "function" || !cxOn()) return;
  showGameScreen();
  cxClose(); cxrStop();
  _cxr = { t, m, sel: t.q.map(() => null), ord: t.q.map(q => cxrOrder(q.o)), done: false, plays: 0, seen: false };
  cxrDraw();
  scrollPageTop();
  if (typeof logScreen === "function") logScreen(m ? "mockread" : "text");
}
// True or false keep their order; the rest are mixed.
function cxrOrder(o) {
  const ix = o.map((_, i) => i);
  return o.length === 2 ? ix.sort((a, b) => /^(richtig|vrai)$/i.test(o[a]) ? -1 : /^(richtig|vrai)$/i.test(o[b]) ? 1 : 0) : shuffle(ix);
}
function cxrBack() { return _cxr && _cxr.m ? "cxrLeave(renderExam)" : "cxrLeave(renderReading)"; }
function cxrTextHtml(t, tap) {
  const L = cxrLines(t);
  return `<div class="cxr-text">${L.map(([who, x]) => `<p ${tap ? sayTapAttrs(gsSayText(x)) : ""}>${who ? `<b>${escapeHtml(who)}</b> ` : ""}${gsMd(x)}</p>`).join("")}</div>`;
}
function cxrPlayHtml(r) {
  if (!(typeof audioOk === "function" && audioOk())) return `<div class="gr-unote">🔇 ${cxT("The voice is off: turn it on in ⚙️ Settings to listen.")}</div>`;
  return `<div class="cxr-play"><button type="button" class="g-big-btn" id="cxr-play" onclick="cxrPlay()">▶ ${cxT(r.plays ? "Listen again" : "Listen")}</button>
    <button type="button" class="g-sec-btn" onclick="cxrPlay(0.6)">🐢 ${cxT("Slower")}</button><button type="button" class="g-sec-btn" onclick="cxrStop()" aria-label="${cxT("Stop")}">⏹</button></div>
    <div class="cxr-plays" id="cxr-plays">${cxrPlaysText(r)}</div>`;
}
function cxrPlaysText(r) { return r.plays ? cxT(r.plays === 1 ? "Played once" : "Played {0} times", r.plays) : cxT("Read the questions first, then listen: twice, as in an exam."); }
function cxrPlay(rate = 0.85) {
  const r = _cxr;
  if (!r) return;
  if (!r.done) r.plays++;
  const p = document.getElementById("cxr-plays"), b = document.getElementById("cxr-play");
  if (p) p.textContent = cxrPlaysText(r);
  if (b) b.textContent = "▶ " + cxT("Listen again");
  // (line by line, as speakLines does — and no further once the page is left)
  const L = cxrLines(r.t).map(l => gsSayText(l[1]));
  const step = i => { if (i < L.length && _cxr === r && document.getElementById("cxr-play")) speak(L[i], rate, { then: () => setTimeout(() => { if (r.at === i) step(r.at = i + 1); }, 450) }); };
  step(r.at = 0);
}
// Can't listen now: the text to read instead (then the score isn't kept).
function cxrShow() { if (_cxr && !_cxr.m) { _cxr.seen = true; cxrStop(); cxrDraw(); } }

function cxrDraw() {
  const r = _cxr, t = r.t, ear = t.k === "listen", right = r.sel.filter(x => x === 0).length, left = r.sel.filter(x => x === null).length;
  const title = r.m ? cxT(ear ? "The mock's listening" : "The mock's reading") : cxT(ear ? "Listen" : "Read");
  const qs = t.q.map((q, i) => `<div class="cxr-q"><div class="cxr-qt">${i + 1}. ${escapeHtml(q.q)}</div><div class="gs-opts">${r.ord[i].map((oi, j) => {
    const cls = r.done ? (oi === 0 ? "right" : r.sel[i] === oi ? "wrong" : "dim") : r.sel[i] === oi ? "picked" : "";
    return `<button type="button" class="g-opt gs-opt ${cls}" ${r.done ? "disabled" : ""} aria-pressed="${r.sel[i] === oi}" onclick="cxrPick(${i}, ${oi})"><span class="g-key">${"abc"[j]}</span><span class="g-opt-text">${escapeHtml(q.o[oi])}</span></button>`;
  }).join("")}</div>${r.done ? `<div class="cxr-why ${r.sel[i] === 0 ? "ok" : "bad"}">${r.sel[i] === 0 ? "✓" : "✗"} ${gsMd(q.why)}</div>` : ""}</div>`).join("");
  const gloss = (r.done || !r.m) && t.gloss && t.gloss.length && (!ear || r.done || r.seen) ? `<details class="gr-how cxr-gloss"><summary>💡 ${cxT("Words of the text")}</summary><p>${t.gloss.map(([a, b]) => `<b>${escapeHtml(a)}</b> ${escapeHtml(b)}`).join(" · ")}</p></details>` : "";
  const pct = right / t.q.length;
  const res = r.done ? `<div class="gs-result ${pct >= 0.8 ? "ok" : pct >= 0.6 ? "mid" : "bad"}" id="cxr-res"><div class="gs-result-title">${cxT("{0} of {1} right", right, t.q.length)}</div><div class="gs-result-note">${ear && !r.seen ? cxT("The text is above now: tap a line to hear it again.") : ear ? cxT("You read it instead of listening, so this score isn't kept.") : cxT(right === t.q.length ? "You found every answer in the text." : "Look for the line in the text that gives each answer.")}</div></div>` : "";
  const nextK = r.done && r.m ? cxrMockDue() : null;
  const act = !r.done ? `<button class="g-big-btn cxr-go" id="cxr-check" ${left ? "disabled" : ""} onclick="cxrCheck()">${left ? cxT(left === 1 ? "1 question left" : "{0} questions left", left) : cxT("Check")}</button>`
    : r.m ? `<button class="g-big-btn cxr-go" id="cxr-done" onclick="${nextK ? `renderText('${nextK.t.id}', '${nextK.m}')` : cxrBack()}">${nextK ? cxT(nextK.k === "listen" ? "Now the listening 🎧" : "Now the reading text 📖") : cxT("Done ✓")}</button>`
      : `<button class="g-big-btn cxr-go" id="cxr-done" onclick="${cxrBack()}">${cxT("Done ✓")}</button><button class="g-sec-btn cxr-again" onclick="renderText('${t.id}')">🔁 ${cxT("Once more")}</button>`;
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar gs-screen cxr ${r.m ? "ex-run" : ""}" ${r.m ? `style="${CX_EXAM_STYLE}"` : ""}>
    <div class="screen-top"><div class="screen-label">${r.m ? "🎓" : ear ? "🎧" : "📖"} ${title}</div>${cxBackHtml(cxrBack(), cxT(r.m ? "Exam" : "Read and listen"))}</div>
    <div class="cxr-h"><b>${escapeHtml(ear && !r.done && !r.seen ? t.kind : t.title)}</b><span>${t.lv}${ear && !r.done && !r.seen ? "" : " · " + escapeHtml(t.kind)}</span></div>
    ${ear ? cxrPlayHtml(r) : ""}${!ear || r.done || r.seen ? cxrTextHtml(t, r.done) : ""}
    ${ear && !r.done && !r.seen && !r.m ? `<button type="button" class="tc-link cxr-cant" onclick="cxrShow()">${cxT("Can't listen now? Read it instead")}</button>` : ""}
    ${gloss}${qs}${res}<div class="cxr-act">${act}</div></div>`;
}
function cxrPick(i, oi) {
  const r = _cxr;
  if (!r || r.done) return;
  r.sel[i] = oi;
  // (only this question's buttons and the Check button change: the page stays where it is)
  const box = document.querySelectorAll(".cxr-q")[i];
  if (box) box.querySelectorAll(".gs-opt").forEach((b, j) => { const on = r.ord[i][j] === oi; b.classList.toggle("picked", on); b.setAttribute("aria-pressed", on); });
  const left = r.sel.filter(x => x === null).length, b = document.getElementById("cxr-check");
  if (b) { b.disabled = !!left; b.textContent = left ? cxT(left === 1 ? "1 question left" : "{0} questions left", left) : cxT("Check"); }
}
function cxrCheck() {
  const r = _cxr;
  if (!r || r.done || r.sel.includes(null)) return;
  cxrStop();
  r.done = true;
  const right = r.sel.filter(x => x === 0).length;
  if (!(r.t.k === "listen" && r.seen)) cxrKeep(r.t.id, right, r.t.q.length);
  // (the mock's: the first try is the one kept)
  if (r.m && !cxrMockGot(r.m, r.t.k)) { S.course.rd[cxrMockKey(r.m, r.t.k)] = { r: right, t: r.t.q.length }; saveState(); }
  if (typeof logEvent === "function") logEvent("cx_text", { id: r.t.id, right, n: r.t.q.length, m: r.m || "" });
  if (right / r.t.q.length >= 0.6) { if (typeof playSuccess === "function") playSuccess(); } else if (typeof playFailure === "function") playFailure();
  cxrDraw();
  const el = document.getElementById("cxr-res");
  if (el) try { el.scrollIntoView({ block: "center" }); } catch (e) {}
}

// ── THE MOCK ON THE EXAM PAGE ─────────────────
function renderMockRead() { const d = cxrMockDue(); if (d) renderText(d.t.id, d.m); else renderExam(); }
function cxrMockHtml(m) {
  const s = cxMockState();
  if (!s.res || !s.res.t || s.m !== m) return "";
  const due = cxrMockDue();
  const got = cxrMockKinds().map(k => [k, cxrMockGot(m, k)]).filter(x => x[1]).map(([k, e]) => `<div class="ex-res-line">${k === "listen" ? "🎧 " + cxT("Listening:") : "📖 " + cxT("Reading:")} <b>${e.r}/${e.t}</b></div>`).join("");
  const go = due ? `<div class="ex-text"><div class="ex-text-h">${due.k === "listen" ? "🎧 " + cxT("The mock's listening") : "📖 " + cxT("The mock's reading")} <span>${cxT("{0} questions", due.t.q.length)}</span></div><p class="ex-mock-txt">${cxT(due.k === "listen" ? "A short recording with questions, as in the exam. It has its own score: your mock's result stays as it is." : "A short text with questions, as in the exam. It has its own score: your mock's result stays as it is.")}</p><button class="g-big-btn" onclick="renderMockRead()">${cxT(due.k === "listen" ? "Listen 🎧" : "Read it 📖")}</button></div>` : "";
  return got + go;
}

// ── 👂 SIMILAR SOUNDS ─────────────────────────
// A round: ten words, one of a pair said each time; which was it?
let _cxs = null;
function renderSounds(id) {
  const s = CXR.sndId[id];
  if (!s || typeof cxOn !== "function" || !cxOn()) return;
  showGameScreen();
  cxClose(); cxrStop();
  let deck = [];
  while (deck.length < CXR_ROUND) deck = deck.concat(shuffle(s.pairs.slice()));
  _cxs = { s, i: 0, right: 0, ans: null, list: deck.slice(0, CXR_ROUND).map(p => ({ p, k: Math.random() < 0.5 ? 0 : 1 })), end: false };
  cxsDraw(true);
  scrollPageTop();
  if (typeof logScreen === "function") logScreen("sounds");
}
function cxsSay(w) { const r = _cxs; if (r && !r.end) speak(w || r.list[r.i].p[r.list[r.i].k]); }
function cxsDraw(play) {
  const r = _cxs, s = r.s, q = r.list[r.i], on = typeof audioOk === "function" && audioOk();
  let body;
  if (r.end) {
    const ok = r.right / r.list.length;
    body = `<div class="gs-result ${ok >= 0.8 ? "ok" : ok >= 0.6 ? "mid" : "bad"}"><div class="gs-result-icon">${ok >= 0.8 ? "👂" : "🔁"}</div><div class="gs-result-title">${cxT("{0} of {1} right", r.right, r.list.length)}</div><div class="gs-result-note">${gsMd(s.how)}</div>
      <div class="gs-result-act"><button class="g-big-btn" id="cxr-done" onclick="cxrLeave(renderReading)">${cxT("Done ✓")}</button><button class="g-sec-btn" onclick="renderSounds('${s.id}')">🔁 ${cxT("Once more")}</button></div></div>`;
  } else if (!on) body = `<div class="gr-unote">🔇 ${cxT("The voice is off: turn it on in ⚙️ Settings to listen.")}</div>`;
  else body = `<div class="cxr-plays">${r.i + 1}/${r.list.length}</div><div class="cxr-play one"><button type="button" class="g-big-btn" onclick="cxsSay()">🔊 ${cxT("Listen")}</button></div>
    <div class="cxr-qt">${cxT("Which word do you hear?")}</div>
    <div class="cxs-two">${q.p.map((w, j) => `<button type="button" class="g-opt gs-opt ${r.ans === null ? "" : j === q.k ? "right" : j === r.ans ? "wrong" : "dim"}" onclick="${r.ans === null ? `cxsPick(${j})` : `cxsSay(_cxs.s && _cxs.list[_cxs.i].p[${j}])`}"><span class="g-opt-text">${r.ans === null ? "" : "🔊 "}${escapeHtml(w)}</span></button>`).join("")}</div>
    ${r.ans === null ? `<div class="gr-unote">💡 ${gsMd(s.how)}</div>` : `<div class="cxr-why ${r.ans === q.k ? "ok" : "bad"}">${r.ans === q.k ? "✓" : "✗"} ${cxT("It was “{0}”. Tap each one to compare them.", escapeHtml(q.p[q.k]))}</div><div class="cxr-act"><button class="g-big-btn cxr-go" id="cxs-next" onclick="cxsNext()">${cxT("Next")}</button></div>`}`;
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar gs-screen cxr">
    <div class="screen-top"><div class="screen-label">👂 ${escapeHtml(s.title)}</div>${cxBackHtml("cxrLeave(renderReading)", cxT("Read and listen"))}</div>${body}</div>`;
  if (play && on && !r.end) setTimeout(() => { if (_cxs === r && r.ans === null && document.querySelector(".cxs-two")) cxsSay(); }, 250);
}
function cxsPick(j) {
  const r = _cxs;
  if (!r || r.end || r.ans !== null) return;
  r.ans = j;
  if (j === r.list[r.i].k) r.right++;
  if (j === r.list[r.i].k) { if (typeof playSuccess === "function") playSuccess(); } else if (typeof playFailure === "function") playFailure();
  cxsDraw();
}
function cxsNext() {
  const r = _cxs;
  if (!r || r.end || r.ans === null) return;
  r.ans = null; r.i++;
  if (r.i >= r.list.length) { r.end = true; cxrStop(); cxrKeep(r.s.id, r.right, r.list.length); }
  cxsDraw(true);
}

// ── LOGS ──────────────────────────────────────
function cxrReportLine() {
  const D = cxrData(), one = id => D[id] ? `${id} ${D[id].b}/${D[id].t}` : "";
  const T = CXR.texts.map(t => one(t.id)).filter(Boolean), P = CXR.sounds.map(s => one(s.id)).filter(Boolean), M = Object.keys(D).filter(k => k.startsWith("m:")).sort().map(k => `${k.slice(2)} ${D[k].r}/${D[k].t}`);
  return T.length || P.length || M.length ? `Read and listen (best): ${T.join(", ") || "no text yet"}${P.length ? ` · sounds: ${P.join(", ")}` : ""}${M.length ? ` · mocks' texts: ${M.join(", ")}` : ""}` : "";
}
// The learning log's line, for a tutor: by name, best score each.
function cxrLearnLine() {
  const D = cxrData(), of = (list, name) => list.filter(x => cxrGet(x.id)).map(x => `${name(x)} ${D[x.id].b}/${D[x.id].t}`).join(", ");
  const by = k => of(CXR.texts.filter(t => t.k === k), t => `"${t.title}" (${t.lv})`);
  const parts = [["read", by("read")], ["listened to", by("listen")], ["similar sounds", of(CXR.sounds, s => s.title)]].filter(x => x[1]).map(x => `${x[0]}: ${x[1]}`);
  return parts.length ? `Texts with questions, best score — ${parts.join(" · ")}` : "";
}
