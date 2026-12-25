// ─────────────────────────────────────────────────────────────────
// Vocab app engine — shared by all language apps.
// Requires APP_CONFIG to be defined before these files load:
// {
//   title: "🇩🇪 German Vocabulary",
//   speechLang: "de-DE",
//   storageKey: "gv5_de",
//   targetProp: "de",
//   allGroups: [DECKS_A1, DECKS_A2],
// }
// Also requires Firebase (firebase-app-compat, firebase-auth-compat,
// firebase-firestore-compat) and firebaseConfig to be initialized.
//
// Files are plain scripts sharing the global scope (no build step).
// Load order is defined in each app's index.html.
// ─────────────────────────────────────────────────────────────────

// ── CONSTANTS ────────────────────────────────
const STORAGE_KEY   = APP_CONFIG.storageKey;
const ALL_GROUPS    = APP_CONFIG.allGroups;
const WORD_KEY      = APP_CONFIG.targetProp;
const UNLOCK_STEP   = 10;
const UNLOCK_INITIAL = 12;

// True when running as an installed PWA (home-screen app) rather
// than a normal browser tab — some mobile-only behaviours key off this.
const IS_STANDALONE = navigator.standalone === true ||
  (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);

// ── LEVELS ───────────────────────────────────
// Lv 100 = the whole journey: every Path word met and climbed to 💎,
// on a 9-month finish-date plan with the daily quests done. Simulated
// (German, 4,106 words): that earns ~365 XP a word, quests included.
// Lv 1–10 are quick first-week steps. From Lv 10 the steps follow how
// XP really arrives — lighter while the first words are still climbing
// to Known/Strong/Locked in (the first 30%), steady in the middle,
// lighter again over the last 20% — so a level comes every 2–4 days
// all the way. Past Lv 100 each level is a flat 1/80 of the journey.
const LEVEL = { MAX: 100, XP_PER_WORD: 365, RAMP: 0.3, R0: 0.08, TAPER: 0.2, R1: 0.55, AFTER: 80,
  ONBOARD: [0, 100, 250, 450, 700, 1000, 1350, 1750, 2200, 2700] }; // Lv 1…10
let _levelXp = null;
function levelTable() {
  if (_levelXp) return _levelXp;
  const words = ALL_GROUPS.filter(g => g.type !== "anki")
    .reduce((s, g) => s + g.decks.reduce((t, d) => t + d.words.length, 0), 0);
  const total = Math.max(words, 500) * LEVEL.XP_PER_WORD;
  // XP share earned at each point of the journey (income rate ramps up,
  // holds, then tapers), as a cumulative table.
  const rate = x => x < LEVEL.RAMP ? LEVEL.R0 + (1 - LEVEL.R0) * x / LEVEL.RAMP
    : x > 1 - LEVEL.TAPER ? 1 - (1 - LEVEL.R1) * (x - (1 - LEVEL.TAPER)) / LEVEL.TAPER : 1;
  const N = 1000, cum = [0];
  for (let i = 1; i <= N; i++) cum[i] = cum[i - 1] + rate((i - 0.5) / N);
  const o = LEVEL.ONBOARD.length, base = LEVEL.ONBOARD[o - 1];
  const xp = [0, ...LEVEL.ONBOARD]; // xp[n] = total XP to reach level n
  for (let n = o + 1; n <= LEVEL.MAX; n++) {
    const share = cum[Math.round((n - o) / (LEVEL.MAX - o) * N)] / cum[N];
    xp[n] = Math.round((base + (total - base) * share) / 10) * 10;
  }
  return (_levelXp = { xp, total, after: Math.round(total / LEVEL.AFTER / 10) * 10 });
}
function expForLevel(n) {
  if (n <= 1) return 0;
  const L = levelTable();
  return n <= LEVEL.MAX ? L.xp[n] : L.xp[LEVEL.MAX] + (n - LEVEL.MAX) * L.after;
}
// How far along the journey the XP is, 0–100.
function journeyPercent(exp = S.exp) {
  return Math.min(100, Math.floor((exp || 0) / levelTable().total * 100));
}

const DRILL_MILESTONES = [
  { at:25, xp:10 }, { at:50, xp:20 }, { at:75, xp:30 }, { at:100, xp:40 }
];
function getDrillMilestone(n) {
  if (n <= 100) return DRILL_MILESTONES.find(m => m.at === n) || null;
  if (n > 100 && n % 50 === 0) return { at:n, xp:50 };
  return null;
}

// ── ANKI SCHEDULER SETTINGS ──────────────────
// Faithful to the official Anki defaults, with one deliberate deviation:
// no interval fuzz. Every interval is deterministic, so the forecast
// screen shows exactly what each future day will cost.
const ANKI = {
  LEARNING_STEPS:   [1, 10],  // minutes; new cards repeat in-session
  RELEARNING_STEPS: [10],     // minutes; after a lapsed review
  GRADUATING_IVL:   1,        // days after final learning step (Good)
  EASY_IVL:         4,        // days when Easy skips learning entirely
  STARTING_EASE:    2.5,
  MIN_EASE:         1.3,
  HARD_MULT:        1.2,
  EASY_BONUS:       1.3,
  LAPSE_MULT:       0,        // new interval = old × 0% on lapse…
  LAPSE_MIN_IVL:    1,        // …but never below 1 day
  MAX_IVL:          36500,
  LEECH_THRESHOLD:  8,        // lapses before a card is flagged a leech
  LEARN_AHEAD_MIN:  20,       // show learning cards early when idle
  ROLLOVER_HOUR:    4,        // "next day" starts at 4 AM, like Anki
  NEW_PER_DAY_DEFAULT: 20,
  NEW_PER_DAY_OPTIONS: [5, 10, 15, 20, 30, 40],
};

// The Anki day rolls over at 4 AM, not midnight — a 1 AM session still
// counts as "yesterday". The whole app uses one study day (ankiToday =
// studyToday = todayISO): THE STUDY DAY below.
function ankiNewPerDay() {
  return ANKI.NEW_PER_DAY_OPTIONS.includes(S.ankiNewPerDay) ? S.ankiNewPerDay : ANKI.NEW_PER_DAY_DEFAULT;
}
// The quota actually in force: 0 while new words are paused (manually,
// or auto-paused after 3 missed days). Reviews are never paused.
function ankiEffectiveNewPerDay() {
  return S.ankiNewPaused ? 0 : ankiNewPerDay();
}

function freshAnki() {
  return {
    phase: "new",       // new | learning | review | relearning
    stepIndex: 0,       // position in the learning/relearning steps
    interval: 0,        // days (review phase)
    ease: ANKI.STARTING_EASE,
    due: null,          // learning/relearning: epoch ms · review: ISO date
    lapses: 0,
    leech: false,
    introducedOn: null, // anki-day the card was first studied (new quota)
  };
}

// Interval label for rating buttons: "1m", "10m", "3d", "2mo", "1.5yr"
function fmtIvlMin(mins) {
  if (mins < 60) return `${Math.round(mins)}m`;
  return `${Math.round(mins / 60)}h`;
}
function fmtIvlDays(days) {
  if (days < 30) return `${days}d`;
  if (days < 365) return `${Math.round(days / 30)}mo`;
  const yr = days / 365;
  return `${yr < 10 ? Math.round(yr * 10) / 10 : Math.round(yr)}yr`;
}

// ── WORD STAGES (the Path) ────────────────────
// Every vocab word climbs 0 → 7. Intervals are in days and land on the
// 4 AM rollover (like Anki's day). Known (5) is the main finish line,
// Locked in (7) the prestige one; 5–7 are checkpoints (see srs.js).
const STAGE_DAYS = [0, 1, 2, 4, 7, 14, 30, 0]; // interval after reaching st
const STAGE_KNOWN = 5, STAGE_STRONG = 6, STAGE_LOCKED = 7, STAGE_MAX = 7;
const STAGE_RECOG_CAP = 3;          // recognition can lift a word up to here
const RELEARN_MS = 2 * 60 * 1000;   // a missed word comes back this soon
// 🔁 Both directions (path.js pathReverseChance): from stage FROM (🌿) to ⭐
// a review is either the usual way (its English → the word) or reversed
// (the word → its meaning). SHARE is the even chance of a reversed one; the
// way just asked makes the other likelier by STEP, and RUN times the same
// way makes the other certain.
const REVERSE = { FROM: 3, SHARE: 0.5, STEP: 0.25, RUN: 2 };
// Per-word ease (FSRS-inspired personalisation): every interval is
// scaled by ws.k. Easy words (fast, never slipping) stretch up to ×1.6;
// words you slip on shrink down to ×0.5 and, below HARD_K, need two
// correct reviews at a stage before moving up.
const EASE = { MIN: 0.5, MAX: 1.6, SLIP: 0.2, REPAIR: 0.15, NEAR: 0.05, UP: 0.02, UP_FAST: 0.08, FAST_MS: 5000, HARD_K: 0.8 };
// 💎 maintenance: a locked-in word keeps its badge and gets two quiet
// check-ins — 4 months and then a year later — then it's done for good.
const LOCKED_CHECKS = [120, 365];
const LOCKED_REPAIR_CHECK = 30; // days: a 💎 word that slipped and was repaired
const TIERS = [
  { id: "new",      icon: "·",  name: "Not met",    min: 0, max: 0 },
  { id: "learning", icon: "🌱", name: "Learning",   min: 1, max: 2 },
  { id: "familiar", icon: "🌿", name: "Familiar",   min: 3, max: 4 },
  { id: "known",    icon: "🌳", name: "Known",      min: 5, max: 5 },
  { id: "strong",   icon: "⭐", name: "Strong",     min: 6, max: 6 },
  { id: "locked",   icon: "💎", name: "Locked in",  min: 7, max: 7 },
];
const PATH = {
  NEW_PER_DAY_OPTIONS: [0, 5, 10, 15, 20, 30],
  NEW_PER_DAY_DEFAULT: 10,
  CLUSTER_MIN: 3, CLUSTER_MAX: 4,
  VERB_LEAN: 0.5,      // a deck's verbs weigh this much more when new words are drawn (path.js pickClusterDeck)
  THROTTLE_HALF: 60,   // overdue reviews that halve new words
  THROTTLE_STOP: 120,  // … and that pause them
  AUTO_PAUSE_DAYS: 3,
  SESSION_LENGTHS: { quick: 15, regular: 30, long: 60 },
  EXTRA_NEW: 5,
  // 💎 spot checks a day (one per session at most). 3: modelled on the
  // real pace to the finish date — up to the 3rd, a spot check finds a
  // forgotten word at least as often as a ⭐ review does (~10 %); from
  // the 4th it drops below.
  SPOT_PER_DAY: 3,
};
// ── THE STUDY DAY ─────────────────────────────
// The day rolls over at 4 AM on this device's clock, in whatever time
// zone the device is in now: travel moves the day with you, so a day can
// run longer (flying west) or shorter (flying east) than 24 hours. Every
// part of the app asks here (ankiToday = studyToday = todayISO,
// studyDayStart, usageDateOf), so they all agree on the day.
//
// S.dayClock = { day, start, act }: the day in progress, the instant it
// began, and how much was done on it (dayNoteStudy). The start is a real
// moment, not "4 AM": a day begun in Zurich began then, wherever the
// device is now.
//
// The clock can read an EARLIER day than the one in progress: the device
// moved west, or its time zone was still the old one when the day began
// (the laptop opened on a plane). Then
//   • a day with study in it is kept until the clock reaches it again
//     (at most DAY_HOLD_MAX days ahead; further, the clock was wrong):
//     never moved back, never lived twice;
//   • a day with nothing done yet is taken back, and the day before
//     returns as it was when it ended (its quests, plan and counters)
//     with any 🧊 freeze the early rollover spent (dayRollBack).
// Flying east can't be helped this way: the clock runs ahead of the day
// and the day ends at the new 4 AM.
const DAY_HOLD_MAX = 2; // UTC+14 → UTC−12 moves the clock back 26 h: 2 days with a 4 AM rollover
const DAY_UNDO_KEY = STORAGE_KEY + "_dayundo"; // this device only (dayRollForward)
// The day / the start of a day by the clock alone: the wall clock's date,
// or the date before until 4 AM — on the nights the clocks change too
// (4 hours of time before now would turn the day at 3 or 5 AM then).
function clockDayOf(t = Date.now()) {
  const d = new Date(t);
  if (isNaN(d)) return "Invalid Date";
  if (d.getHours() < ANKI.ROLLOVER_HOUR) d.setDate(d.getDate() - 1);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function clockDayStart(offset = 0, now = Date.now()) {
  const d = new Date(now);
  d.setHours(ANKI.ROLLOVER_HOUR, 0, 0, 0);
  if (now < d.getTime()) d.setDate(d.getDate() - 1);
  if (offset) d.setDate(d.getDate() + offset);
  return d.getTime();
}
const ISO_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
let _daySeen = { day: "", t: 0 }; // the last moment this page was on the day in progress
let _dayStartCheckedFor = null; // the state dayStartRepair last looked at (a sync brings a new one)
function ankiToday() {
  const now = Date.now(), clock = clockDayOf(now);
  if (typeof S === "undefined" || !S || typeof S !== "object") return clock;
  const dc = S.dayClock;
  if (!dc || typeof dc !== "object" || !ISO_DAY_RE.test(dc.day || "")) {
    S.dayClock = { day: clock, start: clockDayStart(0, now) };
  } else if (clock > dc.day) {
    dayRollForward(clock, now);
  } else if (clock < dc.day) {
    if (daysBetween(clock, dc.day) <= DAY_HOLD_MAX && dayTouched(dc)) { _daySeen = { day: dc.day, t: now }; return dc.day; }
    dayRollBack(clock, now);
  }
  if (_dayStartCheckedFor !== S) { _dayStartCheckedFor = S; dayStartRepair(now); }
  _daySeen = { day: clock, t: now };
  return clock;
}
// ISO date of the current study day (same clock as the Anki day).
function studyToday() { return ankiToday(); }
// Start of the study day `offset` days from today: today's from when it
// really began; the others at 4 AM on the clock, counted from today's
// date (a held day's tomorrow is the day after it, not after the clock's).
// A moment other than now goes by the clock alone.
function studyDayStart(offset = 0, now = Date.now()) {
  if (Math.abs(now - Date.now()) > 60000 || typeof S === "undefined" || !S) return clockDayStart(offset, now);
  const today = ankiToday();
  if (!offset) {
    const dc = S.dayClock;
    return dc && dc.day === today && dayStartOk(dc.start, now) ? dc.start : clockDayStart(0, now);
  }
  return clockDayStart(offset + daysBetween(clockDayOf(now), today), now);
}
// A day's recorded start is believable: a real past moment, at most a
// held day's length ago.
function dayStartOk(t, now = Date.now()) {
  return typeof t === "number" && t <= now && now - t < (DAY_HOLD_MAX + 2) * 864e5;
}

// The pieces of state that belong to one day — each with how to read its
// day, and the fields to put back when a day is taken back. Kept at each
// rollover (dayRollForward), before any of them has turned the page:
// they only learn of the new day from ankiToday. New state that resets
// with the day belongs here (and, if it syncs by day, in sync-merge.js).
const DAY_PIECES = [
  ["quests", q => q.day, ["day", "list", "m", "dayDone", "flash", "weekend", "dbl", "missedYesterday", "prevOk", "history", "week", "saga"]],
  ["path", p => [p.day || "", (p.plan && p.plan.day) || ""].sort().pop(), ["day", "introducedToday", "extraToday", "extraBtn", "extraUndo", "extraAt", "spotToday", "plan", "autoPaused", "autoPausedOn"]],
  ["verb", v => v.day, ["day", "ni", "nc", "ns", "su", "sq"]],
  ["course", c => c.day, ["day", "dd", "dq", "idle", "seen"]],
  ["games.daily", d => d.date, ["date", "done", "ids"]],
  ["", s => s.drillMilestonesDate, ["drillMilestonesDate", "drillCorrectToday", "drillMilestonesClaimed"]],
  ["", s => s.gameCorrectDate, ["gameCorrectDate", "gameCorrectToday"]],
  ["", s => s.timerWinsDate, ["timerWinsDate", "timerWinsToday"]],
];
function dayPieceObj(at) {
  let o = S;
  for (const k of at ? at.split(".") : []) { o = o && typeof o === "object" ? o[k] : undefined; }
  return o && typeof o === "object" ? o : null;
}
function dayPiecesCapture() {
  return DAY_PIECES.map(([at, , keys]) => {
    const o = dayPieceObj(at);
    if (!o) return null;
    const v = {};
    keys.forEach(k => { if (o[k] !== undefined) v[k] = o[k]; });
    return JSON.parse(JSON.stringify(v));
  });
}
// Put back the pieces that moved past `from` since they were kept (one
// still on `from` — not turned, or brought in by a sync — stays as it is).
function dayPiecesRestore(saved, from) {
  DAY_PIECES.forEach(([at, dayOf, keys], i) => {
    const o = dayPieceObj(at), v = saved[i];
    if (!o || !v || typeof v !== "object") return;
    let d = "";
    try { d = String(dayOf(o) || ""); } catch (e) {}
    if (!(d > from)) return;
    keys.forEach(k => { if (v[k] === undefined) delete o[k]; else o[k] = v[k]; });
  });
}
function dayUndoRead() {
  try { const u = JSON.parse(localStorage.getItem(DAY_UNDO_KEY) || "null"); return u && typeof u === "object" ? u : null; } catch (e) { return null; }
}
function dayUndoWrite(u) {
  try { if (u) localStorage.setItem(DAY_UNDO_KEY, JSON.stringify(u)); else localStorage.removeItem(DAY_UNDO_KEY); } catch (e) {}
}
// The clock reached a later day: the new day starts now (at its 4 AM, or
// later if the old day was still going after that — a day begun in
// another time zone ran until then), and the old day is kept, one step,
// in case the clock turns back to it.
// "Still going": this page was on it (seen), or an answer was given on it
// (dayLastAnswer) — the page may have been closed since. 13 Dec 2026: a
// day begun at 4 AM in Mexico City, studied on the plane until 7:50 AM
// Frankfurt time, phone opened again in Frankfurt that afternoon. The new
// day started at 4 AM Frankfurt time, before the plane session, so the
// 144 words reviewed on the plane counted as "already reviewed today"
// and the plan added them to today's reviews: 380 instead of ~225.
function dayRollForward(clock, now) {
  const dc = S.dayClock;
  let pieces = null;
  try { pieces = dayPiecesCapture(); } catch (e) {}
  dayUndoWrite(pieces ? { from: dc.day, to: clock, at: now, clock: { day: dc.day, start: dc.start, act: dc.act || 0, ...(dc.last ? { last: dc.last } : {}) }, pieces } : null);
  const seen = _daySeen.day === dc.day && _daySeen.t < now ? _daySeen.t + 1 : 0;
  const from = dayStartOk(dc.start, now) ? dc.start : 0;
  // dc.last: the old day's last study moment, kept with the day (saved
  // with the answers themselves); the log covers copies from before it.
  const kept = typeof dc.last === "number" && dc.last >= from && dc.last < now ? dc.last : 0;
  const last = Math.max(kept, dayLastAnswer(from, now));
  S.dayClock = { day: clock, start: Math.max(clockDayStart(0, now), seen, last ? last + 1 : 0) };
  _dayTouchedMemo = null;
}
// The last answer THIS device gave (its usage log: every answer, of any
// kind, and every session or game begun) from `from` up to, not
// including, `before` — 0 if none. When a day rolls over, every answer
// given here before that moment was given on the old day: the new day
// had not begun here yet. Not the synced words: another device's
// answers in them may well be the new day's (a laptop used at 6 AM
// Sunday, its day clock lost to a blind save, the phone rolling over
// from Saturday at 9: Sunday would start after the laptop's reviews).
// Without the log (never, in the app): the words.
function dayLastAnswer(from, before) {
  let last = 0;
  if (typeof _usageLog === "function" && typeof USAGE_STUDY_EVENTS !== "undefined") {
    for (const e of _usageLog()) if (e && typeof e.t === "number" && e.t >= from && e.t < before && e.t > last && USAGE_STUDY_EVENTS.has(e.e)) last = e.t;
    return last;
  }
  for (const ws of Object.values(S.words || {})) {
    if (!ws) continue;
    const a = ws.lastAnsweredAt, b = ws.anki && ws.anki.at;
    if (typeof a === "number" && a >= from && a < before && a > last) last = a;
    if (typeof b === "number" && b >= from && b < before && b > last) last = b;
  }
  return last;
}
// Repair, at each load and sync: a day that rolled over before
// dayRollForward looked at the old day's answers may have started too
// early (at the clock's 4 AM, before answers the old day still held —
// the plane session above). The rollover is in this device's day undo
// (from → to, at): what THIS device answered between the day's start and
// that moment was the old day's (it was still on it), so the day starts
// after it. Only this device's own answers (its usage log): another
// device's, synced in after the rollover, may well be the new day's — a
// laptop used at 6 AM, the phone opened at 9. At home nothing is in that
// window (the rollover comes before any answer of the new day here):
// nothing moves.
function dayStartRepair(now = Date.now()) {
  try {
    const dc = S.dayClock, u = dayUndoRead();
    if (!dc || !u || u.to !== dc.day || typeof u.at !== "number" || u.at > now || !dayStartOk(dc.start, now) || dc.start >= u.at) return 0;
    if (typeof _usageLog !== "function" || typeof USAGE_STUDY_EVENTS === "undefined") return 0;
    const last = dayLastAnswer(dc.start, u.at);
    if (!last || last + 1 <= dc.start) return 0;
    const was = dc.start;
    dc.start = last + 1;
    _dayTouchedMemo = null;
    if (typeof logEvent === "function") setTimeout(() => logEvent("day_start_fix", { day: dc.day, from: was, to: dc.start }), 0);
    return dc.start - was;
  } catch (e) { return 0; }
}
// The clock turned back to an earlier day and the day in progress has
// nothing in it: back to the clock's day — as it was when it ended, if
// this device kept it (one step back, see dayRollForward).
function dayRollBack(clock, now) {
  const from = S.dayClock.day, u = dayUndoRead();
  const back = !!(u && u.to === from && u.from === clock && u.clock && Array.isArray(u.pieces));
  S.dayClock = back ? { day: clock, start: dayStartOk(u.clock.start, now) ? u.clock.start : clockDayStart(0, now), act: u.clock.act || 0, ...(typeof u.clock.last === "number" && u.clock.last < now ? { last: u.clock.last } : {}) }
    : { day: clock, start: clockDayStart(0, now) };
  _dayTouchedMemo = null;
  if (back) { try { dayPiecesRestore(u.pieces, clock); } catch (e) { console.warn("day undo failed", e); } }
  else dayUndoWrite(null);
  if (typeof questBackTo === "function") questBackTo(clock);
  if (typeof logEvent === "function") logEvent("day_back", { from, to: clock, undo: back ? 1 : 0 });
  // Saved at once (right after the caller is done with S); the kept day
  // is let go only then — a page closed before still finds it next time.
  setTimeout(() => {
    if (typeof saveLocalOnly === "function") saveLocalOnly();
    const cur = back ? dayUndoRead() : null;
    if (cur && cur.at === u.at) dayUndoWrite(null);
    if (typeof dayChanged === "function") dayChanged();
  }, 0);
}
// Something was done today: an answer (right or wrong), a game, a session,
// a lesson part… (quests.js questEvent; usage-log.js logEvent). A day
// with anything done in it is never taken back.
function dayNoteStudy() {
  if (typeof S === "undefined" || !S) return;
  const today = ankiToday(), dc = S.dayClock;
  if (dc && dc.day === today) { dc.act = (dc.act || 0) + 1; dc.last = Date.now(); }
}
// Was anything done on the day in progress? dayNoteStudy counts it
// (dayClock.act); the quests, the counters and the words' last answers
// back that up. Asked only while the clock reads an earlier day — never
// in a day at home.
let _dayTouchedMemo = null;
function dayTouched(dc) {
  const key = dc.day + "|" + dc.start, now = Date.now();
  if (_dayTouchedMemo && _dayTouchedMemo.key === key && (_dayTouchedMemo.yes || now - _dayTouchedMemo.at < 2000)) return _dayTouchedMemo.yes;
  let yes = false;
  try { yes = dayTouchedNow(dc); } catch (e) { yes = true; } // unsure: keep the day
  _dayTouchedMemo = { key, at: now, yes };
  return yes;
}
function dayTouchedNow(dc) {
  const day = dc.day, n = x => typeof x === "number" && x > 0;
  if (n(dc.act)) return true;
  const Q = S.quests;
  if (Q && Q.day === day) {
    const m = Q.m || {};
    if (n(m.ok) || n(m.game) || Q.dayDone || (Array.isArray(Q.list) && Q.list.some(q => q && q.done))) return true;
  }
  const P = S.path;
  if (P && P.day === day && (n(P.extraToday) || n(P.extraBtn) || n(P.extraUndo) || n(P.spotToday))) return true;
  const V = S.verb;
  if (V && V.day === day && (n(V.ni) || n(V.nc) || n(V.ns))) return true;
  const C = S.course;
  if (C && C.day === day && ((C.dd && Object.keys(C.dd).length) || (C.dq && Object.keys(C.dq).length))) return true;
  const D = S.games && S.games.daily;
  if (D && D.date === day && Array.isArray(D.done) && D.done.length) return true;
  if (S.drillMilestonesDate === day && n(S.drillCorrectToday)) return true;
  if (S.gameCorrectDate === day && n(S.gameCorrectToday)) return true;
  if (S.timerWinsDate === day && n(S.timerWinsToday)) return true;
  const t0 = dayStartOk(dc.start) ? dc.start : clockDayStart(0) - 864e5; // (unknown start: lean towards keeping the day)
  for (const ws of Object.values(S.words || {})) {
    if (ws && (ws.lastAnsweredAt >= t0 || (ws.anki && ws.anki.at >= t0))) return true;
  }
  return false;
}

// "2027-09-27" → "27 Sep 2027"
function fmtShortDate(iso) {
  const d = new Date(iso + "T12:00");
  return isNaN(d) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// ── RNG ───────────────────────────────────────
function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
// mulberry32 — tiny deterministic PRNG (Daily Challenge, quests, Path)
function seededRandom(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Weighted pick from [{…, w}] with an rng() in [0,1).
function weightedPick(items, rng = Math.random, wf = x => x.w) {
  let total = 0; items.forEach(x => total += Math.max(0, wf(x)));
  if (total <= 0) return items[Math.floor(rng() * items.length)] || null;
  let r = rng() * total;
  for (const x of items) { r -= Math.max(0, wf(x)); if (r <= 0) return x; }
  return items[items.length - 1] || null;
}
function seededShuffle(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Fisher-Yates, in place. (Math.random in sort() is biased.)
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}


// ── ANSWER CHECK ──────────────────────────────
// What a typed answer may differ in, in both apps: case, accents and
// umlauts (café = cafe, Mädchen = Madchen), ß = ss, œ = oe, æ = ae,
// hyphens and apostrophes = a space (e mail, l eau) — the curly ’ and
// its look-alikes (the iPhone's default) like the straight one — and
// extra spaces. Umlauts may also be spelt ae / oe / ue (Maedchen):
// see umlautSpellings(). Punctuation is never asked for: wie bitte for
// "wie bitte?", zwar aber for "zwar … aber", zB for "z.B.".
function stripAccents(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g,""); }
function normalizeChars(s) { return s.replace(/ß/g, "ss").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/['’‘`´ʼ\-]/g, " ").replace(/\s+/g, " ").trim(); }
function normalize(s) { return normalizeChars(stripAccents(s.trim().toLowerCase())); }
// An answer with umlauts, also spelt with ae / oe / ue (each one either
// way: Mädchen → Maedchen, Müller → Mueller). Only the answer is spelt
// out — "Feuer" is never shortened — so nothing wrong slips through.
function umlautSpellings(s) {
  const at = [...s.matchAll(/[äöüÄÖÜ]/g)].map(m => m.index);
  if (!at.length) return [s];
  if (at.length > 4) return [s, s.replace(/[äöüÄÖÜ]/g, c => ({ ä: "ae", ö: "oe", ü: "ue", Ä: "Ae", Ö: "Oe", Ü: "Ue" })[c])];
  const out = [];
  for (let mask = 0; mask < 1 << at.length; mask++) {
    let r = "", last = 0;
    at.forEach((pos, k) => { r += s.slice(last, pos) + (mask & (1 << k) ? ({ ä: "ae", ö: "oe", ü: "ue", Ä: "Ae", Ö: "Oe", Ü: "Ue" })[s[pos]] : s[pos]); last = pos + 1; });
    out.push(r + s.slice(last));
  }
  return out;
}
// Without punctuation. A full stop inside an abbreviation may be typed,
// left out or followed by a space (z.B., zB, z. B.): hence both readings.
function unpunctuated(s) {
  const bare = x => x.replace(/[.,;:!?¿¡…„“”‚"«»]/g, " ").replace(/\s+/g, " ").trim();
  const a = bare(s), b = bare(s.replace(/\.(?=[a-z])/g, ""));
  return a === b ? [a] : [a, b];
}
function isCorrect(input, answer) {
  const typed = unpunctuated(normalize(input));
  if (!typed[0]) return false;
  return answer.split("/").flatMap(p => umlautSpellings(p.trim())).flatMap(p => unpunctuated(normalize(p))).some(p => {
    if (!p.length) return false;
    const escaped = p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp("(?<![a-zäöüß])" + escaped + "(?![a-zäöüß])", "i");
    return typed.some(t => re.test(t));
  });
}


// ── DATE HELPERS ──────────────────────────────
// The app's day rolls over at 4 AM (like Anki): a 1 AM session still
// counts as yesterday, for quests, goals, streaks and the Path alike —
// and it travels with you (THE STUDY DAY above).
function todayISO() {
  return ankiToday();
}
// Day arithmetic on plain "YYYY-MM-DD" dates, in UTC so daylight-saving
// changes can never repeat or skip a date.
function daysBetween(a, b) {
  return Math.round((Date.parse(String(b).slice(0, 10)) - Date.parse(String(a).slice(0, 10))) / 864e5);
}
function addDays(date, n) {
  const d = new Date(String(date).slice(0, 10) + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
