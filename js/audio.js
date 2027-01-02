// ── NATURAL VOICES (recorded audio) ───────────
// Every word and example sentence has been recorded ahead of time with
// a natural-sounding AI voice (tools/audio) and shipped as a "voice
// pack" in /audio/<lang>/. This file plays those recordings and falls
// back to the browser's own text-to-speech (feedback.js) for anything
// that isn't recorded, or when no pack is on the device.
//
//   • The pack is a manifest.json plus a few dozen ~2 MB shard files,
//     each a back-to-back run of tiny Opus clips. The manifest maps a
//     key (audioKey of the text) to [shard, offset, length].
//   • "Download" saves the shards into Cache Storage (one cache per
//     language), so they play offline — no service worker involved.
//   • Two kinds of shard: words ("w") and example sentences ("s"). You
//     can take just the words (small) or both.
//   • Playback is one shared <audio> element, unlocked by the first tap
//     (iOS only lets an element that a tap has started play later).
//
// The recordings and the download are device-local. The voice log (what
// was flagged ⚑ and what had no recording) syncs with progress — see THE
// VOICE LOG below. How a pack is made: tools/audio/README.md.

const AUDIO_CACHE = "audio-v1-" + (typeof WORD_KEY === "string" ? WORD_KEY : "x");
const AUDIO_PREF  = "gv_audio_" + (typeof WORD_KEY === "string" ? WORD_KEY : "x");
// (the voice log's old, per-device home — moved into S.voiceLog, migrateVoiceLog)
const AUDIO_MISS  = "gv_audio_miss_" + (typeof WORD_KEY === "string" ? WORD_KEY : "x");
const AUDIO_FLAGS = "gv_audio_flags_" + (typeof WORD_KEY === "string" ? WORD_KEY : "x");
const AUDIO_LOG_WARN = 0.6;          // share of the log's size bound (sync-merge.js) that asks for a copy
const AUDIO_MEM_SHARDS = 4;          // decoded-free: raw bytes of the last few shards
const AUDIO_PARALLEL = 3;
// A newer pack that needs less than this is fetched quietly at start-up (new
// words get their recordings without anyone opening Settings); a bigger one
// waits for a tap on Settings → Update. (let: tests lower it.)
let AUDIO_AUTO_UPDATE_BYTES = 8 * 1048576;
const AUDIO_NATURAL_RATE = 0.85;     // speak()'s default rate = the recording at normal speed

// Same text → same key in the browser and in tools/audio (tools/audio
// loads this very function). NEVER change it: every pack already built
// and downloaded would stop matching. cyrb53, 53 bits, base 36. Case and punctuation count
// (they change how a sentence is read); only whitespace is normalised.
function audioKey(text) {
  const s = String(text == null ? "" : text).normalize("NFC").replace(/\s+/g, " ").trim();
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

// THE SECOND VOICE. Everything is said by one voice (a woman's); a line a man says in a
// text to listen to (course-read.js) starts with this mark: "♂ Guten Tag." It is a text
// of its own for the pack (its own key, its own clip, made with the man's voice:
// tools/audio/synth.py), and nobody ever hears or reads the mark. No such clip yet: the
// same words in the usual voice, then the phone's.
const AUDIO_MAN = "♂ ";
function audioBare(text) { return String(text == null ? "" : text).replace(/^♂\s*/, ""); }

// ── STATE ─────────────────────────────────────
// Persisted (localStorage, this device): { asked, want }
//   asked — the first-launch offer has been shown (once per language)
//   want  — shard kinds the user downloaded: "w" (words), "s" (sentences)
// There is deliberately no "use the natural voice" switch: a downloaded
// pack is simply used, and the system voice is only the fallback. The one
// on/off for voice and sounds is the Sound switch (state.js).
// In memory: the manifest in force, which of its shards are on the
// device, the download in progress, and a listener list for the UI.
let _aPrefs = null;
function audioPrefs() {
  if (_aPrefs) return _aPrefs;
  let p = null;
  try { p = JSON.parse(localStorage.getItem(AUDIO_PREF) || "null"); } catch (e) {}
  if (!p || typeof p !== "object") p = {};
  _aPrefs = { asked: !!p.asked, want: Array.isArray(p.want) ? p.want.filter(k => k === "w" || k === "s") : [], later: typeof p.later === "string" ? p.later : "" };
  return _aPrefs;
}
function audioSavePrefs() { try { localStorage.setItem(AUDIO_PREF, JSON.stringify(audioPrefs())); } catch (e) {} }

const AUDIO = {
  base: null,          // URL of /audio/<lang>/
  manifest: null,      // the manifest whose shards are on the device (null = nothing usable)
  remote: null,        // the manifest currently published (null = unknown / offline / none)
  have: new Set(),     // shard indexes of AUDIO.manifest that are in the cache
  bad: new Set(),      // files of shards that are in the cache but damaged (audioHeal)
  mem: new Map(),      // shard index → Promise<ArrayBuffer> (small LRU)
  dl: null,            // { kinds, total, done, label, cancel } while downloading
  error: "",           // last download problem, shown in Settings
  ready: false,        // audioInit finished
  listeners: new Set(),
  el: null, url: null, seq: 0, unlocked: false,
};
function audioOnChange(fn) { AUDIO.listeners.add(fn); return () => AUDIO.listeners.delete(fn); }
// kind "progress" = bytes moved (throttled, listeners should only repaint
// numbers); anything else = something changed (listeners may re-render).
let _aEmitAt = 0;
function _audioEmit(kind) {
  if (kind === "progress") { const now = Date.now(); if (now - _aEmitAt < 200) return; _aEmitAt = now; }
  AUDIO.listeners.forEach(fn => { try { fn(kind || "state"); } catch (e) {} });
}

// Can this browser keep and play a pack at all? (Whether it can play the
// pack's audio format is checked against the manifest: _audioCanPlay.)
function audioSupported() {
  return !!(window.caches && window.fetch && window.Blob && window.URL && window.URL.createObjectURL && typeof Audio === "function");
}
function _audioMime(m) { return (m && m.mime) || "audio/ogg; codecs=opus"; }
function _audioCanPlay(m) {
  try { return !!document.createElement("audio").canPlayType(_audioMime(m)); } catch (e) { return false; }
}

// ── MANIFEST + CACHE ──────────────────────────
function _audioUrl(file) { return new URL(file, AUDIO.base).href; }
async function _audioFetchManifest() {
  // "no-cache" = ask the server if it changed (a tiny 304 reply), never serve a stale copy.
  const res = await fetch(_audioUrl("manifest.json"), { cache: "no-cache" });
  if (!res.ok) throw new Error("no pack (" + res.status + ")");
  const m = await res.json();
  if (!m || m.fmt !== 1 || !Array.isArray(m.shards) || !m.idx) throw new Error("bad manifest");
  return m;
}
async function _audioCache() { return caches.open(AUDIO_CACHE); }
async function _audioCachedManifest() {
  try {
    const hit = await (await _audioCache()).match(_audioUrl("manifest.json"));
    return hit ? await hit.json() : null;
  } catch (e) { return null; }
}
async function _audioScanHave(m) {
  const have = new Set();
  if (!m) return have;
  try {
    const cache = await _audioCache();
    await Promise.all(m.shards.map(async (s, i) => { if (await cache.match(_audioUrl(s.f))) have.add(i); }));
  } catch (e) {}
  return have;
}

// Called once at start-up (app.js). Never throws and never blocks the
// app: with no pack published or no network, everything stays on the
// system voice.
async function audioInit() {
  try {
    if (!audioSupported()) { AUDIO.ready = true; return; }
    AUDIO.base = new URL("../audio/" + WORD_KEY + "/", location.href).href;
    const cached = await _audioCachedManifest();
    if (cached && _audioCanPlay(cached)) {
      AUDIO.manifest = cached;
      AUDIO.have = await _audioScanHave(cached);
    }
    AUDIO.ready = true;
    audioLogTidy();
    _audioEmit();
    // Playing any <audio> makes iOS treat the page as a media player: it can
    // pause the user's music and let the app's chimes through the silent
    // switch. So nothing audio-related is touched unless a voice pack is
    // installed on this device.
    if (audioReady()) { audioInstallUnlock(); _audioApplySession(); }
    _audioSweepSw();
    // Is there a pack (or a newer one) on the server? Quiet, best-effort.
    if (navigator.onLine !== false) {
      try {
        AUDIO.remote = await _audioFetchManifest();
        if (!_audioCanPlay(AUDIO.remote)) AUDIO.remote = null;
      } catch (e) { AUDIO.remote = null; }
      _audioEmit();
      audioMaybeOffer();
      audioMaybeAutoUpdate();
    }
  } catch (e) {
    AUDIO.ready = true;
  }
}

// The app may have started offline (or before the pack was published):
// look again when the connection is back or Settings is opened. At most
// one look every 30 s.
let _aRefreshAt = 0;
async function audioRefreshRemote() {
  if (!AUDIO.ready || !AUDIO.base || AUDIO.remote || AUDIO.dl || navigator.onLine === false) return;
  const now = Date.now();
  if (now - _aRefreshAt < 30000) return;
  _aRefreshAt = now;
  try {
    const m = await _audioFetchManifest();
    if (_audioCanPlay(m)) { AUDIO.remote = m; _audioEmit(); audioMaybeOffer(); audioMaybeAutoUpdate(); }
  } catch (e) {}
}
window.addEventListener("online", audioRefreshRemote);

// Bytes still to fetch for manifest M and these kinds (also counts files the
// browser has dropped or damaged, so a small repair is quiet too).
async function _audioMissingBytes(M, kinds) {
  const cache = await _audioCache();
  let n = 0;
  for (const s of M.shards) if (kinds.includes(s.k) && (AUDIO.bad.has(s.f) || !(await cache.match(_audioUrl(s.f))))) n += s.n;
  return n;
}
// Installed, and either a different pack is published or files the browser
// dropped need restoring: if what's missing is small, fetch it now. Never
// starts a big download by itself: a big one gets a small banner instead.
// heal: a repair in the middle of a lesson (audioHeal) — no toast for a file
// put back, and all of a visit's repairs together stay under the limit.
async function audioMaybeAutoUpdate(heal = false) {
  try {
    const M = AUDIO.remote;
    if (AUDIO.dl || !AUDIO.manifest || !M || navigator.onLine === false) return;
    if (M.v === AUDIO.manifest.v && !audioNeedsRepair()) return;           // nothing to do
    const kinds = audioPrefs().want.length ? audioPrefs().want : audioInstalledKinds();
    if (!kinds.length) return;
    const need = await _audioMissingBytes(M, kinds);
    if (AUDIO.dl || !AUDIO.manifest) return;                               // (removed, or another download, meanwhile)
    if (need + (heal ? _aHealBytes : 0) > AUDIO_AUTO_UPDATE_BYTES) { _aHealAsked = true; return audioUpdateBanner(kinds, need); }
    if (heal) _aHealBytes += need;                                         // (counted before: a download that fails has cost its data too)
    const before = AUDIO.manifest.v;
    const out = await audioDownload(kinds);
    if (out === "done" && !(heal && M.v === before) && typeof rewardToast === "function") rewardToast("🔊", "Voices updated", M.v === before ? "A missing file was restored" : "New words now have recordings");
  } catch (e) {}
}

// ── A BROKEN FILE MENDS ITSELF ────────────────
// A recording that is in the pack but can't be read or played: its file was
// dropped by the browser since start-up, or is damaged. It is looked at first —
// a file that is whole (size and checksum) is left alone: the phone refused the
// sound, and a download wouldn't help. A broken one is fetched again in the
// background by audioMaybeAutoUpdate: up to AUDIO_AUTO_UPDATE_BYTES a visit, the
// banner beyond. The old copy stays until the new one is here and checked, and
// nothing goes into the voice log (the recording exists).
let AUDIO_HEAL_WAIT_MS = 1500, AUDIO_HEAL_GAP_MS = 30000;   // (let: tests lower them)
const _aHealing = new Set();
let _aHealTimer = 0, _aHealAt = 0, _aHealBytes = 0, _aHealAsked = false;   // (asked: the banner was offered)
async function audioHeal(i) {
  const m = AUDIO.manifest, s = m && m.shards[i];
  if (!s || AUDIO.dl || AUDIO.bad.has(s.f) && _aHealTimer || _aHealing.has(s.f)) return;
  _aHealing.add(s.f);
  try {
    const hit = await (await _audioCache()).match(_audioUrl(s.f));   // (storage that can't be opened at all throws: nothing to mend)
    let buf = null;
    if (hit) try { buf = new Uint8Array(await hit.arrayBuffer()); } catch (e) {}
    if (buf && await _audioWhole(buf, s)) return;
    if (AUDIO.manifest !== m || AUDIO.dl) return;
    if (hit) AUDIO.bad.add(s.f); else AUDIO.have.delete(i);
    _audioEmit();
    _audioHealSoon();
  } catch (e) {
  } finally { _aHealing.delete(s.f); }
}
function _audioHealSoon() {
  if (_aHealTimer) return;
  _aHealTimer = setTimeout(async () => {
    _aHealTimer = 0;
    if (AUDIO.dl) return _audioHealSoon();
    if (!audioNeedsRepair() || navigator.onLine === false) return;   // (offline: "online" below, or the next failure)
    _aHealAt = Date.now();
    try {
      const M = await _audioFetchManifest();                         // (a newer pack may have replaced the file)
      if (!AUDIO.manifest || !_audioCanPlay(M)) return;
      AUDIO.remote = M;
      await audioMaybeAutoUpdate(true);
    } catch (e) {}
  }, Math.max(AUDIO_HEAL_WAIT_MS, AUDIO_HEAL_GAP_MS - (Date.now() - _aHealAt)));
}
window.addEventListener("online", () => { if (audioNeedsRepair()) _audioHealSoon(); });
// The whole file, as it was published?
async function _audioWhole(buf, s) {
  if (buf.length !== s.n) return false;
  if (!s.h || !window.crypto || !crypto.subtle) return true;
  const h = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", buf))).map(b => b.toString(16).padStart(2, "0")).join("");
  return h.startsWith(s.h);
}

// ── SIZES + STATUS (for the UI) ───────────────
function audioFmtMB(bytes) {
  const mb = bytes / 1048576;
  return mb < 10 ? mb.toFixed(1) + " MB" : Math.round(mb) + " MB";
}
// Bytes of the shards of the given kinds in manifest m (all, or only
// the ones not on the device when `missingOnly`).
function audioBytes(m, kinds, missingOnly = false) {
  if (!m) return 0;
  const have = m === AUDIO.manifest ? AUDIO.have : new Set();
  return m.shards.reduce((n, s, i) => n + (kinds.includes(s.k) && !(missingOnly && have.has(i)) ? s.n : 0), 0);
}
function audioCount(m, kind) { return m && m.tot && m.tot[kind] ? m.tot[kind].n : 0; }
function audioInstalledKinds() {
  const m = AUDIO.manifest;
  if (!m) return [];
  return ["w", "s"].filter(k => {
    const idx = m.shards.map((s, i) => [s, i]).filter(([s]) => s.k === k);
    return idx.length > 0 && idx.every(([, i]) => AUDIO.have.has(i));
  });
}
// A pack is published and this browser could play it.
function audioOffered() { return !!(AUDIO.remote || AUDIO.manifest); }
// Recordings will actually be used right now.
function audioReady() { return !!AUDIO.manifest && AUDIO.have.size > 0; }
// "w"/"s" the user asked for but whose shards are not all on the device
// (storage got cleared, or an update is waiting), or are there but damaged.
function audioNeedsRepair() {
  if (!AUDIO.manifest || AUDIO.dl) return false;
  if (AUDIO.bad.size) return true;
  const got = audioInstalledKinds();
  return audioPrefs().want.some(k => !got.includes(k) && audioCount(AUDIO.manifest, k) > 0);
}
function audioUpdateAvailable() {
  return !!(AUDIO.remote && AUDIO.manifest && AUDIO.remote.v !== AUDIO.manifest.v && audioInstalledKinds().length);
}

// ── DOWNLOAD ──────────────────────────────────
// kinds: ["w"] or ["w","s"]. Resumable: shards already on the device are
// skipped, so an interrupted download just continues next time. The
// manifest is stored last, so a half-finished download never changes
// what plays.
// Resolves "done", "cancelled", "error" (the reason is in AUDIO.error) or
// "busy" (one is already running; nothing was started).
async function audioDownload(kinds) {
  if (AUDIO.dl) return "busy";
  kinds = (kinds || ["w", "s"]).filter(k => k === "w" || k === "s");
  if (!kinds.length || !AUDIO.base) return "error";
  AUDIO.error = "";
  let outcome = "done";
  const job = { kinds, total: 0, done: 0, cancelled: false, cancel() { job.cancelled = true; if (job.abort) job.abort.abort(); } };
  job.abort = typeof AbortController === "function" ? new AbortController() : null;
  AUDIO.dl = job;
  _audioEmit();
  // Keep the screen awake while downloading (a locked phone suspends the page).
  // The lock is dropped whenever the page is hidden, so ask again on return.
  let lock = null;
  const takeLock = async () => { try { if (navigator.wakeLock && document.visibilityState === "visible") lock = await navigator.wakeLock.request("screen"); } catch (e) {} };
  const onVisible = () => { if (AUDIO.dl === job) takeLock(); };
  document.addEventListener("visibilitychange", onVisible);
  takeLock();
  try {
    let M = null;
    try { M = await _audioFetchManifest(); } catch (e) { throw new Error(navigator.onLine === false ? "You're offline — connect and try again." : "The voice pack isn't available right now."); }
    if (!_audioCanPlay(M)) throw new Error("This browser can't play the voice files.");
    AUDIO.remote = M;
    // Keep what the user already has, plus what they ask for now.
    const want = Array.from(new Set([...audioPrefs().want, ...kinds]));
    const cache = await _audioCache();
    const todo = [];
    for (let i = 0; i < M.shards.length; i++) {
      const s = M.shards[i];
      if (!want.includes(s.k)) continue;
      if (AUDIO.bad.has(s.f) || !(await cache.match(_audioUrl(s.f)))) todo.push(s);
    }
    job.total = todo.reduce((n, s) => n + s.n, 0);
    // Room? (Cache Storage counts against the browser's quota.)
    try {
      if (navigator.storage && navigator.storage.estimate) {
        const est = await navigator.storage.estimate();
        if (est && est.quota && est.quota - (est.usage || 0) < job.total * 1.15) {
          throw new Error(`Not enough free space — need about ${audioFmtMB(job.total)}.`);
        }
      }
    } catch (e) { if (/free space/.test(e.message)) throw e; }
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}

    let next = 0;
    const worker = async () => {
      while (!job.cancelled) {
        const s = todo[next++];
        if (!s) return;
        let last = 0;
        const bytes = await _audioFetchShard(s, job, n => { job.done += n - last; last = n; _audioEmit("progress"); });
        if (job.cancelled) return;
        await cache.put(_audioUrl(s.f), new Response(bytes, { headers: { "Content-Type": "application/octet-stream" } }));
        AUDIO.bad.delete(s.f);
        _audioForgetInSw();
      }
    };
    await Promise.all(Array.from({ length: Math.min(AUDIO_PARALLEL, todo.length) }, worker));
    if (job.cancelled) throw Object.assign(new Error("Stopped"), { cancelled: true });

    // All there: switch to the new manifest, then drop shards it no longer uses.
    await cache.put(_audioUrl("manifest.json"), new Response(JSON.stringify(M), { headers: { "Content-Type": "application/json" } }));
    const keep = new Set(M.shards.map(s => _audioUrl(s.f)));
    keep.add(_audioUrl("manifest.json"));
    for (const req of await cache.keys()) if (!keep.has(req.url)) await cache.delete(req);
    AUDIO.manifest = M;
    AUDIO.have = await _audioScanHave(M);
    AUDIO.mem.clear();
    AUDIO.bad.forEach(f => { if (!keep.has(_audioUrl(f))) AUDIO.bad.delete(f); });
    audioLogTidy();
    const p = audioPrefs();
    p.want = want; p.asked = true;
    audioSavePrefs();
    if (audioReady()) { audioInstallUnlock(); _audioApplySession(); }
  } catch (e) {
    const byUser = e.cancelled || job.cancelled;       // an aborted fetch rejects too
    job.cancel();                                      // stop the other workers; nothing may continue in the background
    if (byUser) outcome = "cancelled";
    else {
      outcome = "error";
      AUDIO.error = e && e.name === "QuotaExceededError" ? "This device ran out of storage. Free some space and try again — what already downloaded is kept."
        : e instanceof TypeError ? "The connection dropped. Tap Download to carry on — what already downloaded is kept."   // fetch() failures are TypeErrors ("Load failed" on Safari)
        : (e && e.message) || "Download failed.";
    }
    // A partly finished download still lets the first words play when a
    // manifest is in place; otherwise nothing changes.
  } finally {
    document.removeEventListener("visibilitychange", onVisible);
    try { if (lock) lock.release(); } catch (e) {}
    AUDIO.dl = null;
    _audioEmit();
    setTimeout(_audioSweepSw, 1500);                   // the old worker's late copies
  }
  return outcome;
}
// One shard, streamed so the progress bar moves; size and checksum are
// checked so a captive-portal page or a cut-off download is never kept.
async function _audioFetchShard(s, job, onBytes) {
  const res = await fetch(_audioUrl(s.f), { cache: "no-store", signal: job.abort ? job.abort.signal : undefined });
  if (!res.ok) throw new Error(`Download failed (${res.status}).`);
  let buf;
  if (res.body && res.body.getReader) {
    const reader = res.body.getReader(), parts = [];
    let n = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value); n += value.length; onBytes(n);
    }
    buf = new Uint8Array(n);
    let o = 0; parts.forEach(p => { buf.set(p, o); o += p.length; });
  } else {
    buf = new Uint8Array(await res.arrayBuffer());
    onBytes(buf.length);
  }
  if (!(await _audioWhole(buf, s))) throw new Error("A voice file arrived damaged. Try again.");
  return buf;
}
// An already-installed older service worker caches every same-origin
// GET, which would store each shard a second time (and finishes doing so
// a moment after we have the bytes). Sweep those copies out of its
// caches: after each shard, again once the download ends, and at start-up.
// The current worker never touches /audio/, so this is a no-op for it.
async function _audioSweepSw() {
  try {
    for (const n of ["app-v1", "pages-v1", "cdn-v1"]) {
      if (!(await caches.has(n))) continue;
      const c = await caches.open(n);
      for (const req of await c.keys()) if (req.url.includes("/audio/")) await c.delete(req);
    }
  } catch (e) {}
}
function _audioForgetInSw() { _audioSweepSw(); }
function audioCancelDownload() { if (AUDIO.dl) AUDIO.dl.cancel(); }

async function audioRemove() {
  audioCancelDownload();
  try { await caches.delete(AUDIO_CACHE); } catch (e) {}
  AUDIO.manifest = null; AUDIO.have = new Set(); AUDIO.mem.clear(); AUDIO.bad.clear();
  const p = audioPrefs(); p.want = []; audioSavePrefs();
  audioStop();
  _audioApplySession();
  _audioEmit();
}

// ── SILENT SWITCH (iPhone) ────────────────────
// Recordings play even when the ringer switch is on silent (iOS' "playback"
// audio category, which an <audio> element gets anyway; asking for it
// explicitly keeps the app's chimes consistent with it). There is no
// setting for this: the Sound switch is the one way to silence the app.
// Only Safari has navigator.audioSession. Touched only while a pack is
// installed; otherwise the category is left on (or handed back to) "auto".
function audioSessionSupported() {
  try { return !!(navigator.audioSession && "type" in navigator.audioSession); } catch (e) { return false; }
}
function _audioApplySession() {
  if (!audioSessionSupported()) return;
  try { navigator.audioSession.type = audioReady() ? "playback" : "auto"; } catch (e) {}
}

// ── PLAYBACK ──────────────────────────────────
// iOS Safari lets an <audio> element play from a timer only after the
// same element has been started by a tap. Do that once, silently, on the
// first touch/click/key.
const _SILENT_WAV = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
function _audioEl() {
  if (!AUDIO.el) { AUDIO.el = new Audio(); AUDIO.el.preload = "auto"; }
  return AUDIO.el;
}
// Start (and at once drop) a silent clip, inside a tap.
function _audioUnlockNow() {
  AUDIO.unlocked = true;
  try {
    const el = _audioEl();
    if (el.paused && !el.src) {
      el.src = _SILENT_WAV;
      const p = el.play();
      // Only undo our own silent clip: if a real recording took the element
      // in the meantime (the first tap was also a 🔊 tap), leave it playing.
      const done = () => { if (el.src === _SILENT_WAV) { try { el.pause(); } catch (e) {} el.removeAttribute("src"); } };
      if (p && p.then) p.then(done, done); else done();
    }
  } catch (e) {}
}
function audioInstallUnlock() {
  if (AUDIO.unlockHooked || AUDIO.unlocked) return;
  AUDIO.unlockHooked = true;
  const unlock = () => {
    ["pointerdown", "touchend", "click", "keydown"].forEach(ev => window.removeEventListener(ev, unlock, true));
    _audioUnlockNow();
  };
  ["pointerdown", "touchend", "click", "keydown"].forEach(ev => window.addEventListener(ev, unlock, true));
}
function audioStop() {
  AUDIO.seq++;
  try { if (AUDIO.el) AUDIO.el.pause(); } catch (e) {}
}

function _audioShardBytes(i) {
  let p = AUDIO.mem.get(i);
  if (p) { AUDIO.mem.delete(i); AUDIO.mem.set(i, p); return p; }   // refresh LRU order
  const m = AUDIO.manifest;
  p = _audioCache().then(c => c.match(_audioUrl(m.shards[i].f))).then(r => { if (!r) throw new Error("shard missing"); return r.arrayBuffer(); });
  AUDIO.mem.set(i, p);
  p.catch(() => AUDIO.mem.delete(i));
  while (AUDIO.mem.size > AUDIO_MEM_SHARDS) AUDIO.mem.delete(AUDIO.mem.keys().next().value);
  return p;
}
// Reads ahead the shard holding what will be said once a question is
// answered, while it is being asked: on Check its bytes are in memory and
// the voice starts at once (a cold shard is read whole — up to ~10 MB, slow
// on a phone). Plays nothing, so it gives nothing away. At most two shards
// (a lesson's sentences share one), kept by the same LRU as playback.
function audioWarm(texts) {
  if (!audioReady() || !AUDIO.manifest) return;
  const seen = new Set();
  (Array.isArray(texts) ? texts : [texts]).forEach(t => {
    if (!t || seen.size >= 2) return;
    const e = audioFind(t);
    if (e && AUDIO.have.has(e[0]) && !seen.has(e[0])) { seen.add(e[0]); _audioShardBytes(e[0]).catch(() => audioHeal(e[0])); }
  });
}
// Where a text is in the pack: tries the text as given, then its clean
// display form ("die Katze, -n" → "die Katze", via formOf in games-core).
function audioFindKey(text) {
  const m = AUDIO.manifest;
  if (!m) return null;
  let k = audioKey(text);
  if (!m.idx[k] && audioBare(text) !== String(text)) return audioFindKey(audioBare(text));
  if (!m.idx[k] && typeof formOf === "function") { const f = formOf(text); if (f !== text) k = audioKey(f); }
  return m.idx[k] ? k : null;
}
function audioFind(text) { const k = audioFindKey(text); return k ? AUDIO.manifest.idx[k] : null; }
// Is its recording on this device?
function audioHas(text) { const e = audioReady() ? audioFind(text) : null; return !!e && AUDIO.have.has(e[0]); }

// Plays a recording of `text` if there is one on the device. Returns
// true when it took the request (speak() must then stay silent), false
// when the caller should use the system voice. `rate` is speak()'s rate:
// 0.85 is normal speed, 0.55 is the "🐢 Slower" button.
// opts.recordedOnly: a clip that can't be played stays silent, no system voice
// (a selection the learner made; speak() asks only when there is a recording; the ⚑
// sheet, which is about the recording) — opts.then is called all the same.
function audioSpeak(text, rate = AUDIO_NATURAL_RATE, opts = {}) {
  _audioFlagHide();                                    // the ⚑ only ever points at what was just heard
  if (!audioReady()) return false;
  const e = audioFind(text);
  if (!e) { audioNoteMiss(text); return false; }
  if (!AUDIO.have.has(e[0])) {                         // that shard isn't downloaded
    if (!_aHealAsked && audioNeedsRepair()) _audioHealSoon();   // (it should be: a repair that failed is tried again)
    return false;
  }
  if (audioBare(text) !== String(text) && !AUDIO.manifest.idx[audioKey(text)]) text = audioBare(text); // (a man's line in the usual voice)
  AUDIO.lastText = String(text).replace(/\s+/g, " ").trim();
  const then = opts && typeof opts.then === "function" ? opts.then : null;
  _audioPlayEntry(e, rate, ++AUDIO.seq, () => { if (!(opts && opts.recordedOnly)) _audioFallback(text, rate, then); else if (then) then(); }, then, opts || {});
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (err) {}
  return true;
}
// Plays one clip on the shared element. `my` is the request number: if a
// newer request has replaced it by the time the bytes are read, nothing
// happens. onFail(reason) is called, once, if the clip can't be read or
// played (reason = a DOMException name, e.g. NotAllowedError); a reason that
// can be the file's fault has it looked at (audioHeal). onEnd, if
// given, once the clip has played to its end (speakLines' next line).
// x (the player of a long recording, course-play.js): at — the second to start
// from; onPause — the sound stopped before its end (a call, the headphones).
function _audioPlayEntry(e, rate, my, onFail, onEnd, x = {}) {
  const m = AUDIO.manifest;
  const fail = why => {
    if (m === AUDIO.manifest && /^(ReadError|NotSupportedError|MediaError)$/.test(why)) audioHeal(e[0]);
    if (my === AUDIO.seq) onFail(why);
  };
  return _audioShardBytes(e[0]).then(buf => {
    if (m === AUDIO.manifest && buf.byteLength !== m.shards[e[0]].n) audioHeal(e[0]);   // (cut short: this clip may still be in it)
    if (my !== AUDIO.seq) return;                      // a newer request replaced this one
    const blob = new Blob([buf.slice(e[1], e[1] + e[2])], { type: _audioMime(m) });
    const url = URL.createObjectURL(blob);
    const el = _audioEl();
    const old = AUDIO.url; AUDIO.url = url;
    el.onended = el.onerror = el.onpause = el.onloadedmetadata = null;
    el.src = url;
    AUDIO.cur = my;                                    // (the clip in the player is this request's)
    if (old) URL.revokeObjectURL(old);
    el.preservesPitch = true; el.mozPreservesPitch = true; el.webkitPreservesPitch = true;
    el.playbackRate = Math.max(0.5, Math.min(1.25, rate / AUDIO_NATURAL_RATE));
    el.onerror = () => fail(el.error && el.error.code === 4 ? "NotSupportedError" : "MediaError");
    el.onended = () => { _audioFlagHideSoon(); if (onEnd && my === AUDIO.seq) onEnd(); };
    if (x.at > 0) { const go = () => { try { el.currentTime = x.at; } catch (err) {} }; if (el.readyState >= 1) go(); else el.onloadedmetadata = go; }
    if (x.onPause) el.onpause = () => { if (!el.ended && el.paused && my === AUDIO.seq) x.onPause(); };   // (the event comes late: ▶ again since, and it isn't one)
    const p = el.play();
    if (p && p.then) p.then(() => { if (my === AUDIO.seq && AUDIO.lastText && !x.onPause) _audioFlagShow(); }, () => {});
    // (paused before its first sound: "AbortError" — held, or already on again, not broken: not for the phone's voice)
    if (p && p.catch) return p.catch(err => { if (!(err && err.name === "AbortError")) fail((err && err.name) || "PlayError"); });
  }).catch(() => fail("ReadError"));
}
// ── A LONG RECORDING (course-play.js) ─────────
// Its clip under way: where it stands, held, carried on, at another speed. my: the request
// it was started with (AUDIO.seq) — anything else said since, and the clip isn't its any more.
function audioAt(my) { const el = AUDIO.el; return my === AUDIO.seq && my === AUDIO.cur && el && el.src ? el.currentTime || 0 : null; }
function audioHold() { try { if (AUDIO.el) AUDIO.el.pause(); } catch (e) {} }
function audioGoOn(my, onFail) {
  const el = AUDIO.el;
  if (my !== AUDIO.seq || my !== AUDIO.cur || !el || !el.src || el.ended) return false;
  const p = el.play();
  if (p && p.catch) p.catch(err => { if (my === AUDIO.seq && onFail && !(err && err.name === "AbortError")) onFail(); });
  return true;
}
function audioRateNow(rate) { if (AUDIO.el) AUDIO.el.playbackRate = Math.max(0.5, Math.min(1.25, rate / AUDIO_NATURAL_RATE)); }
// How long each text's recording lasts, in seconds (null: none on this device). Read off the
// clip itself: an Ogg file ends with its number of samples (48,000 a second), no need to decode it.
function audioLens(texts) {
  return Promise.all(texts.map(t => {
    const e = audioReady() ? audioFind(t) : null;
    if (!e || !AUDIO.have.has(e[0])) return null;
    return _audioShardBytes(e[0]).then(buf => _audioLen(new DataView(buf, e[1], e[2]))).catch(() => null);
  }));
}
function _audioLen(d) {
  const is = (i, s) => { for (let k = 0; k < s.length; k++) if (d.getUint8(i + k) !== s.charCodeAt(k)) return false; return true; };
  const n = d.byteLength;
  if (n < 60 || !is(0, "OggS")) return AUDIO.manifest && AUDIO.manifest.bitrate ? n * 8 / (AUDIO.manifest.bitrate * 1000) : null;
  let skip = 0;
  for (let i = 27; i < 60 && i + 12 <= n; i++) if (is(i, "OpusHead")) { skip = d.getUint16(i + 10, true); break; }
  for (let i = n - 14; i >= 0; i--) if (is(i, "OggS")) return Math.max(0, (d.getUint32(i + 6, true) + d.getUint32(i + 10, true) * 4294967296 - skip) / 48000);
  return null;
}
// Settings → "Hear a sample": plays one recorded word and says plainly
// whether the phone accepted it, so a new device can be checked in one tap.
function audioSample() {
  const m = AUDIO.manifest;
  const key = m && Object.keys(m.idx).find(k => AUDIO.have.has(m.idx[k][0]));
  if (!key) return;
  const toast = (i, a, b) => { if (typeof showCelebrateToast === "function") showCelebrateToast(i, a, b); };
  _audioUnlockNow();                                   // we are inside a tap
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (err) {}
  const my = ++AUDIO.seq;
  let failed = false;
  _audioPlayEntry(m.idx[key], AUDIO_NATURAL_RATE, my, why => {
    failed = true;
    toast("⚠️", "Couldn't play the recording", `${why}. The system voice will be used instead.`);
  }).then(() => {
    if (!failed && my === AUDIO.seq) toast("▶", "Sample played", "Didn't hear it? Check the volume and the silent switch.");
  });
}
// Recording failed at the last moment (evicted, blocked): system voice.
function _audioFallback(text, rate, then) {
  if (typeof speakSystem === "function") speakSystem(text, rate, then);
}

// ── THE VOICE LOG (synced) ────────────────────
// Two lists, for the next build of the pack (Settings → Account → For
// developers → "Copy voice log", pasted to Claude; synth.py --redo-file
// and extract.mjs --extra read the copy as it is):
//   • misses — phrases the app tried to say that the pack has no recording
//     for (a verb form the games made up, say). They fall back to the
//     system voice.
//   • flags — recordings that sound off (accent, cut short, wrong word),
//     flagged with what is wrong (one tap, or in your words): a small ⚑ in the
//     card's row of buttons, next to ✏️ (audioFlagBtnHtml) — at the right edge
//     for a few seconds where a screen has no such row. In a long text the player has
//     its own ⚑ (course-play.js, rpFlag): the sentence goes into the note.
// Both live in S.voiceLog, so they sync like progress (its own cloud doc,
// sync.js): flag on the phone, copy on the laptop — one list with every
// device's entries and notes. Each flagging and noting gets its own id;
// copying changes nothing. An entry leaves by itself once it's fixed
// (audioLogTidy, audioQuietSpoke): its ids are remembered ("done"), so a
// device that still has it drops it when it syncs, while anything written
// since, on any device, stays — whatever its clock says (sync-merge.js,
// syncMergeVoiceLog).
// The lists used to be kept on each device only (AUDIO_MISS, AUDIO_FLAGS
// in localStorage): migrateVoiceLog moves them in once.
let _aLogAt = 0;
// Entry times (for the order shown): rising on this device, after `after`.
function _audioLogStamp(after) {
  _aLogAt = Math.max(Date.now(), _aLogAt + 1, (after || 0) + 1);
  return _aLogAt;
}
// Each flagging / noting: its own id — its time in base 36 (so ids sort by
// age) + 8 random characters. What a copy held is remembered by these ids,
// never by time, so two devices' clocks never decide what is kept.
function _audioLogId(at) {
  let r = "";
  try { const a = new Uint32Array(2); crypto.getRandomValues(a); r = a[0].toString(36) + a[1].toString(36); } catch (e) {}
  if (r.length < 8) r += Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
  return at.toString(36) + "-" + r.slice(0, 8);
}
const _audioNotesText = f => (Array.isArray(f.ns) ? f.ns : []).map(x => x.n).join(" / ");
function _audioLogList(kind) {
  const l = typeof S === "object" && S && S.voiceLog;
  return l && typeof l === "object" && Array.isArray(l[kind]) ? l[kind] : [];
}
// Changes the log and saves it (synced). fn gets a full copy to change;
// what it leaves is put in canonical order (and entries already dealt with
// dropped) by the same rule a sync uses.
function _audioLogWrite(fn) {
  const log = syncMergeVoiceLog(S.voiceLog, null);
  fn(log);
  S.voiceLog = syncMergeVoiceLog(log, null);
  if (typeof saveState === "function") saveState();
}
// Once per device: the lists it kept on its own before the log synced.
// Saved on this device straight away (the old keys are removed only once
// the state holding them is stored); the cloud gets them with the next
// save. Also puts a log that came in from elsewhere into canonical shape.
// Called from migrate() — at start-up and after every cloud load.
function migrateVoiceLog() {
  let flags = null, misses = null, had = false;
  try { had = localStorage.getItem(AUDIO_FLAGS) !== null || localStorage.getItem(AUDIO_MISS) !== null; } catch (e) {}
  if (had) {
    try { flags = JSON.parse(localStorage.getItem(AUDIO_FLAGS) || "[]"); } catch (e) {}
    try { misses = JSON.parse(localStorage.getItem(AUDIO_MISS) || "[]"); } catch (e) {}
    const old = { flags: [], misses: [], done: [] };
    (Array.isArray(flags) ? flags : []).forEach(f => {
      if (!f || typeof f.text !== "string" || !f.text.trim()) return;
      const at = typeof f.at === "number" && f.at > 0 ? f.at : _audioLogStamp();
      const n = typeof f.note === "string" ? f.note.trim() : "", id = _audioLogId(at);
      const e = { t: f.text.trim(), at, ids: [id], ns: n ? [{ n, id }] : [] };
      if (f.v) e.v = f.v;
      old.flags.push(e);
    });
    (Array.isArray(misses) ? misses : []).forEach(t => {
      if (typeof t === "string" && t.trim()) { const at = _audioLogStamp(); old.misses.push({ t: t.trim(), at, ids: [_audioLogId(at)] }); }
    });
    if (old.flags.length || old.misses.length) S.voiceLog = syncMergeVoiceLog(S.voiceLog, old);
  }
  if (S.voiceLog !== undefined) {
    const canon = syncMergeVoiceLog(S.voiceLog, null);
    if (JSON.stringify(canon) !== JSON.stringify(S.voiceLog)) S.voiceLog = canon;
  }
  audioLogTidy();
  if (!had) return;
  try {
    if (typeof saveLocalOnly === "function") saveLocalOnly();
    else localStore(STORAGE_KEY, JSON.stringify(S));
    localStorage.removeItem(AUDIO_FLAGS);
    localStorage.removeItem(AUDIO_MISS);
  } catch (e) {}
}

// What the pack on this device has fixed leaves the log: a flagged recording
// made again since (or no longer in the pack), a phrase that now has one.
// The manifest says so: `hist` lists the pack's versions, oldest first, and
// `redo` the version (its place in hist) in which a clip was last replaced
// (pack.mjs). Each flagging carries the version it was heard in, so one of
// the NEW recording stays, and so does one from a version this pack doesn't
// know (a device ahead of this one). Run after every state load (migrate)
// and when a pack is loaded or installed; it only changes S — the next save
// takes it along, and saving here, before the cloud is read, could make an
// old copy look like the newest.
function _audioFlagFixed(t, v) {
  const m = AUDIO.manifest, hist = m && Array.isArray(m.hist) ? m.hist : [];
  const at = v ? hist.lastIndexOf(v) : -1;
  if (at < 0) return false;
  const key = audioFindKey(t);
  return key ? !!m.redo && m.redo[key] > at : at < hist.length - 1;
}
function audioLogTidy() {
  if (typeof S !== "object" || !S || !S.voiceLog || !AUDIO.manifest) return;
  const done = [];
  _audioLogList("flags").forEach(f => f.ids.forEach(id => {
    const i = id.indexOf("@");
    if (_audioFlagFixed(f.t, i > 0 ? id.slice(i + 1) : f.v)) done.push(id);
  }));
  _audioLogList("misses").forEach(e => { if (!_audioStillMissing(e.t)) done.push(...e.ids); });
  const had = new Set(_audioLogList("done"));
  if (done.some(id => !had.has(id))) S.voiceLog = syncMergeVoiceLog(S.voiceLog, { done });
}
// A phrase is still without a recording if this device's pack doesn't
// have it (a newer pack may have recorded what another device noted).
function _audioStillMissing(t) { return !AUDIO.manifest || !audioFind(t); }
function _audioOpenMisses() { return _audioLogList("misses").filter(e => _audioStillMissing(e.t)); }
function audioNoteMiss(text) {
  const t = String(text == null ? "" : text).replace(/\s+/g, " ").trim();
  if (!t || t.length > 200) return;
  if (typeof usageNoteTts === "function") usageNoteTts();
  if (_audioLogList("misses").some(e => e.t === t)) return;
  const at = _audioLogStamp();
  _audioLogWrite(log => { log.misses.push({ t, at, ids: [_audioLogId(at)] }); });
}
// A phrase the app itself marks as playable was selected (feedback.js): without a
// recording in the pack it is a real gap, noted though the selection stays silent.
function audioNoteGap(text) { if (audioReady() && !audioFind(text)) audioNoteMiss(text); }
function audioMissCount() { return _audioOpenMisses().length; }
function audioMissText() { return _audioOpenMisses().map(e => e.t).join("\n"); }

// ── PLACES THAT SAID NOTHING ──────────────────
// Every answer, anywhere — a game's hit or miss, a course or sheet-quiz
// item, a Today card, a drill, a flashcard — expects the app to say
// something within AUDIO_QUIET_MS (Sound on). When nothing is said, the
// place is noted in the voice log's third list, `quiet` ("Exercises that
// said nothing": where, how often, the last example), so a place with no
// voice shows up by itself. One entry per place; its ids (one per time,
// the newest AUDIO_QUIET_IDS kept) give the count, and it leaves once it
// speaks again (audioQuietSpoke). Places silent on purpose call audioQuietOk().
// audioExpectSay(place, ex, strong): strong comes from the exercise
// itself and names it exactly; a weak one (questEvent's "answer", every
// mode) only stands when no exercise named the answer.
const AUDIO_QUIET_MS = 1500, AUDIO_QUIET_SAME_MS = 150, AUDIO_QUIET_IDS = 20; // (= SYNC_VL_QUIET_IDS)
let _aQuiet = null, _aSaidAt = 0;
function audioSaid() { _aSaidAt = Date.now(); }
function audioExpectSay(place, ex, strong = true) {
  if (typeof ttsOn === "function" && !ttsOn()) return;
  const now = Date.now(), p = _aQuiet;
  // (the same answer told twice: a game's hit and its quest event)
  if (p && now - p.at < AUDIO_QUIET_SAME_MS) {
    if (strong && !p.strong) Object.assign(p, { place, ex, strong: true });
    return;
  }
  if (p) _audioQuietCheck();
  const me = _aQuiet = { place, ex, at: now, strong };
  setTimeout(() => { if (_aQuiet === me) _audioQuietCheck(); }, AUDIO_QUIET_MS);
}
// This answer is silent on purpose (a right swipe in True or False, your
// own writing, a "my typo" turned right): nothing is noted for it.
function audioQuietOk() {
  const now = Date.now();
  if (_aQuiet && now - _aQuiet.at < AUDIO_QUIET_SAME_MS) _aQuiet.ok = true;
  else _aQuiet = { at: now, ok: true, strong: true };
}
// Next before the answer could be said (it starts SAY_AFTER_MS after
// Check; a quick "pick, then Next" can beat it): the learner moved on, so
// the place didn't fail to speak — nothing is noted for it. (speakStop)
function audioQuietLeft() {
  const p = _aQuiet;
  if (p && !p.ok && _aSaidAt < p.at - AUDIO_QUIET_SAME_MS && Date.now() - p.at < AUDIO_QUIET_MS) p.ok = true;
}
function _audioQuietCheck() {
  const p = _aQuiet; _aQuiet = null;
  if (!p || p.ok || !p.place) return;
  if (_aSaidAt >= p.at - AUDIO_QUIET_SAME_MS) return audioQuietSpoke(p.place);
  audioNoteQuiet(p.place, p.ex);
}
// A noted place that speaks again leaves the log — once the app has been
// updated since it was last silent (a place silent only now and then isn't
// fixed by its next word). The app's date is the page's Last-Modified (when
// it was published); a server that sends none gives "now": not known.
let _aAppAt = 0;
try { const t = Date.parse(document.lastModified); if (Date.now() - t > 60000) _aAppAt = t; } catch (e) {}
function audioQuietSpoke(place) {
  const e = _audioLogList("quiet").find(q => q.t === String(place).replace(/\s+/g, " ").trim().slice(0, 120));
  // (an id starts with its time, _audioLogId: the newest is the last silence)
  if (e && Math.max(e.at || 0, ...e.ids.map(id => parseInt(id, 36) || 0)) < _aAppAt) _audioLogDone([], [], [e]);
}
function audioNoteQuiet(place, ex) {
  const t = String(place == null ? "" : place).replace(/\s+/g, " ").trim().slice(0, 120);
  if (!t) return;
  const x = String(ex == null ? "" : ex).replace(/\s+/g, " ").trim().slice(0, 80);
  const at = _audioLogStamp(), id = _audioLogId(at);
  _audioLogWrite(log => {
    if (!log.quiet) log.quiet = [];
    const e = log.quiet.find(q => q.t === t);
    if (e) { e.ids = e.ids.concat([id]).slice(-AUDIO_QUIET_IDS); if (x) { e.ex = x; e.exAt = at; } }
    else log.quiet.push(x ? { t, at, ids: [id], ex: x, exAt: at } : { t, at, ids: [id] });
  });
}
function audioQuietCount() { return _audioLogList("quiet").length; }
function audioQuietText() {
  return _audioLogList("quiet").map(e => {
    const n = (e.ids || []).length;
    return e.t + (n > 1 ? ` · ×${n}${n >= AUDIO_QUIET_IDS ? "+" : ""}` : "") + (e.ex ? ` · e.g. ${e.ex}` : "");
  }).join("\n");
}

// Flags a recording, or flags it again. The note box shows the notes it
// has (every device's, " / " between them): left as it is, or left empty,
// they stay; changed, the new text replaces them — and the old ones are
// marked edited away, so a device that still has them doesn't bring them back.
// exact (the sheet of one already flagged, which shows all of it): what it says
// now is the whole note, an empty one too.
function audioFlag(text, note, exact = false) {
  const t = String(text || "").replace(/\s+/g, " ").trim(); if (!t) return;
  const n = String(note || "").replace(/\s+/g, " ").replace(/\|/g, "/").trim().slice(0, 2000);
  const v = AUDIO.manifest && AUDIO.manifest.v;
  _audioLogWrite(log => {
    const old = log.flags.find(f => f.t === t);
    const at = _audioLogStamp(old && old.at), id = _audioLogId(at) + (v ? "@" + v : "");  // (the recording heard: audioLogTidy)
    const e = { t, at, ids: (old ? old.ids : []).concat([id]), ns: old ? old.ns.slice() : [], ov: old && old.ov ? old.ov.slice() : [] };
    if (v) e.v = v;
    if ((n || exact) && (!old || n !== _audioNotesText(old))) {
      e.ov = e.ov.concat(e.ns.map(x => x.id));   // the notes this device had, replaced
      e.ns = n ? [{ n, id }] : [];
    }
    log.flags = log.flags.filter(f => f !== old).concat([e]);
  });
}
// One more remark on the same recording (another sentence of a long line): added to the others.
function audioFlagMore(text, note) {
  const old = audioFlagNote(String(text || "").replace(/\s+/g, " ").trim());
  audioFlag(text, old && !old.split(" / ").includes(note) ? old + " / " + note : note);
}
// Flagged by mistake: its flag leaves the log, here and on the other devices.
function audioUnflag(text) { const t = String(text || "").replace(/\s+/g, " ").trim(); _audioLogDone(_audioLogList("flags").filter(f => f.t === t), []); }
function audioFlagNote(text) { const f = _audioLogList("flags").find(x => x.t === text); return f ? _audioNotesText(f) : null; }
function audioFlagCount() { return _audioLogList("flags").length; }
function audioFlagText() { return _audioLogList("flags").map(f => { const n = _audioNotesText(f); return f.t + (n ? " | " + n : ""); }).join("\n"); }
// Marks these entries dealt with — every id they hold: gone from the log
// here and, once synced, everywhere. Anything written after them (a new
// id) stays.
function _audioLogDone(flags, misses, quiet = []) {
  if (!flags.length && !misses.length && !quiet.length) return;
  _audioLogWrite(log => {
    flags.concat(misses, quiet).forEach(e => (e.ids || []).forEach(id => log.done.push(id)));
  });
}
function audioClearFlags() { _audioLogDone(_audioLogList("flags").slice(), []); }
function audioClearMisses() { _audioLogDone([], _audioLogList("misses").slice()); }

// ── ⚑ BESIDE THE WORD ─────────────────────────
// A card that has just said something has its own small ⚑ in its row of buttons
// (next to ✏️, where there is one): audioFlagBtnHtml. It names what was heard last
// — the word, then the example you tapped. Shown only when that is a recording: the
// phone's own voice can't be made again. A screen without one (a game's quick
// rounds, a sheet's sentences) keeps the small tab at the right edge, for a few seconds.
const _aT = (s, ...a) => typeof cxT === "function" ? cxT(s, ...a) : s;
const AF_ICO = `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="af-cloth" d="M6 4.5c4-2 7 2 12 0v9c-5 2-8-2-12 0z"/><path d="M6 3.5v17"/></svg>`;
const AF_PLAY = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z" fill="currentColor"/></svg>`;
const _audioOneLine = t => String(t == null ? "" : t).replace(/\s+/g, " ").trim();
function audioFlagBtnHtml(text, cls = "") {
  if (typeof audioOk === "function" && !audioOk()) return "";
  if (typeof grandmaOn === "function" && grandmaOn()) return "";   // (👵 no ✏️ there either)
  const t = _audioOneLine(text), on = audioFlagNote(t) !== null, l = _audioSlotName(on);
  return `<button type="button" class="audio-btn af-slot ${cls}${on ? " on" : ""}" data-flag="${escapeHtml(t)}" onclick="event.stopPropagation();audioFlagSheet(this.dataset.flag)" aria-label="${l}" title="${l}"${audioHas(t) ? "" : " hidden"}>${AF_ICO}</button>`;
}
function _audioSlotName(on) { return _aT(on ? "Flagged: change or remove" : "Recording sounds wrong? Flag it"); }
function _audioSlotPaint(b) {
  const t = b.dataset.flag, on = !!t && audioFlagNote(t) !== null, l = _audioSlotName(on);
  b.hidden = !audioHas(t);
  b.classList.toggle("on", on);
  b.title = l; b.setAttribute("aria-label", l);
}
// The ⚑ of the card in front of me (the last one drawn that is really there).
function _audioSlot() {
  const there = b => { for (let p = b.parentElement; p; p = p.parentElement) if (getComputedStyle(p).display === "none") return false; return b.isConnected; };
  return [...document.querySelectorAll(".af-slot")].filter(there).pop() || null;
}

let _aFlagTimer = 0;
function _audioFlagShow() {
  if (document.getElementById("audio-flag-sheet")) return;
  const slot = _audioSlot();
  if (slot) { slot.dataset.flag = AUDIO.lastText; _audioSlotPaint(slot); return; }
  let b = document.getElementById("audio-flag");
  if (!b) {
    b = document.createElement("button");
    b.id = "audio-flag"; b.className = "audio-flag"; b.type = "button";
    b.setAttribute("aria-label", "Flag this recording");
    b.title = "Recording sounds off? Flag it";
    b.textContent = "⚑";
    b.onclick = e => { e.stopPropagation(); audioFlagSheet(b.dataset.text); };
    document.body.appendChild(b);
  }
  b.dataset.text = AUDIO.lastText;
  b.classList.add("on");
  clearTimeout(_aFlagTimer);
  _aFlagTimer = setTimeout(() => b.classList.remove("on"), 9000);   // safety net if "ended" never comes
}
function _audioFlagHide() {
  const b = document.getElementById("audio-flag");
  if (b) b.classList.remove("on");
  clearTimeout(_aFlagTimer);
}
function _audioFlagHideSoon() {
  const b = document.getElementById("audio-flag");
  if (!b) return;
  clearTimeout(_aFlagTimer);
  _aFlagTimer = setTimeout(() => b.classList.remove("on"), 5000);
}

// ── WHAT IS WRONG WITH IT ─────────────────────
// The usual reasons, one tap each (several can be true), and a line for anything
// else. All of it is the flag's note, in English (the copy is for Claude):
// "accent is wrong · voice cut off · the end is swallowed".
const AUDIO_WHY = [["🗣️", "Accent is wrong"], ["✂️", "Voice cut off"], ["🔀", "Wrong word"], ["🤔", "Unclear"]].map(([ico, label]) => ({ ico, label, n: label.toLowerCase() }));
function audioWhySplit(note) {
  const on = [], rest = [];
  String(note || "").split(/ \/ | · /).map(x => x.trim()).filter(Boolean).forEach(x => {
    const w = AUDIO_WHY.find(w => w.n === x.toLowerCase());
    if (!w) rest.push(x); else if (!on.includes(w.n)) on.push(w.n);
  });
  return { on, text: rest.join(" / ") };
}
function audioWhyHtml(note = "", max = 2000) {
  const { on, text } = audioWhySplit(note), ph = _aT("Something else? Write it here…");
  return `<div class="af-why" role="group" aria-label="${_aT("What's wrong with it?")}">${AUDIO_WHY.map(w => `<button type="button" class="af-chip ${on.includes(w.n) ? "sel" : ""}" data-why="${w.n}" aria-pressed="${on.includes(w.n)}"><i aria-hidden="true">${w.ico}</i>${_aT(w.label)}</button>`).join("")}</div>
      <input class="af-note" id="af-note" type="text" maxlength="${max}" autocomplete="off" enterkeyhint="done" aria-label="${ph}" placeholder="${ph}" value="${escapeHtml(text)}">`;
}
// Its buttons, and what they say together.
function audioWhyOn(m) {
  m.querySelectorAll(".af-chip").forEach(b => { b.onclick = () => b.setAttribute("aria-pressed", b.classList.toggle("sel")); });
  return () => [...m.querySelectorAll(".af-chip.sel")].map(b => b.dataset.why).concat(m.querySelector("#af-note").value.trim()).filter(Boolean).join(" · ");
}
// The sheet takes the focus while it is open: the typing field lets go (on a phone its
// keyboard would cover it), and Space doesn't press the ⚑ behind it again. What had it —
// the field, or the ⚑ reached with the keyboard — has it back after: Enter still means Next.
function audioSheetFocus(m) {
  const el = document.activeElement, was = el && (/^(INPUT|TEXTAREA)$/.test(el.tagName) || (el.matches("button") && el.matches(":focus-visible"))) ? el : null;
  if (el && el !== document.body) el.blur();
  const s = m.firstElementChild; s.tabIndex = -1; s.focus({ preventScroll: true });
  return () => { if (was && was.isConnected && !was.disabled) try { was.focus({ preventScroll: true }); } catch (e) {} };
}
// The keys of an open sheet: Tab goes round inside it, Enter saves (unless a button in
// it has the focus: its own tap) — not one held down since the ⚑ — and Esc closes. None
// of them reaches the card underneath. A sheet taken away some other way hears nothing more.
function audioSheetKeys(m, save, done) {
  const key = e => {
    if (!m.isConnected) { off(); return; }
    e.stopPropagation();                               // typing a note must not drive the game underneath
    if (e.key === "Escape") { e.preventDefault(); done(); }
    else if (e.key === "Enter" && e.repeat) e.preventDefault();
    else if (e.key === "Enter" && !(m.contains(e.target) && e.target.tagName === "BUTTON")) { e.preventDefault(); save(); }
    else if (e.key === "Tab") {
      const all = [...m.querySelectorAll("button, input")].filter(b => !b.disabled && b.offsetParent), i = all.indexOf(document.activeElement);
      if (all.length && (e.shiftKey ? i <= 0 : i === all.length - 1)) { e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0].focus(); }
    }
  };
  const off = () => document.removeEventListener("keydown", key, true);
  document.addEventListener("keydown", key, true);
  return off;
}
// Said at once, in the middle of a session too: it answers my own tap (a celebration
// waits for the end there — games-core.js, where it used to turn up out of the blue).
function audioFlagToast(title, sub = "") {
  const show = typeof _toastNow === "function" ? _toastNow : typeof showCelebrateToast === "function" ? showCelebrateToast : null;
  if (show) show("⚑", title, sub);
}
function audioFlagSheet(text) {
  if (!text || document.getElementById("audio-flag-sheet")) return;  // (tapped again and again: the one that is open)
  if (typeof rpFlagLine === "function" && rpFlagLine(text)) return;   // (a long one: which sentence? course-play.js)
  _audioFlagHide();
  const prev = audioFlagNote(text), m = document.createElement("div"), $ = s => m.querySelector(s);
  m.className = "modal-overlay"; m.id = "audio-flag-sheet";
  m.innerHTML = `<div class="modal-sheet confirm-sheet af-sheet" role="dialog" aria-modal="true" aria-labelledby="af-title">
      <div class="modal-title" id="af-title">${_aT("What's wrong with this recording?")}</div>
      <div class="af-phrase"><button type="button" class="af-play" id="af-play" aria-label="${_aT("Play it again")}">${AF_PLAY}</button><span>${escapeHtml(audioBare(text))}</span></div>
      ${audioWhyHtml(prev || "")}
      ${prev !== null ? `<button type="button" class="tc-link af-off" id="af-off">${_aT("It sounds fine: remove the flag")}</button>` : ""}
      <div class="modal-actions">
        <button class="modal-btn secondary" id="af-no">${_aT("Cancel")}</button>
        <button class="modal-btn primary" id="af-yes">${_aT(prev !== null ? "Update" : "Flag")}</button>
      </div></div>`;
  const done = () => { off(); m.remove(); audioStop(); document.querySelectorAll(".af-slot").forEach(_audioSlotPaint); back(); };
  const save = () => {
    if (!m.isConnected) return;                        // (tapped twice: flagged once)
    audioFlag(text, why(), prev !== null); done();
    audioFlagToast(_aT("Flagged"), _aT(audioLogNearlyFull() ? "The log is nearly full: copy it (Settings → Account)" : "Copy the list on any device: Settings → Account"));
  };
  m.onclick = e => { if (e.target === m) done(); };
  document.body.appendChild(m);
  const back = audioSheetFocus(m), off = audioSheetKeys(m, save, done), why = audioWhyOn(m);
  $("#af-no").onclick = done;
  $("#af-yes").onclick = save;
  if (prev !== null) $("#af-off").onclick = () => { if (!m.isConnected) return; audioUnflag(text); done(); audioFlagToast(_aT("Flag removed")); };
  // heard again at once: that is what the question is about
  const play = () => { _audioUnlockNow(); const b = $("#af-play"); b.classList.add("on"); if (!audioFind(text) || !audioSpeak(text, AUDIO_NATURAL_RATE, { recordedOnly: true, then: () => b.classList.remove("on") })) b.classList.remove("on"); };
  $("#af-play").onclick = play;
  play();
}

// ── THE FIRST-LAUNCH OFFER ────────────────────
// Once per language, after the update that brings voices: ask. Never
// while another sheet is open, never offline, never twice. "Not now" is
// remembered; Settings → Sound & voice has the same download.
function audioMaybeOffer() {
  const p = audioPrefs();
  if (p.asked || !AUDIO.remote || AUDIO.manifest || AUDIO.dl) return;
  if (typeof grandmaOn === "function" && grandmaOn()) return; // (👵 no questions on opening: a row in its Settings)
  const tryOpen = (left) => {
    if (audioPrefs().asked || AUDIO.manifest || AUDIO.dl) return;
    const busy = document.querySelector("body > .modal-overlay") ||
      (document.getElementById("settings-panel") && document.getElementById("settings-panel").style.display === "block");
    if (busy) { if (left > 0) setTimeout(() => tryOpen(left - 1), 4000); return; }
    p.asked = true; audioSavePrefs();
    audioOfferSheet();
  };
  setTimeout(() => tryOpen(5), 1800);
}
function audioOfferSheet() {
  const m = AUDIO.remote;
  if (!m) return;
  const all = audioBytes(m, ["w", "s"]), words = audioBytes(m, ["w"]);
  const lang = WORD_KEY === "fr" ? "French" : "German";
  const old = document.getElementById("audio-offer"); if (old) old.remove();
  const el = document.createElement("div");
  el.className = "modal-overlay"; el.id = "audio-offer";
  el.innerHTML = `<div class="modal-sheet audio-sheet" role="dialog" aria-modal="true" aria-labelledby="ao-title">
    <div class="modal-title" id="ao-title">🔊 Natural ${lang} voices</div>
    <div class="modal-sub">Every word and example sentence was recorded with a natural voice, so you hear a real accent instead of the phone's robot voice. Download once, then it works offline.</div>
    <div class="audio-offer-btns">
      <button class="modal-btn primary" id="ao-all">Download everything · ${audioFmtMB(all)}</button>
      ${words < all ? `<button class="modal-btn secondary" id="ao-words">Words only · ${audioFmtMB(words)}</button>` : ""}
      <button class="modal-btn secondary" id="ao-no">Not now</button>
    </div>
    <div class="audio-offer-note">Best on Wi-Fi. You can change your mind any time in Settings → Sound &amp; voice.</div>
  </div>`;
  const close = () => { document.removeEventListener("keydown", key, true); el.remove(); };
  const key = e => { if (e.key === "Escape") { e.preventDefault(); close(); } };
  document.addEventListener("keydown", key, true);
  el.onclick = e => { if (e.target === el) close(); };
  document.body.appendChild(el);
  el.querySelector("#ao-all").onclick = () => { close(); audioDownloadWithPill(["w", "s"]); };
  const w = el.querySelector("#ao-words"); if (w) w.onclick = () => { close(); audioDownloadWithPill(["w"]); };
  el.querySelector("#ao-no").onclick = close;
  setTimeout(() => { const b = el.querySelector("#ao-all"); if (b) b.focus(); }, 50);
}

// A big update (or a big repair) waits for a tap: a small banner at the
// bottom says so, with the button. "Later" hides it until the next pack
// is published; Settings → Sound & voice keeps its Update button.
function audioUpdateBanner(kinds, bytes) {
  const v = AUDIO.remote ? AUDIO.remote.v : "";
  if (AUDIO.dl || audioPrefs().later === v || document.getElementById("audio-update")) return;
  const el = document.createElement("div");
  el.id = "audio-update"; el.className = "audio-pill audio-update";
  el.setAttribute("role", "status");
  const fresh = AUDIO.manifest && AUDIO.manifest.v !== v;
  el.innerHTML = `<span>🔊 ${fresh ? "New voice recordings" : "Voice files to repair"} · ${audioFmtMB(bytes)}</span>` +
    `<button class="audio-update-go">${fresh ? "Download" : "Repair"}</button>` +
    `<button class="audio-pill-x" aria-label="Later">✕</button>`;
  el.querySelector(".audio-update-go").onclick = () => { el.remove(); audioDownloadWithPill(kinds); };
  el.querySelector(".audio-pill-x").onclick = () => { el.remove(); audioPrefs().later = v; audioSavePrefs(); };
  document.body.appendChild(el);
}

// Start a download and show a small progress pill at the bottom until
// it ends (the Settings page shows the same progress).
function audioDownloadWithPill(kinds) {
  if (AUDIO.dl) return;                                // already running: its pill and toast stay
  const ub = document.getElementById("audio-update"); if (ub) ub.remove();
  audioPill(true);
  audioDownload(kinds).then(outcome => {
    audioPill(false);
    if (typeof showCelebrateToast !== "function") return;
    if (outcome === "error") showCelebrateToast("⚠️", "Voices not downloaded", AUDIO.error);
    else if (outcome === "done") showCelebrateToast("🔊", "Natural voices ready", "They work offline now");
  });
}
let _audioPillOff = null;
function audioPill(on) {
  let pill = document.getElementById("audio-pill");
  if (!on) { if (pill) pill.remove(); if (_audioPillOff) { _audioPillOff(); _audioPillOff = null; } return; }
  if (!pill) {
    pill = document.createElement("div");
    pill.id = "audio-pill"; pill.className = "audio-pill";
    document.body.appendChild(pill);
  }
  const paint = () => {
    const j = AUDIO.dl;
    if (!j) return;
    const pct = _audioPct(j);
    pill.innerHTML = `<span>🔊 Downloading… ${pct}%</span><span class="audio-pill-bar"><i style="width:${pct}%"></i></span><button class="audio-pill-x" aria-label="Stop downloading" onclick="audioCancelDownload()">✕</button>`;
  };
  paint();
  if (_audioPillOff) _audioPillOff();
  _audioPillOff = audioOnChange(paint);
}

// ── SETTINGS ROWS (Sound & voice page) ────────
function _audioPct(j) { return j.total ? Math.min(100, Math.round(j.done / j.total * 100)) : 0; }
function _audioProgressText(j) { return `Downloading… ${_audioPct(j)}% (${audioFmtMB(j.done)} of ${audioFmtMB(j.total)}). Keep the app open.`; }
function audioSettingsHtml() {
  if (!AUDIO.ready || !audioSupported()) return "";
  const p = audioPrefs(), m = AUDIO.manifest, r = AUDIO.remote;
  if (!r) audioRefreshRemote();                        // maybe it is published and we just didn't know
  if (!m && !r && !AUDIO.dl) return "";                // nothing published yet: stay out of the way
  const lang = WORD_KEY === "fr" ? "French" : "German";
  const kinds = audioInstalledKinds();
  const pack = r || m;
  const allB = audioBytes(pack, ["w", "s"]), wordsB = audioBytes(pack, ["w"]);
  const j = AUDIO.dl;
  let status, buttons = "";
  if (j) {
    status = _audioProgressText(j);
    buttons = `<button class="set-seg-btn" onclick="audioCancelDownload()">Stop</button>`;
  } else if (!kinds.length) {
    status = `Not on this device. Recorded words and sentences sound far more natural than the phone's voice, and work offline.`;
    buttons = `<button class="set-seg-btn on" onclick="audioDownloadWithPill(['w','s'])">Download all · ${audioFmtMB(allB)}</button>` +
      (wordsB < allB ? `<button class="set-seg-btn" onclick="audioDownloadWithPill(['w'])">Words only · ${audioFmtMB(wordsB)}</button>` : "");
  } else {
    const have = kinds.includes("s") ? "words and sentences" : "words only";
    status = `On this device — ${have}, works offline.`;
    if (audioNeedsRepair()) status = `Some files are missing or damaged on this device.`;
    if (audioUpdateAvailable()) status = `A newer recording is available.`;
    const fix = audioNeedsRepair() ? `<button class="set-seg-btn on" onclick="audioDownloadWithPill(${_audioKindsJs(p.want)})">Repair</button>` : "";
    const upd = audioUpdateAvailable() ? `<button class="set-seg-btn on" onclick="audioDownloadWithPill(${_audioKindsJs(p.want.length ? p.want : kinds)})">Update</button>` : "";
    const more = !kinds.includes("s") && r && audioCount(r, "s") ? `<button class="set-seg-btn" onclick="audioDownloadWithPill(['w','s'])">Add sentences · ${audioFmtMB(audioBytes(r, ["s"]))}</button>` : "";
    buttons = upd + fix + more + `<button class="set-seg-btn" onclick="audioSample()">▶ Hear a sample</button><button class="set-seg-btn" onclick="audioRemoveConfirm()">Remove</button>`;
  }
  const err = AUDIO.error && !j ? `<div class="set-choice-sub audio-err">⚠️ ${escapeHtml(AUDIO.error)}</div>` : "";
  return `
    <div class="set-group-title">Natural ${lang} voice</div>
    <div class="set-choice">
      <div class="set-choice-head"><span class="set-icon">⬇️</span><span class="set-label">Voice pack</span></div>
      <div class="set-choice-sub" id="audio-status">${status}</div>
      ${j ? `<div class="audio-bar"><i id="audio-bar-fill" style="width:${_audioPct(j)}%"></i></div>` : ""}
      <div class="set-seg audio-seg">${buttons}</div>
      ${err}
    </div>`;
}
// For developers (Account & data): one tap copies everything waiting for
// Claude — the voice log (flagged recordings, missing phrases, silent
// places) and the learner's word edits. Copying changes nothing: an entry
// leaves by itself once it's fixed (audioLogTidy, audioQuietSpoke), a word
// edit once the deck files carry it (applyWordEdits).
function _audioLogCounts() {
  if (!AUDIO.ready || !audioSupported()) return { flags: 0, misses: 0, quiet: 0, n: 0 };
  const flags = audioFlagCount(), misses = audioInstalledKinds().length ? audioMissCount() : 0, quiet = audioQuietCount();
  return { flags, misses, quiet, n: flags + misses + quiet };
}
function _audioEditCount() { return typeof wordEditCount === "function" ? wordEditCount() : 0; }
function audioClaudeRowHtml() {
  const { flags, misses, quiet, n } = _audioLogCounts(), edits = _audioEditCount();
  if (!(n + edits)) return "";
  const what = [n ? "voice log" : "", edits ? "word edits" : ""].filter(Boolean).join(" & ");
  const parts = [flags ? `${flags} flagged` : "", misses ? `${misses} without a recording` : "", quiet ? `${quiet} ${quiet === 1 ? "place" : "places"} that said nothing` : "", edits ? `${edits} word ${edits === 1 ? "edit" : "edits"}` : ""];
  const full = n && audioLogNearlyFull() ? " The log is nearly full: copy it now." : "";
  return setNavHtml("📝", `Copy ${what} · ${n + edits}`, parts.filter(Boolean).join(", ") + ". Paste it to Claude." + full, "audioCopyForClaude()");
}
function audioLogNearlyFull() { return syncVoiceLogFill(S.voiceLog) >= AUDIO_LOG_WARN; }
// ["w","s"] as a JS literal that is safe inside a double-quoted onclick.
function _audioKindsJs(kinds) { return "[" + kinds.map(k => `'${k}'`).join(",") + "]"; }
async function audioRemoveConfirm() {
  const ok = await appConfirm({ title: "Remove the natural voices?", body: "This frees the space. You can download them again any time.", ok: "Remove", cancel: "Keep", danger: true });
  if (ok) { await audioRemove(); if (typeof renderSettingsPanel === "function") renderSettingsPanel(); }
}
// One list for Claude: recordings flagged with ⚑ and phrases that had no
// recording. If the clipboard is refused, the text is shown to copy by hand.
function audioLogText() {
  const lang = WORD_KEY === "fr" ? "French" : "German";
  const out = [`Voice log (${lang}${AUDIO.manifest ? ", pack " + AUDIO.manifest.v : ""}):`];
  if (audioFlagCount()) out.push("Flagged recordings:", audioFlagText());
  if (audioMissCount()) out.push("Phrases without a recording:", audioMissText());
  if (audioQuietCount()) out.push("Exercises that said nothing:", audioQuietText());
  return out.join("\n");
}
// The voice log (when it has anything), then the word edits (when there
// are any), a blank line between. synth.py and extract.mjs read such a copy
// as it is: they stop at the "WORD EDITS" line.
function audioClaudeText() {
  return [_audioLogCounts().n ? audioLogText() : "", _audioEditCount() ? buildWordEditsExport().trim() : ""].filter(Boolean).join("\n\n");
}
function audioCopyForClaude() {
  const text = audioClaudeText();
  if (!text) return;
  const ok = () => { if (typeof showCelebrateToast === "function") showCelebrateToast("📝", "Copied", "Paste it to Claude"); };
  try { navigator.clipboard.writeText(text).then(ok, () => prompt("Copy this list:", text)); } catch (e) { prompt("Copy this list:", text); }
}
// Keep the open Settings page in step with a running download: numbers
// are painted in place (re-rendering would swallow a tap on "Stop").
audioOnChange(kind => {
  if (typeof gmSettingsLive === "function" && gmSettingsLive()) { // 👵 (its own Settings screen)
    const bar = document.getElementById("audio-bar-fill");
    if (kind === "progress" && AUDIO.dl && bar) bar.style.width = _audioPct(AUDIO.dl) + "%"; else renderSettingsPanel();
    return;
  }
  const sp = document.getElementById("settings-panel");
  if (!sp || sp.style.display !== "block" || typeof settingsPage === "undefined" || settingsPage !== "sound") return;
  if (kind === "progress" && AUDIO.dl) {
    const st = document.getElementById("audio-status"), bar = document.getElementById("audio-bar-fill");
    if (st) st.textContent = _audioProgressText(AUDIO.dl);
    if (bar) bar.style.width = _audioPct(AUDIO.dl) + "%";
    return;
  }
  if (typeof renderSettingsPanel === "function") {
    const sheet = sp.querySelector(".settings-sheet"), y = sheet ? sheet.scrollTop : 0;
    renderSettingsPanel();
    const s2 = sp.querySelector(".settings-sheet"); if (s2) s2.scrollTop = y;
  }
});
