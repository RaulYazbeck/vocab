// ── VOICE (TTS) ───────────────────────────────
function initVoice() {
  if (!window.speechSynthesis) return;
  const langPrefix = APP_CONFIG.speechLang.split('-')[0];
  const load = () => {
    const v = speechSynthesis.getVoices();
    if (!v.length) return;
    const matches = v.filter(x => x.lang && x.lang.startsWith(langPrefix));
    targetVoice = matches.find(x => x.lang === APP_CONFIG.speechLang) || matches[0] || null;
  };
  load();
  speechSynthesis.onvoiceschanged = load;
}
// Three switches (state.js) — read words aloud, sound effects,
// vibration — and "Mute until tomorrow" (path.js) over all of them.
function mutedToday() { return typeof quietActive === "function" && quietActive(); }
function ttsOn()  { return SOUND.tts && !mutedToday(); }
function sfxOn()  { return SOUND.sfx && !mutedToday(); }
function vibeOn() { return SOUND.vibe && !mutedToday(); }
// Is there any way to read words aloud: a recorded voice pack on this
// device (audio.js) or the browser's own text-to-speech?
function ttsAvailable() {
  return !!window.speechSynthesis || (typeof audioReady === "function" && audioReady());
}
// Reads text aloud: the recorded natural voice when the pack has it,
// otherwise the browser's own voice. rate: 0.85 is normal speed, 0.55
// is the "🐢 Slower" button.
// opts.recordedOnly: a recording or nothing — never the phone's robotic
// voice (a selection). Without one, what is playing plays on, and the
// words aren't noted in the voice log (but see sayGaps, below).
// opts.then: called once it has been said to the end — unless anything
// else has been said (or stopped) meanwhile (speakLines' next line).
let _speakTok = 0;
// After Check: how long the answer's sentence waits before it is said (the
// chime has begun; its recording was read ahead while asked — audioWarm).
const SAY_AFTER_MS = 100;
function speak(text, rate = 0.85, opts = {}) {
  if (opts && opts.recordedOnly && !(typeof audioHas === "function" && audioHas(text))) return;
  const tok = ++_speakTok;
  if (!ttsOn()) return;
  if (typeof audioSaid === "function") audioSaid();
  const o = opts && opts.then ? { ...opts, then: () => { if (tok === _speakTok) opts.then(); } } : opts;
  if (typeof audioSpeak === "function" && audioSpeak(text, rate, o)) return;
  speakSystem(text, rate, o && o.then);
}
function speakSystem(text, rate = 0.85, then) {
  if (typeof audioStop === "function") audioStop();
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(typeof audioBare === "function" ? audioBare(text) : text);
  u.lang = APP_CONFIG.speechLang;
  u.rate = rate;
  if (targetVoice) u.voice = targetVoice;
  if (then) u.onend = () => then();
  speechSynthesis.speak(u);
}
// Several lines one after another, with a short pause between them (a
// conversation put in order). Anything else said, or Next, ends it.
function speakLines(lines, rate = 0.85) {
  const list = (lines || []).filter(Boolean);
  const step = i => { if (i < list.length) speak(list[i], rate, { then: () => { const t = _speakTok; setTimeout(() => { if (t === _speakTok) step(i + 1); }, 350); } }); };
  step(0);
}


// Silences whatever is being said (moving on to the next question).
function speakStop() {
  _speakTok++;
  // (moved on before the answer was said: the learner's choice, not a silent place)
  if (typeof audioQuietLeft === "function") audioQuietLeft();
  if (typeof audioStop === "function") audioStop();
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
}
// ── TAP TO HEAR (both apps) ───────────────────
// A German (French) word or sentence the app has revealed — a right answer, a miss
// card, a sheet's example, a game's lesson — carries data-tap-say (its
// text, sayTapAttrs in ui-helpers.js): a tap plays its recording, the
// phone's voice when there is none. Selecting German text inside a
// data-say-zone (a sheet's reading, an answered question's feedback) plays
// its recording; text without one stays silent, never the phone's voice.
// Nothing is ever marked while a question is being asked:
// only right German is recorded, so hearing a candidate in the natural
// voice would give the answer away. No setting: the Sound switch rules.
// A selection that stays silent is noted in the voice log only for a phrase the
// app itself marks as playable (data-tap-say, a 🔊's data-say): touched on the
// page, or its words selected whole. Any other text — an explanation, a
// translation, half an example — was never to be recorded: nothing is noted.
function sayGaps(zone, sel, t) {
  if (!ttsOn() || typeof audioNoteGap !== "function") return;
  zone.querySelectorAll("[data-tap-say], [data-say]").forEach(el => {
    const p = el.dataset.tapSay || el.dataset.say || "";
    if (p && ((el.dataset.tapSay && sel.containsNode(el, true)) || t.includes(p))) audioNoteGap(p);
  });
}
function sayTapInstall() {
  if (typeof sayTapOn !== "function" || !sayTapOn() || window._sayTapOn) return;
  window._sayTapOn = true;
  // (capture: a tap that says a word never also moves a game on — the
  // teaching card of 🧵 Verb Thread and ⏳ Timeline skips ahead on a tap)
  document.addEventListener("click", e => {
    const el = e.target && e.target.closest && e.target.closest("[data-tap-say]");
    if (!el) return;
    const b = e.target.closest("button, a, input, textarea, select");
    if (b && b !== el && el.contains(b)) return;
    e.stopPropagation();
    if (el.tagName !== "BUTTON") e.preventDefault();
    tappedAt = Date.now();
    // (a mouse that selected part of it ends in a click too: a selection, not a tap)
    const sel = window.getSelection && window.getSelection();
    const dragged = e.detail > 0 && downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 8 && sel && !sel.isCollapsed;
    if (dragged && ttsOn() && typeof audioNoteGap === "function") audioNoteGap(el.dataset.tapSay);
    speak(el.dataset.tapSay, 0.85, dragged ? { recordedOnly: true } : {});
    el.classList.remove("say-pop"); void el.offsetWidth; el.classList.add("say-pop");
  }, true);
  let timer = 0, down = false, downAt = null, last = "", lastAt = 0, tappedAt = 0;
  const check = () => {
    timer = 0;
    if (down) return;
    // (a double tap on a word that plays already selects it: not said twice more)
    if (Date.now() - tappedAt < 900) return;
    const sel = window.getSelection && window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return;
    const zone = n => { const el = n && (n.nodeType === 1 ? n : n.parentElement); return el && el.closest ? el.closest("[data-say-zone]") : null; };
    const z = zone(sel.anchorNode);
    if (!z || z !== zone(sel.focusNode)) return;
    if (sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement).closest("input, textarea")) return;
    const t = String(sel.toString()).replace(/[🔊⚑]/gu, " ").replace(/\s+/g, " ").trim();
    if (t.length >= 2) sayGaps(z, sel, t);
    if (t.length < 2 || t.length > 300 || !(typeof saySelectionOk === "function" ? saySelectionOk(t) : /[A-Za-zÄÖÜäöüß]{2}/.test(t))) return;
    if (t === last && Date.now() - lastAt < 4000) return;
    last = t; lastAt = Date.now();
    speak(t, 0.85, { recordedOnly: true });
  };
  const soon = ms => { clearTimeout(timer); timer = setTimeout(check, ms); };
  document.addEventListener("pointerdown", e => { down = true; downAt = { x: e.clientX, y: e.clientY }; }, true);
  document.addEventListener("pointerup", () => { down = false; soon(350); }, true);
  document.addEventListener("pointercancel", () => { down = false; soon(350); }, true);
  // (a phone's long-press selection, and its handles, end without a pointerup)
  document.addEventListener("selectionchange", () => soon(down ? 900 : 700));
}
if (typeof document !== "undefined" && document.addEventListener) {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", sayTapInstall); else setTimeout(sayTapInstall, 0);
}

// ── SOUNDS ────────────────────────────────────
// One shared AudioContext — creating a new one per answer leaks
// resources and hits the browser's context limit.
let audioCtx = null;
// It can stop by itself: "suspended" until a tap, or on iPhone
// "interrupted" by a call, Siri or another app's sound — then nothing
// played until a reload. Any state but running is woken up (here, and on
// every tap: a resume counts best inside a gesture); a closed one is made
// again.
function getAudioCtx() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx || audioCtx.state === "closed") audioCtx = new AC();
  audioWake();
  return audioCtx;
}
function audioWake() {
  if (!audioCtx || audioCtx.state === "running" || audioCtx.state === "closed") return;
  try { const p = audioCtx.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
if (typeof document !== "undefined" && document.addEventListener) {
  document.addEventListener("pointerdown", audioWake, { capture: true, passive: true });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") audioWake(); });
}
// notes: [{ freq, at, dur }], volume 0–1, type: oscillator waveform
function playNotes(notes, volume, type = "sine") {
  if (!sfxOn()) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    notes.forEach(n => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = type;
      osc.frequency.setValueAtTime(n.freq, t + n.at);
      gain.gain.setValueAtTime(0.0001, t + n.at);
      gain.gain.linearRampToValueAtTime(volume, t + n.at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + n.at + n.dur);
      osc.start(t + n.at); osc.stop(t + n.at + n.dur);
    });
  } catch(e) {}
}
function playSuccess() {
  playNotes([{ freq:659, at:0, dur:0.16 }, { freq:784, at:0.12, dur:0.38 }], 0.25);
}
function playFailure() {
  if (!sfxOn()) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const t    = ctx.currentTime;
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.setValueAtTime(294, t);
    osc.frequency.linearRampToValueAtTime(261, t + 0.25);
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc.start(t); osc.stop(t + 0.4);
  } catch(e) {}
}
function playLevelUp() {
  playNotes([
    { freq:523, at:0,    dur:0.18 },
    { freq:659, at:0.12, dur:0.18 },
    { freq:784, at:0.24, dur:0.18 },
    { freq:1047, at:0.36, dur:0.5 },
  ], 0.22);
}
function playAchievement() {
  playNotes([
    { freq:880,  at:0,    dur:0.14 },
    { freq:1175, at:0.10, dur:0.14 },
    { freq:1568, at:0.20, dur:0.45 },
  ], 0.18);
}

// ── GAME SOUNDS & HAPTICS ─────────────────────
// Short arcade effects for the minigames — the same 🔊 Sound
// switch as the answer chimes above. Every answer in a game has its
// sound: playRight (or playCombo on a streak, or playSuccess in the
// slower games) when right, playMiss when wrong, playNear when close.
// A phone's speaker plays little under ~300 Hz: the cues sit above it
// (the miss used to be at 185–220 Hz — silent on a phone).
function gameSfxOn() { return sfxOn(); }
// A tap that isn't an answer (a tile picked, a letter placed).
function playPop() {
  if (gameSfxOn()) playNotes([{ freq:880, at:0, dur:0.07 }, { freq:1320, at:0.05, dur:0.09 }], 0.14);
}
// A right answer: two quick rising notes — short enough for the speed games.
function playRight() {
  if (gameSfxOn()) playNotes([{ freq:784, at:0, dur:0.09 }, { freq:1175, at:0.07, dur:0.18 }], 0.22);
}
// Pitch climbs with the combo so a hot streak audibly "rises".
function playCombo(n) {
  if (!gameSfxOn()) return;
  const f = 523 * Math.pow(2, Math.min(n, 24) / 24);
  playNotes([{ freq:f, at:0, dur:0.09 }, { freq:f * 1.5, at:0.06, dur:0.16 }], 0.2);
}
function playTick() {
  if (gameSfxOn()) playNotes([{ freq:1250, at:0, dur:0.035 }], 0.07);
}
// A miss: two falling notes, soft (triangle) with an octave above to carry them.
function playMiss() {
  if (!gameSfxOn()) return;
  playNotes([{ freq:392, at:0, dur:0.13 }, { freq:311, at:0.1, dur:0.24 }], 0.18, "triangle");
  playNotes([{ freq:784, at:0, dur:0.1 }, { freq:622, at:0.1, dur:0.18 }], 0.05);
}
// Close but not right (Timeline Drop's neighbouring tense): one mid note.
function playNear() {
  if (gameSfxOn()) playNotes([{ freq:659, at:0, dur:0.16 }], 0.16, "triangle");
}
function playBossHit() {
  if (!gameSfxOn()) return;
  playNotes([{ freq:196, at:0, dur:0.12 }, { freq:147, at:0.05, dur:0.2 }], 0.1, "square");
  playNotes([{ freq:784, at:0, dur:0.08 }], 0.12);
}
function playGameOver() {
  if (gameSfxOn()) playNotes([
    { freq:392, at:0, dur:0.2 }, { freq:330, at:0.18, dur:0.2 }, { freq:262, at:0.36, dur:0.45 },
  ], 0.16, "triangle");
}
function playCountdown(final) {
  if (gameSfxOn()) playNotes([{ freq: final ? 1047 : 659, at:0, dur: final ? 0.25 : 0.1 }], 0.13);
}
// Haptics follow the 📳 Vibration switch (and Mute until tomorrow).
function buzz(pattern) {
  if (!vibeOn()) return;
  try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {}
}

// ── CELEBRATIONS ──────────────────────────────
const CONFETTI_COLORS = ["#F5A623", "#FFD166", "#00C9B1", "#9B7FE8", "#00D896", "#FF6363"];
function confettiBurst(count = 36) {
  // Never stack bursts into a blizzard: top up to a ceiling instead.
  const live = document.querySelectorAll(".confetti-piece").length;
  count = Math.min(count, Math.max(0, 70 - live));
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    const duration = 1.6 + Math.random() * 1.4;
    piece.style.cssText = `
      left:${Math.random() * 100}vw;
      background:${CONFETTI_COLORS[i % CONFETTI_COLORS.length]};
      animation-duration:${duration}s;
      animation-delay:${Math.random() * 0.4}s;
      transform:rotate(${Math.random() * 360}deg);
      width:${6 + Math.random() * 6}px;
      height:${10 + Math.random() * 8}px;
    `;
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), (duration + 0.5) * 1000);
  }
}
function showCelebrateToast(icon, title, sub = "") {
  const existing = document.getElementById("celebrate-toast");
  if (existing) existing.remove();
  const el = document.createElement("div");
  el.className = "celebrate-toast";
  el.id = "celebrate-toast";
  el.innerHTML = `
    <div class="ct-icon">${icon}</div>
    <div class="ct-title">${title}</div>
    ${sub ? `<div class="ct-sub">${sub}</div>` : ""}`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2700);
}
// A reward nobody asked for (a level, an achievement, a quest, a streak): its
// toast and confetti. In 👵 Grandma mode nothing pops up by itself — the
// reward is still recorded. Real messages (a failed sign-in, no storage)
// keep calling showCelebrateToast.
function rewardsQuiet() { return typeof grandmaOn === "function" && grandmaOn(); }
function rewardToast(icon, title, sub = "") { if (!rewardsQuiet()) showCelebrateToast(icon, title, sub); }
function rewardConfetti(n) { if (!rewardsQuiet()) confettiBurst(n); }
function showComboFlash(n) {
  if (rewardsQuiet()) return;
  const existing = document.getElementById("combo-flash");
  if (existing) existing.remove();
  const el = document.createElement("div");
  el.className = "combo-flash";
  el.id = "combo-flash";
  el.textContent = `🔥 ${n} in a row!`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2100);
}

// Unified haptic vocabulary: light = select, double = correct streak,
// strong = miss / heart lost.
const HAPTICS = { select: 8, correct: [10, 40, 10], miss: 40, heavy: [60, 40, 60], drop: 12 };
function haptic(kind) { buzz(HAPTICS[kind] || 10); }
