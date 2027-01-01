// ─────────────────────────────────────────────
//  ▶ THE PLAYER of the long recordings (both apps): the exercises to listen to
//  (course-read.js) and the mock's listening and its review (course-mock.js).
//
//  A recording is its lines, one clip each, said one after another. To the
//  learner it is one recording: one ▶/⏸, one track from 0:00 to its length,
//  a part of it per line, in the colour of who speaks.
//    · mode "work" (an exercise, its questions open): ▶ and ⏸, 🐢 slower, from the
//      start, and 5 seconds back RP_BACKS times a listening — no jump on the track:
//      to listen for the answers, not to hunt them line by line.
//    · mode "free" (handed in): everything — 5 seconds back or on, a tap anywhere on
//      the track — and the sentence being said, written under it.
//    · mode "exam" (a mock): ▶ and ⏸ only. A pause costs nothing and holds the exact
//      place; going back would be one more hearing (course-mock.js counts them).
//  ⚑ in every mode: the sentence that sounds wrong, not the whole text (while the text is
//  still hidden, by its time only).
//  Scrolled out of sight while it plays, a small one stays at the top.
// ─────────────────────────────────────────────

// ── THE SOUND ─────────────────────────────────
// One recording at a time, CXR_GAP ms between two lines: a little more than a full stop.
// o: from (the line to begin at), at (its second), rate, alive() (false: the page is gone),
// onLine(i), onEnd(), onCut(i) — no sound and no end for too long: where it stood.
// _cxp: { t, o, L (the lines as said), i, at, on (false: paused), gap (between two lines), rate }
const CXR_GAP = 1100;
let _cxp = null;
function cxrRun(t, o = {}) {
  cxrStop();
  const L = cxrLines(t).map(l => cxrSay(t, l)), p = _cxp = { t, o, L, i: 0, at: 0, on: true, gap: 0, rate: o.rate || 0.85, timer: 0, my: -1, tok: -1, t0: 0, tick: 0 };
  p.tick = setInterval(() => cxrTick(p), 200);
  cxrAwake(true);
  cxrLine(p, Math.max(0, Math.min(o.from || 0, L.length - 1)), o.at || 0);
  rpPaint();
}
// Playing (a pause isn't) · under way, paused or not
function cxrPlaying() { return _cxp && _cxp.on ? _cxp : null; }
function cxrUnder(t) { return _cxp && (!t || _cxp.t === t) ? _cxp : null; }
function cxrLive(p) { return _cxp === p && (!p.o.alive || p.o.alive()); }
function cxrDrop(p) { clearTimeout(p.timer); clearInterval(p.tick); if (_cxp === p) _cxp = null; cxrAwake(false); }
function cxrStop() {
  const p = _cxp;
  if (p) { rpKeep(p); cxrDrop(p); }
  if (typeof speakStop === "function") speakStop();
  if (p) rpPaint();
}
function cxrWatch(p, i) {
  clearTimeout(p.timer);
  // (a line never takes this long: no end heard means the sound was cut)
  p.timer = setTimeout(() => { if (cxrLive(p) && p.on && p.i === i && !p.gap) { cxrStop(); if (p.o.onCut) p.o.onCut(i); } }, 9000 + p.L[i].length * 140 / Math.min(1, p.rate / 0.85));
}
function cxrLine(p, i, at = 0) {
  if (!cxrLive(p)) return _cxp === p ? cxrDrop(p) : undefined;
  if (i >= p.L.length) { cxrDrop(p); rpDone(p); if (p.o.onEnd) p.o.onEnd(); rpPaint(); return; }
  p.i = i; p.at = at; p.gap = 0; p.moved = false; p.t0 = Date.now();
  const turn = p.turn = {};                                    // (this line, this time: an end heard late isn't another's)
  if (p.o.onLine) p.o.onLine(i);
  cxrWatch(p, i);
  speak(p.L[i], p.rate, { at,
    then: () => {
      if (p.turn !== turn || _cxp !== p || p.gap) return;
      if (i === p.L.length - 1) return cxrLine(p, i + 1);          // (its last word: that's the end)
      p.gap = Date.now();
      if (!p.on) return;
      clearTimeout(p.timer);
      p.timer = setTimeout(() => cxrLine(p, i + 1), CXR_GAP);
    },
    onPause: () => { if (p.turn === turn && _cxp === p && p.on && !p.gap) cxrPause(); } });      // (a call, the headphones out)
  p.my = typeof AUDIO !== "undefined" ? AUDIO.seq : -1;
  p.tok = _speakTok;
  rpPaint();
}
// Is its line recorded on this device (and not said by the phone's own voice)?
function cxrTaped(p) { return typeof audioReady === "function" && audioReady() && !!audioFind(p.L[p.i]); }
// The second of the line it stands at.
function cxrSpot(p) {
  if (!p.on || p.gap) return p.at;
  const a = typeof audioAt === "function" ? audioAt(p.my) : null;
  return a !== null ? Math.max(a, p.at) : cxrTaped(p) ? p.at : p.at + (Date.now() - p.t0) / 1000 * (p.rate / 0.85);
}
function cxrPause() {
  const p = _cxp;
  if (!p || !p.on) return;
  const a = typeof audioAt === "function" ? audioAt(p.my) : null;
  if (!p.gap) { if (a !== null) p.at = Math.max(a, p.at); else { if (!cxrTaped(p)) p.at = 0; p.moved = true; } }   // (the phone's own voice can't be held: the line again)
  p.on = false;
  clearTimeout(p.timer);
  cxrAwake(false);
  // (something else was said meanwhile: that one goes on)
  if (_speakTok === p.tok && !p.gap) { if (a !== null) audioHold(); else if (typeof speakStop === "function") speakStop(); }
  const u = rpOf(p);
  if (u) u.holds = (u.holds || 0) + 1;
  if (p.o.onHold) p.o.onHold(true);
  rpPaint();
}
function cxrResume() {
  const p = _cxp;
  if (!p || p.on) return;
  if (!cxrLive(p)) return cxrDrop(p);
  p.on = true;
  cxrAwake(true);
  if (p.gap) cxrLine(p, p.i + 1);
  else if (!p.moved && _speakTok === p.tok && typeof audioGoOn === "function" && audioGoOn(p.my, () => cxrLine(p, p.i, p.at))) cxrWatch(p, p.i);
  else cxrLine(p, p.i, p.at);
  if (p.o.onHold) p.o.onHold(false);
  rpPaint();
}
function cxrJump(i, at) {
  const p = _cxp;
  if (!p) return;
  if (p.on) return cxrLine(p, i, at);
  p.i = i; p.at = at; p.gap = 0; p.moved = true;
  if (p.o.onLine) p.o.onLine(i);
  rpPaint();
}
function cxrSpeed(rate) {
  const p = _cxp;
  if (!p) return;
  p.at = cxrSpot(p); p.t0 = Date.now(); p.rate = rate;
  if (typeof audioAt === "function" && audioAt(p.my) !== null) { audioRateNow(rate); if (p.on && !p.gap) cxrWatch(p, p.i); }
  else if (p.on && !p.gap) cxrLine(p, p.i, 0);
}
function cxrTick(p) {
  if (!cxrLive(p)) { if (_cxp === p) cxrDrop(p); return; }
  // another sound was asked for (a line tapped): this one waits where it was
  if (p.on && _speakTok !== p.tok) cxrPause(); else if (p.on) { rpKeep(p); rpPaint(); }
}
// The screen stays on while it plays: a phone that locks would cut it.
let _cxrLock = null, _cxrWant = false;
async function cxrAwake(on) {
  _cxrWant = on;
  try {
    if (!on) { if (_cxrLock) { const w = _cxrLock; _cxrLock = null; await w.release(); } return; }
    if (_cxrLock || !navigator.wakeLock) return;
    const w = await navigator.wakeLock.request("screen");
    if (_cxrWant && !_cxrLock) _cxrLock = w; else await w.release();
  } catch (e) {}
}
// The line being said, marked in the text (once the text is there to read).
function cxrMark(box, i) { if (box) box.querySelectorAll(".cxr-text p").forEach((p, j) => p.classList.toggle("now", j === i)); }

// ── HOW LONG IT IS ────────────────────────────
// { d: each line's seconds, s: where each starts, all, exact }. Estimated from the letters
// until the recordings themselves have been read (or for good: the phone's own voice).
const _rpLen = new Map();
function rpSpan(d, exact) { const s = []; let at = 0; d.forEach((x, i) => { s.push(at); at += x + (i < d.length - 1 ? CXR_GAP / 1000 : 0); }); return { d, s, all: at, exact }; }
function rpLength(t) {
  const v = typeof AUDIO !== "undefined" && AUDIO.manifest ? AUDIO.manifest.v : "", key = t.id + "|" + v;
  if (!_rpLen.has(key)) _rpLen.set(key, rpSpan(cxrLines(t).map(l => 0.4 + l[1].length / 14), false));
  return _rpLen.get(key);
}
function rpMeasure(t) {
  const v = typeof AUDIO !== "undefined" && AUDIO.manifest ? AUDIO.manifest.v : "", key = t.id + "|" + v, got = _rpLen.get(key);
  if (got && got.exact || typeof audioLens !== "function" || !v) return Promise.resolve();
  return audioLens(cxrLines(t).map(l => cxrSay(t, l))).then(d => { if (d.every(x => x > 0)) { _rpLen.set(key, rpSpan(d, true)); rpPaint(); } });
}
function rpTime(x) { x = Math.max(0, Math.round(x)); return Math.floor(x / 60) + ":" + String(x % 60).padStart(2, "0"); }

// ── THE SENTENCE BEING SAID ───────────────────
// (handed in only.) A long line is cut where its sentences end, up to SUB_LEN letters together.
// [{ l: its line, w: who, x: the words, f / e: where it starts and ends in the line, in letters 0…1, a: its second }]
// (what ends no sentence: as in tools/audio/pace.py, which leaves the pauses)
const SUB_LEN = 90, _rpSub = new Map();
const SUB_NOT = /(?:^|\s)(?:St|Dr|M|Nr|Str|bzw|ca|z\.B|usw)\.$/, SUB_DAY = /(?:^|\s)\d+\.$/, SUB_MONTH = /^(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)/;
function rpSentences(s) {
  const out = [];
  let from = 0;
  for (const m of s.matchAll(/[.!?…]+[»”“")\]\s]*\s+(?=[«„“"(–—]*\s*[\p{Lu}\d])/gu)) {
    const end = m.index + m[0].length;
    const w = s.slice(from, m.index + 1);
    if (SUB_NOT.test(w) || (SUB_DAY.test(w) && SUB_MONTH.test(s.slice(end)))) continue;
    out.push(s.slice(from, end)); from = end;
  }
  out.push(s.slice(from));
  return out.filter(x => x.trim());
}
// Sentences → parts of up to SUB_LEN letters: [{ x, i: its first sentence, at: the letters before it }]
function rpCut(ps) {
  const out = [];
  let at = 0;
  ps.forEach((x, i) => {
    const now = out[out.length - 1];
    if (now && now.x.length + x.length <= SUB_LEN) now.x += x; else out.push({ x, i, at });
    at += x.length;
  });
  return out;
}
function rpSubs(t) {
  if (_rpSub.has(t.id)) return _rpSub.get(t.id).list;
  const list = [], parts = cxrLines(t).map(l => rpSentences(gsSayText(l[1])));
  parts.forEach((ps, l) => {
    const all = ps.reduce((n, x) => n + x.length, 0), w = String(cxrLines(t)[l][0] || "").replace(/\s*:$/, "");
    rpCut(ps).forEach(c => list.push({ l, w, x: c.x.trim(), i: c.i, f: c.at / all, a: null }));
  });
  _rpSub.set(t.id, { list, parts, got: "" });
  return list;
}
// When each sentence starts: after the long silences of the recording itself — as many as
// there are full stops (the recordings leave a second there); else by the letters.
function rpSubSec(t, x) { const m = rpLength(t); return m.s[x.l] + (x.a !== null ? x.a : x.f * m.d[x.l]); }
async function rpSubTimes(t) {
  rpSubs(t);
  const S = _rpSub.get(t.id), v = typeof AUDIO !== "undefined" && AUDIO.manifest ? AUDIO.manifest.v : "", AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!v || S.got === v || !AC) return;
  S.got = v;
  for (let l = 0; l < S.parts.length; l++) {
    const mine = S.list.filter(x => x.l === l), e = S.parts[l].length > 1 && mine.length > 1 ? audioFind(cxrSay(t, cxrLines(t)[l])) : null;
    if (!e || !AUDIO.have.has(e[0])) continue;
    try {
      const b = await _audioShardBytes(e[0]), buf = await new Promise((ok, no) => { const p = new AC(1, 16000, 16000).decodeAudioData(b.slice(e[1], e[1] + e[2]), ok, no); if (p && p.then) p.then(ok, no); });
      const all = S.parts[l].reduce((n, x) => n + x.length, 0); let at = 0;
      const from = rpSilences(buf.getChannelData(0), buf.sampleRate, S.parts[l].slice(0, -1).map(x => (at += x.length) / all * buf.duration));
      if (from) mine.forEach(x => { x.a = x.i ? from[x.i - 1] : 0; });
    } catch (err) {}
  }
}
// The long silences inside (not at its ends) that fit the full stops: near: about where each one
// is, by the letters. → the second each one ends at; null: they don't match.
function rpSilences(x, sr, near) {
  const h = Math.round(sr / 100), k = Math.floor(x.length / h), db = new Float32Array(k);
  let top = 0;
  for (let i = 0; i < k; i++) { let s = 0; for (let j = i * h; j < (i + 1) * h; j++) s += x[j] * x[j]; db[i] = Math.sqrt(s / h); top = Math.max(top, db[i]); }
  const gaps = [];
  for (let i = 0, a = -1; i <= k; i++) { if (i < k && db[i] < top * 0.03) { if (a < 0) a = i; } else if (a >= 0) { if (a > 5 && i < k - 5) gaps.push([i - a, i]); a = -1; } }
  // (in order, one each, as close as possible in all; a longer one is the likelier full stop)
  const long = gaps.filter(g => g[0] >= 70);
  let best = new Array(long.length + 1).fill(0).map(() => [0, []]);
  for (const t of near) {
    const next = [[Infinity, []]];
    for (let i = 1; i <= long.length; i++) { const [c, got] = best[i - 1], g = long[i - 1], mine = c + Math.abs(g[1] / 100 - t) - g[0] / 50; next.push(mine < next[i - 1][0] ? [mine, [...got, g[1] / 100]] : next[i - 1]); }
    best = next;
  }
  const got = best[best.length - 1];
  return got[0] < Infinity && got[1].every((a, i) => Math.abs(a - near[i]) < 3.5) ? got[1] : null;
}
function rpSubAt(t, x) {
  const list = rpSubs(t), m = rpLength(t), [l, at] = rpWhere(t, x);
  let k = list.findIndex(s => s.l === l);
  for (let i = k; i < list.length && list[i].l === l; i++) if (at >= (list[i].a !== null ? list[i].a - 0.15 : list[i].f * m.d[l])) k = i;
  return k;
}

// ── THE PLAYER ON THE PAGE ────────────────────
// _rp: key → { key, t, mode, id (its ▶'s id), pos (seconds), rate, o }. o: alive(), onLine, onEnd,
// onStart() (from the beginning), line() (the line it waits at when nothing plays), say() → { label, sub, off } — what it says, and if ▶ is off.
// work: left() / back() — the 5 seconds back I still have, one used.
// exam: go() starts or carries on (the page counts the hearings), under way or not.
const _rp = new Map();
const RP_BACKS = 3;
const RP_ICO = {
  play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z" fill="currentColor"/></svg>`,
  hold: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.4" height="14" rx="1.4" fill="currentColor"/><rect x="13.6" y="5" width="4.4" height="14" rx="1.4" fill="currentColor"/></svg>`,
  done: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.6 4.6L19 7.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  back: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a8 8 0 1 1-7.5 5.2M12 5L8.4 2.2M12 5L8.6 8.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  on: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a8 8 0 1 0 7.5 5.2M12 5l3.6-2.8M12 5l3.4 3.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  first: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6v12M19 6.6v10.8a.8.8 0 0 1-1.3.63L10.6 12.6a.8.8 0 0 1 0-1.26l7.1-5.37A.8.8 0 0 1 19 6.6z" fill="currentColor" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};
function rpWho(t) { return [...new Set(cxrLines(t).map(l => String(l[0] || "").replace(/\s*:$/, "")))]; }
function rpHtml(key, t, mode, id, o = {}) {
  const u = { key, t, mode, id, pos: o.pos || 0, rate: 0.85, o };
  _rp.set(key, u);
  const who = rpWho(t), named = who.filter(Boolean), L = cxrLines(t), m = rpLength(t), exam = mode === "exam", free = mode === "free";
  const of = l => Math.max(0, who.indexOf(String(l[0] || "").replace(/\s*:$/, ""))) % 4;
  const btn = (cls, ico, label, go, txt = "") => `<button type="button" class="rp-b ${cls}" onclick="${go}" aria-label="${label}" title="${label}">${ico}${txt}</button>`;
  const go = `<button type="button" class="rp-go" id="${id}" onclick="rpGo('${key}')"></button>`;
  const flag = `<button type="button" class="rp-flag" onclick="rpFlag('${key}')" aria-label="${cxT("Something sounds wrong: flag it")}" title="${cxT("Something sounds wrong: flag it")}" hidden>⚑</button>`;
  return `<div class="rp ${mode}" data-rp="${key}" role="group" aria-label="${cxT("Recording")}">
    ${named.length > 1 ? `<div class="rp-who" aria-label="${cxT("Speaking:")}">${who.map((w, i) => w ? `<span class="s${i % 4}" data-w="${i}"><i></i>${escapeHtml(w)}</span>` : "").join("")}</div>` : ""}
    ${exam ? `<div class="rp-row">${go}<div class="rp-say"><b></b><small></small></div>${flag}</div>` : ""}
    <div class="rp-track" ${free ? `role="slider" tabindex="0"` : `role="progressbar"`} aria-label="${cxT("Where it stands")}" aria-valuemin="0">${L.map((l, i) => `<i class="s${of(l)}" style="flex-grow:${m.d[i].toFixed(2)}"><b></b></i>`).join("")}${free ? `<span class="rp-knob"></span>` : ""}</div>
    <div class="rp-time"><span></span><span></span></div>
    ${exam ? "" : `<div class="rp-ctl">${btn("rp-first", RP_ICO.first, cxT("From the start"), `rpSeek('${key}', 0)`)}${btn("", RP_ICO.back, cxT("5 seconds back"), `rpSkip('${key}', -5)`, `<em>5</em>${free ? "" : `<span class="rp-dots">${"<i></i>".repeat(RP_BACKS)}</span>`}`).replace("rp-b ", "rp-b rp-back ")}${go}${free ? btn("rp-on", RP_ICO.on, cxT("5 seconds on"), `rpSkip('${key}', 5)`, "<em>5</em>") : ""}${btn("rp-slow", "🐢", cxT("Slower"), `rpSlow('${key}')`)}</div>
    ${free ? `<div class="rp-sub" aria-hidden="true">${rpSubs(t).map(x => `<p>${x.w ? `<b class="s${Math.max(0, who.indexOf(x.w)) % 4}">${escapeHtml(x.w)}</b> ` : ""}${escapeHtml(x.x)}</p>`).join("")}</div>` : ""}
    <div class="rp-foot"><div class="rp-say"><b></b><small></small></div>${flag}</div>`}</div>`;
}
// The small one, for the top of the page. bare: no notes there to hang it under.
function rpMiniHtml(key, bare = false) {
  const m = `<div class="rp-mini" data-mini="${key}" hidden><button type="button" class="rp-go" onclick="rpGo('${key}')"></button><span class="rp-bar"><b></b></span><span class="rp-mt"></span></div>`;
  return bare ? `<div class="rp-bare">${m}</div>` : m;
}
function rpEl(u) { return document.querySelector(`.rp[data-rp="${u.key}"]`); }
let _rpEye = null;
// Once the page is drawn: the exact length, the track under the finger, what is in sight.
function rpMount() {
  for (const [k, u] of [..._rp]) if (!rpEl(u) && !cxrUnder(u.t)) _rp.delete(k);
  if (_rpEye) _rpEye.disconnect();
  _rpEye = typeof IntersectionObserver === "function" ? new IntersectionObserver(list => { list.forEach(e => { const u = _rp.get(e.target.dataset.rp); if (u) u.out = !e.isIntersecting && e.boundingClientRect.height > 0; }); rpPaint(); }) : null;
  _rp.forEach(u => {
    const el = rpEl(u);
    if (!el) return;
    if (_rpEye) _rpEye.observe(el);
    rpMeasure(u.t);
    const tr = el.querySelector(".rp-track");
    if (u.mode === "free") rpSubTimes(u.t);
    if (u.mode !== "free" || tr._on) return;
    tr._on = true;
    // (a tap jumps there; held and slid, it follows the finger and jumps when let go)
    const at = e => { const b = tr.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)) * rpLength(u.t).all; };
    tr.addEventListener("pointerdown", e => { u.drag = at(e); try { tr.setPointerCapture(e.pointerId); } catch (x) {} rpPaint(); });
    tr.addEventListener("pointermove", e => { if (u.drag !== undefined) { u.drag = at(e); rpPaint(); } });
    tr.addEventListener("pointerup", e => { if (u.drag === undefined) return; const x = at(e); u.drag = undefined; rpSeek(u.key, x); });
    tr.addEventListener("pointercancel", () => { u.drag = undefined; rpPaint(); });
    tr.addEventListener("keydown", e => { const k = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key]; if (k) { e.preventDefault(); rpSkip(u.key, k); } else if (e.key === "Home") { e.preventDefault(); rpSeek(u.key, 0); } });
  });
  rpPaint();
}
const rpOf = p => p && p.o.rp ? _rp.get(p.o.rp) : null;
function rpPos(u) {
  const p = rpOf(_cxp) === u ? _cxp : null, m = rpLength(u.t);
  if (!p) { const i = u.o.line ? u.o.line() : -1; return i >= 0 ? (i < m.s.length ? m.s[i] : m.all) : Math.min(u.pos, m.all); }
  return m.s[p.i] + (p.gap ? m.d[p.i] + Math.min(CXR_GAP, p.on ? Date.now() - p.gap : 0) / 1000 : Math.min(cxrSpot(p), m.d[p.i]));
}
// far: the last second heard (the ⚑ asks about what was just said, also once it's over)
function rpKeep(p) { const u = rpOf(p); if (u) { u.pos = rpPos(u); u.far = u.pos; } }
function rpDone(p) { const u = rpOf(p); if (u) { u.pos = 0; u.far = rpLength(u.t).all; } }
// second → [line, its second] (between two lines: the next one)
function rpWhere(t, x) {
  const m = rpLength(t);
  let i = 0;
  while (i < m.d.length - 1 && x >= m.s[i] + m.d[i]) i++;
  return [i, Math.max(0, x - m.s[i])];
}
function rpGo(key) {
  const u = _rp.get(key);
  if (!u) return;
  if (rpOf(_cxp) === u) {
    if (_cxp.on) cxrPause(); else if (u.o.go) u.o.go(); else cxrResume();
    return;
  }
  if (u.o.go) return u.o.go();
  const [i, at] = rpWhere(u.t, u.pos);
  if (!u.pos && u.o.onStart) u.o.onStart();                       // (from the beginning: one more listening)
  rpStart(u, i, at);
}
function rpStart(u, from, at = 0, o = {}) { cxrRun(u.t, { ...u.o, ...o, rp: u.key, from, at, rate: u.rate }); }
function rpSeek(key, x) {
  const u = _rp.get(key);
  if (!u) return;
  // (the questions open, from the start is one more listening)
  if (u.mode === "work" && x === 0 && rpPos(u) > 0 && rpOf(_cxp) === u && u.o.onStart) u.o.onStart();
  x = Math.max(0, Math.min(x, rpLength(u.t).all - 0.5));
  const [i, at] = rpWhere(u.t, x);
  u.pos = u.far = x;
  if (rpOf(_cxp) === u) cxrJump(i, at);
  rpPaint();
}
function rpSkip(key, by) {
  const u = _rp.get(key), at = u ? rpPos(u) : 0;
  if (!u) return;
  if (u.mode === "work") { if (by > 0 || at < 0.5 || !(u.o.left() > 0)) return; u.o.back(); }
  if (by < 0) u.back = (u.back || 0) + 1;
  rpSeek(key, Math.max(u.mode === "work" ? 0.01 : 0, at + by));
}
function rpSlow(key) {
  const u = _rp.get(key);
  if (!u) return;
  u.rate = u.rate < 0.85 ? 0.85 : 0.6;
  if (u.rate < 0.85) u.slow = true;
  if (rpOf(_cxp) === u) cxrSpeed(u.rate);
  rpPaint();
}
// Everything that moves, painted in place (five times a second while it plays).
function rpPaint() {
  if (typeof document === "undefined" || !_rp.size) return;
  _rp.forEach(u => {
    const el = rpEl(u);
    if (!el) return;
    const p = rpOf(_cxp) === u ? _cxp : null, on = !!(p && p.on), m = rpLength(u.t), x = u.drag !== undefined ? u.drag : rpPos(u), say = u.o.say ? u.o.say() : {};
    const put = (e, v) => { if (e && e.textContent !== v) e.textContent = v; };
    const face = on ? "hold" : say.off ? "done" : "play", name = cxT(on ? "Pause" : say.off ? "Finished" : "Play");
    const mini = document.querySelector(`.rp-mini[data-mini="${u.key}"]`);
    [el, mini].forEach(box => { const b = box && box.querySelector(".rp-go"); if (!b) return; if (b.dataset.f !== face) { b.dataset.f = face; b.innerHTML = RP_ICO[face]; b.setAttribute("aria-label", name); } b.disabled = !!say.off && !on; });
    el.classList.toggle("on", on);
    const now = rpTime(x), all = (m.exact ? "" : "≈ ") + rpTime(m.all);
    const tm = el.querySelectorAll(".rp-time span"); put(tm[0], now); put(tm[1], all);
    const tr = el.querySelector(".rp-track");
    tr.classList.toggle("drag", u.drag !== undefined);
    tr.setAttribute("aria-valuemax", Math.round(m.all)); tr.setAttribute("aria-valuenow", Math.round(x)); tr.setAttribute("aria-valuetext", `${now} / ${rpTime(m.all)}`);
    tr.querySelectorAll("i").forEach((s, i) => { const g = m.d[i].toFixed(2); if (s.style.flexGrow !== g) s.style.flexGrow = g; s.firstChild.style.width = Math.max(0, Math.min(1, (x - m.s[i]) / m.d[i])) * 100 + "%"; });
    const kn = tr.querySelector(".rp-knob"); if (kn) kn.style.left = (m.all ? x / m.all * 100 : 0) + "%";
    const [li] = rpWhere(u.t, x), who = rpWho(u.t), wi = who.indexOf(String(cxrLines(u.t)[li][0] || "").replace(/\s*:$/, ""));
    el.querySelectorAll(".rp-who span").forEach(w => w.classList.toggle("now", on && !p.gap && +w.dataset.w === wi));
    const sl = el.querySelector(".rp-slow"); if (sl) { sl.classList.toggle("sel", u.rate < 0.85); sl.setAttribute("aria-pressed", u.rate < 0.85); }
    const bk = u.mode === "work" && el.querySelector(".rp-back"); if (bk) { const left = u.o.left(); bk.disabled = !(left > 0) || x < 0.5; bk.querySelectorAll(".rp-dots i").forEach((d, i) => d.classList.toggle("off", i >= left)); const l = cxT(left === 1 ? "5 seconds back: 1 left" : "5 seconds back: {0} left", left); if (bk.title !== l) { bk.title = l; bk.setAttribute("aria-label", l); } }
    const fl = el.querySelector(".rp-flag"); if (fl) { fl.hidden = !m.exact; fl.disabled = u.mode !== "free" && !(u.far > 0 || p && x > 0.5); }
    const sb = el.querySelector(".rp-sub"); if (sb) { const k = rpSubAt(u.t, x); if (sb._k !== k) { sb._k = k; [...sb.children].forEach((e, i) => e.classList.toggle("now", i === k)); } }
    const sy = el.querySelector(".rp-say"); if (sy) { put(sy.firstChild, say.label || ""); put(sy.lastChild, say.sub || ""); }
    if (mini) { mini.hidden = !(p && u.out); put(mini.querySelector(".rp-mt"), `${now} / ${rpTime(m.all)}`); mini.querySelector(".rp-bar b").style.width = (m.all ? x / m.all * 100 : 0) + "%"; }
  });
}

// ── ⚑ A SENTENCE THAT SOUNDS WRONG ────────────
// The app's voice log (audio.js) keeps whole recordings — here, a line. A line can be five
// sentences long, so the player asks which one: it goes into the note, with its second.
// The questions still open: only times to choose from, no text, nothing said again.
const RP_FLAG_LAG = 1.5;        // seconds from hearing it to touching ⚑
async function rpFlag(key) {
  const u = _rp.get(key);
  if (!u || u.asking || document.getElementById("audio-flag-sheet")) return;
  u.asking = true;                                     // (⚑ tapped twice: one sheet)
  let was = false;
  const hold = () => { if (rpOf(_cxp) === u && _cxp.on) { was = true; rpKeep(_cxp); cxrPause(); u.holds--; } };
  hold();
  const far = Math.max(0, (u.far || 0) - RP_FLAG_LAG);
  try { await rpSubTimes(u.t); } finally { u.asking = false; }
  if (!rpEl(u) || document.getElementById("audio-flag-sheet")) return;
  hold();                                              // (▶ tapped meanwhile)
  if (AUDIO.el && !AUDIO.el.paused) speakStop();       // (a line being said alone: not behind the sheet)
  const L = cxrLines(u.t), all = rpSubs(u.t).map(x => ({ say: cxrSay(u.t, L[x.l]), w: x.w, x: x.x, l: x.l, at: x.a !== null ? x.a : null, sec: rpSubSec(u.t, x) }));
  all.forEach((x, i) => { const n = all[i + 1]; x.end = n && n.l === x.l ? n.at : null; });
  const heard = all.filter((x, i) => !i || x.sec <= (u.far || 0)), now = Math.max(0, heard.filter(x => x.sec <= far).length - 1);
  const open = u.mode === "free", list = open ? all : heard.slice(-6);
  rpFlagSheet(list, Math.max(0, list.indexOf(heard[now])), !open, () => { if (was && rpOf(_cxp) === u) cxrResume(); });
}
// A long line tapped alone in a text, then the ⚑ at the edge: the same question. false: a short one.
function rpFlagLine(say) {
  const parts = rpCut(rpSentences(audioBare(say)));
  if (parts.length < 2) return false;
  rpFlagSheet(parts.map(c => ({ say, w: "", x: c.x.trim(), at: null, sec: null })), 0, false, null);
  return true;
}
function rpFlagSheet(list, sel, hidden, then) {
  const b = document.getElementById("audio-flag"); if (b) b.classList.remove("on");
  const m = document.createElement("div"), $ = s => m.querySelector(s);
  const q = x => `«${x.x.length > 70 ? x.x.slice(0, 69) + "…" : x.x}»`;
  m.className = "modal-overlay"; m.id = "audio-flag-sheet";
  m.innerHTML = `<div class="modal-sheet confirm-sheet" role="dialog" aria-modal="true" aria-labelledby="af-title">
      <div class="modal-title" id="af-title">${cxT(hidden ? "When did it sound wrong?" : "Which sentence sounds wrong?")}</div>
      ${hidden ? `<div class="modal-sub">${cxT("Only the times: the text stays hidden until you hand in.")}</div>` : ""}
      <div class="af-list ${hidden ? "times" : ""}" role="radiogroup" aria-labelledby="af-title">${list.map((x, i) => `<button type="button" role="radio" class="af-it" data-i="${i}">${x.sec !== null ? `<small>${rpTime(x.sec)}</small>` : ""}${(audioFlagNote(String(x.say).replace(/\s+/g, " ").trim()) || "").includes(q(x)) ? `<em aria-label="${cxT("Flagged")}">⚑</em>` : ""}${hidden ? "" : `<span>${x.w ? `<b>${escapeHtml(x.w)}</b> ` : ""}${escapeHtml(x.x)}</span>`}</button>`).join("")}</div>
      <input class="af-note" id="af-note" type="text" maxlength="120" aria-label="${cxT("Note (optional)")}" placeholder="${cxT("Note (optional): accent, cut off…")}">
      <div class="modal-actions">
        <button class="modal-btn secondary" id="af-no">${cxT("Cancel")}</button>${hidden ? "" : `
        <button class="modal-btn secondary" id="af-play">▶ ${cxT("Listen")}</button>`}
        <button class="modal-btn primary" id="af-yes">⚑ ${cxT("Flag")}</button>
      </div></div>`;
  let tick = 0;
  const hush = () => { clearInterval(tick); tick = 0; };
  const pick = i => { sel = i; m.querySelectorAll(".af-it").forEach((e, j) => { e.classList.toggle("sel", j === i); e.setAttribute("aria-checked", j === i); }); };
  const done = () => { if (tick) { hush(); speakStop(); } document.removeEventListener("keydown", key, true); m.remove(); if (then) then(); };
  const save = () => {
    const x = list[sel], note = $("#af-note").value.trim();
    audioFlagMore(x.say, `${q(x)}${x.sec !== null ? ` (${rpTime(x.sec)})` : ""}${note ? " " + note : ""}`);
    done();
    if (typeof showCelebrateToast === "function") showCelebrateToast("⚑", cxT("Flagged"), cxT("It's in your voice log: Settings → Account"));
  };
  const key = e => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); done(); }
    else if (e.key === "Enter" && e.target.id === "af-note") { e.preventDefault(); e.stopPropagation(); save(); }
    else e.stopPropagation();                          // typing a note must not drive the page underneath
  };
  document.addEventListener("keydown", key, true);
  m.onclick = e => { const it = e.target.closest && e.target.closest(".af-it"); if (it) { if (tick) { hush(); speakStop(); } pick(+it.dataset.i); } else if (e.target === m) done(); };
  document.body.appendChild(m);
  pick(sel);
  const on = $(".af-it.sel"), box = $(".af-list"); if (on) box.scrollTop = on.offsetTop - box.offsetTop - box.clientHeight / 2 + on.offsetHeight / 2;
  $("#af-no").onclick = done;
  $("#af-yes").onclick = save;
  // that sentence alone, when the recording's own silences say where it is
  if (!hidden) $("#af-play").onclick = () => {
    const x = list[sel];
    hush();
    speak(x.say, 0.85, { at: x.at || 0, then: hush, onPause: () => {} });
    const my = AUDIO.seq;
    tick = setInterval(() => { const a = audioAt(my); if (AUDIO.seq !== my) hush(); else if (x.end && a !== null && a >= x.end - 0.5) { hush(); speakStop(); } }, 80);
  };
}
