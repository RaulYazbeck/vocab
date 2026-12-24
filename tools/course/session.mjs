// What a build session needs: the chapters to upload and the lessons it
// builds — worked out from the course map (js/course/plan.js: each
// lesson's `ses`, the book lines it teaches, the exercises planned for it).
//   node session.mjs 2          one session
//   node session.mjs            every session
//   --lang fr                   the French course (js/course/fr/plan.js, PLAN-FR.md §8):
//                               its lessons by session, and the inventory's themes in
//                               place of the book's chapters (nothing to upload)
import fs from "node:fs";
import path from "node:path";
import { loadCourse, ROOT, LANG } from "./load.mjs";

// The last build session finished (bump it at the end of each session):
// every lesson of a session up to here has all its book exercises covered.
export const DONE = 10;
// The French course (PLAN-FR.md §8): the last session finished. Every lesson
// of a session up to here has all its inventory exercises with a status.
export const DONE_FR = 12;

// The book's map (German) or the French inventory, in the same shape.
export function blueprintOf(lang = LANG) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, lang === "fr" ? "tools/course-fr/inventory.json" : "tools/book/blueprint.json"), "utf8"));
}

export function sessionPlans(C = loadCourse(), lang = LANG) {
  const B = blueprintOf(lang);
  const out = {};
  const plan = n => out[n] || (out[n] = { n, lessons: [], chapters: new Set() });
  C.CX.sections.forEach(s => {
    const p = plan(s.ses || 0);
    p.lessons.push(s);
    // a chapter is needed when the lesson draws on a heading of it that has
    // exercises to mirror (an appendix: its tables)
    (s.book || []).forEach(([ch, h]) => { if (ch.startsWith("app") || (B[ch] ? B[ch].exercises : []).some(e => e.section === h)) p.chapters.add(ch); });
  });
  // exercises planned for a lesson: their chapter too
  Object.entries(C.CX.cov).forEach(([ex, c]) => {
    if (c && c.st === "planned" && C.CX.byId[c.sec]) plan(C.CX.byId[c.sec].ses || 0).chapters.add((lang === "fr" ? "t" : "c") + ex.split(".")[0]);
  });
  const order = ch => ch.startsWith("app") ? 100 + ch.charCodeAt(3) : +ch.slice(1);
  Object.values(out).forEach(p => { p.chapters = [...p.chapters].sort((a, b) => order(a) - order(b)); });
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const C = loadCourse(), P = sessionPlans(C), num = process.argv.slice(2).find(a => /^\d+$/.test(a)), want = num ? [+num] : Object.keys(P).map(Number).sort((a, b) => a - b);
  const name = ch => ch.replace(/^c/, "").replace(/^app/, "appendix ");
  if (LANG === "fr") console.log(`French course — sessions done: ${DONE_FR} (PLAN-FR.md §8)`);
  want.forEach(n => {
    const p = P[n];
    if (!p) return console.log(`Session ${n}: nothing planned`);
    if (LANG === "fr") console.log(`\nSession ${n}${n <= DONE_FR ? " ✓" : ""} — themes: ${p.chapters.map(ch => C.CX.chapters[ch] || ch).join(", ") || "none"}`);
    else console.log(`\nSession ${n} — upload chapters: ${p.chapters.map(name).join(", ") || "none"}`);
    console.log(`  builds: ${p.lessons.map(s => s.title + (s.verb ? " (its drills — the verb sheets exist)" : s.built ? " (built)" : "")).join(" · ")}`);
  });
}
