// The Hub's marks doc applied in the app (js/hub-summary.js hubApplyMarks) on
// the real writing-journal functions (js/course-de.js) — pure, no browser:
//   node test-hub-marks.mjs
// c = ticks (once; never over a tick taken back by hand), x = texts deleted in
// the Hub (a tombstone: words wiped, never counted again). The browser run
// (test-hub.mjs deletes) covers the same through the sync on two devices.
import fs from "node:fs"; import vm from "node:vm";
const read = f => fs.readFileSync(new URL("../../js/" + f, import.meta.url), "utf8");
const course = read("course-de.js");
const fn = name => { const i = course.indexOf(`function ${name}(`); if (i < 0) throw new Error(name); let d = 0, j = course.indexOf("{", i);
  for (; j < course.length; j++) { if (course[j] === "{") d++; else if (course[j] === "}" && !--d) break; } return course.slice(i, j + 1); };
const ctx = { S: {}, saved: 0, events: [] };
ctx.saveState = () => ctx.saved++;
ctx.logEvent = (k, d) => ctx.events.push([k, d]);
vm.createContext(ctx);
vm.runInContext([fn("cxWritingStore"), fn("cxJournalList"), fn("cxJournalAll"), read("hub-summary.js"),
  "this.hubApplyMarks = hubApplyMarks; this.cxJournalList = cxJournalList; this.cxJournalAll = cxJournalAll;"].join("\n"), ctx);
let pass = 0, fail = 0; const ok = (c, m, x = "") => { if (c) pass++; else { fail++; console.log("  ✗", m, x); } };
const J = JSON.stringify;

ctx.S.writing = { 2026: [
  { id: "a", d: "2026-12-01", p: "w.me", t: "Ich wohne in Zürich.", w: 4 },
  { id: "b", d: "2026-12-02", p: "w.day", t: "asdf asdf asdf", w: 3, q: "Write about your day." },
  { id: "c", d: "2026-12-03", p: "w.home", t: "Meine Wohnung ist klein.", w: 4, c: "2026-12-03" },
] };
const n = ctx.hubApplyMarks({ c: { a: "2026-12-05", b: "2026-12-05" }, x: { b: "2026-12-05", c: "later", ghost: "2026-12-05" } });
ok(n === 2, "one tick + one delete applied", n);
ok(J(ctx.cxJournalList().map(e => e.id)) === J(["a", "c"]), "the deleted text is no longer listed", J(ctx.cxJournalList()));
const b = ctx.cxJournalAll().find(e => e.id === "b");
ok(b.x === "2026-12-05" && b.t === "" && b.w === 0 && !("q" in b) && !b.c, "a tombstone: no words, no question, no tick", J(b));
ok(ctx.cxJournalAll().find(e => e.id === "a").c === "2026-12-05", "the tick still lands");
ok(ctx.cxJournalAll().find(e => e.id === "c").t.length > 0, "a bad date deletes nothing");
ok(ctx.saved === 1 && J(ctx.events) === J([["hub_marks", { n: 1, x: 1 }]]), "saved once, logged", J(ctx.events));
ok(ctx.hubApplyMarks({ x: { b: "2026-12-06" }, c: { b: "2026-12-06" } }) === 0 && ctx.saved === 1, "again: nothing (a tombstone takes no tick either)");
ok(ctx.hubApplyMarks({}) === 0 && ctx.hubApplyMarks(null) === 0 && ctx.hubApplyMarks({ x: [] }) === 0, "empty / junk docs: nothing");
console.log(`hub marks: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
