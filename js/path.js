// ── THE PATH ──────────────────────────────────
// Automatic unlocking and the daily plan. Vocab decks only — Anki decks
// keep their own scheduler (mode-anki.js).
//
//   Frontier  — the lowest vocab level (A1 → A2 → B1, in ALL_GROUPS
//               order) that still has words you haven't met.
//   Clusters  — new words arrive 3–4 at a time from one topic deck of
//               the frontier. Decks are drawn weighted by how many
//               words they have left (so topics finish together) and
//               never twice in a row. S.unlocked[deck] keeps meaning
//               "the first N words of the deck": a cluster takes the
//               next unmet words, so the prefix only ever grows.
//   Pace      — S.path.newPerDay, throttled by the review backlog and
//               paused after a long absence, like Anki's auto-pause.
//
// Word state lives in S.words (see srs.js). Nothing here creates word
// records just by looking — reads go through S.words directly.

function vocabGroups() { return ALL_GROUPS.filter(g => g.type !== "anki"); }
function pathWord(deckId, idx) {
  const d = getDeck(deckId);
  return { ...d.words[idx], deckId, deckName: d.name, idx };
}
function wsPeek(deckId, idx) { return S.words[deckId + "_" + idx] || null; }
function isMet(deckId, idx) { const ws = wsPeek(deckId, idx); return !!(ws && ws.st); }

// "Mute until tomorrow" (stored as quietDay): no speech, no sound
// effects, no vibration, no mic and no listening items — until the
// 4 AM rollover. The permanent sound switches are left alone.
function quietActive() { return !!(S.path && S.path.quietDay === todayISO()); }
function toggleQuiet() {
  S.path.quietDay = quietActive() ? "" : todayISO();
  saveState();
  logEvent("quiet", { on: quietActive() });
  if (quietActive()) {
    if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {}
    if (typeof audioStop === "function") audioStop();
  }
  if (typeof onQuietChanged === "function") onQuietChanged();
}
function audioOk() { return ttsOn() && ttsAvailable(); }

// ── SCAN ──────────────────────────────────────
// One pass over every vocab word. Memoised for a short moment: the
// home screen, the Today card and the map all ask in the same render.
let _scanCache = null, _scanAt = 0;
function invalidatePathScan() { _scanCache = null; }
function pathScan(force = false) {
  const now = Date.now();
  if (!force && _scanCache && now - _scanAt < 1500) return _scanCache;
  const today = studyToday();
  if (typeof placeTick === "function") placeTick(); // (the placement's checks: days missed never pile up)
  const dayStart = studyDayStart(0, now);
  const res = {
    tiers: {}, total: 0, met: 0, known: 0, locked: 0,
    due: 0, overdue: 0, fix: 0, fresh: 0, again: 0, repair: 0, flagged: 0, relearn: 0, metToday: 0,
    groups: [], decks: {}, dueByDay: new Array(8).fill(0),
  };
  TIERS.forEach(t => res.tiers[t.id] = 0);
  // The verb track (verb-track.js): retired cards (ret, of which retMet
  // already mirror an item) never come as new words; a grammar deck
  // waiting for its lesson (gated) neither. avail = what new words can
  // still be drawn from.
  const vx = typeof vxOn === "function" && vxOn();
  vocabGroups().forEach(g => {
    const gs = { id: g.id, name: g.name, icon: g.icon, total: 0, met: 0, known: 0, locked: 0, tiers: {}, repair: 0, decks: [], ret: 0, retMet: 0, avail: 0 };
    TIERS.forEach(t => gs.tiers[t.id] = 0);
    g.decks.forEach(d => {
      const ds = { id: d.id, name: d.name, icon: d.icon, group: g.id, total: d.words.length, met: 0, known: 0, locked: 0,
        tiers: {}, repair: 0, due: 0, unlocked: S.unlocked[d.id] || 0, ret: 0, retMet: 0, avail: 0 };
      TIERS.forEach(t => ds.tiers[t.id] = 0);
      const gated = vx && vxGated(d.id);
      for (let i = 0; i < d.words.length; i++) {
        const ws = S.words[d.id + "_" + i];
        const st = ws ? (ws.st || 0) : 0;
        const retired = vx && vxRetired(d.id, i);
        if (retired) { ds.ret++; if (st) ds.retMet++; }
        else if (!st && !gated) ds.avail++;
        const tier = tierOfStage(st).id;
        ds.tiers[tier]++;
        if (st) {
          ds.met++;
          if (st >= STAGE_KNOWN) ds.known++;
          if (st >= STAGE_LOCKED) ds.locked++;
          if (ws.rp) { ds.repair++; res.repair++; }
          if (ws.fl) res.flagged++;
          if (ws.lrn && ws.metOn !== today) res.relearn++;
          if (ws.metOn === today) res.metToday++;
          if (!retired) res.again += pathChecksOnTop(ws, today, now); // (today's new words left half-way: their typed checks)
          if (isDue(ws, now)) {
            ds.due++; res.due++;
            if (ws.rp || ws.fl || (ws.lrn && ws.metOn !== today)) res.fix++;
            else if (ws.lrn) res.fresh++; // (a word met today, missed: still being learnt — today's)
            else if (ws.dueAt && ws.dueAt < dayStart) res.overdue++;
          } else if (ws.dueAt) {
            const dd = Math.floor((ws.dueAt - dayStart) / 864e5);
            if (dd >= 0 && dd < 8) res.dueByDay[dd]++;
          }
        }
      }
      ["total", "met", "known", "locked", "repair", "ret", "retMet", "avail"].forEach(k => gs[k] += ds[k]);
      TIERS.forEach(t => gs.tiers[t.id] += ds.tiers[t.id]);
      gs.decks.push(ds);
      res.decks[d.id] = ds;
    });
    ["total", "met", "known", "locked", "ret", "retMet", "avail"].forEach(k => res[k] = (res[k] || 0) + gs[k]);
    TIERS.forEach(t => res.tiers[t.id] += gs.tiers[t.id]);
    res.groups.push(gs);
  });
  res.dueByDay[0] += res.due; // "today" = due now + later today
  _scanCache = res; _scanAt = now;
  return res;
}

// ── FRONTIER & CLUSTERS ───────────────────────
function pathFrontier(scan = pathScan()) {
  return scan.groups.find(g => g.met - (g.retMet || 0) < g.total - (g.ret || 0)) || null;
}
// The next `n` unmet word indices of a deck, in deck order (never a
// retired card, nothing from a deck waiting for its lesson).
function unmetIndices(deck, n) {
  const out = [];
  const vx = typeof vxOn === "function" && vxOn();
  if (vx && vxGated(deck.id)) return out;
  for (let i = 0; i < deck.words.length && out.length < n; i++) if (!isMet(deck.id, i) && !(vx && vxRetired(deck.id, i))) out.push(i);
  return out;
}
// Pick the deck the next cluster comes from.
function pickClusterDeck(scan, exclude = [], rng = Math.random) {
  const fg = pathFrontier(scan);
  if (!fg) return null;
  const left = d => d.avail !== undefined ? d.avail > 0 : d.met < d.total;
  let cands = fg.decks.filter(d => left(d) && !exclude.includes(d.id));
  if (!cands.length) cands = fg.decks.filter(left);
  if (cands.length > 1) { const f = cands.filter(d => d.id !== S.path.lastDeck); if (f.length) cands = f; }
  if (!cands.length) return null;
  // Unlocked-but-unmet words (manual unlocks) go first.
  const pending = cands.filter(d => { const deck = getDeck(d.id); return unmetIndices(deck, 1)[0] < (S.unlocked[d.id] || 0); });
  const pool = pending.length ? pending : cands;
  // Verbs lean in (PATH.VERB_LEAN): a deck weighs its words left, a share
  // more for the verbs among them — a deck of verbs half again as much —
  // so a level's verbs come a little ahead of its other words. A verb
  // brings the verb track's work (its forms, its items) and needs time to
  // climb, so meeting verbs earlier spreads that work out instead of
  // piling it up at the end of the level and before the finish date.
  const pick = weightedPick(pool.map(d => { const n = d.avail !== undefined ? d.avail : d.total - d.met; return { d, w: n + PATH.VERB_LEAN * pathVerbsLeft(d.id) }; }), rng);
  return pick ? getDeck(pick.d.id) : null;
}
// Verbs not met yet in a deck (verb-track.js: the words that are verbs).
let _verbIdx = null;
function pathVerbsLeft(deckId) {
  if (typeof vxOn !== "function" || !vxOn() || typeof vxVerbs !== "function") return 0;
  if (!_verbIdx) {
    _verbIdx = {};
    vxVerbs().forEach(x => (x.v.words || [x.v.word]).forEach(w => { if (w) (_verbIdx[w.deckId] = _verbIdx[w.deckId] || new Set()).add(w.idx); }));
  }
  let n = 0;
  (_verbIdx[deckId] || new Set()).forEach(i => { if (!isMet(deckId, i) && !(typeof vxRetired === "function" && vxRetired(deckId, i))) n++; });
  return n;
}
// Returns up to `max` words for new clusters (planned, not yet met).
function planNewWords(max, rng = Math.random, onlyDeck = null) {
  const out = [];
  if (max <= 0) return out;
  const scan = pathScan(true);
  const taken = new Set();
  let guard = 0;
  const usedDecks = [];
  let n = 0;
  while (n < max && guard++ < 20) {
    const deck = onlyDeck ? getDeck(onlyDeck) : pickClusterDeck(scan, usedDecks, rng);
    if (!deck) break;
    usedDecks.push(deck.id);
    let size = Math.min(max - n, PATH.CLUSTER_MIN + Math.floor(rng() * (PATH.CLUSTER_MAX - PATH.CLUSTER_MIN + 1)));
    // Never leave a lone word or two behind — neither at the end of a
    // deck nor at the end of this batch: they join this cluster.
    const deckLeft = scan.decks[deck.id].avail !== undefined ? scan.decks[deck.id].avail : scan.decks[deck.id].total - scan.decks[deck.id].met;
    if (deckLeft - size > 0 && deckLeft - size < PATH.CLUSTER_MIN) size = deckLeft;
    else if (max - n - size > 0 && max - n - size < PATH.CLUSTER_MIN) size = max - n;
    // (joined, never more than asked for when the deck has enough for two
    // clusters: 6 or 7 new words came in a Quick session of 5 — 18 questions, not 15)
    let part = false;
    if (n + size > max && deckLeft >= PATH.CLUSTER_MIN * 2) { size = Math.min(max - n, deckLeft - PATH.CLUSTER_MIN); part = true; if (size < Math.min(PATH.CLUSTER_MIN, max - n)) break; }
    // (a deck with less than that left, words already chosen: another deck — 3 words
    // and then a deck's last 4 made 7, a Quick session of 21 questions)
    if (!part && n > 0 && n + size > max) { if (onlyDeck) break; continue; }
    const idx = unmetIndices(deck, size + 8).filter(i => !taken.has(deck.id + "_" + i)).slice(0, size);
    if (!idx.length) continue;
    const cluster = idx.map(i => { taken.add(deck.id + "_" + i); return pathWord(deck.id, i); });
    out.push(cluster);
    n += cluster.length;
    // Pretend they're met so the next pick can see the deck's new size.
    scan.decks[deck.id].met += idx.length;
    if (scan.decks[deck.id].avail !== undefined) scan.decks[deck.id].avail -= idx.length;
    const g = scan.groups.find(x => x.id === scan.decks[deck.id].group);
    if (g) g.met += idx.length;
    if (part && max - n < PATH.CLUSTER_MIN) break; // (the lone word or two left: next session)
  }
  return out; // array of clusters
}
// How many of a deck's last `left` unmet words one Explorer / "finish
// the deck" session takes: never a lone word or two left over for later.
// Up to 8 all at once (7 → 7); up to 12 in two even halves (10 → 5 + 5);
// otherwise the usual batch, which always leaves plenty behind.
function exploreBatchSize(left, want) {
  if (left <= 8) return left;
  if (left <= 12) return Math.ceil(left / 2);
  return Math.min(want, left);
}
// Called when a Learn card is actually shown — only then is a word met
// and the deck's unlocked prefix extended.
function pathMeetWord(w) {
  const ws = getWS(w.deckId, w.idx);
  const fresh = introduceWord(ws);
  if (fresh) {
    ws.nw = [NEW_CHECKS, 0]; // its typed checks to come (srs.js)
    if ((S.unlocked[w.deckId] || 0) < w.idx + 1) S.unlocked[w.deckId] = w.idx + 1;
    S.path.lastDeck = w.deckId;
    invalidatePathScan();
    if (typeof questEvent === "function") questEvent("met", { w });
  }
  return fresh;
}

// ── PACE ──────────────────────────────────────
function pathRollDay() {
  const P = S.path, today = studyToday();
  if (P.day !== today) { P.day = today; P.extraToday = 0; P.extraBtn = 0; P.extraUndo = 0; P.extraAt = 0; P.spotToday = 0; }
}
// Auto-pause after AUTO_PAUSE_DAYS missed days with reviews waiting;
// it lifts by itself once the backlog is back under THROTTLE_HALF —
// or, with a finish date, as soon as a day's plan is finished.
function pathCheckAutoPause(scan = pathScan()) {
  const P = S.path, today = studyToday();
  if (P.autoPaused && (scan.overdue < PATH.THROTTLE_HALF * (pathDeadlineOn() ? 2 : 1) || (pathDeadlineOn() && pathPlanKept(today)))) { P.autoPaused = false; P.autoPausedOn = ""; }
  if (!P.autoPaused && P.lastActiveDay && scan.due > 0) {
    const missed = daysBetween(P.lastActiveDay, today) - 1;
    if (missed >= PATH.AUTO_PAUSE_DAYS) { P.autoPaused = true; P.autoPausedOn = today; }
  }
}
function pathMarkActive() { S.path.lastActiveDay = studyToday(); }
// With a finish date, finishing your quests is the whole deal: the
// backlog brake only applies after a day whose plan quest wasn't
// finished, and lifts the moment today's is. A backlog the plan is
// already spreading over the next days never slows a kept plan.
function pathPlanKept(today = studyToday()) {
  const P = S.path;
  if (typeof P.planDoneOn !== "string") P.planDoneOn = pathPlanDoneBackfill();
  return P.planDoneOn === today || P.planDoneOn === addDays(today, -1);
}
// Last day the plan quest was finished, from the usage log (for players
// who finished plans before this was recorded).
function pathPlanDoneBackfill() {
  let last = "";
  try {
    usageAllDays().forEach(([d, v]) => { if (v.qt && v.qt.a_plan && v.qt.a_plan[1] > 0 && d > last) last = d; });
    _usageLog().forEach(e => { if (e.e === "quest_done" && e.tpl === "a_plan") { const d = usageDateOf(e.t); if (d > last) last = d; } });
  } catch (e) {}
  return last;
}
function pathMarkPlanDone() {
  S.path.planDoneOn = studyToday();
  if (S.path.autoPaused) { S.path.autoPaused = false; S.path.autoPausedOn = ""; }
  invalidatePathScan();
}
// { quota, left, reason, base, held } — today's new-word allowance.
// base: today's new words before "Learn more" extras; held: how many of
// the plan's new words the brake holds back today.
function pathNewQuota(scan = pathScan()) {
  pathRollDay();
  const P = S.path;
  const plan = pathEnsurePlan(scan);
  let base = plan ? plan.pace : P.newPerDay;
  const full = base;
  // With a finish date the plan works backlogs down over a week, so the
  // brakes only kick in at twice the usual pile — and never while the
  // plan is kept (see pathPlanKept).
  const k = plan ? 2 : 1;
  let reason = "";
  if (!pathFrontier(scan)) return { quota: 0, left: 0, reason: "done", base: 0, held: 0 };
  if (P.autoPaused) { base = 0; reason = "autopaused"; }
  else if (base === 0) reason = "paused";
  else if (plan && pathPlanKept()) reason = "";
  else if (scan.overdue >= PATH.THROTTLE_STOP * k) { base = 0; reason = "catchup"; }
  else if (scan.overdue >= PATH.THROTTLE_HALF * k) { base = Math.ceil(base / 2); reason = "slowed"; }
  // The brake may use up the plan's safety margin (PLAN.LAG), never
  // what the finish date itself needs: words left over the days left
  // once the last ones have had KNOWN_LAG days to climb to Known.
  if (plan && base < full && reason !== "paused") {
    base = Math.max(base, Math.min(full, pathPaceFloor(scan)));
    // Some new words still come: that's a slowdown (🐢), not a stop.
    if (base >= full) reason = "";
    else if (base > 0) reason = "slowed";
  }
  const held = plan && reason !== "paused" ? full - base : 0;
  if (plan && typeof usageNoteBrake === "function") usageNoteBrake(reason, scan.overdue, plan.at);
  // (extraUndo: "+5"s taken back — counted apart so a sync never brings them back)
  // A "+5" counts from the words already met when it was first pressed
  // (extraAt): the brake's pace floor drops a little as words are met, and
  // the day's base must not shrink under them — else the +5 first fills
  // that gap and brings 4 (seen on 8 Nov 2026).
  const extras = Math.max(0, (P.extraToday || 0) - (P.extraUndo || 0));
  const quota = ((P.extraBtn || 0) > (P.extraUndo || 0) ? Math.max(base, P.extraAt || 0) : base) + extras;
  // (never more than can really come today: words not met, not taken over by
  // the verb track, not in a deck waiting for its lesson — scan.avail; a
  // quota the decks can't fill would hold the day open for good)
  return { quota, left: Math.max(0, Math.min(quota - scan.metToday, scan.avail == null ? Infinity : scan.avail)), reason, base, held };
}
// Today's plan in words. When the brake holds new words back, the room
// they'd have taken (3 right answers each) goes to catching up, so the
// day's target — and the effort — stay the same.
function planToday(scan = pathScan()) {
  const plan = pathEnsurePlan(scan);
  if (!plan) return null;
  const q = pathNewQuota(scan);
  // Never more catching up than the backlog the plan left for later.
  const catchUp = Math.min(plan.leave || 0, Math.round(q.held * PLAN_K.NEW / (plan.kw || PLAN_K.WORD_DEFAULT)));
  return { reviews: plan.reviews, catchUp, newWords: q.base, target: plan.target, reason: q.reason, vx: plan.vx || null, cx: plan.cx || null };
}
// "+5 new": only once today's own new words are met — never on top of
// words still waiting. Its session brings exactly those words.
function pathLearnExtra() {
  pathRollDay();
  const scan = pathScan(true);
  if (pathNewQuota(scan).left > 0) return false;
  const P = S.path;
  // (the first +5 of the day: the words met so far are the day's base from now on)
  if (!(P.extraBtn > 0)) P.extraAt = scan.metToday;
  P.extraToday = (P.extraToday || 0) + PATH.EXTRA_NEW;
  P.extraBtn = (P.extraBtn || 0) + PATH.EXTRA_NEW;
  saveState();
  logEvent("extra_new", {});
  return true;
}
function pathStartExtra() {
  pathLearnExtra();
  // Quick: room for exactly the 5 (3 questions each) — never saved as your length
  startPathSession("quick", { extra: true });
}
// How many of the "+5" words added today can still be taken back: never
// one already met (it stays learnt and counted).
function pathExtraUndoable(q = pathNewQuota()) {
  const P = S.path;
  return Math.max(0, Math.min(PATH.EXTRA_NEW, (P.extraBtn || 0) - (P.extraUndo || 0), q.left));
}
function pathUndoExtra() {
  pathRollDay();
  const n = pathExtraUndoable(pathNewQuota(pathScan(true)));
  if (!n) return 0;
  S.path.extraUndo = (S.path.extraUndo || 0) + n;
  invalidatePathScan();
  saveState();
  logEvent("extra_undo", { n });
  return n;
}
function setPathNewPerDay(n) {
  if (!PATH.NEW_PER_DAY_OPTIONS.includes(n)) return;
  S.path.newPerDay = n;
  if (n > 0) { S.path.autoPaused = false; }
  saveState();
  logEvent("setting", { k: "newPerDay", v: n });
}
// ── FINISH DATE (optional) ────────────────────
// With S.path.deadline set, the day's numbers are worked out once each
// morning: new words from the words left and the days left (LAG days
// kept for the last words to reach Known, plus slack), reviews from
// what's due (a backlog from missed days is spread over the next days).
// The quests are sized from them, so doing the 4 quests = on time.
const PLAN = { LAG: 75, MIN_PACE: 5, MAX_PACE: 30, SPREAD: 7, SMALL_BACKLOG: 20, GOAL_MIN: 20, GOAL_MAX: 500 };
// Right answers each piece of the day's work takes (planTarget) — set by
// how a Today session asks it, never by how much you happened to answer:
//   NEW     a new word: its multiple choice and two typed recalls
//   VX_NEW  a new verb item: its typed check (the intro card isn't asked)
//   CELL    a ledger form (cell): one drill
//   CX      a grammar question of the course: one right answer each
//   WORD    a word due: one review, plus the same-day returns, repairs
//           and warm-ups of the ones you miss — measured from your own
//           days (planRate), WORD_DEFAULT until there are enough of them
//   VERB    a verb item due: one answer, plus the repairs of the ones you
//           miss — measured the same way, VERB_DEFAULT until then
//   MARGIN  the safety distance: the count is the work + 5 %, so it
//           lands just past the day's work, not before it (a little
//           extra practice tops it up — pathPlanLeft)
//   ROUND   … rounded up to the next 5
const PLAN_K = { NEW: 3, VX_NEW: 1, CELL: 1, CX: 1, WORD_DEFAULT: 1.15, VERB_DEFAULT: 1.1, RATE_MIN: 1, RATE_MAX: 1.5, RATE_DAYS: 14, RATE_NEED: 5, MARGIN: 0.05, ROUND: 5 };
function pathDeadlineOn() { return !!(S.path && S.path.deadline); }
function pathDaysLeft(today = studyToday()) { return pathDeadlineOn() ? daysBetween(today, S.path.deadline) : 0; }
// Words still to meet — retired cards aside (the verb track covers them).
function pathUnmet(scan = pathScan()) { return scan.total - scan.met - ((scan.ret || 0) - (scan.retMet || 0)); }
// New words a day needed from here, uncapped (for the "out of reach" note).
function pathPaceNeeded(scan = pathScan(), today = studyToday()) {
  const unmet = pathUnmet(scan);
  if (!unmet) return 0;
  return Math.ceil(unmet / Math.max(14, pathDaysLeft(today) - PLAN.LAG));
}
// Is the finish date still reachable? Never say "on course" when it
// isn't: { ok, eta } — eta is when everything would be Known at the
// maximum pace: the last word met, then KNOWN_LAG days to climb to 🌳
// Known (1+2+4+7 days of stage gaps, plus slack). PLAN.LAG is
// the plan's own, deliberately generous margin: the pace aims to meet
// every word 75 days early, so a date can be reachable at the maximum
// pace even when that margin no longer fits.
const KNOWN_LAG = 30; // simulated: last word met → 99% Known in ~11 days, plus the slower last weeks
// The verb track counts too (verb-track.js vxPaceNeeded): its items and
// forms at their fastest pace, each tense from the day it opens.
function pathDeadlineStatus(scan = pathScan(), today = studyToday()) {
  if (!pathDeadlineOn()) return { ok: true, eta: "" };
  const vx = typeof vxOn === "function" && vxOn() ? vxPaceNeeded(scan) : null;
  // Every word met, every verb item and form started, every lesson learned: on course.
  if (!pathUnmet(scan) && !(vx && vx.left) && !(typeof cxFastestEta === "function" && cxFastestEta(today))) return { ok: true, eta: S.path.deadline };
  let eta = pathUnmet(scan) ? addDays(today, Math.ceil(pathUnmet(scan) / PLAN.MAX_PACE) + KNOWN_LAG) : today;
  if (vx && vx.eta > eta) eta = vx.eta;
  // The grammar course too (course-de.js): its lessons at the fastest pace.
  const cx = typeof cxFastestEta === "function" ? cxFastestEta(today) : null;
  if (cx && cx > eta) eta = cx;
  const ok = pathDaysLeft(today) >= 0 && eta <= S.path.deadline;
  return { ok, eta: ok ? S.path.deadline : eta };
}
// The fewest new words a day that still keep the finish date (no margin).
function pathPaceFloor(scan = pathScan(), today = studyToday()) {
  const unmet = pathUnmet(scan);
  if (!unmet) return 0;
  return Math.ceil(unmet / Math.max(1, pathDaysLeft(today) - KNOWN_LAG));
}
function pathPace(scan = pathScan(), today = studyToday()) {
  if (!pathUnmet(scan)) return 0;
  return Math.max(PLAN.MIN_PACE, Math.min(PLAN.MAX_PACE, pathPaceNeeded(scan, today)));
}
// Today's plan, or null when no finish date is set.
// It is made ONCE, the first time the app is opened in a study day, and
// stays fixed all day: reviews due this morning + today's new words.
// Only changing the finish date recalculates it (keeping the morning's
// reviews). App updates never rebuild a day that has started.
// reviews: the morning's reviews, the verb track's due items (vxDue) among
// them; extra: right answers the verb track's new items, cells and sheets
// (verb-track.js vxPlanTarget) and the course (cxPlanTarget) add; kw / kv:
// right answers a word review / a verb item due takes (planRate — the plan
// keeps the morning's). See PLAN_K.
function planTarget(reviews, pace, extra = 0, vxDue = 0, kw = PLAN_K.WORD_DEFAULT, kv = PLAN_K.VERB_DEFAULT) {
  const words = Math.max(0, reviews - vxDue);
  const n = (words * kw + vxDue * kv + pace * PLAN_K.NEW + extra) * (1 + PLAN_K.MARGIN);
  return Math.max(PLAN.GOAL_MIN, Math.min(PLAN.GOAL_MAX, Math.ceil(Math.round(n * 100) / 100 / PLAN_K.ROUND) * PLAN_K.ROUND));
}
// A plan's count from its own numbers.
function planTargetOf(plan) {
  return planTarget(plan.reviews, plan.pace, (typeof vxPlanTarget === "function" ? vxPlanTarget(plan.vx) : 0) + (typeof cxPlanTarget === "function" ? cxPlanTarget(plan.cx) : 0),
    (plan.vx && plan.vx.due) || 0, plan.kw || PLAN_K.WORD_DEFAULT, plan.kv || PLAN_K.VERB_DEFAULT);
}
// Right answers a piece of the morning's work takes, from your last
// RATE_DAYS study days that finished what they owed (usage day.owed0):
//   "w" a word due — its reviews, fixes, repair-round tries and warm-ups
//       (day.src rv, rf, rr, w) over the morning's word reviews (plan.rev
//       less the verbs');
//   "v" a verb item due — its answers and repair-round tries (vxd, vxr)
//       over the morning's verb items due (plan.vx.due).
// Nothing asked on top counts (extra practice, focus or quest words,
// games), so it follows your mistakes and what comes due during the day,
// not how much you chose to do. The middle value, within RATE_MIN–RATE_MAX;
// the default until RATE_NEED such days are recorded.
const PLAN_RATES = { w: { src: ["rv", "rf", "rr", "w"], base: p => (p.rev || 0) - ((p.vx && p.vx.due) || 0), min: 20, def: "WORD_DEFAULT" },
  v: { src: ["vxd", "vxr"], base: p => (p.vx && p.vx.due) || 0, min: 8, def: "VERB_DEFAULT" } };
function planRate(kind, today = studyToday()) {
  const R = PLAN_RATES[kind], days = (S.usage && S.usage.days) || {}, fs = [];
  for (let i = 1; i <= 30 && fs.length < PLAN_K.RATE_DAYS; i++) {
    const d = days[addDays(today, -i)];
    if (!d || !d.src || !d.plan || !d.owed0) continue;
    const base = R.base(d.plan);
    if (base < R.min) continue;
    fs.push(R.src.reduce((n, k) => n + ((d.src[k] || [])[1] || 0), 0) / base);
  }
  if (fs.length < PLAN_K.RATE_NEED) return PLAN_K[R.def];
  fs.sort((a, b) => a - b);
  const m = fs.length % 2 ? fs[(fs.length - 1) / 2] : (fs[fs.length / 2 - 1] + fs[fs.length / 2]) / 2;
  return Math.round(Math.max(PLAN_K.RATE_MIN, Math.min(PLAN_K.RATE_MAX, m)) * 100) / 100;
}
function planWordFactor(today) { return planRate("w", today); }
// The course's share of a day's plan (for the Journey's bars).
function cxPlanTargetOf(plan) { return plan && plan.cx && typeof cxPlanTarget === "function" ? cxPlanTarget(plan.cx) : 0; }
function planSyncQuest(plan) {
  const pq = S.quests && S.quests.list && S.quests.list.find(q => q.tpl === "a_plan" && !q.done);
  if (pq) pq.target = plan.target;
}
// The first plan logged today (this morning's numbers), from the usage log.
function morningPlanEvent() {
  if (typeof _usageLog !== "function") return null;
  const t0 = studyDayStart(0);
  return _usageLog().find(e => e.e === "plan" && e.t >= t0 && e.reviews >= 0 && e.pace >= 0) || null;
}
function pathEnsurePlan(scan) {
  const P = S.path;
  if (!pathDeadlineOn()) return null;
  const today = studyToday();
  const prev = P.plan && P.plan.day === today ? P.plan : null;
  if (prev && prev.deadline === P.deadline) {
    if (prev.v >= 6) return prev;
    if (prev.v === 5) { planFixReviewedToday(prev); prev.v = 6; return prev; }
    // One-time repair (v5): a plan a device made from its own old copy,
    // before a sync brought in the days studied elsewhere, saw that
    // progress as a backlog. Nothing answered yet today: made again from
    // the words as they are now.
    if (prev.v === 4 && !(S.quests && S.quests.day === today && S.quests.m && (S.quests.m.ok || 0) > 0)) {
      P.plan = null;
      return pathEnsurePlan(scan);
    }
    if (prev.v >= 4) { prev.v = 6; return prev; }
    // One-time repair: earlier versions rebuilt today's plan mid-day.
    // Go back to this morning's reviews and pace.
    const first = morningPlanEvent();
    if (first) { prev.reviews = first.reviews; prev.pace = first.pace; }
    prev.target = prev.goal = planTargetOf(prev);
    prev.v = 6;
    planSyncQuest(prev);
    return prev;
  }
  scan = scan || pathScan(true);
  const pace = pathPace(scan, today);
  const kw = prev && prev.kw ? prev.kw : planRate("w", today), kv = prev && prev.kv ? prev.kv : planRate("v", today);
  let reviews, leave, vx = null, cx = null;
  if (prev) {
    // Finish date changed today: same morning reviews, new pace.
    reviews = prev.reviews; leave = prev.leave; vx = prev.vx || null; cx = prev.cx || null;
  } else {
    // A backlog from missed days is spread out: about a week's worth a
    // day, but never more than +20% on a normal day (after several days
    // away it simply takes up to two weeks to clear).
    const backlog = scan.overdue;
    const take = backlogTake(backlog, scan.due - backlog, pace, kw);
    // Turned on mid-day: reviews already done today still belong to today.
    reviews = scan.due - backlog + take + pathReviewedToday();
    leave = backlog - take;
    // The verb track's day: its due items join the reviews; sheets, new
    // items and coverage drills add their own right answers.
    vx = typeof vxPlanNumbers === "function" ? vxPlanNumbers(scan) : null;
    if (vx) reviews += vx.due;
    // The course's grammar block (course-de.js): its questions add theirs —
    // sized against the reviews and pace this plan holds (cxBudget reads
    // today's plan), as every session of the day will size them; against
    // the bare scan the morning's count and the day's reviews could differ.
    if (typeof cxPlanNumbers === "function") {
      const was = P.plan;
      P.plan = { day: today, reviews, pace };
      try { cx = cxPlanNumbers(scan); } finally { P.plan = was; }
    }
  }
  // at: when this day's plan was made (kept through a finish-date change):
  // the usage log keeps the morning numbers of the plan in force by it.
  const at = prev && prev.at ? prev.at : Date.now();
  const plan = { v: 6, day: today, deadline: P.deadline, at, pace, reviews, leave, kw, kv, ...(vx ? { vx } : {}), ...(cx ? { cx } : {}) };
  plan.target = plan.goal = planTargetOf(plan);
  const target = plan.target;
  P.plan = plan;
  // Made from a copy not known to hold the cloud's progress (sync.js,
  // syncCopyFresh: before the first sync, while one runs, or just back
  // from the background): see pathAfterSync.
  if (typeof syncCopyFresh === "function" ? !syncCopyFresh() : typeof cloudLoadedOnce !== "undefined" && !cloudLoadedOnce) P.plan.pre = 1;
  planSyncQuest(P.plan);
  const pc = pathPaceCheck(today);
  logEvent("plan", { at, ...(prev ? { same: 1 } : {}), ...(P.plan.pre ? { pre: 1 } : {}), pace, reviews, target, leave, kw, kv, due: scan.due, od: scan.overdue, ...(vx ? { vx } : {}), snap: pathSnapshot(scan), pc: pc.level + (pc.why.length ? ":" + pc.why.join("/") : "") });
  return P.plan;
}
// A plan made before this copy was known to hold the cloud's progress
// (opened offline, used while it was still syncing, or drawn the moment
// the app came back from the background on a new day — the commonest:
// a phone left open overnight) only saw this copy's progress: days
// studied on another device looked like a backlog. Once a sync brings
// another device's progress in, it is made again — reviews already done
// today still count (pathReviewedToday). A sync with nothing new leaves
// it as it is. (A plan the merge took from the other device has no mark:
// that one was made there, from that copy.)
function pathAfterSync(merged) {
  const p = S.path && S.path.plan;
  if (!p || !p.pre) return;
  if (merged && p.day === studyToday()) { S.path.plan = null; invalidatePathScan(); pathEnsurePlan(); }
  if (S.path.plan) {
    delete S.path.plan.pre;
    if (typeof usagePlanSynced === "function") usagePlanSynced(S.path.plan);
  }
}
// Reviews already done today: words that were due and got answered and
// rescheduled today (not today's new words, not ones still being fixed).
function pathReviewedToday(before = Infinity) {
  const t0 = studyDayStart(0), today = studyToday();
  let n = 0;
  for (const ws of Object.values(S.words)) {
    if (ws && ws.st && ws.sAt >= t0 && ws.lastAnsweredAt >= t0 && ws.lastAnsweredAt < before && ws.metOn !== today && !ws.lrn && !ws.rp) n++;
  }
  return n;
}
// One-time repair (v6) of a plan made the moment a day rolled over on a
// day that started too early (config.js dayRollForward, dayStartRepair:
// 13 Dec 2026, the plane session). It took the old day's reviews for
// reviews "already done today" and added them to today's: 273 reviews,
// 380 right answers, where 129 and ~225 were due. Its morning event in the
// usage log gives how many it took (reviews = due − leave + done today +
// the verbs' due); counted again from today's real start, only reviews
// answered between that start and the plan's making are today's — none
// when the plan was made as the day began here. Plans made any other way
// (mid-day, on another device, the event gone) are left as they are.
function planFixReviewedToday(plan) {
  try {
    const u = typeof dayUndoRead === "function" ? dayUndoRead() : null;
    if (!u || u.to !== plan.day || typeof plan.at !== "number" || plan.at < u.at || plan.at - u.at > 120000) return 0;
    const e = _usageLog().find(x => x.e === "plan" && x.at === plan.at && !x.same && typeof x.due === "number");
    if (!e) return 0;
    const vxDue = (e.vx && e.vx.due) || 0;
    const took = e.reviews - e.due + (e.leave || 0) - vxDue;
    const real = pathReviewedToday(plan.at);
    if (!(took > real) || e.reviews !== plan.reviews) return 0;
    const was = { reviews: plan.reviews, target: plan.target };
    plan.reviews -= took - real;
    plan.target = plan.goal = planTargetOf(plan);
    planSyncQuest(plan);
    invalidatePathScan();
    logEvent("plan", { at: plan.at, same: 1, pace: plan.pace, reviews: plan.reviews, target: plan.target, leave: plan.leave, kw: plan.kw, kv: plan.kv, ...(plan.vx ? { vx: plan.vx } : {}), fix: { reviews: was.reviews, target: was.target } });
    return took - real;
  } catch (err) { return 0; }
}
// The morning's picture for pathPaceCheck: words met, the verb ledger's
// forms filled (cells) and verb items started.
function pathSnapshot(scan = pathScan()) {
  const out = { m: scan.met - (scan.retMet || 0) };
  if (typeof vxOn === "function" && vxOn()) {
    const left = vxLeft();
    out.v = vxVerbs().filter(vxVerbReady).length; // verbs met (past day 0): the verb lean's effect
    out.c = vxRequiredCells().length - left.cells;
    out.i = vxCatalog().length - left.items;
  }
  return out;
}
// ── KEEPING PACE (finish date) ────────────────
// pathDeadlineStatus says whether the date can still be made at the
// fastest pace. This says whether the plans are being kept: of the last
// PACE_CHECK.DAYS days, how many didn't finish what they owed (usage
// owed0 — a day without studying didn't either). Each morning the pace is
// worked out again from what's left, so unfinished days make the coming
// ones heavier: amber says so while there's room to catch up — also when
// what the date needs comes close to the most a day may ask — red when
// the date is out of reach even at the fastest pace. (Counted from the
// first day this check could see: a plan that knows its word rate, kw.
// Asked vs delivered would be no measure: the verb track often has
// nothing new to give until more verbs are met.)
// → { level: "ok" | "amber" | "red", missed, days, eta, why: [] }
const PACE_CHECK = { DAYS: 7, MIN_DAYS: 4, MISSED: 2, NEAR_CAP: 0.85 };
function pathPaceCheck(today = studyToday()) {
  const out = { level: "ok", missed: 0, days: 0, why: [] };
  if (!pathDeadlineOn()) return out;
  const st = pathDeadlineStatus(undefined, today);
  if (!st.ok) { out.level = "red"; out.eta = st.eta; out.why.push("date"); return out; }
  const days = (S.usage && S.usage.days) || {};
  let seen = false;
  for (let i = PACE_CHECK.DAYS; i >= 1; i--) {
    const v = days[addDays(today, -i)];
    if (!seen && !(v && v.plan && v.plan.kw)) continue;
    seen = true; out.days++;
    if (!(v && v.owed0)) out.missed++;
  }
  if (out.days >= PACE_CHECK.MIN_DAYS && out.missed >= PACE_CHECK.MISSED) out.why.push("days");
  const scan = pathScan();
  if (pathPaceNeeded(scan, today) >= PLAN.MAX_PACE * PACE_CHECK.NEAR_CAP) out.why.push("words pace");
  if (typeof vxOn === "function" && vxOn()) {
    const n = vxPaceNeeded(scan);
    if (n.items >= VX_ITEM_PACE[1] * PACE_CHECK.NEAR_CAP || n.cells >= VX_CELL_PACE[1] * PACE_CHECK.NEAR_CAP) out.why.push("verbs pace");
  }
  if (out.why.length) out.level = "amber";
  return out;
}
function setPathDeadline(iso) {
  const P = S.path;
  if (iso && !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;
  if (iso && daysBetween(studyToday(), iso) < 30) iso = addDays(studyToday(), 30);
  P.deadline = iso || "";
  // Keep today's plan: pathEnsurePlan sees the new date and redoes only
  // the pace, keeping this morning's reviews.
  invalidatePathScan();
  saveState();
  logEvent("setting", { k: "deadline", v: P.deadline });
}
function pathResume() { S.path.autoPaused = false; S.path.autoPausedOn = ""; if (!S.path.newPerDay) S.path.newPerDay = PATH.NEW_PER_DAY_DEFAULT; saveState(); }

// ── NEW WORDS LEFT HALF-WAY ───────────────────
// The typed checks a word met today still has to come (srs.js ws.nw) on top
// of the one it is due for: a word not typed right yet is due already
// (relearning) and counts once with the reviews; one typed right once is
// set for tomorrow, and would not come back today.
function pathChecksOnTop(ws, today = studyToday(), now = Date.now()) {
  if (!ws || !ws.nw || ws.metOn !== today || slipWaits(ws, today)) return 0;
  return Math.max(0, newChecksLeft(ws) - (isDue(ws, now) ? 1 : 0));
}
// The questions a word due or left half-way still brings today (one, for
// any but a new word with both its typed checks to come).
function pathAsksToday(ws, now = Date.now()) { return pathChecksOnTop(ws, studyToday(), now) + (isDue(ws, now) ? 1 : 0); }
// Today's new words typed once already, a check still to come: [{ d, i, ws }].
function pathUnfinishedNew(now = Date.now()) {
  const out = [], today = studyToday(), vx = typeof vxOn === "function" && vxOn();
  vocabGroups().forEach(g => g.decks.forEach(d => {
    for (let i = 0; i < d.words.length; i++) {
      const ws = S.words[d.id + "_" + i];
      if (ws && ws.nw && !isDue(ws, now) && pathChecksOnTop(ws, today, now) > 0 && !(vx && vxRetired(d.id, i))) out.push({ d, i, ws });
    }
  }));
  return out.sort((a, b) => (a.ws.lastAnsweredAt || 0) - (b.ws.lastAnsweredAt || 0));
}
// A session's word reviews, `n` questions at most: the words to fix, today's
// unfinished new words, the due ones. A new word's further checks follow
// CHECK_GAP cards after the one before (or as far as the list goes), as in
// the session that taught it; one that doesn't fit stays owed today.
const CHECK_GAP = 6;
function pathReviewItems({ fix, half, due }, n, rng = Math.random) {
  const now = Date.now(), today = studyToday(), out = [], more = [];
  let left = n;
  for (const x of [...fix, ...half, ...due]) {
    if (left <= 0) break;
    const w = pathWord(x.d.id, x.i), top = pathChecksOnTop(x.ws, today, now), isHalf = half.includes(x);
    const it = pathItemFor(w, x.ws, rng);
    out.push(isHalf ? { ...it, fresh: true, second: true } : x.ws.metOn === today && newChecksLeft(x.ws) ? { ...it, fresh: true } : it);
    left--;
    const k = Math.min(left, isHalf ? top - 1 : top);
    if (k > 0) { more.push({ w, k }); left -= k; }
  }
  more.forEach(({ w, k }) => {
    let at = out.findIndex(x => sameWord(x.w, w));
    for (let j = 0; j < k; j++) { at = Math.min(out.length, at + CHECK_GAP + 1); out.splice(at, 0, { t: "typed", w, fresh: true, second: true }); }
  });
  return out;
}

// ── REVIEW CANDIDATES ─────────────────────────
// Words that need attention now, most urgent first:
//   fix (🩹 repair, ⚠️ flag, relearn from an earlier day) → due reviews
//   (lowest stage first, then most overdue).
function pathReviewCandidates(now = Date.now()) {
  const fix = [], due = [];
  vocabGroups().forEach(g => g.decks.forEach(d => {
    for (let i = 0; i < d.words.length; i++) {
      const ws = S.words[d.id + "_" + i];
      if (!ws || !ws.st || ws.rt || slipWaits(ws)) continue;
      // A watched plural comes back the next day, due or not (its check).
      const watch = ws.plw > 0 && ws.plDay !== studyToday() && pathHasPlural(pathWord(d.id, i));
      if (ws.st >= STAGE_LOCKED && !ws.rp && !ws.fl && !(ws.dueAt && ws.dueAt <= now) && !watch) continue;
      if (ws.rp || ws.fl || ws.lrn) fix.push({ d, i, ws });
      else if ((ws.dueAt && ws.dueAt <= now) || watch) due.push({ d, i, ws });
    }
  }));
  // (a slip that waited for today — missed again in yesterday's repair round — comes right after the repairs)
  const today = studyToday(), waited = ws => ws.tmw && ws.tmw < today ? 1 : 0;
  fix.sort((a, b) => (b.ws.rp || 0) - (a.ws.rp || 0) || waited(b.ws) - waited(a.ws) || (a.ws.dueAt || 0) - (b.ws.dueAt || 0));
  due.sort((a, b) => a.ws.st - b.ws.st || a.ws.dueAt - b.ws.dueAt);
  return { fix, due };
}
// What's due today and nothing else — words, verb items, the course's
// grammar rules, each { fix, due }: for ✅ Due today (Course › Practise).
// With a finish date, the backlog your plan spreads over the next days
// (plan.leave) isn't today's: the words are cut to today's share, the
// most urgent first (Today's own order), so it reaches 0 when today's
// reviews are done.
// (words.half: today's new words typed once, their second typed check still
// to come; words.n: the questions they all bring — one not typed yet brings
// two — Today's own count, pathOwed().words)
function pathDues(now = Date.now()) {
  const words = pathReviewCandidates(now);
  const plan = typeof pathEnsurePlan === "function" ? pathEnsurePlan() : null;
  const leave = plan && plan.leave ? plan.leave : 0;
  // (the backlog is cut from the plain reviews: a fix is always today's)
  if (leave) words.due = words.due.slice(0, Math.max(0, words.due.length - leave));
  const verbs = typeof vxOn === "function" && vxOn() ? vxDueItems(now) : { fix: [], due: [] };
  const rules = typeof cxOn === "function" && cxOn() ? cxDueRules(now) : { fix: [], due: [] };
  words.half = pathUnfinishedNew(now);
  const n = o => o.fix.length + o.due.length;
  words.n = [...words.fix, ...words.half].reduce((t, x) => t + pathAsksToday(x.ws, now), words.due.length);
  return { words, verbs, rules, n: words.n + n(verbs) + n(rules) };
}
// ── 💎 SPOT CHECKS: WHICH WORD ────────────────
// Not a plain lottery: the words most likely to have slipped come up
// more often. A word's weight is the chance it has faded since you last
// got it right — 1 − e^(−t / span):
//   t     days since you last answered it right — anywhere, a game too
//         (srs.js: a right answer of a 💎 word sets spotAt; its lock-in,
//         check-ins and repair set sAt). Not lastAnsweredAt: an "≈ Almost"
//         sets that too, and a near miss must not make a word less likely.
//   span  how long it holds: SPOT_SPAN days (a ⭐ word at normal ease
//         holds at ~90 % after 30 days — your measured accuracy there),
//         × its ease (a word you found hard holds less), ÷ its misses on
//         the way up: ×1 never missed, ×1.5 once, ×2 twice … ×4 from six
// So a word missed four times weighs about three times one never missed,
// a word not seen for months more than one seen last week — and a
// never-missed word keeps a fair chance: still a sample of all of them.
const SPOT_SPAN = 270;           // days (−30 / ln 0.895)
const SPOT_MISS = 0.5, SPOT_MISS_CAP = 6;
function pathSpotWeight(ws, now = Date.now()) {
  const last = Math.max(ws.spotAt || 0, ws.sAt || 0);
  const t = Math.max(0, (now - last) / 864e5);
  const span = SPOT_SPAN * Math.max(EASE.MIN, ws.k || 1) / (1 + SPOT_MISS * Math.min(SPOT_MISS_CAP, ws.wrong || 0));
  return 1 - Math.exp(-t / span);
}
// A weighted shuffle (each item drawn in turn with odds ∝ its weight —
// Efraimidis–Spirakis keys): [{ …, wt }] → the same items, reordered.
function pathWeightedOrder(list, rng = Math.random) {
  return list.map(x => ({ x, key: Math.pow(rng() || 1e-12, 1 / Math.max(1e-9, x.wt)) }))
    .sort((a, b) => b.key - a.key).map(o => o.x);
}
// Who can come at all (a hard block, whatever the weight):
//   • not within SPOT_BLOCK days of its lock-in — nor of a 💎 check-in or
//     a 💎 repair (each sets sAt): it has just proved itself after a
//     30-day gap; asking again sooner tells little (modelled: a longer
//     block finds more slipped words per check, the same on the finish date)
//   • not within SPOT_AGAIN days of its last spot check — or of any
//     right answer of it elsewhere (a game…: srs.js sets spotAt then too)
//   • not due (its check-in asks it), not in repair, not flagged or
//     relearning (a miss: it is already owed a typed check as a fix), not
//     a verb the verb track has taken over
const SPOT_BLOCK = 30, SPOT_AGAIN = 14; // days
function pathSpotOk(ws, now = Date.now()) {
  return !!ws && ws.st >= STAGE_LOCKED && !ws.rp && !ws.fl && !ws.lrn && !ws.rt && !(ws.dueAt && ws.dueAt <= now)
    && now - (ws.sAt || 0) >= SPOT_BLOCK * 864e5 && now - (ws.spotAt || 0) >= SPOT_AGAIN * 864e5;
}
function pathSpotCandidates(n = 1, rng = Math.random) {
  const out = [];
  const now = Date.now();
  vocabGroups().forEach(g => g.decks.forEach(d => {
    for (let i = 0; i < d.words.length; i++) {
      const ws = S.words[d.id + "_" + i];
      if (pathSpotOk(ws, now)) out.push({ w: pathWord(d.id, i), wt: pathSpotWeight(ws, now) });
    }
  }));
  return pathWeightedOrder(out, rng).slice(0, n).map(o => o.w);
}

// ── ITEM FORMAT ───────────────────────────────
// What kind of exercise a review becomes, by stage (drill-first):
//   st ≤ 1  choice (either direction) or listen-pick
//   st 2    typed
//   st 3–6  typed, or reversed (the word → type its meaning): about half
//           each, never the same way three times (pathReverseChance)
//   st ≥ 5  every second typed one goes into its example sentence
//
// ── 🔁 BOTH DIRECTIONS ───
// Can this card be asked reversed? Not a verb form ("sein — ich ___"), not
// a gap or an ending ("-ung"), not a card whose English explains a rule
// instead of naming a meaning (nothing in it short enough to type).
const REVERSE_MAX_WORDS = 4;
function pathCanReverse(w) {
  if (!w || w.vx || w.anki || (typeof VX_LEGACY_DECKS !== "undefined" && VX_LEGACY_DECKS.has(w.deckId))) return false;
  const form = String(w[WORD_KEY] || "").trim(), en = String(w.en || "").replace(/\(.*?\)/g, " ");
  if (!form || /^-|-$/.test(form) || /_{2,}|→| — /.test(en)) return false;
  return reverseAlternatives(w).some(a => a.split(" ").length <= REVERSE_MAX_WORDS);
}
// The chance that this review is reversed: even at first, then leaning to
// the way not asked last (REVERSE in config.js). A ⭐ word never asked
// reversed gets it now — its last review before 💎.
function pathReverseChance(ws) {
  const st = stageOf(ws), run = (ws && ws.dr) || 0;
  if (st < REVERSE.FROM || st >= STAGE_LOCKED) return 0;
  if (Math.abs(run) >= REVERSE.RUN) return run < 0 ? 1 : 0;
  if (st >= STAGE_STRONG && !ws.rv) return 1;
  return Math.max(0, Math.min(1, REVERSE.SHARE - REVERSE.STEP * run));
}
// An answer given (never at queue time: a session left early asked nothing).
// The run counts from 🌿 on (`from`: the stage it was asked at), and not a
// repair: that one asks again the way that was missed.
function pathNoteDirection(ws, it, ok, from) {
  const rev = it.t === "reverse";
  if (!rev && (it.plural || it.agree || !["typed", "spot", "cloze"].includes(it.t))) return;
  if (rev) {
    const rv = ws.rv || (ws.rv = [0, 0]);
    if (ok === true) rv[0]++; else if (ok !== "near") rv[1]++;
  }
  if (from < REVERSE.FROM || it.fix) return;
  const run = ws.dr || 0;
  ws.dr = rev ? Math.min(REVERSE.RUN, run > 0 ? run + 1 : 1) : Math.max(-REVERSE.RUN, run < 0 ? run - 1 : -1);
}
// A repair: asked the way it was missed — the word, its meaning (fx "rv"),
// its plural or its agreement (pathFixAsk).
function pathFixItem(w, ws, extra = {}, rev = !!ws && ws.fx === "rv") {
  if (rev && pathCanReverse(w)) return { t: "reverse", w, fix: true, ...extra };
  return { t: "typed", w, fix: true, ...extra, ask: pathFixAsk(w, ws) };
}
// A word flagged for its plural alone (Plural Hunt): its fix asks the plural.
function pathFixAsk(w, ws) {
  if (ws && ws.fx === "ag" && typeof frAgreeItem === "function" && frAgreeItem(w)) return "ag"; // (French: an adjective's agreement)
  return ws && ws.fx === "pl" && pathHasPlural(w) ? "pl" : "";
}
function pathHasPlural(w) { return typeof pluralItem === "function" && !!pluralItem(w); }
// Plurals you keep missing (ws.plm: misses, in a game or typed): from
// the second one the plural is watched (ws.plw) — once repaired, the
// word's next reviews ask its plural instead of its meaning until it is
// right on PLURAL_WATCH separate days; a miss starts the watch again.
const PLURAL_WATCH = 2;
function pluralMissed(ws) {
  ws.plm = (ws.plm || 0) + 1;
  if (ws.plm >= 2) ws.plw = PLURAL_WATCH;
}
function pluralRight(ws) {
  if (!ws.plw || ws.plDay === studyToday()) return; // one day counts once
  ws.plDay = studyToday();
  if (--ws.plw <= 0) { delete ws.plw; delete ws.plDay; ws.plm = 0; }
}
function pathItemFor(w, ws, rng = Math.random) {
  const st = ws ? ws.st || 0 : 0;
  if (ws && ws.pc) return { t: "typed", w, check: true }; // taken as known by the placement test: typed, once
  if (ws && (ws.rp || ws.lrn || ws.fl)) return pathFixItem(w, ws);
  // A watched plural: this review asks it (not twice the same day).
  if (ws && ws.plw > 0 && ws.plDay !== studyToday() && pathHasPlural(w)) return { t: "typed", w, ask: "pl", watch: true };
  if (newChecksLeft(ws)) return { t: "typed", w }; // a new word left before its typed checks: typed, not picked
  if (st >= STAGE_LOCKED) return { t: "spot", w, maint: true };
  if (st <= 1) {
    if (audioOk() && rng() < 0.25) return { t: "listen", w };
    return { t: "choice", w, rev: rng() < 0.5 };
  }
  const rev = pathReverseChance(ws);
  if (rev > 0 && pathCanReverse(w) && rng() < rev) return { t: "reverse", w };
  if (st >= STAGE_KNOWN) {
    const canCloze = !!clozeTarget(w);
    ws.czAlt = !ws.czAlt; // alternate between plain and sentence recall
    if (canCloze && ws.czAlt) return { t: "cloze", w };
  }
  return { t: "typed", w };
}
// The sentence gap for a word, with the exact hidden text to type.
const _clozeTargetCache = new Map();
function clozeTarget(w) {
  const k = w.deckId + "_" + w.idx + "|" + w[WORD_KEY];
  if (_clozeTargetCache.has(k)) return _clozeTargetCache.get(k);
  const info = buildHintInfo(w, true);
  const res = info && info.answer && info.answer.length <= 40 ? info : null;
  _clozeTargetCache.set(k, res);
  return res;
}

// ── FOCUS SESSIONS ────────────────────────────
// Quests can open a session on a slice of your words: one deck, one
// level, a part of speech, the hard ones, the dusty ones… Due words of
// the slice come first; the rest is practice (stats and quests count,
// stages only move for due words, or ones near enough to their review —
// same rules as everywhere).
function focusWords(focus, param) {
  const now = Date.now();
  const out = [];
  const miss = new Set((S.quests && S.quests.missedYesterday) || []);
  vocabGroups().forEach(g => g.decks.forEach(d => {
    if (focus === "deck" && d.id !== param) return;
    if (focus === "level" && g.id !== param) return;
    for (let i = 0; i < d.words.length; i++) {
      const ws = S.words[d.id + "_" + i];
      // (a slip missed again in its repair round waits for tomorrow — srs.js slipWaits)
      if (!ws || !ws.st || ws.sk || ws.rt || slipWaits(ws)) continue;
      let keep = true;
      if (focus === "pos") keep = posOf({ ...d.words[i], deckId: d.id, idx: i }) === param;
      else if (focus === "hard") keep = isStruggling(ws) || !!ws.rp || !!ws.fl;
      else if (focus === "stale30") keep = !!ws.lastAnsweredAt && now - ws.lastAnsweredAt > 30 * 864e5;
      else if (focus === "oldest") keep = ws.st >= STAGE_KNOWN && ws.st < STAGE_LOCKED;
      else if (focus === "comeback") keep = miss.has(d.id + "_" + i);
      else if (focus === "reverse") keep = ws.st >= 4 && pathCanReverse(pathWord(d.id, i));
      else if (focus === "cloze") keep = ws.st >= 3 && !!clozeTarget(pathWord(d.id, i));
      else if (focus === "spot") keep = ws.st >= STAGE_LOCKED;
      else if (focus === "rescue") keep = ws.st < (ws.pk || 0);
      if (keep) out.push({ d, i, ws, due: isDue(ws, now), up: canStepUp(ws, now) });
    }
  }));
  // (after the due ones: the words an answer can move up, then those not
  // answered yet today, the lowest stage first, the longest unseen before the
  // rest. The last two make the words take turns: by stage alone, a deck with
  // nothing due brought the same word every session, 28 Dec 2026)
  const day0 = studyDayStart(0, now), seen = x => (x.ws.lastAnsweredAt || 0) >= day0;
  const byDue = (a, b) => (b.due - a.due) || (b.up - a.up) || (seen(a) - seen(b)) || (a.ws.st - b.ws.st) || (a.ws.lastAnsweredAt || 0) - (b.ws.lastAnsweredAt || 0);
  // (refresh: the words due first — the backlog the plan spreads over the
  // coming days: real reviews — then the least recently seen)
  if (focus === "stale") out.sort((a, b) => (b.due - a.due) || (a.ws.lastAnsweredAt || 0) - (b.ws.lastAnsweredAt || 0));
  else if (focus === "oldest") out.sort((a, b) => (a.ws.sAt || 0) - (b.ws.sAt || 0));
  else if (focus === "spot") { const now2 = Date.now(); out.splice(0, out.length, ...pathWeightedOrder(out.map(x => ({ ...x, wt: pathSpotWeight(x.ws, now2) })))); }
  else out.sort(byDue);
  return out;
}
// (extra: a word that isn't due — asked on top of the day's work)
function focusItem(x, focus) {
  const w = pathWord(x.d.id, x.i), extra = !x.due;
  if (focus === "reverse") return { t: "reverse", w, extra };
  if (focus === "cloze") return { t: "cloze", w, extra };
  if (focus === "spot") return { t: "spot", w, extra };
  if (x.due) return pathItemFor(w, x.ws);
  return { t: "typed", w, extra };
}
const FOCUS_LABELS = { dues: "Due today", deck: "Deck focus", level: "Level focus", pos: "Word-type focus", hard: "The hard ones", stale: "Refresh",
  stale30: "Dust-off", oldest: "Oldest first", comeback: "Comeback", reverse: "Mirror", cloze: "Sentences", spot: "Spot checks",
  rescue: "Rescue", new: "Explorer" };

// ── QUESTS THE SESSION CAN MOVE ───────────────
// Start is the one button: besides today's due and new words it leans
// towards your open quests — words for focus quests (the hard ones, a
// deck, verbs…) and, as the bonus round, the game a quest asks for.
// ── MIX-UPS ───────────────────────────────────
// Two words I keep taking for each other (28 Nov 2026, my wish): typing
// one when the other is asked (mieten for vermieten — the learning log's
// "confused") makes them a pair, kept on both words (ws.mix = { other:
// { s: since, d: [days answered right since] } }). While a pair is open,
// the other word follows in the same session's repair round, and in later
// sessions a word of the pair brings its partner a few cards later; the
// feedback shows both side by side. A pair is sorted once both were
// answered right on MIX_WATCH separate days — the plural watch's rule.
const MIX_WATCH = 2;
const MIX_PER_SESSION = 4; // partners a session brings in at most
const MIX_PARTNERS = 3;    // open pairs a word keeps (the newest)
function mixKeyWord(k) {
  const i = String(k).lastIndexOf("_"), d = getDeck(String(k).slice(0, i));
  return d && d.words[+String(k).slice(i + 1)] ? pathWord(d.id, +String(k).slice(i + 1)) : null;
}
// A pair let go on both words (a word's 4th pair takes its oldest's place;
// a partner no longer asked — taken over by the verb track, reset, gone).
function mixDrop(k, o) {
  const a = S.words[k], b = S.words[o];
  if (a && a.mix) { delete a.mix[o]; if (!Object.keys(a.mix).length) delete a.mix; }
  if (b && b.mix) { delete b.mix[k]; if (!Object.keys(b.mix).length) delete b.mix; }
}
// The open partners of a word: [{ key, w }] — words still met and asked;
// a pair whose other word isn't (any more) is let go.
function mixPartners(w) {
  const k = w && wordKey(w), ws = k && S.words[k];
  if (!ws || !ws.mix) return [];
  const out = [];
  Object.keys(ws.mix).forEach(o => {
    const x = { key: o, w: mixKeyWord(o), ws: S.words[o] };
    if (x.w && x.ws && x.ws.st && !x.ws.rt && !(typeof isAnkiDeck === "function" && isAnkiDeck(x.w.deckId))) out.push(x);
    else mixDrop(k, o);
  });
  return out;
}
// A typed answer that was another word I know (learning-log.js "confused"):
// the two become a pair (again: its watch starts over). → the other word, or null.
// opts.since: the day of the miss (the backfill); opts.quiet: no event of its own.
function mixNote(w, otherKey, opts = {}) {
  if (!w || !otherKey || w.vx || otherKey === wordKey(w)) return null;
  const ow = mixKeyWord(otherKey), ows = S.words[otherKey], ws = S.words[wordKey(w)];
  if (!ow || !ws || !ws.st || !ows || !ows.st || ows.rt || (typeof isAnkiDeck === "function" && (isAnkiDeck(ow.deckId) || isAnkiDeck(w.deckId)))) return null;
  const today = opts.since || studyToday(), k = wordKey(w), isNew = !(ws.mix && ws.mix[otherKey]);
  if (opts.since && !isNew) return null; // (the backfill never resets a pair's watch)
  const set = (me, rec, other) => {
    rec.mix = rec.mix || {};
    delete rec.mix[other];
    rec.mix[other] = { s: today, d: [] };
    const ks = Object.keys(rec.mix);
    // (the oldest let go — on both words)
    if (ks.length > MIX_PARTNERS) ks.slice(0, ks.length - MIX_PARTNERS).forEach(x => mixDrop(me, x));
  };
  set(k, ws, otherKey); set(otherKey, ows, k);
  if (typeof recordConfusion === "function") recordConfusion(w, ow); // (the games' traps too)
  if (typeof logEvent === "function" && !opts.quiet) logEvent("mix", { ev: isNew ? "new" : "again", a: k, b: otherKey });
  return ow;
}
// Every pair: let go where either word isn't asked any more, or only one
// word still has it (a sync can keep one side: word records merge whole).
// At start-up. → pairs let go.
function mixSweep() {
  let n = 0;
  Object.entries(S.words).forEach(([k, ws]) => {
    if (!ws || !ws.mix) return;
    const w = mixKeyWord(k);
    if (!w || !ws.st || ws.rt) { Object.keys(ws.mix).forEach(o => { mixDrop(k, o); n++; }); return; }
    const before = Object.keys(ws.mix).length;
    mixPartners(w).forEach(p => { if (!(p.ws.mix && p.ws.mix[k])) { mixDrop(k, p.key); } });
    n += before - Object.keys(ws.mix || {}).length;
  });
  return n;
}
// Mix-ups from before pairs existed (28 Nov 2026): each word's mistake
// history (learning-log.js ws.mh, its last 6 misses — what I typed kept)
// holds the "confused" ones; those of the last MIX_BACKFILL_DAYS become
// pairs, oldest first (a word keeps its newest), since the day of the miss.
// Once (S.path.mixFill), at start-up — and only misses from before the day
// pairs started being made as they happen (S.path.mixFrom): a run again
// (a flag lost in a sync) can't bring back a pair sorted since. → pairs made.
const MIX_BACKFILL_DAYS = 45;
function mixBackfill() {
  const P = S.path;
  if (!P || P.mixFill || typeof _learnFind !== "function") return 0;
  P.mixFill = 1;
  if (!P.mixFrom) P.mixFrom = studyToday();
  const from = addDays(P.mixFrom, -MIX_BACKFILL_DAYS), until = P.mixFrom, rows = [];
  Object.entries(S.words).forEach(([k, ws]) => {
    if (!ws || !ws.st || ws.rt || !Array.isArray(ws.mh)) return;
    ws.mh.forEach(r => { if (Array.isArray(r) && r[2] === "confused" && r[3] && String(r[0]) >= from && String(r[0]) < until) rows.push([String(r[0]), k, r[3]]); });
  });
  rows.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
  let n = 0;
  rows.forEach(([day, k, given]) => {
    const w = mixKeyWord(k), o = w && _learnFind(given, w);
    if (o && mixNote(w, o, { since: day, quiet: true })) n++;
  });
  if (n && typeof logEvent === "function") logEvent("mix", { ev: "backfill", n });
  return n;
}
// A word answered right: a day for each of its open pairs; a pair right on
// MIX_WATCH days on both sides is sorted. → the partners sorted now ([w]).
function mixRight(w) {
  const k = w && wordKey(w), ws = k && S.words[k];
  if (!ws || !ws.mix) return [];
  const today = studyToday(), sorted = [];
  Object.keys(ws.mix).forEach(o => {
    const me = ws.mix[o];
    if (!me.d.includes(today)) { me.d.push(today); if (me.d.length > 6) me.d.splice(0, me.d.length - 6); }
    const ows = S.words[o], them = ows && ows.mix && ows.mix[k];
    if (!them) { delete ws.mix[o]; return; } // (the other side gone: nothing to watch)
    const both = me.d.filter(d => them.d.includes(d));
    if (both.length >= MIX_WATCH) {
      delete ws.mix[o]; delete ows.mix[k];
      if (!Object.keys(ows.mix).length) delete ows.mix;
      const ow = mixKeyWord(o); if (ow) sorted.push(ow);
      if (typeof logEvent === "function") logEvent("mix", { ev: "sorted", a: k, b: o });
    }
  });
  if (ws.mix && !Object.keys(ws.mix).length) delete ws.mix;
  return sorted;
}
// A session's partners: after each word of an open pair, its partner a few
// cards later — once a session, never one already in it, MIX_PER_SESSION
// at most.
function mixInsertPartners(out) {
  const have = new Set(out.filter(x => x.w && !x.w.vx).map(x => wordKey(x.w)));
  let n = 0;
  for (let i = 0; i < out.length && n < MIX_PER_SESSION; i++) {
    const it = out[i];
    if (!it.w || it.w.vx || it.t === "learn" || it.t === "bonus" || it.mix) continue;
    for (const p of mixPartners(it.w)) {
      if (n >= MIX_PER_SESSION || have.has(p.key) || slipWaits(p.ws)) continue;
      have.add(p.key); n++;
      out.splice(Math.min(out.length, i + 4), 0, { t: "typed", w: p.w, extra: true, mix: wordKey(it.w) });
    }
  }
  return n;
}
// A session holds at most its length's questions (a course card counts
// its own): over it, cards come off from the end — the padding first, then
// quest words and verb-quest forms, then plain reviews (they stay due for
// the next session), then mix-up partners; never a fix, a new word, the
// grammar, a verb item of the day, the word of the day or a spot check.
// A warm-up choice goes with its word. → how many came off.
const PATH_NUDGE_MAX = 10; // quest words a session brings at most (with a finish date)
function pathCapToBudget(out, budget) {
  // (a verb sheet's own questions too, with the course on: pathGrammarFit)
  const course = typeof cxOn === "function" && cxOn();
  const qOf = x => x.t === "cx" ? x.qn || 1 : x.t === "sheet" && course ? pathSheetQ(x.sheet) : x.t !== "learn" && x.t !== "bonus" && x.t !== "sheet" && !x.warm ? 1 : 0;
  let over = out.reduce((n, x) => n + qOf(x), 0) - budget, cut = 0;
  const plain = x => x.w && !x.w.vx && !x.fresh && !x.fix && !x.wotd && !x.mix && !x.nudge && !x.practice && !x.repair && !x.drillCheck && !["learn", "spot", "cx", "sheet", "bonus"].includes(x.t) && !x.warm
    && !(S.words[wordKey(x.w)] && (S.words[wordKey(x.w)].rp || S.words[wordKey(x.w)].fl || S.words[wordKey(x.w)].lrn));
  const tiers = [x => x.practice && !x.w.vx, x => x.nudge || x.questFill, plain, x => !!x.mix];
  for (const tier of tiers) {
    for (let i = out.length - 1; i >= 0 && over > 0; i--) {
      const x = out[i];
      if (!x.w || !qOf(x) || !tier(x)) continue;
      out.splice(i, 1); over--; cut++;
      // (its warm-up choice, a few cards before, goes too)
      for (let j = i - 1; j >= Math.max(0, i - 4); j--) if (out[j].warm && out[j].w && sameWord(out[j].w, x.w)) { out.splice(j, 1); i--; break; }
    }
    if (over <= 0) break;
  }
  return cut;
}
// The two side by side: "mieten = to rent · vermieten = to let".
function mixPairHtml(a, b) {
  const one = w => `<b>${colorArticleHtml(gameForm(w))}</b> = ${escapeHtml(gamePrompt(w))}`;
  return `<div class="p-mix"><span class="p-mix-ico">🔀</span><span>${one(a)}</span><span class="p-mix-sep">·</span><span>${one(b)}</span></div>`;
}
// Bonus rounds in a session, by its questions (2026-11-28, my wish: they
// were fun at first, three a Long session was too many — and a Long
// session picked for the last 10 cards of the day still brought three):
// 40 or more → 2 (the middle, near the end) · 12–39 → 1 (near the end) ·
// fewer → none. → where they go, as shares of the questions.
const PATH_BONUS = { two: 40, one: 12 };
function pathBonusSlots(questions) {
  return questions >= PATH_BONUS.two ? [0.5, 0.9] : questions >= PATH_BONUS.one ? [0.85] : [];
}
const PATH_BONUS_IDS = ["gender", "match", "blitz", "rain", "truefalse", "typerush",
  "plural", "scramble", "cloze", "builder", "listen", "conj", "cases", "thread", "timeline", "timer"];
// Bonus games open up as your vocabulary grows (words met): recognition
// games from day one, sentence and grammar games once there's enough to
// work with.
const PATH_BONUS_UNLOCK = { cloze: 40, builder: 40, cases: 80, conj: 80, thread: 60, timeline: 60 };
// Speed games vs thinking games: bonus rounds alternate between them.
const PATH_BONUS_SPEED = new Set(["gender", "match", "blitz", "rain", "truefalse", "typerush", "timer"]);
function questNudges() {
  const out = { focus: [], games: [], quests: [] };
  if (!S.quests || !S.quests.list || typeof byId !== "function") return out;
  const list = S.quests.list.concat(S.quests.weekend ? [S.quests.weekend] : []);
  list.forEach(q => {
    if (!q || q.done || q.tpl === "d_mystery") return;
    const t = byId(q.tpl); if (!t || !t.go) return;
    let go = ""; try { go = typeof t.go === "function" ? t.go(q) : t.go; } catch (e) { return; }
    const [k, a, b] = String(go).split(":");
    // (need: what the quest still asks — the most quest words a session brings for it)
    // (up: it asks for words up a stage — only words that can move today help it)
    if (k === "focus" && a !== "new") { out.focus.push({ focus: a, param: b, need: q.target > 0 ? Math.max(0, q.target - (q.prog || 0)) : 0, ...(t.up ? { up: ws => t.up(ws, q) } : {}) }); out.quests.push(q); }
    else if (k === "game" && PATH_BONUS_IDS.includes(a)) { out.games.push(a); out.quests.push(q); }
    else if (k === "path") out.quests.push(q);
  });
  return out;
}

// ── QUICK IS QUICK ────────────────────────────
// The day's text (to write, to read or to listen to) comes last (30 Dec 2026, my wish: a quick one to
// begin the day, without knowing the text is in it). A Quick session leaves
// it out while the day has more left than this session holds; once the rest
// of the day and the text fit in it together (13 words and the text), it
// brings both. Regular and Long bring it as always, and the day still asks it.
// → is the text kept out of this length?
function pathTextWaits(lenKey, force = false) { return lenKey === "quick" && pathOwedQ(force) > PATH.SESSION_LENGTHS.quick; }
// What today still owes (pathOwed), in questions: a new word asks 3, a verb
// sheet and a course part as many as they hold.
function pathOwedQ(force = false) {
  const o = pathOwed(force);
  const sheets = o.sheets ? vxSheetsToday().reduce((n, id) => n + pathSheetQ(id), 0) : 0;
  const course = o.cx ? cxTodayParts().reduce((n, p) => n + cxPartSize(p), 0) : 0;
  return o.words + o.fresh * 3 + o.vxDue + o.vxNew + o.cells + sheets + course;
}
function pathSheetQ(id) { return typeof gqSheetSize === "function" && typeof vxSheet === "function" && vxSheet(id) ? gqSheetSize(vxSheet(id)) : 4; }
// ── THE GRAMMAR IN A SESSION ──────────────────
// What of the day's grammar fits a session's room (its length less its
// new words): the course's cards (cxTodayParts) and the verb track's
// sheets, each counted by the questions it asks. In order — yesterday's
// slips, the lesson (its test-out, sheet and drill · a checkpoint · a
// verb sheet), then the rule reviews and the writing prompt. A lesson that
// doesn't fit whole waits for the next session (the length stays the
// length); the warm-up and the reviews take what room there is (the rest
// come next session). A lesson bigger than the whole length (a sheet and its
// 14-question drill, in a Quick session of 15) could wait for ever: its parts
// come in order, as many as fit — the sheet now, its drill next session — and
// a single part bigger than the length has a session to itself.
// noText: the text to write, to read or to listen to stays out (a Quick session: pathTextWaits).
// → { cards, sheets: [verb sheet ids], q,
//   wait: a part of such a lesson still waits }
function pathGrammarFit(room, scan, len = PATH.SESSION_LENGTHS.long, noText = false) {
  const cards = [], sheets = [];
  let q = 0, wait = false;
  const course = typeof cxOn === "function" && cxOn();
  const cxp = course ? cxTodayParts(scan).map(p => ({ t: "cx", ...p, qn: cxPartSize(p) })).filter(c => c.qn > 0) : [];
  const vxs = typeof vxOn === "function" && vxOn() ? vxSheetsToday() : [];
  const fits = n => q + n <= room;
  // A list of rules (warm-up, reviews): as many as fit, at least one card's worth.
  const slice = c => {
    const n = Math.min(c.qn, room - q);
    if (n <= 0) return;
    if (n < c.qn) { const extra = c.contrast ? Math.min(CX_CONTRAST_MIX, n) : 0; c.rules = c.rules.slice(0, n - extra); c.qn = c.rules.length + extra; c.cut = 1; }
    if (c.qn > 0) { cards.push(c); q += c.qn; }
  };
  const warm = cxp.filter(c => c.part === "warm"), big = c => c.part === "write" || c.part === "text", late = cxp.filter(c => c.part === "review" || big(c));
  warm.forEach(slice);
  // The lesson: what's left of it today comes whole (test-out, sheet and
  // drill together) or waits for the next session.
  const lessonCards = cxp.filter(c => !warm.includes(c) && !late.includes(c));
  [...new Set(lessonCards.map(c => c.sec))].forEach(sec => {
    const mine = lessonCards.filter(c => c.sec === sec), n = mine.reduce((k, x) => k + x.qn, 0);
    if (fits(n)) { cards.push(...mine); q += n; return; }
    if (n <= len) return;
    for (const c of mine) {
      if (!fits(c.qn) && !(c.qn > len && !q && room >= len)) { wait = true; break; }
      cards.push(c); q += c.qn;
    }
  });
  // (without the course the verb sheets keep coming on
  // top of the length, as they always have)
  if (!course) sheets.push(...vxs);
  else for (const id of vxs) { const n = pathSheetQ(id); if (fits(n)) { sheets.push(id); q += n; } else break; }
  late.forEach(c => { if (big(c)) { if (!noText && fits(1)) { cards.push(c); q += 1; } } else slice(c); });
  return { cards, sheets, q, wait };
}

// The word reviews owed today: every fix (a slip is always today's — or,
// missed again in its repair round, tomorrow's: srs.js isDue) and the due
// reviews less the backlog the plan spreads over the coming days
// (plan.leave: it was cut from the plain reviews, never from the fixes).
// (scan: pathScan's counts — its fixes and today's new words in relearning
// are always today's, the rest of its due less the backlog)
// (and the typed checks of today's new words left half-way: scan.again)
function pathWordsOwedScan(scan, plan) { return pathWordsOwed(scan.fix + (scan.fresh || 0) + (scan.again || 0), scan.due - scan.fix - (scan.fresh || 0), plan); }
function pathWordsOwed(fixN, dueN, plan) {
  const leave = plan ? Math.max(0, plan.leave || 0) : 0;
  return fixN + Math.max(0, dueN - leave);
}
// Right answers today's plan quest still needs (finish date, quest open),
// 0 once it's done; null without a plan.
function pathPlanLeft() {
  if (!pathDeadlineOn() || !S.quests || !S.quests.list) return null;
  const q = S.quests.list.find(x => x.tpl === "a_plan");
  if (!q) return null;
  return q.done ? 0 : Math.max(0, q.target - ((S.quests.m && S.quests.m.ok) || 0));
}
// Shares of a session's room: { part: count } → { part: share }, each in
// proportion to its count when they don't all fit (largest remainders;
// every part with something gets at least one while there's room).
function pathShares(n, room) {
  const keys = Object.keys(n), total = keys.reduce((a, k) => a + n[k], 0);
  if (total <= room) return { ...n };
  const out = {}; let used = 0;
  const rest = keys.map(k => { const x = room * n[k] / total; out[k] = Math.floor(x); used += out[k]; return [k, x - out[k]]; });
  keys.forEach(k => { if (n[k] && !out[k] && used < room) { out[k] = 1; used++; } });
  rest.sort((a, b) => b[1] - a[1]).forEach(([k]) => { if (used < room && out[k] < n[k]) { out[k]++; used++; } });
  return out;
}
// ── QUEUE ─────────────────────────────────────
// Builds one session: fixes, due reviews, new-word rituals (learn card →
// choice check → typed recall a few items later), an optional spot
// check on a 💎 word and optional bonus-round offers.
function buildPathQueue(lenKey, opts = {}) {
  let budget = PATH.SESSION_LENGTHS[lenKey] || PATH.SESSION_LENGTHS.regular;
  let grammarQ = 0; // the grammar's questions in this session (inside the budget)
  const rng = Math.random;
  const now = Date.now();
  const scan = pathScan(true);
  pathCheckAutoPause(scan);
  const q = pathNewQuota(scan);
  const focus = opts.focus || "";
  let clusters = [], reviews = [];
  pathRollDay();
  let spots = [], vxEnd = [];
  let shares = null, padN = 0; // (for the usage log: the session's split, the padding it planned)
  if (focus === "new") {
    // Explorer: a bonus cluster from one deck (on top of today's pace).
    const deck = opts.param && getDeck(opts.param);
    const left = deck ? unmetIndices(deck, 999).length : 0;
    const n = exploreBatchSize(left, Math.max(3, Math.min(8, q.left || 4)));
    if (n > q.left) { S.path.extraToday = (S.path.extraToday || 0) + (n - q.left); }
    clusters = planNewWords(n, rng, deck ? deck.id : null);
  } else if (focus === "dues") {
    // ✅ Due today: today's share of what's due — words, verbs, grammar rules —
    // nothing new, no bonus rounds. The ones to fix first, the rules and
    // verbs before the words (a few, never crowded out by a pile of words) — at
    // most a Long session's worth; the rest stay due for the next round.
    const D = pathDues(now), cap = PATH.SESSION_LENGTHS.long;
    // (a new word left half-way brings each typed check it still has to come)
    const each = x => Array.from({ length: pathAsksToday(x.ws, now) }, () => ["w", x]);
    const picks = [
      ...D.rules.fix.map(r => ["r", r]), ...D.verbs.fix.map(x => ["v", x]), ...D.words.fix.flatMap(each), ...D.words.half.flatMap(each),
      ...D.rules.due.map(r => ["r", r]), ...D.verbs.due.map(x => ["v", x]), ...D.words.due.map(x => ["w", x]),
    ].slice(0, cap);
    reviews = pathReviewItems(D.words, picks.filter(p => p[0] === "w").length, rng);
    const verbs = [];
    let avoid = "";
    picks.filter(p => p[0] === "v").forEach(([, x]) => { const ex = vxMakeExercise(x.it, avoid); if (ex) { verbs.push({ t: "typed", w: vxWord(vxWithSentence(ex)) }); avoid = ex.x.inf; } });
    if (verbs.length) {
      const step = Math.max(1, Math.floor((reviews.length + verbs.length) / verbs.length));
      verbs.forEach((it, i) => reviews.splice(Math.min(reviews.length, i * step + 1), 0, it));
    }
    // The grammar rules: one card asking each of them (a third of the way in).
    const rules = picks.filter(p => p[0] === "r").map(p => p[1]);
    if (rules.length) reviews.splice(Math.floor(reviews.length / 3), 0, { t: "cx", part: "review", rules, dues: true, qn: rules.length });
    budget = Math.max(1, reviews.length - (rules.length ? 1 : 0) + rules.length);
  } else if (focus) {
    // "Practise anyway" (nothing due): its words are 🧺 extra practice.
    // (with today's plan still open, extra practice brings what its count
    // still needs — at most the length you picked)
    const left = opts.practice && focus === "stale" ? pathPlanLeft() : null;
    reviews = focusWords(focus, opts.param).slice(0, left > 0 ? Math.min(budget, left) : budget)
      .map(x => opts.practice && !x.due ? { ...focusItem(x, focus), practice: true } : focusItem(x, focus));
  } else {
    const { fix, due } = pathReviewCandidates(now), half = pathUnfinishedNew(now);
    const again = [...fix, ...half].reduce((n, x) => n + pathChecksOnTop(x.ws, studyToday(), now), 0);
    // What's due and owed today — the words' (less the backlog the plan
    // leaves for the coming days, plan.leave) and the verbs' — leaves the
    // new words their room (at least 30% of the session).
    const vxOnNow = typeof vxOn === "function" && vxOn();
    const vxDueN = vxOnNow ? (d => d.fix.length + d.due.length)(vxDueItems(now)) : 0;
    const wDueN = fix.length + again + due.length;
    const dayPlan = pathDeadlineOn() ? pathEnsurePlan(scan) : null;
    const wOwed = pathWordsOwed(fix.length + again, due.length, dayPlan);
    const reviewsAvail = wOwed + vxDueN;
    const newSlots = Math.max(Math.round(budget * 0.3), budget - Math.min(reviewsAvail, Math.round(budget * 0.7)));
    // Each new word costs ~3 counted items: a choice check and two
    // spaced typed recalls (successive relearning, criterion 2).
    // A "+5" session (pathStartExtra) brings all of them, whatever's due.
    const newCount = opts.extra ? Math.min(q.left, Math.max(PATH.EXTRA_NEW, Math.floor(newSlots / 3)), Math.floor(budget / 3))
      : Math.min(q.left, Math.floor(newSlots / 3));
    clusters = planNewWords(newCount, rng);
    let nNew0 = clusters.reduce((s, c) => s + c.length, 0);
    // The grammar of the day — the course's cards (course-de.js) and the
    // verb track's sheets — counts inside the length you picked: its
    // questions take room from word reviews, never from new words. What
    // doesn't fit waits for the next session (pathGrammarFit).
    const noText = pathTextWaits(lenKey, true);
    let gfit = pathGrammarFit(Math.max(0, budget - nNew0 * 3), scan, budget, noText);
    // (a drill that fills a Quick session by itself never fits beside new
    // words: it comes first, they come in the next one)
    if (gfit.wait && nNew0 && !opts.extra) {
      const alone = pathGrammarFit(budget, scan, budget, noText), lesson = g => g.cards.filter(c => c.sec).length;
      if (lesson(alone) > lesson(gfit)) { gfit = alone; clusters = []; nNew0 = 0; }
    }
    // Spot check (at most PATH.SPOT_PER_DAY a day, one a session): one question inside the length you
    // picked — it takes a review's place, never one more on top (none when
    // the new words and the grammar fill the session).
    spots = (S.path.spotToday || 0) < PATH.SPOT_PER_DAY && budget >= 15 && budget - nNew0 * 3 - gfit.q >= 1 ? pathSpotCandidates(1, rng) : [];
    // The room the new words and the grammar leave goes to the rest of the
    // day's work, every part its share of each session when it doesn't all
    // fit (pathShares): the words' owed reviews, the verb track's due items
    // (verb-track.js), its new items and its ledger's forms (cells). No
    // fixed share for the verbs, nothing left out for a whole session: a
    // day with many verbs gets them all, over its sessions. A backlog the
    // plan leaves for the coming days (plan.leave) takes what room is left.
    const room = Math.max(0, budget - nNew0 * 3 - gfit.q - spots.length);
    let vxNewN = 0, cellN = 0;
    if (vxOnNow) {
      const vq = vxQuotas(scan);
      vxNewN = Math.min(vq.itemsLeft, vxNewCandidates().length);
      cellN = Math.min(vq.cellsLeft, vxOpenCells(vq.cellsLeft).length);
    }
    const sh = pathShares({ w: wOwed, due: vxDueN, fresh: vxNewN, cells: cellN }, room);
    shares = sh;
    const vxp = vxOnNow ? vxSessionPlan(room - sh.w, { due: sh.due, fresh: sh.fresh, cells: sh.cells }) : null;
    if (vxp) vxp.sheets = gfit.sheets;
    grammarQ = gfit.q;
    // (the words take the rest: their share, then the backlog)
    // (all the verb items, the tense drill's checks at the end among them: they're inside the length too)
    const vxpN = vxp ? vxp.items.length : 0;
    let reviewBudget = Math.min(wDueN, Math.max(0, room - vxpN));
    // With a finish date the backlog the plan leaves for the coming days
    // comes only as far as today's plan still needs (it's the best
    // padding: words due) — so at the day's end every length that fits
    // the day brings the same session.
    const planLeft0 = dayPlan ? pathPlanLeft() : null;
    if (planLeft0 !== null) reviewBudget = Math.min(reviewBudget, wOwed + Math.max(0, planLeft0 - (nNew0 * 3 + gfit.q + spots.length + vxpN + wOwed)));
    // …and after what the open quests still ask for: their verb forms
    // (questPracticeNeed) and their words (questNudges) come first — the
    // backlog is the coming days' anyway, a quest is today's.
    if (dayPlan && reviewBudget > wOwed) {
      const nq = questNudges(), qNeed = (typeof questPracticeNeed === "function" ? questPracticeNeed() : 0)
        + Math.min(PATH_NUDGE_MAX, (nq.focus || []).reduce((n, x) => n + (x.need > 0 ? x.need : PATH_NUDGE_MAX), 0));
      reviewBudget = Math.min(reviewBudget, wOwed + Math.max(0, room - vxpN - wOwed - qNeed));
    }
    reviews = pathReviewItems({ fix, half, due }, reviewBudget, rng);
    // (Tense-drill misses wait for the end of the session: vxEnd.)
    if (vxp) { vxEnd = vxp.items.filter(ex => ex.end); vxp.items = vxp.items.filter(ex => !ex.end); }
    if (vxp && vxp.items.length) {
      // Spread through the session; a new item's intro card comes three
      // items before its first typed check.
      const step = Math.max(1, Math.floor((reviews.length + vxp.items.length) / vxp.items.length));
      vxp.items.forEach((ex, i) => {
        const at = Math.min(reviews.length, i * step + 1);
        // (now and then in one of its old cards' sentences — never a new
        // item's intro and first check, never a drill's check)
        const w = vxWord(ex.fresh || ex.drill ? ex : vxWithSentence(ex));
        reviews.splice(at, 0, { t: "typed", w, fresh: !!ex.fresh });
        if (ex.fresh) reviews.splice(Math.max(0, at - 3), 0, { t: "learn", w });
      });
    }
    // Words for open focus quests: the spare room, at least a fifth and
    // at most a third of the session, spread through it.
    const nudges = questNudges();
    if (nudges && nudges.focus.length) {
      // With a finish date, today's plan comes first: quest words only
      // take room the plan's reviews and new words leave free — no more
      // than the quests still ask, PATH_NUDGE_MAX at most: the same
      // whatever length is picked, when the day's work fits in it
      // (2026-11-29: at the day's end Medium brought 24 cards, Long 26 — a
      // third of the length was the room).
      const asked = reviews.filter(r => r.t !== "learn").length + nNew0 * 3 + grammarQ + spots.length;
      const spare = budget - asked;
      const need = nudges.focus.reduce((n, x) => n + (x.need > 0 ? x.need : PATH_NUDGE_MAX), 0);
      const room = pathDeadlineOn() ? Math.max(0, Math.min(PATH_NUDGE_MAX, spare, need))
        : Math.min(Math.round(budget / 3), Math.max(Math.round(budget / 5), spare));
      const have = new Set([...reviews.filter(r => r.w).map(r => r.w.deckId + "_" + r.w.idx), ...spots.map(w => w.deckId + "_" + w.idx)]);
      const per = Math.ceil(room / nudges.focus.length), extra = [];
      const bring = (f, param, n, up) => { const l = focusWords(f, param).filter(x => !have.has(x.d.id + "_" + x.i) && (!up || (x.up && up(x.ws)))).slice(0, n); l.forEach(x => {
        have.add(x.d.id + "_" + x.i); extra.push({ ...focusItem(x, f), nudge: true });
      }); return l.length; };
      const got = nudges.focus.map(({ focus: f, param, need: qn, up }) => bring(f, param, pathDeadlineOn() && qn > 0 ? Math.min(per, qn) : per, up));
      // (a quest that asked for less than its share leaves the rest to the
      // others — else Regular brought 28 cards and Long 30 for the same day)
      if (pathDeadlineOn()) nudges.focus.forEach(({ focus: f, param, need: qn, up }, i) => {
        const n = Math.min(room - extra.length, qn > 0 ? qn - got[i] : 0);
        if (n > 0) bring(f, param, n, up);
      });
      if (extra.length) {
        const step = Math.max(1, Math.floor((reviews.length + extra.length) / extra.length));
        extra.slice(0, room).forEach((it, i) => reviews.splice(Math.min(reviews.length, i * step + 1), 0, it));
      }
    }
    // Word of the day (a quest): slip it in once per session.
    const wk = typeof questWotdKey === "function" ? questWotdKey() : null;
    // (inside the length: when the session is full it takes the place of
    // the last word review; never in a "+5" round — new words only)
    if (wk && !opts.extra) {
      const di = wk.lastIndexOf("_"), dId = wk.substring(0, di), idx = +wk.slice(di + 1);
      // (the spot check's word: the word of the day takes its place — its quest needs that card)
      if (spots.some(w => w.deckId === dId && w.idx === idx)) spots = [];
      if (getDeck(dId) && isMet(dId, idx) && !slipWaits(S.words[wk]) && !reviews.some(r => r.w && r.w.deckId === dId && r.w.idx === idx)) {
        const used = reviews.filter(r => !["learn", "sheet", "cx"].includes(r.t)).length + nNew0 * 3 + grammarQ + spots.length;
        let drop = -1;
        // (quest words beyond the length are cut below anyway: they leave it no room)
        const full = used - reviews.filter(r => r.nudge).length >= budget;
        if (used >= budget) for (let i = reviews.length - 1; i >= 0 && drop < 0; i--) { const r = reviews[i]; if (full && r.nudge) continue; if (r.t !== "learn" && r.t !== "sheet" && r.t !== "cx" && !r.fresh && !r.fix) drop = i; }
        if (used < budget || drop >= 0) {
          if (drop >= 0) reviews.splice(drop, 1);
          reviews.splice(Math.floor(reviews.length * 0.4), 0, { t: "typed", w: pathWord(dId, idx), wotd: true });
        }
      }
    }
    // Today's lesson sheets: the first opens the session (a tense starts
    // with its sheet); a second waits for the middle, so the session
    // never starts with two lessons in a row.
    if (vxp && vxp.sheets.length) {
      const [first, ...rest] = vxp.sheets.map(id => ({ t: "sheet", sheet: id }));
      rest.forEach((sh, i) => reviews.splice(Math.floor(reviews.length * (i + 1) / (rest.length + 1)), 0, sh));
      reviews.unshift(first);
    }
    // The course (course-de.js): today's grammar block. The warm-up,
    // test-out, sheet and drill come a third of the way in (after some
    // words — PLAN.md §8), the rule reviews and the writing prompt two
    // thirds in. Each is one card that asks its own questions.
    const cards = gfit.cards;
    if (cards.length) {
      const a = cards.filter(c => ["warm", "testout", "sheet", "drill"].includes(c.part)), b = cards.filter(c => !a.includes(c));
      const lead = reviews.length && reviews[0].t === "sheet" ? 1 : 0;
      const at1 = Math.min(reviews.length, Math.max(lead, Math.floor(reviews.length / 3)));
      reviews.splice(at1, 0, ...a);
      const rest = reviews.length - at1 - a.length;
      reviews.splice(at1 + a.length + Math.floor(rest / 2), 0, ...b);
    }
  }
  const nNew = clusters.reduce((s, c) => s + c.length, 0);

  const out = [];
  const delayed = [];
  let ri = 0, ci = 0;
  const counted = () => out.filter(x => x.t !== "learn" && x.t !== "bonus" && x.t !== "sheet" && x.t !== "cx").length;
  const clusterEvery = clusters.length ? Math.max(4, Math.floor(reviews.length / (clusters.length + 1))) : Infinity;
  let nextClusterAt = Math.min(2, reviews.length);
  const spotAt = Math.floor(budget * 0.6);
  let spotDone = !spots.length;
  let guard = 0;
  while (guard++ < 2000) {
    const pos = counted();
    const di = delayed.findIndex(x => x.minPos <= pos);
    if (di >= 0) { out.push(delayed.splice(di, 1)[0].item); continue; }
    if (!spotDone && pos >= spotAt) { out.push({ t: "spot", w: spots[0] }); spotDone = true; continue; }
    if (ci < clusters.length && pos >= nextClusterAt) {
      const cl = clusters[ci++];
      cl.forEach((w, j) => {
        out.push({ t: "learn", w, fresh: true });
        if (j > 0) out.push({ t: "choice", w: cl[j - 1], fresh: true, rev: rng() < 0.5 });
      });
      out.push({ t: "choice", w: cl[cl.length - 1], fresh: true, rev: rng() < 0.5 });
      const base = counted();
      cl.forEach((w, j) => {
        delayed.push({ minPos: base + 3 + j * 2, item: { t: "typed", w, fresh: true } });
        delayed.push({ minPos: base + 9 + j * 2, item: { t: "typed", w, fresh: true, second: true } });
      });
      nextClusterAt = base + clusterEvery;
      continue;
    }
    if (ri < reviews.length) { out.push(reviews[ri++]); continue; }
    if (delayed.length) { delayed.sort((a, b) => a.minPos - b.minPos); out.push(delayed.shift().item); continue; }
    if (ci < clusters.length) { nextClusterAt = pos; continue; }
    if (!spotDone) { out.push({ t: "spot", w: spots[0] }); spotDone = true; continue; }
    break;
  }
  // Once what's owed today runs out, the rest of the session is practice
  // on your least recently seen words (normal rules: a word near its
  // review can step up early, the rest just stay on schedule). Without a
  // finish date: the length you picked. With one: only what today's plan
  // still needs — its count less the right answers given and this
  // session's own questions — so the padding is the plan's small margin
  // (planTarget), not a whole session's worth.
  // 🔀 Mix-ups still open: their partners come along (mixInsertPartners) —
  // inside the length: they take the padding's room, else the last plain
  // reviews' (those stay due for the next session; pathCapToBudget).
  if (!focus && !opts.extra && !grandmaOn()) mixInsertPartners(out);
  if (!focus) {
    const have = new Set(out.filter(x => x.w).map(x => x.w.deckId + "_" + x.w.idx));
    let short = budget - counted() - grammarQ - vxEnd.length;
    const left = pathPlanLeft();
    // (with a finish date the padding is what today's plan still needs, whatever the length)
    // (today's plan done and extra practice asked for: the length you picked —
    // a session of one quest word, the same one each time, was all that came)
    const planRoom = () => left === null || (opts.practice && left === 0) ? Infinity : Math.max(0, left - counted() - grammarQ - vxEnd.length);
    // Verb quests Today's quotas left short: verb forms come first (what
    // the quest still asks — the same in every length it fits in).
    const vxNeed = short > 0 && typeof questPracticeNeed === "function" && typeof vxPracticeItems === "function" ? questPracticeNeed() : 0;
    if (vxNeed > 0) vxPracticeItems(Math.min(vxNeed, short)).forEach(ex => { out.push({ t: "typed", w: vxWord(vxWithSentence(ex)), practice: !!ex.practice, questFill: true }); short--; });
    short = Math.min(short, planRoom());
    if (short > 0) {
      const rest = focusWords("stale").filter(x => !have.has(x.d.id + "_" + x.i));
      // (the open "words up a stage" quests first: words that can still move)
      const ups = typeof questUpNeeds === "function" ? questUpNeeds() : [], first = [];
      ups.forEach(({ need, up }) => rest.filter(x => x.up && up(x.ws) && !first.includes(x)).slice(0, need).forEach(x => first.push(x)));
      [...first, ...rest.filter(x => !first.includes(x))].slice(0, short)
        .forEach(x => { out.push({ ...focusItem(x, "stale"), practice: true }); padN++; });
    }
  }
  // Verb items missed in a tense drill: checked at the very end.
  vxEnd.forEach(ex => out.push({ t: "typed", w: vxWord(ex), drillCheck: true }));
  // Every word goes learn → multiple choice → typed: a 🌱 word (stage ≤ 1:
  // a fix, a word of the day, a practice pick…) never meets typing first
  // in a session. A warm-up choice goes a few items before it — no stage
  // change and not counted in the session length.
  const TYPED_T = new Set(["typed", "spot", "cloze", "reverse"]);
  const choiced = new Set();
  for (let i = 0; i < out.length; i++) {
    const it = out[i];
    if (!it.w || it.w.vx) continue; // verb items have their own intro card
    const k = it.w.deckId + "_" + it.w.idx;
    if (it.t === "choice" || it.t === "listen") { choiced.add(k); continue; }
    if (!TYPED_T.has(it.t) || choiced.has(k)) continue;
    const ws = S.words[k];
    if (ws && (ws.st || 0) >= 2) continue;
    let at = Math.max(0, i - 3);
    for (let j = i - 1; j >= at; j--) if (out[j].t === "learn" && out[j].w && sameWord(out[j].w, it.w)) { at = j + 1; break; }
    // never inside the grammar block (a test-out, its sheet and drill come together): before it
    const gram = x => !!x && (x.t === "cx" || x.t === "sheet");
    while (at > 0 && gram(out[at]) && gram(out[at - 1])) at--;
    out.splice(at, 0, { t: "choice", w: it.w, warm: true, rev: rng() < 0.5 });
    choiced.add(k);
    i++;
  }
  // Never more questions than the length picked (Short 15 · Regular 30 · Long 60).
  if (!focus) pathCapToBudget(out, budget);
  // Bonus-round offers, by the questions the session really holds — not
  // the length picked (a Long session with 10 cards left is a 10-card
  // session): see pathBonusSlots (never in Grandma mode or a focus).
  // ⚔️ A minion (≈10% of sessions with a bonus, once a day) takes the
  // slot nearest the middle.
  // (a course card counts its questions: a grammar drill is 15 of them)
  const qOf = x => x.t === "cx" ? x.qn || 1 : x.t !== "learn" && x.t !== "bonus" && x.t !== "sheet" && !x.warm ? 1 : 0;
  const total = out.reduce((n, x) => n + qOf(x), 0);
  const slots = !opts.noBonus && !focus && !grandmaOn() ? pathBonusSlots(total) : [];
  if (slots.length) {
    let minion = null;
    if (typeof minionDeckPick === "function" && S.games && S.games.minionDay !== todayISO()
        && Math.random() < MINION_CHANCE) minion = minionDeckPick();
    const mid = minion ? slots.reduce((a, b) => Math.abs(b - 0.55) < Math.abs(a - 0.55) ? b : a) : -1;
    const marks = slots.map(f => ({ at: Math.max(1, Math.round(total * f)), item: f === mid ? { t: "bonus", minion } : { t: "bonus" } }));
    pathPlaceBonus(out, marks, qOf);
  }
  pathSpace(out, 0);
  return { items: out, budget, newWords: nNew, reviews: reviews.length, quota: q, focus, shares, pad: padN };
}
// The bonus marks ({ at: questions before it, item }) into the queue, each
// after the card whose questions reach its count — never after the
// session's last card. When the last card crosses a mark (a short session
// ending in a big course drill: 5 words + a 14-question drill) the round
// goes before that card (and its sheet), not nowhere; a one-question last
// card keeps the old rule (no round after the session's end).
function pathPlaceBonus(out, marks, qOf) {
  let n = 0;
  for (let i = 0; i < out.length && marks.length; i++) {
    const w = qOf(out[i]);
    if (!w) continue;
    n += w;
    if (n >= marks[0].at && i < out.length - 1) { out.splice(i + 1, 0, marks.shift().item); i++; }
    else if (n >= marks[0].at && i === out.length - 1 && w > 1 && n - w >= 1) {
      let at = i;
      while (at > 0 && out[at - 1].t === "sheet") at--;
      if (at > 0 && out[at - 1].t !== "bonus") out.splice(at, 0, marks.shift().item);
      break;
    }
  }
  return out;
}
// Where a Today answer comes from (usage day.src → planRate): the
// day's owed work — rv a word's review, rf a fix (repair, flag, relearn),
// rr its try in the repair round, w a warm-up choice before a weak word's
// typed check (or a new word's missed choice asked again), new a new
// word's checks; vxd / vxn / cell / vxr the verb track's due items, new
// items, ledger forms and repair-round tries — q a spot check or the word
// of the day — or asked on top of it: xq for another quest (a focus
// quest's words, verb forms for a verb quest, a word that isn't due in a
// focus session), x extra practice (the plan's padding, "extra practice").
function pathAnswerSrc(it) {
  if (!it) return "";
  if (it.questFill) return "xq";
  if (it.practice) return "x"; // (extra practice, the plan's top-up: practice even where focusItem says extra)
  if (it.nudge || it.extra) return "xq";
  if (it.wotd || (it.t === "spot" && !it.maint)) return "q";
  if (it.warm || it.reask) return "w";
  const ex = it.w && it.w.vx;
  if (ex) return it.repair ? "vxr" : ex.cell ? "cell" : it.fresh ? "vxn" : "vxd";
  if (it.repair) return "rr";
  if (it.fresh) return "new";
  return it.fix ? "rf" : "rv";
}
// ── SPACING ───────────────────────────────────
// The same word is never asked twice in a row — a multiple choice and
// then its typed check, two checks of a new word, a repair right after
// its miss — and, where the queue allows, two other cards sit between.
// "The same word" includes a verb: its word card, its form cards and its
// verb items. A card that isn't a question (a learn card, a sheet)
// separates; a bonus offer doesn't. Only items from `start` on move
// (Today calls it again after a mid-session insert, with the items
// already shown fixed), and an item never moves past another of the
// same word, so learn → choice → typed keeps its order.
function pathAbout(it) {
  if (!it || !it.w) return it && it.t === "sheet" ? "sheet:" + it.sheet : it && it.t === "cx" ? "cx:" + it.part + ":" + (it.sec || it.id || "") : null;
  const v = typeof vxVerbOfWord === "function" ? vxVerbOfWord(it.w) : null;
  return v ? "verb:" + v : it.w.deckId + "_" + it.w.idx;
}
function pathIsQuestion(it) { return !!it && !!it.w && it.t !== "learn" && it.t !== "bonus" && it.t !== "repairOffer"; }
// Does the question at i repeat one of the `gap` cards before it?
function pathClash(items, i, gap, about = pathAbout(items[i])) {
  if (!about || !pathIsQuestion(items[i])) return false;
  for (let j = i - 1, n = 0; j >= 0 && n < gap; j--) {
    const it = items[j];
    if (it.t === "bonus") continue;
    n++;
    if (pathIsQuestion(it) && pathAbout(it) === about) return true;
  }
  return false;
}
function pathSpace(items, start = 0) {
  const sameBetween = (a, b, about) => { for (let k = a; k < b; k++) if (pathAbout(items[k]) === about) return true; return false; };
  for (const gap of [1, 2]) {
    for (let i = Math.max(1, start); i < items.length; i++) {
      if (!pathClash(items, i, gap)) continue;
      // Bring a later question forward into this place…
      let done = false;
      for (let j = i + 1; j < items.length && !done; j++) {
        const c = items[j], a = pathAbout(c);
        if (!pathIsQuestion(c) || !a || sameBetween(i, j, a)) continue;
        items.splice(j, 1); items.splice(i, 0, c);
        if (pathClash(items, i, gap) || pathClash(items, i + 1, 1) || (j + 1 < items.length && pathClash(items, j + 1, 1))) {
          items.splice(i, 1); items.splice(j, 0, c); // no good: put it back
        } else done = true;
      }
      // …or, near the end, an earlier one back.
      for (let j = i - 2; j >= start && !done; j--) {
        const c = items[j], a = pathAbout(c);
        if (!pathIsQuestion(c) || !a || sameBetween(j + 1, i, a)) continue;
        items.splice(j, 1); items.splice(i - 1, 0, c);
        if (pathClash(items, i - 1, gap) || pathClash(items, i, gap) || pathClash(items, j, 1)) {
          items.splice(i - 1, 1); items.splice(j, 0, c);
        } else done = true;
      }
    }
  }
  return items;
}

// ── WORDS OF A SKIPPED LEVEL ──────────────────
// ⏭️ Skip a level made every word of a level ⭐ Strong. The placement test
// (placement.js) took its place: it asks first, and checks every word it
// takes as known. Levels skipped before stay as they are — their words (ws.sk):
//   • no scheduled reviews (dueAt null) — they never fill a session;
//   • left out of extra practice, focus sessions and quest sizing
//     (focusWords, questContext) — but games use them;
//   • no XP, goal, streak, saga or achievement credit (srs.js clears
//     sk only when a skipped word is later answered right, e.g. in a
//     game or on purpose in the Library).
const SKIP_STAGE = STAGE_STRONG;
// sk: 1 = met but below Known, 2 = never met, 3 = already Known (it
// keeps counting as Known for achievements) — see srs.js.
function skipLiftWord(ws, now = Date.now(), today = studyToday()) {
  const st = ws.st || 0;
  if (!ws.sk) ws.sk = st >= STAGE_KNOWN ? 3 : st ? 1 : 2;
  ws.st = SKIP_STAGE;
  ws.pk = Math.max(ws.pk || 0, SKIP_STAGE);
  ws.sAt = now;
  ws.dueAt = null;   // no reviews scheduled
  ws.mastered = true;
  if (ws.metOn === today) delete ws.metOn; // frees today's new-word quota
  ["rp", "lrn", "fl", "cf", "rc", "dropDay", "rt"].forEach(f => delete ws[f]);
}
// One-time, for levels skipped with the first version of Skip a level
// (it left the words learnt that day as they were and scheduled checks
// for the rest): finish the job the way skipping works now. A level
// counts as skipped when it holds skipped words. Runs once per state
// (S.path.skipFixed), so a word that slips later is never lifted again.
function skipRetrofit() {
  const P = S.path;
  if (!P || P.skipFixed) return;
  const now = Date.now(), today = studyToday();
  let n = 0;
  vocabGroups().forEach(g => {
    const words = [];
    g.decks.forEach(d => d.words.forEach((w, i) => words.push([d, i, S.words[d.id + "_" + i]])));
    if (!words.some(([, , ws]) => ws && ws.sk)) return;
    words.forEach(([d, i, ws]) => {
      if (ws && ws.sk && ws.st === STAGE_KNOWN && ws.dueAt && !ws.rp) { ws.dueAt = null; n++; } // old checks
      else if (!ws || (ws.st || 0) < STAGE_KNOWN) { skipLiftWord(getWS(d.id, i), now, today); n++; }
    });
    g.decks.forEach(d => { S.unlocked[d.id] = d.words.length; });
  });
  P.skipFixed = true;
  if (n) { invalidatePathScan(); if (typeof logEvent === "function") logEvent("skip_retrofit", { n }); }
}
// Skipped words are known — they never fill a session.
function isSkipped(ws) { return !!(ws && ws.sk); }

// ── SUMMARY FOR THE TODAY CARD ────────────────
function pathTodaySummary() {
  const scan = pathScan();
  pathCheckAutoPause(scan);
  const q = pathNewQuota(scan);
  return { scan, due: scan.due, fix: scan.fix, overdue: scan.overdue, newLeft: q.left, quota: q.quota, reason: q.reason,
    frontier: pathFrontier(scan), metToday: scan.metToday };
}

// ── WHAT'S STILL OWED TODAY ───────────────────
// Everything Today still has to ask today, by kind: the words' reviews
// (less the backlog the plan leaves for the coming days, plan.leave), the
// day's new words, the verb track's due items, new items, ledger forms
// (cells) and sheets, and the course's parts of the day. It is what a Today session brings first (buildPathQueue). At 0:
// the Today card says "All caught up" and the day's plan quest is done,
// whatever its count says — the count is the morning's estimate of this
// same work in right answers (planTarget). Only what Today can really ask
// counts (a form the engine can't build never holds the day open).
let _owedCache = null, _owedAt = 0;
function invalidatePathOwed() { _owedCache = null; }
function pathOwed(force = false) {
  const now = Date.now();
  if (!force && _owedCache && now - _owedAt < 1500 && _owedCache.day === studyToday()) return _owedCache;
  const scan = pathScan(force);
  const plan = pathDeadlineOn() ? pathEnsurePlan(scan) : null;
  const out = { day: studyToday(), words: pathWordsOwedScan(scan, plan), fresh: Math.max(0, pathNewQuota(scan).left),
    vxDue: 0, vxNew: 0, cells: 0, sheets: 0, cx: 0 };
  if (typeof vxOn === "function" && vxOn()) {
    const d = vxDueItems(now);
    out.vxDue = d.fix.length + d.due.length;
    const q = vxQuotas(scan);
    out.vxNew = Math.min(q.itemsLeft, vxNewCandidates().length);
    out.cells = vxOpenCells(q.cellsLeft).filter(c => vxCellPersons(c.x, c.t).length).length;
    out.sheets = typeof vxSheetsToday === "function" ? vxSheetsToday().length : 0;
  }
  // (the course's day is its parts — warm-up, lesson, rule reviews, writing;
  // rules due past the day's review block wait for the next days by design,
  // course-de.js cxTodayParts)
  if (typeof cxOn === "function" && cxOn() && typeof cxTodayCounts === "function") out.cx = cxTodayCounts().parts || 0;
  out.total = out.words + out.fresh + out.vxDue + out.vxNew + out.cells + out.sheets + out.cx;
  _owedCache = out; _owedAt = now;
  return out;
}
// Is anything still owed today? (pathOwed's total > 0, the cheap checks
// first — it runs after every answer while the day's plan is open.)
function pathOwedAny() {
  const scan = pathScan(true);
  const plan = pathDeadlineOn() ? pathEnsurePlan(scan) : null;
  if (pathWordsOwedScan(scan, plan) > 0) return true;
  if (pathNewQuota(scan).left > 0) return true;
  return pathOwed(true).total > 0;
}

// ── REVIEW FORECAST ───────────────────────────
// "If I do my quests every day, roughly how many reviews will each of
// the next days hold?" An honest estimate, not a promise: a small
// expected-value simulation over the next `days` study days.
//   • Each day clears what's due plus a slice of any backlog — the same
//     spreading rule as the day's plan (pathEnsurePlan); the rest waits.
//   • Each review succeeds with your recent accuracy p and moves the
//     word the way srsReview does: a success climbs a stage (a hard word
//     first needs a second review at its stage); a miss is relearnt in
//     the session, then drops a stage (a checkpoint word opens a repair
//     instead) and comes back after that stage's gap.
//   • Each day meets that day's new words (same pace and brakes as
//     pathNewQuota); they come back the next day, then 2 and 4 days on.
// Returns { p, days: [{ scheduled, fromNew, carried, total, newWords, waiting, target }] };
// day 0 is today (its total is today's planned reviews, done ones included).
// With a finish date, `target` is that day's plan quest in right answers
// (planTarget: each review, new word, verb item… at its PLAN_K rate) —
// today's is the plan's own. kw: the rate a word review takes.
const FORECAST_P = { DEFAULT: 0.9, MIN: 0.75, MAX: 0.97, DAYS: 14 };
function recentAccuracy() {
  let n = 0, ok = 0;
  const days = (S.usage && S.usage.days) || {};
  for (let i = 0; i < FORECAST_P.DAYS; i++) {
    const d = days[addDays(todayISO(), -i)];
    if (!d || !d.ans) continue;
    for (const [m, v] of Object.entries(d.ans)) if (m.startsWith("path:") || m.startsWith("drill:")) { n += v[0] || 0; ok += v[1] || 0; }
  }
  return n >= 30 ? Math.max(FORECAST_P.MIN, Math.min(FORECAST_P.MAX, ok / n)) : FORECAST_P.DEFAULT;
}
// How much of a backlog a day takes on (see pathEnsurePlan): about a
// week's worth a day, but never more than +20% on a normal day's work
// (after several days away it simply takes up to two weeks to clear).
// normal: the day's reviews without the backlog; kw: answers a review takes.
function backlogTake(backlog, normal, pace, kw = PLAN_K.WORD_DEFAULT) {
  if (backlog <= PLAN.SMALL_BACKLOG) return backlog;
  const n = normal * kw + pace * PLAN_K.NEW;
  return Math.min(backlog, Math.max(Math.ceil(backlog / 14), Math.min(Math.ceil(backlog / PLAN.SPREAD), Math.floor(n * 0.2 / kw))));
}
function pathForecast(days = 8) {
  const scan = pathScan(true);
  const now = Date.now(), dayStart = studyDayStart(0, now), today = studyToday();
  const p = recentAccuracy(), kw = planRate("w"), kv = planRate("v");
  const plan = pathEnsurePlan(scan);
  const kThrottle = plan ? 2 : 1;
  const basePace = plan ? plan.pace : (S.path.newPerDay || 0);
  // Buckets of words: key → { st, k, pk, cf, src, w }. src: s = already
  // scheduled, n = met in the forecast, c = backlog carried over.
  const due = Array.from({ length: days + 1 }, () => new Map());
  const bkey = (st, k, pk, cf, src) => `${st}|${k}|${pk}|${cf}|${src}`;
  const add = (d, st, k, pk, cf, src, w) => {
    if (d > days || w < 1e-4) return;
    const kq = Math.round(k * 100) / 100, key = bkey(st, kq, pk, cf, src);
    const b = due[d].get(key);
    if (b) b.w += w; else due[d].set(key, { st, k: kq, pk, cf, src, w });
  };
  const backlog = new Map();
  vocabGroups().forEach(g => g.decks.forEach(dk => {
    for (let i = 0; i < dk.words.length; i++) {
      const ws = S.words[dk.id + "_" + i];
      if (!ws || !ws.st) continue;
      const st = ws.st, k = ws.k || 1, pk = ws.pk || 0, cf = ws.cf ? 1 : 0;
      if (isDue(ws, now)) {
        const overdue = !(ws.rp || ws.fl || ws.lrn) && ws.dueAt && ws.dueAt < dayStart;
        if (overdue) {
          const kq = Math.round(k * 100) / 100, key = bkey(st, kq, pk, cf, "c");
          const b = backlog.get(key);
          if (b) b.w++; else backlog.set(key, { st, k: kq, pk, cf, src: "c", w: 1 });
        }
        else add(0, st, k, pk, cf, "s", 1);
      } else if (ws.dueAt) {
        const d = Math.floor((ws.dueAt - dayStart) / 864e5);
        if (d >= 0) add(d, st, k, pk, cf, "s", 1);
      }
    }
  }));
  // Days until a word at stage st is due again (stageIntervalDays and
  // scheduleStage's halving).
  const gap = (st, k, pk, halve) => {
    let g = (STAGE_DAYS[st] || 1) * k;
    if (st < pk) g /= 2;
    g = Math.max(1, Math.round(g));
    return halve ? Math.max(1, Math.round(g / 2)) : g;
  };
  // A review on day d, as srsReview moves the word (ease nudges up are
  // left out; 💎 words leave the window either way).
  const review = (d, b, w) => {
    if (b.st >= STAGE_LOCKED) return;
    if (b.k < EASE.HARD_K && !b.cf) {
      // Hard word: a second correct review at this stage first.
      add(d + gap(b.st, b.k, b.pk, true), b.st, b.k, b.pk, 1, b.src, w * p);
    } else {
      const up = Math.min(STAGE_MAX, b.st + 1);
      if (up < STAGE_LOCKED) add(d + gap(up, b.k, b.pk), up, b.k, Math.max(b.pk, up), 0, b.src, w * p);
    }
    if (b.st >= STAGE_KNOWN) {
      // Checkpoint slip: repaired in the session, back at half the gap.
      const k = Math.max(EASE.MIN, b.k - EASE.REPAIR);
      add(d + gap(b.st, k, b.pk, true), b.st, k, b.pk, 0, b.src, w * (1 - p));
    } else {
      const to = Math.max(1, b.st - 1), k = Math.max(EASE.MIN, b.k - EASE.SLIP), pk = Math.max(b.pk, b.st);
      add(d + gap(to, k, pk), to, k, pk, 0, b.src, w * (1 - p));
    }
  };
  const sum = m => { let n = 0; for (const b of m.values()) n += b.w; return n; };
  const out = [];
  let done0 = 0;
  const catchUp0 = plan ? planToday(scan).catchUp : 0;
  for (let d = 0; d <= days - 1; d++) {
    const normal = sum(due[d]);
    const pile = sum(backlog);
    // New words today: the plan's pace, braked by the (simulated) backlog.
    let pace = basePace;
    if (!pathFrontier(scan)) pace = 0;
    else if (d === 0) pace = pathNewQuota(scan).left;
    else if (S.path.autoPaused) pace = 0;
    // "If you finish your quests": a kept plan is never braked.
    else if (plan) pace = basePace;
    else if (pile >= PATH.THROTTLE_STOP * kThrottle) pace = 0;
    else if (pile >= PATH.THROTTLE_HALF * kThrottle) pace = Math.ceil(pace / 2);
    // Today: the plan's slice of the backlog, plus the catch-up room of
    // any new words the brake holds back.
    const take = d === 0 && plan ? Math.max(0, Math.min(pile, pile - (plan.leave || 0) + catchUp0)) : backlogTake(pile, normal, pace, kw);
    const share = pile ? take / pile : 0;
    const row = { scheduled: 0, fromNew: 0, carried: 0, newWords: d === 0 ? pathNewQuota(scan).quota : pace, waiting: 0 };
    for (const b of due[d].values()) { row[b.src === "n" ? "fromNew" : b.src === "c" ? "carried" : "scheduled"] += b.w; review(d, b, b.w); }
    for (const b of backlog.values()) { if (!share) break; row.carried += b.w * share; review(d, b, b.w * share); b.w *= 1 - share; }
    row.waiting = pile - take;
    // Today's new words come back tomorrow (then 2 and 4 days on).
    if (pace > 0) add(d + 1, 1, 1, 1, 0, "n", pace);
    if (d === 0) done0 = pathReviewedToday();
    out.push(row);
  }
  out.forEach((r, i) => {
    r.total = Math.round(r.scheduled + r.fromNew + r.carried + (i === 0 ? done0 : 0));
    if (i === 0) r.scheduled += done0;
    r.waiting = Math.round(r.waiting);
  });
  // Today is the plan itself: never show less than this morning's plan.
  if (plan && out[0] && plan.reviews + catchUp0 > out[0].total) { out[0].scheduled += plan.reviews + catchUp0 - out[0].total; out[0].total = plan.reviews + catchUp0; }
  // Later days: the verb track adds about what it adds today (its due
  // items are part of today's plan only — a small share either way). With
  // the grammar course (course-de.js), the course adds each day's own —
  // its lessons (the verb lessons' sheets too: the lesson clock), the
  // rules coming due, the writing prompt.
  const cxDays = plan && typeof cxForecastAnswers === "function" ? cxForecastAnswers(days) : [];
  const vxNoSheets = plan && plan.vx && cxDays.length ? { ...plan.vx, sheets: 0, sheetQ: 0 } : plan && plan.vx;
  const vxExtra = plan && typeof vxPlanTarget === "function" ? vxPlanTarget(vxNoSheets) + ((plan.vx && plan.vx.due) || 0) * kv : 0;
  if (plan) out.forEach((r, i) => { r.cx = i === 0 ? cxPlanTargetOf(plan) : cxDays[i] || 0; r.target = i === 0 ? plan.target : planTarget(r.total, r.newWords, vxExtra + r.cx, 0, kw); });
  return { p, kw, days: out };
}

// ── FORECAST / ETA ────────────────────────────
// Rough, honest projections for the map: when every word of a level is
// met, Known, and locked in, at the current pace and assuming reviews
// go well.
function pathEta(groupStats) {
  const perDay = Math.max(1, pathDeadlineOn() ? pathPace() : (S.path.newPerDay || PATH.NEW_PER_DAY_DEFAULT));
  const today = todayISO();
  const scan = pathScan();
  // Words still to meet before this level is finished (earlier levels first).
  let before = 0;
  for (const g of scan.groups) { if (g.id === groupStats.id) break; before += g.total - g.met; }
  const unmet = groupStats.total - groupStats.met;
  const metDays = Math.ceil((before + unmet) / perDay);
  const knownLag = STAGE_DAYS.slice(1, STAGE_KNOWN).reduce((a, b) => a + b, 0) + 1;   // ≈ 14
  const lockLag = knownLag + STAGE_DAYS[STAGE_KNOWN] + STAGE_DAYS[STAGE_STRONG];      // ≈ 58
  return {
    met: unmet ? addDays(today, metDays) : null,
    known: groupStats.known < groupStats.total ? addDays(today, metDays + knownLag) : null,
    locked: groupStats.locked < groupStats.total ? addDays(today, metDays + lockLag) : null,
  };
}
