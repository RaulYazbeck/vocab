// No grammar rule stays stuck: missed at its first stage (and flagged by a
// choice), then answered right each day it's due, every rule climbs to the
// last stage — and one question doesn't come back time after time.
// (rules whose easy questions are all choices were asked for ever.)
//   node tools/day/run-suite.mjs tools/course/t-stuck.mjs      (APP=fr: the French app)
import { openApp } from "../verb-track/browser.mjs";
const { browser, page, errors } = await openApp({ course: true });
const r = await page.evaluate(() => {
  const stuck = [], same = [], real = Date.now; let off = 0, n = 0, choice = 0;
  saveState = () => {}; logEvent = () => {}; checkAchievements = () => {}; questEvent = () => {}; invalidatePathScan = () => {}; // (only the rules matter here)
  const poolOf = cxRulePool, pools = new Map(); // (each rule's questions looked up once: a minute less)
  window.cxRulePool = rule => { if (!pools.has(rule)) pools.set(rule, poolOf(rule)); return pools.get(rule).slice(); };
  Date.now = () => real() + off;
  Object.keys(CX.rules).forEach(rule => {
    if (!cxRulePool(rule).length) return;
    n++; if (cxChoiceOnly(rule)) choice++;
    S.words["cx_" + rule] = Object.assign(getWS("cx", rule), { st: 1, pk: 1, lrn: 1, fl: 1, sAt: Date.now(), dueAt: Date.now() - 1 });
    let asked = 0, prev = "", run = 0; off = 0;
    for (; asked < 60 && cxRuleWS(rule).st < STAGE_LOCKED; asked++) {
      const e = cxReviewFor(rule), k = cxItemKind(cxSet(e.set), e.item), key = e.set + "#" + e.i;
      run = key === prev ? run + 1 : 0; prev = key;
      if (run && cxRulePool(rule).filter(x => cxTypedEntry(x)).length > 1) same.push(`${rule} (${key})`);
      cxRecordAnswer(e, true, { ok: true, rule }, { where: "review", kind: k === "pick" || k === "respond" ? "recognition" : "recall" });
      off = Math.max(off + 36e5, cxRuleWS(rule).dueAt - real() + 1000);
    }
    if (cxRuleWS(rule).st < STAGE_LOCKED) stuck.push(rule);
  });
  Date.now = real;
  return { n, choice, stuck, same };
});
await browser.close();
const bad = r.stuck.length || r.same.length || errors.length || r.n < 300;
console.log(`stuck rules: ${r.n} rules missed then answered right (${r.choice} with choices only), ${r.stuck.length} stuck${r.stuck.length ? ": " + r.stuck.join(", ") : ""}, ${r.same.length} asked one question twice running${r.same.length ? ": " + r.same.slice(0, 8).join(", ") : ""}${errors.length ? " · " + errors[0] : ""}`);
process.exit(bad ? 1 : 0);
