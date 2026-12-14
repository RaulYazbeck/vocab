// The B1 verbs that came in before their word (14 Dec 2026): streiten,
// unterhalten and sich verhalten had no word card, so the day A2's last
// word was met they counted as met and brought verb items and coverage
// drills into Today. What they brought is taken back at load and after a
// sync merge, while the verb's word is unmet; nothing else is touched.
//   node t-strays.mjs
import { openApp } from "./browser.mjs";
const { browser, page, errors } = await openApp({ width: 390, height: 844 });
page.setDefaultTimeout(0);
const r = await page.evaluate(() => {
  window.saveState = () => {}; window.saveToCloud = () => {};
  const out = [], ok = (c, m) => out.push([!!c, m]);
  const clone = o => JSON.parse(JSON.stringify(o));
  const STRAY = ["sc:unterhalten", "p2:unterhalten", "sc:sich verhalten", "p2:streiten"];
  const KEEP = ["p2:sich streiten", "sc:sich unterhalten"];
  const has = id => !!S.words[vxKey(id)];
  const plant = (ids, st = 1) => ids.forEach(id => { S.words[vxKey(id)] = { st, metOn: studyToday(), correct: 1, wrong: 1, dueAt: Date.now() - 1 }; });
  ["streiten", "unterhalten", "sich verhalten"].forEach(inf => {
    const x = vxVerb(inf);
    ok(x && !x.refOnly && x.lv === 2 && x.v.words.length === 1, `${inf}: a B1 verb with its own word card`);
    ok(!vxVerbReady(x), `${inf}: not met while its word is unmet`);
  });
  // The bug's leftovers, next to genuine items of the sich verbs.
  plant(STRAY); plant(KEEP, 3);
  S.verb.cov.unterhalten = 1; S.verb.cov.streiten = 1; S.verb.cov["sich streiten"] = 5;
  S.verb.dm["sc:unterhalten"] = studyToday();
  const before = clone(S);
  migrate();
  ok(STRAY.every(id => !has(id)), "load: the stray items are gone");
  ok(!S.verb.cov.unterhalten && !S.verb.cov.streiten, "load: their drill marks are gone");
  ok(!S.verb.dm["sc:unterhalten"], "load: a drill miss of one is gone");
  ok(KEEP.every(has) && S.verb.cov["sich streiten"] === 5, "load: sich streiten / sich unterhalten untouched");
  ok(!vxNewCandidates().some(it => it.x && it.x.lv === 2), "no B1 verb item can start");
  const n = Object.keys(S.words).length;
  migrate();
  ok(Object.keys(S.words).length === n, "a second load changes nothing");
  // An older copy that still has them: the merge brings them back, migrate takes them out.
  const cloud = before; cloud.savedAt = Date.now() + 5000;
  S = mergeStates(S, cloud, { localWins: false });
  ok(STRAY.some(has), "(the merge brings them back)");
  migrate();
  ok(STRAY.every(id => !has(id)) && !S.verb.cov.unterhalten, "after the merge: gone again");
  ok(KEEP.every(has), "after the merge: the sich verbs' items kept");
  // The word met: what comes then stays.
  const x = vxVerb("sich verhalten"), w = x.v.words[0], k = w.deckId + "_" + w.idx;
  S.words[k] = Object.assign(S.words[k] || {}, { st: 2, metOn: studyToday() });
  vxCatalogReset(); invalidatePathScan();
  ok(vxVerbReady(x), "sich verhalten: met once its word is");
  plant(["sc:sich verhalten"]); S.verb.cov["sich verhalten"] = 1;
  migrate();
  ok(has("sc:sich verhalten") && S.verb.cov["sich verhalten"] === 1, "word met: its item and drill mark kept");
  // A form card of the verb you met long ago (its record may live in the item): kept.
  const ref = vxVerb("streiten").v.refs.find(r => r.deckId === "b1_praeteritum");
  S.words[ref.deckId + "_" + ref.idx] = { st: 1, rt: 1, rtWas: { st: 4 } };
  plant(["pt:streiten"]);
  migrate();
  ok(has("pt:streiten"), "a met form card of the verb: its item kept");
  return out;
});
r.forEach(([c, m]) => console.log(c ? "✓" : "✗", m));
const fail = r.filter(x => !x[0]).length + errors.length;
if (errors.length) console.log("page errors:", errors.slice(0, 5));
console.log(`strays: ${r.length - r.filter(x => !x[0]).length} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
