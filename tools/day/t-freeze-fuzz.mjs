// 🧊 Freezes across two devices, at random (js/quests.js questCloseDay /
// questRefundWasted, js/sync-merge.js). Two real copies of the app (each
// with its own storage and usage log, like a phone and a laptop) share one
// cloud copy. Over two to three weeks, every day each device may open, may
// study (the day kept), may sync before and after, or stay offline for
// days — opening on an old copy rolls the day over before the cloud's copy
// arrives, which is how a freeze was spent on a studied day on 2026-11-30.
// At the end both open, sync until they agree, and are checked against one
// device that saw everything: the same freezes left, the same streak, no
// day both counted and frozen, both devices alike.
//   node t-freeze-fuzz.mjs              SEED=7 RUNS=200 node t-freeze-fuzz.mjs
//   EARN=1 …  a chest may also hand out a freeze on a device
//   LONG=1 …  130–170 days
// Needs playwright-core: `npm install` once in tools/audio/tests.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { serveRepo } from "./serve.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, "../audio/tests/package.json"));
const { chromium } = require("playwright-core");
const PORT = +(process.env.PORT || 8782);
const BASE = `http://127.0.0.1:${PORT}`;
const RUNS = +(process.env.RUNS || 60), SEED0 = +(process.env.SEED || 1), EARN = process.env.EARN === "1", LONG = process.env.LONG === "1";
const server = await serveRepo(PORT);
function chrome() {
  const root = process.env.PLAYWRIGHT_BROWSERS_PATH || "/opt/pw-browsers";
  for (const d of fs.readdirSync(root).filter(d => d.startsWith("chromium-")).sort().reverse()) {
    const p = path.join(root, d, "chrome-linux", "chrome");
    if (fs.existsSync(p)) return p;
  }
}
const browser = await chromium.launch({ executablePath: chrome(), args: ["--no-sandbox"] });
const profileSrc = fs.readFileSync(path.join(here, "../verb-track/profile.js"), "utf8");
const DAY = 864e5, START = "2027-01-04", NOON = d => Date.parse(d + "T11:00:00Z"); // noon in Zurich
const addDays = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; }; }

async function device(name) {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 800 }, timezoneId: "Europe/Zurich" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(String(e.stack || e)));
  page.on("console", m => { if (m.type() === "error" && !/firebase|gstatic|Failed to load resource|net::ERR/i.test(m.text())) errors.push(m.text()); });
  await page.route(/gstatic\.com|googleapis\.com|firebaseio|google\.com/, r => r.abort());
  await page.addInitScript(() => { window.CX_TEST_OFF = true; });
  await page.clock.setFixedTime(NOON(START));
  await page.goto(BASE + "/de/index.html");
  await page.waitForFunction(() => typeof S !== "undefined" && typeof ALL_GROUPS !== "undefined");
  return { name, page, errors, ev: (fn, arg) => page.evaluate(fn, arg) };
}
// A fresh run: this device holds `state` (the same on both), its log empty.
async function reset(d, state) {
  await d.page.clock.setFixedTime(NOON(START));
  // (from a page without the app: leaving the app saves its copy on the way out)
  const keys = await d.ev(() => [APP_CONFIG.storageKey, AUDIO_PREF]);
  await d.page.goto(BASE + "/sw.js"); // (a plain file on the same site, without the app)
  await d.ev(([st, keys]) => { localStorage.clear(); localStorage.setItem(keys[0], st); localStorage.setItem(keys[1], JSON.stringify({ asked: true, want: [] })); }, [state, keys]);
  await d.page.goto(BASE + "/de/index.html");
  await d.page.waitForFunction(() => typeof S !== "undefined" && S.words && Object.keys(S.words).length > 500);
  d.base = state; // the last copy this device and the cloud shared
}
const at = (d, day, h = 0) => d.page.clock.setFixedTime(NOON(day) + h * 36e5);
// The app opens (or comes back into view): the day rolls over on this copy.
const open = d => d.ev(() => { questEnsureToday(); saveLocalOnly(); });
const study = d => d.ev(() => {
  questEnsureToday();
  const t = todayISO(), Q = S.quests;
  Q.m.ok = (Q.m.ok || 0) + 60; S.dayClock.act = (S.dayClock.act || 0) + 1;
  if (!Q.kept.includes(t) && !Q.qdays.includes(t)) { Q.kept.push(t); logEvent("day_kept", { d: t }); }
  S.savedAt = Date.now(); saveLocalOnly();
});
// a chest with a freeze in it (false: the freezes were full, it went to XP)
const earn = d => d.ev(() => { const got = fzReceive(); S.savedAt = Date.now(); saveLocalOnly(); return got; });
// Sync the way sync.js does: the cloud changed since this device last
// saw it → merge (3-way, against the last shared copy), roll the day on
// the merged copy, and that goes up; else this copy goes up.
async function sync(d, cloud) {
  const out = await d.ev(([cloudS, baseS]) => {
    const cloudSt = JSON.parse(cloudS), base = JSON.parse(baseS);
    if (cloudS !== baseS) {
      const dirty = (S.savedAt || 0) !== (base.savedAt || 0);
      S = mergeStates(S, cloudSt, { base: syncScalarsOf(base), localWins: dirty && (S.savedAt || 0) > (cloudSt.savedAt || 0) });
      migrate(); questEnsureToday();
    }
    S.savedAt = Math.max(Date.now(), (cloudSt.savedAt || 0) + 1); saveLocalOnly();
    return JSON.stringify(S);
  }, [cloud.s, d.base]);
  cloud.s = out; d.base = out;
}
// One device that saw everything: freezes spent only on days nobody
// studied, while there is a streak to keep.
function oracle(f0, studied, last, earned) {
  let f = f0, alive = true;
  for (let d = START; d < last; d = addDays(d, 1)) {
    f = Math.min(2, f + (earned[d] || 0));
    if (studied.has(d)) { alive = true; continue; }
    if (alive && f > 0) { f--; continue; }
    alive = false;
  }
  return f;
}

const A = await device("phone"), B = await device("laptop");
if (process.env.DBG) for (const d of [A, B]) await d.page.addInitScript(() => { window.__DBG = 1; });
let pass = 0, fail = 0;
const bad = [];
for (let run = 0; run < RUNS; run++) {
  const seed = SEED0 + run, R = rng(seed * 7919);
  const f0 = Math.floor(R() * 3), days = LONG ? 130 + Math.floor(R() * 40) : 12 + Math.floor(R() * 10);
  const streak = Array.from({ length: 5 }, (_, i) => addDays(START, i - 5));
  const state = await A.ev(([src, f0, streak, start]) => {
    eval(src + "\nwindow.vxTestProfile = vxTestProfile;");
    const st = window.vxTestProfile(); st.lvCurve = 2; delete st.dayClock;
    st.quests = { day: addDays(start, -1), list: [], qdays: [], kept: streak, frozen: [], freezes: f0 };
    return JSON.stringify(st);
  }, [profileSrc, f0, streak, START]);
  await reset(A, state); await reset(B, state);
  const cloud = { s: state }, studied = new Set(streak), earned = {}, log = [];
  // how this pair behaves: how often each opens, studies, is online
  const P = [A, B].map(() => ({ open: 0.3 + R() * 0.6, study: 0.4 + R() * 0.6, online: 0.2 + R() * 0.8 }));
  const last = addDays(START, days);
  for (let day = START; day < last; day = addDays(day, 1)) {
    const order = R() < 0.5 ? [0, 1] : [1, 0];
    let h = 0;
    for (const i of order) {
      const d = [A, B][i], p = P[i];
      if (R() > p.open) continue;
      await at(d, day, h++);
      await open(d); log.push(`${day} ${d.name} open`);
      if (R() < p.online) { await sync(d, cloud); log.push(`${day} ${d.name} sync`); }
      if (R() < p.study) { await study(d); studied.add(day); log.push(`${day} ${d.name} study`); }
      if (EARN && R() < 0.08 && await earn(d)) { earned[day] = (earned[day] || 0) + 1; log.push(`${day} ${d.name} +freeze`); }
      if (R() < p.online) { await sync(d, cloud); log.push(`${day} ${d.name} sync`); }
    }
  }
  // the last day: both open and sync until they agree
  for (const d of [A, B, A, B]) { await at(d, last, 1); await open(d); await sync(d, cloud); }
  const snap = d => d.ev(() => ({ f: S.quests.freezes, streak: questStreak(addDays(todayISO(), -1)),
    both: S.quests.frozen.filter(x => S.quests.kept.includes(x) || S.quests.qdays.includes(x)),
    ...(window.__DBG ? { frozen: S.quests.frozen, kept: S.quests.kept, fz: S.quests.fz, ev: _usageLog().filter(e => /freeze|kept/.test(e.e)).map(e => e.e + ":" + e.d) } : {}) }));
  const a = await snap(A), b = await snap(B);
  const want = oracle(f0, studied, last, earned);
  // the streak that one device would show: days counted back from yesterday
  let wantStreak = 0;
  { let f = f0, alive = true; const cov = new Set(streak);
    for (let d = START; d < last; d = addDays(d, 1)) { f = Math.min(2, f + (earned[d] || 0)); if (studied.has(d)) { cov.add(d); alive = true; } else if (alive && f > 0) { f--; cov.add(d); } else alive = false; }
    let d = addDays(last, -1); if (!cov.has(d)) d = addDays(d, -1); // (questStreak: yesterday may still be on its way)
    for (; cov.has(d); d = addDays(d, -1)) wantStreak++; }
  const errs = [...A.errors, ...B.errors];
  const good = a.f === want && b.f === want && a.streak === wantStreak && b.streak === wantStreak && !a.both.length && !b.both.length && !errs.length;
  if (good) pass++; else { fail++; bad.push({ seed, f0, want, wantStreak, phone: a, laptop: b, errs: errs.slice(0, 2), log }); }
}
for (const b of bad.slice(0, 3)) console.log("  ✗ seed", b.seed, JSON.stringify({ ...b, log: undefined }), "\n    " + b.log.join("\n    "));
console.log(`freeze fuzz (${RUNS} runs from seed ${SEED0}${EARN ? ", chests" : ""}${LONG ? ", long" : ""}): ${pass} passed, ${fail} failed` + (fail ? " — seeds " + bad.map(b => b.seed).join(",") : ""));
await browser.close(); server.close();
process.exit(fail ? 1 : 0);
