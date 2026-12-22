// The Personal Hub's two docs (js/hub-summary.js), in the real app against
// an in-memory Firestore (the same fake as sim-two-devices.mjs):
//
//   summary   after the first load and a save, gv5_de_hub holds the
//             summary (JSON in `j`): words, due words, verbs, rules,
//             exam, writing (with what each text was about), 14 days —
//             and none of the sync protocol's stamps; the sync's own docs
//             never mention it
//   quiet     a burst of saves writes the summary at most once a minute,
//             and nothing when it didn't change
//   broken    a summary that throws never stops a save from landing
//   marks     the agent ticks a text in gv5_de_hubmarks: the app ticks it,
//             the writing doc in the cloud gets the tick, the summary's
//             "open" count drops — and a second device gets the tick
//             through the normal sync; bad dates and unknown ids change
//             nothing, a tick made by hand stays as it was
//   french    the French app writes no Hub doc
//
// DUMP=<dir> node test-hub.mjs summary  also writes the cloud's Hub + writing docs to <dir>, so
// tools/hub/bridge.py --from-dir <dir> can push the app's real output to a local Hub.
// Serve the repo root (python3 -m http.server 8765), `npm install` once in
// ../audio/tests (playwright-core), then: node test-hub.mjs [scenario…]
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
const SCENARIOS = process.argv.slice(2).length ? process.argv.slice(2) : ["summary", "quiet", "broken", "marks", "deletes", "french"];
function chrome() {
  const root = process.env.PLAYWRIGHT_BROWSERS_PATH || "/opt/pw-browsers";
  for (const d of fs.readdirSync(root).filter(d => d.startsWith("chromium-")).sort().reverse()) {
    const p = path.join(root, d, "chrome-linux", "chrome");
    if (fs.existsSync(p)) return p;
  }
}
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
const profileSrc = fs.readFileSync(path.join(here, "../verb-track/profile.js"), "utf8");

async function device(cloud, name) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await serveFromDisk(ctx);
  const dev = { name, ctx, page: null, writes: [] };
  await ctx.exposeFunction("__fs", async (op, arg) => {
    if (op === "get") return cloud[arg] ? JSON.parse(cloud[arg]) : null;
    if (op === "all") return Object.fromEntries(Object.entries(cloud).map(([k, v]) => [k, JSON.parse(v)]));
    if (op === "commit") { arg.forEach(([id, d]) => { cloud[id] = JSON.stringify(d); dev.writes.push(id); }); return true; }
  });
  await ctx.route(/gstatic\.com|googleapis\.com/, r => r.abort());
  await ctx.route(/firebase-app-compat/, r => r.fulfill({ contentType: "text/javascript", body: STUB }));
  return dev;
}
async function open(dev, { seed, app = "de" } = {}) {
  if (dev.page) await closePage(dev.page);
  const page = await dev.ctx.newPage();
  page.on("pageerror", e => { fail++; console.log(`  ✗ [${dev.name}] page error`, String(e).slice(0, 200)); });
  await page.goto(`${BASE}/${app}/index.html`);
  if (seed) { await page.evaluate(seed); await page.goto(`${BASE}/${app}/index.html`); }
  await page.waitForFunction(() => initialLoadComplete && !loadInFlight, null, { timeout: 60000 });
  await page.waitForTimeout(300);
  dev.page = page;
  return page;
}
const settle = p => p.evaluate(async () => {
  if (initialLoadComplete) await commitToFirestore();
  while (commitInFlight || loadInFlight || syncTimeout || (typeof _hubWriting !== "undefined" && _hubWriting)) await new Promise(r => setTimeout(r, 100));
});
const seedProfile = new Function(`${profileSrc}; const st = vxTestProfile(); st.lvCurve = 2;
  localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(st)); localStorage.setItem(AUDIO_PREF, JSON.stringify({ asked: true, want: [] }));`);
const addDaysJs = (ymd, n) => { const d = new Date(ymd + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const hubOf = cloud => { const d = cloud.gv5_de_hub && JSON.parse(cloud.gv5_de_hub); return d ? { doc: d, j: JSON.parse(d.j) } : null; };
const waitHub = async (p, cloud, pred = () => true, ms = 8000) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { const h = hubOf(cloud); if (h && pred(h)) return h; await p.waitForTimeout(150); }
  return hubOf(cloud);
};

for (const sc of SCENARIOS) {
  console.log(`\n== ${sc}`);
  const cloud = {};
  if (sc === "summary") {
    const dev = await device(cloud, "web");
    const p = await open(dev, { seed: seedProfile });
    await settle(p);
    await p.evaluate(() => {
      cxJournalSave("w.me", "Ich heiße Raul und wohne in Zürich. Ich arbeite in einem Büro.");
      // an old text, corrected long ago (ticked by hand): the Hub must still learn what it was about
      cxWritingStore()["2025"] = [{ id: "old1", d: "2025-06-01", p: "wb.a1.03", t: "Im Kühlschrank ist Milch.", w: 5, c: "2025-06-03" }];
      // a word I keep getting wrong (recently): gender, three times
      const today = studyToday();
      const key = Object.keys(S.words).find(k => /^a1_/.test(k) && S.words[k].st === 3 && _learnWord(k) && /^(der|die|das) /.test(gameForm(_learnWord(k))));
      Object.assign(S.words[key], { wrong: 6, correct: 2, streak: 0, mastered: false, mx: { gender: 3, spelling: 1 }, mh: [[addDays(today, -9), "path", "spelling", "x"], [addDays(today, -2), "path", "gender", "die falsch"], [today, "drill", "gender", "der falsch"]] });
      window.__attnKey = key;
      // Review's lists: a new word missed, then recalled unaided on 3 days since (settled: not listed); one missed
      // once against 7 right (fine: not listed); one missed twice, recalled on 2 days and once BEFORE its last miss
      // (listed, 2 days counted); and an old word (Known once) missed two days ago (slipping)
      const free = k => k !== key && !S.words[k].mh && _learnWord(k);
      const settled = Object.keys(S.words).find(k => /^a1_/.test(k) && S.words[k].st === 3 && !S.words[k].mastered && free(k));
      Object.assign(S.words[settled], { wrong: 2, correct: 3, streak: 3, mx: { meaning: 2 }, mh: [[addDays(today, -4), "path", "meaning", "etwas"]], td: [addDays(today, -3), addDays(today, -1), today] });
      const fine = Object.keys(S.words).find(k => /^a1_/.test(k) && S.words[k].st === 3 && !S.words[k].mastered && free(k) && k !== settled);
      Object.assign(S.words[fine], { wrong: 1, correct: 7, streak: 0, mx: { confused: 1 }, mh: [[addDays(today, -1), "path", "confused", "etwas"]] });
      const half = Object.keys(S.words).find(k => /^a1_/.test(k) && S.words[k].st === 3 && !S.words[k].mastered && free(k) && ![settled, fine].includes(k));
      Object.assign(S.words[half], { wrong: 2, correct: 6, streak: 2, mx: { confused: 2 }, mh: [[addDays(today, -5), "path", "confused", "etwas"]], td: [addDays(today, -6), addDays(today, -2), today] });
      const slip = Object.keys(S.words).find(k => /^a1_/.test(k) && S.words[k].st === 5 && free(k) && ![settled, fine, half].includes(k));
      Object.assign(S.words[slip], { wrong: 1, correct: 9, streak: 0, mastered: true, mx: { confused: 1 }, mh: [[addDays(today, -2), "path", "confused", "anders"]] });
      window.__listKeys = { settled, fine, half, slip };
      // a verb form missed this week (conjugation trouble) — and one that only left out its umlaut (never counts)
      migrateLearn();
      S.learn.verbs.machen = { t: { pf: [3, 2] }, pe: {}, mx: { participle: 2 }, mh: [[addDays(today, -3), "pf", "ich", "habe gemacht en", "habe gemacht", "participle"], [today, "pf", "er", "hat machen", "hat gemacht", "participle"]] };
      S.learn.verbs.hören = { t: { pr: [1, 1] }, pe: {}, mx: { spelling: 1 }, mh: [[today, "pr", "du", "horst", "hörst", "spelling"]] };
      // and one that was hard long ago but is Strong now, nothing missed for months: solved
      const old = Object.keys(S.words).find(k => k !== key && /^a1_/.test(k) && S.words[k].st === 6);
      Object.assign(S.words[old], { wrong: 9, correct: 30, mx: { gender: 5 }, mh: [["2026-01-05", "path", "gender", "das alt"]] });
      window.__solvedKey = old;
      // accents / ß never count: a word missed only by leaving out ä/ö/ü/ß — as "umlaut", and as an older
      // "spelling" record whose answer is the right form without its accents
      // (words that exist once: a copy of the same word in another deck carries its own record)
      const formCount = {};
      Object.keys(S.words).forEach(k => { const x = _learnWord(k); if (x && S.words[k].st) { const f = gameForm(x); formCount[f] = (formCount[f] || 0) + 1; } });
      const ks = Object.keys(S.words).filter(k => /^a1_/.test(k) && S.words[k].st === 3 && k !== key && /[äöüß]/i.test(gameForm(_learnWord(k))) && formCount[gameForm(_learnWord(k))] === 1);
      const fold = x => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss");
      Object.assign(S.words[ks[0]], { wrong: 7, correct: 1, mx: { umlaut: 7 }, mh: [[today, "path", "umlaut", fold(gameForm(_learnWord(ks[0])))]] });
      const plain = fold(gameForm(_learnWord(ks[1]))).toLowerCase();
      Object.assign(S.words[ks[1]], { wrong: 5, correct: 1, mx: { spelling: 5 }, mh: [1, 2, 3, 4, 5].map(i => [addDays(today, -i), "path", "spelling", plain]) });
      window.__accentKeys = ks.slice(0, 2);
      // a mix-up: I typed the other word (twice), and Today is practising them as a pair
      const pk = Object.keys(S.words).filter(k => /^a1_/.test(k) && S.words[k].st >= 3 && ![key, old, ...ks.slice(0, 2)].includes(k)).slice(0, 2);
      const [wa, wb] = pk.map(k => _learnWord(k));
      S.words[pk[0]].mh = [[addDays(today, -3), "path", "confused", gameForm(wb)], [addDays(today, -1), "path", "confused", wb.de || gameForm(wb)]];
      S.words[pk[0]].mx = { confused: 2 };
      S.words[pk[0]].mix = { [pk[1]]: { s: addDays(today, -1), d: [today] } };
      S.words[pk[1]].mix = { [pk[0]]: { s: addDays(today, -1), d: [] } };
      window.__pairForms = [gameForm(wa), gameForm(wb)];
      saveState();
    });
    await settle(p);
    await p.evaluate(() => { _hubLastWriteAt = 0; return hubAfterSync(currentUser); });
    const h = await waitHub(p, cloud, h => h.j.writing && h.j.writing.total === 2);
    ok(!!h, "the summary doc is written", Object.keys(cloud).join(", "));
    if (h) {
      const j = h.j;
      ok(h.doc.v === 1 && typeof h.doc.j === "string" && typeof h.doc.at === "number", "doc shape { v: 1, j: string, at }", Object.keys(h.doc).join(","));
      ok(!("_dev" in h.doc) && !("_seen" in h.doc) && !("_at" in h.doc) && !("_p" in h.doc), "no sync stamps on it", Object.keys(h.doc).join(","));
      ok(j.v === 1 && j.app === "gv5_de" && /^\d{4}-\d{2}-\d{2}$/.test(j.day), "v, app, day", `${j.v} ${j.app} ${j.day}`);
      const inPage = await p.evaluate(() => { const s = pathScan(true); let met = 0; Object.values(S.words).forEach(ws => { if (ws && ws.st) met++; }); return { met: s.met, due: s.due, total: s.total }; });
      ok(j.words && j.words.met === inPage.met && j.words.total === inPage.total, `words: the app's own numbers (met ${j.words && j.words.met} of ${j.words && j.words.total})`, JSON.stringify(inPage));
      ok(j.words && Object.keys(j.words.tiers).join() === "learning,familiar,known,strong,locked", "words: the five tiers", JSON.stringify(j.words && j.words.tiers));
      ok(Array.isArray(j.dueWords) && j.dueWords.length > 0 && j.dueWords.length <= 40, `due words: listed, at most 40 (${j.dueWords.length}; ${j.words.due} due in all)`);
      ok(j.dueWords.every(x => x.w && typeof x.en === "string" && x.tier && typeof x.fix === "boolean" && typeof x.late === "number"), "due words: word, meaning, tier, fix, days late", JSON.stringify(j.dueWords[0]));
      const fixIdx = j.dueWords.map(x => x.fix);
      ok(fixIdx.indexOf(false) === -1 || fixIdx.lastIndexOf(true) < fixIdx.indexOf(false), "due words: the ones to fix first");
      ok(j.dueWords.every(x => !/^cx/.test(x.w)), "due words: no course rules among them");
      ok(Array.isArray(j.hardWords) && j.hardWords.length <= 25 && new Set(j.hardWords.map(x => x.w)).size === j.hardWords.length, `needs attention: ≤ 25, each once (${j.hardWords.length})`);
      const forms = await p.evaluate(() => [gameForm(_learnWord(window.__attnKey)), gameForm(_learnWord(window.__solvedKey))]);
      const attn = j.hardWords.find(x => x.w === forms[0]);
      ok(attn && j.hardWords.indexOf(attn) < 5, `needs attention: a word missed 3× lately is near the top (#${attn ? j.hardWords.indexOf(attn) + 1 : "–"})`);
      ok(attn && attn.last.length === 3 && attn.last[0].gave === "der falsch" && /gender/.test(attn.last[0].type) && attn.last[0].d === j.day, "needs attention: the last wrong answers, newest first, with their kind", JSON.stringify(attn && attn.last));
      ok(attn && attn.types[0].label && attn.types[0].n === 3 && attn.lastMiss === j.day && typeof attn.due === "boolean" && Array.isArray(attn.flags), "needs attention: mistake types, last miss, due, flags", JSON.stringify(attn && { types: attn.types, flags: attn.flags }));
      ok(!j.hardWords.some(x => x.w === forms[1]), "needs attention: a Strong word with no miss for weeks is not listed (solved)");
      const accentForms = await p.evaluate(() => window.__accentKeys.map(k => gameForm(_learnWord(k))));
      ok(!j.hardWords.some(x => accentForms.includes(x.w)), "accents / ß never count: a word missed only without its ä/ö/ü/ß is not listed", JSON.stringify(accentForms));
      ok(!j.hardWords.some(x => x.last.some(l => /umlaut|ä\/ö\/ü\/ß/.test(l.type)) || x.types.some(t => /ä\/ö\/ü\/ß/.test(t.label))), "accents / ß never count: no such wrong answer or kind on any word");
      ok(!j.mistakes.some(m => m.t === "umlaut"), "accents / ß never count: not among the mistake types");
      const pf = await p.evaluate(() => window.__pairForms);
      const mix = (j.mixups || []).find(x => [x.a, x.b].sort().join("|") === [...pf].sort().join("|"));
      ok(mix && mix.n === 2 && mix.open === true && mix.need === 2 && mix.right === 0, "mix-ups: the pair, typed twice, practised as a pair (0 of 2 days on both)", JSON.stringify(mix));
      ok(mix && mix.wrote && mix.wrote.asked === pf[0] && mix.wrote.d === j.day.slice(0, 10) || (mix && mix.wrote && mix.wrote.asked === pf[0]), "mix-ups: what I wrote last, for which word", JSON.stringify(mix && mix.wrote));
      ok(j.mixups && j.mixups[0] && [j.mixups[0].a, j.mixups[0].b].sort().join("|") === [...pf].sort().join("|"), "mix-ups: the most confused pair comes first");
      ok(j.verbs && Array.isArray(j.verbs.tenses) && j.verbs.tenses.every(t => t.name && t.n > 0), `verbs: accuracy by tense (${j.verbs && j.verbs.tenses.map(t => t.name).join(", ")})`);
      ok(j.verbs && Array.isArray(j.verbs.weak) && Array.isArray(j.verbs.misses), "verbs: weak cells and recent misses (lists)");
      // Review's lists (Dec 2026): new words that trip me up, hardest first; old words slipping; examples per mistake
      // type; verbs whose forms I miss.
      // the days counted: a recall (typed or said from its English, no hint) marks today once; a choice, a hint or
      // the German→English card never does
      const td = await p.evaluate(() => {
        const k = Object.keys(S.words).find(k => /^a1_/.test(k) && S.words[k].st && !S.words[k].td), w = _learnWord(k), ws = S.words[k], r = [];
        applyCorrect(ws, { w, kind: "recognition", quiet: true }); r.push((ws.td || []).length);
        applyCorrect(ws, { w, kind: "recall", rev: true, quiet: true }); r.push((ws.td || []).length);
        applyCorrect(ws, { w, kind: "recall", quiet: true }); applyCorrect(ws, { w, kind: "recall", quiet: true }); r.push((ws.td || []).join());
        ws.td = ["2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04", "2026-01-05", "2026-01-06"]; noteRecallDay(ws, "2026-01-07"); r.push(ws.td.length, ws.td[0]);
        return [...r, todayISO()];
      });
      ok(td[0] === 0 && td[1] === 0 && td[2] === td[5] && td[3] === 6 && td[4] === "2026-01-02", "recall days: unaided recall marks the day once; choice, hint and DE→EN don't; the last 6 kept", JSON.stringify(td));
      const lf = await p.evaluate(() => { const L = window.__listKeys; const f = k => gameForm(_learnWord(k)); return { settled: f(L.settled), fine: f(L.fine), half: f(L.half), slip: f(L.slip) }; });
      const nw = (j.learning || []).find(x => x.w === forms[0]);
      ok(nw && nw.tier && nw.bad > 0 && nw.td === 0 && typeof nw.verb === "boolean" && nw.last[0].gave === "der falsch", "learning: a new word missed lately is listed, with its last wrong answers", JSON.stringify(nw));
      ok(!(j.learning || []).some(x => x.w === lf.settled), "learning: recalled unaided on 3 days since its miss → not listed", lf.settled);
      ok(!(j.learning || []).some(x => x.w === lf.fine), "learning: one miss against 7 right → not listed (a mix-up counts like any miss)", lf.fine);
      const hw = (j.learning || []).find(x => x.w === lf.half);
      ok(hw && hw.td === 2, "learning: only the days recalled after its last miss count", JSON.stringify(hw));
      ok(!(j.learning || []).some(x => accentForms.includes(x.w)), "learning: a word missed only without ä/ö/ü/ß is not listed");
      ok((j.learning || []).every(x => x.bad > 0 && x.td < 3 && x.bad * 7 > x.ok && ["learning", "familiar"].includes(x.tier)), "learning: only missed words, not settled, never Known");
      ok(new Set((j.learning || []).map(x => x.w)).size === (j.learning || []).length, "learning: each word once");
      const sl = (j.slipping || []).find(x => x.w === lf.slip);
      ok(sl && sl.last[0].gave === "anders" && sl.lastMiss === addDaysJs(j.day, -2), "slipping: an old word missed two days ago is listed", JSON.stringify(sl));
      ok(!(j.slipping || []).some(x => x.w === forms[1]), "slipping: an old word with no miss for months is not");
      ok(j.review && j.review.days === 3 && j.review.okPerMiss === 7 && j.review.slipDays === 14 && j.review.troubleDays === 21, "review: the lists' own rules are sent", JSON.stringify(j.review));
      const exs = (j.mistakes || []).flatMap(m => m.ex || []);
      ok((j.mistakes || []).every(m => Array.isArray(m.ex) && m.ex.length <= 6 && m.ex.every((e, i, a) => typeof e.w === "string" && typeof e.gave === "string" && (!i || a[i - 1].d >= e.d))),
        `mistakes: each type with my latest examples, newest first (${exs.length})`, JSON.stringify((j.mistakes || []).map(m => [m.t, (m.ex || []).length])));
      const pm = (j.mistakes || []).find(m => m.t === "participle");
      ok(!pm || pm.ex.some(e => e.gave === "hat machen" && e.w === "hat gemacht" && e.inf === "machen"), "mistakes: a verb's wrong form is an example of its type", JSON.stringify(pm && pm.ex));
      const tr = (j.verbs.trouble || []).find(t => t.inf === "machen");
      ok(tr && tr.n === 2 && tr.ok === 3 && tr.bad === 2 && tr.last[0].gave === "hat machen" && tr.last[0].right === "hat gemacht" && tr.last[0].person === "er", "verbs: conjugation trouble, with the latest misses", JSON.stringify(tr));
      ok(!(j.verbs.trouble || []).some(t => t.inf === "hören"), "verbs: a form missed only without its umlaut is no trouble");
      ok(j.rules && j.rules.total > 0 && Array.isArray(j.rules.list) && j.rules.sections && j.rules.sections.total > 0, `rules: ${j.rules && j.rules.learned} learned / ${j.rules && j.rules.total}, ${j.rules && j.rules.sections.total} sections`);
      ok(j.writing && j.writing.total === 2 && j.writing.open === 1, "writing: two texts, one open", JSON.stringify(j.writing && { total: j.writing.total, open: j.writing.open }));
      const old = j.writing && j.writing.prompts["wb.a1.03"];
      ok(old && old.title === "Mein Kühlschrank" && old.lv === "A1", "writing: an old, long-corrected text is described too (retroactive)", JSON.stringify(old));
      const pr = j.writing && j.writing.prompts["w.me"];
      ok(pr && pr.title && pr.task && pr.lv && pr.kind, `writing: what the text was about (${pr && pr.title} · ${pr && pr.lv} · ${pr && pr.kind})`, JSON.stringify(pr));
      ok(Array.isArray(j.days) && j.days.length === 14 && j.days[13].d === j.day, "days: the last 14, today last");
      ok(j.exam && j.exam.date === "2027-08-15" && typeof j.exam.days === "number", `exam: ${j.exam && j.exam.date}, ${j.exam && j.exam.days} days`, JSON.stringify(j.exam));
      ok(h.doc.j.length < 90000, `small (${h.doc.j.length} characters)`);
      ok(!/Hub|hub/.test(Object.keys(JSON.parse(cloud.gv5_de)).join()), "the main doc doesn't mention it");
      const cache = await p.evaluate(() => Object.keys(syncedDocCache));
      ok(!cache.includes("gv5_de_hub"), "not in the sync's diff cache");
      ok(!(await p.evaluate(() => Object.keys(buildSyncDocs()).includes(HUB_DOC))), "not one of the sync's docs");
    }
    // DUMP=<dir>: the cloud docs as files, for tools/hub/bridge.py --from-dir (the real chain: app → bridge → Hub).
    if (process.env.DUMP) {
      fs.mkdirSync(process.env.DUMP, { recursive: true });
      for (const [id, v] of Object.entries(cloud)) if (/_hub$|_writing_/.test(id)) fs.writeFileSync(path.join(process.env.DUMP, `${id}.json`), v);
      console.log(`  (docs written to ${process.env.DUMP})`);
    }
    await dev.ctx.close();
  } else if (sc === "quiet") {
    const dev = await device(cloud, "web");
    const p = await open(dev, { seed: seedProfile });
    await settle(p);
    await p.evaluate(() => { _hubLastWriteAt = 0; return hubAfterSync(currentUser); });
    await settle(p);
    await p.evaluate(() => { _hubLastWriteAt = Date.now(); }); // a summary was just written
    dev.writes.length = 0;
    // five saves, each landing (each changes the summary: its sv)
    for (let i = 0; i < 5; i++) { await p.evaluate(i => { S.dailyGoal = 100 + i; saveState(); }, i); await settle(p); }
    ok(dev.writes.filter(id => id === "gv5_de_hub").length === 0, "five saves within a minute: no summary write", dev.writes.join(","));
    ok(dev.writes.filter(id => id === "gv5_de").length >= 1, "… while the saves themselves land");
    const pend = await p.evaluate(() => !!_hubTimer);
    ok(pend, "… one write waits for the end of the minute");
    // the minute is over: one write
    dev.writes.length = 0;
    await p.evaluate(() => { clearTimeout(_hubTimer); _hubTimer = 0; _hubLastWriteAt = 0; return hubAfterSync(currentUser); });
    ok(dev.writes.filter(id => id === "gv5_de_hub").length === 1, "then one write, with the last save in it", dev.writes.join(","));
    ok(hubOf(cloud).j.sv === JSON.parse(cloud.gv5_de).savedAt, "… the summary describes the save in the cloud");
    dev.writes.length = 0;
    await p.evaluate(() => { _hubLastWriteAt = 0; return hubAfterSync(currentUser); });
    ok(dev.writes.filter(id => id === "gv5_de_hub").length === 0, "unchanged: nothing written", dev.writes.join(","));
    await dev.ctx.close();
  } else if (sc === "broken") {
    const dev = await device(cloud, "web");
    const p = await open(dev, { seed: seedProfile });
    await settle(p);
    await p.evaluate(() => { window.hubSummary = () => { throw new Error("boom"); }; _hubLastWriteAt = 0; S.dailyGoal = 77; saveState(); });
    await settle(p);
    await p.waitForTimeout(300);
    ok(JSON.parse(cloud.gv5_de).dailyGoal === 77, "the save landed all the same");
    await dev.ctx.close();
  } else if (sc === "marks") {
    const web = await device(cloud, "web"), phone = await device(cloud, "phone");
    let p = await open(web, { seed: seedProfile });
    await settle(p);
    const ids = await p.evaluate(() => {
      // (a millisecond apart, as a person's texts are: a text's id starts with its time,
      // and the sync orders a day's texts by id — in the same one, chance would order them)
      const tick = () => { const t = Date.now(); while (Date.now() <= t); };
      cxJournalSave("w.me", "Ich heiße Raul und wohne in Zürich.");
      tick(); cxJournalSave("w.day", "Am Morgen trinke ich Kaffee.");
      tick(); cxJournalSave("w.home", "Meine Wohnung ist klein.");
      const l = cxJournalList(); l[2].c = "2026-11-30"; // ticked by hand
      saveState();
      return l.map(e => e.id);
    });
    await settle(p);
    const ph = await open(phone, { seed: () => localStorage.setItem(AUDIO_PREF, JSON.stringify({ asked: true, want: [] })) });
    await settle(ph);
    ok((await ph.evaluate(() => cxJournalList().length)) === 3, "phone: has the three texts");
    await ph.close(); phone.page = null;
    // The agent corrected text 1, and sends junk for the others.
    cloud.gv5_de_hubmarks = JSON.stringify({ c: { [ids[0]]: "2026-12-04", [ids[1]]: "yesterday", [ids[2]]: "2026-12-04", nope: "2026-12-04" } });
    await p.evaluate(() => { _hubMarksAt = 0; _hubLastWriteAt = 0; return resumeSync(true); });
    await p.waitForFunction(() => !loadInFlight, null, { timeout: 30000 });
    await p.waitForTimeout(500);
    await settle(p);
    const byId = q => q.evaluate(ids => { const m = Object.fromEntries(cxJournalList().map(e => [e.id, e.c || null])); return ids.map(id => m[id]); }, ids);
    const after = await byId(p);
    ok(after[0] === "2026-12-04", "the agent's tick is applied", JSON.stringify(after));
    ok(after[1] === null, "a bad date changes nothing", JSON.stringify(after));
    ok(after[2] === "2026-11-30", "a tick made by hand stays as it was", JSON.stringify(after));
    const wr = Object.entries(cloud).filter(([k]) => k.startsWith("gv5_de_writing_")).flatMap(([, v]) => JSON.parse(v).wr);
    ok(wr.find(e => e.id === ids[0] && e.c === "2026-12-04"), "the writing doc in the cloud has the tick", JSON.stringify(wr.map(e => e.c)));
    await p.evaluate(() => { _hubLastWriteAt = 0; return hubAfterSync(currentUser); });
    const h = await waitHub(p, cloud, h => h.j.writing && h.j.writing.open === 1);
    ok(h && h.j.writing.open === 1 && h.j.writing.total === 3, "the summary: 1 text open of 3", JSON.stringify(h && h.j.writing && { open: h.j.writing.open, total: h.j.writing.total }));
    const again = await p.evaluate(id => hubApplyMarks({ c: { [id]: "2026-12-05" } }), ids[0]);
    ok(again === 0, "a text already ticked isn't ticked again");
    const untick = await p.evaluate(id => { cxJournalMark(id, false); return hubApplyMarks({ c: { [id]: "2026-12-04" } }); }, ids[0]);
    ok(untick === 0 && (await p.evaluate(id => !cxJournalList().find(e => e.id === id).c, ids[0])), "a tick taken back by hand isn't put back by the agent's mark");
    await p.evaluate(id => cxJournalMark(id, true), ids[0]); // ticked again by hand
    await settle(p);
    await p.close(); web.page = null;
    const ph2 = await open(phone);
    await settle(ph2);
    const onPhone = await byId(ph2);
    ok(!!onPhone[0] && onPhone[2] === "2026-11-30", "the phone gets the tick through the sync", JSON.stringify(onPhone));
    await web.ctx.close(); await phone.ctx.close();
  } else if (sc === "deletes") {
    // A text deleted in the Hub (x in the marks doc): a tombstone here, on every device, never back from an old copy.
    const web = await device(cloud, "web"), phone = await device(cloud, "phone");
    let p = await open(web, { seed: seedProfile });
    await settle(p);
    const ids = await p.evaluate(() => {
      // (a millisecond apart, as a person's texts are: a text's id starts with its time,
      // and the sync orders a day's texts by id — in the same one, chance would order them)
      const tick = () => { const t = Date.now(); while (Date.now() <= t); };
      cxJournalSave("w.me", "Ich heiße Raul und wohne in Zürich.");
      tick(); cxJournalSave("w.day", "asdf asdf asdf asdf");
      tick(); cxJournalSave("w.home", "Meine Wohnung ist klein.");
      saveState();
      return cxJournalList().map(e => e.id);
    });
    await settle(p);
    const ph = await open(phone, { seed: () => localStorage.setItem(AUDIO_PREF, JSON.stringify({ asked: true, want: [] })) });
    await settle(ph);
    ok((await ph.evaluate(() => cxJournalList().length)) === 3, "phone: has the three texts (its own copy keeps the words)");
    await ph.close(); phone.page = null;
    cloud.gv5_de_hubmarks = JSON.stringify({ x: { [ids[1]]: "2026-12-05", [ids[2]]: "soon", nope: "2026-12-05" } });
    await p.evaluate(() => { _hubMarksAt = 0; _hubLastWriteAt = 0; return resumeSync(true); });
    await p.waitForFunction(() => !loadInFlight, null, { timeout: 30000 });
    await p.waitForTimeout(500);
    await settle(p);
    const left = await p.evaluate(() => cxJournalList().map(e => e.id));
    ok(JSON.stringify(left) === JSON.stringify([ids[0], ids[2]]), "the deleted text is gone; a bad date deletes nothing", JSON.stringify(left));
    const tomb = await p.evaluate(id => cxJournalAll().find(e => e.id === id), ids[1]);
    ok(tomb && tomb.x === "2026-12-05" && tomb.t === "" && tomb.w === 0, "a tombstone stays: no words", JSON.stringify(tomb));
    const wr = () => Object.entries(cloud).filter(([k]) => k.startsWith("gv5_de_writing_")).flatMap(([, v]) => JSON.parse(v).wr);
    ok(wr().some(e => e.id === ids[1] && e.x && e.t === "") && !JSON.stringify(wr()).includes("asdf"), "the cloud's writing doc holds the tombstone, not the words", JSON.stringify(wr()));
    ok((await p.evaluate(id => hubApplyMarks({ x: { [id]: "2026-12-06" } }), ids[1])) === 0, "deleting it again changes nothing");
    await p.evaluate(() => { _hubLastWriteAt = 0; return hubAfterSync(currentUser); });
    const h = await waitHub(p, cloud, h => h.j.writing && h.j.writing.total === 2);
    ok(h && h.j.writing.total === 2, "the summary counts 2 texts", JSON.stringify(h && h.j.writing && h.j.writing.total));
    await p.close(); web.page = null;
    // The phone's own copy still has the words: the sync merges them away, and its next save keeps the tombstone.
    const ph2 = await open(phone);
    await settle(ph2);
    const onPhone = await ph2.evaluate(id => ({ n: cxJournalList().length, t: (cxJournalAll().find(e => e.id === id) || {}).t }), ids[1]);
    ok(onPhone.n === 2 && onPhone.t === "", "the phone drops it too", JSON.stringify(onPhone));
    await ph2.evaluate(() => { S.dailyGoal = 66; saveState(); });
    await settle(ph2);
    await ph2.waitForTimeout(300);
    ok(!JSON.stringify(wr()).includes("asdf") && wr().some(e => e.id === ids[1] && e.x), "the phone's save doesn't bring it back");
    await web.ctx.close(); await phone.ctx.close();
  } else if (sc === "french") {
    const dev = await device(cloud, "fr");
    const p = await open(dev, { app: "fr", seed: () => localStorage.setItem(AUDIO_PREF, JSON.stringify({ asked: true, want: [] })) });
    await p.evaluate(() => { S.dailyGoal = 90; saveState(); });
    await settle(p);
    await p.waitForTimeout(500);
    ok(Object.keys(cloud).length > 0 && !Object.keys(cloud).some(k => /_hub/.test(k)), "no Hub doc", Object.keys(cloud).join(", "));
    ok(await p.evaluate(() => typeof hubAfterSync === "undefined"), "the Hub's file isn't even loaded");
    await dev.ctx.close();
  }
}
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
