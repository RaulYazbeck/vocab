// The German and the French app side by side (PLAN-FR.md, Session 12): every
// screen reached from ☰, every settings page, Today, the games menu, the verb
// screens and the course's — drawn in both real apps with their test profiles,
// phone and desktop. For each: the same parts (the functions its buttons call
// and its building blocks, by class) or a difference named in ONLY below;
// no page error, "undefined", sideways scroll; no word of the other app
// («German», «Hub», «fide», «der · die · das» in French, and the reverse).
//   node t-screens-parity.mjs [--show]
import { openApp } from "../verb-track/browser.mjs";
const show = process.argv.includes("--show");
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; if (show) console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x); } };

// What one app has and the other doesn't, on purpose: [screen, part, why].
const ONLY = [
  ["stats", "→renderAnkiForecast", "the Anki deck (Sammy) is the German learner's own: no Anki in French"],
];
const NOT_HERE = { forecast: "the Anki forecast: only an app with an Anki deck has it (in French the same call opens Stats)" };
// Drawn only when the profile's data asks for it (a doubled quest, a game's rank, a rule's stage, a long
// list's «more») or a table's colours (.k-…): not a part of the screen.
const DATA = /^\.(k-|quest-dbl|g-tile-rank|tier-|gr-rst|gr-items|show-more)|^→toggleStruggling/;

async function walk(app, width, height) {
  const { browser, page, errors } = await openApp({ width, height, app, course: true });
  const out = await page.evaluate(async app => {
    const res = {};
    const wait = ms => new Promise(r => setTimeout(r, ms));
    window.speak = () => {}; window.showCelebrateToast = () => {}; window.confettiBurst = () => {};
    // the same place in both courses: Stage 0 and 1 done, a mock and two texts written, verb sheets passed
    vxSwitchOn();
    CX.sections.filter(s => s.stage < 2 && s.built).forEach(s => { S.course.sec[s.id] = { st: 3, sh: 90, d: addDays(studyToday(), -3) }; (s.verb || []).forEach(v => { S.verb.sh[v] = 100; }); });
    Object.values(CX.rules).filter(r => { const s = CX.byId[r.sec]; return s && s.stage < 2; }).forEach((r, i) => { S.words["cx_" + r.id] = { st: 1 + i % 6, sAt: Date.now() - 5 * 864e5, dueAt: Date.now() + (i % 9 - 3) * 864e5, correct: 5, wrong: 1, k: 1 }; });
    const y = studyToday().slice(0, 4);
    S.writing = { [y]: [{ id: "a1", d: addDays(studyToday(), -5), p: CX.journal[0].id, t: "un deux trois", w: 3 }, { id: "a2", d: addDays(studyToday(), -3), p: CX.journal[1].id, t: "un deux trois", w: 3, c: studyToday() }] };
    const look = (name, root) => {
      const vis = [...root.querySelectorAll("*")].filter(e => e.getClientRects().length && !e.closest("svg"));
      const parts = new Set();
      vis.forEach(e => {
        const oc = e.getAttribute("onclick"); if (oc) (oc.match(/[A-Za-z_$][\w$]*(?=\()/g) || []).forEach(f => parts.add("→" + f));
        String(e.className || "").split(/\s+/).filter(c => /^[a-z]+-[a-z-]+$/.test(c)).forEach(c => parts.add("." + c));
      });
      const text = root.innerText;
      res[name] = { parts: [...parts], text, wide: document.documentElement.scrollWidth > innerWidth + 1, n: vis.length };
    };
    const main = () => document.getElementById("main-screen"), home = () => document.getElementById("home");
    // (the same four quests too, one to swap 🎲 and one of sound 🔇: the day draws its own in each app)
    questEnsureToday(); S.quests.tokens = 1;
    ["a_plan", "b_meet", "c_rainclean", "d_ear"].forEach((id, i) => { S.quests.list[i] = makeQuest(byId(id), questContext(), seededRandom(7), byId(id).slot); });
    backToMenu(); await wait(60); look("today", document.querySelector(".app"));
    for (const p of ["menu", "main", "plan", "sound", "modes", "anki", "account"]) { openSettings(p); await wait(30); document.querySelectorAll("#settings-panel details").forEach(d => { d.open = true; }); look("settings:" + p, document.getElementById("settings-panel")); }
    closeSettings(); await wait(350);
    for (const s of ["games", "journey", "course", "drills", "writing", "exam", "bosses", "collection", "stats", "badges", "forecast", "edits", "grammar"]) { showScreen(s, "menu"); await wait(80); look(s, main()); }
    renderCourseBook(); look("course book", main());
    renderDues(); look("dues", main());
    const done = CX.sections.find(s => s.stage === 1 && s.sheets.length && cxSecDone(s.id)); renderCourseSection(done.id); look("a lesson", main());
    renderCourseSheet(done.sheets[0]); look("a sheet", main());
    renderGrammarUnit(VX_UNITS[1].id); look("a tense", main());
    ["a1", "a2", "b1"].forEach(lv => { renderGrammarVerbs(lv); look("verbs " + lv, main()); });
    openPlan: { if (typeof renderStatsScreen === "function") { renderStatsScreen(); look("stats by day", main()); } }
    if (typeof copyLearningReport === "function") { let said = []; window.showCelebrateToast = (...a) => said.push(a.join(" ")); window.copyTextToClipboard = async t => { res["learning log"] = { parts: (t.match(/^## .*/gm) || []).map(x => "§" + x.replace(/^## /, "").replace(/[^A-Za-z ].*$/, "").trim()), text: t.slice(0, 1500), wide: false }; }; copyLearningReport(); await wait(30);
      window.copyTextToClipboard = async t => { res["usage report"] = { parts: (t.match(/^#+ .*/gm) || []).map(x => "§" + x.replace(/^#+ /, "").replace(/[^A-Za-z ].*$/, "").trim()), text: t.slice(0, 1500), wide: false }; }; copyUsageReport(); await wait(30);
      if (typeof cxJournalCopy === "function") { window.copyTextToClipboard = async t => { res["texts copied"] = { parts: [], text: t, wide: false }; }; cxJournalCopy(); await wait(30); }
      res.toasts = { parts: [], text: said.join("\n"), wide: false }; }
    return res;
  }, app);
  await browser.close();
  return { out, errors };
}
const OTHER = { fr: /\bGerman\b|\bDeutsch|\bHub\b|\bfide\b|\bder · die|Swiss|Switzerland|Konjunktiv|Perfekt\b|\bNaN\b|undefined|\[object/, de: /\bFrench\b|français|DELF|Artículos|\bNaN\b|undefined|\[object/ };
for (const [w, h] of [[360, 780], [1280, 900]]) {
  const [de, fr] = await Promise.all([walk("de", w, h), walk("fr", w, h)]);
  for (const [app, r] of [["de", de], ["fr", fr]]) {
    ok(!r.errors.length, `${app} ${w}: no page errors`, r.errors.slice(0, 3).join("\n"));
    for (const [name, x] of Object.entries(r.out)) {
      if (!(app === "de" && NOT_HERE[name])) ok(!x.wide, `${app} ${w} ${name}: nothing sticks out`);
      const m = x.text.match(new RegExp(`.{0,50}(${OTHER[app].source}).{0,30}`));
      ok(!m, `${app} ${w} ${name}: no word of the other app`, m && m[0]);
    }
  }
  const names = new Set([...Object.keys(de.out), ...Object.keys(fr.out)]);
  for (const n of names) {
    const a = de.out[n], b = fr.out[n];
    if (!a || !b) { ok(false, `${w} ${n}: in both apps`, a ? "German only" : "French only"); continue; }
    if (NOT_HERE[n]) continue;
    const why = p => DATA.test(p) || ONLY.some(([s, q]) => (s === "*" || s === n) && q === p);
    const d = a.parts.filter(p => !b.parts.includes(p) && !why(p)), f = b.parts.filter(p => !a.parts.includes(p) && !why(p));
    ok(!d.length && !f.length, `${w} ${n}: the same parts`, `German only: ${d.join(" ") || "—"} · French only: ${f.join(" ") || "—"}`);
  }
}
console.log(`screens side by side: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
