// sync-merge.js rules for the streak, today's quests and the path's day
// (pure, no browser): node test-merge.mjs
import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../../js/sync-merge.js", import.meta.url), "utf8");
const ctx = {}; vm.createContext(ctx); vm.runInContext(src + "\n;this.mergeStates = mergeStates; this.syncScalarsOf = syncScalarsOf; this.syncMergeVoiceLog = syncMergeVoiceLog; this.syncHash = syncHash; this.syncVoiceLogFill = syncVoiceLogFill;", ctx);
const merge = (l, c, o = {}) => ctx.mergeStates(l, c, o);
let pass = 0, fail = 0; const ok = (c, m, x = "") => { if (c) pass++; else { fail++; console.log("  ✗", m, x); } };
const J = JSON.stringify;

// A quest day: m.ok right answers, `done` quests finished.
const quests = (day, okN = 0, extra = {}) => ({ day, m: { ok: okN, game: 0 }, list: [{ tpl: "a_plan", done: false }, { tpl: "b_x", done: false }],
  qdays: [], kept: [], frozen: [], freezes: 1, gold: 0, ...extra });
const path = (day, extra = {}) => ({ day, sessionLen: "regular", newPerDay: 10, deadline: "2027-08-15", extraToday: 0, spotToday: 0,
  plan: day ? { v: 5, day, reviews: 100, leave: 0, target: 150 } : null, lastActiveDay: day, ...extra });

// ── what happened: the web kept 3 days, the phone (3 days old) opened
// today, rolled over on its old copy and a tap stamped it newer ──
const web = { savedAt: 2000, quests: quests("2026-10-10", 81, { kept: ["2026-10-08", "2026-10-09", "2026-10-10"], freezes: 2 }),
  path: path("2026-10-10", { plan: { v: 5, day: "2026-10-10", reviews: 60, leave: 0, target: 60 } }), words: {} };
const phone = { savedAt: 3000, quests: quests("2026-10-11", 0, { kept: ["2026-10-08"], frozen: ["2026-10-09"], freezes: 0 }),
  path: path("2026-10-11", { sessionLen: "long", plan: { v: 5, day: "2026-10-11", reviews: 40, leave: 156, target: 60 } }), words: {} };
let m = merge(phone, web, { localWins: true });
ok(J(m.quests.kept) === J(["2026-10-08", "2026-10-09", "2026-10-10"]), "kept days: both sides'", J(m.quests.kept));
ok(J(m.quests.frozen) === J(["2026-10-09"]), "frozen days: both sides'", J(m.quests.frozen));
ok(m.quests.day === "2026-10-10" && m.quests.freezes === 2, "an untouched new day on a stale copy loses to the day with progress (re-rolled after)", m.quests.day + " " + m.quests.freezes);
ok(m.path.plan.day === "2026-10-10" && m.path.day === "2026-10-10", "… and so does its plan (made from stale words)", J(m.path.plan));
ok(m.path.sessionLen === "long", "path settings: the side that saved last", m.path.sessionLen);
ok(m.path.lastActiveDay === "2026-10-11", "last active day: the later");
// the same, seen from the web's side
m = merge(web, phone, { localWins: false });
ok(m.quests.day === "2026-10-10" && m.path.plan.day === "2026-10-10" && m.quests.kept.length === 3, "same result merged the other way round");

// ── the later day with progress wins (studied offline on the phone) ──
const phoneStudied = { ...phone, quests: quests("2026-10-11", 40, { kept: ["2026-10-08"] }), path: path("2026-10-11", { extraToday: 3 }) };
m = merge(phoneStudied, web, { localWins: true });
ok(m.quests.day === "2026-10-11" && m.quests.m.ok === 40, "a later day with answers is kept", m.quests.day);
ok(m.path.plan.day === "2026-10-11" && m.path.extraToday === 3, "… and its path day too");
ok(m.quests.kept.length === 3, "… while the other side's kept days stay");
m = merge(web, phoneStudied, { localWins: false });
ok(m.quests.day === "2026-10-11", "a later cloud day with answers is kept");

// ── same day: more done wins; a tie — the cloud's ──
const a = { savedAt: 5, quests: quests("2026-10-11", 10), path: path("2026-10-11", { plan: { v: 5, day: "2026-10-11", reviews: 1, target: 10 } }) };
const b = { savedAt: 4, quests: quests("2026-10-11", 30), path: path("2026-10-11", { plan: { v: 5, day: "2026-10-11", reviews: 2, target: 20 } }) };
m = merge(a, b, { localWins: true });
ok(m.quests.m.ok === 30 && m.path.plan.reviews === 2, "same day: the side with more done", m.quests.m.ok);
m = merge(b, a, { localWins: false });
ok(m.quests.m.ok === 30 && m.path.plan.reviews === 2, "same day: the side with more done (local)");
const a0 = { ...a, quests: quests("2026-10-11", 0) }, b0 = { ...b, quests: quests("2026-10-11", 0) };
m = merge(a0, b0, { localWins: true });
ok(m.path.plan.reviews === 2, "same day, nothing done on either: the cloud's plan", J(m.path.plan));
const doneOne = quests("2026-10-11", 0); doneOne.list[1].done = true;
m = merge({ ...a0, quests: doneOne }, b0, { localWins: false });
ok(m.quests.list[1].done === true, "a finished quest counts as progress");

// ── both on old days, nothing today: the later one with progress ──
m = merge({ quests: quests("2026-10-09", 5), path: path("2026-10-09") }, { quests: quests("2026-10-10", 0), path: path("2026-10-10") }, {});
ok(m.quests.day === "2026-10-09", "later day without progress loses to an earlier one with", m.quests.day);
m = merge({ quests: quests("2026-10-09", 0), path: path("2026-10-09") }, { quests: quests("2026-10-10", 0), path: path("2026-10-10") }, {});
ok(m.quests.day === "2026-10-09", "neither has progress: the earlier (re-rolled on merged data)", m.quests.day);

// ── counters riding inside quests still add up ──
m = merge({ quests: quests("2026-10-11", 0, { gold: 15 }) }, { quests: quests("2026-10-10", 9, { gold: 12 }) }, { base: { "quests.gold": 10 } });
ok(m.quests.gold === 17, "quest gold: base + both gains", m.quests.gold);
ok(J(m.quests.qdays) === "[]", "qdays still a union");

// ── a side without quests / path (an old save) ──
m = merge({ words: {} }, web, { localWins: true });
ok(m.quests.kept.length === 3 && m.path.plan.day === "2026-10-10", "a save without quests keeps the other side's");
// ── reset all on one side: its streak days stand ──
m = merge({ ...phone, resetAllAt: 9 }, web, { localWins: true });
ok(J(m.quests.kept) === J(["2026-10-08"]), "a newer reset-all keeps its own days", J(m.quests.kept));

// ── piece by piece against the shared state (3-way) ──
const shared = { savedAt: 100, dailyGoal: 120, prefs: { grandma: false, speak: false },
  games: { world: { stage: 3, dmg: 40 }, pool: "all", daily: { day: "2026-10-08", done: true, completedDates: ["2026-10-08"] } },
  path: path("2026-10-08"), quests: quests("2026-10-08", 90, { freezes: 1, tokens: 2, pending: [], week: { key: "w41", ok: 300 } }) };
const base = ctx.syncScalarsOf(shared);
const C = x => JSON.parse(JSON.stringify(x));
// the web, two days on: boss world, a setting, a chest with a freeze, the week
const web2 = C(shared); web2.savedAt = 2000;
web2.games.world = { stage: 5, dmg: 10 }; web2.prefs.grandma = true; web2.dailyGoal = 150;
web2.quests = quests("2026-10-10", 193, { freezes: 2, tokens: 2, pending: [{ src: "lucky", at: 9 }], week: { key: "w41", ok: 700 }, kept: ["2026-10-09", "2026-10-10"] });
web2.path = path("2026-10-10");
// the phone, opened today on its old copy: day rolled, Long tapped (newest save)
const phone2 = C(shared); phone2.savedAt = 3000;
phone2.quests = quests("2026-10-11", 0, { freezes: 0, frozen: ["2026-10-09"], tokens: 2, pending: [], week: { key: "w41", ok: 300 } });
phone2.path = path("2026-10-11", { sessionLen: "long" });
m = merge(phone2, web2, { localWins: true, base });
ok(m.games.world.stage === 5, "game progress only the web changed: the web's, though the phone saved last", J(m.games.world));
ok(m.prefs.grandma === true && m.dailyGoal === 150, "settings only the web changed: the web's");
ok(m.path.sessionLen === "long", "a setting only the phone changed: the phone's");
ok(m.quests.freezes === 2 && m.quests.pending.length === 1 && m.quests.week.ok === 700, "chests, freezes, the week: the web's (the phone's rollover was stale)", J([m.quests.freezes, m.quests.pending, m.quests.week]));
ok(m.quests.day === "2026-10-10" && m.quests.kept.length === 2, "the day: the web's, to be rolled again");
// the phone studied offline today: its day stays, the web's chest and freeze too
const phone3 = C(phone2); phone3.quests.m.ok = 30; phone3.quests.freezes = 1; phone3.quests.frozen = []; phone3.quests.tokens = 1;
m = merge(phone3, web2, { localWins: true, base });
ok(m.quests.day === "2026-10-11" && m.quests.m.ok === 30, "a day with answers on the phone stays");
ok(m.quests.freezes === 2 && m.quests.pending.length === 1, "… with the freeze and chest the web earned meanwhile", J([m.quests.freezes, m.quests.pending]));
ok(m.quests.tokens === 1, "… and the token the phone spent", m.quests.tokens);
// both changed the same piece: the one that saved last
const webB = C(web2), phoneB = C(phone2); phoneB.games.world = { stage: 4, dmg: 0 };
m = merge(phoneB, webB, { localWins: true, base });
ok(m.games.world.stage === 4, "both changed it: the device that saved last");
// a piece one side removed
const webR = C(web2); delete webR.games.pool;
m = merge(phone2, webR, { localWins: true, base });
ok(m.games.pool === undefined, "a piece only one side removed stays removed");
// no fingerprints in the base (a base from the previous version): as before
const oldBase = Object.fromEntries(Object.entries(base).filter(([k]) => k[0] !== "#"));
m = merge(phone2, web2, { localWins: true, base: oldBase });
ok(m.games.world.stage === 3, "no fingerprints: the device that saved last, as before");
// the cloud is the shared state itself (nothing new there): every local change stands
m = merge(phone3, shared, { localWins: true, base });
ok(m.path.sessionLen === "long" && m.quests.tokens === 1, "nothing new in the cloud: local changes stand");

// The day's usage record (usage-log.js): answers by source (src), the day
// that finished everything it owed (owed0) and the morning's snapshot
// (plan.snap) — one device's count never lost to the other's.
{
  const dayA = { ans: { "path:typed": [10, 8, 0] }, src: { rv: [10, 8], rr: [2, 2] }, plan: { rev: 50, snap: { m: 1300, c: 300, i: 140 } } };
  const dayB = { ans: { "path:typed": [12, 9, 0] }, src: { rv: [12, 9], cell: [4, 3] }, owed0: 1, plan: { rev: 50, snap: { m: 1300, c: 300, i: 140 } } };
  const m = merge({ usage: { days: { "2026-10-24": dayA } } }, { usage: { days: { "2026-10-24": dayB } } }, { localWins: true });
  const d = m.usage.days["2026-10-24"];
  ok(d.src.rv[0] === 12 && d.src.rv[1] === 9 && d.src.rr[1] === 2 && d.src.cell[1] === 3, "usage src: each source kept, the larger count wins", J(d.src));
  ok(d.owed0 === 1, "usage owed0: a day finished on either device stays finished", J(d.owed0));
  ok(d.plan.snap.c === 300 && d.plan.rev === 50, "usage plan snapshot kept", J(d.plan));
}

// The study day when travelling (config.js, THE STUDY DAY): a day with
// anything done on it — even only wrong answers (dayClock.act) — is a begun day;
// the study day's clock goes with the quests' day.
{
  const wed = (act, okN = 0) => ({ savedAt: 3000, quests: quests("2026-11-25", okN),
    path: path("2026-11-25"), dayClock: { day: "2026-11-25", start: 100, act }, words: {} });
  const tue = () => ({ savedAt: 2000, quests: quests("2026-11-24", 3), path: path("2026-11-24"), dayClock: { day: "2026-11-24", start: 50 }, words: {} });
  let m = merge(wed(2), tue(), { localWins: true });
  ok(m.quests.day === "2026-11-25" && m.path.day === "2026-11-25" && m.dayClock.day === "2026-11-25", "only wrong answers on the later day: it's begun, kept (quests, path, clock)", J([m.quests.day, m.path.day, m.dayClock]));
  m = merge(tue(), wed(2), { localWins: false });
  ok(m.quests.day === "2026-11-25" && m.dayClock.day === "2026-11-25", "…from either side", J(m.dayClock));
  m = merge(wed(0), tue(), { localWins: true });
  ok(m.quests.day === "2026-11-24" && m.path.day === "2026-11-24" && m.dayClock.day === "2026-11-24" && m.dayClock.start === 50, "nothing done on the later day: the earlier day and its clock", J([m.quests.day, m.dayClock]));
  m = merge(tue(), wed(0), { localWins: true });
  ok(m.quests.day === "2026-11-24" && m.dayClock.day === "2026-11-24", "…from either side", J(m.dayClock));
  const old = tue(); delete old.dayClock;
  m = merge(old, wed(0), { localWins: true });
  ok(m.quests.day === "2026-11-24" && m.dayClock.day === "2026-11-25", "a side without a clock (older app): the other's kept, the app sets it right", J(m.dayClock));
  const same = wed(0), same2 = wed(9); same.quests.m.ok = 4; same2.quests.m.ok = 2;
  m = merge(same, same2, { localWins: false });
  ok(m.quests.m.ok === 4, "the same day: still the one with more done (act doesn't change that)", J(m.quests.m));
  ok(m.dayClock.day === "2026-11-25" && m.dayClock.act === 9, "…and what either device did on it counts", J(m.dayClock));
}

// A day's plan in the usage history is one plan's (syncPickDayPlans):
// a phone back from the background drew a plan from its old copy (673
// "overdue") while the web's plan of the morning saw 13.
{
  const D = "2026-11-19";
  const day = (plan, brk) => ({ min: 10, q: [0, 0, 0, 0], plan, ...(brk ? { brk } : {}) });
  const st = (savedAt, p, u, okN = 5) => ({ savedAt, quests: quests(D, okN), path: path(D, { plan: p }), usage: { days: { [D]: u } }, words: {} });
  const webPlan = { v: 5, day: D, at: 1000, reviews: 40, leave: 0, target: 100 };
  const phonePlan = { v: 5, day: D, at: 2000, reviews: 40, leave: 600, target: 270, pre: 1 };
  const webU = day({ due: 26, od: 13, mk: 1000, rev: 40, tgt: 100 }, { am: "none", now: "none", od: 13, mk: 1000 });
  const phoneU = day({ due: 686, od: 673, mk: 2000, pre: 1, rev: 176, tgt: 270 }, { am: "slowed", now: "slowed", od: 673, mk: 2000 });
  // the phone's copy hadn't synced: the web's plan is the one kept
  let m = merge(st(3000, phonePlan, phoneU), st(2000, webPlan, webU), { localWins: true });
  let u = m.usage.days[D];
  ok(u.plan.od === 13 && u.plan.due === 26 && u.plan.tgt === 100 && u.plan.mk === 1000, "usage plan: the synced copy's plan, whole (not the higher of each number)", J(u.plan));
  ok(u.brk && u.brk.od === 13 && u.brk.am === "none", "usage brake: the reading that goes with that plan", J(u.brk));
  m = merge(st(2000, webPlan, webU), st(3000, phonePlan, phoneU), { localWins: false });
  ok(m.usage.days[D].plan.od === 13, "…merged the other way round too", J(m.usage.days[D].plan));
  // neither unsynced: the plan in force today, else the later one
  const p2 = { ...phonePlan }; delete p2.pre;
  const u2 = day({ ...phoneU.plan }); delete u2.plan.pre;
  m = merge(st(3000, p2, u2, 9), st(2000, webPlan, webU), { localWins: true });
  ok(m.path.plan.at === 2000 && m.usage.days[D].plan.mk === 2000, "usage plan: the plan in force", J([m.path.plan.at, m.usage.days[D].plan]));
  ok(!m.usage.days[D].brk, "usage brake: another plan's reading is dropped", J(m.usage.days[D].brk));
  m = merge({ ...st(3000, null, u2), path: path("2026-11-20") }, st(2000, null, webU), { localWins: true });
  ok(m.usage.days[D].plan.mk === 2000, "usage plan: a past day — the later plan", J(m.usage.days[D].plan));
  // the same plan on both: unsynced only while both say so
  const same = day({ ...webU.plan, pre: 1, due: 30 });
  m = merge(st(3000, webPlan, same), st(2000, webPlan, webU), { localWins: true });
  ok(!m.usage.days[D].plan.pre && m.usage.days[D].plan.due === 30, "usage plan: the same plan on both — numbers merged as before, the unsynced mark only if both have it", J(m.usage.days[D].plan));
  // older entries without mk: as before (the higher of each)
  const oldA = day({ due: 50, od: 5 }), oldB = day({ due: 60, od: 2 });
  m = merge(st(3000, webPlan, oldA), st(2000, webPlan, oldB), { localWins: true });
  ok(m.usage.days[D].plan.due === 60 && m.usage.days[D].plan.od === 5, "usage plan: entries from before mk merge as before", J(m.usage.days[D].plan));
}

// ── the voice log (audio.js): flags ⚑ and phrases without a recording,
// copied out on one device → gone everywhere; nothing anyone wrote lost ──
{
  const VL = ctx.syncMergeVoiceLog;
  const id = (at, who = "x") => at.toString(36).padStart(9, "0") + "-" + who;
  // a flag made by these flaggings: [at, note?] …
  const fl = (t, ...evs) => {
    const f = { t, at: Math.max(...evs.map(e => e[0])), v: "p1", ids: [], ns: [] };
    evs.forEach(([at, n, who]) => { f.ids.push(id(at, who)); if (n) f.ns.push({ n, id: id(at, who) }); });
    return f;
  };
  const mi = (t, at, who) => ({ t, at, ids: [id(at, who)] });
  const copyOf = log => ({ flags: [], misses: [], done: [...log.flags, ...log.misses].flatMap(e => e.ids) });
  const texts = l => l.map(e => e.t).join(",");
  const notes = f => f.ns.map(x => x.n).join(" / ");
  const E = { flags: [], misses: [], done: [] };
  // the phone flagged A and noted X; the web flagged B and noted Y
  const phone = { ...E, flags: [fl("A", [100, "accent"])], misses: [mi("X", 110)] };
  const web = { ...E, flags: [fl("B", [105])], misses: [mi("Y", 90)] };
  let v = VL(phone, web);
  ok(texts(v.flags) === "A,B" && texts(v.misses) === "Y,X", "both devices' entries, by time", J(v));
  ok(J(VL(v, null)) === J(v) && J(VL(v, v)) === J(v) && J(VL(web, phone)) === J(v), "canonical: same result either way round, merging with itself or nothing changes nothing");
  // the web (holding everything) copies the log out
  const copied = copyOf(v);
  v = VL(phone, copied);
  ok(!v.flags.length && !v.misses.length, "copied on one device: the other's old copies of those entries are dropped", J(v));
  ok(v.done.length === 4, "…and it learns what was copied (4 ids)", J(v.done));
  // meanwhile the phone flagged A again, with a new note — at a time EARLIER
  // than the copy's entries (its clock runs behind): still kept, it's new
  const phone2 = { ...E, flags: [{ ...fl("A", [100, "accent"], [95, "still French", "p"]), ov: [id(100)] }], misses: [mi("X", 110), mi("Z", 50, "p")] };
  v = VL(phone2, copied);
  ok(texts(v.flags) === "A" && notes(v.flags[0]) === "still French", "a phrase flagged again after the copy stays — whatever its device's clock says", J(v.flags));
  ok(texts(v.misses) === "Z", "a new miss stays (even dated before the copy); the copied one doesn't", J(v.misses));
  // a stale device that never saw the copy merges in later: still gone
  v = VL(VL(phone2, copied), { ...E, flags: [fl("A", [100, "accent"]), fl("B", [105])], misses: [mi("X", 110), mi("Y", 90)] });
  ok(texts(v.flags) === "A" && notes(v.flags[0]) === "still French" && texts(v.misses) === "Z", "a third, stale copy brings nothing back (not even the note edited away)", J(v));
  // NO LOSS — the same phrase flagged on two devices before either synced
  v = VL({ ...E, flags: [fl("C", [200, "cut off", "p"])] }, { ...E, flags: [fl("C", [250, "wrong word", "w"])] });
  ok(v.flags.length === 1 && v.flags[0].at === 250 && notes(v.flags[0]) === "cut off / wrong word", "one flag per phrase, with both devices' notes", J(v.flags));
  v = VL({ ...E, flags: [fl("C", [200, "cut off", "p"])] }, { ...E, flags: [fl("C", [250, "", "w"])] });
  ok(notes(v.flags[0]) === "cut off", "…a flag without a note doesn't wipe the other's", J(v.flags));
  // NO LOSS — a copy that didn't hold a flagging never drops it: the web
  // copied C ("wrong word"); the phone, not synced yet, had flagged C earlier
  const webC = { ...E, flags: [fl("C", [250, "wrong word", "w"])] };
  v = VL({ ...E, flags: [fl("C", [200, "cut off", "p"])] }, copyOf(webC));
  ok(texts(v.flags) === "C" && notes(v.flags[0]) === "cut off", "an older flag the copy never had stays, with its note", J(v.flags));
  v = VL({ ...E, flags: [fl("C", [200, "", "p"])] }, copyOf(webC));
  ok(texts(v.flags) === "C", "…even one without a note (it was flagged on its own)", J(v.flags));
  v = VL(v, copyOf(v));
  ok(!v.flags.length, "…and once a copy has it, it goes", J(v));
  // a note edited away on one device stays away; one it never saw stays
  const edited = { ...E, flags: [{ ...fl("D", [300, "cut", "w"], [400, "better: cut", "w"]), ov: [id(300, "w")] }] };
  v = VL(edited, { ...E, flags: [fl("D", [300, "cut", "w"])] });
  ok(notes(v.flags[0]) === "better: cut", "an edit replaces the notes it had, on every device", J(v.flags));
  v = VL(edited, { ...E, flags: [fl("D", [300, "cut", "w"], [500, "cut", "p"])] });
  ok(notes(v.flags[0]) === "better: cut / cut", "…but the same words written again (a new flagging) are kept", J(v.flags));
  v = VL(edited, { ...E, flags: [fl("D", [350, "too fast", "p"])] });
  ok(notes(v.flags[0]) === "too fast / better: cut", "…and a note the editing device never saw is kept", J(v.flags));
  v = VL({ ...E, misses: [mi("X", 50, "p")] }, { ...E, misses: [mi("X", 40, "w")] });
  ok(v.misses.length === 1 && v.misses[0].at === 40 && v.misses[0].ids.length === 2, "one miss per phrase: the first time noted, every noting's id", J(v.misses));
  v = VL(v, { ...E, done: [id(40, "w")] });
  ok(v.misses.length === 1, "…it goes only when a copy held every noting", J(v.misses));
  // the shapes from before ids (the first synced shape) still read, the same on every device
  const before = { flags: [{ t: "E", n: "old shape", at: 7 }], misses: [{ t: "Q", at: 3 }], done: [] };
  v = VL(before, null);
  ok(notes(v.flags[0]) === "old shape" && v.flags[0].ids.length === 1 && v.misses[0].ids.length === 1, "an entry from before ids gets one (and keeps its note)", J(v));
  ok(J(VL(before, before)) === J(v) && J(VL(v, before)) === J(v), "…the same id on every device: no duplicates");
  // bad entries are dropped
  v = VL({ flags: [{ t: "", at: 1 }, null, { n: "x" }, fl("ok", [5])], misses: ["str", { t: "  ", at: 3 }], done: [{ k: "z" }, 7, ""] }, undefined);
  ok(texts(v.flags) === "ok" && !v.misses.length && !v.done.length, "malformed entries are dropped", J(v));
  // the size bound: far beyond a real log, oldest first
  const big = { ...E, misses: Array.from({ length: 1200 }, (_, i) => mi("Ein ziemlich langer Beispielsatz, der im Paket noch keine Aufnahme hat, Nummer " + i + ".", i + 1)) };
  v = VL(big, null);
  ok(v.misses.length === 1200, "1,200 long phrases: all kept", v.misses.length);
  ok(ctx.syncVoiceLogFill(v) < 0.6, `…and Settings doesn't ask for a copy yet (${Math.round(ctx.syncVoiceLogFill(v) * 100)} % full)`);
  const huge = { ...E, misses: Array.from({ length: 4000 }, (_, i) => mi("x".repeat(90) + i, i + 1)) };
  v = VL(huge, null);
  ok(v.misses.length < 4000 && v.misses[0].at > 1 && v.misses[v.misses.length - 1].at === 4000 && J(v).length < 320000, `past the bound (a Firestore doc is 1 MB): the oldest go first (${v.misses.length} kept)`);
  // inside a whole-state merge: its own rule, never the 3-way pieces
  const base = ctx.syncScalarsOf({ voiceLog: E });
  m = merge({ savedAt: 5, words: {}, voiceLog: phone }, { savedAt: 9, words: {}, voiceLog: web }, { base, localWins: false });
  ok(texts(m.voiceLog.flags) === "A,B" && texts(m.voiceLog.misses) === "Y,X", "mergeStates: both sides' voice logs", J(m.voiceLog));
  m = merge({ savedAt: 5, words: {}, voiceLog: phone }, { savedAt: 9, words: {} }, { localWins: false });
  ok(texts(m.voiceLog.flags) === "A", "mergeStates: a side without a log (older app) loses nothing", J(m.voiceLog));
  m = merge({ savedAt: 5, words: {} }, { savedAt: 9, words: {} }, {});
  ok(!("voiceLog" in m), "mergeStates: no log on either side — none made up");
}

// ── 🧊 the freezes' ledger (quests.js fzLedger): per entry — where the
// replay starts on each device, and both devices' freezes received ──
{
  const sh = { savedAt: 1, quests: quests("2026-11-30", 5, { fz: { mig: { "m:2026-11-20": 1 }, got: {} } }), words: {} };
  const ph = C(sh); ph.savedAt = 3; ph.quests.fz.got.c1 = "2026-11-28";
  const lp = C(sh); lp.savedAt = 4; lp.quests.fz.got.c2 = "2026-11-29"; lp.quests.fz.mig["m:2026-11-29"] = 0;
  for (const [l, c] of [[ph, lp], [lp, ph]]) {
    const z = merge(l, c, { base: ctx.syncScalarsOf(sh) }).quests.fz;
    ok(J(z.got) === J({ c1: "2026-11-28", c2: "2026-11-29" }) || J(z.got) === J({ c2: "2026-11-29", c1: "2026-11-28" }), "ledger: both devices' freezes received", J(z.got));
    ok(z.mig["m:2026-11-20"] === 1 && z.mig["m:2026-11-29"] === 0, "ledger: both starts kept (the replay takes the earliest)", J(z.mig));
  }
}
// ── ✍️ the writing journal: a text deleted in the Hub (x) stays deleted,
// its words gone — whichever side still has them, in either order ──
{
  const wr = (...es) => ({ savedAt: 1, words: {}, writing: { 2026: es } });
  const live = { id: "w1", d: "2026-12-01", p: "w.me", t: "asdf asdf", w: 2 };
  const tomb = { id: "w1", d: "2026-12-01", p: "w.me", t: "", w: 0, x: "2026-12-05" };
  const other = { id: "w2", d: "2026-12-02", p: "w.day", t: "Ich bin hier.", w: 3, c: "2026-12-03" };
  for (const [l, c] of [[wr(live, other), wr(tomb)], [wr(tomb), wr(live, other)]]) {
    const out = merge(l, c).writing[2026];
    const w1 = out.find(e => e.id === "w1");
    ok(w1 && w1.x === "2026-12-05" && w1.t === "" && w1.w === 0, "writing: a deleted text stays deleted, no words", J(w1));
    ok(J(out.find(e => e.id === "w2")) === J(other), "writing: the other texts as they were", J(out));
  }
  // an older copy that wrote the words back over the tombstone (it keeps x): wiped again
  const back = merge(wr({ ...tomb, t: "asdf asdf", w: 2 }), wr(live)).writing[2026][0];
  ok(back.x && back.t === "" && back.w === 0, "writing: words an old copy put back are wiped", J(back));
  // ticks still merge as before
  const tick = merge(wr({ ...live, c: "2026-12-04" }), wr(live)).writing[2026][0];
  ok(tick.c === "2026-12-04" && !("x" in tick) && tick.t === "asdf asdf", "writing: a tick merges; no x appears", J(tick));
}
// ── a word's days recalled unaided (ws.td): both devices' days, once each, sorted, the last 6 ──
{
  const w1 = { st: 2, correct: 3, wrong: 1, lastAnsweredAt: 5000, td: ["2026-12-10", "2026-12-12"] };
  const w2 = { st: 2, correct: 2, wrong: 1, lastAnsweredAt: 4000, td: ["2026-12-11", "2026-12-12"] };
  const mm = merge({ savedAt: 2, words: { a1_1: w1 } }, { savedAt: 1, words: { a1_1: w2 } }, { localWins: true });
  ok(J(mm.words.a1_1.td) === J(["2026-12-10", "2026-12-11", "2026-12-12"]), "recall days: both sides', once each", J(mm.words.a1_1.td));
}
// ── a word asked reversed (ws.rv: right / wrong that way): the higher of each; whose turn it is (ws.dr) and
// the way its repair asks (ws.fx) go with the last answer ──
{
  const w1 = { st: 4, correct: 9, wrong: 1, lastAnsweredAt: 5000, rv: [2, 0], dr: -1 };
  const w2 = { st: 4, correct: 8, wrong: 2, lastAnsweredAt: 4000, rv: [1, 1], dr: 2, fx: "rv", lrn: 1 };
  for (const [l, c] of [[w1, w2], [w2, w1]]) {
    const m = merge({ savedAt: 2, words: { a1_1: l } }, { savedAt: 1, words: { a1_1: c } }, { localWins: true }).words.a1_1;
    ok(J(m.rv) === "[2,1]" && m.dr === -1 && !m.fx, "asked reversed: both sides' counts, the last answer's turn", J(m));
  }
  const old = merge({ savedAt: 2, words: { a1_1: { st: 4, correct: 9, wrong: 1, lastAnsweredAt: 5000 } } }, { savedAt: 1, words: { a1_1: w2 } }, { localWins: true }).words.a1_1;
  ok(J(old.rv) === "[1,1]" && !("dr" in old), "…and with a device that never asked it reversed", J(old));
}
// ── 📖 Read and listen (S.course.rd): the best of both devices; no key where nobody used it ──
{
  const co = rd => ({ course: { v: 1, sec: {}, ...(rd ? { rd } : {}) } });
  const x = merge({ savedAt: 2, words: {}, ...co({ "rd.a": { n: 2, b: 3, t: 5, d: "2027-01-02" } }) }, { savedAt: 1, words: {}, ...co({ "rd.a": { n: 1, b: 4, t: 5, d: "2027-01-05" }, "m:2027-01-a:read": { r: 4, t: 5 } }) }, { localWins: true }).course.rd;
  ok(J(x["rd.a"]) === J({ n: 2, b: 4, t: 5, d: "2027-01-05" }) && x["m:2027-01-a:read"].r === 4, "texts read: the best of both", J(x));
  ok(merge({ savedAt: 1, words: {}, ...co() }, { savedAt: 2, words: {}, ...co({ "rd.a": { n: 1, b: 4, t: 5, d: "2027-01-05" } }) }, { localWins: true }).course.rd["rd.a"].b === 4, "read on the other device only: kept");
  ok(!("rd" in merge({ savedAt: 1, words: {}, ...co() }, { savedAt: 2, words: {}, ...co() }, { localWins: true }).course), "nobody opened it: no key");
}
console.log(`merge: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
