// A 🧊 freeze a stale device spends on a day another device studied
// (js/quests.js questRefundWasted). The laptop opens on a copy from two
// days ago and rolls the day over before the cloud's copy arrives: it
// sees yesterday (studied on the phone) as missed and spends a freeze on
// it. The phone had already started today, so both copies are on the
// same day and the merge keeps the laptop's freeze count, with yesterday
// both kept and frozen. What happened on 2026-11-30: 43 answers on the
// phone, on to 69 on the laptop, the streak safe, the freeze gone.
// Serve the repo (node run-suite.mjs t-freeze-sync.mjs does).
import { openApp } from "../verb-track/browser.mjs";
const { browser, page, errors } = await openApp();
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, JSON.stringify(x)); } };

const r = await page.evaluate(() => {
  const T = todayISO(), D = n => addDays(T, n);
  const C = o => JSON.parse(JSON.stringify(o));
  const quests = (day, okN, extra) => Object.assign(C(S.quests), { day, m: Object.assign(freshQuestCounters(), { ok: okN }), dayDone: false,
    qdays: [], kept: [], frozen: [], refunded: [], freezes: 1, fz: undefined }, extra);
  const streakDays = [D(-6), D(-5), D(-4), D(-3), D(-2)];
  // the state both devices last shared: two days ago, one freeze
  const base = C(S); base.quests = quests(D(-2), 120, { kept: streakDays.slice() });
  // the phone: yesterday kept, today 43 right answers, synced
  const phone = C(base); phone.quests = quests(T, 43, { kept: [...streakDays, D(-1)] }); phone.savedAt = 3000;
  // the laptop: the old copy rolled over at load — yesterday took the freeze
  const laptop = C(base); laptop.quests = quests(T, 0, { kept: streakDays.slice(), frozen: [D(-1)], freezes: 0 }); laptop.savedAt = 3100;
  const merged = mergeStates(laptop, phone, { base: syncScalarsOf(base), localWins: true });
  const before = { freezes: merged.quests.freezes, frozen: merged.quests.frozen.slice(), ok: merged.quests.m.ok };
  const shared = C(merged); // what the cloud and the phone now hold
  S = merged; migrate(); questEnsureToday();
  const after = { freezes: S.quests.freezes, frozen: S.quests.frozen.slice(), refunded: S.quests.refunded.slice(), streak: questStreak(D(-1)),
    log: _usageLog().filter(e => e.e === "freeze_refund").map(e => e.d) };
  // the phone, still on the merged copy (yesterday frozen), merges the
  // laptop's refund in: the union brings the day back, the freeze isn't
  // paid twice — on either device
  const again = mergeStates(C(shared), C(S), { base: syncScalarsOf(shared), localWins: false });
  S = again; migrate(); questEnsureToday();
  const twice = { freezes: S.quests.freezes, frozen: S.quests.frozen.slice() };
  // a day really missed keeps its freeze (spent on it, the way a rollover does)
  fzLedger().sp[D(-8)] = 1; questEnsureToday();
  const missed = { freezes: S.quests.freezes, frozen: S.quests.frozen.slice() };
  // a chest on each device before they sync, from 1: both freezes count;
  // and never past the cap
  fzReceive();
  const one = C(S);
  const p1 = C(one); S = p1; migrate(); fzReceive(); const p1s = C(S);
  const p2 = C(one); S = p2; migrate(); fzReceive(); const p2s = C(S);
  S = mergeStates(p1s, p2s, { base: syncScalarsOf(one), localWins: false }); migrate(); questEnsureToday();
  const two = S.quests.freezes;
    S = mergeStates(p1s, C(p2s), { base: syncScalarsOf(one) }); migrate(); fzLedger().got.extra = 1; questEnsureToday();
  const capped = S.quests.freezes;
  const chests = { one: one.quests.freezes, two };
  return { T, y: D(-1), m8: D(-8), before, after, twice, missed, capped, chests, cap: FREEZE_CAP };
});

ok(r.before.freezes === 0 && r.before.frozen.includes(r.y) && r.before.ok === 43, "merged: the phone's day, the laptop's spent freeze on a kept day (the bug's state)", r.before);
ok(r.after.freezes === 1 && !r.after.frozen.includes(r.y) && r.after.refunded.includes(r.y), "the next day check gives the freeze back", r.after);
ok(r.after.streak >= 6, "the streak still runs through yesterday (it was kept)", r.after.streak);
ok(r.after.log.includes(r.y), "the refund is in the usage log", r.after.log);
ok(r.twice.freezes === 1, "a sync bringing the frozen day back doesn't pay it twice", r.twice);
ok(r.missed.freezes === 0 && r.missed.frozen.includes(r.m8), "a freeze on a day nobody studied stays spent", r.missed);
ok(r.chests.one === 1 && r.chests.two === 2, "a chest on each device before they sync: both freezes count", r.chests);
ok(r.capped === r.cap, "never past the cap", r.capped);
ok(!errors.length, "no errors", errors.slice(0, 3));
// ── the freeze lost on 2026-11-30, given back once (quests.js questFreezeGift) ──
const g = await page.evaluate(() => {
  const C = o => JSON.parse(JSON.stringify(o));
  const mine = (frozen, extra = {}) => { const st = C(S); st.loginDates = ["2026-09-27", "2026-11-30"];
    st.quests = Object.assign(C(S.quests), { fz: undefined, freezes: 0, frozen, refunded: [],
      kept: ["2026-11-24", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30"] }, extra); return st; };
  const run = st => { S = st; migrate(); questEnsureToday(); return { f: S.quests.freezes, frozen: S.quests.frozen.slice() }; };
  // the waste is still on the books (29th frozen and kept): it comes back — once, not twice
  const a = run(mine(["2026-11-25", "2026-11-29"]));
  // it isn't (the freeze count alone went down): the gift
  const b = run(mine(["2026-11-25"]));
  const bAgain = run(C(S));
  // the gift on both devices before they sync: still one
  const base = mine(["2026-11-25"]);
  const p = run(C(base)) && C(S), l = run(C(base)) && C(S);
  S = mergeStates(p, l, { base: syncScalarsOf(base) }); migrate(); questEnsureToday();
  const both = S.quests.freezes;
  // someone else (no 2026-09-27), or the French app: nothing
  const other = run(Object.assign(mine(["2026-11-25"]), { loginDates: ["2026-11-30"] }));
  return { a, b, bAgain, both, other };
});
ok(g.a.f === 1 && !g.a.frozen.includes("2026-11-29") && g.a.frozen.includes("2026-11-25"), "lost freeze: the 29th's waste comes back (and only that)", g.a);
ok(g.b.f === 1 && g.bAgain.f === 1, "lost freeze, nothing on the books: given back once", [g.b, g.bAgain]);
ok(g.both === 1, "…on two devices before they sync: still one", g.both);
ok(g.other.f === 0, "…and only for this learner", g.other);
await browser.close();
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
