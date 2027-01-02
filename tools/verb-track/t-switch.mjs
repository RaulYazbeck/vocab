// The day the verb track switches itself on for a learner who had verb cards:
// nothing learned is lost; the taken-over cards leave the word side; what you knew of
// the verbs is credited, no more; and the next Today has verbs in it.
//   node t-switch.mjs     (APP=fr for the French app)
import { openApp } from "./browser.mjs";
const { browser, page, errors } = await openApp({ vxOff: true });
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) pass++; else fail++; console.log(c ? "  ✓" : "  ✗", m, c ? "" : x); };
const r = await page.evaluate(() => {
  const copy = o => JSON.parse(JSON.stringify(o)), words0 = copy(S.words), off = !vxOn();
  const scan0 = pathScan(true), before = { pace: pathPace(scan0), unmet: pathUnmet(scan0) };
  vxSwitchOn();
  const out = { before, off, seeds: copy(S.verb.seed) };
  const scan = pathScan(true), left = vxLeft(), vx = Object.keys(S.words).filter(k => k.startsWith("vx_"));
  const cards = ALL_GROUPS.flatMap(g => g.decks.flatMap(d => d.words.map((w, i) => [d.id, i]))), retired = cards.filter(([d, i]) => vxRetired(d, i));
  Object.assign(out, {
    on: vxOn(), pace: pathPace(scan), unmet: pathUnmet(scan), items: left.items, cells: left.cells, q: vxQuotas(scan),
    units: VX_UNITS.map(u => vxUnitState(u.id)), retired: retired.length,
    seeded: vx.map(k => S.words[k].st),
    lost: Object.keys(words0).filter(k => !S.words[k] || (S.words[k].st || 0) < (words0[k].st || 0)),
    mirrors: Object.entries(S.words).filter(([, w]) => w.rt).map(([k]) => k), notMine: Object.entries(S.words).filter(([k, w]) => w.rt && !retired.some(([d, i]) => d + "_" + i === k)).map(([k]) => k),
    offered: scan.filter && scan.filter(x => x.w && !x.w.vx && vxRetired(x.w.deckId, x.w.idx)).length || 0,
    pend: vxPendingSheets(), taught: VX_UNITS.filter(u => vxUnitState(u.id) > 0).map(u => u.id), ledger: vxLedger().levels, games: vlLevelTenses(), tenses: VL_TENSES.length,
  });
  const q = buildPathQueue("regular");
  out.kinds = q.items.map(x => x.t + (x.w && x.w.vx ? ":vx" : "") + (x.t === "sheet" ? ":" + x.sheet : ""));
  out.retiredAsked = q.items.filter(x => x.w && !x.w.vx && vxRetired(x.w.deckId, x.w.idx)).length;
  // on again: nothing counted twice
  const once = JSON.stringify(S.words); vxSwitchOn(); out.twice = JSON.stringify(S.words) === once;
  return out;
});
ok(r.off && r.on, "off at first, then on");
ok(r.taught.length > 1, `the tenses already covered: ${r.taught.join(" ")}`);
ok(r.pace < r.before.pace, `${r.before.pace} new words a day before, ${r.pace} now: the verbs take their share (${r.q.items} verbs, ${r.q.cells} forms a day)`);
ok(r.items > 100 && r.cells > 500 && r.q.items > 0 && r.q.cells > 0, `${r.items} verb items and ${r.cells} forms to learn`);
ok(r.retired > 100, `${r.retired} verb cards taken over`);
ok(r.before.unmet - r.unmet >= r.retired - r.mirrors.length && r.unmet < r.before.unmet && !r.offered && !r.retiredAsked, `…none of them still waits among the words (${r.before.unmet} to meet before, ${r.unmet} now) or is asked in Today`, JSON.stringify([r.offered, r.retiredAsked]));
ok(!r.lost.length, "no word you learned is lost or lowered", r.lost.slice(0, 5).join(" "));
ok(r.mirrors.length > 0 && !r.notMine.length, `${r.mirrors.length} of them you had met: kept as they were`, r.notMine.slice(0, 5).join(" "));
ok(r.seeded.length >= r.seeds.rules + r.seeds.items && r.seeds.rules > 0 && r.seeded.every(s => s >= 1 && s <= 6), `what you knew is credited: ${r.seeds.rules} rules, ${r.seeds.items} verbs, ${r.seeds.cells} forms`, `${r.seeded.length} items`);
ok(r.pend.length > 0 && r.kinds[0] === "sheet:" + r.pend[0], `Today opens with the next lesson (${r.kinds[0]})`, r.kinds.join(" "));
ok(r.kinds.some(k => k === "learn:vx") && r.kinds.some(k => k === "typed:vx") && r.kinds.some(k => /^(choice|typed|listen)$/.test(k)), "…with new verbs, verbs to type, and words");
ok(r.ledger.length >= 3 && r.ledger.every(l => l.verbs > 0 && l.cellsDone <= l.cells && l.itemsKnown <= l.items && l.done <= l.verbs) && r.ledger[0].itemsKnown > 0, "the 📒 ledger adds up", JSON.stringify(r.ledger));
ok(r.games.length > 0 && r.games.length < r.tenses, `the games ask only the tenses you've had: ${r.games.join(" ")}`);
ok(r.twice, "switching on twice counts nothing twice");
ok(!errors.length, "no page errors", errors.slice(0, 2).join("\n"));
console.log(`switch: ${pass} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
