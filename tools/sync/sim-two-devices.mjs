// Two devices running the real app (Chromium) against one in-memory
// Firestore. Both start in sync; the web then studies for two days (every
// due word, the days kept — not all quests); the phone, whose copy is now
// days old, opens today. Each scenario checks nothing is lost.
//
//   plain    the phone opens and syncs
//   tap      a slow network: Long is tapped while it's still syncing
//   timeout  the phone's first cloud read hangs (iOS resume), Long tapped
//   offline  the phone can't read the cloud, you study on it, then it can
//   repair   the state 2026-10-11's sync left behind (kept days gone, a
//            plan made from the phone's old words): put right on open
//   damaged  the phone's own copy is cut, gone or unreadable while its sync
//            record says it's up to date: all comes back from the cloud
//   outdated the cloud was saved by newer sync rules than the phone runs:
//            it reloads once, then writes nothing
//   resume   the phone was synced, then left open in the background (not
//            closed) while the web studied; it comes back into view on a
//            slow network: the home screen draws today's plan before the
//            sync is in — once it is, the plan is made again from the real
//            words, and the usage log keeps the real morning numbers
//   resume-touched  the same, with 5 answers on the phone before the
//            sync is in (its day then wins the merge, plan and all)
//   course   the web did the grammar course's pilot section and wrote a
//            text yesterday; the phone, offline today, writes its own text,
//            then syncs: both texts and the section on both devices
//   voice    the voice log: the web flags a recording and notes a phrase
//            without one; the phone (with lists from before the log
//            synced) gets them, copies the log out, flags another; the web,
//            offline on its old copy, flags one more, then syncs — both
//            end with only the two new flags, nothing fixed comes back
// Every scenario also checks the web's other changes (a setting, the
// daily goal, game data) survive the phone's old copy.
//
// Serve the repo root (python3 -m http.server 8765), run `npm install`
// once in ../audio/tests (playwright-core), then: node sim-two-devices.mjs [scenario…]
// APP=fr: the French app (its test profile, its key gv5_fr) — plain and
// course by default: its course's pilot (ne … pas) and two French texts.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, "../audio/tests/package.json"));
const { chromium } = require("playwright-core");
import { baseUrl, serveFromDisk } from "./serve-disk.mjs";
import { closePage } from "../day/close-page.mjs";
const BASE = baseUrl(); // BASE=disk: no web server needed (serve-disk.mjs)
const APP = process.env.APP === "fr" ? "fr" : "de", KEY = "gv5_" + APP;
const SCENARIOS = process.argv.slice(2).length ? process.argv.slice(2) : APP === "fr" ? ["plain", "course", "damaged"] : ["plain", "damaged", "tap", "timeout", "offline", "repair", "outdated", "course", "voice", "resume", "resume-touched"];
const DAY = 864e5;
function chrome() {
  const root = process.env.PLAYWRIGHT_BROWSERS_PATH || "/opt/pw-browsers";
  for (const d of fs.readdirSync(root).filter(d => d.startsWith("chromium-")).sort().reverse()) {
    const p = path.join(root, d, "chrome-linux", "chrome");
    if (fs.existsSync(p)) return p;
  }
}
// The Firebase SDK, faked: one signed-in user, Firestore reads and batch
// writes go to the test (window.__fs), which can slow them or hang them.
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

let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x); } };
const browser = await chromium.launch({ executablePath: chrome(), args: ["--no-sandbox"] });
const profileSrc = fs.readFileSync(path.join(here, APP === "fr" ? "../verb-track/profile-fr.js" : "../verb-track/profile.js"), "utf8");
const today10 = new Date(new Date().toDateString()).getTime() + 10 * 3600e3;

async function device(cloud, name) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await serveFromDisk(ctx);
  const dev = { name, ctx, page: null, delay: 0, failReads: false, hang: 0 };
  await ctx.exposeFunction("__fs", async (op, arg) => {
    if (op !== "commit") {
      if (dev.hang > 0) { dev.hang--; await new Promise(() => {}); }
      if (dev.failReads) throw new Error("offline");
    }
    if (dev.delay) await new Promise(r => setTimeout(r, dev.delay));
    if (op === "get") return cloud[arg] ? JSON.parse(cloud[arg]) : null;
    if (op === "all") return Object.fromEntries(Object.entries(cloud).map(([k, v]) => [k, JSON.parse(v)]));
    if (op === "commit") { arg.forEach(([id, d]) => { cloud[id] = JSON.stringify(d); }); return true; }
  });
  await ctx.route(/gstatic\.com|googleapis\.com/, r => r.abort());
  await ctx.route(/firebase-app-compat/, r => r.fulfill({ contentType: "text/javascript", body: STUB }));
  return dev;
}
// Opens the app at time t. seed: run once on the origin first (localStorage);
// during: right after the page starts, before the first load finishes.
async function open(dev, t, { seed, during, waitLoad = true } = {}) {
  if (dev.page) await closePage(dev.page);
  const page = await dev.ctx.newPage();
  await page.clock.install({ time: t });
  await page.clock.resume();
  page.on("pageerror", e => { fail++; console.log(`  ✗ [${dev.name}] page error`, String(e).slice(0, 200)); });
  await page.goto(BASE + `/${APP}/index.html`);
  if (seed) { await page.evaluate(seed); await page.goto(BASE + `/${APP}/index.html`); }
  if (during) await during(page);
  if (waitLoad) await page.waitForFunction(() => initialLoadComplete && !loadInFlight, null, { timeout: 60000 });
  await page.waitForTimeout(300);
  dev.page = page;
  return page;
}
const settle = p => p.evaluate(async () => {
  if (initialLoadComplete) await commitToFirestore();
  while (commitInFlight || loadInFlight || syncTimeout) await new Promise(r => setTimeout(r, 100));
});
const snap = p => p.evaluate(() => {
  const now = Date.now(); let due = 0, known = 0;
  Object.values(S.words).forEach(ws => { if (!ws.st || ws.sk || ws.rt) return; if (ws.st >= STAGE_KNOWN) known++; if (isDue(ws, now)) due++; });
  const plan = pathEnsurePlan();
  return { exp: S.exp, totalCorrect: S.totalCorrect, streak: getDailyStreak(), kept: S.quests.kept.slice(), qday: S.quests.day, qok: S.quests.m.ok,
    known, due, plan: plan && { day: plan.day, reviews: plan.reviews, leave: plan.leave, target: plan.target }, sessionLen: S.path.sessionLen,
    other: { goal: S.dailyGoal, grandma: S.prefs.grandma, lastGame: S.games.lastGameId },
    course: typeof cxJournalList === "function" ? { done: cxSecDone("s0.neg"), texts: cxJournalList().map(e => e.d + " " + e.t), rules: Object.keys(S.words).filter(k => /^cx_/.test(k)).length } : null,
    voice: { flags: audioFlagText(), misses: audioMissText() } };
});
// A day of study: every due word right in a Today session; the day kept.
const study = (p, limit = 1e9) => p.evaluate(async limit => {
  const now = Date.now(); let n = 0;
  for (const ws of Object.values(S.words)) {
    if (n >= limit) break;
    if (!ws.st || ws.sk || ws.rt || !isDue(ws, now)) continue;
    applyCorrect(ws, { quiet: true }); n++;
  }
  S.quests.m.ok = (S.quests.m.ok || 0) + n;
  logEvent("session_end", { kind: "path", n, ms: 600000 });
  questMarkKept();
  await new Promise(r => setTimeout(r, 50)); // the day's usage snapshot runs on a timer
  saveState();
  return n;
}, limit);
const tapLong = async pg => {
  await pg.waitForFunction(() => typeof setSessionLen === "function");
  await pg.waitForTimeout(500);
  await pg.evaluate(() => setSessionLen("long"));
};

// The page in view or not (a phone app sent to the background and back).
const setHidden = (p, h) => p.evaluate(h => {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => h ? "hidden" : "visible" });
  Object.defineProperty(document, "hidden", { configurable: true, get: () => h });
  document.dispatchEvent(new Event("visibilitychange"));
}, h);
// Day −2: web + phone in sync. Days −2 and −1: the web studies. Returns
// the web's state before the phone opens and the two devices.
// keepPhone: the phone isn't closed but sent to the background.
async function setup({ keepPhone = false } = {}) {
  const cloud = {};
  const web = await device(cloud, "web"), phone = await device(cloud, "phone");
  const T0 = today10 - 2 * DAY;
  await open(web, T0, { seed: new Function(`${profileSrc}; const st = vxTestProfile(); st.lvCurve = 2;
    localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(st)); localStorage.setItem(AUDIO_PREF, JSON.stringify({ asked: true, want: [] }));`) });
  await settle(web.page);
  await open(phone, T0 + 3600e3, { seed: () => localStorage.setItem(AUDIO_PREF, JSON.stringify({ asked: true, want: [] })) });
  await settle(phone.page);
  if (keepPhone) await setHidden(phone.page, true);
  else { await phone.page.close(); phone.page = null; }
  for (const d of [2, 1]) {
    await open(web, today10 - d * DAY + 7200e3);
    await study(web.page);
    // and, on the web only: a setting, the daily goal, game data
    if (d === 1) await web.page.evaluate(() => { S.dailyGoal = 150; S.prefs.grandma = !S.prefs.grandma; S.games.lastGameId = "web-was-here"; saveState(); });
    await settle(web.page);
  }
  const before = await snap(web.page);
  await web.page.close(); web.page = null;
  return { cloud, web, phone, before };
}
// What a plain sync gives today (the reference for the other scenarios).
let reference = null;
async function checkBoth(name, s, extra = () => {}, onWeb = null) {
  await settle(s.phone.page);
  const ph = await snap(s.phone.page);
  await s.phone.page.close(); s.phone.page = null;
  await open(s.web, today10 + 600e3); await settle(s.web.page);
  const wb = await snap(s.web.page);
  if (onWeb) await onWeb();
  for (const [who, x] of [["phone", ph], ["web", wb]]) {
    ok(x.streak === s.before.streak && x.streak >= 2, `${name}: ${who} keeps the streak (${x.streak})`, JSON.stringify(x.kept));
    ok(x.known >= s.before.known, `${name}: ${who} keeps every Known word (${x.known})`, `before ${s.before.known}`);
    ok(x.exp >= s.before.exp, `${name}: ${who} keeps the XP`, `${x.exp} < ${s.before.exp}`);
    ok(JSON.stringify(x.other) === JSON.stringify(s.before.other), `${name}: ${who} keeps the web's settings and game data`, JSON.stringify(x.other));
    if (reference) ok(x.plan.leave === reference.plan.leave && x.plan.reviews >= reference.plan.reviews, `${name}: ${who}'s plan made from the real words (${x.plan.reviews} reviews, ${x.plan.leave} left for later)`, JSON.stringify(reference.plan));
  }
  extra(ph, wb);
  await s.web.ctx.close(); await s.phone.ctx.close();
  return wb;
}

for (const sc of SCENARIOS) {
  console.log(`\n== ${sc}`);
  const s = await setup({ keepPhone: sc.startsWith("resume") });
  if (sc === "plain") {
    await open(s.phone, today10);
    reference = await checkBoth(sc, s);
  } else if (sc === "damaged") {
    // the phone is in sync with the newest cloud; then its own copy is damaged
    // (its sync record isn't): the next opens must not send an empty copy up
    await open(s.phone, today10 - 3600e3); await settle(s.phone.page);
    const words = await s.phone.page.evaluate(() => Object.keys(S.words).length), ref0 = reference;
    reference = await snap(s.phone.page); // (today's plan, made an hour before the other scenarios': the same one must come back)
    for (const how of ["cut", "gone", "packed"]) {
      await s.phone.page.close(); s.phone.page = null;
      const pg = await s.phone.ctx.newPage(); await pg.goto(BASE + "/sw.js");
      await pg.evaluate(([k, how]) => { const v = localStorage.getItem(k); if (how === "gone") localStorage.removeItem(k); else localStorage.setItem(k, how === "cut" ? v.slice(0, v.length >> 1) : "~Z1:900:123:abc"); }, [KEY, how]);
      await pg.close();
      await open(s.phone, today10 + 60e3); await study(s.phone.page, 3); await settle(s.phone.page);
      const now = await s.phone.page.evaluate(() => Object.keys(S.words).length);
      ok(now >= words, `damaged: the copy ${how}: every word record back from the cloud (${now} of ${words})`);
    }
    await checkBoth(sc, s);
    reference = ref0;
  } else if (sc === "tap") {
    s.phone.delay = 4000; // every cloud call takes 4 s
    await open(s.phone, today10, { during: async pg => { await tapLong(pg); ok(!(await pg.evaluate(() => initialLoadComplete)), "tap: Long tapped before the sync finished"); } });
    s.phone.delay = 0;
    await checkBoth(sc, s, (ph, wb) => ok(ph.sessionLen === "long" && wb.sessionLen === "long", "tap: the tap on Long is kept"));
  } else if (sc === "timeout") {
    s.phone.hang = 1;
    await open(s.phone, today10, { waitLoad: false, during: async pg => {
      await tapLong(pg);
      await pg.waitForTimeout(26000); // past the 20 s read timeout and the old 5 s unblock
      const cloudSaved = JSON.parse(s.cloud.gv5_de).savedAt;
      ok(cloudSaved < today10, "timeout: nothing written over the cloud before it was read", String(cloudSaved));
    } });
    await s.phone.page.waitForFunction(() => initialLoadComplete && !loadInFlight, null, { timeout: 60000 }); // the retry gets through
    await checkBoth(sc, s, (ph, wb) => ok(wb.sessionLen === "long", "timeout: the tap reaches the web after the retry"));
  } else if (sc === "offline") {
    s.phone.failReads = true;
    await open(s.phone, today10, { waitLoad: false, during: pg => pg.waitForFunction(() => typeof study !== "undefined" || typeof applyCorrect === "function") });
    await s.phone.page.waitForTimeout(1500);
    const n = await study(s.phone.page, 25);
    ok(n === 25, "offline: 25 answers on the phone");
    s.phone.failReads = false;
    await s.phone.page.evaluate(() => resumeSync(true));
    await s.phone.page.waitForFunction(() => initialLoadComplete && !loadInFlight, null, { timeout: 60000 });
    await checkBoth(sc, s, (ph, wb) => {
      ok(ph.qday === wb.qday && wb.qok >= 25, `offline: today's answers count on both (${wb.qok})`);
      ok(wb.totalCorrect >= s.before.totalCorrect + 25, "offline: total right answers add up", `${wb.totalCorrect} vs ${s.before.totalCorrect}`);
    });
  } else if (sc === "repair") {
    // The web as 2026-10-11's sync left it: kept days cut back, today's
    // plan made from the phone's old words (a big backlog, v4).
    await open(s.web, today10 + 60e3);
    await s.web.page.evaluate(() => {
      S.quests.kept = S.quests.kept.slice(0, 1);
      const p = pathEnsurePlan();
      Object.assign(p, { v: 4, reviews: 40, leave: 150, target: 60, goal: 60 });
      saveLocalOnly();
    });
    const broken = await snap(s.web.page);
    ok(broken.streak < s.before.streak, `repair: streak broken first (${broken.streak})`);
    await open(s.web, today10 + 120e3);
    const fixed = await snap(s.web.page);
    ok(fixed.streak === s.before.streak, `repair: streak back on open (${fixed.streak})`, JSON.stringify(fixed.kept));
    ok(fixed.plan.leave === 0 && fixed.plan.reviews > 40, `repair: today's plan made again (${fixed.plan.reviews} reviews, ${fixed.plan.leave} left)`, JSON.stringify(fixed.plan));
    // without this device's event log: from the synced day history alone
    const alone = await s.web.page.evaluate(() => {
      localStorage.removeItem(USAGE_LOG_KEY); _usageBuf = null;
      S.quests.kept = S.quests.kept.slice(0, 1); _questDaysFor = null;
      questRestoreDays();
      return getDailyStreak();
    });
    ok(alone === s.before.streak, `repair: from the synced day history alone (${alone})`);
    await s.web.ctx.close(); await s.phone.ctx.close();
  } else if (sc === "course") {
    await open(s.web, today10 - DAY + 10800e3);
    const TX = APP === "fr" ? ["J'habite à Mexico et je ne parle pas allemand.", "Le matin, je ne bois pas de café, je prends le bus."] : ["Ich heiße Raul und wohne in Zürich.", "Am Morgen trinke ich Kaffee und fahre mit dem Tram."];
    const RX = APP === "fr" ? [/Mexico/, /le bus/] : [/Zürich/, /Tram/];
    await s.web.page.evaluate(([sh, t]) => {
      cxPartBegin({ part: "testout", sec: "s0.neg" }); cxTestoutResult("s0.neg", 4, 8);
      cxSheetResult(sh, 1, true, "path"); cxDrillDone("s0.neg", 10, 12);
      cxJournalSave("w.me", t); saveState();
    }, [APP === "fr" ? "cxf.neg1" : "cx.neg1", TX[0]]);
    await settle(s.web.page); await s.web.page.close(); s.web.page = null;
    s.phone.failReads = true;
    await open(s.phone, today10, { waitLoad: false, during: pg => pg.waitForFunction(() => typeof cxJournalSave === "function") });
    await s.phone.page.waitForTimeout(1500);
    await s.phone.page.evaluate(t => { cxJournalSave("w.day", t); saveState(); }, TX[1]);
    s.phone.failReads = false;
    await s.phone.page.evaluate(() => resumeSync(true));
    await s.phone.page.waitForFunction(() => initialLoadComplete && !loadInFlight, null, { timeout: 60000 });
    await checkBoth(sc, s, (ph, wb) => {
      for (const [who, x] of [["phone", ph], ["web", wb]]) {
        ok(x.course && x.course.texts.length === 2 && x.course.texts.some(t => RX[0].test(t)) && x.course.texts.some(t => RX[1].test(t)), `course: ${who} has both texts`, JSON.stringify(x.course));
        ok(x.course && x.course.done && x.course.rules === 4, `course: ${who} has the section done and its 4 rules`, JSON.stringify(x.course));
      }
      const docs = Object.keys(s.cloud).filter(k => /_writing_/.test(k));
      const n = docs.reduce((a, k) => a + JSON.parse(s.cloud[k]).wr.length, 0);
      ok(docs.length >= 1 && n === 2, `course: the cloud holds both texts in the writing doc(s) (${docs.join(", ")})`);
      ok(!RX.some(r => r.test(s.cloud[KEY])), `course: no text in the main doc (${KEY})`);
      ok(docs.every(k => k.startsWith(KEY + "_")), `course: the writing docs are the ${APP} app's own`, docs.join());
    });
  } else if (sc.startsWith("resume")) {
    const pg = s.phone.page, touched = sc === "resume-touched";
    await pg.clock.setSystemTime(today10);
    s.phone.delay = 3000; // every cloud call takes 3 s
    await setHidden(pg, false);
    await pg.waitForTimeout(300);
    if (touched) ok(await study(pg, 5) === 5 && await pg.evaluate(() => !!loadInFlight), "resume-touched: 5 answers on the phone while it syncs");
    const early = await pg.evaluate(() => ({ inFlight: !!loadInFlight, plan: S.path.plan && { day: S.path.plan.day, leave: S.path.plan.leave, pre: S.path.plan.pre },
      logged: (usageDay().plan || {}).od, brk: usageDay().brk && usageDay().brk.od }));
    ok(early.inFlight && early.plan && early.plan.day === (await pg.evaluate(() => studyToday())), `${sc}: today's plan drawn while the sync is still running`, JSON.stringify(early));
    ok(early.plan && early.plan.leave > 0, `${sc}: (that plan saw the web's two days as a backlog: ${early.plan && early.plan.leave} left for later)`);
    await pg.waitForFunction(() => !loadInFlight, null, { timeout: 60000 });
    s.phone.delay = 0;
    await settle(pg);
    const after = await pg.evaluate(() => ({ plan: S.path.plan && { leave: S.path.plan.leave, reviews: S.path.plan.reviews, pre: S.path.plan.pre },
      due: pathScan(true).due, od: pathScan(true).overdue, log: usageDay().plan, brk: usageDay().brk }));
    ok(after.plan && !after.plan.pre, `${sc}: the plan isn't left marked as made before the sync`, JSON.stringify(after.plan));
    ok(after.log && after.log.od === after.od && after.log.due === after.due, `${sc}: the usage log's morning numbers are the real ones (${after.log && after.log.due}/${after.log && after.log.od} vs ${after.due}/${after.od})`, JSON.stringify(after.log));
    ok(!after.brk || after.brk.od === after.od, `${sc}: the brake's morning reading is the real one`, JSON.stringify(after.brk));
    // the plan as it would be made now, from the merged words
    const fresh = await pg.evaluate(() => {
      const keep = S.path.plan; S.path.plan = null; invalidatePathScan();
      const f = pathEnsurePlan(); S.path.plan = keep; invalidatePathScan();
      return { reviews: f.reviews, leave: f.leave };
    });
    ok(after.plan.leave === fresh.leave && after.plan.reviews === fresh.reviews, `${sc}: the phone's plan is the one made from the real words (${after.plan.reviews} reviews, ${after.plan.leave} left; made now: ${fresh.reviews}, ${fresh.leave})`);
    await checkBoth(sc, s, (ph, wb) => ok(ph.plan.leave === wb.plan.leave && ph.plan.reviews === wb.plan.reviews, `${sc}: phone and web have the same plan (${ph.plan.reviews} reviews, ${ph.plan.leave} left; web ${wb.plan.reviews}, ${wb.plan.leave})`));
  } else if (sc === "voice") {
    const vlog = pg => pg.evaluate(() => ({ flags: audioFlagText(), misses: audioMissText() }));
    await open(s.web, today10 + 60e3);
    await s.web.page.evaluate(() => { audioFlag("der Vater", "accent"); audioNoteMiss("Ein Satz vom Web."); });
    await settle(s.web.page); await s.web.page.close(); s.web.page = null;
    ok(/der Vater/.test(s.cloud.gv5_de_voice || "") && !/der Vater|Ein Satz vom Web/.test(s.cloud.gv5_de), "voice: the log goes up in its own doc, not the main one");
    // the phone still has lists from before the log synced (this device only)
    await open(s.phone, today10 + 120e3, { seed: () => {
      localStorage.setItem("gv_audio_flags_de", JSON.stringify([{ text: "die Straße", note: "cut off", at: Date.now() - 864e5, v: "old" }]));
      localStorage.setItem("gv_audio_miss_de", JSON.stringify(["Ein alter Satz vom Handy."]));
    } });
    let v = await vlog(s.phone.page);
    ok(v.flags === "die Straße | cut off\nder Vater | accent", "voice: the phone has its old flag and the web's", JSON.stringify(v));
    // (the old list kept no times: its phrases count as noted when they moved in)
    ok(v.misses === "Ein Satz vom Web.\nEin alter Satz vom Handy.", "voice: …and both phrases without a recording", JSON.stringify(v));
    ok(await s.phone.page.evaluate(() => localStorage.getItem("gv_audio_flags_de") === null && localStorage.getItem("gv_audio_miss_de") === null), "voice: the old per-device lists moved in (removed)");
    await settle(s.phone.page);
    ok(/die Straße/.test(s.cloud.gv5_de_voice) && /Ein alter Satz/.test(s.cloud.gv5_de_voice), "voice: the phone's old lists reach the cloud");
    // copy it out on the phone, then flag something new
    await s.phone.ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
    await s.phone.page.evaluate(() => { const o = showCelebrateToast; window.showCelebrateToast = (...a) => { window.__copied = true; o(...a); }; audioCopyForClaude(); });
    await s.phone.page.waitForFunction(() => window.__copied, null, { timeout: 5000 });
    const clip = await s.phone.page.evaluate(() => navigator.clipboard.readText());
    ok(await s.phone.page.evaluate(() => audioFlagCount() === 2 && audioMissCount() === 2), "voice: copying leaves the log as it is");
    // …then all of it gets fixed
    await s.phone.page.evaluate(() => _audioLogDone(_audioLogList("flags").slice(), _audioLogList("misses").slice()));
    ok(/die Straße \| cut off/.test(clip) && /der Vater \| accent/.test(clip) && /Ein alter Satz/.test(clip) && /Ein Satz vom Web/.test(clip), "voice: the copy has everything from both devices", clip);
    await s.phone.page.evaluate(() => audioFlag("das Haus", "too fast"));
    await settle(s.phone.page); await s.phone.page.close(); s.phone.page = null;
    // the web, offline on its old copy (still holding what was fixed), flags one more
    s.web.failReads = true;
    await open(s.web, today10 + 300e3, { waitLoad: false, during: pg => pg.waitForFunction(() => typeof audioFlag === "function" && typeof S === "object") });
    await s.web.page.waitForTimeout(1500);
    v = await vlog(s.web.page);
    ok(/der Vater/.test(v.flags), "voice: the web's offline copy still has the old flag", JSON.stringify(v));
    // …and the phrase the phone flagged after the copy, with a note of its own
    await s.web.page.evaluate(() => { audioFlag("das Haus", "cut off"); audioFlag("ein neues Wort", "web, offline"); });
    s.web.failReads = false;
    await s.web.page.evaluate(() => resumeSync(true));
    await s.web.page.waitForFunction(() => initialLoadComplete && !loadInFlight, null, { timeout: 60000 });
    v = await vlog(s.web.page);
    const both = "das Haus | too fast / cut off\nein neues Wort | web, offline";
    ok(v.flags === both && v.misses === "", "voice: after syncing, the web has only the new flags — the same phrase with both devices' notes", JSON.stringify(v));
    await settle(s.web.page); await s.web.page.close(); s.web.page = null;
    await open(s.phone, today10 + 400e3);
    await checkBoth(sc, s, (ph, wb) => {
      for (const [who, x] of [["phone", ph], ["web", wb]])
        ok(x.voice.flags === both && x.voice.misses === "", `voice: ${who} ends with the new flags and every note, nothing fixed comes back`, JSON.stringify(x.voice));
      ok(!/der Vater|die Straße|Ein alter Satz|Ein Satz vom Web/.test(s.cloud.gv5_de_voice), "voice: the cloud holds nothing that was fixed");
    }, async () => {
      // the admin "force download" replaces this copy with the cloud's — but
      // keeps a flag this device hadn't sent yet
      const pg = s.web.page;
      await pg.evaluate(async () => { audioFlag("nur hier", "not sent yet"); clearTimeout(syncTimeout); syncTimeout = null; forceDownloadNext = true; await loadFromCloud(); });
      ok(/nur hier \| not sent yet/.test(await pg.evaluate(() => audioFlagText())), "voice: a force download keeps a flag not sent yet");
    });
  } else if (sc === "outdated") {
    // newer sync rules saved the cloud
    const meta = JSON.parse(s.cloud.gv5_de); meta._p = 99; s.cloud.gv5_de = JSON.stringify(meta);
    const before = s.cloud.gv5_de;
    let navs = 0;
    const pg = await s.phone.ctx.newPage();
    pg.on("framenavigated", f => { if (f === pg.mainFrame()) navs++; });
    await pg.clock.install({ time: today10 }); await pg.clock.resume();
    await pg.goto(BASE + "/de/index.html");
    await pg.waitForTimeout(4000);
    await pg.evaluate(() => { setSessionLen("long"); });
    await pg.waitForTimeout(4000);
    ok(navs === 2, `outdated: reloaded once for the new code, no loop (${navs} loads)`);
    ok(s.cloud.gv5_de === before, "outdated: nothing written over the newer cloud");
    ok(/reopen/.test(await pg.evaluate(() => document.getElementById("sync-status").textContent)), "outdated: tells you to reopen the app");
    await s.web.ctx.close(); await s.phone.ctx.close();
  }
}
await browser.close();
console.log(`\nsync sim: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
