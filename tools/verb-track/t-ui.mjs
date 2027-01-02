// The verb track's own screens, walked through on a phone and a desktop: the
// grammar page, a unit, a lesson sheet step by step, its quiz to the result,
// the verb list, and a Today that opens with a lesson and its first verbs.
// Each screen: its parts are there, everything fits, nothing reads
// "undefined"; what is answered is counted, and the lesson is then done.
//   node t-ui.mjs              (OUT=/tmp/shots: a picture of every screen too)
import fs from "node:fs";
import { openApp } from "./browser.mjs";
const OUT = process.env.OUT || "";
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let pass = 0, fail = 0;
for (const [w, h] of (process.env.SIZES || "390x844,1280x900").split(",").map(s => s.split("x").map(Number))) {
  const { browser, page, errors } = await openApp({ width: w, height: h, clock: "virtual" });
  const ok = (c, m, x = "") => { if (c) pass++; else fail++; console.log(c ? "  ✓" : "  ✗", `[${w}] ${m}`, c ? "" : x); };
  let n = 0;
  // the screen: parts = what must be on it (a selector, and how many at least)
  const screen = async (name, parts) => {
    await page.waitForTimeout(350);
    if (OUT) await page.screenshot({ path: `${OUT}/${w}-${String(++n).padStart(2, "0")}-${name.replace(/\W+/g, "-")}.png`, fullPage: /page|unit/.test(name) });
    const bad = await page.evaluate(parts => {
      const out = [], txt = document.body.innerText;
      for (const [sel, min] of Object.entries(parts)) { const k = [...document.querySelectorAll(sel)].filter(e => e.offsetParent && (e.innerText || e.value || e.placeholder || "x").trim()).length; if (k < min) out.push(`${sel}: ${k} of ${min}`); }
      const odd = txt.match(/.{0,30}(undefined|NaN|\[object)(?!\w).{0,20}/); if (odd) out.push("text: " + odd[0]);
      if (document.documentElement.scrollWidth > innerWidth + 1) out.push("sideways scroll " + document.documentElement.scrollWidth);
      document.querySelectorAll("button, [class*=title], [class*=chip], [class*=tile]").forEach(e => { if (e.offsetParent && e.scrollWidth > e.clientWidth + 2 && e.clientWidth && getComputedStyle(e).overflowX === "hidden" && getComputedStyle(e).textOverflow !== "ellipsis") out.push(`cut: "${e.innerText.slice(0, 30)}"`); });
      return out;
    }, parts);
    ok(!bad.length, name, bad.slice(0, 4).join(" · "));
  };
  const quiz = async name => { // every question answered right, to the result
    let asked = 0;
    while (asked < 20 && !(await page.evaluate(() => !_gs || !_gs.quiz || _gs.quiz.done))) {
      const r = await page.evaluate(() => {
        const q = _gs.quiz, cur = q.list[q.i];
        if (cur.q.k === "type") { document.getElementById("gs-input").value = cur.q.a[0]; gsQuizCheck(); }
        else if (cur.q.k === "order") { cur.picked = cur.q.a.map((_, i) => i); gsQuizCheck(); }
        else gsQuizPick(cur.q.a);
        return { answered: q.answered, good: q.firstRight, i: q.i };
      });
      asked++;
      if (!r.answered || r.good !== asked) { ok(false, `${name}: question ${asked} answered right`, JSON.stringify(r)); break; }
      if (asked === 1) await screen(`${name}: a right answer`, { "#gs-viewer button": 1 });
      await page.waitForTimeout(900);
      await page.evaluate(() => gsQuizNext());
    }
    const r = await page.evaluate(() => ({ done: _gs.quiz.done, good: _gs.quiz.firstRight, n: _gs.quiz.list.length }));
    ok(r.done && r.good === r.n && asked === r.n, `${name}: ${r.good} of ${r.n} right, done`, JSON.stringify(r));
    await screen(`${name}: the result`, { "#gs-viewer button": 1 });
  };
  await screen("Today", { button: 3 });
  const units = await page.evaluate(() => { renderGrammar(); return VX_UNITS.length; });
  await screen("the grammar page", { ".gr-units": 1, ".gr-units button, .gr-units [onclick]": Math.min(units, 8) });
  await page.evaluate(() => renderGrammarUnit("pf"));
  await screen("a unit", { "button, [onclick]": 3 });
  await page.evaluate(() => renderGrammarSheet("pf2"));
  await screen("a sheet, step 1", { "#gs-viewer": 1, "#gs-next": 1 });
  const steps = await page.evaluate(() => _gs.steps.length);
  for (let i = 2; i <= steps; i++) { const was = await page.evaluate(() => document.getElementById("gs-viewer").innerText); await page.click("#gs-next"); await screen(`a sheet, step ${i}`, { "#gs-next": 1 }); ok(await page.evaluate(was => document.getElementById("gs-viewer").innerText !== was, was), `step ${i} says something new`); }
  await page.click("#gs-next");
  await screen("its quiz", { "#gs-viewer button": 2 });
  await quiz("the quiz");
  await page.evaluate(() => renderGrammarVerbs("a1"));
  await screen("the A1 verbs", { ".gr-verb": 20, ".gr-vinf": 20 });
  // Today opens with the next lesson, then its verbs
  const next = await page.evaluate(() => { backToMenu(); startPathSession("regular"); return vxPendingSheets()[0]; });
  await page.waitForSelector("#gs-viewer");
  await screen("Today opens with a lesson", { "#gs-viewer": 1, "#gs-next": 1 });
  ok(await page.evaluate(id => pathSession.cur.t === "sheet" && pathSession.cur.sheet === id && !vxSheetPassed(id), next), `…the next one (${next}), not done yet`);
  await page.evaluate(() => { while (_gs.step < _gs.steps.length) gsGo(1); });
  await quiz("the lesson's quiz");
  await page.evaluate(() => gsQuizFinish());
  ok(await page.evaluate(id => vxSheetPassed(id), next), `the lesson ${next} is done`);
  const seen = {};
  for (let k = 0; k < 60 && (seen.learn || 0) + (seen.typed || 0) < 5; k++) {
    const t = await page.evaluate(() => { const it = pathSession && pathSession.cur; return it ? it.t + (it.w && it.w.vx ? ":vx" : "") : ""; });
    if (!t) break;
    if (t === "learn:vx") { seen.learn = (seen.learn || 0) + 1; await screen(`a new verb (${seen.learn})`, { "button": 1 }); await page.evaluate(() => pathNext()); }
    else if (t === "typed:vx") {
      seen.typed = (seen.typed || 0) + 1;
      await screen(`a verb to type (${seen.typed})`, { "#p-input": 1 });
      const r = await page.evaluate(() => { const c0 = pathSession.stats.correct; document.getElementById("p-input").value = pathSession.cur.w.vx.form.ans; pathCheckTyped(); return [pathSession.answered, pathSession.stats.correct - c0]; });
      ok(r[0] && r[1] === 1, "its form typed: counted right", r.join());
      await screen("…and the feedback", { "button": 1 });
      await page.waitForTimeout(900); await page.evaluate(() => pathGo());
    } else await page.evaluate(() => { if (pathSession.cur.t === "sheet") _gs.quiz = null; else pathSession.answered = false; pathNext(); });
  }
  ok(seen.learn > 0 && seen.typed > 0, `verbs met and typed in Today (${seen.learn || 0}, ${seen.typed || 0})`);
  ok(!errors.length, "no page errors", errors.slice(0, 2).join("\n"));
  await browser.close();
}
console.log(`ui: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
