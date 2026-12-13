// Trips with two devices and the cloud (js/config.js THE STUDY DAY, sync):
// the real app in Chromium, a phone and a laptop against one in-memory
// Firestore, each with its own clock, time zone and network.
//
//   east      Mexico City → Frankfurt (13 Dec 2026): Saturday studied in
//             Mexico, then on the plane, offline, past 4 AM Frankfurt time;
//             the phone is opened again in Frankfurt that afternoon. Sunday
//             starts after the plane session; Sunday's plan doesn't count
//             the plane's reviews as done today (it did: 380 for ~225);
//             the laptop, last used days ago in Mexico, opened that evening
//             in Frankfurt, agrees; Monday starts at 4 AM Frankfurt time
//   wifi      the same with in-flight wifi: the plane session reaches the
//             cloud, and the laptop is opened in Frankfurt BEFORE the phone
//             is (the cloud's day is still Saturday)
//   offline   the same with no network on landing either: Sunday studied
//             offline, then the network comes back — nothing lost, the
//             plan not made bigger by the sync
//   west      Frankfurt → Mexico City: Monday studied in Frankfurt and on
//             the plane, landing the evening before by the Mexico clock —
//             Monday is kept until 4 AM Tuesday in Mexico; Tuesday's plan
//             counts none of Monday's reviews
//   flip      the time zone changes in the middle of a session on the
//             plane (east, past the new 4 AM): the day turns over there and
//             then; answers before stay Saturday's, those after are Sunday's
//
//   node t-trips.mjs [scenario…]   (needs `npm install` in ../audio/tests)
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { serveRepo } from "./serve.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, "../audio/tests/package.json"));
const { chromium } = require("playwright-core");
const PORT = +(process.env.PORT || 8783);
const BASE = `http://127.0.0.1:${PORT}`;
const ONLY = process.argv.slice(2);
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
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x === undefined ? "" : JSON.stringify(x)); } };
const Z = s => Date.parse(s);
const iso = t => new Date(t).toISOString().slice(0, 16) + "Z";

// The Firebase SDK, faked (as in ../sync/sim-two-devices.mjs): reads and
// batch writes go to the test's cloud.
const STUB = `(function(){
  const user = { uid: "u1", displayName: "Test", getIdToken: async () => "t" };
  const auth = { currentUser: user, onAuthStateChanged(cb){ setTimeout(() => cb(user), 30); }, signOut(){}, signInWithPopup(){} };
  const snapOf = (id, d) => ({ id, exists: d != null, data: () => d == null ? undefined : JSON.parse(JSON.stringify(d)) });
  const apps = {
    doc: id => ({ id, get: async () => snapOf(id, await window.__fs("get", id)) }),
    get: async () => { const all = await window.__fs("all"); return { forEach(fn){ Object.entries(all).forEach(([id, d]) => fn(snapOf(id, d))); } }; },
  };
  const db = { collection: () => ({ doc: () => ({ collection: () => apps }) }),
    batch(){ const ops = []; return { set(ref, data){ ops.push([ref.id, JSON.parse(JSON.stringify(data))]); }, commit: () => window.__fs("commit", ops) }; } };
  window.firebase = { initializeApp(){}, firestore: () => db, auth: () => auth };
  window.firebase.auth.GoogleAuthProvider = function(){};
})();`;

// A device: its own storage, clock, time zone and network.
async function device(cloud, name, tz) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: tz });
  const dev = { name, ctx, page: null, tz, offline: false, t: 0, errors: [] };
  await ctx.exposeFunction("__fs", async (op, arg) => {
    if (dev.offline) throw new Error("offline");
    if (op === "get") return cloud[arg] ? JSON.parse(cloud[arg]) : null;
    if (op === "all") return Object.fromEntries(Object.entries(cloud).map(([k, v]) => [k, JSON.parse(v)]));
    if (op === "commit") { arg.forEach(([id, d]) => { cloud[id] = JSON.stringify(d); }); return true; }
  });
  await ctx.route(/gstatic\.com|googleapis\.com|google\.com/, r => r.abort());
  await ctx.route(/firebase-app-compat/, r => r.fulfill({ contentType: "text/javascript", body: STUB }));
  await ctx.addInitScript(() => { window.CX_TEST_OFF = true; });
  return dev;
}
// The device's network on or off (the page's navigator.onLine too).
async function net(dev, on) {
  dev.offline = !on;
  if (dev.page) await dev.page.evaluate(on => {
    Object.defineProperty(navigator, "onLine", { configurable: true, get: () => on });
    window.dispatchEvent(new Event(on ? "online" : "offline"));
  }, on);
}
// Opens the app afresh (the app was closed) at moment t in time zone tz.
async function open(dev, t, tz = dev.tz, { seed } = {}) {
  if (dev.page) { await dev.page.close({ runBeforeUnload: true }); dev.page = null; }
  if (tz !== dev.tz) { await dev.ctx.close(); throw new Error("a context's time zone is fixed: use move()"); }
  const page = await dev.ctx.newPage();
  dev.t = t;
  await page.clock.install({ time: t });
  await page.clock.resume();
  page.on("pageerror", e => dev.errors.push(String(e.stack || e).slice(0, 300)));
  if (dev.offline) await page.addInitScript(() => Object.defineProperty(navigator, "onLine", { configurable: true, get: () => false }));
  await page.goto(BASE + "/de/index.html");
  if (seed) { await page.evaluate(seed); await page.goto(BASE + "/de/index.html"); }
  await page.waitForFunction(() => typeof S !== "undefined" && S.words && Object.keys(S.words).length > 500 && typeof initialLoadComplete !== "undefined");
  if (!dev.offline) await page.waitForFunction(() => initialLoadComplete && !loadInFlight, null, { timeout: 60000 });
  await page.waitForTimeout(300);
  dev.page = page;
  return page;
}
// The device travels: a new time zone means a new browser context holding
// the same storage (the phone's clock switches zone; its data stays).
async function move(dev, cloud, tz) {
  const st = dev.page ? await dev.page.context().storageState() : await dev.ctx.storageState();
  if (dev.page) { await dev.page.close({ runBeforeUnload: true }); dev.page = null; }
  await dev.ctx.close();
  const nd = await device(cloud, dev.name, tz);
  // storage carried over: localStorage of the app's origin
  const origin = (st.origins || []).find(o => o.origin === BASE);
  if (origin) await nd.ctx.addInitScript(items => {
    if (sessionStorage.getItem("__moved")) return;
    sessionStorage.setItem("__moved", "1");
    for (const { name, value } of items) localStorage.setItem(name, value);
  }, origin.localStorage);
  nd.offline = dev.offline;
  Object.assign(dev, { ctx: nd.ctx, tz, errors: dev.errors });
  dev.__fsBound = nd;
  // the new context's __fs must follow this dev's offline flag
  Object.defineProperty(nd, "offline", { get: () => dev.offline, set: v => { dev.offline = v; } });
}
const settle = p => p.evaluate(async () => {
  if (initialLoadComplete && navigator.onLine) await commitToFirestore();
  for (let i = 0; i < 300 && (commitInFlight || loadInFlight || syncTimeout); i++) await new Promise(r => setTimeout(r, 100));
});
const at = (dev, t) => { dev.t = t; return dev.page.clock.setSystemTime(t); };
const wake = p => p.evaluate(() => { document.dispatchEvent(new Event("visibilitychange")); if (typeof dayChanged === "function") dayChanged(); });
// n words answered right, the way a Today session does (due ones first,
// then any met word), each noted with the day it was answered on.
const answer = (p, n) => p.evaluate(n => {
  window.showCelebrateToast = () => {}; window.confettiBurst = () => {};
  const now = Date.now(), A = JSON.parse(localStorage.getItem("__ansDay") || "{}");
  const keys = Object.keys(S.words).filter(k => S.words[k].st > 0 && !S.words[k].sk && !S.words[k].rt && !k.startsWith("vx") && !k.startsWith("cx"));
  keys.sort((a, b) => (isDue(S.words[b], now) - isDue(S.words[a], now)) || ((S.words[a].dueAt || 0) - (S.words[b].dueAt || 0)));
  const done = [];
  for (const key of keys.slice(0, n)) {
    const deckId = key.slice(0, key.lastIndexOf("_")), idx = +key.slice(key.lastIndexOf("_") + 1), w = { deckId, idx }, ws = S.words[key];
    applyCorrect(ws, { w, quiet: true });
    logEvent("answer", { m: "path:typed", ok: true });
    questEvent("answer", { w, ok: true, mode: "path", typed: true });
    A[key] = todayISO(); done.push(key);
  }
  localStorage.setItem("__ansDay", JSON.stringify(A));
  saveState();
  return { day: todayISO(), n: done.length };
}, n);
// What the device says about its day: the day, its start, tomorrow's,
// "reviewed today" vs the answers really given today, and the plan.
const look = p => p.evaluate(() => {
  const today = todayISO(), t0 = studyDayStart(0), A = JSON.parse(localStorage.getItem("__ansDay") || "{}");
  const plan = pathEnsurePlan(pathScan(true));
  const ev = plan ? _usageLog().find(e => e.e === "plan" && e.at === plan.at && !e.same) : null;
  const ud = plan ? (S.usage.days[plan.day] || {}).plan : null;
  // reviews "already done today" the plan took (reviews = due − leave + done + verbs due)
  const took = ev ? ev.reviews - ev.due + (ev.leave || 0) - ((ev.vx && ev.vx.due) || 0)
    : ud && typeof ud.due === "number" ? ud.rev - ud.due + (ud.leave || 0) - ((ud.vx && ud.vx.due) || 0) : null;
  const wrong = [];
  for (const [k, day] of Object.entries(A)) {
    const ws = S.words[k];
    if (!ws || typeof ws.lastAnsweredAt !== "number") continue;
    if ((ws.lastAnsweredAt >= t0) !== (day === today)) wrong.push([k, day, iso(ws.lastAnsweredAt), "counted today: " + (ws.lastAnsweredAt >= t0)]);
  }
  function iso(t) { return new Date(t).toISOString().slice(0, 16) + "Z"; }
  return { today, start: t0, startIso: iso(t0), next: studyDayStart(1), nextClock: clockDayStart(1), rt: pathReviewedToday(), took, wrong: wrong.slice(0, 3), nWrong: wrong.length,
    plan: plan && { day: plan.day, reviews: plan.reviews, target: plan.target, v: plan.v, pre: !!plan.pre }, quest: (S.quests.list.find(q => q.tpl === "a_plan") || {}).target,
    qday: S.quests.day, streak: getDailyStreak(), kept: S.quests.kept.slice(-4), frozen: S.quests.frozen.slice(-4), freezes: S.quests.freezes };
});
// What a device's look must say: the day, no answer on the wrong day,
// nothing taken as done today that wasn't.
function checkDay(name, l, day, { tookMax = 0 } = {}) {
  ok(l.today === day, `${name}: it's ${day}`, l.today);
  ok(l.nWrong === 0, `${name}: every answer counts on the day it was given (none of another day counted as today's)`, l.wrong);
  ok(l.took !== null && l.took <= tookMax, `${name}: the plan took ${l.took} reviews as already done today (≤ ${tookMax})`, l);
  ok(!l.plan || l.quest === l.plan.target, `${name}: the plan quest is the plan's count`, [l.quest, l.plan]);
}
// Both devices in sync on Thursday 10 Dec in Mexico City; the laptop is
// then put away. The deadline (finish date) is set: Today has a plan.
async function setup() {
  const cloud = {};
  const MX = "America/Mexico_City", phone = await device(cloud, "phone", MX), laptop = await device(cloud, "laptop", MX);
  await open(laptop, Z("2026-12-10T16:00:00Z"), MX, { seed: new Function(`${profileSrc}; const st = vxTestProfile(); st.lvCurve = 2;
    st.path = Object.assign(st.path || {}, { deadline: "2027-08-15", plan: null });
    localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(st)); localStorage.setItem(AUDIO_PREF, JSON.stringify({ asked: true, want: [] }));`) });
  await answer(laptop.page, 30);
  await settle(laptop.page);
  await laptop.page.close(); laptop.page = null;
  await open(phone, Z("2026-12-10T18:00:00Z"), MX, { seed: () => localStorage.setItem(AUDIO_PREF, JSON.stringify({ asked: true, want: [] })) });
  await settle(phone.page);
  // Friday and Saturday in Mexico: the phone studies
  await open(phone, Z("2026-12-11T16:00:00Z")); await answer(phone.page, 40); await settle(phone.page);
  await open(phone, Z("2026-12-12T16:00:00Z")); await answer(phone.page, 40); await settle(phone.page);
  return { cloud, phone, laptop };
}
// Saturday's plane session (still Saturday on the Mexico clock: 00:30
// Sunday there, 07:30 in Frankfurt — past Sunday's 4 AM there).
const PLANE = Z("2026-12-13T06:30:00Z"), LAND = Z("2026-12-13T15:03:00Z");

const scenarios = {
  async east() {
    const s = await setup();
    await net(s.phone, false);
    await at(s.phone, PLANE); await wake(s.phone.page);
    const pl = await answer(s.phone.page, 60);
    ok(pl.day === "2026-12-12", "on the plane: still Saturday", pl);
    await s.phone.page.close({ runBeforeUnload: true }); s.phone.page = null;
    // landed: the phone switches to Frankfurt time and gets the network back
    await move(s.phone, s.cloud, "Europe/Berlin");
    await net(s.phone, true);
    await open(s.phone, LAND); await settle(s.phone.page);
    const ph = await look(s.phone.page);
    checkDay("phone in Frankfurt", ph, "2026-12-13");
    ok(ph.start > PLANE, "phone: Sunday began after the plane session", ph.startIso);
    ok(ph.next === ph.nextClock && new Date(ph.next).toISOString() === "2026-12-14T03:00:00.000Z", "phone: Monday begins at 4 AM Frankfurt time", iso(ph.next));
    ok(ph.kept.includes("2026-12-12") || !ph.frozen.includes("2026-12-12"), "phone: Saturday wasn't lost (no freeze spent on it)", ph);
    await answer(s.phone.page, 20); await settle(s.phone.page);
    const ph2 = await look(s.phone.page);
    ok(ph2.rt >= 1 && ph2.nWrong === 0, "phone: Sunday's own reviews count as today's", ph2.rt);
    // the laptop, last used Thursday in Mexico, opened Sunday evening in Frankfurt
    await move(s.laptop, s.cloud, "Europe/Berlin");
    await open(s.laptop, Z("2026-12-13T19:00:00Z")); await settle(s.laptop.page);
    const lp = await look(s.laptop.page);
    checkDay("laptop in Frankfurt", lp, "2026-12-13", { tookMax: 20 });
    ok(lp.start > PLANE, "laptop: Sunday began after the plane session too", lp.startIso);
    ok(lp.plan && ph2.plan && lp.plan.target === ph2.plan.target, "laptop: the same plan as the phone", [lp.plan, ph2.plan]);
    // Monday morning in Frankfurt, on the phone
    await open(s.phone, Z("2026-12-14T05:30:00Z")); await settle(s.phone.page);
    const mon = await look(s.phone.page);
    checkDay("phone Monday", mon, "2026-12-14");
    ok(mon.startIso === "2026-12-14T03:00Z", "phone: Monday began at 4 AM Frankfurt time", mon.startIso);
    await done(s, "east");
  },

  async wifi() {
    const s = await setup();
    await at(s.phone, PLANE); await wake(s.phone.page);
    const pl = await answer(s.phone.page, 60);
    ok(pl.day === "2026-12-12", "on the plane: still Saturday", pl);
    await settle(s.phone.page); // in-flight wifi: the plane session reaches the cloud
    await s.phone.page.close({ runBeforeUnload: true }); s.phone.page = null;
    // the laptop first: opened in Frankfurt, the cloud's day still Saturday
    await move(s.laptop, s.cloud, "Europe/Berlin");
    await open(s.laptop, Z("2026-12-13T13:00:00Z")); await settle(s.laptop.page);
    const lp = await look(s.laptop.page);
    checkDay("laptop in Frankfurt", lp, "2026-12-13");
    ok(lp.start > PLANE, "laptop: Sunday began after the plane session", lp.startIso);
    await answer(s.laptop.page, 10); await settle(s.laptop.page);
    await s.laptop.page.close({ runBeforeUnload: true }); s.laptop.page = null;
    // then the phone, in Frankfurt
    await move(s.phone, s.cloud, "Europe/Berlin");
    await open(s.phone, LAND); await settle(s.phone.page);
    const ph = await look(s.phone.page);
    checkDay("phone in Frankfurt", ph, "2026-12-13", { tookMax: 10 });
    ok(ph.start > PLANE, "phone: Sunday began after the plane session", ph.startIso);
    ok(ph.rt >= 10, "phone: the laptop's Sunday reviews count as today's", ph.rt);
    await done(s, "wifi");
  },

  async offline() {
    const s = await setup();
    await net(s.phone, false);
    await at(s.phone, PLANE); await wake(s.phone.page);
    await answer(s.phone.page, 60);
    await s.phone.page.close({ runBeforeUnload: true }); s.phone.page = null;
    await move(s.phone, s.cloud, "Europe/Berlin");
    // landed, still no network: Sunday studied offline
    await open(s.phone, LAND);
    const off = await look(s.phone.page);
    checkDay("phone offline in Frankfurt", off, "2026-12-13");
    await answer(s.phone.page, 25);
    // the network comes back
    await at(s.phone, LAND + 3600e3);
    await net(s.phone, true); await s.phone.page.waitForTimeout(500); await settle(s.phone.page);
    const on = await look(s.phone.page);
    checkDay("phone back online", on, "2026-12-13", { tookMax: 0 });
    ok(on.plan && off.plan && on.plan.target <= off.plan.target, "phone: the sync didn't make the plan bigger", [off.plan, on.plan]);
    ok(on.rt >= 20, "phone: Sunday's offline reviews still count as today's", on.rt);
    const cl = JSON.parse(s.cloud.gv5_de || "{}");
    ok(cl.quests && cl.quests.day === "2026-12-13", "cloud: has Sunday", cl.quests && cl.quests.day);
    await done(s, "offline");
  },

  async west() {
    const s = await setup();
    // the phone moves to Frankfurt first (a week there), Monday 21 Dec studied there
    await move(s.phone, s.cloud, "Europe/Berlin");
    await open(s.phone, Z("2026-12-21T08:00:00Z")); await answer(s.phone.page, 40); await settle(s.phone.page);
    // the plane home (still on Frankfurt time): more of Monday
    await at(s.phone, Z("2026-12-21T12:00:00Z")); await answer(s.phone.page, 30); await settle(s.phone.page);
    await s.phone.page.close({ runBeforeUnload: true }); s.phone.page = null;
    // landed in Mexico at 7 PM Monday… and opened at 1 AM (still Monday by the clock), then 5 AM Tuesday
    await move(s.phone, s.cloud, "America/Mexico_City");
    await open(s.phone, Z("2026-12-22T01:00:00Z")); await settle(s.phone.page);
    const ev = await look(s.phone.page);
    ok(ev.today === "2026-12-21" && ev.nWrong === 0, "landed in Mexico Monday evening: still Monday, its answers its own", ev);
    await answer(s.phone.page, 10); await settle(s.phone.page);
    await at(s.phone, Z("2026-12-22T07:00:00Z")); await wake(s.phone.page);
    await answer(s.phone.page, 10); // 1 AM Tuesday Mexico: still Monday (before 4 AM)
    await open(s.phone, Z("2026-12-22T11:00:00Z")); await settle(s.phone.page);
    const tue = await look(s.phone.page);
    checkDay("Tuesday in Mexico", tue, "2026-12-22");
    ok(tue.startIso === "2026-12-22T10:00Z", "Tuesday began at 4 AM Mexico time", tue.startIso);
    await done(s, "west");
  },

  // At home, two devices on the same morning: the laptop studied at 6 AM,
  // the phone is opened at 9 AM, syncs, and is opened again at 10 AM —
  // the laptop's morning reviews are today's on the phone, and the day
  // began at 4 AM.
  async home2() {
    const s = await setup();
    await open(s.laptop, Z("2026-12-13T12:00:00Z")); // 6 AM Sunday in Mexico
    await answer(s.laptop.page, 25); await settle(s.laptop.page);
    await s.laptop.page.close({ runBeforeUnload: true }); s.laptop.page = null;
    await open(s.phone, Z("2026-12-13T15:00:00Z")); await settle(s.phone.page); // 9 AM
    const a = await look(s.phone.page);
    checkDay("phone at 9 AM", a, "2026-12-13", { tookMax: 25 });
    ok(a.startIso === "2026-12-13T10:00Z", "phone: Sunday began at 4 AM", a.startIso);
    ok(a.rt >= 25, "phone: the laptop's 6 AM reviews are today's", a.rt);
    await open(s.phone, Z("2026-12-13T16:00:00Z")); await settle(s.phone.page); // 10 AM, the app opened again
    const b = await look(s.phone.page);
    ok(b.startIso === "2026-12-13T10:00Z" && b.rt >= 25 && b.nWrong === 0, "phone at 10 AM: still began at 4 AM, the laptop's reviews still today's", b);
    await done(s, "home2");
  },

  async flip() {
    const s = await setup();
    await net(s.phone, false);
    await at(s.phone, Z("2026-12-13T02:00:00Z")); await wake(s.phone.page);
    const a = await answer(s.phone.page, 20); // 8 PM Saturday Mexico (3 AM Sunday Frankfurt)
    ok(a.day === "2026-12-12", "on the plane: Saturday", a);
    await settle(s.phone.page);
    // the clock switches to Frankfurt on the plane
    await move(s.phone, s.cloud, "Europe/Berlin");
    await open(s.phone, Z("2026-12-13T03:30:00Z")); // 4:30 AM Sunday in Frankfurt
    const b = await answer(s.phone.page, 15);
    ok(b.day === "2026-12-13", "after the switch, past 4 AM in Frankfurt: Sunday", b);
    const l = await look(s.phone.page);
    ok(l.nWrong === 0 && l.rt <= 15, "Saturday's answers stay Saturday's; only Sunday's count as today's", l);
    ok(l.took === 0, "Sunday's plan took nothing of Saturday's as done today", l.took);
    await done(s, "flip");
  },
};
async function done(s, name) {
  for (const d of [s.phone, s.laptop]) {
    ok(!d.errors.length, `${name}: no page errors on the ${d.name}`, d.errors.slice(0, 2));
    try { await d.ctx.close(); } catch (e) {}
  }
}

for (const [name, fn] of Object.entries(scenarios)) {
  if (ONLY.length && !ONLY.includes(name)) continue;
  console.log(`\n== ${name}`);
  const p0 = pass, f0 = fail;
  try { await fn(); } catch (e) { fail++; console.log("  ✗", name, "threw", e.stack || e); }
  console.log(`${fail > f0 ? "✗" : "✓"} ${name}: ${pass - p0} passed${fail > f0 ? `, ${fail - f0} failed` : ""}`);
}
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
