// The texts and the sound pairs of 📖 Read and listen (js/course-read.js) —
// checked by validate.mjs, German and French alike.
//   node tools/course/texts.mjs [--lang fr]     alone, with the counts
import { fileURLToPath } from "node:url";
import { loadCourse, LANG } from "./load.mjs";

export function checkTexts(C, lang, ok) {
  const { CXR, CX } = C, bare = s => String(s).replace(/\*+/g, "").replace(/\s+/g, " ").trim(), plain = s => bare(s).toLowerCase();
  ok(!CXR.dups.length, `no text or sound pair id twice (${CXR.dups.join(", ")})`);
  const yes = lang === "fr" ? "Vrai" : "Richtig", no = lang === "fr" ? "Faux" : "Falsch";
  let mixed = 0, longest = 0, tfYes = 0, tf = 0;
  const titles = new Set();
  CXR.texts.forEach(t => {
    const all = C.cxrLines(t).map(l => plain(l[1])).join(" "), words = all.split(/\s+/).length;
    const need = { A1: [40, 95], A2: [55, 170], B1: [100, 260] }[t.lv];
    ok(/^(rd|ls)\.(m\.)?[a-z]+$/.test(t.id) && (t.k === "read") === t.id.startsWith("rd."), `${t.id}: its id says its kind`);
    // (the German mocks' readings of 2026 — rd.m.… — are practice now: the mock ends with a recording)
    ok(!t.mock || /\.m\./.test(t.id), `${t.id}: a mock's text says so in its id`);
    ok(!t.mock || t.k !== "listen" || t.q.length === 5, `${t.id}: a mock's recording has five questions`);
    const who = new Set(C.cxrLines(t).map(l => l[0]).filter(Boolean));
    ok(Object.entries(t.voices || {}).every(([n, v]) => who.has(n) && v === "m"), `${t.id}: its voices are people who speak in it`);
    ok(t.voice === undefined || (t.voice === "m" && !who.size), `${t.id}: one voice for a text one person says`);
    ok(need && words >= need[0] && words <= need[1], `${t.id}: ${words} words at ${t.lv} (${need})`);
    ok(t.title && t.kind && !titles.has(t.k + t.title), `${t.id}: a title of its own`); titles.add(t.k + t.title);
    const s = CX.byId[t.sec];
    ok(s && s.built && s.prio !== "C" && { A1: 0, A2: 1, B1: 2 }[s.level] <= { A1: 0, A2: 1, B1: 2 }[t.lv] + 1, `${t.id}: opens after a lesson that exists (${t.sec})`);
    ok(t.q.length >= 4 && t.q.length <= 5, `${t.id}: 4 or 5 questions`);
    t.q.forEach((q, i) => {
      const w = `${t.id} question ${i + 1}`;
      ok((q.o.length === 3 || (q.o.length === 2 && q.o.every(x => [yes, no].includes(x)))) && new Set(q.o).size === q.o.length, `${w}: three options, or ${yes} / ${no}`);
      if (q.o.length === 3) { mixed++; if (q.o[0].length > Math.max(...q.o.slice(1).map(x => x.length))) longest++; } else { tf++; if (q.o[0] === yes) tfYes++; }
      ok(q.why && q.why.length > 10, `${w}: says why`);
      // what a why quotes («…») stands in the text, word for word (… = a gap)
      [...q.why.matchAll(/«([^»]+)»/g)].forEach(m => plain(m[1]).split("…").map(x => x.trim().replace(/[.,;:!?]+$/, "")).filter(Boolean).forEach(x => ok(all.includes(x), `${w}: «${x}» is in the text`)));
    });
    (t.gloss || []).forEach(g => ok(g[0] && g[1] && (g.length === 2 || (g.length === 3 && g[2] === "other")), `${t.id}: a word and its meaning (and "other" when its card means something else)`));
    if (lang === "fr") ok(!/[^\s\u00a0][?!;:](\s|$)/.test(C.cxrLines(t).map(l => l[1]).join(" ") + " " + t.q.map(q => q.q).join(" ")), `${t.id}: a space before ? ! ; :`);
    else ok(!/\b(gross|strasse|heiss|weiss|süss|schliess|dreissig|ausser|fuss)/i.test(all), `${t.id}: ß as in the rest of the app`);
  });
  const by = (k, m) => CXR.texts.filter(t => t.k === k && !!t.mock === m);
  (lang === "fr" ? ["read", "listen"] : ["listen"]).forEach(k => ok(by(k, true).length >= 5, `${k}: ${by(k, true).length} texts kept for the mocks`));
  ok(longest / mixed <= 0.45, `the right option isn't the longest more often than chance (${longest} of ${mixed})`);
  ok(tfYes / tf >= 0.2, `some of the true-or-false ones are true (${tfYes} of ${tf})`);
  CXR.sounds.forEach(s => {
    ok(s.title && s.how && s.pairs.length >= 5, `${s.id}: a title, a hint, five pairs or more (${s.pairs.length})`);
    ok(s.pairs.every(p => p.length === 2 && p[0] !== p[1]) && new Set(s.pairs.map(p => p.join("/"))).size === s.pairs.length, `${s.id}: two words a pair, none twice`);
  });
  return { texts: CXR.texts.length, questions: mixed + tf, longest, mixed, tfYes, tf, sounds: CXR.sounds.length, chars: [...CXR.texts.flatMap(t => C.cxrLines(t).map(l => bare(l[1]))), ...CXR.sounds.flatMap(s => s.pairs.flat())].reduce((n, x) => n + x.length, 0) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let n = 0, bad = 0;
  const r = checkTexts(loadCourse(), LANG, (c, m) => { n++; if (!c) { bad++; console.log("✗ " + m); } });
  console.log(JSON.stringify(r)); console.log(`texts (${LANG}): ${n - bad} passed, ${bad} failed`);
  process.exit(bad ? 1 : 0);
}
