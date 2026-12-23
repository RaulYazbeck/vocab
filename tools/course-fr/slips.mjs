// Reads a session's drills as a careless learner: every right answer with one
// slip in it (a word missing, doubled, swapped with the next, a lost ending,
// à / de, le / la…). Prints, to be READ, not counted:
//   · the slips the checker lets pass (soft notes left out: spoken ne, hyphen, the Oui, / Non, not said);
//   · each message with a few of the slips it was given for — does it speak
//     about that slip? (Session 7 audit: «moin» was told «falta la concordancia»)
//
//   node tools/course-fr/slips.mjs [session | lesson ids…]    (the newest session)
import { loadCourse } from "../course/load.mjs";

const C = loadCourse({ lang: "fr" }), arg = process.argv.slice(2);
const built = C.CX.sections.filter(s => s.built && s.sets.length);
const ses = /^\d+$/.test(arg[0] || "") ? +arg[0] : Math.max(...built.map(s => s.ses));
const secs = arg.length && !/^\d+$/.test(arg[0]) ? built.filter(s => arg.includes(s.id)) : built.filter(s => s.ses === ses);
if (!secs.length) { console.error("no such lesson"); process.exit(2); }

const SLIP = [[/s$/, ""], [/$/, "s"], [/e$/, ""], [/$/, "e"], [/^de$/, "à"], [/^à$/, "de"], [/ais$/, "ai"], [/ai$/, "ais"],
  [/^le$/, "la"], [/^la$/, "le"], [/^les$/, "leur"], [/^qui$/, "que"], [/^que$/, "qui"], [/^(d|l|j|m|t|s|qu|n)'/, ""]];
function slips(a) {
  const w = a.replace(/ ([?!:;])/g, "$1").split(" "), out = [];
  const put = (j, x) => { const z = w.slice(); z[j] = x; out.push(z.join(" ")); };
  w.forEach((x, j) => {
    if (w.length > 1) out.push(w.filter((_, q) => q !== j).join(" "));
    put(j, x + " " + x);
    if (j + 1 < w.length) { const z = w.slice(); [z[j], z[j + 1]] = [z[j + 1], z[j]]; out.push(z.join(" ")); }
    SLIP.forEach(([f, t]) => { if (f.test(x) && x.replace(f, t) !== x) put(j, x.replace(f, t)); });
  });
  return out;
}
let n = 0; const passed = [], soft = {}, by = {};
for (const sec of secs) for (const id of sec.sets) {
  const set = C.cxSet(id);
  (set.items || []).forEach((it, i) => {
    if (!it.a || ["pick", "write", "order", "open"].includes(C.cxItemKind(set, it))) return;
    const right = new Set(C.cxAnswers(it).map(a => C.cxLoose(a))), seen = new Set();
    for (const a of it.a.slice(0, 6)) for (const m of slips(a)) {
      if (seen.has(m) || right.has(C.cxLoose(m))) continue;
      seen.add(m); n++;
      const r = C.cxCheck(it, m, sec);
      if (r.ok && (r.soft || []).length) r.soft.forEach(s => { soft[s] = (soft[s] || 0) + 1; });
      // (Oui, / Non, left out: a right answer — tools/course/keys.mjs)
      else if (r.ok && C.cxLoose(r.right.replace(/^(Oui|Non), +/, "")) === C.cxLoose(m)) soft.short = (soft.short || 0) + 1;
      else if (r.ok) passed.push(`${id} ${i + 1} · ${m}`);
      else if (r.msg) { const k = sec.id + " | " + r.msg.replace(/\*\*[^*]+\*\*/g, "…").replace(/«[^»]+»/g, "«…»").slice(0, 90); (by[k] = by[k] || []).push(`${id} ${i + 1} · ${m}\n        ⇒ ${r.msg}`); }
    }
  });
}
for (const k of Object.keys(by)) { const L = by[k]; console.log(`\n# ${k} (${L.length})`); [...new Set([0, 1, 2, 3].map(q => Math.floor(q * (L.length - 1) / 3)))].forEach(q => console.log("   " + L[q])); }
console.log(`\n── let pass (${passed.length}) ──`); passed.forEach(x => console.log("   " + x));
console.log(`\n${secs.map(s => s.id).join(", ")}: ${n} slips, ${passed.length} passed, with a note: ${JSON.stringify(soft)}`);
