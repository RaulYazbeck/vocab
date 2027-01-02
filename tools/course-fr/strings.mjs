// The visible strings of the course that go through cxT() — every one needs
// its Spanish in CXF_ES (js/course-fr.js). The keys are read from the code:
// each string literal in a cxT( … ) call's first argument (a ternary's two
// sides, an object of choices: all of them). Also the strings cxT() gets
// through a variable: the label tables (CX_PART_LABEL, CX_SOFT) and the
// runner's placeholders (input( … ) in course-ui.js, which calls cxT(ph)).
//
//   node tools/course-fr/strings.mjs            lists the keys missing their Spanish
//   import { cxtKeys } from "./strings.mjs"     (validate.mjs --lang fr)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const CXT_FILES = ["js/course-de.js", "js/course-ui.js", "js/course-mock.js", "js/course-read.js", "js/course-play.js", "js/screens.js", "js/grammar-ui.js", "js/placement-ui.js", "js/mode-path.js", "js/audio.js"];

// The first argument of every cxT( … ) in a source text.
function firstArgs(src, fn = "cxT") {
  const out = [];
  const re = new RegExp("\\b" + fn + "\\(", "g");
  let m;
  while ((m = re.exec(src))) {
    let i = m.index + m[0].length, depth = 0, start = i, q = null;
    for (; i < src.length; i++) {
      const c = src[i];
      if (q) { if (c === "\\") { i++; continue; } if (c === q) q = null; continue; }
      if (c === '"' || c === "'" || c === "`") { q = c; continue; }
      if ("([{".includes(c)) depth++;
      else if (")]}".includes(c)) { if (depth === 0) break; depth--; }
      else if (c === "," && depth === 0) break;
    }
    out.push(src.slice(start, i));
  }
  return out;
}
// The string literals of an expression ("…" and '…'; `…` without ${}).
function literals(expr) {
  const out = [], re = /"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|`((?:[^`\\$]|\\.)*)`/g;
  let m;
  while ((m = re.exec(expr))) {
    const s = m[1] ?? m[2] ?? m[3];
    // a value compared (k === "path" ? …) is no text; nor is ""
    const before = expr.slice(0, m.index), after = expr.slice(m.index + m[0].length);
    if (s !== "" && !/[=!]==?\s*$/.test(before) && !/^\s*[=!]==?/.test(after)) out.push(JSON.parse('"' + s.replace(/\\'/g, "'").replace(/"/g, '\\"').replace(/\\\\"/g, '\\"') + '"'));
  }
  return out;
}
export function cxtKeys(files = CXT_FILES) {
  const keys = new Map();
  for (const f of files) {
    const src = fs.readFileSync(path.join(ROOT, f), "utf8");
    // (the placement test's own short name for cxT)
    if (/placement/.test(f)) for (const a of firstArgs(src, "plT")) for (const k of literals(a)) if (!keys.has(k)) keys.set(k, f);
    // (the ⚑'s own, and the reasons its sheet offers)
    if (f === "js/audio.js") {
      for (const a of firstArgs(src, "_aT")) for (const k of literals(a)) if (!keys.has(k)) keys.set(k, f);
      for (const m of src.match(/const AUDIO_WHY = (\[\[.*?\]\])/)[1].matchAll(/, "([^"]+)"\]/g)) if (!keys.has(m[1])) keys.set(m[1], f);
    }
    for (const a of firstArgs(src)) for (const k of literals(a)) if (!keys.has(k)) keys.set(k, f);
    // the runner's placeholders: input("…") → cxT(ph); its default
    if (f === "js/course-ui.js") {
      for (const a of firstArgs(src, "input")) for (const k of literals(a)) if (!keys.has(k)) keys.set(k, f);
      const def = src.match(/const input = \(ph = "([^"]+)"/); if (def && !keys.has(def[1])) keys.set(def[1], f);
      // …and the placeholder picked into a variable first (const ph = a ? "…" : "…"; input(ph))
      for (const m of src.matchAll(/const ph = ([^\n]*);/g)) for (const k of literals(m[1])) if (/…$/.test(k) && !keys.has(k)) keys.set(k, f);
    }
    // the label tables cxT() reads through a variable
    for (const t of ["CX_PART_LABEL", "CX_SOFT"]) {
      const m = src.match(new RegExp("const " + t + " = (\\{[^\\n]*\\});"));
      if (m) for (const k of literals(m[1].replace(/\b\w+: /g, ""))) if (!keys.has(k)) keys.set(k, f);
    }
  }
  return keys;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const vm = await import("node:vm");
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "js/course-fr.js"), "utf8").replace(/^const (CXF_ES|CXF)\b/gm, "var $1"), ctx);
  const keys = cxtKeys(), missing = [...keys.keys()].filter(k => !(k in ctx.CXF_ES));
  if (process.argv.includes("--json")) console.log(JSON.stringify(missing, null, 1));
  else { for (const k of missing) console.log(`  ${keys.get(k)}: ${JSON.stringify(k)}`); console.log(`${keys.size} keys, ${missing.length} without their Spanish`); }
  process.exit(missing.length ? 1 : 0);
}
