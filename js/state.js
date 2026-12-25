// ── STATE ─────────────────────────────────────
let S = loadState();
let selectedIds = new Set();
let openGroups  = new Set();
let activeMode    = "drill";
let drillSubMode  = "classic"; // 'classic' | 'focus' | 'refresh'
let timerSubMode  = "classic"; // 'classic' | 'focus'
// Sound switches live on this device (a phone and a laptop can differ).
// One "Sound" switch covers both words read aloud and the answer /
// game sounds (they are always on or off together, on by default);
// vibration has its own. "Mute until tomorrow" (quietActive, path.js)
// silences everything for the day without touching them.
const SOUND = loadSoundPrefs();
function loadSoundPrefs() {
  let p = null;
  try { p = JSON.parse(localStorage.getItem("gv_sound") || "null"); } catch (e) {}
  // v2: speech and sound effects became one switch, on for everyone
  // once (older saves could have one on and the other off).
  if (!p || typeof p !== "object" || p.v !== 2) {
    p = { tts: true, sfx: true, vibe: !(p && p.vibe === false), v: 2 };
    try { localStorage.setItem("gv_sound", JSON.stringify(p)); } catch (e) {}
  }
  const on = p.tts !== false && p.sfx !== false;
  return { tts: on, sfx: on, vibe: p.vibe !== false, v: 2 };
}
// k: "sound" (speech + sound effects together) or "vibe". The old keys
// "tts" / "sfx" also switch both.
function setSoundPref(k, v) {
  v = !!v;
  if (k === "vibe") SOUND.vibe = v; else { SOUND.tts = v; SOUND.sfx = v; }
  try { localStorage.setItem("gv_sound", JSON.stringify(SOUND)); } catch (e) {}
  if (k !== "vibe" && !v) {
    if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {}
    if (typeof audioStop === "function") audioStop();
  }
  if (typeof logEvent === "function") logEvent("setting", { k: "sound_" + (k === "vibe" ? "vibe" : "sound"), v });
}
let activeWords = [];
let currentWord = null;
let answered    = false;
let targetVoice = null;

let sessionCorrect = 0;
let sessionConsecutive = 0;

let timerTotal = 0, timerLeft = 0, timerInterval = null;
let timerQueue = [], timerCorrect = 0, timerWrong = 0, timerWordsDone = 0;
let timerFinished = false, timerPaused = false;
let timerWordCount = 10, timerExpEarned = 0;
let stagedDeckId = null, stagedCount = 0;

let learnQueue = [], learnIndex = 0;

let voiceRecognition = null;
let voiceActive = false;
let voiceSilenceTimer = null;
let voiceSessionRunning = false;
let voiceEnabled = false;

// ── VOICE PARAMETERS ─────────────────────────
const VOICE_PARAMS = {
  silenceTimeout:  5000,
  correctShowTime: 1500,
  wrongShowTime:   2500,
  minConfidence:   0.35,
  skipPhrases:   ["skip","i don't know","keine ahnung","weiter","pass","je sais pas","passer"],
  repeatPhrases: ["again","repeat","nochmal","wiederholen","encore","répéter"],
};

// ── PERSISTENCE ──────────────────────────────
function loadState() {
  try {
    const r = localStorage.getItem(APP_CONFIG.storageKey);
    const st = r && JSON.parse(localUnpack(r));
    if (st && typeof st === "object" && !Array.isArray(st)) return st;
  } catch(e) {}
  // No copy here, or an unreadable one: what the sync record says this copy
  // holds is no longer true. Kept, it had the app take the cloud as already
  // here and send the empty copy over it (24 Dec 2026, sim "damaged"). Without
  // it this is a new device: the cloud comes down whole first.
  try { localStorage.removeItem(APP_CONFIG.storageKey + "_sync"); } catch(e) {}
  return { words:{}, exp:0, badges:[], unlocked:{}, loginDates:[], totalCorrect:0, lastLoginDate:"", savedAt:0 };
}
// ── THE COPY ON THE PHONE, PACKED (24 Dec 2026) ──
// A site has about 5 MB on a phone for both apps together, and a character
// may count as two bytes: a year of one app is 3.5–4 million characters. Past
// LOCAL_PACK_FROM the copy is stored packed (about an eighth of its size);
// under it, as always, plain JSON. Only this device's storage: the cloud, S
// and the backup file never see it. The format: "~Z1:<bytes>:<check>:" and an
// LZ4 block, 15 bits a character (no lone surrogates). A copy is only stored
// packed after reading it back equal (localPack returns "" otherwise).
// (function declarations with no top-level const: loadState runs on line 2)
function localPackFrom() { return 600000; }
function localCheck(b) { let h = 2166136261; for (let i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 16777619); return h >>> 0; }
function localPack(json) {
  const src = new TextEncoder().encode(json), n = src.length, out = new Uint8Array(n + Math.ceil(n / 200) + 32), seen = new Int32Array(65536).fill(-1);
  let o = 0, from = 0, i = 0;
  const len = x => { while (x >= 255) { out[o++] = 255; x -= 255; } out[o++] = x; };
  const put = (upTo, off, match) => {
    const lit = upTo - from, m = match - 4;
    out[o++] = (lit < 15 ? lit : 15) << 4 | (match ? (m < 15 ? m : 15) : 0);
    if (lit >= 15) len(lit - 15);
    out.set(src.subarray(from, upTo), o); o += lit;
    if (match) { out[o++] = off & 255; out[o++] = off >> 8; if (m >= 15) len(m - 15); }
  };
  while (i + 4 <= n) {
    const v = src[i] | src[i + 1] << 8 | src[i + 2] << 16 | src[i + 3] << 24, h = Math.imul(v, 2654435761) >>> 16, at = seen[h];
    seen[h] = i;
    if (at >= 0 && i - at < 65536 && src[at] === src[i] && src[at + 1] === src[i + 1] && src[at + 2] === src[i + 2] && src[at + 3] === src[i + 3]) {
      let m = 4; while (i + m < n && src[at + m] === src[i + m]) m++;
      put(i, i - at, m); i += m; from = i;
    } else i++;
  }
  put(n, 0, 0);
  const chars = new Uint16Array(Math.ceil(o * 8 / 15)); let c = 0, bits = 0, acc = 0;
  for (let k = 0; k < o; k++) { acc = acc << 8 | out[k]; bits += 8; if (bits >= 15) { bits -= 15; chars[c++] = (acc >> bits & 32767) + 32; acc &= (1 << bits) - 1; } }
  if (bits) chars[c++] = (acc << 15 - bits & 32767) + 32;
  let txt = `~Z1:${n}:${localCheck(src)}:`;
  for (let k = 0; k < c; k += 8192) txt += String.fromCharCode.apply(null, chars.subarray(k, Math.min(c, k + 8192)));
  try { return localUnpack(txt) === json ? txt : ""; } catch (e) { return ""; }
}
// What's stored → the JSON (a plain copy comes back as it is; a damaged one throws).
function localUnpack(txt) {
  const h = /^~Z1:(\d+):(\d+):/.exec(txt.slice(0, 40));
  if (!h) return txt;
  const n = +h[1], out = new Uint8Array(n);
  let p = h[0].length, bits = 0, acc = 0, o = 0;
  const next = () => {
    if (bits < 8) { if (p >= txt.length) throw new Error("packed copy cut short"); acc = (acc & (1 << bits) - 1) << 15 | txt.charCodeAt(p++) - 32; bits += 15; }
    bits -= 8; return acc >> bits & 255;
  };
  const more = x => { if (x === 15) { let b; do { b = next(); x += b; } while (b === 255); } return x; };
  while (true) {
    const t = next(), lit = more(t >> 4);
    if (o + lit > n) throw new Error("packed copy damaged");
    for (let k = 0; k < lit; k++) out[o++] = next();
    if (o >= n) break;
    const off = next() | next() << 8, m = more(t & 15) + 4;
    if (!off || off > o || o + m > n) throw new Error("packed copy damaged");
    for (let k = 0; k < m; k++, o++) out[o] = out[o - off];
  }
  if (localCheck(out) !== +h[2]) throw new Error("packed copy damaged");
  return new TextDecoder().decode(out);
}
// Stores this device's copy: packed when it's big or when the plain one
// doesn't fit. (→ throws only when neither fits)
function localStore(key, json) {
  const big = json.length > localPackFrom() && localPack(json);
  if (big) return localStorage.setItem(key, big);
  try { localStorage.setItem(key, json); }
  catch (e) { const z = localPack(json); if (!z) throw e; localStorage.setItem(key, z); }
}
function saveState() {
  saveToCloud(); // stamps savedAt, writes localStorage, debounces Firestore
}
function migrate() {
  if (!S.words)         S.words = {};
  if (!S.exp)           S.exp = 0;
  if (!S.badges)        S.badges = [];
  if (!S.unlocked)      S.unlocked = {};
  if (!S.loginDates)    S.loginDates = [];
  if (!S.totalCorrect)  S.totalCorrect = 0;
  if (!S.lastLoginDate) S.lastLoginDate = "";
  if (!S.drillMilestonesDate)    S.drillMilestonesDate = "";
  if (!S.drillCorrectToday)      S.drillCorrectToday = 0;
  if (!S.drillMilestonesClaimed) S.drillMilestonesClaimed = [];
  if (S.drillMilestonesDate !== todayISO()) {
    S.drillMilestonesDate = todayISO();
    S.drillCorrectToday = 0;
    S.drillMilestonesClaimed = [];
  }
  Object.keys(S.words).forEach(key => {
    const ws = S.words[key];
    if (ws.lastAnsweredAt === undefined) ws.lastAnsweredAt = null;
    if (!ws.mastered && (ws.streak >= 6 || ws.displayStreak >= 6)) ws.mastered = true;
    if (ws.displayStreak === undefined) ws.displayStreak = ws.streak;
    if (!ws.anki) ws.anki = freshAnki();
    else ws.anki = migrateAnkiState(ws.anki); // old day-based SM-2 → Anki schema
  });
  S.loginDates = [...new Set(S.loginDates)].sort();
  S.badges = [...new Set(S.badges)];
  if (!S.wordEdits)             S.wordEdits = {};
  migrateCardMoves();
  if (!GOAL_OPTIONS.includes(S.dailyGoal)) {
    // Adopt the pre-sync localStorage goal once, then live in S (synced).
    const legacy = parseInt(localStorage.getItem('gv_daily_goal'), 10);
    S.dailyGoal = GOAL_OPTIONS.includes(legacy) ? legacy : 20;
  }
  if (!S.goalDates) S.goalDates = [];
  if (!S.achLevels)             S.achLevels = {};
  if (!S.bestCombo)             S.bestCombo = 0;
  if (!S.bestDayCorrect)        S.bestDayCorrect = 0;
  if (!S.timerWins)             S.timerWins = 0;
  if (!S.perfectTimerWins)      S.perfectTimerWins = 0;
  if (!S.bestTimerSecondsLeft)  S.bestTimerSecondsLeft = 0;
  if (!S.ankiSessions)          S.ankiSessions = 0;
  if (!ANKI.NEW_PER_DAY_OPTIONS.includes(S.ankiNewPerDay)) S.ankiNewPerDay = ANKI.NEW_PER_DAY_DEFAULT;
  if (S.ankiNewPaused === undefined) S.ankiNewPaused = false;
  migratePrefs();
  migrateGames();
  migratePath();
  if (typeof migrateQuests === "function") migrateQuests();
  if (typeof migrateVerb === "function") migrateVerb(); // the verb track (both apps)
  if (typeof migrateCourse === "function") migrateCourse(); // the course (both apps)
  if (typeof placeSweep === "function") placeSweep(); // a placement taken back: nothing of it returns (both apps)
  if (typeof migrateUsage === "function") migrateUsage();
  // The voice log (audio.js): its old per-device lists moved in, once.
  if (typeof migrateVoiceLog === "function") migrateVoiceLog();
  // Review dates set in another time zone (or by a device in one) move to
  // the start of their day here (srs.js, REVIEW DATES AFTER A TIME-ZONE CHANGE).
  if (typeof dueRealign === "function") dueRealign();
  // Re-apply user word-text overrides after every state load — migrate()
  // runs both at startup and after a cloud sync replaces S.
  if (typeof applyWordEdits === "function") applyWordEdits();
  // Auto-pause new Anki words after a long absence (3+ missed days).
  if (typeof checkAnkiAutoPause === "function") checkAnkiAutoPause();
}

// Cards that moved to another deck in the deck files. Progress is kept
// by "deckId_idx", so a moved card's record (and its text edit) follows
// it to its new key. A copy of the old key that comes back through sync
// is folded in the same way: the record studied last wins.
const CARD_MOVES = typeof WORD_KEY !== "undefined" && WORD_KEY === "de" ? {
  // Not verb forms — words and phrases, now in the decks they belong to.
  b1_plusquamperfekt_11: "b1_nebensaetze_20", b1_plusquamperfekt_12: "b1_nebensaetze_21", b1_plusquamperfekt_13: "b1_nebensaetze_22",
  b1_konjunktiv2_27: "b1_nebensaetze_23", b1_passiv_14: "b1_shopping_38", b1_passiv_15: "b1_housing_50",
  b1_passiv_16: "b1_function_90", b1_passiv_17: "b1_function_91", b1_passiv_18: "b1_people_57",
} : {};
function migrateCardMoves() {
  Object.entries(CARD_MOVES).forEach(([from, to]) => {
    const old = S.words[from];
    if (old) {
      const cur = S.words[to];
      if (!cur || (old.lastAnsweredAt || 0) > (cur.lastAnsweredAt || 0)) S.words[to] = old;
      delete S.words[from];
    }
    if (S.wordEdits[from]) {
      if (!S.wordEdits[to]) S.wordEdits[to] = S.wordEdits[from];
      delete S.wordEdits[from];
    }
  });
}

// Ways of using the app, all off by default and synced:
//   grandma — the simple app: five plain tabs, one goal a day (grandma.js)
//   speak   — "Speak, don't spell": recall is said aloud and self-graded
//   classic — the Library (pick decks yourself) under the Today card
function migratePrefs() {
  if (!S.prefs || typeof S.prefs !== "object") S.prefs = {};
  S.prefs.grandma = !!S.prefs.grandma;
  S.prefs.speak = !!S.prefs.speak;
  S.prefs.classic = !!S.prefs.classic && !S.prefs.grandma;
  applyPrefClasses();
}
function grandmaOn() { return !!(S.prefs && S.prefs.grandma); }
function speakOn() { return !!(S.prefs && S.prefs.speak); }
function classicOn() { return !!(S.prefs && S.prefs.classic) && !grandmaOn(); }
function applyPrefClasses() {
  if (!document.body) return;
  document.body.classList.toggle("grandma", grandmaOn());
  document.body.classList.toggle("speak-mode", speakOn());
  document.body.classList.toggle("classic", classicOn());
}

// Minigame records (see games-core.js). Lives in the synced meta doc,
// so it holds only small aggregates — never per-word data.
function migrateGames() {
  if (!S.games || typeof S.games !== "object") S.games = {};
  const G = S.games;
  ["best", "stars", "plays"].forEach(k => { if (!G[k] || typeof G[k] !== "object") G[k] = {}; });
  if (!G.totalPlays)       G.totalPlays = 0;
  if (!G.bossesDefeated)   G.bossesDefeated = 0;
  if (!G.bestGenderStreak) G.bestGenderStreak = 0;
  if (!Array.isArray(G.pool)) G.pool = null;          // null = all known words
  if (G.surprise === undefined) G.surprise = true;    // bonus rounds in Drill
  if (!G.daily || typeof G.daily !== "object") G.daily = {};
  if (typeof G.daily.date !== "string") G.daily.date = "";
  if (!Array.isArray(G.daily.done)) G.daily.done = [];
  if (!Array.isArray(G.daily.completedDates)) G.daily.completedDates = [];
  if (!Array.isArray(G.daily.ids)) G.daily.ids = [];
  // Ranks (🥉→💎): stars and bests per rank. Old single-level records
  // become Bronze; a 3★ Bronze game starts with Silver unlocked.
  ["rank", "rankStars", "rankBest", "twistBest", "lastPlayed"].forEach(k => { if (!G[k] || typeof G[k] !== "object") G[k] = {}; });
  Object.keys(G.stars).forEach(id => {
    if (!G.rankStars[id]) G.rankStars[id] = [G.stars[id] || 0, 0, 0, 0, 0];
    if (G.rank[id] === undefined) G.rank[id] = (G.stars[id] || 0) >= 3 ? 1 : 0;
  });
  Object.keys(G.best).forEach(id => { if (!G.rankBest[id]) G.rankBest[id] = [G.best[id]]; });
  if (G.twists === undefined) G.twists = true;
  if (!G.bestiary || typeof G.bestiary !== "object") G.bestiary = {};
  if (!G.world || typeof G.world !== "object") G.world = {};
  if (!G.collect || typeof G.collect !== "object") G.collect = { g: 0, p: 0 };
  // Grammar practice records (never touch word stages, never shown as
  // progress): case accuracy, verb forms per verb × tense (they steer
  // Conjugation Slots), and recent mix-ups used as distractors.
  if (!G.cases || typeof G.cases !== "object") G.cases = {};
  if (!G.vf || typeof G.vf !== "object") G.vf = {};
  // Verb Thread / Timeline Drop: per tense [right, asked] (verb-lab.js).
  if (!G.vt || typeof G.vt !== "object") G.vt = {};
  if (!G.tl || typeof G.tl !== "object") G.tl = {};
  if (!G.confuse || typeof G.confuse !== "object") G.confuse = {};
  if (S.gameCorrectToday === undefined) S.gameCorrectToday = 0;
  if (S.gameCorrectDate === undefined)  S.gameCorrectDate = "";
}

// ── PATH MIGRATION ────────────────────────────
// One-time conversion of the old mastery model (Wilson score, Mastery+
// for 21 days) into word stages. Idempotent: only records without `st`
// are touched, and every choice is derived from the record itself plus
// a hash of its key, so two devices (or a cloud load) agree.
function legacyMastered(ws) {
  if (ws.mastered) return true;
  const total = (ws.correct || 0) + (ws.wrong || 0);
  if ((ws.streak || 0) >= 6) return true;
  return total >= 6 && wilsonLower(ws.correct || 0, total) >= 0.724;
}
function legacyMasteryPlus(ws) {
  if (!ws.masteryPlusDate || !legacyMastered(ws)) return false;
  if (daysBetween(ws.masteryPlusDate, todayISO()) > 21) return false;
  return (ws.streak || 0) >= 3 && wilsonLower(ws.correct || 0, (ws.correct || 0) + (ws.wrong || 0)) >= 0.83;
}
function migratePath() {
  if (!S.path || typeof S.path !== "object") S.path = {};
  const P = S.path;
  if (!PATH.NEW_PER_DAY_OPTIONS.includes(P.newPerDay)) P.newPerDay = PATH.NEW_PER_DAY_DEFAULT;
  if (!PATH.SESSION_LENGTHS[P.sessionLen]) P.sessionLen = "regular";
  if (P.voiceInput === undefined) P.voiceInput = false;
  if (typeof P.day !== "string") P.day = "";
  if (!(P.introducedToday >= 0)) P.introducedToday = 0;
  if (!(P.extraToday >= 0)) P.extraToday = 0;
  if (!(P.extraBtn >= 0)) P.extraBtn = 0;
  if (!(P.extraUndo >= 0)) P.extraUndo = 0;
  if (typeof P.lastActiveDay !== "string") P.lastActiveDay = "";
  if (P.autoPaused === undefined) P.autoPaused = false;
  if (P.welcomed === undefined) P.welcomed = false;
  if (typeof P.quietDay !== "string") P.quietDay = "";
  if (typeof P.deadline !== "string") P.deadline = "";
  if (P.plan === undefined) P.plan = null;
  if (typeof P.lastDeck !== "string") P.lastDeck = "";
  if (!P.migrated) P.migrated = {};
  // Levels skipped with the first Skip a level: finish them (path.js).
  if (typeof skipRetrofit === "function") skipRetrofit();
  const now = Date.now();
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  let changed = 0;
  Object.keys(S.words).forEach(key => {
    const ws = S.words[key];
    if (ws.st !== undefined) return;
    const deckId = key.substring(0, key.lastIndexOf("_"));
    if (!getDeck(deckId) || isAnkiDeck(deckId)) return;
    const total = (ws.correct || 0) + (ws.wrong || 0);
    const h = hashString(key);
    let st = 0, spread = 0;
    if (legacyMasteryPlus(ws)) { st = 6; spread = 3 + h % 8; }
    else if (legacyMastered(ws)) { st = 5; spread = 2 + h % 9; ws.mastered = true; }
    else if (total > 0) {
      const w = wilsonLower(ws.correct || 0, total);
      st = w >= 0.62 ? 4 : w >= 0.5 ? 3 : w >= 0.3 ? 2 : 1;
      spread = st >= 3 ? 1 + h % 5 : h % 3;
    }
    ws.st = st;
    if (st) {
      ws.pk = st;
      ws.sAt = now;
      ws.dueAt = studyDayStart(spread, now);
      counts[st]++;
    }
    changed++;
  });
  if (changed && !P.migrated.done) P.migrated = { done: true, counts, on: todayISO() };
}
