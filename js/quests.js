// ── DAILY QUESTS · RANDOM EVENTS · CHESTS ─────
// Four quests a day, drawn at random from ~100 templates (one per
// slot), sized so that finishing all four ≈ the daily goal (S.dailyGoal,
// set in Settings). No day themes: every day is a fresh draw, with
// rules behind the randomness so it stays fair:
//   • anti-repeat — no template within 5 days, one per family per day
//   • feasibility — nothing you can't do today (no repair quest with
//     nothing to repair, no time window that's already passed, …)
//   • balance — families not seen for 6 days get a boost
//   • recall ≥ 60% of the day, games ≤ 30%
//   • sound/voice never required: audio quests always have a text
//     route, a free 🔇 swap, and are never drawn in Quiet mode
//
// Random events on top: ✨ double-reward quest, ⚡ flash quest, 🍀 lucky
// chest drop (with a pity timer), 🌟 golden words, a weekly 3-chapter
// saga and an optional weekend bonus quest.
//
// State: S.quests (meta doc, synced) — small aggregates only.

const QUEST_SLOTS = ["A", "B", "C", "D"];
const QUEST_SLOT_INFO = {
  A: { name: "Core", share: 0.45, xp: 50 },
  B: { name: "Growth", share: 0.15, xp: 40 },
  C: { name: "Arcade", share: 0.25, xp: 40 },
  D: { name: "Wildcard", share: 0.15, xp: 60 },
};
const QUEST_NO_REPEAT_DAYS = 5;
// The "Day complete" moment still to show: the day it was earned on, in
// memory only — never saved or synced, so it can't outlive its day,
// follow a reload or reach another device (dayCompletePending).
let questDayCompleteDay = "";
// Chest items you can hold at most (⚡ boosts have no cap: they're used
// up by themselves). One past its cap turns into XP — the other items'
// odds never change.
const FREEZE_CAP = 2, SHIELD_CAP = 2, TOKEN_CAP = 5, BOOST_RATE = 0.5;
// ❤️ Boss hearts: a 👑 deck boss allows one heart per 20 of its words
// (rounded up), and you can hold as many as the biggest deck allows.
const HEART_WORDS = 20;
function deckHeartLimit(n) { return Math.ceil((n || 0) / HEART_WORDS); }
function heartCap() {
  if (typeof vocabGroups !== "function") return 8;
  let max = 0;
  vocabGroups().forEach(g => g.decks.forEach(d => { max = Math.max(max, d.words.length); }));
  return Math.max(1, deckHeartLimit(max));
}

function migrateQuests() {
  if (!S.quests || typeof S.quests !== "object") S.quests = {};
  const Q = S.quests;
  if (typeof Q.day !== "string") Q.day = "";
  if (!Array.isArray(Q.list)) Q.list = [];
  // The "Day complete" moment once lived here and was saved (and synced)
  // with the quests: a day finished but never "continued" carried it into
  // the next day. It lives in memory now (questDayCompleteDay).
  delete Q._showDayComplete;
  if (!Array.isArray(Q.history)) Q.history = [];
  if (!Q.m || typeof Q.m !== "object") Q.m = freshQuestCounters();
  if (!Array.isArray(Q.qdays)) Q.qdays = [];
  if (!Array.isArray(Q.frozen)) Q.frozen = [];
  if (!Array.isArray(Q.kept)) Q.kept = [];
  if (!(Q.freezes >= 0)) Q.freezes = 0;
  if (!(Q.tokens >= 0)) Q.tokens = 0;
  if (!(Q.boosts >= 0)) Q.boosts = 0;
  if (!(Q.shields >= 0)) Q.shields = 0;
  if (!(Q.keys >= 0)) Q.keys = 0;
  if (!(Q.hearts >= 0)) Q.hearts = 0;
  if (Q.hearts > heartCap()) Q.hearts = heartCap();
  if (Q.freezes > FREEZE_CAP) Q.freezes = FREEZE_CAP;
  if (Q.shields > SHIELD_CAP) Q.shields = SHIELD_CAP;
  if (Q.tokens > TOKEN_CAP) Q.tokens = TOKEN_CAP;
  if (!Array.isArray(Q.idioms)) Q.idioms = [];
  if (!Q.chest || typeof Q.chest !== "object") Q.chest = { opened: 0, sinceRare: 0, sinceEpic: 0, sinceLeg: 0 };
  if (!Array.isArray(Q.pending)) Q.pending = [];
  if (!Q.cos || typeof Q.cos !== "object") Q.cos = { owned: [], on: {} };
  if (!Array.isArray(Q.cos.owned)) Q.cos.owned = [];
  if (!Q.cos.on || typeof Q.cos.on !== "object") Q.cos.on = {};
  if (!(Q.luckySince >= 0)) Q.luckySince = 0;
  if (!(Q.luckPts >= 0)) Q.luckPts = 0;
  if (!(Q.luckyToday >= 0)) Q.luckyToday = 0;
  if (!Array.isArray(Q.missedYesterday)) Q.missedYesterday = [];
  if (!(Q.prevOk >= 0)) Q.prevOk = 0;
  if (!Q.saga || typeof Q.saga !== "object") Q.saga = null;
  if (!Q.week || typeof Q.week !== "object") Q.week = { key: "", ok: 0, bosses: 0, days: 0, up: 0, stars: 0, games: [], locked: 0, weeklyChest: false };
  if (!(Q.gold >= 0)) Q.gold = 0;
  if (!(Q.lucky >= 0)) Q.lucky = 0;
  if (!(Q.flashes >= 0)) Q.flashes = 0;
  if (!(Q.sagas >= 0)) Q.sagas = 0;
}
function freshQuestCounters() {
  return {
    ok: 0, typed: 0, typedNoHint: 0, typedSinceHint: 0, hints: 0, path: 0, pathAll: 0, game: 0, voice: 0, ear: 0,
    pos: { verb: 0, noun: 0, adj: 0 }, art: 0, rev: 0, cloze: 0, umlaut: 0, fast: 0,
    up: 0, known: 0, strong: 0, locked: 0, repaired: 0, unflagged: 0, rescued: 0, spot: 0, spotRun: 0, spotBest: 0,
    met: 0, metBeforeNoon: 0, metDeck: {}, decks: {}, levels: {}, upDeck: {}, upLevel: {},
    run: 0, bestRun: 0, runs15: 0, runs8: 0, cleanStart: 0, cleanBroken: false,
    sessions: [], sittingMax: 0, games: {}, gameDistinct: 0, gold: 0, bonusCleared: 0,
    timerWins: {}, bosses: 0, bossPerfect: 0, bossFast: 0, deckBosses: {}, weakBoss: 0, worldDmg: 0,
    rankUps: 0, rankUpIds: {}, twistWins: 0, dailyDone: 0, mixDone: 0, bests: {}, retro: 0,
    genderRun: 0, plural: 0, conj: 0, thread: 0, timeline: 0, builderFirst: 0, matchClean: 0, rainClean: 0, scrambleNoHint: 0,
    typeRushNoHint: 0, tfRun: 0, clozeNoPeek: 0, listenNoReplay: 0, blitzFast: 0, blitzPts: 0, maxCombo: 0, memoryClear: 0,
    missedKeys: [], fixedSameDay: 0, comeback: 0, stale30: 0, hard: 0, focus: {}, wotd: [], b2b: 0, lastGameEnd: 0,
    ankiDone: 0, gCollected: 0, pCollected: 0, gSteps: 0, pSteps: 0, coreDoneAt: 0, vxOk: 0, vxCells: 0, vxFixed: 0, vxTenseSure: 0,
  };
}

// ── DAY ROLLOVER ──────────────────────────────
function questEnsureToday() {
  migrateQuests();
  questRestoreDays();
  questFreezeSync();
  questFreezeGift();
  const Q = S.quests, today = todayISO();
  if (Q.day === today && Q.list.length) { questSwapUnusedAnki(); questSwapForSpeak(); questSwapRetired(); questEase(); questSwapStuck(); questMarkKept(); return false; }
  if (Q.day > today) {
    // The quests are on a later day than the clock (a time-zone change —
    // config.js, THE STUDY DAY). A day studied on is the day in progress:
    // the study day is set to it (a sync can bring one in from a device
    // that still has its old clock record) and kept.
    const m = Q.m || {};
    if (daysBetween(today, Q.day) <= DAY_HOLD_MAX && Q.list.length
      && (m.ok > 0 || m.game > 0 || Q.dayDone || Q.list.some(q => q && q.done))) {
      S.dayClock = { day: Q.day, start: clockDayStart(0) };
      if (todayISO() === Q.day) return questEnsureToday();
    }
    // Nothing done on it: it hasn't begun — today's quests come fresh,
    // and freezes spent on days that aren't over yet come back.
    questBackTo(today);
  } else if (Q.day) questCloseDay(Q.day, today);
  Q.day = today;
  Q.m = freshQuestCounters();
  Q.dayDone = false;
  Q.flash = null;
  Q.weekend = null;
  Q.dbl = -1;
  questGenerate();
  questEnsureWeek();
  saveLocalOnly();
  return true;
}
function questCloseDay(prevDay, today) {
  const Q = S.quests;
  const gap = daysBetween(prevDay, today);
  Q.missedYesterday = gap === 1 ? (Q.m.missedKeys || []).slice(0, 60) : [];
  Q.prevOk = gap === 1 ? (Q.m.ok || 0) : 0;
  Q.history.push({ day: prevDay, tpls: Q.list.map(q => q.tpl) });
  if (Q.history.length > 21) Q.history = Q.history.slice(-21);
  // Streak freezes: missed days are covered while freezes last, worked
  // out again from the ledger (questFreezeSync).
  questFreezeSync(); // (kept days are never trimmed: the ledger replays from them)
}

// ── 🧊 FREEZES: THE LEDGER ────────────────────
// Which missed days a freeze covers, and how many you hold, are worked out
// by replaying the days in order — the way one device that saw everything
// would have spent them: a day nobody studied (not all quests, not kept)
// takes a freeze while the streak runs up to it and one is left; with
// none left the streak breaks, and later missed days stay uncovered until
// a studied day starts it again. The replay starts from facts two devices
// can't lose when they sync (sync-merge.js: per entry):
//   mig  "m:<day>" → the freezes held when the ledger began on a device
//        (the earliest counts)
//   got  one entry per freeze received → the day it came (a chest's has
//        its own key: two devices' chests both count, one never twice)
// and the studied days (qdays, kept — synced as the union, never trimmed).
// A ledger begun under a wrong clock (a day ahead of today) replays
// nothing until today reaches it.
// It used to be the number itself, from whichever device saved last, with
// freezes spent at each rollover from that device's copy: a device opening
// on an old copy spent a freeze on a day another device had studied
// (2026-11-30), and a freeze spent or received on one device before the
// other's synced was lost. Days before the ledger began keep their freezes
// as they were.
const FZ_GIFT = "gift-2026-11-30";
function fzLedger() {
  const Q = S.quests;
  if (!Q.fz || typeof Q.fz !== "object" || !Q.fz.mig || typeof Q.fz.mig !== "object" || !Object.keys(Q.fz.mig).some(k => k.startsWith("m:")))
    Q.fz = { mig: { ["m:" + todayISO()]: Math.min(FREEZE_CAP, Math.max(0, Q.freezes || 0)) }, got: {} };
  if (!Q.fz.got || typeof Q.fz.got !== "object") Q.fz.got = {};
  return Q.fz;
}
// Replay: { covered: days a freeze covers, held: freezes held now, start }.
function fzReplay() {
  const today = todayISO();
  const Q = S.quests, z = fzLedger();
  const from = Object.keys(z.mig).filter(k => /^m:\d{4}-\d\d-\d\d$/.test(k) && z.mig[k] >= 0).sort()[0];
  const start = from.slice(2) < today ? from.slice(2) : today;
  const counted = new Set([...(Q.qdays || []), ...(Q.kept || [])]);
  const before = new Set((Q.frozen || []).filter(d => typeof d === "string" && d < start)); // (as they were)
  const came = {};
  // (received before the ledger began — the 2026-11-30 freeze: at its start)
  Object.values(z.got).forEach(d => { if (typeof d !== "string") return; const k = d < start ? start : d; came[k] = (came[k] || 0) + 1; });
  let held = Math.min(FREEZE_CAP, z.mig[from]), alive = counted.has(addDays(start, -1)) || before.has(addDays(start, -1));
  const covered = [];
  for (let d = start; d < today; d = addDays(d, 1)) {
    held = Math.min(FREEZE_CAP, held + (came[d] || 0));
    if (counted.has(d)) { alive = true; continue; }
    if (alive && held > 0) { held--; covered.push(d); continue; }
    alive = false;
  }
  Object.keys(came).forEach(d => { if (d >= today) held = Math.min(FREEZE_CAP, held + came[d]); });
  return { covered, held, start, before };
}
// Q.freezes and Q.frozen from the replay; a freeze newly spent or given
// back goes in the usage log.
function questFreezeSync() {
  const Q = S.quests;
  if (!Q || typeof Q !== "object") return;
  const z = fzLedger(), r = fzReplay(), old = new Set(Q.frozen || []), now = new Set([...r.before, ...r.covered]);
  r.covered.forEach(d => { if (!old.has(d)) logEvent("freeze_used", { d }); });
  const back = [...old].filter(d => typeof d === "string" && d >= r.start && !now.has(d));
  back.forEach(d => logEvent("freeze_refund", { d }));
  if (back.length) Q.refunded = [...new Set([...(Array.isArray(Q.refunded) ? Q.refunded : []), ...back])].sort().slice(-60);
  Q.frozen = [...now].sort();
  Q.freezes = r.held;
}
// A freeze received (a chest): false when the freezes are full.
function fzReceive() {
  questFreezeSync();
  if (S.quests.freezes >= FREEZE_CAP) return false;
  fzLedger().got["c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)] = todayISO();
  questFreezeSync();
  return true;
}
// The clock turned back to `today` (a time-zone change — config.js, THE
// STUDY DAY): a 🧊 freeze spent on a day that isn't over yet — today, or
// a later day — comes back (the replay only covers days before today).
function questBackTo(today) {
  const Q = S.quests;
  if (!Q || !Array.isArray(Q.frozen)) return 0;
  const n = Q.frozen.filter(d => d >= today).length;
  questFreezeSync();
  return n - Q.frozen.filter(d => d >= today).length;
}
// The freeze a stale laptop spent on 2026-11-30 (the phone had studied
// the day before), given back once, on this learner's German app only:
// the same entry on every device, so it can't be given twice.
function questFreezeGift() {
  if (typeof IS_FRENCH_APP !== "undefined" && IS_FRENCH_APP) return;
  const Q = S.quests, z = fzLedger();
  if (z.got[FZ_GIFT] || todayISO() > "2027-01-31") return;
  if (!(S.loginDates || []).includes("2026-09-27")) return;
  if (![...(Q.kept || []), ...(Q.qdays || [])].includes("2026-11-30")) return;
  z.got[FZ_GIFT] = "2026-11-30";
  logEvent("freeze_gift", { d: "2026-11-30" });
  questFreezeSync();
}
// A day short of all four quests still keeps the streak, without a
// freeze, once 40% of the daily goal is reached or a Long session is
// finished — whichever comes first.
const KEEP_GOAL_SHARE = 0.4;
function questMarkKept() {
  const Q = S.quests, today = todayISO();
  if (!Array.isArray(Q.kept)) Q.kept = [];
  if (Q.day !== today || (Q.qdays || []).includes(today) || Q.kept.includes(today)) return;
  const longDone = (Q.m.sessions || []).some(s => s.len === "long" && !s.ab);
  if (!longDone && goalProgress() < Math.ceil(getDailyGoal() * KEEP_GOAL_SHARE)) return;
  Q.kept.push(today);
  logEvent("day_kept", { long: longDone, d: today });
}
// THE streak: consecutive counted days — all quests done, kept or
// frozen — ending today or `from` (today still counts once it's done).
function questStreakDays() {
  const Q = S.quests;
  return new Set([...(Q.qdays || []), ...(Q.kept || []), ...(Q.frozen || [])]);
}
function questStreak(from) {
  const days = questStreakDays();
  let d = from || todayISO();
  if (!days.has(d)) d = addDays(d, -1);
  let n = 0;
  while (days.has(d)) { n++; d = addDays(d, -1); }
  return n;
}
// Streak days a sync lost (until kept and frozen days were merged, a
// device with an old copy could replace them with its own): every day the
// records show was counted is put back — "day kept" / "freeze used" in
// this device's event log, and in the synced day history, a day with all
// quests done or with enough right answers to keep it (KEEP_GOAL_SHARE of
// that day's plan, or of the daily goal) — from the day kept days began.
// Once per loaded state.
const KEPT_SINCE = "2026-10-06";
let _questDaysFor = null;
function questRestoreDays() {
  if (_questDaysFor === S) return;
  _questDaysFor = S;
  const Q = S.quests, today = todayISO(), from = addDays(today, -60);
  const counted = new Set([...Q.qdays, ...Q.kept, ...Q.frozen]);
  let n = 0;
  const add = (list, d) => { if (d >= from && d < today && !counted.has(d)) { list.push(d); counted.add(d); n++; } };
  // (a freeze given back — the clock turned back to its day, questBackTo —
  // cancels the one spent before it)
  const frozenLog = new Map();
  if (typeof _usageLog === "function") _usageLog().forEach(e => {
    if (e.e === "day_kept") add(Q.kept, typeof e.d === "string" ? e.d : usageDateOf(e.t));
    else if ((e.e === "freeze_used" || e.e === "freeze_refund") && typeof e.d === "string") frozenLog.set(e.d, e.e === "freeze_used");
  });
  frozenLog.forEach((used, d) => { if (used) add(Q.frozen, d); });
  if (typeof usageAllDays === "function") usageAllDays().forEach(([d, v]) => {
    if (!v || counted.has(d)) return;
    if (v.q && v.q[3] > 0) { add(Q.qdays, d); return; }
    const goal = v.plan && v.plan.tgt > 0 ? v.plan.tgt : GOAL_OPTIONS.includes(S.dailyGoal) ? S.dailyGoal : 20;
    if (d >= KEPT_SINCE && v.end && v.end.ok >= Math.ceil(goal * KEEP_GOAL_SHARE)) add(Q.kept, d);
  });
  if (!n) return;
  [Q.qdays, Q.kept, Q.frozen].forEach(a => a.sort());
  logEvent("streak_restored", { n });
}
function isoWeekKey(date = new Date(todayISO() + "T12:00")) {
  const d = new Date(date); d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.toLocaleDateString("en-CA");
}

// ── CONTEXT FOR THE GENERATOR ─────────────────
function questContext() {
  const scan = pathScan(true);
  const G = getDailyGoal();
  const now = new Date();
  const hour = now.getHours();
  const quota = pathNewQuota(scan);
  const plan = pathEnsurePlan(scan);
  const ctx = {
    G, hour, scan, quota, plan, quiet: quietActive(), audio: audioOk(),
    weekend: [0, 6].includes(now.getDay()), de: !IS_FRENCH_APP,
    struggling: 0, stale30: 0, oldest: 0, collect: { g: 0, p: 0 }, st4due: 0, st5due: 0, belowPeak: 0, strong: 0, clozeable: 0,
    ups: { all: 0, st4: 0, st5: 0, rescue: 0, deck: {}, group: {} }, // words an answer today can move up a stage (srs.js canStepUp)
    pos: { verb: 0, noun: 0, adj: 0 }, special: 0, metDecks: [], dueByDeck: {},
    wotd: 0, missedYesterday: (S.quests.missedYesterday || []).length, prevOk: S.quests.prevOk || 0,
    frontierIdx: scan.groups.findIndex(g => g.met < g.total),
    ankiOwed: allAnkiDeckIds().length && ankiInUse() ? ankiOwedToday(allAnkiDeckIds()) : 0,
    games: [], gameLast: {}, bossDecks: [],
  };
  const nowMs = Date.now(), dayMs = 864e5, day = todayISO();
  const specialRe = IS_FRENCH_APP ? /[éèêàâçôîûùëïœ]/i : /[äöüß]/i;
  vocabGroups().forEach(g => g.decks.forEach(d => {
    let met = 0, known = 0, due = 0;
    for (let i = 0; i < d.words.length; i++) {
      const ws = S.words[d.id + "_" + i];
      if (!ws || !ws.st || ws.sk || ws.rt) continue; // skipped words, verb-track mirrors: not yours to quest on
      met++;
      if (ws.st >= STAGE_KNOWN) known++;
      if (isDue(ws, nowMs)) {
        due++;
        if (ws.st === 4 && !ws.lrn && !ws.rp) ctx.st4due++;
        if (ws.st === 5 && !ws.lrn && !ws.rp) ctx.st5due++;
      }
      if (canStepUp(ws, nowMs)) {
        const u = ctx.ups; u.all++;
        if (ws.st === 4) u.st4++; else if (ws.st === 5) u.st5++;
        if (ws.st < (ws.pk || 0)) u.rescue++;
        u.deck[d.id] = (u.deck[d.id] || 0) + 1; u.group[g.id] = (u.group[g.id] || 0) + 1;
      }
      if (isStruggling(ws)) ctx.struggling++;
      if (ws.lastAnsweredAt && nowMs - ws.lastAnsweredAt > 30 * dayMs) ctx.stale30++;
      if (ws.st >= STAGE_KNOWN && ws.st < STAGE_LOCKED) ctx.oldest++; // (focusWords "oldest")
      if (ws.st < (ws.pk || 0)) ctx.belowPeak++;
      if (ws.st >= STAGE_STRONG) ctx.strong++;
      if (ws.st >= 3) ctx.clozeable++;
      const w = d.words[i];
      const p = posOf({ ...w, deckId: d.id, idx: i });
      if (ws.st >= 2 && ws.st <= 4 && !slipWaits(ws)) ctx.wotd++;
      // (the collections: words not collected yet, not moved on today)
      const open = k => !ws[k] || !ws[k].done && ws[k].d !== day;
      if (p === "noun" && open("g")) ctx.collect.g++;
      if (typeof pluralItem === "function" && open("p") && pluralItem({ ...w, deckId: d.id, idx: i })) ctx.collect.p++;
      if (p === "verb") ctx.pos.verb++; else if (p === "noun") ctx.pos.noun++; else if (p === "adj") ctx.pos.adj++;
      if (specialRe.test(w[WORD_KEY] || "")) ctx.special++;
    }
    if (met) ctx.metDecks.push({ id: d.id, name: d.name, icon: d.icon, group: g.id, met, known, total: d.words.length, due });
    ctx.dueByDeck[d.id] = due;
  }));
  const pool = buildGamePool(null);
  if (typeof GAMES !== "undefined") GAMES.forEach(g => {
    if (gameRequirement(g, pool, "full").ok && (!g.audio || ctx.audio) && !gameHiddenNow(g)) ctx.games.push(g.id);
  });
  // The verb track (verb-track.js): what today holds for it.
  if (typeof vxOn === "function" && vxOn()) {
    const { fix, due } = vxDueItems(), q = vxQuotas();
    ctx.vx = { fix: fix.length, due: due.length, items: Math.min(q.itemsLeft, vxNewCandidates().length), cells: Math.min(q.cellsLeft, vxOpenCells(q.cellsLeft).length) };
  }
  ctx.gameLast = (S.games && S.games.lastPlayed) || {};
  ctx.bossDecks = typeof deckBossesAvailable === "function" ? deckBossesAvailable() : [];
  return ctx;
}
// Targets for work that only comes from what is due today are sized for
// the way you answer: what a recent day's accuracy delivers, not all of it.
function questAcc() { return typeof recentAccuracy === "function" ? Math.max(0.5, Math.min(0.85, recentAccuracy() - 0.1)) : 0.8; }
function scaled(n, min) { return Math.max(Math.min(min, n), Math.floor(n * questAcc())); }
function sz(ctx, share, min, max) { return Math.max(min, Math.min(max || 9999, Math.round(ctx.G * share))); }
function pickFrom(arr, rng) { return arr.length ? arr[Math.floor(rng() * arr.length)] : null; }
function deckName(id) { const d = getDeck(id); return d ? `${d.icon} ${d.name}` : id; }
function groupName(id) { const g = ALL_GROUPS.find(x => x.id === id); return g ? `${g.icon} ${g.name}` : id; }
function gameLabel(id) { const g = typeof getGame === "function" && getGame(id); return g ? `${g.icon} ${gameName(g)}` : id; }
function rankName(r) { return (typeof GAME_RANKS !== "undefined" && GAME_RANKS[r]) ? GAME_RANKS[r].icon + " " + GAME_RANKS[r].name : ""; }

// ── TEMPLATES ─────────────────────────────────
// { id, slot, fam, icon, w, title(q), target(ctx,q), ok(ctx), prog(m,q),
//   params(ctx, rng), go (action), audio: "ear"|"voice" (text route),
//   alt(m,q) (text-route progress, same target ×1.5) }
const QT = [];
function qt(def) { QT.push(Object.assign({ w: 1, ok: () => true, params: () => ({}) }, def)); }
const byId = id => QT.find(t => t.id === id);
// By rank (Bronze → Diamond): a harder rank has less time and more options.
const byRank = (id, a) => a[Math.min(a.length - 1, typeof gameRankOf === "function" ? gameRankOf(id) : 0)];

// "typed" wording, or its Say-it equivalent with Speak, don't spell on.
function sayOr(typed, said) { return speakOn() ? said : typed; }

// late(q): the hour a quest needs has passed and it is still open. It can't
// be done any more today, so it is swapped like one whose words ran out
// (questSwapStuck): a day is never lost to one quest. The study day runs to
// 4 AM: those hours belong to its night, not to its morning.
const nightHour = h => h < ANKI.ROLLOVER_HOUR;
// Where Start leads for a quest made of other quests: the first of these
// slots still open.
function questSlotGo(slots) {
  const q = slots.map(s => S.quests.list.find(x => x.slot === s)).find(x => x && !x.done), t = q && byId(q.tpl);
  return !t || !t.go ? "path" : typeof t.go === "function" ? t.go(q) : t.go;
}
const lateFrom = h => { const n = new Date().getHours(); return n >= h || nightHour(n); };
const sessHour = s => { const h = new Date(s.t).getHours(); return nightHour(h) ? h + 24 : h; };

// A · CORE — typed recall, the backbone of the day
qt({ id: "a_path", slot: "A", fam: "path", icon: "📖", w: 3, target: c => sz(c, 0.45, 10, 90),
  title: q => `Practise ${q.target} words in Today sessions`, prog: m => m.path, go: "path" });
// With a finish date (Settings), this one always takes the Core slot:
// the day's reviews + new words, sized so the 4 quests keep you on time.
// Its progress is the goal bar's counter (right answers outside games),
// so the two always show the same number. Its count is the morning's
// estimate of the day's work plus a small margin (planTarget); if the
// work runs out first, extra practice makes up the rest — only what the
// count still needs (buildPathQueue).
qt({ id: "a_plan", slot: "A", fam: "plan", icon: "📅", w: 0, fixed: true, ok: () => false,
  target: c => c.plan ? c.plan.target : sz(c, 0.45, 10, 90),
  title: q => `Today's plan: ${q.target} right answers`,
  sub: () => { const p = S.path.plan; const parts = [];
    const pt = p && p.day === studyToday() ? planToday() : null;
    if (pt) parts.push(`${pt.reviews} reviews${pt.catchUp ? ` + ${pt.catchUp} catching up` : ""} + ${pt.newWords} new words${pt.vx && typeof vxPlanTarget === "function" && vxPlanTarget(pt.vx) ? " + verbs" : ""}${pt.cx && typeof cxPlanTarget === "function" && cxPlanTarget(pt.cx) ? " + grammar" : ""}`);
    if (S.path.deadline && pathDaysLeft() >= 0) {
      const st = pathDeadlineStatus();
      const pc = st.ok && typeof pathPaceCheck === "function" ? pathPaceCheck() : null;
      // (amber: the last week's plans weren't kept, or the date needs close to the most a day may ask)
      parts.push(!st.ok ? `⚠️ at the fastest pace: ≈ ${fmtShortDate(st.eta)}`
        : pc && pc.why.includes("days") ? `🟠 ${pc.missed} of the last ${pc.days} days unfinished — the coming days get heavier; finish each day's work to stay on course for ${fmtShortDate(S.path.deadline)}`
        : pc && pc.level === "amber" ? `🟠 on course for ${fmtShortDate(S.path.deadline)}, close to the most a day may ask — keep every day`
        : `on course for ${fmtShortDate(S.path.deadline)}`);
    }
    return parts.join(" · "); },
  prog: m => m.ok, go: "path" });
qt({ id: "a_typed", slot: "A", fam: "typed", icon: "⌨️", w: 3, target: c => sz(c, 0.45, 10, 90),
  title: q => speakOn() ? `Recall ${q.target} words out loud (any mode)` : `Type ${q.target} correct answers (any mode)`, prog: m => m.typed, go: "path" });
qt({ id: "a_clear", slot: "A", fam: "clear", icon: "🧹", w: 2,
  ok: c => c.scan.due >= 8 && c.scan.due <= Math.max(12, c.G * 0.6), target: c => c.scan.due,
  title: q => `Clear every review due today (${q.target})`,
  prog: (m, q) => Math.max(0, q.target - pathScan().due), go: "path" });
qt({ id: "a_nohint", slot: "A", fam: "nohint", icon: "🙈", w: 2, target: c => sz(c, 0.35, 8, 60),
  title: q => `${q.target} ${sayOr("typed answers", "words recalled")} without a hint`, prog: m => m.typedNoHint, go: "path" });
qt({ id: "a_twosess", slot: "A", fam: "sessions", icon: "🕰️", w: 1.5, ok: c => c.hour < 17, target: () => 2,
  late: () => !S.quests.m.sessions.some(s => !s.ab && s.n >= 8) && Date.now() + 3 * 3600e3 > studyDayStart(1),
  title: () => `Two Today sessions at least 3 hours apart`,
  prog: m => { const t = m.sessions.filter(s => !s.ab && s.n >= 8).map(s => s.t); if (!t.length) return 0;
    return t.some(a => t.some(b => b - a >= 3 * 3600e3)) ? 2 : 1; }, go: "path" });
qt({ id: "a_weakdeck", slot: "A", fam: "deck", icon: "🎯", w: 2,
  ok: c => c.metDecks.some(d => d.met >= 8 && d.known < d.met),
  params: (c, rng) => { const ds = c.metDecks.filter(d => d.met >= 8 && d.known < d.met).sort((a, b) => a.known / a.met - b.known / b.met);
    return { deck: (ds[Math.floor(rng() * Math.min(3, ds.length))] || ds[0]).id }; },
  target: (c, q) => Math.min(sz(c, 0.25, 8, 40), (c.metDecks.find(d => d.id === q.p.deck) || { met: 10 }).met * 2),
  title: q => `Your weakest deck: ${q.target} correct in ${deckName(q.p.deck)}`, prog: (m, q) => m.decks[q.p.deck] || 0,
  go: q => `focus:deck:${q.p.deck}` });
qt({ id: "a_deck", slot: "A", fam: "deck", icon: "🗂️", w: 1.5, ok: c => c.metDecks.some(d => d.met >= 10),
  params: (c, rng) => ({ deck: pickFrom(c.metDecks.filter(d => d.met >= 10), rng).id }),
  target: (c, q) => Math.min(sz(c, 0.25, 8, 40), (c.metDecks.find(d => d.id === q.p.deck) || { met: 10 }).met * 2),
  title: q => `${q.target} correct from ${deckName(q.p.deck)}`, prog: (m, q) => m.decks[q.p.deck] || 0,
  go: q => `focus:deck:${q.p.deck}` });
qt({ id: "a_timer2", slot: "A", fam: "timer", icon: "⏱", w: 1.5, spell: true, ok: c => gameOk(c, "timer"), target: () => 2,
  title: () => `Win 2 ⏱️ Timer rounds`, prog: m => (m.timerG || 0) + Object.values(m.timerWins).reduce((a, b) => a + b, 0), go: "game:timer" });
qt({ id: "a_cloze", slot: "A", fam: "sentence", icon: "📝", w: 1.5, ok: c => c.clozeable >= 15, target: c => sz(c, 0.15, 6, 25),
  title: q => `${q.target} sentence answers (${sayOr("type the word into its sentence", "say the missing word")})`, prog: m => m.cloze, go: "focus:cloze" });
qt({ id: "a_reverse", slot: "A", fam: "reverse", icon: "🔁", w: 1, ok: c => c.scan.known >= 15, target: c => sz(c, 0.1, 6, 20),
  title: q => speakOn() ? `${q.target} listening answers (hear the word, say its meaning)` : `${q.target} reversed answers (see the word, type its meaning)`, prog: m => m.rev, go: "focus:reverse" });
qt({ id: "a_long", slot: "A", fam: "sessions", icon: "🏃", w: 1, ok: c => c.G >= 50, target: () => 1,
  title: () => `Finish a Long session`, prog: m => m.sessions.filter(s => s.len === "long" && !s.ab).length, go: "path:long" });
qt({ id: "a_runs", slot: "A", fam: "run", icon: "🔗", w: 1.5, target: c => 2, params: c => ({ len: c.G >= 50 ? 15 : 8 }),
  title: q => `Two runs of ${q.p.len} correct in a row`, prog: (m, q) => q.p.len === 15 ? m.runs15 : m.runs8 ?? Math.min(2, m.runs15 + (m.bestRun >= 8 ? 1 : 0)), go: "path" });
qt({ id: "a_acc", slot: "A", fam: "accuracy", icon: "🎯", w: 1.5, target: c => sz(c, 0.3, 10, 60),
  title: q => `${q.target} answers at 90%+ accuracy`, sub: m => m.pathAll ? `now ${Math.round(m.path / m.pathAll * 100)}%` : "",
  prog: (m, q) => m.pathAll && m.path / m.pathAll >= 0.9 ? m.pathAll : Math.min(m.pathAll, q.target - 1), go: "path" });
qt({ id: "a_nohintday", slot: "A", fam: "nohint", icon: "🧠", w: 1, target: c => sz(c, 0.3, 10, 60),
  title: q => `No-hint streak: ${q.target} ${sayOr("typed answers", "words recalled")} since your last hint`, prog: m => m.typedSinceHint, go: "path" });
qt({ id: "a_refresh", slot: "A", fam: "stale", icon: "🧺", w: 1.5, ok: c => c.scan.met >= 30, target: c => sz(c, 0.2, 10, 40),
  title: q => `Refresh: ${q.target} of your least recently seen words`, prog: m => m.focus.stale || 0, go: "focus:stale" });
qt({ id: "a_lookback", slot: "A", fam: "level", icon: "🔙", w: 1.5, ok: c => c.frontierIdx > 0,
  params: (c, rng) => ({ g: c.scan.groups[Math.floor(rng() * c.frontierIdx)].id }), target: c => sz(c, 0.2, 10, 40),
  title: q => `Look back: ${q.target} words from ${groupName(q.p.g)}`, prog: (m, q) => m.levels[q.p.g] || 0, go: q => `focus:level:${q.p.g}` });
qt({ id: "a_verbs", slot: "A", fam: "pos", icon: "🏃", w: 1, ok: c => c.pos.verb >= 15, target: c => sz(c, 0.15, 8, 30),
  title: q => `${q.target} verbs ${sayOr("typed", "recalled")} right`, sub: () => typeof vxOn === "function" && vxOn() ? "verb words and verb forms both count" : "",
  prog: m => m.pos.verb, go: () => typeof vxOn === "function" && vxOn() ? "path" : "focus:pos:verb" });
// The verb track: its forms in Today, its repairs, the ledger.
qt({ id: "a_vxfix", slot: "A", fam: "fix", icon: "🩹", w: 2, ok: c => !!c.vx && c.vx.fix >= 2, target: c => c.vx ? Math.min(6, c.vx.fix) : 2,
  title: q => `Repair ${q.target} verb form${q.target > 1 ? "s" : ""} you slipped on`, sub: () => "they open your next Today session", prog: m => m.vxFixed, go: "path" });
qt({ id: "a_vxsure", practice: true, slot: "A", fam: "verbs", icon: "🎯", w: 1.2, ok: c => !!c.vx && c.vx.due + c.vx.items + c.vx.cells >= 8, target: c => c.vx ? Math.min(15, Math.max(5, Math.round((c.vx.due + c.vx.items + c.vx.cells) * 0.6))) : 5,
  title: q => `${q.target} verb forms right at the first try`, sub: () => "the right tense straight away — no second chance, no hint", prog: m => m.vxTenseSure, go: "path" });
qt({ id: "a_nouns", slot: "A", fam: "pos", icon: "🏷️", w: 1, ok: c => c.pos.noun >= 15, target: c => sz(c, 0.15, 8, 30),
  title: q => `${q.target} nouns ${sayOr("typed", "said")} with the right article`, prog: m => m.art, go: "focus:pos:noun" });
qt({ id: "a_adj", slot: "A", fam: "pos", icon: "🎨", w: 1, ok: c => c.pos.adj >= 15, target: c => sz(c, 0.13, 8, 25),
  title: q => `${q.target} adjectives ${sayOr("typed", "recalled")} right`, prog: m => m.pos.adj, go: "focus:pos:adj" });
qt({ id: "a_fix", slot: "A", fam: "fix", icon: "🔧", w: 1.2,
  ok: c => typeof recentAccuracy === "function" && c.G * (1 - recentAccuracy()) >= 3,
  target: c => Math.max(2, Math.min(c.G >= 50 ? 8 : 4, Math.round(c.G * (1 - (typeof recentAccuracy === "function" ? recentAccuracy() : 0.9)) * 0.5))),
  title: q => `Fix ${q.target} mistakes: get right words you missed earlier today`, prog: m => m.fixedSameDay, go: "path" });
qt({ id: "a_fast", slot: "A", fam: "fast", icon: "⚡", w: 1.2, target: c => sz(c, 0.15, 8, 25),
  title: q => speakOn() ? `Quick recall: ${q.target} words in under 5 seconds` : `Quick fingers: ${q.target} typed answers in under 5 seconds`, prog: m => m.fast, go: "path" });
qt({ id: "a_topic", slot: "A", fam: "deck", icon: "🔎", w: 1.2, ok: c => c.metDecks.some(d => d.met >= 10),
  params: (c, rng) => ({ deck: pickFrom(c.metDecks.filter(d => d.met >= 10), rng).id }), target: c => sz(c, 0.18, 8, 30),
  title: q => `Topic hunt: ${q.target} correct in ${deckName(q.p.deck)}`, prog: (m, q) => m.decks[q.p.deck] || 0, go: q => `focus:deck:${q.p.deck}` });
qt({ id: "a_sessacc", slot: "A", fam: "accuracy", icon: "💯", w: 1, target: () => 1,
  title: () => `Finish a Today session at 85%+ accuracy`, prog: m => m.sessions.filter(s => !s.ab && s.n >= 10 && s.acc >= 85).length, go: "path" });
qt({ id: "a_twin", slot: "A", fam: "deck", icon: "👯", w: 1, ok: c => c.metDecks.filter(d => d.met >= 8).length >= 2,
  params: (c, rng) => { const ds = seededShuffle(c.metDecks.filter(d => d.met >= 8).slice(), rng); return { d1: ds[0].id, d2: ds[1].id }; },
  target: c => Math.round(sz(c, 0.2, 8, 30) / 2) * 2,
  title: q => `Twin decks: ${q.target / 2} from ${deckName(q.p.d1)} and ${q.target / 2} from ${deckName(q.p.d2)}`,
  prog: (m, q) => Math.min(q.target / 2, m.decks[q.p.d1] || 0) + Math.min(q.target / 2, m.decks[q.p.d2] || 0),
  go: q => `focus:deck:${(S.quests.m.decks[q.p.d1] || 0) >= q.target / 2 ? q.p.d2 : q.p.d1}` }); // (the first one done: the second)
qt({ id: "a_special", slot: "A", fam: "spelling", icon: "✒️", w: 1, spell: true, ok: c => ACCENT_BAR_ON && c.special >= 15, target: c => c.G >= 50 ? 12 : 6,
  title: q => `${q.target} words with ${IS_FRENCH_APP ? "accents" : "ä, ö, ü or ß"} typed exactly right`, prog: m => m.umlaut, go: "path" });
qt({ id: "a_timeattack", slot: "A", fam: "fast", icon: "⏲️", w: 1, target: c => sz(c, 0.25, 10, 25), // (a 7 s answer: about 40 in 5 minutes)
  title: q => `Time attack: ${q.target} correct within the first 5 minutes of a session`,
  prog: m => Math.max(0, ...m.sessions.map(s => s.ok5 || 0)), go: "path:long" });
qt({ id: "a_longhaul", slot: "A", fam: "sitting", icon: "🧗", w: 1, ok: c => c.G >= 20, target: c => sz(c, 0.4, 15, 50), // (a Long session holds 60)
  title: q => `Long haul: ${q.target} answers in one sitting`, prog: m => m.sittingMax, go: "path:long" });

// B · GROWTH — moving words forward
// up: the quest asks for words up a stage — which words count (of those an
// answer can move today, canStepUp). Its target fits what today holds, only
// such words are brought for it, and once too few are left it is swapped
// (questSwapStuck).
const upAny = () => true;
// left: how many can still count today, for the quests whose words run out
// otherwise. 🩹 and ⚠️: a word missed again in its repair round waits for
// tomorrow (slipWaits) — but while today still owes anything, more may come.
const fixLeft = f => pathOwed().total > 0 ? Infinity
  : Object.values(S.words).filter(ws => ws && ws.st && ws[f] && !ws.rt && !slipWaits(ws)).length;
qt({ id: "b_meet", slot: "B", fam: "meet", icon: "🌱", w: 3, ok: c => c.quota.left >= 3, target: c => c.quota.left,
  title: q => `Meet your ${q.target} new words`, prog: m => m.met, go: "path" });
// The verb track (verb-track.js): a lesson waiting — its sheet in Today.
qt({ id: "b_sheet", slot: "B", fam: "grammar", icon: "📖", w: 4,
  ok: () => typeof vxOn === "function" && vxOn() && vxSheetsToday().length > 0, target: () => 1,
  title: () => `Pass today's grammar sheet`, sub: () => { const p = typeof vxSheetsToday === "function" ? vxSheetsToday() : []; const sh = p.length && vxSheet(p[0]); return sh ? `${VX_UNIT[sh.unit].name} · ${sh.title}` : ""; },
  prog: m => m.vxSheets || 0, go: "path" });
qt({ id: "b_vxforms", practice: true, slot: "B", fam: "verbs", icon: "🧩", w: 3, ok: c => !!c.vx && c.vx.fix + c.vx.due + c.vx.items + c.vx.cells >= 6, target: c => c.vx ? Math.min(30, scaled(c.vx.fix + c.vx.due + c.vx.items + c.vx.cells, 6)) : 6,
  title: q => `${q.target} verb forms right in Today`, sub: () => "reviews, new verb items and ledger forms", prog: m => m.vxOk, go: "path" });
qt({ id: "b_ledger", practice: true, slot: "B", fam: "verbs", icon: "📒", w: 2, ok: c => !!c.vx && c.vx.cells >= 4, target: c => c.vx ? scaled(c.vx.cells, 2) : 4,
  title: q => `Fill ${q.target} new form${q.target > 1 ? "s" : ""} in your verb ledger`, sub: () => "a verb in a tense you hadn't produced yet", prog: m => m.vxCells, go: "path" });
qt({ id: "b_up", slot: "B", fam: "up", icon: "📈", w: 3, up: upAny, ok: c => c.scan.due >= 8 && c.ups.all >= 8, target: c => Math.min(scaled(c.scan.due, 5), scaled(c.ups.all, 5), sz(c, 0.13, 5, 25)),
  title: q => `Move ${q.target} words up a stage`, prog: m => m.up, go: "path" });
qt({ id: "b_heal", slot: "B", fam: "repair", icon: "🩹", w: 3, ok: c => c.scan.repair >= 1, left: () => fixLeft("rp"), target: c => scaled(c.scan.repair, 1),
  title: q => `Heal ${q.target} 🩹 word${q.target > 1 ? "s" : ""}`, prog: m => m.repaired, go: "path" });
qt({ id: "b_known", slot: "B", fam: "known", icon: "🌳", w: 2, up: ws => ws.st === 4,
  ok: c => c.st4due >= 3 && c.ups.st4 >= 3, target: c => Math.min(scaled(c.st4due, 2), scaled(c.ups.st4, 2), 8),
  title: q => `Push ${q.target} words to 🌳 Known`, prog: m => m.known, go: "path" });
qt({ id: "b_strong", slot: "B", fam: "known", icon: "⭐", w: 1.5, up: ws => ws.st === 5,
  ok: c => c.st5due >= 3 && c.ups.st5 >= 3, target: c => Math.min(scaled(c.st5due, 2), scaled(c.ups.st5, 2), 6),
  title: q => `Push ${q.target} words to ⭐ Strong`, prog: m => m.strong, go: "path" });
qt({ id: "b_spot", slot: "B", fam: "spot", icon: "🔍", w: 1.2, ok: c => c.scan.locked >= 5, target: () => 3,
  title: q => `Spot-check ${q.target} 💎 words`, prog: m => m.spot, go: "focus:spot" });
qt({ id: "b_explore", slot: "B", fam: "explore", icon: "🧭", w: 1.5, ok: c => { const f = pathFrontier(c.scan); return !!f && f.decks.some(d => d.avail > 0); },
  params: (c, rng) => { const f = pathFrontier(c.scan); const ds = f.decks.filter(d => d.avail > 0); return { deck: (pickFrom(ds, rng) || f.decks[0]).id }; },
  target: (c, q) => Math.min(3, (c.scan.decks[q.p.deck] || { avail: 3 }).avail || 3), title: q => `Explorer: meet a bonus cluster from ${deckName(q.p.deck)}`,
  prog: (m, q) => m.metDeck[q.p.deck] || 0, go: q => `focus:new:${q.p.deck}` });
qt({ id: "b_finish", slot: "B", fam: "explore", icon: "🏁", w: 2,
  // (avail: what can still come as new words — retired and gated cards never do)
  ok: c => { const f = pathFrontier(c.scan); return !!f && f.decks.some(d => d.avail >= 1 && d.avail <= 8); },
  params: (c, rng) => { const f = pathFrontier(c.scan); return { deck: pickFrom(f.decks.filter(d => d.avail >= 1 && d.avail <= 8), rng).id }; },
  target: (c, q) => { const d = c.scan.decks[q.p.deck]; return d.avail; },
  title: q => `Finish ${deckName(q.p.deck)}: meet its last ${q.target} word${q.target > 1 ? "s" : ""}`,
  prog: (m, q) => m.metDeck[q.p.deck] || 0, go: q => `focus:new:${q.p.deck}` });
qt({ id: "b_comeback", slot: "B", fam: "comeback", icon: "🥊", w: 2, ok: c => c.missedYesterday >= 5, target: c => Math.min(10, scaled(c.missedYesterday, 4)), left: () => focusWords("comeback").length ? Infinity : 0,
  title: q => `Comeback: get right ${q.target} words you missed yesterday`, prog: m => m.comeback, go: "focus:comeback" });
qt({ id: "b_dust", slot: "B", fam: "stale", icon: "🪶", w: 1.5, ok: c => c.stale30 >= 10, target: c => Math.min(15, scaled(c.stale30, 8)),
  left: () => focusWords("stale30").length, // (each word counts once: a miss leaves one fewer)
  title: q => `Dust-off: review ${q.target} words you haven't seen for 30+ days`, prog: m => m.stale30, go: "focus:stale30" });
const crownDeck = (c, d) => d.met === d.total && d.known < d.total && d.known / d.total >= 0.5 && (c.ups.deck[d.id] || 0) >= 4;
qt({ id: "b_crown", slot: "B", fam: "crown", icon: "👑", w: 1.5,
  up: (ws, q, k) => !k || k.startsWith(q.p.deck + "_"),
  ok: c => c.metDecks.some(d => crownDeck(c, d)),
  params: (c, rng) => ({ deck: pickFrom(c.metDecks.filter(d => crownDeck(c, d)), rng).id }),
  target: (c, q) => Math.min(10, Math.max(3, scaled(c.ups.deck[q.p.deck] || 0, 3))),
  title: q => `Crown hunt: ${q.target} words of ${deckName(q.p.deck)} up a stage`, prog: (m, q) => m.upDeck[q.p.deck] || 0, go: q => `focus:deck:${q.p.deck}` });
qt({ id: "b_flags", slot: "B", fam: "repair", icon: "⚠️", w: 1.5, ok: c => c.scan.flagged >= 2, left: () => fixLeft("fl"), target: c => scaled(c.scan.flagged, 2),
  title: q => `Clear ${q.target} ⚠️ flag${q.target > 1 ? "s" : ""}`, prog: m => m.unflagged, go: "path" });
qt({ id: "b_level", slot: "B", fam: "up", icon: "🪜", w: 1.2, up: (ws, q, k) => !k || deckGroupId(k.slice(0, k.lastIndexOf("_"))) === q.p.g,
  ok: c => c.frontierIdx >= 0 && c.scan.due >= 10 && (c.ups.group[c.scan.groups[c.frontierIdx].id] || 0) >= 7,
  params: c => ({ g: c.scan.groups[Math.max(0, c.frontierIdx)].id }), target: (c, q) => Math.min(sz(c, 0.1, 5, 15), scaled(c.ups.group[q.p.g] || 0, 5)),
  title: q => `Level push: ${q.target} words of ${groupName(q.p.g)} up a stage`, prog: (m, q) => m.upLevel[q.p.g] || 0, go: q => `focus:level:${q.p.g}` });
qt({ id: "b_rescue", slot: "B", fam: "rescue", icon: "🛟", w: 1.5, up: ws => ws.st < (ws.pk || 0),
  ok: c => c.ups.rescue >= 4, target: c => Math.min(5, Math.max(3, scaled(c.ups.rescue, 3))),
  title: q => `Rescue: bring ${q.target} words back to their best stage`, prog: m => m.rescued, go: "focus:rescue" });
qt({ id: "b_gender", slot: "B", fam: "collect", icon: "🎨", w: 1.2, // (a noun takes three days: "collect 5 today" could only be done with 5
  // nouns already two days on. Now each noun moved one day on counts.)
  ok: c => c.pos.noun >= 20 && c.games.includes("gender") && c.collect.g >= 20, target: () => 5,
  title: q => `Gender collection: ${q.target} nouns one step closer`, sub: () => "3 right genders on different days collect a noun — in the game or typed in Today",
  prog: m => Math.max(m.gSteps || 0, m.gCollected), go: "game:gender" });
// (French: 🔢 Concordancia — plurals and adjective agreement, game-agreement.js)
qt({ id: "b_plural", slot: "B", fam: "collect", icon: "🔢", w: 1, ok: c => (c.de || IS_FRENCH_APP) && c.games.includes("plural") && c.collect.p >= 20, target: () => 5,
  title: q => IS_FRENCH_APP ? `Plurals and agreements: ${q.target} words one step closer` : `Plural collection: ${q.target} nouns one step closer`, sub: () => IS_FRENCH_APP ? "3 right answers on different days collect a word in 🔢 Concordancia" : "3 right answers on different days collect a plural", prog: m => Math.max(m.pSteps || 0, m.pCollected), go: "game:plural" });
qt({ id: "b_hard", slot: "B", fam: "hard", icon: "🪨", w: 1.5, ok: c => c.struggling >= 5, target: c => Math.min(10, scaled(c.struggling, 3)),
  // (a right answer can take a word off the list: what is left of it)
  left: () => focusWords("hard").filter(x => isStruggling(x.ws)).length,
  title: q => `The hard ones: ${q.target} right from your struggling list`, prog: m => m.hard, go: "focus:hard" });
qt({ id: "b_sweep", slot: "B", fam: "deck", icon: "🧽", w: 1.2, ok: c => Object.values(c.dueByDeck).some(n => n >= 5 && n <= 20),
  params: (c, rng) => ({ deck: pickFrom(Object.keys(c.dueByDeck).filter(k => c.dueByDeck[k] >= 5 && c.dueByDeck[k] <= 20), rng) }),
  target: (c, q) => c.dueByDeck[q.p.deck],
  title: q => `Deck sweep: every due word of ${deckName(q.p.deck)} (${q.target})`,
  prog: (m, q) => Math.max(0, q.target - ((pathScan().decks[q.p.deck] || {}).due || 0)), go: q => `focus:deck:${q.p.deck}` });
qt({ id: "b_oldest", slot: "B", fam: "stale", icon: "🏺", w: 1, ok: c => c.oldest >= 10, target: () => 10,
  title: q => `Oldest first: review ${q.target} of your longest-known words`, prog: m => m.focus.oldest || 0, go: "focus:oldest" });
qt({ id: "b_anki", slot: "B", fam: "anki", icon: "🃏", w: 1.5, ok: c => c.ankiOwed >= 5, target: () => 1,
  title: () => `Clear today's Anki cards`, prog: m => m.ankiDone, go: "anki" });

// C · ARCADE — games (≤ 30% of the day)
const gameOk = (c, id) => c.games.includes(id);
// A twist comes at random (unless switched off) or is added on the start
// card, which shows once a game has a rank above Bronze.
function twistsReachable() {
  return S.games.twists !== false || Object.values(S.games.rank || {}).some(r => r > 0);
}
qt({ id: "c_games", slot: "C", fam: "games", icon: "🎮", w: 3, ok: c => c.games.length >= 2, target: c => sz(c, 0.25, Math.max(3, Math.floor(c.G * 0.3)), 40),
  title: q => `${q.target} correct answers in games`, prog: m => m.game, go: "hub" });
qt({ id: "c_stars", slot: "C", fam: "stars", icon: "⭐", w: 2.5, ok: c => c.games.length >= 1,
  params: (c, rng) => ({ g: pickFrom(c.games.filter(id => id !== "boss"), rng) || c.games[0] }), target: () => 2,
  title: q => `Get 2★ in ${gameLabel(q.p.g)} at your rank`, prog: (m, q) => ((m.games[q.p.g] || {}).stars || 0), go: q => `game:${q.p.g}` });
qt({ id: "c_rankup", slot: "C", fam: "rank", icon: "🏅", w: 1.5, ok: c => c.games.length >= 3 && c.games.some(id => gameRankOf(id) < GAME_RANKS.length - 1), target: () => 1,
  title: () => `Rank up any game`, sub: () => "3★ at your rank unlocks the next", prog: m => m.rankUps, go: "hub" });
const starShort = id => typeof gameRankProgress === "function" && gameRankProgress(id).stars === 2 && gameRankOf(id) < GAME_RANKS.length - 1;
qt({ id: "c_rankgame", slot: "C", fam: "rank", icon: "🥇", w: 1.2,
  // (never a game at 💎: there is no rank above it)
  ok: c => c.games.some(starShort),
  params: (c, rng) => ({ g: pickFrom(c.games.filter(starShort), rng) }), target: () => 1,
  title: q => `Rank up ${gameLabel(q.p.g)} — you're one star away`, prog: (m, q) => m.rankUpIds[q.p.g] ? 1 : 0, go: q => `game:${q.p.g}` });
qt({ id: "c_combo", slot: "C", fam: "combo", icon: "🔥", w: 1.5, ok: c => c.games.some(id => ["blitz", "rain", "gender", "truefalse"].includes(id)), target: () => 10,
  title: () => `Reach a ×3 combo (10 in a row) in any game`, prog: m => m.maxCombo, go: "game:blitz" });
qt({ id: "c_rainclean", slot: "C", fam: "clean", icon: "☂️", w: 1, ok: c => gameOk(c, "rain"), target: () => 1,
  title: () => `Word Rain: 10 hits in a row without losing a heart`, prog: m => m.rainClean, go: "game:rain" });
qt({ id: "c_deckboss", slot: "C", fam: "boss", icon: "🐲", w: 1.5, ok: c => c.bossDecks.length > 0,
  params: (c, rng) => ({ deck: pickFrom(c.bossDecks, rng) }),
  // ("Beat it" asked for the whole deck without one mistake, today: hits add
  // up over the day's fights instead, and beating it is still the short way.
  // Target 1: a quest drawn before that change)
  target: (c, q) => Math.max(10, Math.min(30, typeof deckBossHp === "function" ? deckBossHp(q.p.deck) : 20)),
  title: q => { const b = typeof deckBossName === "function" ? deckBossName(q.p.deck) : "a deck boss"; return q.target === 1 ? `Beat ${b}` : `Hit ${b} ${q.target} times`; },
  sub: q => q.target === 1 ? deckName(q.p.deck) : `${deckName(q.p.deck)} — over as many fights as you like`,
  prog: (m, q) => m.deckBosses[q.p.deck] ? q.target : q.target === 1 ? 0 : (m.deckHits || {})[q.p.deck] || 0, go: q => `boss:${q.p.deck}` });
qt({ id: "c_world", slot: "C", fam: "boss", icon: "🌋", w: 1.2, // (beaten, it is gone until Monday; with less health left than 15, that is the target)
  ok: c => c.scan.met >= 20 && typeof worldBossState === "function" && !worldBossState().defeated && worldBossState().hp >= 3,
  target: () => Math.min(15, worldBossState().hp), left: () => worldBossState().defeated ? 0 : Infinity,
  title: q => `Deal ${q.target} damage to the world boss`, prog: m => m.worldDmg, go: "world" });
qt({ id: "c_rediscover", slot: "C", fam: "variety", icon: "🔭", w: 1.5,
  ok: c => c.games.some(id => !c.gameLast[id] || daysBetween(c.gameLast[id], todayISO()) >= 7),
  params: (c, rng) => ({ g: pickFrom(c.games.filter(id => !c.gameLast[id] || daysBetween(c.gameLast[id], todayISO()) >= 7), rng) }), target: () => 1,
  title: q => `Rediscover ${gameLabel(q.p.g)}`, sub: () => "not played for a week", prog: (m, q) => ((m.games[q.p.g] || {}).plays || 0), go: q => `game:${q.p.g}` });
qt({ id: "c_daily", slot: "C", fam: "daily", icon: "📆", w: 1.5, ok: c => c.games.length >= 3, target: () => 1,
  title: () => `Finish the Daily Challenge`, prog: m => m.dailyDone, go: "daily" });
qt({ id: "c_gender", slot: "C", fam: "gender", icon: "🎨", w: 1.5, ok: c => gameOk(c, "gender"), target: c => c.G >= 50 ? 15 : 10,
  title: q => `${q.target} genders right in a row`, prog: m => m.genderRun, go: "game:gender" });
qt({ id: "c_builder", slot: "C", fam: "builder", icon: "🧱", w: 1.2, ok: c => gameOk(c, "builder"), target: () => 5,
  title: q => `${q.target} sentences built on the first try`, prog: m => m.builderFirst, go: "game:builder" });
qt({ id: "c_match", slot: "C", fam: "clean", icon: "🧩", w: 1.2, ok: c => gameOk(c, "match"), target: () => 1,
  title: () => `Clear a Match board with no mistakes`, prog: m => m.matchClean, go: "game:match" });
qt({ id: "c_conj", slot: "C", fam: "conj", icon: "🎰", w: 1.2, ok: c => gameOk(c, "conj"), target: c => c.G >= 50 ? 20 : 10,
  title: q => `${q.target} conjugations right`, prog: m => m.conj, go: "game:conj" });
qt({ id: "c_thread", slot: "C", fam: "thread", icon: "🧵", w: 1.2, ok: c => gameOk(c, "thread"), target: c => c.G >= 50 ? 12 : 8,
  title: q => `Unravel ${q.target} verb forms without a slip`, sub: () => "Verb Thread — who, when, what it means", prog: m => m.thread || 0, go: "game:thread" });
qt({ id: "c_timeline", slot: "C", fam: "timeline", icon: "⏳", w: 1.2, ok: c => gameOk(c, "timeline"), target: c => c.G >= 50 ? 15 : 10,
  title: q => `Place ${q.target} sentences on the timeline`, sub: () => "Timeline Drop — right spot, first try", prog: m => m.timeline || 0, go: "game:timeline" });
qt({ id: "c_three", slot: "C", fam: "variety", icon: "🎲", w: 1.5, ok: c => c.games.length >= 4, target: () => 3,
  title: () => `Play 3 different games`, prog: m => Object.keys(m.games).length, go: "hub" });
qt({ id: "c_mix", slot: "C", fam: "variety", icon: "🕹️", w: 1, ok: c => c.games.length >= 3, target: () => 1,
  title: () => `Finish an Arcade Mix`, prog: m => m.mixDone, go: "mix" });
// A best is kept per rank, and the first round at a rank only sets it: a
// game with a best at your rank, and one with room above it (under its ★★★
// line — a clean Scramble or Boss can't be beaten).
function bestBeatable(id) {
  const g = getGame(id), r = typeof gameRankOf === "function" ? gameRankOf(id) : 0;
  const best = ((S.games.rankBest || {})[id] || [])[r], line = g && (((g.ranks || [])[r] || {}).stars || g.stars);
  return best > 0 && !!line && best < line[2];
}
qt({ id: "c_best", slot: "C", fam: "best", icon: "🏆", w: 1.2, ok: c => c.games.some(bestBeatable),
  params: (c, rng) => ({ g: pickFrom(c.games.filter(bestBeatable), rng) }), target: () => 1,
  title: q => `Beat your personal best in ${gameLabel(q.p.g)}`, prog: (m, q) => m.bests[q.p.g] ? 1 : 0, go: q => `game:${q.p.g}` });
qt({ id: "c_twist", slot: "C", fam: "twist", icon: "🌀", w: 1.2, ok: c => c.games.length >= 2 && twistsReachable(), target: () => 1,
  title: () => `Win a round with a twist`, sub: () => "Start opens a game with one on", prog: m => m.twistWins, go: "twist:any" });
qt({ id: "c_gold", slot: "C", fam: "gold", icon: "🌟", w: 1, target: () => 3,
  title: q => `Hit ${q.target} golden words`, sub: () => "Start opens a game with the 🌟 twist on — sessions have a few too", prog: m => m.gold, go: "twist:golden" });
qt({ id: "c_plural", slot: "C", fam: "plural", icon: "🔢", w: 1.2, ok: c => gameOk(c, "plural"), target: () => 12,
  title: q => IS_FRENCH_APP ? `${q.target} plurals or agreements right` : `${q.target} plurals right`, prog: m => m.plural, go: "game:plural" });
qt({ id: "c_scramble", slot: "C", fam: "spelling", icon: "🔤", w: 1, spell: true, ok: c => gameOk(c, "scramble"), target: () => 8,
  title: q => `Scramble ${q.target} words without hints`, prog: m => m.scrambleNoHint, go: "game:scramble" });
qt({ id: "c_typerush", slot: "C", fam: "typing", icon: "⌨️", w: 1.2, spell: true, ok: c => gameOk(c, "typerush"), target: c => c.G >= 50 ? 20 : 10,
  title: q => `Type Rush: ${q.target} answers with no hints`, prog: m => m.typeRushNoHint, go: "game:typerush" });
qt({ id: "c_tf", slot: "C", fam: "combo", icon: "✅", w: 1, ok: c => gameOk(c, "truefalse"), target: () => 15,
  title: q => `True / False: ${q.target} in a row`, prog: m => m.tfRun, go: "game:truefalse" });
qt({ id: "c_gap", slot: "C", fam: "sentence", icon: "🕳️", w: 1, ok: c => gameOk(c, "cloze"), target: () => 8,
  title: q => `Gap Fill: ${q.target} right without peeking`, prog: m => m.clozeNoPeek, go: "game:cloze" });
qt({ id: "c_weakboss", slot: "C", fam: "boss", icon: "👾", w: 1.2, ok: c => gameOk(c, "boss"), target: () => 1,
  title: () => `Beat the Weakest-words boss`, prog: m => m.weakBoss, go: "game:boss" });
qt({ id: "c_bossclean", slot: "C", fam: "boss", icon: "🛡️", w: 1, ok: c => gameOk(c, "boss"), target: () => 1,
  title: () => `Win any boss battle without losing a heart`, prog: m => m.bossPerfect, go: "game:boss" });
// 2: a Long session offers 2 bonus rounds (path.js pathBonusSlots — one
// may be a minion), any other session of 12+ questions one more: a miss or
// a skip leaves the day's next session to finish it.
qt({ id: "c_bonus", slot: "C", fam: "bonus", icon: "🎁", w: 1, ok: c => c.G >= 50 && !grandmaOn(), target: () => 2,
  title: q => `Clear ${q.target} bonus rounds inside Today sessions`, prog: m => m.bonusCleared, go: "path:long" });
// (the day's rounds together, bonus rounds too: a bonus round ends at its 6th
// right answer, about 80 points, and 45 s at 💎 hold about 15 answers — 300
// points in one round could not be done, 28 Dec 2026)
qt({ id: "c_blitz", slot: "C", fam: "score", icon: "⚡", w: 1, ok: c => gameOk(c, "blitz"), target: () => byRank("blitz", [300, 250, 250, 200, 200]), ease: true,
  title: q => `Blitz: ${q.target} points in total today`, sub: () => "every round adds up — bonus rounds too", prog: m => m.blitzPts, go: "game:blitz" });
qt({ id: "c_listen", slot: "C", fam: "ear", icon: "🎧", w: 1, audio: "ear", ok: c => gameOk(c, "listen"), target: () => 10,
  title: q => `Listen & Pick: ${q.target} without replaying`, altTitle: q => `or ${Math.round(q.target * 1.5)} correct in any game`,
  prog: m => m.listenNoReplay, alt: m => m.game, go: "game:listen" });
qt({ id: "c_memory", slot: "C", fam: "clean", icon: "🧠", w: 1, ok: c => gameOk(c, "match") && typeof gameRankOf === "function" && gameRankOf("match") >= 4, target: () => 1,
  title: () => `Clear Match in memory mode`, prog: m => m.memoryClear, go: "game:match" });

// D · WILDCARD — the surprise of the day
qt({ id: "d_mystery", slot: "D", fam: "mystery", icon: "❓", w: 2, target: () => 1,
  title: () => `Mystery quest`, prog: () => 0, go: "path" }); // wraps a hidden quest
qt({ id: "d_clean", slot: "D", fam: "clean", icon: "🧼", w: 1.5, target: c => c.G >= 50 ? 20 : 10,
  title: q => `Clean start: ${q.target} right before your first mistake`, sub: (m, q) => `slipped? ${q.target} in a row later counts too`,
  prog: m => Math.max(m.cleanStart, m.bestRun), go: "path" });
qt({ id: "d_early", slot: "D", fam: "time", icon: "🐦", w: 1, ok: c => c.hour < 8 && !nightHour(c.hour), late: () => lateFrom(9), target: () => 1,
  title: () => `Early bird: finish a session before 9:00`, prog: m => m.sessions.filter(s => !s.ab && sessHour(s) < 9).length, go: "path:quick" });
qt({ id: "d_night", slot: "D", fam: "time", icon: "🦉", w: 1, target: () => 1,
  title: () => `Night owl: finish a session after 21:00`, prog: m => m.sessions.filter(s => !s.ab && sessHour(s) >= 21).length, go: "path:quick" });
qt({ id: "d_lunch", slot: "D", fam: "time", icon: "🥪", w: 1, ok: c => c.hour < 13 && !nightHour(c.hour), late: () => lateFrom(14), target: () => 1,
  title: () => `Lunch break: a Quick session between 12:00 and 14:00`,
  prog: m => m.sessions.filter(s => !s.ab && [12, 13].includes(new Date(s.t).getHours())).length, go: "path:quick" });
qt({ id: "d_perfect", slot: "D", fam: "accuracy", icon: "💎", w: 1, target: () => 1,
  title: () => `A perfect Quick session (100%)`, prog: m => m.sessions.filter(s => s.len === "quick" && !s.ab && s.n >= 10 && s.acc === 100).length, go: "path:quick" });
qt({ id: "d_run", slot: "D", fam: "run", icon: "🔗", w: 1.5, target: c => c.G >= 50 ? 15 : 8,
  title: q => `${q.target} ${sayOr("typed answers", "words recalled")} in a row without a miss`, prog: m => m.bestRun, go: "path" });
qt({ id: "d_blitzfast", slot: "D", fam: "fast", icon: "💨", w: 1, ok: c => gameOk(c, "blitz"), target: () => byRank("blitz", [10, 8, 8, 5, 5]), ease: true,
  title: q => `Blitz: ${q.target} answers under 2 seconds each`, prog: m => m.blitzFast, go: "game:blitz" });
qt({ id: "d_spotrun", slot: "D", fam: "spot", icon: "🔍", w: 1, ok: c => c.scan.locked >= 8, target: () => 5,
  title: q => `${q.target} spot checks in a row, no slips`, prog: m => m.spotBest, go: "focus:spot" });
qt({ id: "d_bossfast", slot: "D", fam: "boss", icon: "⏱️", w: 1, ok: c => gameOk(c, "boss"), target: () => 1,
  title: () => `Defeat a boss in under 60 seconds`, sub: () => "any rank counts — a lower one has less health", prog: m => m.bossFast, go: "game:boss" });
qt({ id: "d_chain", slot: "D", fam: "chain", icon: "⛓️", w: 1, target: () => 3,
  title: () => `Chain: finish Core → Growth → Arcade, in that order`, sub: () => "out of order? finishing all three still counts",
  prog: () => { const L = S.quests.list; const t = s => (L.find(q => q.slot === s) || {}).doneAt || 0;
    const a = t("A"), b = t("B"), c = t("C"); return (a ? 1 : 0) + (b ? 1 : 0) + (c ? 1 : 0); },
  // (Start opens the next of the three that is open, not always Today)
  go: () => questSlotGo(["A", "B", "C"]) });
qt({ id: "d_speedrun", slot: "D", fam: "fast", icon: "🏎️", w: 1, target: () => 1,
  title: () => `Speed run: a Quick session in under 4 minutes`, prog: m => m.sessions.filter(s => s.len === "quick" && !s.ab && s.n >= 10 && s.ms < 240000).length, go: "path:quick" });
qt({ id: "d_wotd", slot: "D", fam: "wotd", icon: "📌", w: 1.5,
  left: q => slipWaits(S.words[q.p.key]) ? 0 : Infinity, // (missed again in its repair round: it waits for tomorrow)
  ok: c => c.scan.met >= 20 && c.wotd > 0,
  params: (c, rng) => { const cands = [];
    vocabGroups().forEach(g => g.decks.forEach(d => d.words.forEach((w, i) => { const ws = S.words[d.id + "_" + i]; if (ws && ws.st >= 2 && ws.st <= 4 && !ws.sk && !ws.rt && !slipWaits(ws)) cands.push(d.id + "_" + i); })));
    return { key: pickFrom(cands, rng) }; },
  target: () => 3, title: q => { const k = q.p.key || ""; const d = k.substring(0, k.lastIndexOf("_")), i = +k.slice(k.lastIndexOf("_") + 1);
    const w = getDeck(d) && getDeck(d).words[i]; return `Word of the day: “${w ? escapeHtml(w.en) : "?"}” right in 3 different sessions`; },
  prog: m => m.wotd.length, go: "path" });
qt({ id: "d_treasure", slot: "D", fam: "gold", icon: "🗺️", w: 1.2, target: () => 1,
  title: () => `Treasure hunt: find a 🌟 golden word`, sub: () => "golden words turn up more often today", prog: m => m.gold, go: "path" });
qt({ id: "d_earlycore", slot: "D", fam: "time", icon: "🌅", w: 1, ok: c => c.hour < 10 && !nightHour(c.hour), late: () => lateFrom(12), target: () => 1,
  title: () => `Early finisher: complete your Core quest before noon`, sub: () => "reward: your daily chest is at least Rare",
  prog: () => { const a = S.quests.list.find(q => q.slot === "A"); return a && a.doneAt && sessHour({ t: a.doneAt }) < 12 ? 1 : 0; }, go: () => questSlotGo(["A"]) });
qt({ id: "d_beat", slot: "D", fam: "beat", icon: "📊", w: 1.2, ok: c => c.prevOk >= 10 && c.prevOk <= c.G * 1.3, target: c => c.prevOk + 1,
  title: q => `Beat yesterday: more than ${q.target - 1} correct answers`, prog: m => m.ok + Math.min(m.game, Math.floor(getDailyGoal() * 0.3)), go: "path" });
qt({ id: "d_accstreak", slot: "D", fam: "accuracy", icon: "🎯", w: 1, ok: c => c.G >= 50, target: () => 2,
  title: q => `${q.target} sessions at 90%+ accuracy`, prog: m => m.sessions.filter(s => !s.ab && s.n >= 10 && s.acc >= 90).length, go: "path" });
qt({ id: "d_leastgame", slot: "D", fam: "variety", icon: "🆕", w: 1.2, ok: c => c.games.length >= 3,
  params: (c, rng) => { const plays = S.games.plays || {}; const sorted = c.games.slice().sort((a, b) => (plays[a] || 0) - (plays[b] || 0));
    return { g: sorted[Math.floor(rng() * Math.min(2, sorted.length))] }; },
  target: () => 1, title: q => `Try the game you've played least: ${gameLabel(q.p.g)}`, prog: (m, q) => ((m.games[q.p.g] || {}).plays || 0), go: q => `game:${q.p.g}` });
qt({ id: "d_retro", slot: "D", fam: "twist", icon: "📼", w: 0.8, ok: c => c.games.length >= 2 && twistsReachable(), target: () => 1,
  title: () => `Retro: 3★ at 🥉 Bronze with a twist on`, sub: () => "Start opens a game at Bronze with one on", prog: m => m.retro, go: "twist:any:0" });
qt({ id: "d_ear", slot: "D", fam: "ear", icon: "👂", w: 1, audio: "ear", target: () => 20,
  title: q => `Listening: ${q.target} words by ear`, altTitle: q => `or ${Math.round(q.target * 1.5)} ${sayOr("typed answers", "words recalled")}`,
  prog: m => m.ear, alt: m => m.typed, go: "game:listen" });
qt({ id: "d_voice", slot: "D", fam: "voice", icon: "🎙️", w: 0.8, audio: "voice", target: () => 20,
  title: q => `Voice: say ${q.target} answers aloud`, altTitle: q => `or ${sayOr("type", "recall")} ${Math.round(q.target * 1.5)}`,
  prog: m => m.voice, alt: m => m.typed, go: "path" });
qt({ id: "d_b2b", slot: "D", fam: "variety", icon: "🔂", w: 1, ok: c => c.games.length >= 2, target: () => 1,
  title: () => `Double trouble: two games back to back`, prog: m => m.b2b, go: "hub" });
qt({ id: "d_mirror", slot: "D", fam: "reverse", icon: "🪞", w: 1, ok: c => c.scan.known >= 15, target: () => 15,
  title: q => `Mirror: ${q.target} reversed answers`, prog: m => m.rev, go: "focus:reverse" });
qt({ id: "d_fivedecks", slot: "D", fam: "deck", icon: "🖐️", w: 1.2, ok: c => c.metDecks.length >= 5, target: () => 5,
  title: () => `Five decks: correct answers from 5 different decks`, prog: m => Object.keys(m.decks).length, go: "path" });
qt({ id: "d_earlygrowth", slot: "D", fam: "time", icon: "🌤️", w: 1, ok: c => c.hour < 10 && !nightHour(c.hour) && c.quota.left >= 3, late: () => lateFrom(12), target: c => c.quota.left,
  title: q => `Early growth: meet today's ${q.target} new words before noon`, prog: m => m.metBeforeNoon, go: "path" });
qt({ id: "d_spree", slot: "D", fam: "up", icon: "🎉", w: 1.2, up: upAny, once: true, ok: c => c.scan.due >= 10 && c.ups.all >= 10, target: () => 5,
  title: q => `Level-up spree: ${q.target} words up a stage in one session`, prog: m => Math.max(0, ...m.sessions.map(s => s.up || 0)), go: "path" });
qt({ id: "d_bigrun", slot: "D", fam: "run", icon: "🌊", w: 1, ok: c => c.G >= 100, target: () => 25,
  title: q => `Big streak: ${q.target} correct in a row`, prog: m => m.bestRun, go: "path" });
qt({ id: "d_timer50", slot: "D", fam: "timer", icon: "⏳", w: 1, spell: true, ok: c => gameOk(c, "timer") && c.G >= 50, target: () => 1,
  title: () => `A clean ⏱️ Timer round: win with 2 mistakes at most`, sub: () => "any rank counts — pick a lower one for more time", prog: m => (m.timerClean || 0) + (m.timerWins[50] || 0), go: "game:timer" });
qt({ id: "d_ankiwild", slot: "D", fam: "anki", icon: "🃏", w: 1, ok: c => c.ankiOwed >= 5 && c.hour < 16 && !nightHour(c.hour), late: () => lateFrom(18), target: () => 1,
  title: () => `Clear your Anki cards before 18:00`, prog: m => m.ankiDone && new Date().getHours() < 18 ? 1 : (m.ankiDoneBefore18 || 0), go: "anki" });

// ── GENERATOR ─────────────────────────────────
function questRecentTpls(days = QUEST_NO_REPEAT_DAYS) {
  const cutoff = addDays(todayISO(), -days);
  return new Set(S.quests.history.filter(h => h.day >= cutoff).flatMap(h => h.tpls));
}
function questRecentFams(days = 6) {
  const cutoff = addDays(todayISO(), -days);
  const s = new Set();
  S.quests.history.filter(h => h.day >= cutoff).forEach(h => h.tpls.forEach(id => { const t = byId(id); if (t) s.add(t.fam); }));
  return s;
}
function questCandidates(slot, ctx, exclude, famsToday) {
  const recent = questRecentTpls();
  const recentFams = questRecentFams();
  return QT.filter(t => t.slot === slot && !exclude.has(t.id) && !famsToday.has(t.fam) && !recent.has(t.id)
    && !(t.audio && (ctx.quiet || !ctx.audio && t.audio === "ear"))
    && !(t.spell && speakOn())
    && (() => { try { return t.ok(ctx); } catch (e) { return false; } })())
    .map(t => ({ t, w: t.w * (recentFams.has(t.fam) ? 1 : 3) }));
}
function makeQuest(t, ctx, rng, slot) {
  let p = {};
  try { p = t.params(ctx, rng) || {}; } catch (e) { p = {}; }
  const q = { tpl: t.id, slot: slot || t.slot, p, prog: 0, done: false, doneAt: 0 };
  let target = 1;
  try { target = t.target(ctx, q); } catch (e) { target = 1; }
  q.target = Math.max(1, Math.round(target || 1));
  return q;
}
function questGenerate(opts = {}) {
  const Q = S.quests;
  const ctx = questContext();
  const rng = seededRandom(hashString(Q.day + "|" + STORAGE_KEY + "|" + (opts.salt || 0)));
  const used = new Set(), fams = new Set();
  const list = [];
  QUEST_SLOTS.forEach(slot => {
    if (slot === "A" && ctx.plan) {
      const t = byId("a_plan");
      used.add(t.id); fams.add(t.fam);
      list.push(makeQuest(t, ctx, rng, slot));
      return;
    }
    let cands = questCandidates(slot, ctx, used, fams);
    if (!cands.length) cands = QT.filter(t => t.slot === slot && !used.has(t.id) && !t.audio && !(t.spell && speakOn()) && (() => { try { return t.ok(ctx); } catch (e) { return false; } })()).map(t => ({ t, w: t.w }));
    const pick = weightedPick(cands, rng);
    const t = pick ? pick.t : byId(slot === "C" ? "c_games" : "a_typed");
    used.add(t.id); fams.add(t.fam);
    const q = makeQuest(t, ctx, rng, slot);
    if (t.id === "d_mystery") {
      // (never one tied to an hour: nobody can keep a time they can't see)
      const inner = weightedPick(questCandidates("D", ctx, new Set([...used, "d_mystery"]), fams).filter(x => x.t.fam !== "time" && !x.t.late), rng);
      const it = inner ? inner.t : byId("d_run");
      q.hidden = makeQuest(it, ctx, rng, "D");
      fams.add(it.fam);
    }
    list.push(q);
  });
  // ✨ One quest may pay double today (25%).
  Q.dbl = rng() < 0.25 ? Math.floor(rng() * 4) : -1;
  Q.list = list;
  // Weekend: an optional 5th quest from any slot.
  if (ctx.weekend) {
    const cands = QUEST_SLOTS.flatMap(s => questCandidates(s, ctx, used, fams)).filter(x => x.t.id !== "d_mystery");
    const pick = weightedPick(cands, rng);
    Q.weekend = pick ? makeQuest(pick.t, ctx, rng, "W") : null;
  }
  logEvent("quest_gen", { ids: list.map(q => q.tpl), dbl: Q.dbl, weekend: Q.weekend ? Q.weekend.tpl : null });
  questRecompute(true);
}
// The finish date was switched on/off or moved: rebuild today's quests
// if none is finished yet, else swap just the Core quest if it's still
// open; otherwise the change applies from tomorrow.
function questPlanChanged() {
  const Q = S.quests;
  if (!Q || !Q.list.length) return false;
  if (!Q.list.some(q => q.done)) { questGenerate({ salt: 1 }); saveState(); return true; }
  const i = Q.list.findIndex(q => q.slot === "A");
  if (i >= 0 && !Q.list[i].done) {
    const ctx = questContext();
    const rng = seededRandom(hashString(Q.day + "|plan|" + Date.now()));
    let t = ctx.plan ? byId("a_plan") : null;
    if (!t) {
      const used = new Set(Q.list.map(x => x.tpl));
      const fams = new Set(Q.list.filter((x, k) => k !== i).map(x => (byId(x.tpl) || {}).fam));
      const pick = weightedPick(questCandidates("A", ctx, used, fams).filter(x => !x.t.audio), rng);
      t = pick ? pick.t : byId("a_typed");
    }
    const was = Q.list[i].tpl;
    Q.list[i] = makeQuest(t, ctx, rng, "A");
    logEvent("quest_auto", { why: "plan", from: [was], to: [t.id] });
    questRecompute(true);
    saveState();
    return true;
  }
  showCelebrateToast("🗓️", "Starts tomorrow", "Today's Core quest is already done");
  return false;
}
// An Anki quest drawn before Anki went quiet (not used for 2 weeks) is
// swapped for free — you never have to do Anki to finish your day.
const ANKI_TPLS = ["b_anki", "d_ankiwild"];
function questSwapUnusedAnki() {
  const Q = S.quests;
  if (!Q || !Q.list.length || (typeof ankiInUse === "function" && ankiInUse())) return;
  let changed = false;
  const from = [], to = [];
  Q.list.forEach((q, i) => {
    const isAnki = ANKI_TPLS.includes(q.tpl) || (q.hidden && ANKI_TPLS.includes(q.hidden.tpl));
    if (!isAnki || q.done) return;
    const ctx = questContext();
    const rng = seededRandom(hashString(Q.day + "|anki|" + i));
    const used = new Set(Q.list.map(x => x.tpl).concat(ANKI_TPLS));
    const fams = new Set(Q.list.filter((x, k) => k !== i).map(x => (byId(x.tpl) || {}).fam));
    const pick = weightedPick(questCandidates(q.slot, ctx, used, fams).filter(x => !x.t.audio && x.t.id !== "d_mystery"), rng);
    Q.list[i] = makeQuest(pick ? pick.t : byId(q.slot === "C" ? "c_games" : "a_typed"), ctx, rng, q.slot);
    from.push(q.tpl); to.push(Q.list[i].tpl);
    changed = true;
  });
  if (changed) { logEvent("quest_auto", { why: "anki_unused", from, to }); questRecompute(true); saveLocalOnly(); }
}
// Open quests that can't be done any more are swapped for free: a
// retired or removed template (an old save's Quick Five), or a spelling quest (accents, Scramble,
// Type Rush, Timer) once "Speak, don't spell" is on.
// local: at start-up, save on this device only (see recordLogin).
function questSwapWhere(bad, why, local = false) {
  const Q = S.quests;
  if (!Q || !Q.list.length) return;
  let changed = false;
  const from = [], to = [];
  Q.list.forEach((q, i) => {
    if (q.done || !(bad(q.tpl, q) || (q.hidden && bad(q.hidden.tpl, q.hidden)))) return;
    const ctx = questContext();
    const rng = seededRandom(hashString(Q.day + "|" + why + "|" + i));
    const used = new Set(Q.list.map(x => x.tpl));
    const fams = new Set(Q.list.filter((x, k) => k !== i).map(x => (byId(x.tpl) || {}).fam));
    const pick = weightedPick(questCandidates(q.slot, ctx, used, fams).filter(x => !x.t.audio && x.t.id !== "d_mystery"), rng);
    Q.list[i] = makeQuest(pick ? pick.t : byId(q.slot === "C" ? "c_games" : "a_typed"), ctx, rng, q.slot);
    from.push(q.tpl); to.push(Q.list[i].tpl);
    changed = true;
  });
  if (Q.weekend && !Q.weekend.done && bad(Q.weekend.tpl, Q.weekend)) { from.push(Q.weekend.tpl); Q.weekend = null; changed = true; }
  // (not a swap you chose: the usage report counts its new quests as offered, not as swaps)
  if (changed) { logEvent("quest_auto", { why, from, to }); questRecompute(true); if (local) saveLocalOnly(); else saveState(); }
}
function questSwapForSpeak() {
  if (!speakOn()) return;
  questSwapWhere(id => { const t = byId(id); return !!(t && t.spell); }, "speak");
}
function questSwapRetired() {
  questSwapWhere(id => { const t = byId(id); return !t || !!t.retired; }, "retired", true);
  // A deck quest on a verb-form deck the verb track has taken over
  // entirely: nothing of it can be asked any more — another quest, free.
  if (typeof vxDeckRetired === "function") questSwapWhere((id, q) => !!(q && q.p && [q.p.deck, q.p.d1, q.p.d2].some(d => d && vxDeckRetired(d))), "vx_deck", true);
}
// The open quests that ask for words up a stage: [{ q, up, need }] — need
// counts what is still missing (once: all of it, it's for one session).
function questUpOpen() {
  const Q = S.quests;
  if (!Q || !Q.list) return [];
  return Q.list.concat(Q.weekend ? [Q.weekend] : []).map(q => {
    const t = q && !q.done && q.tpl !== "d_mystery" && byId(q.tpl);
    return t && t.up ? { q, t, up: (ws, k) => t.up(ws, q, k), need: t.once ? q.target : Math.max(0, q.target - questProgOf(q)) } : null;
  }).filter(x => x && x.need > 0);
}
// …those a plain Today session can fill (the deck and level ones have their
// own words: questNudges).
function questUpNeeds() { return questUpOpen().filter(x => x.t.go === "path"); }
// Can this quest still be finished today? A right answer moves a word up only
// when it is due or near its review, and once: with fewer of them left than
// the quest still asks for, no amount of answering finishes it.
function questStuck(q) {
  const t = byId(q.tpl);
  if (!t || q.done || q.prog >= q.target) return false;
  const need = t.once ? q.target : q.target - questProgOf(q);
  if (need <= 0) return false;
  if (t.late && t.late(q)) return true;
  if (t.left) return t.left(q) < need;
  if (!t.up) return false;
  const now = Date.now();
  let n = 0;
  for (const g of vocabGroups()) for (const d of g.decks) for (let i = 0; i < d.words.length; i++) {
    const k = d.id + "_" + i, ws = S.words[k];
    if (ws && canStepUp(ws, now) && t.up(ws, q, k) && ++n >= need) return false;
  }
  return true;
}
// A quest that can't be finished any more today is swapped for free: "3 words
// of a deck up a stage", 2 done, and none of the others near its review.
// Never during a session or a game: the quest you're on stays.
function questSwapStuck() {
  if (typeof pathSession !== "undefined" && pathSession) return;
  if (typeof activeGame !== "undefined" && activeGame) return;
  const gone = []; let late = false;
  questSwapWhere((id, q) => { const bad = !!q && questStuck(q); if (bad) late = late || !!(byId(id) || {}).late;
    if (bad) gone.push(S.quests.list.some(x => x.hidden === q) ? "Mystery quest" : questTitle(q, true)); return bad; }, "stuck", true);
  if (gone.length) setTimeout(() => rewardToast("🔄", "Quest swapped for free", `${gone[0]}: ${late ? "too late for it today" : "it can't be finished any more today"}`), 1200);
}
// An open quest drawn with a target since made smaller for your rank (Blitz).
function questEase() {
  const Q = S.quests;
  let changed = false;
  (Q.list || []).concat(Q.weekend ? [Q.weekend] : []).flatMap(q => q.hidden ? [q, q.hidden] : [q]).forEach(q => {
    const t = byId(q.tpl);
    if (!t || !t.ease || q.done) return;
    const n = t.target(null, q);
    if (n < q.target) { q.target = n; changed = true; }
  });
  if (changed) { questRecompute(true); saveLocalOnly(); }
}
// Replace one quest (reroll, or free 🔇 swap for sound quests).
// A 🎲 reroll is a real draw: any quest of that slot can come — one you had
// yesterday, one like another on today's list, and one whose work you have
// already done today, which then arrives finished and pays at once (a lucky
// roll, as it used to be). Only what could never be done is left out: a quest
// that doesn't fit you now AND isn't already met by today's counters.
function questRerollCandidates(q, idx, ctx, free) {
  const Q = S.quests;
  if (free) {
    // (a free 🔇 swap stays a plain swap: an open quest that fits, nothing lucky)
    const used = new Set(Q.list.map(x => x.tpl));
    const fams = new Set(Q.list.filter((x, i) => i !== idx).map(x => (byId(x.tpl) || {}).fam));
    return questCandidates(q.slot, ctx, used, fams).filter(x => !x.t.audio && x.t.id !== "d_mystery");
  }
  const rng0 = seededRandom(hashString(Q.day + "|rr|" + idx));
  return QT.filter(t => t.slot === q.slot && t.id !== q.tpl && !t.fixed && !t.retired && !t.audio && t.id !== "d_mystery" && !(t.spell && speakOn()))
    .filter(t => {
      let fits = false; try { fits = !!t.ok(ctx); } catch (e) {}
      if (fits) return true;
      // doesn't fit any more — its work is done: it may come, finished
      try { const probe = makeQuest(t, ctx, rng0, q.slot); return questProgOf(probe) >= probe.target && questProgOf(probe) > 0; } catch (e) { return false; }
    }).map(t => ({ t, w: t.w || 1 }));
}
function questReroll(idx, free = false) {
  const Q = S.quests, q = Q.list[idx];
  if (!q || q.done) return;
  const t = byId(q.tpl);
  if (t && t.fixed) return;
  const isSound = t && t.audio || (q.hidden && byId(q.hidden.tpl) && byId(q.hidden.tpl).audio);
  if (!free) {
    if (!(Q.tokens > 0)) { showCelebrateToast("🎟️", "No rerolls left", "Chests often contain reroll tokens"); return; }
  } else if (!isSound) return;
  const ctx = questContext();
  const rng = seededRandom(hashString(Q.day + "|reroll|" + idx + "|" + Date.now()));
  const cands = questRerollCandidates(q, idx, ctx, free);
  const pick = weightedPick(cands, rng);
  if (!pick) { showCelebrateToast("🎲", "Nothing else fits today", "Try again later"); return; }
  if (!free) Q.tokens--; // (a token is only spent on a roll that gives a quest)
  const nq = makeQuest(pick.t, ctx, rng, q.slot);
  Q.list[idx] = nq;
  const lucky = questProgOf(nq) >= nq.target;
  logEvent(free ? "quest_swap" : "quest_reroll", { tpl: q.tpl, to: pick.t.id, lucky });
  if (lucky) showCelebrateToast("🍀", "Lucky roll!", "Already done today — it pays out now");
  questRecompute(true);
  saveState();
  if (typeof renderHome === "function") renderHome();
}

// ── PROGRESS ──────────────────────────────────
function questProgOf(q) {
  const t = byId(q.tpl);
  if (!t) return 0;
  const m = S.quests.m;
  if (q.tpl === "d_mystery" && q.hidden) return questProgOf(q.hidden) >= q.hidden.target ? 1 : 0;
  let p = 0;
  try { p = t.prog(m, q) || 0; } catch (e) { p = 0; }
  if (t.alt) {
    let a = 0; try { a = t.alt(m, q) || 0; } catch (e) {}
    p = Math.max(p, Math.floor(a / 1.5));
  }
  return Math.max(0, Math.min(q.target, p));
}
function questAllDone() { return S.quests.list.length === 4 && S.quests.list.every(q => q.done); }
// Today has nothing left to ask: the card says "All caught up".
// (the same test as the card's: pathOwed — words, new words, verbs, the course)
function questTodayExhausted() {
  if (typeof pathOwed === "function") return pathOwed(true).total === 0;
  const t = pathTodaySummary();
  return !t.due && !t.newLeft;
}
// How many more answers the open verb quests (the ones extra practice can
// top up) still need — the most any of them needs, as one answer counts
// for all. Today sessions fill their spare room with verb forms up to it.
function questPracticeNeed() {
  const Q = S.quests;
  if (!Q || !Q.list) return 0;
  return Math.max(0, ...Q.list.concat(Q.weekend ? [Q.weekend] : [])
    .filter(q => { const t = byId(q.tpl); return t && t.practice && !q.done; }).map(q => q.target - q.prog));
}
// Still-open quests that extra practice can fill (a deck, a kind of word,
// sentences, verb forms…): the end of a Today session points at them.
function questFocusOpen() {
  const Q = S.quests;
  if (!Q || !Q.list) return [];
  return Q.list.map((q, i) => [q, i]).filter(([q]) => {
    if (q.done || q.tpl === "d_mystery") return false;
    const t = byId(q.tpl); if (!t) return false;
    if (t.practice) return true;
    let go = t.go; try { if (typeof go === "function") go = go(q); } catch (e) { return false; }
    return typeof go === "string" && go.startsWith("focus:") && !go.startsWith("focus:new");
  });
}
function questFocusCtaHtml() {
  const open = questFocusOpen().slice(0, 2);
  if (!open.length) return "";
  return `<div class="g-missed p-moves"><div class="examples-title">Still open — a short round finishes ${open.length > 1 ? "them" : "it"}</div>${open.map(([q, i]) => `
    <div class="p-move"><span class="p-move-w txt">${questIcon(q)} ${escapeHtml(questTitle(q, true))}<small>${q.prog} / ${q.target}</small></span>
    <button class="g-sec-btn" onclick="questGo(${i})">▶ Go</button></div>`).join("")}</div>`;
}
// Recompute every quest; pay out newly finished ones.
function questRecompute(silent = false) {
  const Q = S.quests;
  if (!Q || !Q.list) return;
  const finished = [];
  Q.list.forEach((q, i) => {
    q.prog = questProgOf(q);
    if (q.hidden) q.hidden.prog = questProgOf(q.hidden);
    if (!q.done && q.prog >= q.target) { q.done = true; q.doneAt = Date.now(); finished.push([q, i]); }
  });
  if (Q.weekend && !Q.weekend.done) {
    Q.weekend.prog = questProgOf(Q.weekend);
    if (Q.weekend.prog >= Q.weekend.target) { Q.weekend.done = true; Q.weekend.doneAt = Date.now(); finished.push([Q.weekend, "W"]); }
  }
  if (Q.flash && !Q.flash.done && !Q.flash.expired) {
    if (Date.now() > Q.flash.until) Q.flash.expired = true;
    else {
      Q.flash.prog = Math.max(0, Math.min(Q.flash.target, (Q.m[Q.flash.metric] || 0) - Q.flash.base));
      if (Q.flash.prog >= Q.flash.target) { Q.flash.done = true; finished.push([Q.flash, "F"]); }
    }
  }
  if (silent && !finished.length) return;
  finished.forEach(([q, i]) => questPay(q, i));
  if (!Q.dayDone && questAllDone()) questDayComplete();
}
function questPay(q, i) {
  const Q = S.quests;
  const t = byId(q.tpl) || {};
  logEvent("quest_done", { tpl: q.tpl, slot: q.slot });
  if (q.tpl === "a_plan" && typeof pathMarkPlanDone === "function") pathMarkPlanDone();
  if (i === "F") {
    Q.flashes++;
    questQueueChest("flash", "common");
    rewardToast("⚡", "Flash quest done!", "A chest is waiting");
    return;
  }
  if (i === "W") {
    questQueueChest("weekend", "rare");
    addExp(60);
    rewardToast("🎁", "Weekend bonus done!", "+60 XP · a Rare chest");
    return;
  }
  const base = (QUEST_SLOT_INFO[q.slot] || { xp: 40 }).xp;
  const dbl = Q.dbl === i;
  addExp(dbl ? base * 2 : base);
  if (dbl) questQueueChest("double", "common");
  if (!rewardsQuiet()) playAchievement();
  rewardToast(t.icon || "✅", "Quest complete!", `${questTitle(q, true)} · +${dbl ? base * 2 : base} XP${dbl ? " ✨" : ""}`);
  questWeekBump("quests", 0);
}
function questDayComplete() {
  const Q = S.quests;
  Q.dayDone = true;
  const today = todayISO();
  if (!Q.qdays.includes(today)) Q.qdays.push(today);
  // (never trimmed: the 🧊 freezes' ledger replays from the studied days)
  if (!S.goalDates) S.goalDates = [];
  if (!S.goalDates.includes(today)) S.goalDates.push(today);
  const early = Q.list.some(q => q.tpl === "d_earlycore" && q.done);
  questQueueChest("daily", early ? "rare" : "common");
  addExp(100);
  logEvent("day_complete", { streak: questStreak() });
  // Weekly chest: 5 full days in this Mon–Sun week.
  const wk = isoWeekKey();
  const daysThisWeek = Q.qdays.filter(d => isoWeekKey(new Date(d + "T12:00")) === wk).length;
  questEnsureWeek();
  Q.week.days = daysThisWeek;
  if (daysThisWeek >= 5 && !Q.week.weeklyChest) { Q.week.weeklyChest = true; questQueueChest("weekly", "epic"); }
  checkAchievements({ type: "day_complete" });
  saveState();
  questDayCompleteDay = today;
}

// ── EVENTS FROM THE REST OF THE APP ───────────
// type: "answer" | "srs" | "session_end" | "game_end" | "timer_end" |
//       "boss" | "met" | "golden" | "daily" | "mix" | "anki_done" |
//       "collect" | "world"
// Where an answer was given, for the voice log's "said nothing" list
// (audio.js, audioExpectSay): "Today · cloze · miss".
const QUEST_MODE_NAMES = { path: "Today", timer: "Timer drill", drill: "Drill", anki: "Flashcards", boss: "Boss", grammar: "Course / sheets" };
function questAnswerPlace(d) {
  const kind = d.it || (d.ear ? "listen" : d.typed === false && d.mode === "path" ? "choice" : "");
  const res = d.ok === "near" ? "almost" : d.ok ? "right answer" : "miss";
  return [QUEST_MODE_NAMES[d.mode] || d.mode || "?", kind, res].filter(Boolean).join(" · ");
}
function questEvent(type, d = {}) {
  if (type === "answer" && typeof audioExpectSay === "function")
    audioExpectSay(questAnswerPlace(d), d.w && typeof gameForm === "function" ? gameForm(d.w) : "", false);
  if (!S.quests || !S.quests.m) return;
  if (S.quests.day !== todayISO()) { questEnsureToday(); }
  const m = S.quests.m;
  dayNoteStudy();
  switch (type) {
    // (a mock's answers count as studying the day — dayNoteStudy above — and nothing else)
    case "answer": if (!d.mock) questOnAnswer(m, d); break;
    case "srs": {
      const res = d; if (!res || !res.events) break;
      if (typeof invalidatePathScan === "function") invalidatePathScan();
      if (res.promoted) {
        m.up++;
        const w = res._w;
        if (w) { m.upDeck[w.deckId] = (m.upDeck[w.deckId] || 0) + 1; const g = deckGroupId(w.deckId); if (g) m.upLevel[g] = (m.upLevel[g] || 0) + 1; }
        if (res.pkBefore && res.from < res.pkBefore) m.rescued++;
        if (pathSession) pathSession.upCount = (pathSession.upCount || 0) + 1;
        questWeekBump("up", 1);
      }
      if (res.events.includes("known")) m.known++;
      if (res.events.includes("strong")) m.strong++;
      if (res.events.includes("locked")) { m.locked++; questWeekBump("locked", 1); }
      if (res.events.includes("repaired")) m.repaired++;
      if (res.events.includes("unflagged")) m.unflagged++;
      // (a 💎 word that was due counts as a check too: it is one)
      if (res.events.includes("spotcheck") || res.events.includes("maintained")) { m.spot++; m.spotRun++; m.spotBest = Math.max(m.spotBest, m.spotRun); }
      if (res.events.includes("repair") && res.from >= STAGE_LOCKED) m.spotRun = 0;
      break;
    }
    case "met": {
      m.met++;
      if (!lateFrom(12)) m.metBeforeNoon++;
      if (d.w) m.metDeck[d.w.deckId] = (m.metDeck[d.w.deckId] || 0) + 1;
      break;
    }
    case "session_end": {
      if (d.kind !== "path") break;
      const st = d.stats || {};
      const acc = st.answered ? Math.round(st.correct / st.answered * 100) : 0;
      m.sessions.push({ t: Date.now(), len: d.len, n: st.answered || 0, acc, ms: d.ms || 0, ab: !!d.abandoned, ok5: d.ok5 || 0, up: d.up || 0 });
      if (m.sessions.length > 30) m.sessions = m.sessions.slice(-30);
      m.sittingMax = Math.max(m.sittingMax, st.answered || 0);
      if (d.wotdHit) { const id = m.sessions.length; if (!m.wotd.includes(id)) m.wotd.push(id); }
      questMaybeFlash();
      questMaybeLucky();
      break;
    }
    case "game_end": questOnGame(m, d); break;
    case "timer_end": if (d.won) m.timerWins[d.words] = (m.timerWins[d.words] || 0) + 1; break;
    case "boss": {
      if (d.deck && d.dealt) { m.deckHits = m.deckHits || {}; m.deckHits[d.deck] = (m.deckHits[d.deck] || 0) + d.dealt; }
      if (d.won) {
        m.bosses++; questWeekBump("bosses", 1);
        if (d.perfect) m.bossPerfect++;
        if (d.ms && d.ms < 60000) m.bossFast++;
        if (d.minion) m.minions = (m.minions || 0) + 1;
        else if (d.deck) m.deckBosses[d.deck] = 1; else if (!d.world) m.weakBoss++;
      }
      break;
    }
    case "world": m.worldDmg += d.dmg || 0; break;
    case "golden": m.gold++; S.quests.gold++; break;
    case "daily": m.dailyDone = 1; break;
    case "mix": m.mixDone++; break;
    case "anki_done": m.ankiDone = 1; if (new Date().getHours() < 18) m.ankiDoneBefore18 = 1; break;
    case "collect": // (step: one more day of the three)
      if (d.step) { if (d.kind === "g") m.gSteps = (m.gSteps || 0) + 1; else if (d.kind === "p") m.pSteps = (m.pSteps || 0) + 1; }
      else if (d.kind === "g") m.gCollected++; else if (d.kind === "p") m.pCollected++;
      break;
    case "bonus_cleared": m.bonusCleared++; break;
    case "vx_sheet": m.vxSheets = (m.vxSheets || 0) + 1; break;
  }
  questRecompute();
  questMarkKept();
  // 🏋️ Daily Grind (achievements.js): days the goal was reached without Anki.
  if (type === "answer" && !d.mock && (S.quests.m.okV || 0) >= getDailyGoal()) {
    if (!Array.isArray(S.vocabGoalDates)) S.vocabGoalDates = [];
    if (!S.vocabGoalDates.includes(todayISO())) S.vocabGoalDates.push(todayISO());
  }
  // With a finish date the goal bar shows this same counter: keep it live.
  if (type === "answer" && S.path && S.path.deadline) {
    if (typeof markGoalIfReached === "function") markGoalIfReached();
    if (typeof renderExpBar === "function") renderExpBar();
  }
}
function deckGroupId(deckId) {
  for (const g of ALL_GROUPS) if (g.decks.some(d => d.id === deckId)) return g.id;
  return null;
}
function questOnAnswer(m, d) {
  const w = d.w;
  const ok = d.ok === true;
  const isGame = d.mode === "game";
  const key = w ? w.deckId + "_" + w.idx : "";
  if (d.mode === "path" && (d.ok === true || d.ok === false)) { m.pathAll++; if (ok) m.path++; }
  if (ok) {
    if (!isGame) { m.ok++; questLuckEarn(1); }
    if (!isGame && d.mode !== "anki") m.okV = (m.okV || 0) + 1; // 🏋️ Daily Grind leaves Anki out
    if (d.typed) {
      m.typed++;
      if (!d.hint) { m.typedNoHint++; m.typedSinceHint++; } else { m.hints++; m.typedSinceHint = 0; }
      m.run++; m.bestRun = Math.max(m.bestRun, m.run);
      // (each 15 — or 8 — in a row is a run: 30 without a miss are two)
      if (m.run % 15 === 0) m.runs15++;
      if (m.run % 8 === 0) m.runs8 = (m.runs8 || 0) + 1;
      if (d.voice) m.voice++;
      if (d.ms && d.ms < 5000) m.fast++;
      if (d.it === "reverse") m.rev++;
      if (d.it === "cloze") m.cloze++;
      if (w) {
        const p = posOf(w);
        if (p === "verb") m.pos.verb++; else if (p === "adj") m.pos.adj++;
        if (p === "noun" && /^(der|die|das|le|la|l')\b/i.test(gameForm(w))) m.art++;
        const re = IS_FRENCH_APP ? /[éèêàâçôîûùëïœ]/i : /[äöüß]/i;
        if (re.test(w[WORD_KEY] || "") && d.raw !== false) m.umlaut++;
      }
    }
    // Verb track forms (grammar-ui.js pathGradeVerb) — typed or said.
    if (d.it === "verb" && w && w.vx) {
      m.vxOk++; // a hinted form is still a form answered right
      if (!d.hint) {
        if (w.vx.cell) m.vxCells++;
        if (d.fix) m.vxFixed++;
        if (!d.retried) m.vxTenseSure++;
      }
    }
    if (d.ear) m.ear++;
    if (!m.cleanBroken) m.cleanStart++;
    if (w && !isGame) {
      m.decks[w.deckId] = (m.decks[w.deckId] || 0) + 1;
      const g = deckGroupId(w.deckId); if (g) m.levels[g] = (m.levels[g] || 0) + 1;
      if (m.missedKeys.includes(key)) m.fixedSameDay++;
      if ((S.quests.missedYesterday || []).includes(key)) m.comeback++;
      const ws = S.words[key];
      if (ws && d.prevAt && Date.now() - d.prevAt > 30 * 864e5) m.stale30++;
      // (on the list before this answer: the one that takes it off counts too)
      if (ws && (isStruggling(ws) || isStruggling({ ...ws, correct: Math.max(0, (ws.correct || 0) - 1), streak: Math.max(0, (ws.streak || 0) - 1), displayStreak: Math.max(0, (ws.displayStreak || 0) - 1) }))) m.hard++;
      if (pathSession && pathSession.focus) m.focus[pathSession.focus] = (m.focus[pathSession.focus] || 0) + 1;
      const wq = S.quests.list.find(q => q.tpl === "d_wotd") || (S.quests.list.find(q => q.hidden && q.hidden.tpl === "d_wotd") || {}).hidden;
      if (wq && wq.p && wq.p.key === key && pathSession) pathSession.wotdHit = true;
    }
  } else if (d.ok === false) {
    if (d.typed || !isGame) { m.run = 0; }
    m.cleanBroken = true;
    if (key && !isGame && !m.missedKeys.includes(key)) { m.missedKeys.push(key); if (m.missedKeys.length > 80) m.missedKeys.shift(); }
  }
  questWeekBump("ok", ok ? 1 : 0);
}
function questOnGame(m, d) {
  const r = d.result || {};
  const g = (m.games[d.id] = m.games[d.id] || { plays: 0, stars: 0 });
  g.plays++;
  m.game += (r.goalCorrect ?? r.correct) || 0;
  questLuckEarn((r.goalCorrect ?? r.correct) || 0);
  if (r.typedCorrect) { m.typed += r.typedCorrect; m.typedNoHint += r.typedCorrect; }
  g.stars = Math.max(g.stars, d.stars || 0); // (a full round's, or a bonus round's at your rank)
  m.maxCombo = Math.max(m.maxCombo, r.maxCombo || 0);
  if (d.rankedUp) { m.rankUps++; m.rankUpIds[d.id] = 1; }
  if (d.newBest) m.bests[d.id] = 1;
  if (d.twist && (d.stars >= 1 || r.cleared)) m.twistWins++;
  if (d.twist && d.rank === 0 && d.stars >= 3) m.retro++;
  if (r.golden) m.gold += r.golden;
  const x = r.stats || {};
  if (d.id === "gender") m.genderRun = Math.max(m.genderRun, r.maxCombo || 0);
  if (d.id === "plural") m.plural += r.correct || 0;
  if (d.id === "conj") m.conj += r.correct || 0;
  if (d.id === "thread") m.thread = (m.thread || 0) + (r.correct || 0);
  if (d.id === "timeline") m.timeline = (m.timeline || 0) + (r.correct || 0);
  if (d.id === "builder") m.builderFirst += x.firstTry || 0;
  // (as their titles say: one board without a mistake, a round from memory
  // whatever its mistakes, ten hits in a row — a full rain only
  // ends when every heart is lost, so "none lost" could never happen)
  if (d.id === "match") { m.matchClean += x.clean || 0; if (x.memory && r.cleared !== false) m.memoryClear++; }
  if (d.id === "rain" && (x.clean || 0) >= 10) m.rainClean++;
  if (d.id === "scramble") m.scrambleNoHint += x.noHint || 0;
  if (d.id === "typerush") m.typeRushNoHint += x.noHint || 0;
  if (d.id === "timer" && d.size === "full" && r.won) { m.timerG = (m.timerG || 0) + 1; if ((r.wrong || 0) <= 2) m.timerClean = (m.timerClean || 0) + 1; }
  if (d.id === "truefalse") m.tfRun = Math.max(m.tfRun, r.maxCombo || 0);
  if (d.id === "cloze") m.clozeNoPeek += x.noPeek || 0;
  if (d.id === "listen") { m.listenNoReplay += x.noReplay || 0; m.ear += r.correct || 0; }
  if (d.id === "blitz") { m.blitzFast += x.fast || 0; m.blitzPts = (m.blitzPts || 0) + (r.score || 0); }
  if (d.size === "bonus" && r.cleared) m.bonusCleared++;
  const now = Date.now();
  if (m.lastGameEnd && d.startedAt && d.startedAt - m.lastGameEnd < 120000) m.b2b++;
  m.lastGameEnd = now;
  questWeekBump("stars", d.stars || 0);
  questWeekBump("game", d.id);
  questMaybeLucky();
}

// ── RANDOM EVENTS ─────────────────────────────
// ⚡ Flash quest: after the first finished session, 20% of days get one
// 30-minute bonus objective (never more than one a day).
const FLASH_KINDS = [
  { metric: "ok", n: g => Math.max(8, Math.round(g * 0.12)), title: n => `${n} correct answers` },
  { metric: "typed", n: g => Math.max(6, Math.round(g * 0.1)), title: n => `${n} ${sayOr("typed answers", "words recalled")}` },
  { metric: "up", n: () => 5, title: n => `${n} words up a stage` },
  { metric: "game", n: () => 12, title: n => `${n} correct in games` },
  { metric: "typedNoHint", n: () => 10, title: n => `${n} ${sayOr("typed", "recalled")}, no hints` },
];
function questMaybeFlash() {
  const Q = S.quests;
  if (Q.flash || Q.flashRolled === Q.day) return;
  const first = Q.m.sessions.filter(s => !s.ab).length >= 1;
  if (!first) return;
  Q.flashRolled = Q.day;
  const rng = seededRandom(hashString(Q.day + "|flash|" + STORAGE_KEY));
  const hit = rng() < 0.2;
  logEvent("event", { kind: "flash", taken: hit });
  if (!hit) return;
  const ups = questContext().ups.all; // ("up a stage" only when enough words can move)
  const kinds = FLASH_KINDS.filter(k => k.metric !== "up" || ups >= 10);
  const k = kinds[Math.floor(rng() * kinds.length)];
  const n = k.n(getDailyGoal());
  Q.flash = { metric: k.metric, target: n, base: Q.m[k.metric] || 0, until: Date.now() + 30 * 60000, title: k.title(n), prog: 0, done: false };
  setTimeout(() => rewardToast("⚡", "Flash quest!", `${k.title(n)} in 30 minutes`), 1200);
}
// 🍀 Lucky drop: luck follows the work, not the sessions (29 Nov 2026 —
// a session left after two answers rolled like a whole one: enter, answer
// twice, leave, seven times = a chest). Every LUCKY.per right answers
// (Today, Drill, Timer, bosses, games' rounds — never a mock's) earn one
// roll, made when a session or a game round ends, so the surprise still
// comes at a natural moment: LUCKY.p a roll, sure by the LUCKY.pity-th,
// at most LUCKY.day chests a day. A normal day (~200 right answers) has
// about one.
const LUCKY = { per: 40, p: 0.1, pity: 7, day: 2 };
function questLuckEarn(n) {
  const Q = S.quests;
  if (Q && n > 0) Q.luckPts = (Q.luckPts || 0) + n;
}
function questMaybeLucky() {
  const Q = S.quests;
  // (a new day: today's count from 0; points carried over are one roll at most — no burst in the morning)
  if (Q.luckyDay !== Q.day) { Q.luckyDay = Q.day; Q.luckyToday = 0; Q.luckPts = Math.min(Q.luckPts || 0, LUCKY.per); }
  while ((Q.luckPts || 0) >= LUCKY.per && Q.luckyToday < LUCKY.day) {
    Q.luckPts -= LUCKY.per;
    Q.luckySince = (Q.luckySince || 0) + 1;
    if (Q.luckySince < LUCKY.pity && Math.random() >= LUCKY.p) continue;
    Q.luckySince = 0; Q.lucky++; Q.luckyToday++;
    questQueueChest("lucky", "common");
    logEvent("event", { kind: "lucky", taken: true });
    setTimeout(() => rewardToast("🍀", "Lucky drop!", "A bonus chest appeared"), 1500);
    break; // (one chest at a time)
  }
  // (today's chests all found: the rest of the day's work earns nothing to roll)
  if (Q.luckyToday >= LUCKY.day) Q.luckPts = Math.min(Q.luckPts || 0, LUCKY.per - 1);
}
// 🌟 Golden words: chance per session item (higher on treasure days).
function goldenChance() {
  const treasure = S.quests && S.quests.list.some(q => q.tpl === "d_treasure" || (q.hidden && q.hidden.tpl === "d_treasure"));
  return treasure ? 1 / 12 : 1 / 40;
}

// ── WEEKLY SAGA ───────────────────────────────
// A 3-chapter chain each week; each chapter's objective is drawn at
// random from weekly counters. No fixed story — the reward is a
// cosmetic at the end.
const SAGA_CHAPTERS = [
  { id: "ok", n: g => Math.round(g * 2), title: n => `Practise ${n} words this week` },
  { id: "up", n: g => Math.max(20, Math.round(g * 0.4)), title: n => `Move ${n} words up a stage this week` },
  { id: "bosses", n: () => 2, title: n => `Defeat ${n} bosses this week` },
  { id: "days", n: () => 3, title: n => `${n} full quest days this week` },
  { id: "stars", n: () => 12, title: n => `Earn ${n} game stars this week` },
  { id: "locked", n: () => 3, title: n => `Lock in ${n} words this week` },
  { id: "games", n: () => 5, title: n => `Play ${n} different games this week` },
  { id: "quests", n: () => 10, title: n => `Finish ${n} quests this week` },
];
function questEnsureWeek() {
  const Q = S.quests, wk = isoWeekKey();
  if (Q.week.key !== wk) Q.week = { key: wk, ok: 0, bosses: 0, days: 0, up: 0, stars: 0, games: [], locked: 0, quests: 0, weeklyChest: false };
  if (!Q.saga || Q.saga.week !== wk) {
    const rng = seededRandom(hashString(wk + "|saga|" + STORAGE_KEY));
    // Only chapters that can be reached this week (no "lock in 3 words"
    // before any word is close to 💎, no bosses before there are words).
    const scan = pathScan();
    const nearLock = Object.values(S.words).filter(ws => ws && ws.st === STAGE_STRONG && ws.dueAt && ws.dueAt < Date.now() + 6 * 864e5).length;
    const fits = c => c.id === "locked" ? nearLock >= 6 : c.id === "days" ? (new Date(todayISO() + "T12:00").getDay() + 6) % 7 <= 3 /* Monday–Thursday */ : c.id === "bosses" ? scan.met >= 12 : c.id === "stars" || c.id === "games" ? scan.met >= 8 : true;
    const pool = seededShuffle(SAGA_CHAPTERS.filter(fits), rng).slice(0, 3);
    const G = getDailyGoal();
    Q.saga = { week: wk, idx: 0, done: false, ch: pool.map(c => ({ id: c.id, target: c.n(G), title: c.title(c.n(G)), base: 0 })) };
  }
}
function questWeekBump(kind, n) {
  const Q = S.quests;
  if (!Q.week || Q.week.key !== isoWeekKey()) questEnsureWeek();
  const W = Q.week;
  if (kind === "game") { if (!W.games.includes(n)) W.games.push(n); }
  else if (kind === "quests") W.quests = (W.quests || 0) + 1;
  else W[kind] = (W[kind] || 0) + n;
  questSagaCheck();
}
function sagaValue(id) {
  const W = S.quests.week;
  if (id === "games") return W.games.length;
  if (id === "days") return S.quests.qdays.filter(d => isoWeekKey(new Date(d + "T12:00")) === W.key).length;
  return W[id] || 0;
}
// What a chapter counts from: its own start — but days and games are the
// week's own count, as their titles say (three more full days from a Friday
// on, there aren't).
function sagaBase(ch) { return ch.id === "days" || ch.id === "games" ? 0 : ch.base || 0; }
function questSagaCheck() {
  const Q = S.quests, sg = Q.saga;
  if (!sg || sg.done) return;
  const ch = sg.ch[sg.idx];
  if (!ch) return;
  if (sagaValue(ch.id) - sagaBase(ch) >= ch.target) {
    sg.idx++;
    addExp(sg.idx === 3 ? 200 : 100);
    if (sg.idx >= 3) {
      sg.done = true; Q.sagas++;
      const c = grantCosmetic(null, "epic");
      rewardToast("📜", "Weekly saga complete!", c ? `${c.icon} ${c.name} unlocked — see 🎨 Collection` : "+200 XP");
    } else {
      sg.ch[sg.idx].base = sagaValue(sg.ch[sg.idx].id);
      rewardToast("📜", `Saga chapter ${sg.idx}/3`, `Next: ${sg.ch[sg.idx].title}`);
    }
  }
}
function sagaProgress() {
  const sg = S.quests.saga;
  if (!sg) return null;
  if (sg.done) return { done: true, idx: 3 };
  const ch = sg.ch[sg.idx];
  return { done: false, idx: sg.idx, title: ch.title, prog: Math.min(ch.target, sagaValue(ch.id) - sagaBase(ch)), target: ch.target };
}

// ── CHESTS ────────────────────────────────────
const RARITIES = ["common", "rare", "epic", "legendary"];
const RARITY_INFO = {
  common:    { name: "Common",    icon: "📦", color: "#9fb3c8" },
  rare:      { name: "Rare",      icon: "🎁", color: "#5B8DEF" },
  epic:      { name: "Epic",      icon: "💜", color: "#9B7FE8" },
  legendary: { name: "Legendary", icon: "👑", color: "#F5A623" },
};
function questQueueChest(src, min = "common") {
  S.quests.pending.push({ src, min, at: Date.now() });
  logEvent("chest_earned", { src, min });
  if (S.quests.pending.length > 20) {
    S.quests.pending.slice(0, S.quests.pending.length - 20).forEach(ch => logEvent("chest_lost", { src: ch.src }));
    S.quests.pending = S.quests.pending.slice(-20);
  }
}
// Pity-timed roll: base 28% Rare, 8% Epic, 1.5% Legendary; Rare by the
// 3rd, Epic by the 10th, Legendary by the 40th chest.
// info.why (optional out): what decided it — "roll", "pity" or "min".
function rollRarity(min = "common", rng = Math.random, info = {}) {
  const C = S.quests.chest;
  let r = rng() * 100;
  let rar = r < 1.5 ? "legendary" : r < 9.5 ? "epic" : r < 37.5 ? "rare" : "common";
  info.why = "roll";
  if (C.sinceLeg >= 39) { if (rar !== "legendary") info.why = "pity"; rar = "legendary"; }
  else if (C.sinceEpic >= 9 && RARITIES.indexOf(rar) < 2) { rar = "epic"; info.why = "pity"; }
  else if (C.sinceRare >= 2 && RARITIES.indexOf(rar) < 1) { rar = "rare"; info.why = "pity"; }
  if (RARITIES.indexOf(rar) < RARITIES.indexOf(min)) { rar = min; info.why = "min"; }
  C.opened++;
  C.sinceRare = RARITIES.indexOf(rar) >= 1 ? 0 : C.sinceRare + 1;
  C.sinceEpic = RARITIES.indexOf(rar) >= 2 ? 0 : C.sinceEpic + 1;
  C.sinceLeg = rar === "legendary" ? 0 : C.sinceLeg + 1;
  return rar;
}
// Loot: XP plus at most one item. Tuned with tools/chest-sim.js for a
// player doing every quest with ~4 sessions/games a day (≈2.9 chests a
// day, pity timers included): rerolls ≈0.7/day, ⚡ boosts ≈0.4/day,
// ❤️ hearts ≈1 every 3 days, 🛡️ shields ≈0.15/day, 🗝️ keys ≈1/week,
// 🧊 freezes ≈1 every 10 days.
// Epic and Legendary chests also hold a collectible (idiom card or
// cosmetic). A reroll, freeze or shield past its cap turns into XP.
const CHEST_LOOT = {
  common:    { xp: [13, 21],   items: [[0.38, "token"], [0.15, "boost"], [0.02, "shield"], [0.01, "key"], [0.05, "heart"]] },
  rare:      { xp: [33, 50],   items: [[0.19, "token"], [0.175, "boost"], [0.10, "shield"], [0.11, "key"], [0.16, "heart"]] },
  epic:      { xp: [75, 92],   items: [[0.12, "freeze"], [0.15, "heart"]], collectible: "epic" },
  legendary: { xp: [208, 208], items: [[0.37, "freeze"]], collectible: "legendary" },
};
const CHEST_ITEMS = {
  token:  { field: "tokens",  label: "🎟️ Reroll token", full: "🎟️ Rerolls full", cap: TOKEN_CAP, capXp: 13 },
  boost:  { field: "boosts",  label: "⚡ XP boost — your next session ×1.5" },
  shield: { field: "shields", label: "🛡️ Memory shield", full: "🛡️ Shields full", cap: SHIELD_CAP, capXp: 25 },
  key:    { field: "keys",    label: "🗝️ Boss key — summon a minion" },
  heart:  { field: "hearts",  label: "❤️ Boss heart — one mistake allowed vs a 👑 deck boss", full: "❤️ Hearts full", cap: () => heartCap(), capXp: 21 },
  freeze: { field: "freezes", label: "🧊 Streak freeze", full: "🧊 Freezes full", cap: FREEZE_CAP, capXp: 42 },
};
function openChest(ch) {
  const Q = S.quests;
  const info = {};
  const rar = rollRarity(ch.min, Math.random, info);
  const L = CHEST_LOOT[rar];
  let item = "";
  delete Q._lastIdiom;
  let prize = null; // the collectible, shown as a card of its own: { idiom } | { cos }
  const loot = [];
  const r = Math.random;
  let xp = L.xp[0] + Math.floor(r() * (L.xp[1] - L.xp[0] + 1));
  if (L.collectible) {
    const got = grantCollectible(L.collectible);
    if (got) { prize = Q._lastIdiom ? { idiom: Q._lastIdiom, text: got } : { cos: Q.cos.owned[Q.cos.owned.length - 1], text: got }; loot.push(got); item = Q._lastIdiom ? "idiom" : "cosmetic"; }
    else xp += 83;
  }
  let x = r();
  for (const [p, id] of L.items) {
    if (x >= p) { x -= p; continue; }
    const it = CHEST_ITEMS[id];
    const cap = typeof it.cap === "function" ? it.cap() : it.cap;
    if (id === "freeze" ? !fzReceive() : cap && Q[it.field] >= cap) { xp += it.capXp; loot.push(`${it.full} (${cap}/${cap}) → +${it.capXp} XP`); item = (item ? item + "+" : "") + id + ":full"; }
    else { if (id !== "freeze") Q[it.field]++; loot.push(it.label); item = (item ? item + "+" : "") + id; }
    break;
  }
  addExp(xp);
  loot.unshift(`+${xp} XP`);
  logEvent("chest", { src: ch.src, rar, min: ch.min, why: info.why, item: item || "xp", xp, from: typeof _lastScreen === "string" ? _lastScreen : "", waited: ch.at ? Math.round((Date.now() - ch.at) / 60000) : 0 });
  checkAchievements({ type: "chest" });
  // 👵 Grandma mode never sees the items (they're still kept): just XP.
  delete Q._lastIdiom;
  return { rar, prize: grandmaOn() ? null : prize, loot: grandmaOn() ? loot.slice(0, 1) : loot };
}
// Epic/Legendary collectible: an idiom card or a cosmetic, whichever
// collection still has pieces of that rarity — weighted by what's left,
// so both albums fill up together (the saga adds cosmetics on the side).
function grantCollectible(rar) {
  const idioms = typeof idiomPool === "function" ? idiomPool(rar) : [], cos = COSMETICS.filter(c => !c.free && c.rar === rar && !S.quests.cos.owned.includes(c.id));
  if (!idioms.length && !cos.length) return rar === "legendary" ? grantCollectible("epic") : null;
  if (idioms.length && Math.random() < idioms.length / (idioms.length + cos.length)) {
    const c = idioms[Math.floor(Math.random() * idioms.length)];
    S.quests.idioms.push(c.id);
    S.quests._lastIdiom = c.id;
    logEvent("idiom", { id: c.id });
    return `📜 ${rar === "legendary" ? "Legendary idiom" : "Idiom card"}: “${c.p}” — ${c.mean}`;
  }
  const c = grantCosmetic(null, rar);
  return c ? `${c.icon} ${c.name}${rar === "legendary" ? " (legendary)" : ""}` : null;
}
function openPendingChest() {
  const Q = S.quests;
  const ch = Q.pending.shift();
  if (!ch) return;
  const res = openChest(ch);
  saveState();
  showChestModal(ch, res);
}
const CHEST_SRC = { daily: "Daily chest", weekly: "Weekly chest", flash: "Flash quest chest", lucky: "Lucky drop", double: "✨ Double reward", weekend: "Weekend bonus", world: "World boss chest", saga: "Saga chest", boss: "👑 Deck boss chest", rematch: "⚔️ Rematch chest", minion: "⚔️ Minion chest" };
// The opening: the chest lands in the middle of the screen as a plain
// Common chest and takes a few taps. Some taps upgrade it — Rare, Epic,
// Legendary — up to the rarity it already rolled (rollRarity decides,
// the taps only show it). Four taps for every chest, so the count gives
// nothing away… except a Legendary, which upgrades on the "last" tap
// and asks for one more.
const CHEST_TAPS = 4;
function chestTapPlan(finalIdx, rng = Math.random) {
  // upgrades[k] = the tier reached on tap k+1 (or -1: just a shake).
  const steps = Math.max(CHEST_TAPS, finalIdx + 2);
  const early = Math.min(finalIdx, CHEST_TAPS - 2);
  const slots = seededShuffle([...Array(CHEST_TAPS - 1).keys()], rng).slice(0, early).sort((a, b) => a - b);
  const plan = new Array(steps - 1).fill(-1);
  slots.forEach((k, i) => plan[k] = i + 1);
  if (finalIdx > early) plan[CHEST_TAPS - 1] = finalIdx; // the Legendary surprise
  return plan;
}
function chestSvg() {
  return `<svg class="chx-svg" viewBox="0 0 200 180" aria-hidden="true">
    <defs><clipPath id="chx-lid-clip"><path d="M30 80 V60 Q30 24 100 24 Q170 24 170 60 V80 Z"/></clipPath></defs>
    <ellipse cx="100" cy="164" rx="74" ry="9" fill="rgba(0,0,0,0.35)"/>
    <ellipse class="chx-inner" cx="100" cy="80" rx="66" ry="10"/>
    <g class="chx-base">
      <rect x="30" y="80" width="140" height="76" rx="8" class="c-wood"/>
      <path d="M32 106 H168 M32 131 H168" class="c-seam"/>
      <rect x="46" y="80" width="15" height="76" class="c-band"/>
      <rect x="139" y="80" width="15" height="76" class="c-band"/>
      <rect x="26" y="146" width="148" height="12" rx="5" class="c-band"/>
      <rect x="84" y="72" width="32" height="40" rx="6" class="c-plate"/>
      <circle cx="100" cy="88" r="5" class="c-hole"/><rect x="97.5" y="90" width="5" height="11" rx="2" class="c-hole"/>
      <circle cx="100" cy="106" r="3.2" class="c-gem"/>
    </g>
    <g class="chx-lid">
      <path d="M30 80 V60 Q30 24 100 24 Q170 24 170 60 V80 Z" class="c-wood"/>
      <g clip-path="url(#chx-lid-clip)">
        <path d="M30 52 Q100 30 170 52" class="c-seam"/>
        <rect x="46" y="10" width="15" height="72" class="c-band"/>
        <rect x="139" y="10" width="15" height="72" class="c-band"/>
        <path d="M44 44 Q70 30 100 29" class="c-sheen"/>
      </g>
      <rect x="26" y="72" width="148" height="12" rx="5" class="c-band"/>
      <circle cx="53.5" cy="78" r="2.4" class="c-rivet"/><circle cx="146.5" cy="78" r="2.4" class="c-rivet"/>
      <circle cx="100" cy="46" r="5.5" class="c-gem"/>
    </g>
  </svg>`;
}
function chestSfx(kind, tier = 0) {
  if (typeof gameSfxOn === "function" && !gameSfxOn()) return;
  if (kind === "tap") playNotes([{ freq: 150 + tier * 30, at: 0, dur: 0.12 }, { freq: 110 + tier * 20, at: 0.04, dur: 0.16 }], 0.16, "triangle");
  else if (kind === "up") { const f = 523 * Math.pow(1.26, tier); playNotes([{ freq: f, at: 0, dur: 0.14 }, { freq: f * 1.25, at: 0.09, dur: 0.14 }, { freq: f * 1.5, at: 0.18, dur: 0.4 }], 0.2); }
}
function chestParticles(stage, color, n, spread) {
  const box = stage.querySelector(".chx-fx");
  if (!box) return;
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i");
    const a = Math.random() * Math.PI * 2, d = spread * (0.55 + Math.random() * 0.6);
    p.style.cssText = `--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - spread * 0.25}px;--pc:${color};--ps:${4 + Math.random() * 6}px;animation-delay:${Math.random() * 60}ms`;
    box.appendChild(p);
    setTimeout(() => p.remove(), 1100);
  }
}
function showChestModal(ch, res) {
  const old = document.getElementById("chest-modal"); if (old) old.remove();
  const finalIdx = Math.max(0, RARITIES.indexOf(res.rar));
  const plan = chestTapPlan(finalIdx);
  const final = RARITY_INFO[res.rar];
  let tier = 0, taps = 0, opened = false;
  const m = document.createElement("div");
  m.className = "modal-overlay chx-overlay"; m.id = "chest-modal";
  m.innerHTML = `<div class="chx r-common" id="chx" role="dialog" aria-label="Chest">
      <button class="chx-skip" id="chx-skip">Skip ›</button>
      <div class="chx-src">${escapeHtml(CHEST_SRC[ch.src] || "Chest")}</div>
      <div class="chx-rar" id="chx-rar" aria-live="polite">${RARITY_INFO.common.name}</div>
      <button class="chx-btn" id="chx-btn" aria-label="Tap the chest">
        <span class="chx-rays"></span><span class="chx-glow"></span><span class="chx-beam"></span>
        <span class="chx-body">${chestSvg()}</span>
        <span class="chx-fx"></span>
      </button>
      <div class="chx-pips" id="chx-pips">${"<i></i>".repeat(CHEST_TAPS)}</div>
      <div class="chx-tap" id="chx-tap">Tap anywhere!</div>
      <div class="chx-reveal" id="chx-reveal" hidden>
        ${res.prize ? prizeHtml(res.prize) : ""}
        <ul class="chest-loot">${res.loot.filter(l => !res.prize || l !== res.prize.text).map((l, i) => `<li style="animation-delay:${0.25 + i * 0.12}s">${escapeHtml(l)}</li>`).join("")}</ul>
        <div class="modal-actions">${S.quests.pending.length ? `<button class="modal-btn secondary" onclick="closeChestModal();openPendingChest()">Next chest (${S.quests.pending.length}) →</button>` : ""}
          <button class="modal-btn primary" id="chx-ok" onclick="closeChestModal()">Nice!</button></div>
      </div>
    </div>`;
  document.body.appendChild(m);
  const stage = m.querySelector("#chx"), btn = m.querySelector("#chx-btn"), label = m.querySelector("#chx-rar");
  const tapLine = m.querySelector("#chx-tap"), pips = m.querySelector("#chx-pips");
  const setTier = t => {
    tier = t;
    const key = RARITIES[t], info = RARITY_INFO[key];
    RARITIES.forEach(r => stage.classList.toggle("r-" + r, r === key));
    label.textContent = info.name + (t ? "!" : "");
    label.classList.remove("pop"); void label.offsetWidth; label.classList.add("pop");
    stage.classList.remove("flash"); void stage.offsetWidth; stage.classList.add("flash");
    chestParticles(stage, info.color, 14 + t * 8, 110 + t * 20);
    chestSfx("up", t);
    haptic(t >= 2 ? "heavy" : "correct");
    if (t === 3) confettiBurst(30);
  };
  const open = () => {
    if (opened) return;
    opened = true;
    if (tier !== finalIdx) { tier = finalIdx; RARITIES.forEach(r => stage.classList.toggle("r-" + r, r === res.rar)); }
    stage.classList.add("open");
    label.textContent = `${final.icon} ${final.name}`;
    label.classList.remove("pop"); void label.offsetWidth; label.classList.add("pop");
    btn.disabled = true;
    tapLine.style.display = pips.style.display = m.querySelector("#chx-skip").style.display = "none";
    m.querySelector("#chx-reveal").hidden = false;
    chestParticles(stage, final.color, 26, 150);
    confettiBurst(res.rar === "legendary" ? 80 : res.rar === "epic" ? 50 : 24);
    if (res.rar === "legendary" || res.rar === "epic") playLevelUp(); else playAchievement();
    haptic("correct");
    setTimeout(() => { const ok = document.getElementById("chx-ok"); if (ok) ok.focus({ preventScroll: true }); }, 350);
  };
  const tap = () => {
    if (opened) return;
    taps++;
    const up = plan[taps - 1];
    if (up === undefined) { open(); return; }
    stage.style.setProperty("--shake", 1 + taps * 0.35);
    btn.classList.remove("hit"); void btn.offsetWidth; btn.classList.add("hit");
    chestSfx("tap", taps);
    haptic("select");
    chestParticles(stage, "rgba(255,255,255,0.8)", 5, 70);
    if (up > 0) setTier(up);
    // The Legendary surprise earns the extra tap its own pip.
    if (up === 3 && taps === CHEST_TAPS) pips.insertAdjacentHTML("beforeend", "<i class='extra'></i>");
    pips.querySelectorAll("i").forEach((p, i) => p.classList.toggle("on", i < taps));
    const left = plan.length + 1 - taps;
    tapLine.textContent = left === 1 ? (up === 3 ? "LEGENDARY! One more tap…" : "One more tap — open it!") : "Keep tapping…";
  };
  // Rapid taps must never zoom the page (iOS double-tap zoom): the chest
  // reacts on touch-down, and within the chest sheet a touch that ends
  // anywhere but a live button (Skip, Nice!, Next chest) has its default
  // — zoom — cancelled. Mouse and keyboard still use click.
  // Tap anywhere: the whole sheet is the chest's button until it opens
  // (Skip keeps its own job).
  let touchTapAt = 0;
  const isSkip = e => !!(e.target.closest && e.target.closest("#chx-skip"));
  m.addEventListener("pointerdown", e => {
    if (opened || e.pointerType === "mouse" || isSkip(e)) return;
    touchTapAt = Date.now();
    tap();
  });
  m.addEventListener("click", e => { if (!opened && !isSkip(e) && Date.now() - touchTapAt > 700) tap(); });
  m.addEventListener("touchend", e => {
    const b = e.target.closest && e.target.closest("button");
    if ((!b || b === btn || b.disabled) && e.cancelable) e.preventDefault();
  }, { passive: false });
  m.addEventListener("dblclick", e => e.preventDefault());
  m.querySelector(".chx-body").addEventListener("animationend", e => { if (e.animationName === "chxHit") btn.classList.remove("hit"); });
  m.querySelector("#chx-skip").onclick = open;
  setTimeout(() => { if (btn.isConnected) btn.focus({ preventScroll: true }); }, 300);
}
function closeChestModal() {
  const m = document.getElementById("chest-modal"); if (m) m.remove();
  if (typeof renderHome === "function" && document.getElementById("today-card")) renderHome();
}

// (🎨 the cosmetics and the Collection page: js/cosmetics.js)

// ── UI ────────────────────────────────────────
function questTitle(q, plain = false) {
  if (q.tpl === "d_mystery") {
    if (!questAllOthersDone(q)) return "❓ Mystery quest";
    return questTitle(q.hidden, plain);
  }
  const t = byId(q.tpl);
  if (!t) return q.tpl;
  let s = "";
  try { s = t.title(q); } catch (e) { s = q.tpl; }
  if (plain) s = s.replace(/<[^>]+>/g, "");
  return s;
}
function questAllOthersDone(q) { return S.quests.list.filter(x => x !== q).every(x => x.done); }
function questSub(q) {
  if (q.tpl === "d_mystery") return questAllOthersDone(q) ? "Revealed!" : "Revealed when the other three are done";
  const t = byId(q.tpl);
  const parts = [];
  if (t && t.sub) { try { const s = t.sub(S.quests.m, q); if (s) parts.push(s); } catch (e) {} }
  if (t && t.altTitle) parts.push(t.altTitle(q));
  return parts.join(" · ");
}
function questIcon(q) {
  if (q.tpl === "d_mystery" && questAllOthersDone(q)) return (byId(q.hidden.tpl) || {}).icon || "❓";
  return (byId(q.tpl) || {}).icon || "✅";
}
// Quest cards: icon, title, a clear progress bar with "3 / 10". The whole
// row opens the quest's sheet (what it is, Play); the only button on the
// row is the 🎲 reroll / 🔇 swap.
function questRowHtml({ icon, title, prog, target, done, num, note = "", open = "", acts = "", cls = "" }) {
  const pct = Math.round(Math.min(1, prog / Math.max(1, target)) * 100);
  const tag = open ? "button" : "div";
  // Grid: icon | title | button, and the bar across the full width below.
  return `<${tag} class="gm-quest ${done ? "done" : ""} ${acts ? "" : "no-acts"} ${cls}" ${open ? `onclick="${open}"` : ""}>
    <span class="gm-q-icon" aria-hidden="true">${done ? "✓" : icon}</span>
    <span class="gm-q-body">
      <span class="gm-q-title">${title}</span>
      ${note ? `<span class="gm-q-note">${note}</span>` : ""}
    </span>
    ${acts ? `<span class="gm-q-acts">${acts}</span>` : ""}
    <span class="gm-q-prog">
      <span class="gm-q-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${target}" aria-valuenow="${Math.min(prog, target)}"><i style="width:${pct}%"></i></span>
      <span class="gm-q-num">${num != null ? num : done ? "Done" : `${Math.min(prog, target)} / ${target}`}</span>
    </span>
  </${tag}>`;
}
// The small button on a row: never opens the sheet underneath it.
function questMiniBtn(onclick, label, title, text) {
  return `<span role="button" tabindex="0" class="gm-q-mini" onclick="event.stopPropagation();${onclick}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();${onclick}}" title="${title}" aria-label="${label}">${text}</span>`;
}
function questCardsHtml() {
  questEnsureToday();
  const Q = S.quests;
  const quiet = quietActive();
  const rows = Q.list.map((q, i) => {
    const t = byId(q.tpl) || {};
    const mystery = q.tpl === "d_mystery" && !questAllOthersDone(q);
    const inner = q.tpl === "d_mystery" && !mystery ? q.hidden : q;
    const it = byId(inner.tpl) || t;
    const sound = !!it.audio;
    const dbl = Q.dbl === i ? ` <span class="quest-dbl" title="Double reward">✨×2</span>` : "";
    const acts = q.done ? ""
      : sound ? questMiniBtn(`questReroll(${i}, true)`, "Swap this sound quest", "Can't use sound now? Swap it (free)", "🔇")
      : q.tpl !== "d_mystery" && !t.fixed && Q.tokens > 0 ? questMiniBtn(`questReroll(${i})`, "Reroll this quest", `Reroll this quest (${Q.tokens} token${Q.tokens > 1 ? "s" : ""})`, "🎲") : "";
    return questRowHtml({ icon: questIcon(q), title: questTitle(q) + dbl, prog: mystery ? 0 : inner.prog, target: mystery ? 1 : inner.target,
      done: q.done, num: mystery && !q.done ? "?" : null, open: `openQuestSheet(${i})`, acts, cls: sound && quiet ? "muted" : "" });
  });
  if (Q.flash && !Q.flash.done && !Q.flash.expired && Date.now() < Q.flash.until) {
    const mins = Math.max(1, Math.ceil((Q.flash.until - Date.now()) / 60000));
    rows.push(questRowHtml({ icon: "⚡", title: `Flash quest: ${escapeHtml(Q.flash.title)} <span class="gm-q-tag">${mins} min left · 🎁</span>`,
      prog: Q.flash.prog, target: Q.flash.target, open: "openQuestSheet('flash')", cls: "flash" }));
  }
  if (Q.weekend && !Q.weekend.done) {
    const w = Q.weekend;
    rows.push(questRowHtml({ icon: questIcon(w), title: `${questTitle(w)} <span class="gm-q-tag">🎁 weekend bonus</span>`,
      prog: w.prog, target: w.target, open: "openQuestSheet('W')", cls: "weekend" }));
  }
  const nDone = Q.list.filter(q => q.done).length;
  // The day's chest, right under the quests: its progress (one step per
  // quest), then a big button once it — or any other chest — is waiting.
  const pend = Q.pending.length;
  const chest = pend
    ? `<button class="gm-chest-open" onclick="openPendingChest()">🎁 Open your chest${pend > 1 ? `s (${pend})` : ""}</button>`
    : Q.dayDone ? `<div class="gm-chest-done">✓ Today's chest is opened — new quests tomorrow</div>`
    : questRowHtml({ icon: "🎁", title: `Chest — finish all ${Q.list.length} quests to open it`, prog: nDone, target: Q.list.length, cls: "chest" });
  return `<div class="gm-quests-head"><span>Today's quests</span><b>${nDone} / ${Q.list.length}</b></div>
    <div class="gm-quests">${rows.join("")}${chest}</div>`;
}
// What a quest asks for, in plain words — by family, then by where it
// is played. Shown on the quest's sheet.
const QUEST_FAM_HOW = {
  plan: "Right answers while studying today — Today sessions, Drill, Timer, bosses and new grammar sheets all count (a mock doesn't: it's extra). Doing it keeps you on time for your finish date.",
  path: "Every answer in a Today session counts. Tap Start on the Today card.",
  typed: () => sayOr("Typed answers anywhere count: Today sessions, Drill, Timer.", "Words recalled out loud anywhere count: Today sessions, Drill, Timer."),
  clear: "Answer every review that's due today. Start takes them first.",
  nohint: "Answer without tapping 💡 Hint.",
  sessions: "Finish whole Today sessions (Start).",
  deck: "Practise words from this deck — Play starts a session with just them.",
  timer: "Finish Timer rounds — answer as many as you can before time runs out.",
  sentence: "Fill words into example sentences.",
  reverse: "Translate the other way round — from the language into English.",
  run: "Answer several in a row without a mistake.",
  accuracy: "Keep your answers right — mistakes don't reset it, but they don't count.",
  stale: "Review words you haven't seen in a while.",
  level: "Review words from an earlier level.",
  pos: "Practise this kind of word — Play picks them for you.",
  fix: "Fix words you slipped on recently.",
  fast: "Answer quickly — each answer within a few seconds counts.",
  spelling: "Get the accents and special letters right.",
  sitting: "Answer this many in one sitting.",
  meet: "Meet today's new words — Start brings them in.",
  up: "Every right review moves a word up a stage. Start brings the due ones.",
  repair: "Get the 🩹 words right again — Start puts them first.",
  known: "Review words one step away from that stage.",
  spot: "Quick check-ins on 💎 Locked-in words.",
  explore: "New words from the next deck or level.",
  comeback: "Get right the words you missed yesterday.",
  crown: "Bring every word of the deck to 🌳 Known.",
  rescue: "Bring back words that slipped below their best stage.",
  get collect() { return IS_FRENCH_APP ? "Collect genders, plurals or agreements in their game — genders also by typing nouns with their article in Today."
    : "Collect genders or plurals in their game — genders also by typing nouns with their article in Today."; },
  hard: "Practise the words you struggle with most.",
  anki: "Do your Anki cards owed today.",
  games: "Right answers in any game count (🎮 Games).",
  stars: "Earn stars in games — 3★ needs a clean, fast round.",
  rank: "Rank up a game: get 3★ at your current rank.",
  combo: "Build an answer streak in a fast game.",
  clean: "Finish a game round without a mistake.",
  boss: "Beat a boss in ⚔️ Bosses.",
  variety: "Play different games today.",
  daily: "Finish today's 📆 Daily Challenge in Games.",
  best: "Beat one of your best scores.",
  twist: "Accept a random twist when a game offers one.",
  gold: "Catch golden words in games.",
  bonus: "Win surprise bonus rounds.",
  ear: "Pick words by ear — needs sound.",
  voice: "Say answers aloud with the mic.",
  mystery: "A surprise quest — revealed once the other three are done.",
};
function questHowText(q) {
  const t = byId(q.tpl) || {};
  const how = QUEST_FAM_HOW[t.fam];
  if (how) return typeof how === "function" ? how() : how;
  const go = String(typeof t.go === "function" ? (() => { try { return t.go(q); } catch (e) { return ""; } })() : t.go || "");
  return /^(game|twist)/.test(go) ? "Play the game in 🎮 Games." : go.startsWith("hub") ? "Play in 🎮 Games." : "Tap Play — it takes you straight there.";
}
// A quest's sheet: what it is, its progress, ▶ Play and the reroll.
//   which: index in today's list, "flash" or "W" (weekend bonus)
function openQuestSheet(which) {
  const Q = S.quests;
  let q, play, extra = "", reroll = "";
  if (which === "flash") {
    q = Q.flash; if (!q) return;
    play = "startPathSession('quick')";
    extra = `⚡ Flash quest — ${Math.max(1, Math.ceil((q.until - Date.now()) / 60000))} min left, its own chest 🎁`;
  } else if (which === "W") {
    q = Q.weekend; if (!q) return;
    play = `questGoTpl('${q.tpl}')`;
    extra = "🎁 Weekend bonus — its own chest";
  } else {
    q = Q.list[which]; if (!q) return;
    play = `questGo(${which})`;
    const t = byId(q.tpl) || {};
    const mystery = q.tpl === "d_mystery" && !questAllOthersDone(q);
    const inner = q.tpl === "d_mystery" && !mystery ? q.hidden : q;
    const sound = !!(byId(inner.tpl) || {}).audio;
    if (!q.done) {
      if (sound) reroll = `<button class="g-sec-btn qs-reroll" onclick="closeSettings();questReroll(${which}, true)">🔇 Can't use sound? Swap it (free)</button>`;
      else if (q.tpl !== "d_mystery" && !t.fixed) reroll = Q.tokens > 0
        ? `<button class="g-sec-btn qs-reroll" onclick="closeSettings();questReroll(${which})">🎲 Reroll · ${Q.tokens} token${Q.tokens > 1 ? "s" : ""} left</button>`
        : `<div class="qs-note">🎲 No rerolls left — chests often have tokens.</div>`;
    }
    extra = `One of today's ${Q.list.length} quests — all of them open the chest 🎁${Q.dbl === which ? " · ✨ this one counts double" : ""}`;
    if (q.tpl === "d_mystery" && mystery) {
      openSheet({ title: "❓ Mystery quest", html: `<div class="qs-desc">${QUEST_FAM_HOW.mystery}</div><div class="qs-note">${extra}</div>` });
      return;
    }
    if (inner !== q) q = Object.assign({}, inner, { done: q.done });
  }
  const title = which === "flash" ? escapeHtml(q.title) : questTitle(q);
  const sub = which === "flash" ? "" : questSub(q);
  const prog = Math.min(q.prog || 0, q.target), pct = Math.round(prog / Math.max(1, q.target) * 100);
  openSheet({ title: "Quest", html: `
    <div class="qs-head"><span class="qs-icon">${q.done ? "✓" : which === "flash" ? "⚡" : questIcon(q)}</span>
      <div><div class="qs-title">${title}</div>${sub ? `<div class="qs-sub">${escapeHtml(String(sub).replace(/<[^>]+>/g, ""))}</div>` : ""}</div></div>
    <div class="qs-desc">${which === "flash" ? "Answer in Today sessions before the time runs out." : escapeHtml(questHowText(q))}</div>
    <div class="qs-prog"><span class="gm-q-bar"><i style="width:${pct}%"></i></span><b>${q.done ? "Done ✓" : `${prog} / ${q.target}`}</b></div>
    <div class="qs-note">${extra}</div>
    ${q.done ? "" : `<button class="tc-start qs-play" onclick="closeSettings();${play}">▶ Play this quest</button>`}
    ${reroll}` });
}
function questMiniHtml() {
  if (!S.quests || !S.quests.list.length) return "";
  return `<div class="quest-mini-row">${S.quests.list.map(q => {
    const pct = Math.round(Math.min(1, q.prog / q.target) * 100);
    return `<span class="quest-mini-ring ${q.done ? "done" : ""}" style="--p:${q.tpl === "d_mystery" && !q.done ? 0 : pct}" title="${escapeHtml(questTitle(q, true))}">${q.done ? "✓" : questIcon(q)}</span>`;
  }).join("")}</div>`;
}
// The ▶ on a quest: jump straight into the activity that fills it.
function questGo(i) {
  const q = S.quests.list[i];
  if (!q) return;
  const inner = q.tpl === "d_mystery" ? (questAllOthersDone(q) ? q.hidden : null) : q;
  const t = inner ? byId(inner.tpl) : null;
  runQuestAction(t ? (typeof t.go === "function" ? t.go(inner) : t.go) : "path");
}
function questGoTpl(id) {
  const q = S.quests.weekend;
  const t = byId(id);
  runQuestAction(t ? (typeof t.go === "function" ? t.go(q) : t.go) : "path");
}
function runQuestAction(a) {
  a = a || "path";
  // From inside a Today session: it's left first (asked if anything is in
  // it) — the games menu's follow-up taps below, a new session, a boss
  // would otherwise run with the session still open behind them.
  if (typeof pathSession !== "undefined" && pathSession && typeof pathLeaveThen === "function") { pathLeaveThen(() => runQuestAction(a), "nav"); return; }
  logEvent("quest_go", { a });
  const [k, x, y] = a.split(":");
  const len = S.path.sessionLen || "regular";
  if (k === "path") return startPathSession(x || len, !x && questTodayExhausted() ? { practice: true } : {});
  if (k === "focus") return startPathSession(len, { focus: x, param: y });
  if (k === "hub") return openGamesHub(null);
  if (k === "game") { openGamesHub(null); const g = getGame(x); if (g) setTimeout(() => gameTileTap(x), 50); return; }
  // 🌀 twist:any, twist:golden, twist:any:0 (at Bronze) — a game with a twist
  // on, another one each time. (It can't be chosen while a game is at Bronze:
  // from the menu a twist came by luck only.)
  if (k === "twist") {
    const fit = id => (getGame(id).twists || []).filter(t => x === "any" ? t !== "sudden" : t === x), plays = id => (S.quests.m.games[id] || {}).plays || 0;
    const id = questContext().games.filter(id => id !== "boss" && fit(id).length).sort((a, b) => plays(a) - plays(b))[0];
    openGamesHub(null);
    if (id) setTimeout(() => gameTileTap(id, { twist: pickFrom(fit(id), Math.random), ...(y !== undefined ? { rank: +y } : {}) }), 50);
    return;
  }
  if (k === "daily") { openGamesHub(null); return setTimeout(startDailyChallenge, 50); }
  if (k === "mix") { openGamesHub(null); return setTimeout(startArcadeMix, 50); }
  if (k === "timer") return startQuestTimer(+x || 25);
  if (k === "boss") return typeof startDeckBoss === "function" ? startDeckBoss(x) : openGamesHub(null);
  if (k === "world") return typeof startWorldBoss === "function" ? startWorldBoss() : openGamesHub(null);
  if (k === "anki") {
    selectedIds = new Set(allAnkiDeckIds()); activeMode = "anki";
    return startAnki();
  }
  startPathSession(len);
}
// A Timer over the words you've met (weak ones first).
function startQuestTimer(n) {
  const words = [];
  vocabGroups().forEach(g => g.decks.forEach(d => d.words.forEach((w, i) => {
    const ws = S.words[d.id + "_" + i];
    if (ws && ws.st) words.push({ w: { ...w, deckId: d.id, deckName: d.name, idx: i }, k: (ws.st || 0) + Math.random() * 3 });
  })));
  if (words.length < 10) { showCelebrateToast("⏱", "Timer", "Meet a few more words first"); return; }
  words.sort((a, b) => a.k - b.k);
  activeWords = words.slice(0, Math.max(n, 40)).map(x => x.w);
  selectedIds = new Set(activeWords.map(w => w.deckId));
  activeMode = "timer"; timerSubMode = "classic"; timerWordCount = n;
  sessionCorrect = 0; sessionConsecutive = 0;
  const island = document.getElementById("floating-island"); if (island) island.remove();
  startTimer();
}

// "Day complete" moment — shown once, after the fourth quest (the day is
// in questDayCompleteDay, at the top of this file).
// Still owed, and still true: today's four quests all done.
function dayCompletePending() {
  const Q = S.quests;
  const ok = !!questDayCompleteDay && !!Q && Q.dayDone && Q.day === questDayCompleteDay
    && questDayCompleteDay === todayISO() && questAllDone();
  if (!ok) questDayCompleteDay = "";
  return ok;
}
function questAfterActivity() {
  // Chests never pop up on their own mid-flow — they wait on the Today
  // card (and the Day complete screen) until you choose to open them.
  if (!grandmaOn() && dayCompletePending()) { questDayCompleteDay = ""; setTimeout(renderDayComplete, 600); return true; }
  return false;
}
function gameInPlaySafe() { return typeof gameInPlay === "function" && gameInPlay(); }
// End screens (session summary, game results) keep their content and
// offer the Day complete moment as their main button instead of being
// replaced by it.
function dayCompleteCtaHtml() {
  return !grandmaOn() && dayCompletePending() ? `<button class="g-big-btn day-cta" onclick="openDayComplete()">🏁 All 4 quests done — continue</button>` : "";
}
function openDayComplete() {
  // A button left on screen (the 4 AM rollover, a quest reopened by a
  // sync) that is no longer true: back to Today instead.
  if (!dayCompletePending()) { backToMenu(); return; }
  questDayCompleteDay = "";
  if (typeof quitAllGames === "function") quitAllGames();
  renderDayComplete(true);
}
function renderDayComplete(force = false) {
  if (!force && (gameInPlaySafe() || (typeof pathSession !== "undefined" && pathSession) || document.getElementById("game-screen"))) { questDayCompleteDay = S.quests.day; dayCompletePending(); return; }
  const Q = S.quests;
  const st = questStreak();
  showGameScreen();
  const el = document.getElementById("main-screen");
  el.innerHTML = `<div class="screen">
    <div class="result-screen day-complete">
      <div class="result-emoji">🏁</div>
      <div class="result-title">Day complete ✓</div>
      <div class="result-sub">All four quests done — see you tomorrow.</div>
      <div class="p-chips">
        ${st ? `<span class="p-chip gold">🔥 ${st}-day streak</span>` : ""}
        <span class="p-chip">🧊 ${Q.freezes}</span>
        <span class="p-chip ok">+100 XP</span>
      </div>
      ${questMiniHtml()}
      <div class="g-result-actions">
        ${Q.pending.length ? `<button class="g-big-btn" onclick="openPendingChest()">🎁 Open your chest${Q.pending.length > 1 ? `s (${Q.pending.length})` : ""}</button>` : ""}
        <button class="g-sec-btn" onclick="backToMenu()">← Today</button>
      </div>
      <div class="p-sub" style="margin-top:12px">Want more? Everything still counts — but you're done.</div>
    </div></div>`;
  confettiBurst(70); playLevelUp();
}

function questWotdKey() {
  if (!S.quests || !S.quests.list) return null;
  const q = S.quests.list.find(x => x.tpl === "d_wotd" && !x.done) || (S.quests.list.find(x => x.hidden && x.hidden.tpl === "d_wotd" && !x.done) || {}).hidden;
  return q && q.p ? q.p.key : null;
}
