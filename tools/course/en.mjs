// The course in English (js/course/en.js): every right sentence a course
// drill or a grammar sheet's quiz shows once answered needs its English.
//
//   node tools/course/en.mjs                 # how many have it; the missing ones, one per line
//   node tools/course/en.mjs --tsv out.tsv   # the missing ones as "German<TAB>" lines to fill in
//   node tools/course/en.mjs --merge in.tsv  # "German<TAB>English" lines into js/course/en.js
//
// The file is rewritten in course order; a sentence no drill says any more
// is dropped. validate.mjs fails while one is missing.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadCourse, ROOT } from "./load.mjs";

const FILE = path.join(ROOT, "js/course/en.js");

// Every German sentence to put into English, in course order: a drill's
// first answer as said (cxSayText) — every line of a conversation to put in
// order, a write prompt's model — then each sheet quiz's right sentence
// (cxQuizSayText). English prompts (translate) and the verb forms the
// engine makes (they show their verb's meaning) need none.
export function enTexts(C) {
  const out = [];
  const add = t => { if (t && !out.includes(t)) out.push(t); };
  for (const s of Object.values(C.CX.sets)) {
    if (s.gen) continue;
    for (const it of s.items || []) {
      const k = C.cxItemKind(s, it);
      if (k === "translate") continue;
      if (k === "order") (it.a || []).forEach(l => add(C.cxSayClean(l)));
      else add(C.cxSayText(it, s));
    }
  }
  for (const sh of [...C.GS_SHEETS, ...Object.values(C.CX.sheets)])
    for (const Q of sh.quiz || []) if (!Q.g) add(C.cxQuizSayText(Q));
  return out;
}

export function readEn() {
  const src = fs.readFileSync(FILE, "utf8");
  return new Function(src + "\n;return CX_EN;")();
}

function writeEn(map, order) {
  const src = fs.readFileSync(FILE, "utf8");
  const head = src.slice(0, src.indexOf("const CX_EN = {"));
  const keys = order.filter(t => map[t]);
  fs.writeFileSync(FILE, head + "const CX_EN = {\n" + keys.map(t => `${JSON.stringify(t)}: ${JSON.stringify(map[t])},`).join("\n") + "\n};\n");
  return keys.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const C = loadCourse(), texts = enTexts(C), map = readEn();
  const merge = args.indexOf("--merge");
  if (merge >= 0) {
    let n = 0, bad = 0;
    for (const line of fs.readFileSync(args[merge + 1], "utf8").split("\n")) {
      if (!line.trim()) continue;
      const [de, en] = line.split("\t");
      if (!en || !en.trim()) { bad++; continue; }
      if (!texts.includes(de)) { console.log("not a course sentence:", de); bad++; continue; }
      map[de] = en.trim(); n++;
    }
    const kept = writeEn(map, texts);
    console.log(`merged ${n} (${bad} skipped) · ${kept} of ${texts.length} have their English`);
  } else {
    const missing = texts.filter(t => !map[t]);
    const tsv = args.indexOf("--tsv");
    if (tsv >= 0) fs.writeFileSync(args[tsv + 1], missing.map(t => t + "\t").join("\n") + "\n");
    else missing.forEach(t => console.log(t));
    console.log(`${texts.length - missing.length} of ${texts.length} have their English · ${missing.length} missing`);
  }
}
