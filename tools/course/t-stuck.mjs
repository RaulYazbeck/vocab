// No grammar rule stays stuck: missed at its first stage (and flagged by a
// choice), then answered right each day it's asked, every rule moves on.
// (rules whose easy questions are all choices were asked for ever.)
//   node tools/day/run-suite.mjs tools/course/t-stuck.mjs      (APP=fr: the French app)
import { openApp } from "../verb-track/browser.mjs";
const { browser, page, errors } = await openApp({ course: true });
const r = await page.evaluate(() => {
  const stuck = [], real = Date.now; let off = 0, n = 0, choice = 0;
  saveState = () => {}; logEvent = () => {}; // (only the rules matter here)
  Date.now = () => real() + off;
  Object.keys(CX.rules).forEach(rule => {
    if (!cxRulePool(rule).length) return;
    n++; if (cxChoiceOnly(rule)) choice++;
    S.words["cx_" + rule] = Object.assign(getWS("cx", rule), { st: 1, pk: 1, lrn: 1, fl: 1, sAt: Date.now(), dueAt: Date.now() - 1 });
    let asked = 0; off = 0;
    for (; asked < 60 && cxRuleWS(rule).st < 3; asked++) {
      const e = cxReviewFor(rule), k = cxItemKind(cxSet(e.set), e.item);
      cxRecordAnswer(e, true, { ok: true, rule }, { where: "review", kind: k === "pick" || k === "respond" ? "recognition" : "recall" });
      off += 5 * 864e5;
    }
    if (cxRuleWS(rule).st < 3) stuck.push(rule);
  });
  Date.now = real;
  return { n, choice, stuck };
});
await browser.close();
const bad = r.stuck.length || errors.length || r.n < 300;
console.log(`stuck rules: ${r.n} rules missed then answered right (${r.choice} with choices only), ${r.stuck.length} stuck${r.stuck.length ? ": " + r.stuck.join(", ") : ""}${errors.length ? " · " + errors[0] : ""}`);
process.exit(bad ? 1 : 0);
