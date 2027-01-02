// The day and the dice of a test run — the same in this process and, through
// browser.mjs, in every page it opens — so a red check can be played again
// exactly as it was.
//
//   TEST_DATE=2027-03-28   the day the run believes it is (default: below);
//                          with an hour too if it matters (2027-03-28T22:30);
//                          TEST_DATE=real: now
//   TEST_SEED=7            the dice (default 1); TEST_SEED=random: new ones,
//                          printed by check-all with the command to replay them
//
// The clock starts at 10:00 (or that hour) on that day when the script starts, and runs on
// from there. A script that sets its own clock (page.clock…) or its own dice
// keeps them. import "../lib/time.mjs" is enough; check-all gives it to every
// check (also those without a browser).
import vm from "node:vm";
const DAY = "2027-01-13"; // (an ordinary Wednesday; the nightly run on GitHub goes through the other days)
export const TEST_DATE = process.env.TEST_DATE || DAY;
export const TEST_SEED = process.env.TEST_SEED === "random" ? Math.floor(Math.random() * 1e6) : +(process.env.TEST_SEED || 1);
if (TEST_DATE !== "real" && !/^\d{4}-\d\d-\d\d(T\d\d:\d\d)?$/.test(TEST_DATE)) { console.error('TEST_DATE takes YYYY-MM-DD, YYYY-MM-DDTHH:MM or "real"'); process.exit(2); }
// How far this run's clock is from the real one (ms).
export const OFFSET = globalThis.__testOffset ?? (TEST_DATE === "real" ? 0 : Date.parse(TEST_DATE + (TEST_DATE.includes("T") ? ":00" : "T10:00:00")) - Date.now());

// Runs as it is in a page too (browser.mjs), so nothing from outside in here.
export function setDayAndDice([off, seed]) {
  const R = Date;
  if (off) globalThis.Date = class Date extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
  // (a page loaded again rolls on with other dice: the tab's name remembers how many times)
  if (typeof window !== "undefined") { const n = +(/^dice:(\d+)$/.exec(window.name) || [])[1] || 0; window.name = "dice:" + (n + 1); seed += n * 7919; }
  // (mulberry32)
  let a = seed >>> 0;
  Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
if (globalThis.__testOffset === undefined) {
  globalThis.__testOffset = OFFSET; setDayAndDice([OFFSET, TEST_SEED]);
  // The app's files loaded without a browser run in a world of their own (node:vm), with
  // its own Date and dice: the same day and the same dice there, unless the test gives it others.
  const own = (c, k) => Object.prototype.hasOwnProperty.call(c, k);
  const was = vm.createContext;
  vm.createContext = (c = {}, ...a) => {
    const date = !own(c, "Date"), dice = !own(c, "Math"), ctx = was(c, ...a);
    if (dice) vm.runInContext("(r => { Math.random = r; })", ctx)(() => Math.random());
    if (date && OFFSET) vm.runInContext("(off => { const R = Date; globalThis.Date = class Date extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } }; })", ctx)(OFFSET);
    return ctx;
  };
}

// check-all --map: the app's functions this process itself ran (the checks without a browser).
if (process.env.COVER && !globalThis.__cover) {
  globalThis.__cover = true;
  const { Session } = await import("node:inspector"), fs = await import("node:fs"), s = new Session();
  s.connect(); s.post("Profiler.enable"); s.post("Profiler.startPreciseCoverage", { callCount: true, detailed: false });
  process.on("exit", () => s.post("Profiler.takePreciseCoverage", (e, r) => {
    const fns = new Set();
    (r ? r.result : []).filter(x => x.url && !/^(node:|file:)/.test(x.url)).forEach(x => x.functions.forEach(f => { if (f.functionName && f.ranges[0].count) fns.add(f.functionName); }));
    fs.appendFileSync(process.env.COVER, [...fns].join("\n") + "\n");
  }));
}
