// 🧊 Freezes across two devices (js/quests.js, THE LEDGER). What happened
// on 2026-11-30: 43 answers on the phone, on to 69 on the laptop, the
// streak safe — and a freeze gone. The laptop opened on a copy from two
// days before and rolled the day over before the cloud's copy arrived: it
// saw yesterday (studied on the phone) as missed and spent a freeze on it,
// and the sync kept the laptop's count. Now the days a freeze covers and
// how many you hold are replayed from the ledger and the studied days, so
// the merged copy works them out again. Also: chests on both devices
// before they sync, the cap, and the 2026-11-30 freeze given back once.
//
import { openApp } from "../verb-track/browser.mjs";
const { browser, page, errors } = await openApp();
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, JSON.stringify(x)); } };

const r = await page.evaluate(() => {
  const T = todayISO(), D = n => addDays(T, n);
  const C = o => JSON.parse(JSON.stringify(o));
  const run = st => { S = st; migrate(); questEnsureToday(); return { f: S.quests.freezes, frozen: S.quests.frozen.slice(), streak: questStreak(D(-1)) }; };
  const quests = (day, okN, kept, extra = {}) => Object.assign(C(S.quests), { day, m: Object.assign(freshQuestCounters(), { ok: okN }), dayDone: false,
    qdays: [], kept, frozen: [], refunded: [], freezes: 1, fz: { mig: { ["m:" + D(-10)]: 1 }, got: {} } }, extra);
  const streak = [D(-10), D(-9), D(-8), D(-7), D(-6), D(-5), D(-4), D(-3), D(-2)];
  // the last copy both shared: two days ago
  const base = C(S); base.quests = quests(D(-2), 120, streak.slice());
  // the phone: yesterday studied, today 43 right answers, synced
  const phone = C(base); phone.quests = quests(T, 43, [...streak, D(-1)]); phone.savedAt = 3000;
  // the laptop opens on the old copy: yesterday looks missed
  const laptopOpen = run(C(base));
  const laptop = C(S); laptop.savedAt = 3100;
  // …then the cloud's copy arrives
  S = mergeStates(laptop, phone, { base: syncScalarsOf(base), localWins: true }); migrate(); questEnsureToday();
  const merged = { f: S.quests.freezes, frozen: S.quests.frozen.slice(), ok: S.quests.m.ok, streak: questStreak(D(-1)) };
  const shared = C(S);
  // the phone gets that back, from its own copy: the same
  S = mergeStates(C(phone), C(shared), { base: syncScalarsOf(base) }); migrate(); questEnsureToday();
  const phoneAfter = { f: S.quests.freezes, frozen: S.quests.frozen.slice() };
  // a day nobody studied (yesterday) with the streak running: it takes the freeze
  const missed = run(Object.assign(C(base), { quests: quests(T, 0, streak.slice()) }));
  // two missed days and one freeze: the first is covered, the streak breaks on the second
  const two = run(Object.assign(C(base), { quests: quests(T, 0, streak.slice(0, -1)) }));
  // a chest on each device before they sync, from 1: both freezes count; never past the cap
  const one = Object.assign(C(base), { quests: quests(T, 5, [...streak, D(-1)]) });
  run(C(one)); fzReceive(); const p1s = C(S);
  run(C(one)); fzReceive(); const p2s = C(S);
  S = mergeStates(p1s, p2s, { base: syncScalarsOf(one) }); migrate(); questEnsureToday();
  const chests = S.quests.freezes;
  fzLedger().got.extra = T; questEnsureToday();
  const capped = S.quests.freezes;
  const full = fzReceive();
  return { T, y: D(-1), y2: D(-2), laptopOpen, merged, phoneAfter, missed, two, chests, capped, full, cap: FREEZE_CAP };
});

ok(r.laptopOpen.f === 0 && r.laptopOpen.frozen.includes(r.y), "the laptop, alone on its old copy: yesterday takes the freeze (it can't know better)", r.laptopOpen);
ok(r.merged.f === 1 && !r.merged.frozen.includes(r.y) && r.merged.ok === 43, "once the phone's copy is in: the freeze is back, yesterday counted as studied", r.merged);
ok(r.merged.streak === 10, "…the streak runs through yesterday", r.merged.streak);
ok(r.phoneAfter.f === 1 && !r.phoneAfter.frozen.includes(r.y), "the phone, merging that in: the same (never paid twice)", r.phoneAfter);
ok(r.missed.f === 0 && r.missed.frozen.includes(r.y) && r.missed.streak === 10, "a day nobody studied takes the freeze, the streak goes on", r.missed);
ok(r.two.f === 0 && r.two.frozen.includes(r.y2) && !r.two.frozen.includes(r.y), "two missed days, one freeze: the first is covered, the second breaks", r.two);
ok(r.chests === 2, "a chest on each device before they sync: both freezes count", r.chests);
ok(r.capped === r.cap && r.full === false, "never past the cap; a chest at the cap gives XP", [r.capped, r.full]);

// ── the freeze lost on 2026-11-30, given back once (quests.js questFreezeGift) ──
const g = await page.evaluate(() => {
  const C = o => JSON.parse(JSON.stringify(o));
  // (the gift ends on 31 Jan 2027: these copies live on the 13th)
  const day = window.todayISO; window.todayISO = () => "2027-01-13";
  // this learner's copy as it is (no ledger yet): no freeze left, the 29th
  // (or another day) frozen by the laptop
  const mine = (frozen, extra = {}) => { const st = C(S); st.loginDates = ["2026-09-27", "2026-11-30"];
    st.quests = Object.assign(C(S.quests), { fz: undefined, freezes: 0, frozen, refunded: [],
      kept: ["2026-11-24", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30"] }, extra); return st; };
  const run = st => { S = st; migrate(); questEnsureToday(); return { f: S.quests.freezes, frozen: S.quests.frozen.slice() }; };
  const a = run(mine(["2026-11-25", "2026-11-29"]));
  const b = run(mine(["2026-11-25"]));
  const bAgain = run(C(S));
  // the gift on both devices before they sync: still one
  const base = mine(["2026-11-25"]);
  const p = run(C(base)) && C(S), l = run(C(base)) && C(S);
  S = mergeStates(p, l, { base: syncScalarsOf(base) }); migrate(); questEnsureToday();
  const both = S.quests.freezes;
  // someone else (no 2026-09-27): nothing
  const other = run(Object.assign(mine(["2026-11-25"]), { loginDates: ["2026-11-30"] }));
  window.todayISO = day;
  return { a, b, bAgain, both, other };
});
ok(g.a.f === 1 && g.a.frozen.includes("2026-11-25"), "lost freeze: given back (the days covered before stay covered)", g.a);
ok(g.b.f === 1 && g.bAgain.f === 1, "…once, however often the app opens", [g.b, g.bAgain]);
ok(g.both === 1, "…on two devices before they sync: still one", g.both);
ok(g.other.f === 0, "…and only for this learner", g.other);
ok(!errors.length, "no errors", errors.slice(0, 3));
await browser.close();
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
