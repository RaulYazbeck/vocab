// ── SYNC MERGE ────────────────────────────────
//
// When two devices both changed progress since they last synced, sync.js
// merges the two states instead of letting the newer save replace the
// older one. Pure functions only — no network, no globals besides the
// constants below — so the rules can be tested on their own.
//
// The rules, by kind of data:
//   • Words — each word keeps the record of whichever device studied it
//     last (stage, due date, ease… belong together and are never mixed);
//     right/wrong/near counts add both devices' answers since their last
//     common sync (the higher of the two when that isn't known), mistake
//     stats take the higher, "mastered" and the peak stage never go down.
//     A word only one device has is simply kept. A word only assumed known
//     (the placement test, a skipped level) loses to one really studied.
//   • Counters that add up (XP, total correct, game plays, gold) — the
//     gains of both devices since their last common sync are added
//     (base + mine + theirs). Without a known common base, the higher.
//   • Bests, levels, stars, unlocks — the higher. 🧊 Freezes too: their
//     ledger (where it starts, each freeze received — quests.js
//     fzLedger), per entry; the days they cover and how many you hold
//     are worked out from it and the studied days.
//   • Earned collections (badges, login/goal days, owned cosmetics) and
//     the streak's days (all-quests, kept and frozen days) — the union.
//   • Day counters (today's drill/game/timer count) — the later day's;
//     on the same day, the higher.
//   • Usage history and the learning log — per day / per verb, the higher
//     counts; mistake histories are combined.
//   • Today's quests and the path's day (its plan, extra words…) — from
//     the device whose day is later, unless all it did was roll the day
//     over (nothing done on it yet): its copy may be days old, so its new
//     day and plan were made from stale progress — the other side's are
//     kept and the app rolls the day over again on the merged progress.
//     Same day: the one with more done; a tie, the cloud's. The study
//     day's clock (dayClock — config.js) goes with the quests' day.
//   • Everything else (settings, game progress, chests and items…) —
//     compared piece by piece with the last state both devices shared: a
//     piece only one device changed since comes from that device, so an
//     old copy that was merely opened can't bring back old values. Both
//     changed it (or no shared state is known): the device that saved last.
//   • Resets — "reset deck" / "reset all" leave a timestamp; words last
//     studied before it are dropped on both sides, so a reset sticks.
//   • The voice log (recordings flagged ⚑, phrases without a recording —
//     audio.js) — every entry and note of both sides, minus those dealt
//     with on either side (by id), so an entry fixed on one device leaves
//     all of them, while anything written since, anywhere,
//     stays (see syncMergeVoiceLog).
//
// ─────────────────────────────────────────────

// Counters merged as base + (local − base) + (cloud − base).
const SYNC_ADD_PATHS = [
  "exp", "totalCorrect", "repairedTotal", "timerWins", "perfectTimerWins", "ankiSessions",
  "sessionsDone", "flawlessSessions", "longSessions", "comboRuns", "timerSpareTotal", "games.genderRuns",
  "games.totalPlays", "games.bossesDefeated", "quests.gold",
];
// Never go down: the higher wins.
const SYNC_MAX_PATHS = [
  "bestCombo", "bestDayCorrect", "bestTimerSecondsLeft",
  "games.bestGenderStreak", "games.collect.g", "games.collect.p",
];
// Per-key "higher wins" maps.
const SYNC_MAX_MAPS = [
  "unlocked", "achLevels", "ach", "games.best", "games.stars", "games.rank", "games.twistBest",
  "games.plays", "games.lastPlayed", "games.rankStars", "games.rankBest", "games.bestiary",
  // 🧊 the freezes' ledger (quests.js fzLedger): where the replay starts,
  // and each freeze received — the count is worked out from them
  "quests.fz.mig", "quests.fz.got",
];
// Sets (arrays of unique values) — union.
const SYNC_SET_PATHS = [
  "badges", "loginDates", "goalDates", "quests.qdays", "quests.kept", "quests.frozen", "quests.cos.owned", "games.daily.completedDates", "vocabGoalDates",
];
// S.path keys that belong to the day (the rest are settings).
const SYNC_PATH_DAY_KEYS = ["day", "introducedToday", "extraToday", "extraBtn", "extraUndo", "spotToday", "plan", "autoPaused", "autoPausedOn"];
// [count, day] pairs: the later day's count; the higher on the same day.
const SYNC_DAY_COUNTERS = [
  ["drillCorrectToday", "drillMilestonesDate", "drillMilestonesClaimed"],
  ["gameCorrectToday", "gameCorrectDate"],
  ["timerWinsToday", "timerWinsDate"],
];
const SYNC_MH_CAP = 30; // mistake history entries kept per word/verb (learning-log.js LEARN_HIST)

// Firestore can't store an array directly inside an array (the learning
// log keeps mistake histories as lists of lists), so on the way up every
// inner array becomes { __arr: [...] } and on the way down back again.
// The app's own data never changes shape.
const SYNC_ARR = "__arr";
function syncEncodeArrays(v, inArray) {
  if (Array.isArray(v)) {
    const a = v.map(x => syncEncodeArrays(x, true));
    return inArray ? { [SYNC_ARR]: a } : a;
  }
  if (v && typeof v === "object") {
    const o = {};
    Object.keys(v).forEach(k => { o[k] = syncEncodeArrays(v[k], false); });
    return o;
  }
  return v;
}
function syncDecodeArrays(v) {
  if (Array.isArray(v)) return v.map(syncDecodeArrays);
  if (v && typeof v === "object") {
    const ks = Object.keys(v);
    if (ks.length === 1 && ks[0] === SYNC_ARR && Array.isArray(v[SYNC_ARR])) return v[SYNC_ARR].map(syncDecodeArrays);
    const o = {};
    ks.forEach(k => { o[k] = syncDecodeArrays(v[k]); });
    return o;
  }
  return v;
}

function syncClone(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
function syncIsObj(v) { return !!v && typeof v === "object" && !Array.isArray(v); }
function syncGet(o, path) {
  for (const k of path.split(".")) { if (!syncIsObj(o)) return undefined; o = o[k]; }
  return o;
}
function syncSet(o, path, v) {
  const ks = path.split("."), last = ks.pop();
  for (const k of ks) { if (!syncIsObj(o[k])) o[k] = {}; o = o[k]; }
  if (v === undefined) delete o[last]; else o[last] = v;
}
const syncNum = v => (typeof v === "number" && isFinite(v) ? v : 0);

// Mocks under way (course-de.js S.course.mock.run): a mock begun on one device and
// carried on on the other keeps whichever got further — questions answered, then the
// missed ones asked again, then recordings handed in, then the later save. The same
// recording open on both: no hearing and no help paid for is forgotten.
function syncMockRuns(a, b, hist) {
  const out = {}, far = r => [r.a.length, syncNum(r.rp), Array.isArray(r.ls) ? 1 : 0, (r.ls || []).filter(l => l && l.done).length, syncNum(r.at)];
  const ok = r => syncIsObj(r) && Array.isArray(r.q) && Array.isArray(r.a);
  new Set([...Object.keys(syncIsObj(a) ? a : {}), ...Object.keys(syncIsObj(b) ? b : {})]).forEach(m => {
    if (hist[m]) return;
    const x = (a || {})[m], y = (b || {})[m];
    if (!ok(x) || !ok(y)) { const one = ok(x) ? x : ok(y) ? y : null; if (one) out[m] = syncClone(one); return; }
    const fx = far(x), fy = far(y), i = fx.findIndex((v, n) => v !== fy[n]);
    const [win, lose] = i < 0 || fx[i] > fy[i] ? [x, y] : [y, x], r = syncClone(win);
    (Array.isArray(r.ls) ? r.ls : []).forEach(l => {
      const o = (Array.isArray(lose.ls) ? lose.ls : []).find(z => z && z.id === l.id);
      if (!o) return;
      if (syncNum(o.h) > syncNum(l.h)) { l.h = o.h; if (o.cut === undefined) delete l.cut; else l.cut = o.cut; }
      ["x3", "tx"].forEach(k => { if (o[k]) l[k] = 1; });
      if (!l.nt && o.nt) l.nt = o.nt;
      l.ms = Math.max(syncNum(l.ms), syncNum(o.ms));
    });
    out[m] = r;
  });
  return Object.keys(out).length ? out : null;
}
// Higher-wins for any shape: numbers → max, arrays → element-wise,
// objects → per key, anything else → the first (preferred) value.
function syncDeepMax(a, b) {
  if (a === undefined || a === null) return syncClone(b);
  if (b === undefined || b === null) return syncClone(a);
  if (typeof a === "number" && typeof b === "number") return Math.max(a, b);
  if (typeof a === "string" && typeof b === "string" && /^\d{4}-\d\d-\d\d/.test(a) && /^\d{4}-\d\d-\d\d/.test(b)) return a > b ? a : b;
  if (Array.isArray(a) && Array.isArray(b)) {
    const n = Math.max(a.length, b.length), out = [];
    for (let i = 0; i < n; i++) out.push(syncDeepMax(a[i], b[i]));
    return out;
  }
  if (syncIsObj(a) && syncIsObj(b)) {
    const out = {};
    new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => { out[k] = syncDeepMax(a[k], b[k]); });
    return out;
  }
  return syncClone(a);
}
// Union of two lists of entries (e.g. mistake histories), oldest first.
function syncUnionList(a, b, cap) {
  const seen = new Set(), out = [];
  [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])].forEach(x => {
    const k = JSON.stringify(x);
    if (!seen.has(k)) { seen.add(k); out.push(x); }
  });
  out.sort((x, y) => String(Array.isArray(x) ? x[0] : x).localeCompare(String(Array.isArray(y) ? y[0] : y)));
  return cap ? out.slice(-cap) : out;
}

// When a word was last worked on (ms): answers, (re)scheduling, Anki.
function syncWordActivity(ws) {
  if (!syncIsObj(ws)) return 0;
  return Math.max(syncNum(ws.lastAnsweredAt), syncNum(ws.sAt), syncIsObj(ws.anki) ? syncNum(ws.anki.at) : 0);
}
function syncWordEvidence(ws) {
  return syncIsObj(ws) ? syncNum(ws.correct) + syncNum(ws.wrong) + syncNum(ws.near) : 0;
}
// Right/wrong/near counts of every word: { key: [correct, wrong, near] }.
const SYNC_COUNTS = ["correct", "wrong", "near"];
function syncWordCounts(state) {
  const out = {};
  Object.entries((state && syncIsObj(state.words) && state.words) || {}).forEach(([k, ws]) => {
    if (syncIsObj(ws)) out[k] = SYNC_COUNTS.map(c => syncNum(ws[c]));
  });
  return out;
}
// Taken as known, never answered: a word or rule of the placement test
// (placement.js: pc, pl), a word of a skipped level never met (sk 2).
function syncAssumed(ws) { return !!(ws.pc || ws.pl || (ws.sk === 2 && !ws.lastAnsweredAt)); }
// Two devices' placements (placement.js): the later test's; the ones taken
// back on either side stay taken back.
function syncMergePlacement(a, b) {
  if (!syncIsObj(a) || !syncIsObj(b)) return syncClone(syncIsObj(a) ? a : b);
  const an = syncNum(a.n), bn = syncNum(b.n);
  const [p, q] = bn > an || (bn === an && syncNum(b.at) > syncNum(a.at)) ? [b, a] : [a, b];
  const out = syncClone(p);
  out.un = Math.max(syncNum(p.un), syncNum(q.un));
  if (an === bn) {
    ["sh", "ul"].forEach(k => { out[k] = [...new Set([...(p[k] || []), ...(q[k] || [])])]; });
    if (syncNum((q.aq || [])[0]) > syncNum((p.aq || [])[0])) out.aq = syncClone(q.aq);
  }
  if (out.un >= syncNum(out.n)) out.ask = [];
  return out;
}
// One word on both sides: the last-studied record whole, counts added
// over `bc` (the counts both started from) or else the higher, stats at
// their highest, sticky flags kept.
function syncMergeWord(a, b, preferA, bc) {
  if (!syncIsObj(a)) return syncClone(b);
  if (!syncIsObj(b)) return syncClone(a);
  if (JSON.stringify(a) === JSON.stringify(b)) return syncClone(a);
  // A word one side only assumes known (the placement test, or a level skipped
  // without ever meeting it) never replaces one the other side has studied —
  // however much later it was placed there.
  const sa = syncAssumed(a), sb = syncAssumed(b);
  if (sa !== sb) { const real = sa ? b : a; if (syncNum(real.st) > 0 || syncWordEvidence(real) > 0) return syncClone(real); }
  const ta = syncWordActivity(a), tb = syncWordActivity(b);
  const ea = syncWordEvidence(a), eb = syncWordEvidence(b);
  const aFirst = ta !== tb ? ta > tb : ea !== eb ? ea > eb : preferA;
  const [p, q] = aFirst ? [a, b] : [b, a];
  const m = syncClone(p);
  SYNC_COUNTS.forEach((k, i) => {
    if (p[k] === undefined && q[k] === undefined) return;
    const x = syncNum(p[k]), y = syncNum(q[k]);
    if (bc) { const b = syncNum(bc[i]); m[k] = b + Math.max(0, x - b) + Math.max(0, y - b); }
    else m[k] = Math.max(x, y);
  });
  if (p.mastered || q.mastered) m.mastered = true;
  if (p.pk !== undefined || q.pk !== undefined) m.pk = Math.max(syncNum(p.pk), syncNum(q.pk));
  ["mx", "sf", "g", "rv"].forEach(k => { if (p[k] !== undefined || q[k] !== undefined) m[k] = syncDeepMax(p[k], q[k]); });
  if (p.mh || q.mh) m.mh = syncUnionList(p.mh, q.mh, SYNC_MH_CAP);
  if (p.td || q.td) m.td = syncUnionList(p.td, q.td, 6); // days recalled unaided (srs.js WORD_TD_KEEP)
  return m;
}
// Something done on a quest day: right answers, game answers, a quest done.
function syncQuestProgress(q) {
  if (!syncIsObj(q)) return 0;
  const m = syncIsObj(q.m) ? q.m : {};
  return syncNum(m.ok) + syncNum(m.game) + (Array.isArray(q.list) ? q.list.filter(x => x && x.done).length : 0) + (q.dayDone ? 1 : 0);
}
// Anything done on the quests' day — progress, or any study at all (the
// study day's clock counts it: a wrong answer, a lesson part… — config.js,
// THE STUDY DAY).
function syncQuestTouched(state) {
  const q = state.quests, dc = state.dayClock;
  return syncQuestProgress(q) > 0 || (syncIsObj(q) && syncIsObj(dc) && dc.day === q.day && syncNum(dc.act) > 0);
}
function syncPathDay(p) {
  return [String(p.day || ""), String((syncIsObj(p.plan) && p.plan.day) || "")].sort().pop();
}
function syncPathProgress(state) {
  const p = state.path, q = state.quests;
  // (an undone "+5" is progress too: the side that took it back keeps the day)
  return syncNum(p.extraToday) + syncNum(p.extraUndo) + syncNum(p.spotToday) + (syncIsObj(q) && q.day === syncPathDay(p) ? syncQuestProgress(q) : 0);
}
// Which side's day to keep (true = local): the later day if anything was
// done on it, else the earlier one; the same day — the one with more
// done, a tie the cloud's (local may not have seen the cloud's progress
// yet when it started its day). lt / ct: anything at all done on that
// side's day (by default, any progress).
function syncLocalDay(ld, cd, lp, cp, lt = lp > 0, ct = cp > 0) {
  if (ld === cd) return lp > cp;
  return ld > cd ? !!lt : !ct;
}
function syncDeckOf(key) { return key.substring(0, key.lastIndexOf("_")); }

// Words of both sides. `cutFor(deckId)` = the latest reset of that deck
// (ms) — records not worked on since are dropped. `bw` = per word, the
// counts both sides started from ([correct, wrong, near]); a word missing
// from it (or no bw) is merged by the higher count.
function syncMergeWords(lw, cw, preferLocal, cutFor, bw) {
  lw = syncIsObj(lw) ? lw : {}; cw = syncIsObj(cw) ? cw : {};
  const out = {};
  new Set([...Object.keys(lw), ...Object.keys(cw)]).forEach(k => {
    const ws = syncMergeWord(lw[k], cw[k], preferLocal, bw ? bw[k] || null : null);
    if (!syncIsObj(ws)) return;
    const cut = cutFor(syncDeckOf(k));
    if (cut && syncWordActivity(ws) < cut) return;
    out[k] = ws;
  });
  return out;
}

// Pieces compared one by one with the shared state (3-way): every
// top-level field, and each key of these objects on its own. The rest has
// its own rules above.
const SYNC_SPLIT = ["games", "path", "prefs", "quests"];
const SYNC_NO_3WAY = new Set(["words", "usageArchive", "learn", "writing", "voiceLog", "usage", "verb", "course", "placement", "savedAt", "resets", "resetAllAt"]);
// Quest fields that belong to the day (see syncLocalDay).
const SYNC_QUEST_DAY_KEYS = ["day", "list", "m", "dayDone", "flash", "weekend", "dbl", "missedYesterday", "prevOk", "history"];
function syncPiecesOf(state) {
  const out = {};
  Object.keys(syncIsObj(state) ? state : {}).forEach(k => {
    if (SYNC_NO_3WAY.has(k) || k[0] === "_") return;
    if (SYNC_SPLIT.includes(k) && syncIsObj(state[k])) Object.keys(state[k]).forEach(s => { out[k + "." + s] = state[k][s]; });
    else out[k] = state[k];
  });
  return out;
}
// A short fingerprint of a value (stored per piece with the shared state).
function syncHash(v) {
  const s = v === undefined ? "~" : JSON.stringify(v);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36) + s.length.toString(36);
}
// What a shared state is remembered by: its counters, and the
// fingerprint of every piece ("#piece").
function syncScalarsOf(state) {
  const out = {};
  SYNC_ADD_PATHS.forEach(p => { out[p] = syncNum(syncGet(state, p)); });
  Object.entries(syncPiecesOf(state)).forEach(([p, v]) => { out["#" + p] = syncHash(v); });
  return out;
}
// Per piece, which side changed it since `base` — "l", "c", or nothing
// when neither or both did (or the base has no fingerprints).
function syncChanges(local, cloud, base) {
  const out = {};
  if (!base || !Object.keys(base).some(k => k[0] === "#")) return out;
  const lp = syncPiecesOf(local), cp = syncPiecesOf(cloud), none = syncHash(undefined);
  new Set([...Object.keys(lp), ...Object.keys(cp)]).forEach(p => {
    const h = base["#" + p] || none;
    const l = syncHash(lp[p]) !== h, c = syncHash(cp[p]) !== h;
    if (l !== c) out[p] = l ? "l" : "c";
  });
  return out;
}
function syncTake(out, p, src) {
  const v = syncGet(src, p);
  if (v === undefined) { const ks = p.split("."); const last = ks.pop(); const o = ks.length ? syncGet(out, ks.join(".")) : out; if (syncIsObj(o)) delete o[last]; }
  else syncSet(out, p, syncClone(v));
}

// Two lists of writing-journal texts → every text once (by id), the
// corrected day if either side has one, by day. A text deleted on either
// side (x: the day, from the Hub) stays deleted, its words wiped — a
// copy that still has them can't bring them back.
function syncWritingUnion(a, b) {
  const by = {};
  [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])].forEach(e => {
    if (!syncIsObj(e) || !e.id) return;
    const x = by[e.id];
    const m = by[e.id] = x ? { ...x, ...e, c: [x.c, e.c].filter(Boolean).sort().pop(), x: [x.x, e.x].filter(Boolean).sort().pop() } : syncClone(e);
    // (a mock's checklist, French: a line ticked on either device stays ticked)
    if (x && Array.isArray(x.k) && Array.isArray(e.k)) m.k = Array.from({ length: Math.max(x.k.length, e.k.length) }, (_, i) => (x.k[i] || e.k[i] ? 1 : 0));
    if (!m.c) delete m.c;
    if (!m.x) delete m.x;
    else { m.t = ""; m.w = 0; delete m.q; }
  });
  return Object.values(by).sort((p, q) => String(p.d).localeCompare(String(q.d)) || String(p.id).localeCompare(String(q.id)));
}
// The voice log (audio.js, S.voiceLog) — one shape on every device:
//   flags   [{ t, at, v, ids, ns, ov }]  recordings flagged ⚑: text, when
//           last flagged, pack version, the id of every time it was
//           flagged, its notes [{ n, id }] (id: the flagging that wrote it)
//           and the notes an edit replaced (their ids)
//   misses  [{ t, at, ids }]  phrases the app said with the phone's voice
//           because the pack has no recording: text, when first noted, the
//           id of every time a device noted it
//   quiet   [{ t, at, ids, ex, exAt }]  places where an answer was given
//           and nothing was said ("Type Rush · right answer"): the place,
//           when first noted, the id of every time (the newest
//           SYNC_VL_QUIET_IDS: the count shown), the last example. Only
//           present when it has entries (logs from before it stay as they were).
//   done    [id]  every entry id dealt with (its recording replaced, say)
// Every flagging and every noting gets its own id where it happens (time +
// random, audio.js) — so nothing below depends on any device's clock.
//
// Nothing anyone wrote is lost:
//   • Every entry of every device is kept — one per phrase: a flag with the
//     notes of every device (a note goes only when an edit replaced it on a
//     device that had it — ov), a miss with the first time it was noted.
//   • An entry leaves only once ALL its ids are done. A device that still
//     has it drops it when it merges; a phrase flagged or noted again, or a
//     note written, since — anywhere, whatever that device's clock says — has a new id
//     and stays.
//   • The log is bounded by size (a Firestore doc holds 1 MB): past
//     SYNC_VL_MAX_CHARS the oldest entries would go — far beyond any real
//     log; Settings asks for a copy long before (audio.js). `done` keeps the
//     newest SYNC_VL_DONE_MAX ids; an id it forgot can at worst list an old
//     entry again (from a device unsynced since), never lose one.
// Canonical: sorted, so merging a log with itself or with nothing gives it
// back unchanged — and the same result in either order.
const SYNC_VL_MAX_CHARS = 300000; // flags + misses as JSON (≤ ~600 KB stored)
const SYNC_VL_DONE_MAX = 6000;
const SYNC_VL_OV_MAX = 60;
const SYNC_VL_QUIET_IDS = 20;     // = AUDIO_QUIET_IDS (audio.js)
const syncVlStr = x => typeof x === "string" && x !== "";
// An entry written before entries had ids: one made from what it holds
// (the same on every device, so merges still agree).
function syncVlIds(e, kind) {
  const ids = Array.isArray(e.ids) ? e.ids.filter(syncVlStr) : [];
  return ids.length ? ids : ["~" + syncHash(kind + "\n" + e.t.trim() + "\n" + syncNum(e.at))];
}
function syncVlNotes(e, ids) {
  // (a note as one string `n`: the log's first synced shape)
  const ns = Array.isArray(e.ns) ? e.ns : typeof e.n === "string" ? [{ n: e.n, id: ids[0] }] : [];
  return ns.filter(x => syncIsObj(x) && typeof x.n === "string" && x.n.trim() !== "")
    .map(x => ({ n: x.n.trim(), id: syncVlStr(x.id) ? x.id : "~" + syncHash("n\n" + e.t.trim() + "\n" + x.n.trim() + "\n" + syncNum(x.at)) }));
}
const syncVlSorted = set => [...set].sort();
function syncMergeVoiceLog(a, b) {
  const sides = [a, b].filter(syncIsObj);
  const list = (o, k) => (Array.isArray(o[k]) ? o[k] : []).filter(e => syncIsObj(e) && typeof e.t === "string" && e.t.trim() !== "");
  const done = new Set();
  sides.forEach(o => (Array.isArray(o.done) ? o.done : []).forEach(x => { if (syncVlStr(x)) done.add(x); }));
  const flags = new Map();
  sides.forEach(o => list(o, "flags").forEach(e => {
    const t = e.t.trim(), at = syncNum(e.at), ids = syncVlIds(e, "f"), ns = syncVlNotes(e, ids);
    let f = flags.get(t);
    if (!f) flags.set(t, f = { t, at, v: undefined, vAt: -1, ids: new Set(), ns: new Map(), ov: new Set() });
    f.at = Math.max(f.at, at);
    const v = e.v !== undefined && e.v !== null && e.v !== "" ? e.v : undefined;
    if (v !== undefined && (at > f.vAt || (at === f.vAt && String(v) > String(f.v)))) { f.v = v; f.vAt = at; }
    ids.forEach(x => f.ids.add(x));
    ns.forEach(x => { f.ids.add(x.id); if (!f.ns.has(x.id)) f.ns.set(x.id, x.n); });
    (Array.isArray(e.ov) ? e.ov : []).forEach(x => { if (syncVlStr(x)) f.ov.add(x); });
  }));
  const misses = new Map();
  sides.forEach(o => list(o, "misses").forEach(e => {
    const t = e.t.trim(), at = syncNum(e.at);
    let m = misses.get(t);
    if (!m) misses.set(t, m = { t, at, ids: new Set() });
    m.at = Math.min(m.at, at);
    syncVlIds(e, "m").forEach(x => m.ids.add(x));
  }));
  const quiet = new Map();
  sides.forEach(o => list(o, "quiet").forEach(e => {
    const t = e.t.trim(), at = syncNum(e.at);
    let q = quiet.get(t);
    if (!q) quiet.set(t, q = { t, at, ids: new Set(), ex: undefined, exAt: -1 });
    q.at = Math.min(q.at, at);
    syncVlIds(e, "q").forEach(x => q.ids.add(x));
    const ex = typeof e.ex === "string" && e.ex !== "" ? e.ex : undefined, exAt = syncNum(e.exAt);
    if (ex !== undefined && (exAt > q.exAt || (exAt === q.exAt && ex > q.ex))) { q.ex = ex; q.exAt = exAt; }
  }));
  const allDone = ids => [...ids].every(x => done.has(x));
  const out = { flags: [], misses: [], done: [] };
  flags.forEach(f => {
    if (allDone(f.ids)) return;
    const o = { t: f.t, at: f.at };
    if (f.v !== undefined) o.v = f.v;
    o.ids = syncVlSorted(f.ids);
    o.ns = [...f.ns.entries()].filter(([id]) => !f.ov.has(id)).sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0)).map(([id, n]) => ({ n, id }));
    const ov = syncVlSorted(f.ov).slice(-SYNC_VL_OV_MAX);
    if (ov.length) o.ov = ov;
    out.flags.push(o);
  });
  misses.forEach(m => { if (!allDone(m.ids)) out.misses.push({ t: m.t, at: m.at, ids: syncVlSorted(m.ids) }); });
  const qs = [];
  quiet.forEach(q => {
    const ids = syncVlSorted([...q.ids].filter(x => !done.has(x))).slice(-SYNC_VL_QUIET_IDS);
    if (!ids.length) return;
    const o = { t: q.t, at: q.at, ids };
    if (q.ex !== undefined) { o.ex = q.ex; o.exAt = q.exAt; }
    qs.push(o);
  });
  const byTime = (x, y) => x.at - y.at || (x.t < y.t ? -1 : x.t > y.t ? 1 : 0);
  out.flags.sort(byTime); out.misses.sort(byTime); qs.sort(byTime);
  // the size bound: the oldest entries first (never reached in real use)
  const lists = [out.flags, out.misses, qs];
  let size = lists.flat().reduce((n, e) => n + JSON.stringify(e).length + 1, 0);
  while (size > SYNC_VL_MAX_CHARS && lists.some(l => l.length)) {
    const from = lists.filter(l => l.length).reduce((a, l) => (l[0].at < a[0].at ? l : a));
    size -= JSON.stringify(from.shift()).length + 1;
  }
  if (qs.length) out.quiet = qs;
  // (ids start with their time in base 36: the newest sort last)
  out.done = syncVlSorted(done).slice(-SYNC_VL_DONE_MAX);
  return out;
}
// How full the log is (0…1 of SYNC_VL_MAX_CHARS): Settings asks for a copy.
function syncVoiceLogFill(log) {
  if (!syncIsObj(log)) return 0;
  const n = ["flags", "misses", "quiet"].flatMap(k => (Array.isArray(log[k]) ? log[k] : [])).reduce((a, e) => a + JSON.stringify(e).length + 1, 0);
  return n / SYNC_VL_MAX_CHARS;
}

// Merge two progress states. Neither input is modified.
//   local, cloud  full states (words included, no sync-only fields)
//   opts.base     syncScalarsOf() of the last state both descend from,
//                 or null when unknown
//   opts.baseWords per word, the counts both sides started from
//                 ({ key: [correct, wrong, near] }); words not in it, or
//                 no map at all, keep the higher count
//   opts.localWins true when local's whole-object fields (quests, path,
//                 settings…) should be kept rather than cloud's
// A day's plan numbers in the usage history (usage-log.js, the "plan"
// event; mk: when that plan was made) are one plan's: when two copies made
// different plans for the day, one is kept whole — not the higher of each
// number, which kept the backlog a copy that hadn't synced yet saw (a
// phone back from the background: 673 "overdue" on a morning with none).
// Kept: one made from a synced copy (no pre), then the plan in force
// today, then the later one. The brake's reading (brk) goes with it.
function syncPickDayPlans(days, ld, cd, inForce) {
  Object.keys(days).forEach(day => {
    const A = ld[day] || {}, B = cd[day] || {}, a = A.plan, b = B.plan;
    if (!syncIsObj(a) || !syncIsObj(b) || !a.mk || !b.mk) return;
    const out = days[day];
    if (a.mk === b.mk) {
      // the same plan: marked as unsynced only while both copies say so
      if (!(a.pre && b.pre)) delete out.plan.pre;
      return;
    }
    const rank = p => [p.pre ? 0 : 1, syncIsObj(inForce) && inForce.day === day && inForce.at === p.mk ? 1 : 0, p.mk];
    const ra = rank(a), rb = rank(b);
    const i = ra.findIndex((x, k) => x !== rb[k]);
    const pick = i >= 0 && rb[i] > ra[i] ? b : a;
    out.plan = syncClone(pick);
    const brk = [A.brk, B.brk].find(k => syncIsObj(k) && k.mk === pick.mk);
    if (brk) out.brk = syncClone(brk);
    else if ([A.brk, B.brk].some(k => syncIsObj(k) && k.mk)) delete out.brk; // (another plan's reading)
  });
}

function mergeStates(local, cloud, opts = {}) {
  local = syncIsObj(local) ? local : {};
  cloud = syncIsObj(cloud) ? cloud : {};
  const localWins = !!opts.localWins;
  const base = syncIsObj(opts.base) ? opts.base : null;
  const [win, lose] = localWins ? [local, cloud] : [cloud, local];
  const { words: _w1, usageArchive: _u1, learn: _l1, writing: _wr1, voiceLog: _vl1, ...winRest } = win;
  const out = syncClone(winRest);
  // A field only the other side has (a save from an older version) is kept.
  Object.keys(lose).forEach(k => { if (!(k in out) && !["words", "usageArchive", "learn", "writing", "voiceLog"].includes(k)) out[k] = syncClone(lose[k]); });
  // Pieces only one side changed since the shared state: from that side.
  const changed = syncChanges(local, cloud, base);
  Object.entries(changed).forEach(([p, who]) => syncTake(out, p, who === "l" ? local : cloud));

  // Resets: deck → latest reset time; "reset all" applies to every deck.
  const resets = syncDeepMax(local.resets || {}, cloud.resets || {});
  const resetAll = Math.max(syncNum(local.resetAllAt), syncNum(cloud.resetAllAt));
  if (Object.keys(resets).length) out.resets = resets;
  if (resetAll) out.resetAllAt = resetAll;
  const cutFor = deckId => Math.max(syncNum(resets[deckId]), resetAll);
  // A side whose "reset all" is newer than the other's: its earned
  // collections and bests stand as they are (the reset was meant).
  const lr = syncNum(local.resetAllAt), cr = syncNum(cloud.resetAllAt);
  const resetSide = lr > cr ? local : cr > lr ? cloud : null;

  if (syncIsObj(local.quests) && syncIsObj(cloud.quests)) {
    const lq = local.quests, cq = cloud.quests, ld = String(lq.day || ""), cd = String(cq.day || "");
    const useLocal = syncLocalDay(ld, cd, syncQuestProgress(lq), syncQuestProgress(cq), syncQuestTouched(local), syncQuestTouched(cloud));
    const src = useLocal ? lq : cq;
    // An untouched day rolled over on an old copy is dropped whole: what
    // that rollover changed (freezes spent, the week, the saga…) was worked
    // out from stale progress — the day is rolled again on the merged one.
    const reroll = ld !== cd && src.day < (useLocal ? cd : ld);
    const Q = syncClone(src);
    if (!reroll) Object.entries(changed).forEach(([p, who]) => {
      const k = p.startsWith("quests.") ? p.slice(7) : null;
      if (k && !SYNC_QUEST_DAY_KEYS.includes(k)) { const v = (who === "l" ? lq : cq)[k]; if (v === undefined) delete Q[k]; else Q[k] = syncClone(v); }
    });
    out.quests = Q;
    // The study day's clock (config.js, THE STUDY DAY) goes with the day
    // its quests are on.
    const dcA = (useLocal ? local : cloud).dayClock, dcB = (useLocal ? cloud : local).dayClock;
    const dc = syncIsObj(dcA) ? syncClone(dcA) : syncIsObj(dcB) ? syncClone(dcB) : null;
    // (the same day on both: whatever either did on it counts)
    if (dc && syncIsObj(dcA) && syncIsObj(dcB) && dcA.day === dcB.day) {
      dc.act = Math.max(syncNum(dcA.act), syncNum(dcB.act));
      const last = Math.max(syncNum(dcA.last), syncNum(dcB.last)); // the day's last study moment, on either
      if (last) dc.last = last;
    }
    if (dc) out.dayClock = dc; else delete out.dayClock;
  }
  if (syncIsObj(local.path) && syncIsObj(cloud.path)) {
    const pathTouched = st => syncPathProgress(st) > 0 || (syncIsObj(st.quests) && st.quests.day === syncPathDay(st.path) && syncQuestTouched(st));
    const useLocal = syncLocalDay(syncPathDay(local.path), syncPathDay(cloud.path), syncPathProgress(local), syncPathProgress(cloud), pathTouched(local), pathTouched(cloud));
    const src = useLocal ? local.path : cloud.path;
    SYNC_PATH_DAY_KEYS.forEach(k => { if (src[k] === undefined) delete out.path[k]; else out.path[k] = syncClone(src[k]); });
    ["lastActiveDay", "planDoneOn"].forEach(k => {
      const v = [local.path[k], cloud.path[k]].filter(x => typeof x === "string").sort().pop();
      if (v !== undefined) out.path[k] = v;
    });
  }

  out.words = syncMergeWords(local.words, cloud.words, localWins, cutFor, syncIsObj(opts.baseWords) ? opts.baseWords : null);

  SYNC_ADD_PATHS.forEach(p => {
    const l = syncNum(syncGet(local, p)), c = syncNum(syncGet(cloud, p));
    let v;
    if (base && typeof base[p] === "number") v = Math.max(0, base[p] + (l - base[p]) + (c - base[p]));
    else v = resetSide ? syncNum(syncGet(resetSide, p)) : Math.max(l, c);
    if (syncGet(local, p) !== undefined || syncGet(cloud, p) !== undefined) syncSet(out, p, v);
  });
  SYNC_MAX_PATHS.forEach(p => {
    const l = syncGet(local, p), c = syncGet(cloud, p);
    if (l === undefined && c === undefined) return;
    syncSet(out, p, resetSide ? syncGet(resetSide, p) : Math.max(syncNum(l), syncNum(c)));
  });
  SYNC_MAX_MAPS.forEach(p => {
    const l = syncGet(local, p), c = syncGet(cloud, p);
    if (l === undefined && c === undefined) return;
    const [w, x] = localWins ? [l, c] : [c, l];
    syncSet(out, p, resetSide ? syncClone(syncGet(resetSide, p)) : syncDeepMax(syncIsObj(w) ? w : {}, syncIsObj(x) ? x : {}));
  });
  SYNC_SET_PATHS.forEach(p => {
    const l = syncGet(local, p), c = syncGet(cloud, p);
    if (!Array.isArray(l) && !Array.isArray(c)) return;
    if (resetSide) { syncSet(out, p, syncClone(syncGet(resetSide, p))); return; }
    const all = [...new Set([...(Array.isArray(l) ? l : []), ...(Array.isArray(c) ? c : [])])];
    if (all.every(x => typeof x === "string")) all.sort();
    syncSet(out, p, all); // (studied days never trimmed: quests.js replays the 🧊 freezes from them)
  });
  if (local.lastLoginDate || cloud.lastLoginDate)
    out.lastLoginDate = [local.lastLoginDate || "", cloud.lastLoginDate || ""].sort().pop();
  SYNC_DAY_COUNTERS.forEach(([n, d, claimed]) => {
    const ld = String(local[d] || ""), cd = String(cloud[d] || "");
    if (!ld && !cd) return;
    if (ld === cd) {
      out[n] = Math.max(syncNum(local[n]), syncNum(cloud[n]));
      if (claimed) out[claimed] = [...new Set([...(local[claimed] || []), ...(cloud[claimed] || [])])];
    } else {
      const src = ld > cd ? local : cloud;
      out[d] = src[d]; out[n] = syncNum(src[n]);
      if (claimed) out[claimed] = syncClone(src[claimed] || []);
    }
  });
  // Word text overrides: both sides' edits, the preferred side's on a clash.
  if (local.wordEdits || cloud.wordEdits)
    out.wordEdits = { ...syncClone(lose.wordEdits || {}), ...syncClone(win.wordEdits || {}) };

  // Usage history (recent days in meta, older years archived): per day,
  // the higher counts.
  if (local.usage || cloud.usage) {
    out.usage = syncClone(win.usage || {});
    const ld = (local.usage || {}).days || {}, cd = (cloud.usage || {}).days || {};
    out.usage.days = syncDeepMax(ld, cd);
    syncPickDayPlans(out.usage.days, ld, cd, syncIsObj(out.path) ? out.path.plan : null);
  }
  if (local.usageArchive || cloud.usageArchive) {
    const ua = {};
    new Set([...Object.keys(local.usageArchive || {}), ...Object.keys(cloud.usageArchive || {})]).forEach(y => {
      ua[y] = syncDeepMax((local.usageArchive || {})[y] || {}, (cloud.usageArchive || {})[y] || {});
    });
    out.usageArchive = ua;
  }
  // Learning log (verbs): per verb the higher counts, histories combined.
  if (local.learn || cloud.learn) {
    const ll = local.learn || {}, cl = cloud.learn || {};
    const L = syncClone(localWins ? ll : cl);
    const lv = ll.verbs || {}, cv = cl.verbs || {}, verbs = {};
    new Set([...Object.keys(lv), ...Object.keys(cv)]).forEach(v => {
      const a = lv[v], b = cv[v];
      if (!syncIsObj(a) || !syncIsObj(b)) { verbs[v] = syncClone(syncIsObj(a) ? a : b); return; }
      const { mh: am, ...ar } = a, { mh: bm, ...br } = b;
      verbs[v] = syncDeepMax(ar, br);
      if (am || bm) verbs[v].mh = syncUnionList(am, bm, SYNC_MH_CAP);
    });
    L.verbs = verbs;
    if (ll.since || cl.since) L.since = [ll.since, cl.since].filter(Boolean).sort()[0];
    // (The writing journal's first home: both sides' texts, moved to
    // S.writing on load — course-de.js.)
    if (Array.isArray(ll.wr) || Array.isArray(cl.wr)) L.wr = syncWritingUnion(ll.wr, cl.wr);
    out.learn = L;
  }
  // The writing journal (course-de.js): a year at a time, every text of
  // both sides (by id) — nothing is ever dropped; corrected on either side
  // stays corrected.
  if (syncIsObj(local.writing) || syncIsObj(cloud.writing)) {
    const lw = syncIsObj(local.writing) ? local.writing : {}, cw = syncIsObj(cloud.writing) ? cloud.writing : {}, W = {};
    new Set([...Object.keys(lw), ...Object.keys(cw)]).forEach(y => { W[y] = syncWritingUnion(lw[y], cw[y]); });
    out.writing = W;
  }
  // The verb track (verb-track.js): tense states, quiz scores and opened
  // sheets — the higher; coverage cells — those of both; switched on or
  // off — whichever side decided last (onAt); today's counters — the
  // later day's, the higher on the same day (today's sheets: those of
  // both, each sheet's plan answers the higher).
  if (syncIsObj(local.verb) || syncIsObj(cloud.verb)) {
    const lv = syncIsObj(local.verb) ? local.verb : {}, cv = syncIsObj(cloud.verb) ? cloud.verb : {};
    const V = syncClone(localWins ? lv : cv);
    ["tu", "sh", "sr", "ma", "qm"].forEach(k => { V[k] = syncDeepMax(syncIsObj(lv[k]) ? lv[k] : {}, syncIsObj(cv[k]) ? cv[k] : {}); });
    const cov = {};
    [lv.cov, cv.cov].forEach(m => { if (syncIsObj(m)) Object.entries(m).forEach(([k, b]) => { cov[k] = (cov[k] || 0) | syncNum(b); }); });
    V.cov = cov;
    if (lv.seedV !== undefined || cv.seedV !== undefined) V.seedV = Math.max(syncNum(lv.seedV), syncNum(cv.seedV));
    const dec = syncNum(lv.onAt) >= syncNum(cv.onAt) ? lv : cv;
    if (lv.onAt !== undefined || cv.onAt !== undefined) { V.on = dec.on || ""; V.onAt = syncNum(dec.onAt); if (dec.seed) V.seed = syncClone(dec.seed); }
    const ld = String(lv.day || ""), cd = String(cv.day || "");
    if (ld === cd) {
      ["ni", "nc", "ns"].forEach(k => { V[k] = Math.max(syncNum(lv[k]), syncNum(cv[k])); });
      ["su", "sq"].forEach(k => { V[k] = syncDeepMax(syncIsObj(lv[k]) ? lv[k] : {}, syncIsObj(cv[k]) ? cv[k] : {}); });
    } else {
      const src = ld > cd ? lv : cv; V.day = src.day || "";
      ["ni", "nc", "ns"].forEach(k => { V[k] = syncNum(src[k]); });
      ["su", "sq"].forEach(k => { V[k] = syncIsObj(src[k]) ? syncClone(src[k]) : {}; });
    }
    out.verb = V;
  }
  // The course (course-de.js, both apps): each section as far as either
  // side got it (state, quiz and test-out scores), drill-set counts and
  // quiz misses — the higher; when it started — the earlier; minutes and
  // rotations — the side whose settings win; today's parts — the later
  // day's, both sides' on the same day.
  if (syncIsObj(local.course) || syncIsObj(cloud.course)) {
    const lc = syncIsObj(local.course) ? local.course : {}, cc = syncIsObj(cloud.course) ? cloud.course : {};
    const K = syncClone(localWins ? lc : cc);
    ["sec", "ds", "qm"].forEach(k => { K[k] = syncDeepMax(syncIsObj(lc[k]) ? lc[k] : {}, syncIsObj(cc[k]) ? cc[k] : {}); });
    // (📖 Read and listen — course-read.js: the best of both sides; no key where nobody opened it)
    if (syncIsObj(lc.rd) || syncIsObj(cc.rd)) K.rd = syncDeepMax(syncIsObj(lc.rd) ? lc.rd : {}, syncIsObj(cc.rd) ? cc.rd : {});
    const since = [lc.since, cc.since].filter(Boolean).sort()[0];
    if (since) K.since = since;
    // The days a text was the day's big exercise (the last 200): both sides'.
    if (syncIsObj(lc.td) || syncIsObj(cc.td)) {
      const T = { ...(syncIsObj(cc.td) ? cc.td : {}), ...(syncIsObj(lc.td) ? lc.td : {}) };
      if (syncIsObj(cc.td) && !localWins) Object.assign(T, cc.td);
      K.td = Object.fromEntries(Object.entries(T).filter(([d, v]) => typeof v === "string").sort((a, b) => a[0] < b[0] ? -1 : 1).slice(-200));
    }
    // The days I studied (the last 60): both sides'. The last sheet and
    // the last contrast day: the later.
    if (Array.isArray(lc.seen) || Array.isArray(cc.seen)) K.seen = [...new Set([...(Array.isArray(lc.seen) ? lc.seen : []), ...(Array.isArray(cc.seen) ? cc.seen : [])])].filter(d => typeof d === "string").sort().slice(-60);
    ["last", "cd"].forEach(k => { const v = [lc[k], cc[k]].filter(x => typeof x === "string").sort().pop(); if (v) K[k] = v; });
    // The days the course had nothing new: both sides' (the last 28).
    if (Array.isArray(lc.idle) || Array.isArray(cc.idle)) K.idle = [...new Set([...(Array.isArray(lc.idle) ? lc.idle : []), ...(Array.isArray(cc.idle) ? cc.idle : [])])].filter(d => typeof d === "string").sort().slice(-28);
    // The mocks (🎓 Exam, two a month — course-de.js; a key a mock, the monthly
    // ones of before under their month): every one either side has — its result as
    // first taken (the earlier attempt counts — but one whose listening was done before
    // one that ran out of time, z), the day it opened (the earlier). One under way
    // (run): the side further along; gone once its result is in.
    if (syncIsObj(lc.mock) || syncIsObj(cc.mock)) {
      const hist = {}, open = {};
      [lc.mock, cc.mock].filter(syncIsObj).forEach(src => {
        if (syncIsObj(src.hist)) Object.entries(src.hist).forEach(([m, h]) => { if (syncIsObj(h) && typeof h.d === "string" && (!hist[m] || (!!h.z !== !!hist[m].z ? !h.z : h.d < hist[m].d))) hist[m] = syncClone(h); });
        if (syncIsObj(src.open)) Object.entries(src.open).forEach(([m, d]) => { if (typeof d === "string" && (!open[m] || d < open[m])) open[m] = d; });
      });
      K.mock = { open, hist };
      const run = syncMockRuns(syncIsObj(lc.mock) ? lc.mock.run : null, syncIsObj(cc.mock) ? cc.mock.run : null, hist);
      if (run) K.mock.run = run;
    }
    const ld = String(lc.day || ""), cd = String(cc.day || "");
    if (ld === cd) ["dd", "dq"].forEach(k => { K[k] = syncDeepMax(syncIsObj(lc[k]) ? lc[k] : {}, syncIsObj(cc[k]) ? cc[k] : {}); });
    else { const src = ld > cd ? lc : cc; K.day = src.day || ""; ["dd", "dq"].forEach(k => { K[k] = syncIsObj(src[k]) ? syncClone(src[k]) : {}; }); }
    out.course = K;
  }
  // Where the placement test put me (placement.js).
  if (syncIsObj(local.placement) || syncIsObj(cloud.placement)) out.placement = syncMergePlacement(local.placement, cloud.placement);
  // The voice log: both sides' entries, minus what is dealt with on either side.
  if (syncIsObj(local.voiceLog) || syncIsObj(cloud.voiceLog)) out.voiceLog = syncMergeVoiceLog(local.voiceLog, cloud.voiceLog);
  out.savedAt = Math.max(syncNum(local.savedAt), syncNum(cloud.savedAt));
  return out;
}
