// ─────────────────────────────────────────────
//  📖 READ AND LISTEN · 👂 SIMILAR SOUNDS (both apps)
//  Optional practice beside the lessons, in 🧩 Practise:
//    · short texts to read, and recordings to listen to, each with its
//      questions (as the fide / DELF ask them);
//    · word pairs that sound alike: one is said, which was it?
//  Today gives two a week (one to read, one to listen to), between the days
//  I write (course-de.js cxBigDue). A mock exam (🎓) ends with one or two
//  recordings of its own (course-mock.js); in French one to read may follow.
//
//  It never touches the lessons, the reviews, the word queue or the pace:
//  everything it keeps is in one place of its own, S.course.rd —
//    rd[text id] = { n: times done, b: best score, t: its questions, d: "2026-12-24" }
//    rd[pair id] = the same, for a sound pair (out of the round's length)
//    rd["m:<mock>:read"] = { r, t }, the text that came after a mock, with its own score
//  — and the days a text was the day's big exercise, in S.course.td:
//    td["2027-01-05"] = "rd.flat" · "ls.market|2,4|3" (questions 2 and 4 missed, heard 3 times)
//
//  Data (js/course/reading.js, listening.js, soundpairs.js · js/course/fr/…):
//    cxTexts([{ id, k: "read" | "listen", lv, sec, mock, kind, title, lines, q, gloss }])
//      sec: the lesson that must be done first · mock: kept for the mocks
//      voice: "m" — a man says it all · voices: { Beat: "m" } — the men among the speakers
//      (the others: the app's usual voice, a woman's)
//      lines: ["…"] or [["Anna", "…"]] — a paragraph or a turn each
//      q: [{ q, o: [right first], why }] — shown in another order
//      gloss: [["Wort", "word"]] — left out once I've learnt its card (cxrGlossLeft). A word
//      that means something else here than on its card: "(here) …" / "aquí: …", or a third
//      "other" (["der Pass", "mountain pass", "other"]) — it always shows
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
// A line as it's said: a man's carries the mark of his voice (audio.js AUDIO_MAN).
function cxrSay(t, [who, x]) { return ((who ? (t.voices || {})[who] : t.voice) === "m" ? AUDIO_MAN : "") + gsSayText(x); }
// Is every line of it recorded? (No voice pack on this device: nothing to compare. A man's
// line recorded so far in the usual voice only is recorded: audioFind plays that.)
function cxrRecorded(t) {
  if (typeof audioReady !== "function" || !audioReady()) return true;
  return cxrLines(t).every(l => { const say = cxrSay(t, l), idx = AUDIO.manifest.idx; return !!(idx[audioKey(say)] || idx[audioKey(audioBare(say))]); });
}
// Where its lesson stands in the course: the later, the harder.
function cxrAt(t) { return CX.sections.findIndex(s => s.id === t.sec); }
// A text opens once its lesson is done.
function cxrOpen(t) { return !t.sec || cxSecDone(t.sec); }
const CXR_LV = { A1: 0, A2: 1, B1: 2 };
// The ones shown in Practise: the mocks' own once a mock has asked them.
function cxrShown(k) { return CXR.texts.filter(t => t.k === k && (!t.mock || cxrGet(t.id))).sort((a, b) => CXR_LV[a.lv] - CXR_LV[b.lv]); }

// Everything this says aloud, for the recorded voice (tools/audio/runtime.mjs).
function cxrSayAll() {
  return [...CXR.texts.flatMap(t => cxrLines(t).map(l => [cxrSay(t, l), "s"])), ...CXR.sounds.flatMap(s => s.pairs.flat().map(w => [w, "w"]))];
}

// ── THE MOCK'S RECORDINGS ─────────────────────
// What a mock ends with (course-de.js cxMockListenRows): one recording at A1/A2, two at
// B1 — at my level (else the nearest below), never done before, recorded in the natural
// voice, the mocks' own first, the latest lesson's first. All done: the ones done longest ago.
function cxrMockListen() {
  const lv = cxLevel(), n = lv === "B1" ? 2 : 1, my = CXR_LV[lv], today = studyToday();
  // (five questions each: the older ones with fewer are for practice — in the very first
  // German lessons there is none yet, and the mock is its 20 questions)
  const open = CXR.texts.filter(t => t.k === "listen" && t.q.length === 5 && cxrOpen(t) && CXR_LV[t.lv] <= my);
  const rank = t => { const e = cxrGet(t.id); return [e ? 1 : 0, e ? -daysBetween(String(e.d || today), today) : 0, my - CXR_LV[t.lv], cxrRecorded(t) ? 0 : 1, t.mock ? 0 : 1, -cxrAt(t)]; };
  return open.map(t => ({ t, r: rank(t) })).sort((a, b) => { for (let i = 0; i < a.r.length; i++) if (a.r[i] !== b.r[i]) return a.r[i] - b.r[i]; return 0; }).slice(0, n).map(x => x.t);
}

// ── TODAY'S TEXT ──────────────────────────────
// The days a text was the day's big exercise ("2027-01-05" → its id).
function cxrDays() { const T = S.course && S.course.td; return T && typeof T === "object" && !Array.isArray(T) ? T : {}; }
function cxrKindOf(id) { return String(id || "").startsWith("ls.") ? "listen" : "read"; }
function cxrKeepDay(id, missed = [], heard = 0, day = studyToday()) {
  if (!S.course || typeof S.course !== "object") return;
  const T = { ...cxrDays() };
  if (!T[day]) T[day] = id + (missed.length || heard ? `|${missed.join(",")}` : "") + (heard ? `|${heard}` : "");
  S.course.td = Object.fromEntries(Object.entries(T).sort((a, b) => a[0] < b[0] ? -1 : 1).slice(-200));
  saveState();
}
// Reading and listening take turns: the other kind than the last one's (reading first) —
// with the voice off, reading.
function cxrNextKind(last) {
  if (typeof audioOk === "function" && !audioOk()) return "read";
  if (last === undefined) { const D = Object.keys(cxrDays()).sort(); last = D.length ? cxrKindOf(cxrDays()[D[D.length - 1]]) : ""; }
  return last === "read" ? "listen" : "read";
}
// The text Today gives: never done, open to me, at my level — in the order of the course,
// so they grow with it —, then what's left below it. None of that kind left: the other
// one; everything done: one done a month ago or more, the oldest first. Never a mock's.
function cxrTodayPick(kind = cxrNextKind()) {
  const my = CXR_LV[cxLevel()], deaf = typeof audioOk === "function" && !audioOk(), today = studyToday();
  const all = CXR.texts.filter(t => !t.mock && cxrOpen(t) && CXR_LV[t.lv] <= my && !(deaf && t.k === "listen"));
  const by = (a, b) => (CXR_LV[b.lv] - CXR_LV[a.lv]) || (cxrAt(a) - cxrAt(b));
  const fresh = all.filter(t => !cxrGet(t.id)).sort(by);
  // (one the natural voice hasn't recorded yet waits while there is another)
  const of = l => l.find(cxrRecorded) || l[0];
  return of(fresh.filter(t => t.k === kind)) || of(fresh)
    || all.filter(t => { const e = cxrGet(t.id); return e && daysBetween(String(e.d || today), today) >= 30; }).sort((a, b) => (cxrGet(a.id).d < cxrGet(b.id).d ? -1 : 1))[0] || null;
}

// ── THE TEXT AFTER A MOCK (French: the DELF's reading; and mocks of before 2027) ──
// Which kinds come after a mock, with a score of their own. Since its listening counts in
// the mark (rec.ls), only the DELF's reading does; a mock of before: as it was then.
function cxrMockKinds(res) { return res && res.ls ? (CX_FR ? ["read"] : []) : CX_FR ? ["listen", "read"] : ["read"]; }
function cxrMockKey(m, k) { return `m:${m}:${k}`; }
function cxrMockGot(m, k) { return cxrGet(cxrMockKey(m, k)); }
// The text a mock gives: at my level (else the nearest below), never done — the ones
// kept for the mocks first, the latest lesson's first; all done, the one done longest ago.
function cxrMockPick(k) {
  const my = CXR_LV[cxLevel()], open = CXR.texts.filter(t => t.k === k && cxrOpen(t) && CXR_LV[t.lv] <= my);
  const fresh = open.filter(t => !cxrGet(t.id));
  const by = (a, b) => (CXR_LV[b.lv] - CXR_LV[a.lv]) || ((b.mock ? 1 : 0) - (a.mock ? 1 : 0)) || (cxrAt(b) - cxrAt(a));
  if (fresh.length) return fresh.slice().sort(by)[0];
  return open.slice().sort((a, b) => (cxrGet(a.id).d < cxrGet(b.id).d ? -1 : 1))[0] || null;
}
// Is a text still to do for the mock done? { m, k, t } — until the next mock opens.
function cxrMockDue(today = studyToday()) {
  if (!CXR.texts.length) return null;
  const s = cxMockState(today);
  if (s.st !== "done" || !s.res || !s.res.t) return null;
  // (the voice off, or muted for today: what can be read comes first, the recording waits)
  const mute = typeof audioOk === "function" && !audioOk(), kinds = cxrMockKinds(s.res);
  const k = (mute ? kinds.slice().reverse() : kinds).find(k => !cxrMockGot(s.m, k) && cxrMockPick(k));
  return k ? { m: s.m, k, t: cxrMockPick(k) } : null;
}

// ── SCREENS ───────────────────────────────────
// One text under way: { t, sel: [option index…], ord: [[…]…], done, m, plays, seen }
let _cxr = null;
// ── MY NOTES ──────────────────────────────────
// A big box above the questions of a recording, in sight all the way down: for me only,
// never graded. ⤢ makes it bigger. (Text to type stays at 16 px: a phone would zoom in.)
function cxrNotesHtml(val, oninput) {
  return `<div class="cxr-notes" id="cxr-notes"><div class="cxr-notes-h"><label for="cxr-nt">📝 ${cxT("My notes")}</label><small>${cxT("just for you, never graded")}</small><button type="button" class="tc-link" onclick="cxrNotesBig(this)" aria-expanded="false">⤢ ${cxT("Bigger")}</button></div>
    <textarea id="cxr-nt" maxlength="${CX_MOCK.notes}" placeholder="${cxT("Names, times, numbers, key words…")}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" oninput="${oninput}" onblur="${oninput}">${escapeHtml(val || "")}</textarea></div>`;
}
function cxrNotesBig(b) {
  const box = document.getElementById("cxr-notes"), big = box && box.classList.toggle("big");
  if (!box) return;
  b.textContent = big ? "⤡ " + cxT("Smaller") : "⤢ " + cxT("Bigger");
  b.setAttribute("aria-expanded", big ? "true" : "false");
}
function cxrNote() { const ta = document.getElementById("cxr-nt"); if (_cxr && ta) _cxr.nt = ta.value; }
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
  _cxr = cxrNew(t, { m });
  cxrDraw();
  scrollPageTop();
  if (typeof logScreen === "function") logScreen(m ? "mockread" : "text");
}
function cxrNew(t, o) { return { t, m: null, host: null, onDone: null, ...o, sel: t.q.map(() => null), ord: t.q.map(q => cxrOrder(q.o)), done: false, plays: 0, seen: false, nt: "" }; }
// In a Today session (course-ui.js renderPathCx): the same text, inside its card.
function cxrCard(host, id, onDone) {
  const t = CXR.byId[id];
  if (!host || !t) { onDone(); return; }
  cxClose(); cxrStop();
  _cxr = cxrNew(t, { host, onDone });
  cxrDraw();
  if (typeof logEvent === "function") logEvent("cx_open", { id: t.id, where: "path" });
}
function cxrCardDone() { const r = _cxr; cxrStop(); _cxr = null; if (r && r.onDone) r.onDone(); }
// True or false keep their order; the rest are mixed.
function cxrOrder(o) {
  const ix = o.map((_, i) => i);
  return o.length === 2 ? ix.sort((a, b) => /^(richtig|vrai)$/i.test(o[a]) ? -1 : /^(richtig|vrai)$/i.test(o[b]) ? 1 : 0) : shuffle(ix);
}
function cxrBack() { return _cxr && _cxr.m ? "cxrLeave(renderExam)" : "cxrLeave(renderReading)"; }
function cxrTextHtml(t, tap) {
  const L = cxrLines(t);
  return `<div class="cxr-text">${L.map(([who, x]) => `<p ${tap ? sayTapAttrs(cxrSay(t, [who, x])) : ""}>${who ? `<b>${escapeHtml(who)}</b> ` : ""}${gsMd(x)}</p>`).join("")}</div>`;
}
// The player (course-play.js), or why there is none.
function cxrPlayHtml(r) {
  if (!(typeof audioOk === "function" && audioOk())) return `<div class="gr-unote">🔇 ${cxT("The voice is off: turn it on in ⚙️ Settings to listen.")}</div>`;
  const box = () => document.getElementById("cxr-box");
  return rpHtml("text", r.t, r.done || r.seen ? "free" : "work", "cxr-play", {
    left: () => RP_BACKS - (r.backs || 0), back: () => { r.backs = (r.backs || 0) + 1; },
    alive: () => _cxr === r && !!document.getElementById("cxr-play"),
    onStart: () => { r.backs = 0; if (!r.done) r.plays++; else if (typeof logEvent === "function") logEvent("cx_listen", { a: "again", id: r.t.id, m: r.m || "" }); },
    onLine: i => cxrMark(box(), i), onEnd: () => cxrMark(box(), -1),
    say: () => ({ sub: r.done ? cxT("Tap a line to hear it alone.") : cxrPlaysText(r) + (r.backs ? " · " + cxT("−5 s: {0} left", RP_BACKS - r.backs) : "") }) });
}
function cxrPlaysText(r) { return r.plays ? cxT(r.plays === 1 ? "Played once" : "Played {0} times", r.plays) : cxT("Read the questions first, then listen: twice, as in an exam."); }
// The questions, a b c. pick: the function a tap calls.
function cxrQsHtml(t, ord, sel, done, pick) {
  return t.q.map((q, i) => `<div class="cxr-q"><div class="cxr-qt">${i + 1}. ${escapeHtml(q.q)}</div><div class="gs-opts">${ord[i].map((oi, j) => {
    const cls = done ? (oi === 0 ? "right" : sel[i] === oi ? "wrong" : "dim") : sel[i] === oi ? "picked" : "";
    return `<button type="button" class="g-opt gs-opt ${cls}" ${done ? "disabled" : ""} aria-pressed="${sel[i] === oi}" onclick="${pick}(${i}, ${oi})"><span class="g-key">${"abc"[j]}</span><span class="g-opt-text">${escapeHtml(q.o[oi])}</span></button>`;
  }).join("")}</div>${done ? `<div class="cxr-why ${sel[i] === 0 ? "ok" : "bad"}">${sel[i] === 0 ? "✓" : "✗"} ${gsMd(q.why)}</div>` : ""}</div>`).join("");
}
// ── 💡 WORDS OF THE TEXT ──────────────────────
// Only the ones I haven't learnt: a word whose card is past its first day (stage 2 on,
// as the verb track counts a word met; an Anki card out of its learning steps) is no
// longer new. One without a card, not met yet, met today or missed back to the start: shown.
function cxrWordLearnt(w) {
  const ws = S.words[w.deckId + "_" + w.idx];
  return !!ws && (isAnkiDeck(w.deckId) ? !!ws.anki && /^(review|relearning)$/.test(ws.anki.phase) : stageOf(ws) >= 2);
}
// The cards, by how they're written — accents count (le mur, mûr) — and by the bare word.
let _cxrCards = null;
const cxrWordKey = s => normalizeChars(String(s).toLowerCase().replace(/[!?.…]+(?=\s|$)/g, ""));
const cxrBareKey = s => cxrWordKey(s).replace(/^(der|die|das|ein|eine|etwas|sich|le|la|les|l|un|une|se|s) (?=\S)/, "");
function cxrCards() {
  if (_cxrCards) return _cxrCards;
  const by = new Map(), bare = new Map(), put = (m, k, c) => { if (!k) return; const l = m.get(k); if (!l) m.set(k, [c]); else if (!l.includes(c)) l.push(c); };
  ALL_GROUPS.forEach(g => g.decks.forEach(d => d.words.forEach((w, idx) => {
    const f = gameForm(w), c = { deckId: d.id, idx };
    put(by, cxrWordKey(f), c); put(bare, cxrBareKey(f), c);
  })));
  return _cxrCards = { by, bare };
}
// Is it learnt? Written just the same, any card of it counts, whatever its English says (die
// Pflicht: "the duty" in one deck, "obligation" in another — learnt in either). A card of the
// verb's forms (compris, of comprendre) not where the word has its own (compris: included).
// Written otherwise (sich leisten, leisten): only a card with this meaning.
const cxrFormCard = id => [typeof VX_RETIRE_DECKS !== "undefined" && VX_RETIRE_DECKS, typeof VX_CONJ_DECKS !== "undefined" && VX_CONJ_DECKS].some(x => x && x.has(id));
function cxrGlossLearnt([a, b, other]) {
  if (other || /^\(?(here|aquí)[):]/i.test(b)) return false;
  const { by, bare } = cxrCards(), f = formOf(a), same = by.get(cxrWordKey(f)) || [];
  const means = c => { const w = getDeck(c.deckId).words[c.idx]; return b.split(/[,;]/).some(x => reverseOk(x, w)); };
  const own = same.filter(c => !cxrFormCard(c.deckId) || means(c));
  return (own.length ? own : same.length ? same : (bare.get(cxrBareKey(f)) || []).filter(means)).some(cxrWordLearnt);
}
function cxrGlossLeft(t) { return (t.gloss || []).filter(g => !cxrGlossLearnt(g)); }
function cxrGlossHtml(t) { const left = cxrGlossLeft(t); return left.length ? `<details class="gr-how cxr-gloss"><summary>💡 ${cxT("Words of the text")}</summary><p>${left.map(([a, b]) => `<b>${escapeHtml(a)}</b> ${escapeHtml(b)}`).join(" · ")}</p></details>` : ""; }
function cxrLeftText(left) { return cxT(left === 1 ? "1 question left" : "{0} questions left", left); }
// A question answered: its buttons only — the page stays where it is.
function cxrPicked(ord, i, oi) {
  const box = document.querySelectorAll(".cxr-q")[i];
  if (box) box.querySelectorAll(".gs-opt").forEach((b, j) => { const on = ord[i][j] === oi; b.classList.toggle("picked", on); b.setAttribute("aria-pressed", on); });
}
// Can't listen now: the text to read instead (then the score isn't kept).
function cxrShow() { if (_cxr && !_cxr.m) { _cxr.seen = true; cxrStop(); cxrDraw(); } }

function cxrDraw() {
  const r = _cxr, t = r.t, ear = t.k === "listen", right = r.sel.filter(x => x === 0).length, left = r.sel.filter(x => x === null).length;
  const title = r.m ? cxT(ear ? "The mock's listening" : "The mock's reading") : cxT(ear ? "Listen" : "Read");
  const qs = cxrQsHtml(t, r.ord, r.sel, r.done, "cxrPick");
  const gloss = (r.done || !r.m) && (!ear || r.done || r.seen) ? cxrGlossHtml(t) : "";
  const pct = right / t.q.length;
  const res = r.done ? `<div class="gs-result ${pct >= 0.8 ? "ok" : pct >= 0.6 ? "mid" : "bad"}" id="cxr-res"><div class="gs-result-title">${cxT("{0} of {1} right", right, t.q.length)}</div><div class="gs-result-note">${ear && !r.seen ? cxT("The text is above now: tap a line to hear it again.") : ear ? cxT("You read it instead of listening, so this score isn't kept.") : cxT(right === t.q.length ? "You found every answer in the text." : "Look for the line in the text that gives each answer.")}</div></div>` : "";
  const nextK = r.done && r.m ? cxrMockDue() : null;
  const act = !r.done ? `<button class="g-big-btn cxr-go" id="cxr-check" ${left ? "disabled" : ""} onclick="cxrCheck()">${left ? cxrLeftText(left) : cxT("Check")}</button>`
    : r.host ? `<button class="g-big-btn cxr-go" id="cxr-done" onclick="cxrCardDone()">${cxT("Continue ▶")}</button>`
    : r.m ? `<button class="g-big-btn cxr-go" id="cxr-done" onclick="${nextK ? `renderText('${nextK.t.id}', '${nextK.m}')` : cxrBack()}">${nextK ? cxT(nextK.k === "listen" ? "Now the listening 🎧" : "Now the reading text 📖") : cxT("Done ✓")}</button>`
      : `<button class="g-big-btn cxr-go" id="cxr-done" onclick="${cxrBack()}">${cxT("Done ✓")}</button><button class="g-sec-btn cxr-again" onclick="renderText('${t.id}')">🔁 ${cxT("Once more")}</button>`;
  // (in Today: the card's own head, what it is and where the week stands)
  const top = r.host ? `<div class="gs-head"><span class="gs-unit"><span class="gs-sign">${ear ? "🎧" : "📖"}</span>${title} · ${r.done ? cxT("done for today") : cxT("text {0} of {1} this week", Math.min(CX_TEXT_WEEK, cxTextWeek() + 1), CX_TEXT_WEEK)}</span></div>`
    : `<div class="screen-top"><div class="screen-label">${r.m ? "🎓" : ear ? "🎧" : "📖"} ${title}</div>${cxBackHtml(cxrBack(), cxT(r.m ? "Exam" : "Read and listen"))}</div>`;
  const note = ear && !r.seen && !(r.done && !r.nt) ? cxrNotesHtml(r.nt, "cxrNote()") : "";
  (r.host || document.getElementById("main-screen")).innerHTML = `<div class="${r.host ? "gs-viewer cx-run" : "screen grammar gs-screen"} cxr ${r.m ? "ex-run" : ""}" id="cxr-box" style="${r.m ? CX_EXAM_STYLE : r.host ? cxStyle(0) : ""}">
    ${top}
    <div class="cxr-h"><b>${escapeHtml(ear && !r.done && !r.seen ? t.kind : t.title)}</b><span>${t.lv}${ear && !r.done && !r.seen ? "" : " · " + escapeHtml(t.kind)}</span></div>
    ${ear ? cxrPlayHtml(r) + (note ? `<div class="cxr-stick">${note}${rpMiniHtml("text")}</div>` : rpMiniHtml("text", true)) : ""}${!ear || r.done || r.seen ? cxrTextHtml(t, r.done) : ""}
    ${ear && !r.done && !r.seen && !r.m ? `<button type="button" class="tc-link cxr-cant" onclick="cxrShow()">${cxT("Can't listen now? Read it instead")}</button>` : ""}
    ${gloss}${qs}${res}<div class="cxr-act">${act}</div></div>`;
  if (ear) rpMount();
}
function cxrPick(i, oi) {
  const r = _cxr;
  if (!r || r.done) return;
  r.sel[i] = oi;
  cxrPicked(r.ord, i, oi);
  const left = r.sel.filter(x => x === null).length, b = document.getElementById("cxr-check");
  if (b) { b.disabled = !!left; b.textContent = left ? cxrLeftText(left) : cxT("Check"); }
}
function cxrCheck() {
  const r = _cxr;
  if (!r || r.done || r.sel.includes(null)) return;
  cxrStop();
  cxrNote();
  r.done = true;
  const pl = _rp.get("text") || {};
  const right = r.sel.filter(x => x === 0).length, fresh = !cxrGet(r.t.id);
  // (one line of the day's plan: Today's card, or the same thing done from Practise)
  const big = !r.m && cxrIsDays(r, fresh), missed = r.sel.map((x, i) => x === 0 ? 0 : i + 1).filter(Boolean);
  if (!(r.t.k === "listen" && r.seen)) cxrKeep(r.t.id, right, r.t.q.length);
  // (the mock's: the first try is the one kept)
  if (r.m && !cxrMockGot(r.m, r.t.k)) { S.course.rd[cxrMockKey(r.m, r.t.k)] = { r: right, t: r.t.q.length }; saveState(); }
  if (typeof logEvent === "function") logEvent("cx_text", { id: r.t.id, right, n: r.t.q.length, m: r.m || "", where: r.host ? "path" : "menu", day: big, h: r.plays, seen: r.seen, hold: pl.holds || 0, back: pl.back || 0, slow: !!pl.slow, notes: r.nt.length, miss: missed.join(",") });
  if (big) {
    cxrKeepDay(r.t.id, missed, r.plays);
    // It counts one right answer of the day, whatever the score — like a text written
    // (its card counts 1 in Today's plan): the point is to have done it.
    if (typeof questEvent === "function" && cxPlanTake("text:", 1, true)) questEvent("answer", { mode: r.host ? "path" : "grammar", ok: true, typed: false });
    if (r.host && typeof pathSession !== "undefined" && pathSession) { pathSession.stats.answered++; pathSession.stats.correct++; }
    S.course.dd.text = 1;
    saveState();
  }
  if (right / r.t.q.length >= 0.6) { if (typeof playSuccess === "function") playSuccess(); } else if (typeof playFailure === "function") playFailure();
  cxrDraw();
  const el = document.getElementById("cxr-res");
  if (el) try { el.scrollIntoView({ block: "center" }); } catch (e) {}
}

// Is this text the day's big exercise? Today's card, always; in Practise a new one of
// mine (not a mock's), while the day still has none — written or not — and the week a place.
function cxrIsDays(r, fresh) {
  if (cxSimple() || cxrDays()[studyToday()]) return false;
  return !!r.host || (fresh && !r.t.mock && !cxWriteDays().includes(studyToday()) && cxTextWeek() < CX_TEXT_WEEK);
}

// ── THE MOCK ON THE EXAM PAGE ─────────────────
function renderMockRead() { const d = cxrMockDue(); if (d) renderText(d.t.id, d.m); else renderExam(); }
function cxrMockHtml(m) {
  const s = cxMockState();
  if (!s.res || !s.res.t || s.m !== m) return "";
  const due = cxrMockDue();
  const got = cxrMockKinds(s.res).map(k => [k, cxrMockGot(m, k)]).filter(x => x[1]).map(([k, e]) => `<div class="ex-res-line">${k === "listen" ? "🎧 " + cxT("Listening:") : "📖 " + cxT("Reading:")} <b>${e.r}/${e.t}</b></div>`).join("");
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
  const days = Object.entries(cxrDays()).sort((a, b) => a[0] < b[0] ? -1 : 1).slice(-10).map(([d, v]) => { const x = cxrDayOf(v); return `${d} ${x.id}${x.miss.length ? ` (missed Q${x.miss.join(", Q")})` : ""}${x.h ? ` heard ×${x.h}` : ""}`; });
  return T.length || P.length || M.length ? `Read and listen (best): ${T.join(", ") || "no text yet"}${P.length ? ` · sounds: ${P.join(", ")}` : ""}${M.length ? ` · mocks' texts: ${M.join(", ")}` : ""}`
    + ` · the day's big exercise: ${cxTextWeek()}/${CX_TEXT_WEEK} texts and ${cxWriteWeek()}/${CX_WRITE_WEEK} writings this week${days.length ? ` (last texts: ${days.join(" · ")})` : ""}` : "";
}
function cxrDayOf(v) { const [id, m, h] = String(v || "").split("|"); return { id, miss: m ? m.split(",").map(Number).filter(Boolean) : [], h: +h || 0 }; }
// What I didn't understand, for a tutor: the questions missed in the last texts of the day.
function cxrMissLine() {
  const rows = Object.entries(cxrDays()).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 12).map(([d, v]) => {
    const x = cxrDayOf(v), t = CXR.byId[x.id], q = t ? x.miss.map(i => t.q[i - 1]).filter(Boolean) : [];
    return q.length ? `${d} "${t.title}" (${t.k === "listen" ? "heard" : "read"}): ${q.map(y => `${y.q} → ${y.o[0]}`).join(" | ")}` : "";
  }).filter(Boolean);
  return rows.length ? `Comprehension questions I missed (question → right answer): ${rows.join(" · ")}` : "";
}
// The learning log's line, for a tutor: by name, best score each.
function cxrLearnLine() {
  const D = cxrData(), of = (list, name) => list.filter(x => cxrGet(x.id)).map(x => `${name(x)} ${D[x.id].b}/${D[x.id].t}`).join(", ");
  const by = k => of(CXR.texts.filter(t => t.k === k), t => `"${t.title}" (${t.lv})`);
  const parts = [["read", by("read")], ["listened to", by("listen")], ["similar sounds", of(CXR.sounds, s => s.title)]].filter(x => x[1]).map(x => `${x[0]}: ${x[1]}`);
  return parts.length ? `Texts with questions, best score — ${parts.join(" · ")}` : "";
}
