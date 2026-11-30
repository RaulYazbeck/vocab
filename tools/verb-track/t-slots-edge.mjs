// Conjugation Slots, hand-picked spins: what each typed answer does.
//   ↺  = the other tense pointed out, one more try (not graded)
//   ≈  = "Almost" (not graded)
//   ✓ / ✗ = graded right / wrong
//   node t-slots-edge.mjs
import { openApp } from "./browser.mjs";
const { browser, page, errors } = await openApp({ width: 390, height: 844, app: "de", umlautAuto: false });
const r = await page.evaluate(async () => {
  window.saveState = () => {}; window.speak = () => {};
  const out = [], ok = (c, m) => out.push([!!c, m]);
  const wait = ms => new Promise(res => setTimeout(res, ms));
  const key = (k, el) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
  const recs = []; const ovf = vfRecord; window.vfRecord = (inf, t, okk) => { recs.push(okk); return ovf(inf, t, okk); };
  // [verb, tense, person, [typed, expect]...]
  const CASES = [
    ["umziehen", "pr", "er", ["ist umgezogen", "↺ Perfekt"], ["er ist umgezogen", "↺ Perfekt"], ["zog um", "↺ Präteritum"], ["ist umgezogen", "↺ Perfekt"], ["zieht um", "✓"]],
    ["umziehen", "pr", "er", ["ist umgezogn", "✗"]],
    ["umziehen", "pr", "er", ["ist umgezogen", "↺ Perfekt"], ["DONTKNOW", "✗"]],
    ["umziehen", "pr", "er", ["zieht", "≈"], ["zieht um", "✓"]],
    ["umziehen", "pt", "ich", ["zog", "≈"], ["ziehe um", "↺ Präsens"], ["zog um", "✓"]],
    ["umziehen", "im", "du", ["ziehst um", "↺ Präsens"], ["zieh um", "✓"]],
    ["umziehen", "im", "ihr", ["zieht um", "✓"]],
    ["umziehen", "pr", "ihr", ["zieht um!", "✓"]],
    ["aufstehen", "im", "Sie", ["stehen auf", "≈"], ["stehen Sie auf", "✓"]],
    ["aufstehen", "im", "Sie", ["Sie stehen auf", "↺ Präsens"], ["stehen Sie auf", "✓"]],
    ["haben", "pt", "ich", ["hätte", "↺ Konjunktiv II"], ["hatte", "1/2?"]], // (hatte / hätte: the untimed umlaut question, by design)
    ["haben", "pr", "du", ["hättest", "↺ Konjunktiv II"], ["hattest", "↺ Präteritum"], ["hast", "✓"]],
    ["spielen", "pr", "wir", ["spielten", "↺ Präteritum"], ["haben gespielt", "↺ Perfekt"], ["werden spielen", "↺ Futur I"], ["spielen", "✓"]],
    ["gehen", "pf", "er", ["geht", "↺ Präsens"], ["ging", "↺ Präteritum"], ["war gegangen", "↺ Plusquamperfekt"], ["ist gegangen", "✓"]],
    ["gehen", "pf", "er", ["hat gegangen", "✗"]],
    ["kommen", "pr", "wir", ["kommt", "✗"]],
    ["fahren", "pr", "du", ["fuhrst", "↺ Präteritum"], ["fährst", "✓"]],
  ];
  const bank = verbBank().verbs, queue = [];
  const missing = [];
  window.conjPickSpin = () => {
    const c = queue.shift(); if (!c) return null;
    const v = bank.find(v => v.inf === c[0]);
    if (!v) return null;
    const cell = verbCell(v.F, c[1], c[2]);
    return cell ? { v, tense: c[1], person: c[2], cell } : null;
  };
  window.conjRoundTenses = () => CONJ_TENSE_IDS();
  try { localStorage.setItem("gv_game_intro_conj", "1"); } catch (e) {}
  for (const c of CASES) {
    const [inf, tense, person, ...steps] = c;
    const v = bank.find(v => v.inf === inf);
    if (!v || !verbCell(v.F, tense, person)) { missing.push(`${inf} ${tense} ${person}`); continue; }
    if (typeof quitAllGames === "function") quitAllGames();
    gameRun = null; queue.length = 0;
    for (let i = 0; i < 20; i++) queue.push([inf, tense, person]);
    // Only spins of our own (no deck cards): a round of verbs only.
    const oc = conjWords; window.conjWords = () => [];
    launchGame("conj", { size: "full", twist: "" });
    window.conjWords = oc;
    for (let t = 0; t < 30 && document.getElementById("g-go"); t++) { await wait(150); const b = document.getElementById("g-go"); if (b) b.click(); }
    for (let t = 0; t < 40 && (!document.getElementById("cj-input") || activeGame.ctx.busy); t++) await wait(80);
    const inp = document.getElementById("cj-input"), fb = document.getElementById("cj-fb");
    const got = [];
    for (const [typed, want] of steps) {
      const r0 = recs.length;
      if (typed === "DONTKNOW") { const b = [...document.querySelectorAll("#cj-actions button, button")].find(b => /Don.t know/.test(b.textContent)); b && b.click(); }
      else { inp.value = typed; key("Enter", inp); }
      await wait(40);
      // the umlaut question (1 / 2), if it comes: say so
      const uml = document.getElementById("g-uml");
      const txt = fb.textContent.trim();
      const res = recs.length > r0 ? (recs[recs.length - 1] ? "✓" : "✗") : uml && uml.textContent.trim() ? "1/2?" : /^↺/.test(txt) ? "↺ " + (VX_TENSE_LABEL ? Object.values(VX_TENSE_LABEL).filter(n => txt.startsWith("↺ That's the " + n + " ")).join("") : "") : /^≈/.test(txt) ? "≈" : "?" + txt.slice(0, 60);
      got.push(res);
      ok(res === want, `${inf} ${tense} ${person}: "${typed}" → ${res}${res !== want ? ` (want ${want}) [${txt.slice(0, 90)}]` : ""}`);
      if (res === "✓" || res === "✗") break;
    }
  }
  ok(!missing.length, "every case's verb is in the bank" + (missing.length ? " — missing: " + missing.join(", ") : ""));
  if (typeof quitAllGames === "function") quitAllGames();
  return out;
});
let fail = 0;
r.forEach(([c, m]) => { if (!c) fail++; console.log((c ? "  ✓ " : "  ✗ ") + m); });
errors.forEach(e => { fail++; console.log("  ✗ error: " + e.slice(0, 300)); });
console.log(`slots edge: ${r.length - r.filter(x => !x[0]).length} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
