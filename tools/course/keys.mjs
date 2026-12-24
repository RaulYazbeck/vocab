// Every right answer of every lesson, typed the way phones and keyboards type
// it: each must stay right. (A curly apostrophe — iPhones type one by default —
// had "Wie geht’s dir?" refused until 23 Dec 2026; so had an answer without its
// "Ja," / "Oui,": «Hast du ein Auto? (nein)» — «Ich habe kein Auto.»)
//
//   node keys.mjs              the German course
//   node keys.mjs --lang fr    the French one
import { loadCourse } from "./load.mjs";

const lang = process.argv.includes("fr") ? "fr" : "de";
const C = loadCourse({ lang });
const WAYS = {
  "a curly apostrophe": a => a.replace(/'/g, "’"),
  "a space after the apostrophe": a => a.replace(/'/g, "' "),
  "no punctuation": a => a.replace(/[.,!?;:«»„“]/g, ""),
  "all small": a => a.toLowerCase(),
  "ALL CAPITALS": a => a.toUpperCase(),
  "spaces doubled, before and after": a => "  " + a.replace(/ /g, "  ") + " ",
  "unbreakable spaces": a => a.replace(/ /g, "\u00a0"),
  "accents as separate characters": a => a.normalize("NFD"),
  "no accents or umlauts": a => a.normalize("NFD").replace(/[\u0300-\u036f]/g, ""),
  "no hyphens": a => a.replace(/-/g, " "),
  "œ as oe": a => a.replace(/œ/g, "oe").replace(/Œ/g, "Oe"),
  "three dots at the end": a => a.replace(/[.!?]$/, "") + " ...",
};
const LEAD = lang === "fr" ? /^(Oui|Non), +/ : /^(Ja|Nein), +/;
let tried = 0, bare = 0; const bad = [];
// (--part 1/2: half of the lessons, to run side by side)
const _p = process.argv.indexOf("--part"), [PART, OF] = _p > 0 ? process.argv[_p + 1].split("/").map(Number) : [1, 1];
for (const [si, set] of Object.values(C.CX.sets).entries()) if (si % OF === PART - 1) for (const item of set.items || []) {
  if (item.o || set.t === "write") continue; // (picked, or free writing)
  const sec = C.cxSection(set.sec);
  // («Also right»: three at most, real answers, never the one just shown)
  for (const a of (item.a || []).slice(0, 5)) { const x = C.cxAlso(item, a), n = item.a.filter(b => b !== a).length; if (x.list.length !== Math.min(3, n) || x.list.length + x.more !== n || x.list.some(b => b === a || !item.a.includes(b)) || new Set(x.list).size !== x.list.length) bad.push(`${set.id}: «Also right» for «${a}»: ${JSON.stringify(x)}`); }
  // (also: the ones only accepted — French — typed the same ways)
  for (const a of [...(item.a || []), ...(item.also || [])]) {
    for (const [how, type] of Object.entries(WAYS)) {
      tried++;
      if (!C.cxCheck(item, type(a), sec).ok) bad.push(`${set.id}, ${how}: «${type(a)}»`);
    }
    // the answer to a question, without its Yes / No (the lesson on oui, non, si aside)
    if (set.t === "answer" && set.sec !== "s1.resp" && LEAD.test(a)) {
      const b = a.replace(LEAD, "").replace(/^./, c => c.toUpperCase());
      if (C.cxToks(b).length < 2) continue;
      tried++; bare++;
      const r = C.cxCheck(item, b, sec);
      if (!r.ok) bad.push(`${set.id}, without its first word: «${b}»`);
      else if (!(item.a || []).includes(r.right) && !(item.also || []).some(y => [y, y.replace(LEAD, "")].some(z => C.cxLoose(z) === C.cxLoose(r.right)))) bad.push(`${set.id}: «${b}» is shown as «${r.right}», which no answer is`);
      // … but with the opposite one it is still wrong
      const other = /^(Oui|Ja)/.test(a) ? (lang === "fr" ? "Non, " : "Nein, ") : (lang === "fr" ? "Oui, " : "Ja, ");
      const x = a.replace(LEAD, other), all = [...(item.a || []), ...(item.also || [])];
      // (a line that stands without either — «Serait-il possible de changer ?» — takes any polite word before it)
      if (!all.some(y => C.cxLoose(y) === C.cxLoose(b)) && ![...(item.a || []), ...(item.also || [])].some(y => C.cxLoose(y) === C.cxLoose(x)) && C.cxCheck(item, x, sec).ok) bad.push(`${set.id}: «${x}» passes`);
    }
  }
}
bad.slice(0, 30).forEach(b => console.log("✗ " + b));
console.log(`keys (${lang}): ${tried} typed (${bare} without Yes / No), ${bad.length} refused`);
process.exit(bad.length ? 1 : 0);
