// Every quest, done the way a person does it: the quest is put on the day's
// list as the generator would draw it (its own ok / params / target), its Go
// button is tapped again and again, and whatever opens is played — Today
// sessions, focus sessions, games, bosses, the Daily Challenge — until the
// quest pays. A quest the app offers must be finishable the same day.
// Two moments: the morning (the whole day ahead) and the evening with the
// day's work done (a 🎲 reroll or a free swap draws from the same quests).
//   node t-natural.mjs [--save state.json] [--only b_up,c_best] [--part 1/4] [--when morning|evening]
//     [--acc 0.9] [--rounds 8] [--len quick] [--day-file f]  (APP=fr: the French app)
//   --save: a real saved state (private, never in git), else the test profile.
//   (serve the repo root on :8765)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(path.join(here, "../audio/tests/package.json"))("playwright-core");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const APP = process.env.APP || "de", BASE = process.env.BASE || "http://localhost:8765";
const ACC = +arg("acc", 0.9), ROUNDS = +arg("rounds", 8), LEN = arg("len", "quick"), SAVE = arg("save", ""), WHEN = arg("when", "morning");
const ONLY = arg("only", "").split(",").filter(Boolean), [PI, PN] = arg("part", "1/1").split("/").map(Number);
const DAY = arg("day", SAVE ? "2026-12-29" : ""); // (the profile's own "today": the real one)
const VERBOSE = process.argv.includes("--v");
const player = fs.readFileSync(path.join(here, "natural-player.js"), "utf8");
const root = process.env.PLAYWRIGHT_BROWSERS_PATH || "/opt/pw-browsers";
const exe = fs.readdirSync(root).filter(d => d.startsWith("chromium-")).sort().reverse().map(d => path.join(root, d, "chrome-linux", "chrome")).find(p => fs.existsSync(p));
const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
const TZ = process.env.TZID || "Europe/Athens";

let raw = SAVE ? fs.readFileSync(SAVE, "utf8") : "";
async function open(hour) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: TZ, reducedMotion: "reduce" });
  const page = await ctx.newPage(), errs = [];
  page.on("pageerror", e => errs.push(String(e.stack || e).slice(0, 700)));
  await page.route(/gstatic\.com|googleapis\.com|firebaseio|google\.com/, r => r.abort());
  const day = DAY || new Date().toISOString().slice(0, 10);
  // (Athens: 2 h ahead of UTC in winter, 3 in summer)
  const off = new Date(day + "T12:00Z").toLocaleString("en-GB", { timeZone: TZ, hour: "2-digit", hour12: false }) - 12;
  const [h, m] = hour.split(":").map(Number);
  await page.clock.install({ time: new Date(Date.parse(day + "T00:00Z") + ((h - off) * 60 + m) * 60000) });
  await page.goto(`${BASE}/${APP}/index.html`);
  await page.waitForFunction(() => typeof S !== "undefined" && typeof ALL_GROUPS !== "undefined");
  if (!raw) {
    raw = await page.evaluate(src => { eval(src + "\nwindow.vxTestProfile = vxTestProfile;"); const st = window.vxTestProfile(); st.lvCurve = 2; return JSON.stringify(st); },
      fs.readFileSync(path.join(here, "../verb-track", APP === "fr" ? "profile-fr.js" : "profile.js"), "utf8"));
  }
  await page.evaluate(raw => { localStorage.setItem(APP_CONFIG.storageKey, raw); localStorage.setItem(AUDIO_PREF, JSON.stringify({ asked: true, want: [] })); }, raw);
  await page.reload();
  await page.waitForFunction(() => typeof S !== "undefined" && S.words && Object.keys(S.words).length > 500);
  await page.clock.runFor(1500);
  await page.evaluate(player);
  await page.evaluate(([LEN]) => {
    S.path.sessionLen = LEN;
    window.vxUmlautAsk = (host, ch, onPick) => { onPick(true, ch.right); return true; };
    GAMES.forEach(g => { try { localStorage.setItem("gv_game_intro_" + g.id, "1"); } catch (e) {} });
    questEnsureToday();
  }, [LEN]);
  return { page, errs, close: () => ctx.close() };
}
// Whatever is on screen, to its end. → seconds it took a person
async function play(page) {
  let secs = 0;
  for (let i = 0; i < 2500; i++) {
    const r = await page.evaluate(acc => { try { return NP.step(acc); } catch (e) { return { err: String(e.stack || e).slice(0, 300) }; } }, ACC);
    if (r.err) return { secs, err: r.err };
    if (r.idle) return { secs };
    // (outside a game no clock runs: straight to the moment)
    if (r.game) await page.clock.runFor(r.ms); else await page.clock.fastForward(r.ms);
    secs += r.ms / 1000;
  }
  return { secs, err: "did not end: " + await page.evaluate(() => (document.getElementById("main-screen") || document.body).innerText.slice(0, 200).replace(/\n/g, " | ")) };
}
const home = page => page.evaluate(() => { if (typeof quitAllGames === "function") quitAllGames(); gameRun = null; if (pathSession) endPathSession(true); NP.plan = {}; closeSettings && closeSettings(); backToMenu(); });

const HOURS = { d_night: "21:05", d_lunch: "12:10" };
let ids = await (async () => { const p = await open("07:30"); const l = await p.page.evaluate(() => QT.filter(t => !t.retired).map(t => t.id)); await p.close(); return l; })();
ids = ids.filter(id => !ONLY.length || ONLY.includes(id)).filter((_, i) => i % PN === PI - 1);
// The evening: the day's work played first — once, every quest starts from it
// (--day-file: kept there, for the other parts to start from too).
if (WHEN === "evening") {
  const f = arg("day-file", "");
  if (f && fs.existsSync(f)) raw = fs.readFileSync(f, "utf8");
  else {
    const { page, close } = await open("07:00");
    for (let k = 0; k < 14 && await page.evaluate(() => pathOwed(true).total > 0); k++) { await page.evaluate(() => startPathSession("long", { noBonus: true })); await play(page); await home(page); await page.clock.runFor(60000); }
    raw = await page.evaluate(() => { saveState(); return JSON.stringify(S); });
    console.log(`  the day's work: ${await page.evaluate(() => S.quests.m.ok + " right answers, still owed " + pathOwed(true).total)}`);
    await close();
    if (f) fs.writeFileSync(f, raw);
  }
}
// Quests of a situation the state may not be in: the situation made first,
// if the quest isn't offered as it is.
const SETUP = {
  b_heal: () => { metKeys(4).forEach(k => { S.words[k].rp = 1; }); },
  b_flags: () => { metKeys(4).forEach(k => { S.words[k].fl = 1; }); },
  b_rescue: () => { metKeys(8).forEach(k => { const ws = S.words[k]; ws.pk = 5; ws.st = 3; ws.sAt = Date.now() - 20 * 864e5; ws.dueAt = Date.now() - 864e5; }); },
  b_comeback: () => { S.quests.missedYesterday = metKeys(8); },
  a_vxfix: () => { vxCatalog().filter(it => { const ws = S.words[vxKey(it.id)]; return ws && ws.st; }).slice(0, 4).forEach(it => { S.words[vxKey(it.id)].rp = 1; }); },
  b_finish: () => { const d = pathFrontier(pathScan()).decks.find(d => d.avail > 8), deck = getDeck(d.id); unmetIndices(deck, 999).slice(5).forEach(i => { Object.assign(getWS(d.id, i), { st: 3, pk: 3, k: 1, sAt: Date.now() - 864e5, dueAt: Date.now() + 9 * 864e5, correct: 3, streak: 3 }); }); },
  b_anki: () => { S.ankiLastUsed = todayISO(); }, d_ankiwild: () => { S.ankiLastUsed = todayISO(); },
};
let bad = 0, never = [], done = 0;
for (const id of ids) {
  const { page, errs, close } = await open(WHEN === "morning" ? "07:30" : "19:00");
  try {
    if (SETUP[id] && !await page.evaluate(id => { try { return !!byId(id).ok(questContext()); } catch (e) { return false; } }, id)) await page.evaluate(src => {
      window.metKeys = n => Object.keys(S.words).filter(k => { const i = k.lastIndexOf("_"), d = getDeck(k.slice(0, i)), ws = S.words[k]; return d && d.words[+k.slice(i + 1)] && ws.st >= 2 && ws.st <= 4 && !ws.rt && !ws.sk && !slipWaits(ws); }).slice(0, n);
      eval("(" + src + ")()"); invalidatePathScan(); }, SETUP[id].toString());
    const q = await page.evaluate(id => {
      questEnsureToday();
      const t = byId(id), Q = S.quests, ctx = questContext(), rng = seededRandom(hashString(Q.day + id));
      let ok = false; try { ok = !!t.ok(ctx); } catch (e) { return { why: String(e) }; }
      if (id === "a_plan") ok = !!ctx.plan;
      if (!ok || t.audio && !ctx.audio) return { ok: false };
      const i = Q.list.findIndex(q => q.slot === t.slot), nq = makeQuest(t, ctx, rng, t.slot);
      if (id === "d_mystery") nq.hidden = makeQuest(byId("d_run"), ctx, rng, "D");
      Q.list[i] = nq; window._q = nq; questRecompute(true);
      return { ok: true, i, title: questTitle(nq, true), target: nq.target, prog: nq.prog, done: nq.done, go: typeof t.go === "function" ? t.go(nq) : t.go };
    }, id);
    if (!q.ok) { never.push(id); if (VERBOSE) console.log(`  – ${id}: not offered ${q.why || ""}`); continue; }
    const steps = []; let k = 0, st = q, err = "";
    // (a quest of an hour: straight to that hour)
    const at = HOURS[id], from = WHEN === "morning" ? 450 : 1140, mins = at ? (+at.slice(0, 2)) * 60 + +at.slice(3) - from : 0;
    if (mins > 0) await page.clock.runFor(mins * 60000);
    // (what rides along Today has the day's sessions to do it: a plan of 185 is ~14 Quick ones)
    const max = String(q.go).startsWith("path") ? Math.max(ROUNDS, 16, Math.ceil(q.target / 8)) : ROUNDS;
    for (; k < max && !st.done; k++) {
      if (id === "a_twosess" && k) await page.clock.runFor(3 * 3600e3);
      const what = await page.evaluate(([i, k]) => { const Q = S.quests, q = Q.list[i], t = byId(q.tpl), go = typeof t.go === "function" ? t.go(q) : t.go; if (go === "hub") return "hub:" + NP.hub(q, k); questGo(i); return go; }, [q.i, k]);
      await page.clock.runFor(700);
      const r = await play(page);
      if (r.err) { err = r.err; steps.push(`${what} ERR`); break; }
      await home(page); await page.clock.runFor(30000);
      st = await page.evaluate(i => { questEnsureToday(); const q = S.quests.list[i]; return { done: q.done, prog: q.prog, target: q.target, tpl: q.tpl, same: q === window._q || q.tpl === window._q.tpl, extra: NP.noAns || 0, odd: NP.odd, confirm: NP.confirm || "" }; }, q.i);
      steps.push(`${what} ${Math.round(r.secs)}s→${st.prog}`);
      if (st.tpl !== id) { err = `swapped for ${st.tpl}`; break; }
    }
    const good = st.done && !err && !errs.length;
    if (good) done++; else bad++;
    if (!good || VERBOSE) console.log(`${good ? "  ✓" : "  ✗"} ${id} “${q.title}” ${st.prog}/${st.target} in ${k}${err ? " — " + err : ""}${errs.length ? " — page error: " + errs[0] : ""}${st.extra ? ` (no answer known ×${st.extra})` : ""}${(st.odd || []).length ? ` (right answers not taken: ${[...new Set(st.odd)].slice(0, 5).join(" · ")})` : ""} · ${steps.join(", ")}`);
  } catch (e) { bad++; console.log(`  ✗ ${id}: ${String(e).slice(0, 400)}`); }
  finally { await close(); }
}
console.log(`natural (${APP}, ${WHEN}${SAVE ? ", save" : ""}): ${done} done, ${bad} not${never.length ? ` · not offered now: ${never.join(" ")}` : ""}`);
await browser.close();
process.exit(bad ? 1 : 0);
