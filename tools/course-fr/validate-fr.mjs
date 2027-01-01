// The French course validator — `node tools/course/validate.mjs --lang fr`
// (validate.mjs hands over to this file; the German checks stay as they are).
//
// Checks: every French course file is loaded by fr/index.html, in order, and
// nothing French by the German app (nor anything German by the French one) ·
// the skeleton (PLAN-FR.md §5): stages, themes, sessions, verb sheets of the
// French verb track · the inventory (tools/course-fr/inventory.json, the
// blueprint's shape) and the parity map (every German section) · the format
// of every sheet, rule, drill set and item · every item's rules exist and
// every rule belongs to a sheet · every built lesson ends in production and
// every inventory exercise of it has a status · planned exercises point at a
// later session · every accepted answer passes the checker, tiles rebuild
// it, no distractor is a right answer · `vf` forms agree with the French
// engine · what is said is clean French · every answered sentence has its
// Spanish (CX_ES) · every visible string has its Spanish (CXF_ES) · the
// checker on the typical mistakes of a Spanish speaker.
import fs from "node:fs";
import path from "node:path";
import { loadCourse, courseFiles, ROOT } from "../course/load.mjs";
import { DONE_FR, blueprintOf } from "../course/session.mjs";
import { enTexts } from "../course/en.mjs";
import { cxtKeys } from "./strings.mjs";
import { checkTexts } from "../course/texts.mjs";

let pass = 0, fail = 0;
const bad = [];
function ok(c, msg) { if (c) pass++; else { fail++; bad.push(msg); } }

const C = loadCourse({ lang: "fr" });
const { CX } = C;
const inv = blueprintOf("fr");
const parity = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/course-fr/parity.json"), "utf8"));

// ── 📖 Leer y escuchar: the texts, the sound pairs ──
checkTexts(C, "fr", ok);

// ── files ──
{
  const listed = courseFiles("fr"), de = courseFiles("de");
  const onDisk = ["js/course-fr.js", "js/course-de.js", "js/course-read.js", "js/course-play.js", "js/course-ui.js", "js/course-mock.js", ...fs.readdirSync(path.join(ROOT, "js/course/fr")).filter(f => f.endsWith(".js")).map(f => "js/course/fr/" + f)];
  onDisk.forEach(f => ok(listed.includes(f), `fr/index.html loads ${f}`));
  ok(listed[0] === "js/course-fr.js" && listed[1] === "js/course-de.js" && listed[2] === "js/course/fr/plan.js" && listed[listed.length - 1] === "js/course-mock.js", "the French side first, then the engine and the skeleton, the screens last");
  ok(listed.indexOf("js/course/fr/es.js") === listed.length - 3 && listed[listed.length - 2] === "js/course-ui.js", "the Spanish (es.js) right before the screens");
  ok(listed.every(f => !/^js\/course\/[^/]+\.js$/.test(f)), "the French app loads none of the German packs");
  ok(de.every(f => f !== "js/course-fr.js" && !f.startsWith("js/course/fr/")), "the German app loads nothing French");
  ok(!CX.orphans, `packs only fill sections of the skeleton (${(CX.orphans || []).join(", ")})`);
  ok(!CX.dups, `every sheet, rule and drill-set id is used once (${(CX.dups || []).join(", ")})`);
  // Every script of the French app shares one global scope: a name declared twice replaces the first.
  const html = fs.readFileSync(path.join(ROOT, "fr/index.html"), "utf8"), seen = new Map();
  [...html.matchAll(/<script src="\.\.\/(js\/[^"]+\.js)"/g)].map(m => m[1]).forEach(f => {
    for (const m of fs.readFileSync(path.join(ROOT, f), "utf8").matchAll(/^(?:async )?function (\w+)\s*\(|^(?:const|let|var) (\w+)\b/gm)) {
      const n = m[1] || m[2];
      ok(!seen.has(n), `${n} is declared once (${seen.get(n) || ""} ${f})`);
      seen.set(n, f);
    }
  });
  ok(C.cxOn(), "cxOn() is true in the French app");
  ok(C.CX_FR === true && C.CX_LANG === "fr", "the engine knows it runs in French");
}

// ── skeleton (PLAN-FR.md §5) ──
const ids = new Set();
ok(JSON.stringify(CX.stages.map(s => s.name)) === JSON.stringify(["Lo básico", "Construir oraciones", "Oraciones largas", "Conversación", "Después del B1"]), "the stages, in Spanish");
ok(Object.keys(CX.chapters).length >= 18 && Object.keys(CX.chapters).every(t => /^t\d+$/.test(t) && !!inv[t]), "the themes: t1… each one of the inventory's");
ok(Object.keys(inv).every(t => !!CX.chapters[t]), "every theme of the inventory is in the skeleton");
CX.sections.forEach(s => {
  ok(!ids.has(s.id), `section ${s.id} once`); ids.add(s.id);
  ok(/^s\d\.[a-z0-9]+$/.test(s.id), `section id ${s.id}`);
  ok(CX.stages.some(st => st.id === s.stage), `${s.id}: its stage exists`);
  ok(["M", "S", "C"].includes(s.prio), `${s.id}: prio M/S/C`);
  ok(/^(A1|A2|B1|B2|C1)$/.test(s.level), `${s.id}: level`);
  ok(!!s.title, `${s.id}: title`);
  ok(Number.isInteger(s.ses) && s.ses >= 1 && s.ses <= 11, `${s.id}: its build session (1–11)`);
  ok(Number.isInteger(s.n) && s.n >= 1 && s.n <= 10, `${s.id}: n (its estimated sheets) 1–10`);
  (s.after || []).forEach(a => ok(!!CX.byId[a] && CX.sections.indexOf(CX.byId[a]) < CX.sections.indexOf(s), `${s.id}: after ${a} — an earlier lesson`));
  (s.book || []).forEach(([t, point]) => {
    ok(!!inv[t], `${s.id}: theme ${t} is in the inventory`);
    if (inv[t]) ok(inv[t].sections.includes(point), `${s.id}: "${point}" is a point of ${t}`);
  });
  (s.verb || []).forEach(v => ok(!!C.GS_SHEET_BY_ID[v], `${s.id}: French verb sheet ${v} exists`));
  if (s.kind === "verb") ok((s.verb || []).length > 0, `${s.id}: a verb lesson names its verb sheets`);
  if (s.kind !== "recap") ok((s.book || []).length > 0, `${s.id}: teaches a point of the inventory`);
});
// every French verb sheet is taught by exactly one verb lesson
{
  const all = CX.sections.flatMap(s => s.verb || []);
  ok(all.length === new Set(all).size, "no verb sheet in two lessons");
  (C.GS_SHEETS || []).forEach(sh => ok(all.includes(sh.id), `verb sheet ${sh.id} belongs to a verb lesson`));
}
ok(CX.sections.length >= 75, `the whole skeleton (${CX.sections.length} lessons)`);

// ── the inventory (tools/course-fr/inventory.json) ──
const TYPES = ["fill", "transform", "question", "answer", "write-own", "other", "negate", "translate", "compose", "read", "combine", "order"];
const PRODT = new Set(["compose", "translate", "write-own", "answer"]);
Object.entries(inv).forEach(([t, th]) => {
  ok(Array.isArray(th.sections) && Array.isArray(th.exercises), `inventory ${t}: sections and exercises`);
  th.exercises.forEach((e, i) => {
    ok(e.id === `${t.slice(1)}.${i + 1}`, `inventory ${t}: exercise ${e.id} numbered in order`);
    ok(TYPES.includes(e.type), `inventory ${e.id}: type ${e.type}`);
    ok(Number.isInteger(e.items) && e.items >= 4, `inventory ${e.id}: items`);
    ok(th.sections.includes(e.section), `inventory ${e.id}: its point "${e.section}" is one of ${t}'s`);
  });
  th.sections.forEach(p => ok(CX.sections.some(s => (s.book || []).some(b => b[0] === t && b[1] === p)), `inventory ${t}: "${p}" is taught by a lesson`));
});
// each lesson: 4–8 planned exercises, ending in production
CX.sections.filter(s => (s.book || []).length).forEach(s => {
  const ex = s.book.flatMap(([t, p]) => (inv[t] ? inv[t].exercises : []).filter(e => e.section === p));
  const exMax = s.built && s.sheets.length > 2 ? 14 : 8; // (a lesson of three sheets carries two points)
  ok(ex.length >= 4 && ex.length <= exMax, `${s.id}: 4–${exMax} exercises in the inventory (${ex.length})`);
  ok(ex.length && PRODT.has(ex[ex.length - 1].type), `${s.id}: its exercises end in production`);
});

// ── the parity map: every German section, carried or dropped with its reason ──
{
  const deIds = [...fs.readFileSync(path.join(ROOT, "js/course/plan.js"), "utf8").matchAll(/\{ id: "(s\d\.[a-z0-9]+)"/g)].map(m => m[1]);
  ok(deIds.length >= 70, `the German skeleton read (${deIds.length} sections)`);
  deIds.forEach(id => {
    const p = parity[id];
    ok(p !== undefined, `parity: German ${id} is listed`);
    if (Array.isArray(p)) ok(p.length > 0 && p.every(f => !!CX.byId[f]), `parity: ${id} → ${p.join(", ")} (French lessons that exist)`);
    else if (p) ok(typeof p.drop === "string" && p.drop.length > 10 && (p.slot || []).every(f => !!CX.byId[f]), `parity: ${id} dropped with its reason`);
  });
  Object.keys(parity).filter(k => k !== "_").forEach(k => ok(deIds.includes(k), `parity: ${k} is a German section`));
}

// Spanish text: it says so (a word or letter French never has), or it holds a
// word French doesn't know ("La cama es grande.", "Hablan mucho.").
const spanish = t => C.CXF.foreign(t) || String(t).split(/[^\p{L}'’]+/u).some(w => w.length > 2 && !C.CXF.frenchish(w.toLowerCase()));

// ── rules and sheets ──
Object.values(CX.rules).forEach(r => {
  ok(!/_/.test(r.id), `rule id ${r.id}: no "_" (S.words keys are deck_id)`);
  ok(/^[a-z0-9]+(\.[a-z0-9-]+)+$/.test(r.id), `rule id ${r.id}: shape area.name`);
  ok(!!CX.sheets[r.sheet] && CX.sheets[r.sheet].rid.includes(r.id), `rule ${r.id} belongs to a sheet`);
  ok(r.title && r.title !== r.id, `rule ${r.id}: a short title`);
});
Object.values(CX.sheets).forEach(sh => {
  ok(/^cxf\.[a-z0-9]+$/.test(sh.id), `${sh.id}: a French course sheet id (cxf.…)`);
  ok(Array.isArray(sh.struct) && sh.struct.length >= 2, `${sh.id}: struct`);
  ok(!!sh.why && !!sh.trap && (sh.ex || []).length >= 3, `${sh.id}: why, trap, 3+ examples`);
  (sh.ex || []).forEach(e => ok(Array.isArray(e) && e.length === 2 && C.CXF.frenchish(C.cxSayClean(e[0])) && spanish(e[1]), `${sh.id}: an example in French with its Spanish («${e[0]}»)`));
  ok((sh.rules || []).length >= 2 && sh.rules.length <= 4 && sh.rid.length === sh.rules.length, `${sh.id}: 2–4 rules, each with an id`);
  const pts = C.gqPoints(sh);
  pts.forEach(at => ok(sh.quiz.some(q => q.at === at), `${sh.id}: a quiz question on ${at}`));
  ok(sh.quiz.length >= 5, `${sh.id}: quiz pool 5+`);
  sh.quiz.forEach((q, i) => {
    ok(pts.includes(q.at), `${sh.id} quiz ${i}: point ${q.at}`);
    ok(["pick", "odd", "why", "type", "order"].includes(q.k), `${sh.id} quiz ${i}: kind`);
    if (q.k === "type") { ok(Array.isArray(q.a) && q.a.length, `${sh.id} quiz ${i}: answers`); ok(q.cx === true, `${sh.id} quiz ${i}: typed course questions use the course checker (cx: true)`); }
    if (["pick", "odd", "why"].includes(q.k)) ok(Array.isArray(q.o) && q.a >= 0 && q.a < q.o.length && new Set(q.o).size === q.o.length, `${sh.id} quiz ${i}: options`);
    if (q.k === "order") ok(Array.isArray(q.a) && q.a.length >= 3, `${sh.id} quiz ${i}: blocks`);
    ok(!!q.why, `${sh.id} quiz ${i}: why`);
  });
  for (let k = 0; k < 40; k++) { const qz = C.gqSheetQuiz(sh); ok(qz.length === C.gqSheetSize(sh) && new Set(qz.map(q => q.at)).size === qz.length, `${sh.id}: a drawn quiz has ${C.gqSheetSize(sh)} questions on different points`); }
});

// ── drill sets and items ──
const ruleOk = r => {
  if (CX.rules[r]) return true;
  const m = /^gs:(\w+)\.(\w+)$/.exec(r);
  return !!m && !!C.GS_SHEET_BY_ID[m[1]] && C.gqPoints(C.GS_SHEET_BY_ID[m[1]]).includes(m[2]);
};
const exOf = id => { const t = "t" + String(id).split(".")[0]; return inv[t] && inv[t].exercises.find(e => e.id === id); };
const PROD = new Set(["compose", "write", "translate", "answer", "open"]);
Object.values(CX.sets).forEach(set => {
  const tag = set.id;
  ok(/^f[a-z]?[\w.]+$/.test(set.id) && !/_/.test(set.id), `${tag}: id (f…)`);
  ok(C.CX_KINDS.includes(set.t), `${tag}: kind ${set.t}`);
  ok(!!set.title && !!set.how, `${tag}: title and how`);
  if (set.ex) {
    ok(!!exOf(set.ex), `${tag}: exercise ${set.ex} is in the inventory`);
    const cov = C.cxCovOf(set.ex);
    ok(cov.set === set.id && ["mirrored", "generated"].includes(cov.st), `${tag}: the coverage of ${set.ex} points to it`);
  }
  if (set.gen) {
    const items = C.cxGenItems(set, set.n || 10);
    ok(items.length >= 8, `${tag}: the generator gives 8+ items (${items.length})`);
    (set.r || []).forEach(r => ok(ruleOk(r), `${tag}: rule ${r}`));
    const tense = set.gen.tense || "pr";
    ok(["pr", "pc", "im", "fu", "co", "fp", "pq", "cp", "sj", "ip", "ge", "pv", "fa", "sp"].includes(tense), `${tag}: tense ${tense}`);
    items.forEach(it => {
      const f = C.cxGenForm(C.vxVerb(it.inf), tense, it.p);
      ok(f && it.a.includes(f.ans) && C.cxCheck(it, f.ans).ok && it.t === tense, `${tag}: "${it.q}" = the engine's ${f && f.ans}`);
    });
    return;
  }
  ok((set.items || []).length >= 8, `${tag}: 8+ items (${(set.items || []).length})`);
  // a set whose prompts hold the mistake to fix is marked fix: its prompts are never said
  if (/^corrige/i.test(set.title || "")) ok(set.fix === true && (set.items || []).every(it => !C.cxSayAll(it, set).includes(C.cxSayClean(it.q))), `${tag}: «${set.title}» is marked fix — its wrong sentences are never said`);
  const qs = new Set();
  (set.items || []).forEach((it, i) => {
    const t = `${tag}#${i}`, k = C.cxItemKind(set, it), sec = C.cxSection(set.sec);
    ok(C.CX_KINDS.includes(k), `${t}: kind ${k}`);
    ok((it.r || []).length > 0 && it.r.every(ruleOk), `${t}: rules ${it.r}`);
    ok((it.r || []).every(r => !CX.rules[r] || CX.rules[r].sec === set.sec), `${t}: its rules are its section's`);
    const key = it.q || (it.w || []).join("/");
    ok(!!key && !qs.has(key), `${t}: a question, once`); qs.add(key);
    if (k === "write" || k === "open") { ok((it.model || []).length > 0 && spanish(it.q), `${t}: a model answer, the task in Spanish`); return; }
    if (k === "translate") ok(spanish(it.q), `${t}: translate from Spanish («${it.q}»)`);
    ok(Array.isArray(it.a) && it.a.length > 0, `${t}: answers`);
    it.a.forEach(a => {
      const r = C.cxCheck(it, a, sec);
      ok(r.ok && !r.soft.length, `${t}: "${a}" passes the checker`);
      ok(C.cxCheck(it, a.toLowerCase().replace(/[.,!?]/g, ""), sec).ok, `${t}: "${a}" without capitals/punctuation passes`);
      ok(C.cxCheck(it, a.replace(/'/g, "’"), sec).ok, `${t}: "${a}" with curly apostrophes passes`);
      ok(C.cxCheck(it, a.replace(/\s*([?!:;])/g, " $1"), sec).ok, `${t}: "${a}" with a space before ? ! : ; passes`);
      // a missing accent is a soft slip — unless it makes another word (à / a …: the 1 / 2 choice)
      const plain = a.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC");
      if (plain !== a && !C.CXF.choice(it, plain, [a])) { const r2 = C.cxCheck(it, plain, sec); ok(r2.ok && r2.soft.includes("accent"), `${t}: "${plain}" (no accents) is right, a soft slip`); }
    });
    if (k === "pick") {
      const o = it.o || set.o;
      ok(Array.isArray(o) && o.includes(it.a[0]), `${t}: the answer is an option`);
      ok(/___/.test(it.q) || !!it.o, `${t}: a gap (or its own options)`);
      // no other option is right too
      (o || []).filter(x => !it.a.includes(x)).forEach(x => ok(!C.cxCheck(it, x, sec).ok, `${t}: option «${x}» is wrong`));
    }
    if (k === "type") ok(/___/.test(it.q), `${t}: a gap`);
    if (k === "transform" || k === "compose") {
      const { tiles, extra } = C.cxTiles(set, it);
      ok(C.cxCheck(it, tiles.join(" "), sec).ok, `${t}: its tiles rebuild the answer`);
      extra.forEach(x => ok(!tiles.map(w => w.toLowerCase()).includes(String(x).toLowerCase()), `${t}: distractor "${x}" isn't one of the tiles`));
      if (it.hl) ok(it.q.includes(it.hl), `${t}: the highlight "${it.hl}" is in the sentence`);
      if (k === "compose") ok((it.w || []).length >= 3, `${t}: cue words`);
    }
    // vf: [[inf, tense, person]] — every accepted answer holds the French engine's form
    if ((it.vf || []).length) it.vf.forEach(([inf, tense, p]) => {
      const f = C.vxVerb(inf) && C.vxForm(C.vxVerb(inf), tense, p);
      const has = (a, x) => { const A = C.cxToks(a); let i = 0; return C.cxToks(x).every(w => { while (i < A.length && A[i] !== w) i++; return i++ < A.length; }); };
      ok(f && it.a.every(a => f.acc.some(x => has(a, x))), `${t}: ${inf} ${tense} ${p} = the engine's ${f && f.ans}`);
    });
  });
});

// ── the sheet budget (PLAN-FR.md §5, pacing) ──
// The French course starts on 14 Dec 2026 with 204 days to its target
// (6 Jul 2027), two months fewer than the German one had for a course of
// the same size: every sheet the clock paces (Must and Should — a built
// lesson its own sheets, one not built yet its estimate, a verb lesson its
// verb sheets, a checkpoint 1) is a day of that runway. A session may
// build a lesson with more sheets than its estimate only by taking them
// from another lesson's: the total stays within the budget.
// (24 Dec 2026: 140 → 146 for the three conversation units I asked for — a flat, work, offices.
// They are Should: behind schedule they give way. The break at the start may be 0.75.)
const CXF_SHEET_BUDGET = 146;
{
  const paced = CX.sections.filter(s => s.prio !== "C"), sheets = paced.reduce((a, s) => a + C.cxLessonSize(s), 0);
  ok(sheets <= CXF_SHEET_BUDGET, `the paced sheets (${sheets}) stay within the budget of ${CXF_SHEET_BUDGET} (PLAN-FR.md §5): take the extra from another lesson's estimate`);
  const G = (204 - sheets) / paced.length;
  ok(G >= 0.75, `a break of ${G.toFixed(2)} study days after each lesson at the start (at least 0.75)`);
}

// ── sections ──
CX.sections.filter(s => s.built).forEach(s => ok(s.sheets.length > 0 || !!s.checkpoint || (s.verb && s.verb.length), `${s.id}: built as a lesson, a checkpoint or a verb section`));
CX.sections.filter(s => s.built).forEach(s => ok(s.ses <= DONE_FR, `${s.id}: built by session ${s.ses}, done (DONE_FR ${DONE_FR})`));
CX.sections.filter(s => s.built && s.sheets.length).forEach(s => {
  const sets = s.sets.map(id => CX.sets[id]);
  ok(sets.length > 0, `${s.id}: drill sets`);
  ok(sets.some(d => d.end && PROD.has(d.t)) && PROD.has(sets[sets.length - 1].t), `${s.id}: ends with a production drill`);
  ok(s.rules.length >= 2, `${s.id}: rules`);
  s.rules.forEach(r => ok(Object.values(CX.sets).some(d => d.sec === s.id && (d.items || []).some(it => (it.r || []).includes(r))), `${s.id}: rule ${r} is drilled`));
  for (let k = 0; k < 10; k++) {
    C.S.course = { ds: {}, rot: {}, sec: {}, dd: {}, dq: {}, qm: {} };
    const plan = C.cxDrillPlan(s.id);
    ok(plan.length >= C.CX_DRILL_N[0] && plan.length <= C.CX_DRILL_N[1], `${s.id}: a day's drill has ${plan.length} items`);
    ok(PROD.has(C.cxItemKind(CX.sets[plan[plan.length - 1].set], plan[plan.length - 1].item)), `${s.id}: the day's drill ends in production`);
  }
  const to = C.cxTestoutPlan(s.id);
  ok(to.length === ((s.testout && s.testout.n) || 8) && s.rules.every(r => to.some(e => e.item.r.includes(r))), `${s.id}: a test-out covers every rule (${to.length})`);
});
// Every inventory exercise of a lesson of a finished session has a status;
// a lesson of a later session isn't built yet and its exercises wait (planned).
CX.sections.forEach(s => (s.book || []).forEach(([t, p]) => (inv[t] ? inv[t].exercises : []).filter(e => e.section === p).forEach(e => {
  const c = C.cxCovOf(e.id);
  if (s.ses <= DONE_FR) ok(c.st !== "none" && c.st !== "planned", `${s.id}: exercise ${e.id} (${t} "${p}") has a status`);
  else ok(c.st === "none" || c.st === "planned", `${s.id}: exercise ${e.id} waits for session ${s.ses}`);
})));
Object.entries(CX.cov).forEach(([ex]) => {
  const c = C.cxCovOf(ex);
  ok(["mirrored", "generated", "skipped", "planned"].includes(c.st), `cover ${ex}: status`);
  ok(!!exOf(ex), `cover ${ex}: in the inventory`);
  if (c.st === "mirrored" || c.st === "generated") ok(!!CX.sets[c.set] && (CX.sets[c.set].ex === ex || (CX.sets[c.set].also || []).includes(ex)), `cover ${ex}: set ${c.set}`);
  if (c.st === "planned") ok(!!CX.byId[c.sec] && CX.byId[c.sec].ses > DONE_FR, `cover ${ex}: planned for ${c.sec}, built in a later session`);
  if (c.st === "skipped") ok(!!c.why, `cover ${ex}: why skipped`);
});

// ── the checker on typical mistakes (a Spanish speaker's) ──
// [set, item (its question or first answer), what was typed, the rule it must name, words its message must hold]
{
  const find = (set, key) => (CX.sets[set].items || []).find(it => it.q === key || (it.a || [])[0] === key);
  const cases = [
    ["f5.2", "Je parle allemand.", "Je ne pas parle allemand.", "neg.nepas", "pas"],
    ["f5.3", "J'ai une voiture.", "Je n'ai pas une voiture.", "neg.pasde", "de"],
    ["f5.3", "Je bois du café le soir.", "Je ne bois pas du café le soir.", "neg.pasde", "de"],
    ["f5.10", "Je ne veux pas du café.", "Je ne veux pas du café.", "neg.pasde", "de"],
    ["f5.6", "C'est un problème ?", "Non, ce n'est pas de problème.", "neg.etre", "être"],
    ["f5.9", "J'aime la viande.", "Je n'aime pas de viande.", "neg.pasde", "la"],
    ["f5.3", "Il mange de la viande.", "Il ne mange pas de la viande.", "neg.pasde", "de"],
    ["f5.5", "Fumer ici.", "Ne fumer pas ici.", "neg.inf", "pas"],
    ["f5.7", "J'ai mangé.", "Je n'ai mangé pas.", "neg.nepas", "pas"],
    ["f5.2", "Nous habitons à Paris.", "Nous ne habitons pas à Paris.", "neg.nepas", "n'"],
    // 24 Dec 2026: celui, le mien · moi after a preposition · malgré, si… que, soit… soit, au cas où
    ["fx.prn.5", "Trabajo con él.", "Je travaille avec il.", "prn.ton", "avec"],
    ["fx.prn.5", "Ella vive con ellos.", "Elle habite avec ils.", "prn.ton", "avec"],
    ["f3.29", "Mi departamento es más chico que el de Ana.", "Mon appartement est plus petit que le d'Ana.", "clu.forms", "celui"],
    ["f3.29", "Es el mío. (el paraguas)", "C'est mien.", "clu.mien", "le mien"],
    ["fx.clu.2", "Quelle table ? — Cette.", "Quelle table ? — Cette.", "clu.ci", "celle-ci"],
    ["fx.cnx.6", "A pesar del frío, salimos. (hoy)", "Malgré du froid, on sort.", "cnx.grace", "malgré"],
    ["fx.cnx.6", "Es tan caro que nadie lo compra.", "C'est aussi cher que personne ne l'achète.", "cnx.conseq", "tellement"],
    ["fx.cnx.6", "Ella habla no solo inglés, sino también chino.", "Elle parle non seulement anglais, sinon aussi chinois.", "cnx.add", "mais aussi"],
    ["fx.ngn.3", "Llego o el lunes o el martes.", "J'arrive soit lundi, ou mardi.", "ngn.ni", "soit"],
    ["fx.cjs.5", "Toma un paraguas por si llueve.", "Prends un parapluie au cas où il pleuve.", "cjs.cas", "conditionnel"],
    ["fx.cjs.5", "Toma un paraguas por si llueve.", "Prends un parapluie au cas où il pleut.", "cjs.cas", "pleuvrait"],
    ["fx.cjs.5", "Llámame en caso de que tengas un problema.", "Appelle-moi au cas que tu aurais un problème.", "cjs.cas", "où"],
    // Session 4 · Stage 0
    ["f1.4", "Ellos hablan francés.", "Ils parle français.", "snd.mute", "mudo"],
    ["f1.8", "un vendeur", "une vendeur", "gnr.pers", "vendeuse"],
    ["f1.8", "un infirmier", "une infirmier", "gnr.pers", "infirmière"],
    ["f1.11", "La leche está en la mesa.", "La lait est sur la table.", "gnr.lait", "le"],
    ["f1.11", "El problema es difícil.", "La problème est difficile.", "gnr.le", "masculino"],
    ["f2.6", "Tengo amigos en Francia.", "J'ai amis en France.", "art.un", "des"],
    ["f2.6", "Me gusta el queso.", "J'aime fromage.", "art.gen", "artículo"],
    ["f2.6", "La escuela está cerca.", "La école est près d'ici.", "art.elis", "l'"],
    ["f2.13", "Quiero pan.", "Je veux pain.", "ptf.forms", "hueco"],
    ["f2.13", "Tengo muchos amigos.", "J'ai beaucoup des amis.", "ptf.qte", "de"],
    ["f2.13", "No como carne.", "Je ne mange pas de la viande.", "ptf.neg", "de"],
    ["f2.16", "l'animal", "les animals", "plr.al", "-aux"],
    ["f2.16", "un bureau", "des bureaus", "plr.x", "-x"],
    ["f2.20", "J'ai une voiture. (rouge)", "J'ai une rouge voiture.", "adj.pos", "color"],
    ["f3.6", "Soy mexicano.", "Suis mexicain.", "prn.always", "sujeto"],
    ["f3.3", "Nous sommes à la maison.", "On sommes à la maison.", "prn.on", "singular"],
    ["f3.4", "Où sont Léa et Marie ? (au café)", "Ils sont au café.", "prn.ils", "elles"],
    ["f3.11", "Ella es enfermera.", "Elle est une infirmière.", "cet.il", "sin artículo"],
    ["f3.11", "Es mi hermana.", "Elle est ma sœur.", "cet.noun", "c'est"],
    ["f3.11", "Hay una farmacia en la calle.", "Il a une pharmacie dans la rue.", "cet.ilya", "il y a"],
    ["f4.2", "Il a faim.", "A il faim ?", "qst.t", "-t-"],
    ["f4.3", "Marie vient.", "Vient Marie ?", "qst.noun", "pronombre"],
    ["f4.4", "Tu n'aimes pas le chocolat ? (¡claro que sí!)", "Oui, j'aime le chocolat.", "qst.si", "si"],
    ["f4.11", "¿Qué haces?", "Quoi tu fais ?", "wqs.que", "qu'est-ce que"],
    ["f4.11", "¿Qué hora es?", "Que heure est-il ?", "wqs.quel", "quelle"],
    ["f6.6", "Son las dos.", "Il est deux heure.", "tme.heure", "-s"],
    ["f6.6", "Son las dos.", "Il est deux.", "tme.heure", "heure"],
    ["f6.6", "Hoy es primero de mayo.", "Aujourd'hui, c'est le un mai.", "tme.date", "premier"],
    ["f6.4", "Mi abuelo tiene ochenta años.", "Mon grand-père a quatre-vingt ans.", "nbr.s", "-s"],
    ["f3.16", "Es mi amiga Ana.", "C'est ma amie Ana.", "pss.vowel", "mon"],
    ["f3.16", "Mis papás venden su casa.", "Mes parents vendent sa maison.", "pss.leur", "leur"],
    ["f3.16", "Este hotel es caro.", "Ce hôtel est cher.", "dmo.cet", "cet"],
    ["f7.6", "Vivo en México. (el país)", "J'habite en Mexique.", "plc.au", "au"],
    ["f7.6", "Voy al cine.", "Je vais à le cinéma.", "plc.contr", "au"],
    ["f7.6", "Mañana voy con el doctor.", "Demain, je vais au médecin.", "plc.chez", "chez"],
    ["f9.3", "Tengo treinta años.", "Je suis trente ans.", "gs:pr3.r3", "avoir"],
    ["f9.2", "Je mange une pomme.", "Je vais à manger une pomme.", "gs:fp1.r2", "sin *à*"],
    ["f9.3", "Acabo de comer.", "Je viens manger.", "gs:fp2.r1", "venir de"],
    // Session 5 · Stage 1A
    ["f12.6", "Siempre tomamos el metro.", "Nous toujours prenons le métro.", "ord.adv", "verbo"],
    ["fx.ord.6", "Je souvent mange ici.", "Je souvent mange ici.", "ord.adv", "después"],
    ["f12.6", "Dormí bien.", "J'ai dormi bien.", "ord.pc", "auxiliar"],
    ["f12.6", "Tengo un carrito rojo.", "J'ai une rouge petite voiture.", "ord.adj", "orden"],
    ["f12.6", "Todavía no termino.", "Je n'ai encore pas fini.", "ord.neg", "pas encore"],
    ["f12.6", "Regresé tarde.", "Je suis tard rentré.", "ord.late", "lugar"],
    ["fn5.12", "No veo nada.", "Je ne vois pas rien.", "ngt.words", "pas"],
    ["fn5.12", "No vimos a nadie.", "Nous n'avons personne vu.", "ngt.pc", "después"],
    ["fn5.12", "No comí nada.", "Je n'ai mangé rien.", "ngt.pc", "rien"],
    ["fn5.12", "Ya no hay leche.", "Il n'y a plus du lait.", "ngt.words", "de"],
    ["fn5.12", "Nada está listo.", "Rien n'est pas prêt.", "ngt.subj", "pas"],
    ["f19.3", "Tu n'as pas faim ? (que sí)", "Oui, j'ai faim.", "rsp.si", "si"],
    ["f19.4", "Yo tampoco.", "Moi aussi.", "rsp.moi", "non plus"],
    ["f19.4", "Buenas noches. (llegas a un restaurante)", "Bonne nuit.", "rsp.salut", "dormir"],
    ["f9.7", "Fui al cine.", "J'ai allé au cinéma.", "gs:pc3.r1", "être"],
    ["f9.7", "Ella llegó tarde.", "Elle est arrivé en retard.", "gs:pc3.r2", "concuerda"],
    ["fx.pc.5", "Il a tombé.", "Il a tombé.", "gs:pc3.r1", "être"],
    ["f9.7", "Me levanté a las seis.", "Je m'ai levé à six heures.", "gs:pc4.r1", "être"],
    ["f9.7", "¡Apúrate!", "Dépêche-te !", "gs:ip3.r2", "toi"],
    ["fx.pc.5", "Nous sommes voyagé en avion.", "Nous sommes voyagé en avion.", "gs:pc3.r3", "avoir"],
    ["f8.6", "Quiero verlo. (a él)", "Je veux voir le.", "cod.inf", "antes"],
    ["f8.6", "Quiero verlo. (a él)", "Je le veux voir.", "cod.inf", "infinitivo"],
    ["f8.6", "La conozco bien.", "Je connais la bien.", "cod.before", "antes"],
    ["f8.6", "No lo veo.", "Je le ne vois pas.", "cod.neg", "ne"],
    ["f8.6", "La conozco bien.", "Je lui connais bien.", "cod.forms", "la"],
    ["f8.13", "Le hablo en francés. (a ella)", "Je la parle en français.", "coi.lui", "lui"],
    ["f8.13", "Les escribo seguido. (a mis abuelos)", "Je leurs écris souvent.", "coi.leur", "-s"],
    ["f8.13", "Le doy el libro a Marie.", "Je lui donne le livre à Marie.", "coi.dbl", "Sobra"],
    ["f8.13", "Quiero hablarte.", "Je veux parler te.", "coi.inf", "antes"],
    ["f8.13", "Le hablé ayer. (a él)", "J'ai lui parlé hier.", "coi.pc", "auxiliar"],
    ["f8.18", "Ayudo a mi hermana.", "J'aide à ma sœur.", "vco.dir", "Sobra"],
    ["fx.vco.3", "J'attends pour le bus.", "J'attends pour le bus.", "vco.dir", "Sobra"],
    ["fx.vco.3", "Je téléphone Marie.", "Je téléphone Marie.", "vco.a", "Falta"],
    ["f8.18", "Me parezco a mi papá.", "Je ressemble mon père.", "vco.a", "Falta"],
    ["f8.18", "Te extraño.", "Je te manque.", "vco.plaire", "revés"],
    ["f8.22", "Les ayudo. (a mis papás)", "Je leur aide.", "cco.le", "les"],
    ["f8.22", "Le hablo todos los días. (a mi hermana)", "Je la parle tous les jours.", "cco.ask", "lui"],
    ["f8.29", "¿El mercado? Voy los sábados.", "Le marché ? Je vais le samedi.", "yen.must", "Falta"],
    ["f8.29", "¿Pan? Sí, quiero.", "Du pain ? Oui, je veux.", "yen.en", "incompleto"],
    ["f8.29", "¿El mercado? Voy los sábados.", "Le marché ? Le samedi, je vais.", "yen.must", "Falta"],
    ["f8.11", "Tu me comprends ? (oui)", "Oui, je vous comprends.", "coi.me", "tu"],
    ["fx.ngt.3", "J'ai vu quelqu'un. (personne)", "Je n'ai personne vu.", "ngt.pc", "después"],
    ["f8.29", "¿Hermanos? Tengo tres.", "Des frères ? J'ai trois.", "yen.num", "Falta"],
    ["f8.29", "¿Los boletos? Los tengo.", "Les billets ? J'en ai.", "yen.les", "precisos"],
    ["f8.27", "Tu vas au marché ? (oui)", "Oui, je vais là.", "yen.must", "señala"],
    ["f4.18", "¿Qué comes?", "Qu'est-ce qui tu manges ?", "qel.que", "sujeto"],
    ["f4.18", "¿Qué pasa?", "Qu'est-ce que se passe ?", "qel.quii", "verbo"],
    ["f4.18", "¿De qué hablas?", "De que tu parles ?", "qel.quoi", "quoi"],
    ["f4.18", "¿Cuál es tu dirección?", "Quel est ton adresse ?", "qel.est", "Concuerda"],
    ["f4.18", "Tengo dos boletos. ¿Cuál quieres?", "J'ai deux billets. Quel tu veux ?", "qel.lequel", "Lequel"],
    ["f4.18", "¿Qué película quieres ver?", "Que film tu veux voir ?", "qel.quel", "quel"],
    ["fx.ngt.5", "Il ne boit que d'eau.", "Il ne boit que d'eau.", "ngt.que", "artículo"],
    ["fx.pc.5", "J'ai prendu le bus.", "J'ai prendu le bus.", "gs:pc2.r2", "pris"],
    ["fx.pc.5", "Elles sont partis hier.", "Elles sont partis hier.", "gs:pc3.r2", "parties"],
    ["fx.yen.4", "J'y veux aller.", "J'y veux aller.", "yen.yplace", "infinitivo"],
    ["fx.cod.5", "J'ai le vu.", "J'ai le vu.", "cod.pc", "antes"],
    // Session 6 · Stage 1B
    ["f10.6", "El libro está en la mesa.", "Le livre est en la table.", "prp.on", "sur"],
    ["f10.6", "La farmacia está al lado del cine.", "La pharmacie est à côté de le cinéma.", "prp.de", "du"],
    ["f10.6", "La farmacia está al lado del cine.", "La pharmacie est à côté le cinéma.", "prp.de", "du"],
    ["f10.6", "Te espero delante del museo.", "Je t'attends devant du musée.", "prp.front", "Sobra"],
    ["f10.6", "Te espero delante del museo.", "Je t'attends avant le musée.", "prp.front", "antes"],
    ["f10.6", "Estoy en el camión.", "Je suis dans le camion.", "prp.dans", "le bus"],
    ["f10.6", "Los niños juegan en la calle.", "Les enfants jouent en la rue.", "prp.dans", "dans"],
    ["fx.prp.3", "Elle habite dans Lyon.", "Elle habite dans Lyon.", "prp.dans", "ciudades"],
    ["f10.10", "Vivo en Lyon desde hace dos años.", "J'habite à Lyon il y a deux ans.", "tmp.depuis", "sigue"],
    ["f10.10", "Llegué hace tres días.", "Je suis arrivé depuis trois jours.", "tmp.ilya", "il y a"],
    ["f10.10", "Regreso en diez minutos.", "Je reviens en dix minutes.", "tmp.dans", "dentro de"],
    ["f10.10", "Terminé en una hora.", "J'ai fini dans une heure.", "tmp.en", "en"],
    ["f10.10", "Me voy a México por tres semanas.", "Je pars au Mexique par trois semaines.", "tmp.pour", "pour"],
    ["fx.tmp.6", "Je travaille ici depuis il y a deux mois.", "Je travaille ici depuis il y a deux mois.", "tmp.hace", "depuis"],
    ["f11.6", "Creo que tienes razón.", "Je pense tu as raison.", "cnj.que", "Falta"],
    ["f11.6", "Si llueve, nos quedamos en la casa.", "Si il pleut, on reste à la maison.", "cnj.sil", "s'il"],
    ["f11.6", "Si ella quiere, vamos al cine.", "S'elle veut, on va au cinéma.", "cnj.sil", "il / ils"],
    ["f11.6", "No duermo por el ruido.", "Je ne dors pas parce que le bruit.", "cnj.acause", "à cause de"],
    ["f11.6", "Estoy segura de que es aquí.", "Je suis sûre de que c'est ici.", "cnj.que", "Sobra"],
    ["fx.cnj.4", "Je cours pourquoi je suis en retard.", "Je cours pourquoi je suis en retard.", "cnj.parce", "pregunta"],
    ["f9.14", "Tengo que trabajar mañana.", "Je dois de travailler demain.", "mdl.inf", "directo"],
    ["f9.14", "Tengo que trabajar mañana.", "J'ai que travailler demain.", "mdl.must", "devoir"],
    ["f9.14", "Lo quiero comprar.", "Je le veux acheter.", "mdl.pron", "infinitivo"],
    ["f9.14", "Hay que reservar.", "Il y a que réserver.", "mdl.faut", "il faut"],
    ["f9.14", "Hay que reservar.", "Il faut de réserver.", "mdl.faut", "directo"],
    ["f9.14", "No puedo ir.", "Je ne peux venir pas.", "mdl.neg", "después del modal"],
    ["fx.mdl.4", "Je faut acheter du pain.", "Je faut acheter du pain.", "mdl.faut", "il"],
    ["fx.svr.3", "Je connais nager.", "Je connais nager.", "svr.how", "savoir"],
    ["f9.19", "¿Conoces París?", "Tu sais Paris ?", "svr.conn", "conocen"],
    ["f9.19", "Conozco a tu hermana.", "Je connais à ta sœur.", "svr.conn", "Sobra"],
    ["f9.19", "Hoy no puedo manejar.", "Aujourd'hui, je ne sais pas conduire.", "svr.can", "permiso"],
    ["f9.19", "Ella sabe hablar tres idiomas.", "Elle peut parler trois langues.", "svr.how", "sabe hacer"],
    ["f9.26", "Nos levantamos temprano.", "Nous se levons tôt.", "rfl.match", "sujeto"],
    ["f9.26", "Me quedo en la casa.", "Je me reste à la maison.", "rfl.none", "Sobra"],
    ["f9.26", "Mi abuelo se cayó.", "Mon grand-père s'est tombé.", "rfl.none", "Sobra"],
    ["f9.26", "Me voy a acostar.", "Je vais se coucher.", "rfl.inf", "sujeto"],
    ["f9.26", "Ella se equivocó de camión.", "Elle s'est trompé de bus.", "rfl.pc", "concuerda"],
    ["f9.26", "Ella se equivocó de camión.", "Elle s'a trompée de bus.", "rfl.pc", "être"],
    ["f9.26", "¿Te acuerdas de mí?", "Tu te souviens moi ?", "rfl.prep", "Falta"],
    ["f9.26", "Me lavo los dientes.", "Je me brosse mes dents.", "rfl.body", "artículo"],
    ["fx.rfl.4", "Je lève tard le dimanche.", "Je lève tard le dimanche.", "rfl.match", "Falta"],
    ["f9.30", "Hacía frío.", "Il a fait froid.", "gs:im1.r1", "imparfait"],
    ["f9.29", "Nous mangeons à une heure.", "Nous mangeions à une heure.", "gs:im3.r1", "e"],
    ["f9.29", "Elle nage tous les matins.", "Elle nagait tous les matins.", "gs:im3.r1", "g"],
    ["f9.34", "Llovía cuando salí.", "Il a plu quand je suis sorti.", "pci.both", "imparfait"],
    ["f9.34", "Conocí a Paul en el trabajo.", "Je connaissais Paul au travail.", "pci.state", "passé composé"],
    ["f9.34", "Viví dos años en Francia.", "J'habitais deux ans en France.", "pci.limit", "passé composé"],
    ["f9.34", "Todavía no he comido.", "Je ne mangeais pas encore.", "pci.he", "passé composé"],
    ["fx.pci.4", "J'étais mangeant quand tu as appelé.", "J'étais mangeant quand tu as appelé.", "pci.ing", "un solo verbo"],
    ["f9.34", "Llovía cuando salí.", "Il pleuvait quand j'ai sorti.", "pci.both", "être"],
    ["f10.17", "Pienso en ti.", "Je pense en toi.", "vpr.map", "à"],
    ["f10.17", "Necesito un doctor.", "J'ai besoin un médecin.", "vpr.avoir", "Falta"],
    ["f10.17", "Toco el piano.", "Je joue le piano.", "vpr.jouer", "du"],
    ["f10.17", "Mi hermana juega tenis.", "Ma sœur joue du tennis.", "vpr.jouer", "au"],
    ["f10.17", "Sueño con una casa en el campo.", "Je rêve avec une maison à la campagne.", "vpr.map", "rêver"],
    ["f10.17", "Ellos necesitan tiempo.", "Ils ont besoin du temps.", "vpr.part", "sin artículo"],
    ["fx.vpr.3", "Nous avons besoin de du lait.", "Nous avons besoin de du lait.", "vpr.part", "desaparecen"],
    ["f10.17", "Te necesito.", "J'ai besoin de te.", "vpr.pers", "toi"],
    // Session 7 · Stage 1C
    ["fx.fu.3", "J'allerai au marché demain.", "J'allerai au marché demain.", "gs:fu2.r1", "irai"],
    ["fx.fu.3", "Quand j'ai le temps, je viendrai te voir.", "Quand j'ai le temps, je viendrai te voir.", "gs:fu3.r4", "aurai"],
    ["f9.37", "On va partir à sept heures.", "On va partir à sept heures.", "gs:fu1.r1", "partira"],
    ["f9.38", "¿Vendrás con nosotros?", "Tu veniras avec nous ?", "gs:fu2.r3", "viendras"],
    ["f9.38", "Hará calor el domingo.", "Il faira chaud dimanche.", "gs:fu2.r1", "fera"],
    ["f9.38", "Hará calor el domingo.", "Il ferait chaud dimanche.", "gs:fu1.r1", "fera"],
    ["fx.co.4", "Si j'aurais le temps, je voyagerais.", "Si j'aurais le temps, je voyagerais.", "gs:co3.r2", "avais"],
    ["f9.42", "Deberías descansar.", "Tu devras te reposer.", "gs:co1.r3", "devrais"],
    ["f9.42", "Deberías descansar.", "Tu devais te reposer.", "gs:co2.r2", "devrais"],
    ["f9.42", "Si tuviera dinero, compraría una casa.", "Si j'aurais de l'argent, j'achèterais une maison.", "gs:co3.r2", "avais"],
    ["f9.42", "Si tuviera dinero, compraría una casa.", "Si j'ai de l'argent, j'achèterais une maison.", "gs:co3.r1", "avais"],
    ["f9.41", "Je veux un thé.", "Je voudrai un thé.", "gs:co1.r3", "voudrais"],
    ["f12.13", "Soy más alto que mi papá.", "Je suis plus grand comme mon père.", "cmp.que", "que"],
    ["f12.13", "Ella corre tan rápido como tú.", "Elle court aussi vite comme toi.", "cmp.que", "que"],
    ["f12.13", "Ella corre tan rápido como tú.", "Elle court aussi vite que tu.", "cmp.verb", "toi"],
    ["f12.13", "Ella corre tan rápido como tú.", "Elle court autant vite que toi.", "cmp.que", "aussi"],
    ["f12.13", "Tengo menos tiempo que antes.", "J'ai moins temps qu'avant.", "cmp.qte", "plus de, moins de, autant de"],
    ["f12.13", "Es el mejor restaurante de la ciudad.", "C'est le plus bon restaurant de la ville.", "cmp.meil", "meilleur, meilleure"],
    ["f12.13", "Es el mejor restaurante de la ciudad.", "C'est le meilleur restaurant en la ville.", "cmp.de", "de"],
    ["f12.13", "Hoy me siento mejor.", "Je me sens meilleur aujourd'hui.", "cmp.mieux", "mieux"],
    ["f12.13", "París es la ciudad más grande de Francia.", "Paris est la ville plus grande de France.", "cmp.sup", "la"],
    ["f12.13", "Trabajo tanto como ella.", "Je travaille aussi qu'elle.", "cmp.verb", "autant"],
    ["f12.13", "Trabajo tanto como ella.", "Je travaille tant qu'elle.", "cmp.verb", "autant"],
    ["f12.13", "Este libro cuesta más de cien pesos.", "Ce livre coûte plus que cent pesos.", "cmp.num", "plus de"],
    ["f12.13", "Mi café es mejor que el tuyo. (el tuyo = le tien)", "Mon café est mieux que le tien.", "cmp.meil", "meilleur"],
    ["f12.10", "C'est une grande ville. (le pays)", "C'est la plus grande ville dans le pays.", "cmp.de", "du"],
    ["f12.10", "C'est un petit pays. (le monde)", "C'est le plus petit pays de le monde.", "cmp.de", "du"],
    ["f12.18", "Ella habla muy bien francés.", "Elle parle très bon français.", "avb.bien", "bien"],
    ["f12.18", "Habla más despacio, por favor. (a un amigo)", "Parle plus lent, s'il te plaît.", "avb.ment", "lentement"],
    ["fx.avb.5", "Tu as passé une bonne nuit ? (non / dormir / mauvais)", "Non, j'ai dormi mal.", "avb.pos", "Está"],
    ["f12.18", "Dormí muy mal.", "J'ai très mauvais dormi.", "avb.bien", "mal"],
    ["f12.18", "De verdad me gusta esta canción.", "J'aime vraiement cette chanson.", "avb.ment", "vraiment"],
    ["f12.18", "Manejas demasiado rápido.", "Tu conduis trop rapide.", "avb.bien", "vite"],
    ["f12.18", "Es una buena idea.", "C'est une bien idée.", "avb.bien", "bonne"],
    ["f12.18", "Ellos se mudaron recientemente.", "Ils ont déménagé récentement.", "avb.amment", "récemment"],
    ["f12.15", "Ma mère conduit ___. (prudent)", "prudamment", "avb.amment", "prudemment"],
    ["f2.27", "Es un viejo amigo.", "C'est un vieux ami.", "ajf.bel", "vieil"],
    ["f2.27", "Tengo un departamento nuevo.", "J'ai un nouveau appartement.", "ajf.bel", "nouvel"],
    ["f2.27", "Tengo un departamento nuevo.", "J'ai une nouvelle appartement.", "ajf.fem", "nouvel"],
    ["f2.27", "Ella tiene los ojos cafés.", "Elle a les yeux marrons.", "ajf.color", "marron"],
    ["f2.27", "Nos vimos la semana pasada.", "On s'est vus la dernière semaine.", "ajf.last", "dernière"],
    ["f2.27", "Quiero mi propio cuarto.", "Je veux ma chambre propre.", "ajf.own", "lugar"],
    ["f2.27", "Mi hermana es muy trabajadora y muy seria.", "Ma sœur est très travailleuse et très sérieux.", "ajf.eux", "sérieuse"],
    ["f2.27", "¡Qué bonito día!", "Quel belle journée !", "ajf.fem", "quelle"],
    ["f2.27", "Ella compró unos zapatos bonitos.", "Elle a acheté de beaux chaussures.", "ajf.fem", "belles"],
    ["f2.24", "Elle a sa voiture. (propre = propio)", "Elle a sa voiture propre.", "ajf.own", "lugar"],
    ["f2.22", "Elle porte une robe ___. (long)", "longe", "ajf.irr", "longue"],
    ["f2.22", "Ma fille est très ___. (sportif)", "sportife", "ajf.eux", "sportive"],
    ["fx.ajf.3", "Elle a choisi une robe ___. (bleu foncé)", "bleue foncée", "ajf.color", "bleu"],
    ["f13.6", "Mi hija está aprendiendo a leer.", "Ma fille apprend lire.", "ifv.a", "Falta"],
    ["f13.6", "Mi hija está aprendiendo a leer.", "Ma fille apprend de lire.", "ifv.a", "Este"],
    ["f13.6", "Olvidé comprar leche.", "J'ai oublié acheter du lait.", "ifv.de", "de"],
    ["f13.6", "Voy a llamarte mañana.", "Je vais à t'appeler demain.", "ifv.dir", "Sobra"],
    ["f13.6", "Tomo un café antes de trabajar.", "Je prends un café avant travailler.", "ifv.avant", "de"],
    ["f13.6", "Decidimos no comprarlo.", "Nous avons décidé de ne l'acheter pas.", "ifv.pron", "ne pas"],
    ["f13.6", "Decidimos no comprarlo.", "Nous avons décidé ne pas l'acheter.", "ifv.pron", "de"],
    ["f13.6", "Se fue sin pagar.", "Il est parti sans de payer.", "ifv.pour", "sans"],
    ["f13.6", "Después de comer, salimos a caminar.", "Après de manger, nous sommes sortis marcher.", "ifv.apres", "après avoir / être"],
    ["f13.6", "Después de comer, salimos a caminar.", "Après manger, nous sommes sortis marcher.", "ifv.apres", "être"],
    ["f13.6", "Trabaja en lugar de descansar. (él)", "Il travaille au lieu se reposer.", "ifv.lieu", "de"],
    ["f13.6", "Vine para ayudarte.", "Je suis venu à t'aider.", "ifv.pour", "Sobra"],
    ["f13.3", "J'essaie de finir ce livre.", "J'essaie du finir.", "ifv.pron", "de les"],
    ["f13.4", "Qu'est-ce que tu as fait après le travail ? (manger, puis dormir)", "J'ai dormi après manger.", "ifv.apres", "être"],
    ["fx.ifv.6", "Nous rentrons avant de le dîner.", "Nous rentrons avant de le dîner.", "ifv.avant", "Sobra"],
    ["fx.ifv.5", "Il a payé, puis il est parti.", "Après être payé, il est parti.", "ifv.apres", "avoir"],
    ["fx.ifv.5", "Ils sont arrivés à Lyon, puis ils ont cherché un hôtel.", "Après avoir arrivés à Lyon, ils ont cherché un hôtel.", "ifv.apres", "être"],
    ["f2.32", "Trabajo todos los sábados.", "Je travaille tout les samedis.", "tot.tout", "tous"],
    ["f2.32", "Trabajo todos los sábados.", "Je travaille tous samedis.", "tot.tout", "les"],
    ["f2.32", "Trabajo todos los sábados.", "Je travaille chaque samedis.", "tot.chaque", "semaine"],
    ["f2.32", "Cada uno tiene sus problemas.", "Chaque a ses problèmes.", "tot.chaque", "chacun"],
    ["f2.32", "Lo entendí todo.", "J'ai compris tout.", "tot.pron", "Solo,"],
    ["f2.32", "Tengo otros planes para mañana.", "J'ai des autres projets pour demain.", "tot.some", "d'autres"],
    ["f2.32", "Tengo otros planes para mañana.", "J'ai autres projets pour demain.", "tot.some", "d'autres"],
    ["f2.32", "Vinieron todos. (ellos)", "Ils sont tout venus.", "tot.pron", "tous"],
    ["f2.32", "Cada una de ellas tiene un perro.", "Chacun d'elles a un chien.", "tot.chaque", "chacune"],
    ["f2.29", "Il parle ___ langues. (varias)", "plusieures", "tot.some", "-s"],
    ["fx.tot.4", "Chaque jours, je prends le métro.", "Chaque jours, je prends le métro.", "tot.chaque", "semaine"],
    ["f8.34", "Escúchame.", "M'écoute.", "ipn.moi", "moi"],
    ["f8.34", "Escúchame.", "Écoute-me.", "ipn.moi", "moi"],
    ["f8.34", "¿El boleto? Muéstramelo.", "Le billet ? Montre-moi-le.", "ipn.moi", "-le-lui"],
    ["f8.34", "¿El boleto? Muéstramelo.", "Le billet ? Montre-me-le.", "ipn.moi", "moi"],
    ["f8.34", "No lo compres, es muy caro.", "N'achète-le pas, c'est très cher.", "ipn.neg", "me"],
    ["f8.34", "Díganle que estoy aquí.", "Dites-le que je suis ici.", "ipn.after", "lui"],
    ["f8.34", "Hay pan: ¡come! (un poco)", "Il y a du pain : mange-en !", "ipn.yen", "manges"],
    ["f8.34", "Espérenme aquí, por favor.", "Attendez-me ici, s'il vous plaît.", "ipn.moi", "moi"],
    ["f8.34", "Tus llaves están en la mesa, tómalas.", "Tes clés sont sur la table, prends-le.", "ipn.after", "les"],
    ["fx.ipn.4", "Va-y !", "Va-y !", "ipn.yen", "vas-y"],
    ["fx.ipn.2", "Regarde-moi.", "Ne regarde-moi pas.", "ipn.neg", "me"],
    ["fx.ipn.2", "Regarde-moi.", "Ne moi regarde pas.", "ipn.neg", "me"],
    ["fx.ipn.2", "Lève-toi.", "Ne toi lève pas.", "ipn.neg", "te"],
    ["f9.38", "Te escribiré cuando llegue.", "Je t'écrirai quand j'arrive.", "gs:fu3.r4", "arriverai"],
    ["f2.24", "C'est mon professeur. (ancien = ex)", "C'est mon professeur ancien.", "ajf.old", "lugar"],
    ["f2.32", "Tengo otros planes para mañana.", "J'ai les autres projets pour demain.", "tot.some", "d'autres"],
    // Session 8 · Stage 2A
    ["f14.6", "Es una canción que me gusta mucho.", "C'est une chanson j'aime beaucoup.", "rel.que", "que"],
    ["f14.6", "Eres tú quien tiene razón.", "C'est toi qui a raison.", "rel.acc", "as"],
    ["f14.6", "La gente que toma el metro está cansada.", "Les gens que prennent le métro sont fatigués.", "rel.qui", "verbo"],
    ["f14.6", "El día que llegué a Francia, nevaba.", "Le jour que je suis arrivé en France, il neigeait.", "rel.temps", "où"],
    ["f14.6", "¿Dónde está la llave que te di?", "Où est la clé que je t'ai donné ?", "rel.pp", "donnée"],
    ["f14.6", "¿Cómo se llama la chica que él ama?", "Comment s'appelle la fille qui il aime ?", "rel.elis", "qu'"],
    ["f8.44", "¿El libro? Se lo doy mañana. (a ella)", "Le livre ? Je lui le donne demain.", "dpr.lui", "Primero"],
    ["f8.44", "¿El libro? Se lo doy mañana. (a ella)", "Le livre ? Je se le donne demain.", "dpr.lui", "lui"],
    ["f8.44", "Te lo dije.", "Je t'ai le dit.", "dpr.place", "auxiliar"],
    ["f8.44", "Te lo dije.", "Je le te ai dit.", "dpr.me", "Al revés"],
    ["f8.44", "¿Manzanas? Hay cuatro.", "Des pommes ? Il y a quatre.", "dpr.en", "Falta"],
    ["f8.44", "¿Manzanas? Hay cuatro.", "Des pommes ? Il en y a quatre.", "dpr.en", "último"],
    ["f8.44", "¿La historia? Se la conté a ellos.", "L'histoire ? Je leur ai racontée.", "dpr.lui", "Falta la cosa"],
    ["f8.44", "¿La historia? Se la conté a ellos.", "L'histoire ? Je la leur ai raconté.", "dpr.lui", "racontée"],
    ["f8.44", "¿Me lo puedes explicar?", "Tu me peux l'expliquer ?", "dpr.place", "infinitivo"],
    ["f8.44", "¿El pastel? Le voy a dar un poco. (a Hugo)", "Je vais lui donner un peu.", "dpr.en", "Falta"],
    ["f8.44", "¿La foto? ¡Mándamela!", "La photo ? Envoie-moi-la !", "dpr.place", "primero la cosa"],
    ["f15.3", "Tienes que estar aquí a las ocho.", "Il faut que tu es ici à huit heures.", "gs:sj2.r1", "sois"],
    ["f15.3", "Tienes que estar aquí a las ocho.", "Tu dois être ici à huit heures.", "gs:sj3.r1", "il faut que"],
    ["f15.3", "Quiero que vengas conmigo.", "Je veux que tu viens avec moi.", "gs:sj1.r1", "viennes"],
    ["f15.3", "Quiero que vengas conmigo.", "Je veux tu viennes avec moi.", "gs:sj3.r1", "Falta"],
    ["f15.3", "Tenemos que hacer la limpieza.", "Il faut que nous faisons le ménage.", "gs:sj2.r2", "fassions"],
    ["f15.3", "Ella tiene que ir con el doctor.", "Il faut qu'elle va chez le médecin.", "gs:sj2.r2", "aille"],
    ["fx.sj.2", "Il faut que tu soies là.", "Il faut que tu soies là.", "gs:sj2.r1", "sois"],
    ["fx.sj.2", "Il faut que vous finissez avant midi.", "Il faut que vous finissez avant midi.", "gs:sj1.r3", "finissiez"],
    ["f15.10", "Espero que vengas el sábado.", "J'espère que tu viennes samedi.", "sju.hope", "indicativo"],
    ["f15.10", "Espero que vengas el sábado.", "J'espère que tu viendras le samedi.", "sju.hope", "artículo"],
    ["f15.10", "No creo que él lo sepa.", "Je ne crois pas qu'il le sait.", "sju.think", "sache"],
    ["f15.10", "Tengo miedo de perder mi trabajo.", "J'ai peur que je perde mon travail.", "sju.same", "misma persona"],
    ["f15.10", "Tengo miedo de perder mi trabajo.", "J'ai peur perdre mon travail.", "sju.same", "de"],
    ["f15.10", "Tengo miedo de perder mi trabajo.", "Je suis peur de perdre mon travail.", "sju.same", "avoir"],
    ["f15.10", "Me da gusto que estés aquí. (dicho por una mujer)", "Je suis contente de que tu sois là.", "sju.emo", "Sobra"],
    ["f15.10", "Me da gusto que estés aquí. (dicho por una mujer)", "Je suis contente que tu es là.", "sju.emo", "sois"],
    ["f15.10", "Es probable que lleguen tarde. (ellos)", "Il est probable qu'ils soient en retard.", "sju.hope", "indicativo"],
    ["f15.10", "Más vale que salgamos temprano.", "Il vaut mieux que nous partons tôt.", "sju.need", "partions"],
    ["f15.10", "Quiero que me digas la verdad.", "Je veux que tu me dis la vérité.", "sju.want", "dises"],
    ["fx.sju.3", "J'aimerais que tu m'aiderais.", "J'aimerais que tu m'aiderais.", "sju.want", "aides"],
    ["fx.cjs.3", "Attends-moi jusqu'à que je revienne.", "Attends-moi jusqu'à que je revienne.", "cjs.time", "jusqu'à ce que"],
    ["fx.cjs.3", "Avant de que le film commence, éteins ton téléphone.", "Avant de que le film commence, éteins ton téléphone.", "cjs.time", "Sobra"],
    ["fx.cjs.3", "J'étudie pour que j'aie un bon travail.", "J'étudie pour que j'aie un bon travail.", "cjs.same", "infinitivo"],
    ["f11.13", "Aunque es tarde, no tengo sueño.", "Bien qu'il est tard, je n'ai pas sommeil.", "cjs.bien", "soit"],
    ["f11.13", "Aunque es tarde, no tengo sueño.", "Même s'il soit tard, je n'ai pas sommeil.", "cjs.bien", "est"],
    ["f11.13", "Desde que trabajo aquí, estoy contento.", "Dès que je travaille ici, je suis content.", "cjs.ind", "depuis que"],
    ["f11.13", "Te lo explico para que entiendas.", "Je te l'explique pour que tu comprends.", "cjs.but", "comprennes"],
    ["f11.13", "Te lo explico para que entiendas.", "Je te l'explique pour tu comprennes.", "cjs.but", "Falta"],
    ["f11.13", "Voy con tal de que me acompañes.", "J'y vais à condition de que tu m'accompagnes.", "cjs.cond", "Sobra"],
    ["f11.13", "Se fue después de que llegaste. (ella)", "Elle est partie après que tu sois arrivé.", "cjs.apres", "indicativo"],
    ["f11.12", "Elle éteint la télé avant de sortir.", "Elle éteint la télé avant sortir.", "cjs.same", "avant de"],
    ["f11.12", "Elle éteint la télé avant de sortir.", "Elle éteint la télé avant que sortir.", "cjs.same", "infinitivo"],
    ["f11.17", "Cuando llegues, te enseñaré la casa.", "Quand tu arrives, je te montrerai la maison.", "qnd.fut", "arriveras"],
    ["f11.17", "Cuando tenga dinero, compraré un carro.", "Quand j'aie de l'argent, j'achèterai une voiture.", "qnd.fut", "aurai"],
    ["f11.17", "Si llegas tarde, llámame.", "Si tu arriveras en retard, appelle-moi.", "qnd.si", "arrives"],
    ["f11.17", "Si llegas tarde, llámame.", "Quand tu arrives en retard, appelle-moi.", "qnd.si", "si"],
    ["f11.17", "Si hace buen tiempo mañana, iremos a la playa.", "Si il fait beau demain, nous irons à la plage.", "qnd.si", "s'il"],
    ["f11.17", "En cuanto termine, salgo.", "Dès que je finisse, je sors.", "qnd.des", "subjonctif"],
    ["f11.17", "En cuanto termine, salgo.", "Depuis que je finis, je sors.", "qnd.des", "dès que"],
    ["f11.17", "Cuando era chico, vivía en Guadalajara.", "Quand je suis petit, j'habitais à Guadalajara.", "qnd.hab", "étais"],
    ["f4.23", "No sé si tiene razón. (él)", "Je ne sais pas si il a raison.", "inq.si", "s'il"],
    ["f4.23", "No sé si tiene razón. (él)", "Je ne sais pas qu'il a raison.", "inq.si", "si"],
    ["f4.23", "No entiendo qué dices.", "Je ne comprends pas qu'est-ce que tu dis.", "inq.order", "ce que"],
    ["f4.23", "No entiendo qué dices.", "Je ne comprends pas que tu dis.", "inq.ce", "falta"],
    ["f4.23", "Dime qué pasó.", "Dis-moi ce que s'est passé.", "inq.ce", "ce qui"],
    ["f4.23", "¿Me puede decir qué hora es?", "Vous pouvez me dire quelle heure est-il ?", "inq.order", "invertir"],
    ["f4.23", "Me pregunto por qué no contesta. (ella)", "Je me demande parce qu'elle ne répond pas.", "inq.mot", "pourquoi"],
    ["f17.6", "Dice que no tiene tiempo. (él)", "Il dit il n'a pas le temps.", "dsc.que", "Falta"],
    ["f17.6", "Me dijo que estaba cansada.", "Elle m'a dit qu'elle est fatiguée.", "dsc.im", "était"],
    ["f17.6", "Dijeron que vendrían. (ellos)", "Ils ont dit qu'ils viendront.", "dsc.co", "viendraient"],
    ["f17.6", "Dijo que ya había comido. (él)", "Il a dit qu'il a déjà mangé.", "dsc.pq", "avait"],
    ["f17.6", "Me pidió que cerrara la ventana. (ella)", "Elle m'a demandé que je ferme la fenêtre.", "dsc.de", "infinitivo"],
    ["f17.6", "Me pidió que cerrara la ventana. (ella)", "Elle m'a demandé fermer la fenêtre.", "dsc.de", "de"],
    ["f17.6", "Me preguntó qué hacía. (él a mí)", "Il m'a demandé que je faisais.", "dsc.ask", "ce que"],
    ["f17.6", "Al día siguiente, me llamó. (ella)", "Demain, elle m'a appelé.", "dsc.time", "lendemain"],
    ["f17.6", "Le dije que no viniera. (a él)", "Je lui ai dit de ne venir pas.", "dsc.de", "juntos"],
    ["f17.6", "Preguntaron si había un hotel cerca. (ellos)", "Ils ont demandé si il y avait un hôtel près d'ici.", "dsc.ask", "s'il"],
    ["f17.3", "Léo a dit : « Je suis arrivé hier. »", "Léo a dit qu'il avait arrivé la veille.", "dsc.pq", "être"],
    ["f14.13", "Es la película de la que te hablé.", "C'est le film que je t'ai parlé.", "rlp.dont", "de"],
    // Session 9 · Stage 2B
    ["f9.44", "Quand nous sommes arrivés, le train ___. (partir)", "est parti", "gs:pq2.r1", "imparfait"],
    ["f9.44", "Il nous a dit que sa fille ___ en mai. (naître)", "avait né", "gs:pq1.r2", "être"],
    ["f9.46", "Cuando llegué, el tren ya había salido.", "Quand je suis arrivé, le train avait déjà parti.", "gs:pq1.r2", "être"],
    ["f9.46", "Ya se habían ido. (ellos)", "Ils étaient déjà parti.", "gs:pq1.r2", "partis"],
    ["f9.46", "Nunca había visto el mar. (yo)", "Je n'avais vu jamais la mer.", "gs:pq2.r2", "auxiliar"],
    ["f9.46", "Ya se habían ido. (ellos)", "Ils s'étaient déjà allés.", "gs:pq1.r2", "partir"],
    ["f16.6", "Si tuviera tiempo, iría contigo.", "Si j'aurais le temps, j'irais avec toi.", "cnd.no", "-rais"],
    ["f16.6", "Si tuviera tiempo, iría contigo.", "Si j'avais le temps, j'irai avec toi.", "cnd.im", "conditionnel"],
    ["f16.6", "Me mira como si no me conociera. (él)", "Il me regarde comme si ne me connaissait pas.", "cnd.comme", "sujeto"],
    ["f16.6", "Vamos a la playa, a menos que llueva.", "On va à la plage, sauf que il pleut.", "cnd.sauf", "sauf si"],
    ["f16.6", "Si lloviera, nos quedaríamos en casa.", "Si il pleuvait, on resterait à la maison.", "cnd.place", "s'il"],
    ["f16.6", "Si quieres, te ayudo.", "Si tu voudras, je t'aide.", "cnd.pres", "futur"],
    ["f16.10", "Si hubiera podido, habría venido. (yo)", "Si j'aurais pu, je serais venu.", "gs:cp2.r2", "avais"],
    ["f16.10", "Si hubiera podido, habría venido. (yo)", "Si j'avais pu, j'aurais venu.", "gs:cp1.r2", "être"],
    ["f16.10", "Debiste habérmelo dicho. (tú)", "Tu devrais m'avoir dit.", "gs:cp1.r3", "aurais"],
    ["f16.10", "Ella se habría quedado más tiempo.", "Elle aurait resté plus longtemps.", "gs:cp1.r2", "serait"],
    ["f16.10", "Me habría gustado verte.", "J'aurais aimé de te voir.", "gs:cp1.r1", "infinitivo"],
    ["f9.50", "Aprendí francés viendo películas.", "J'ai appris le français regardant des films.", "gs:ge1.r1", "en"],
    ["f9.50", "Estoy comiendo.", "Je suis mangeant.", "gs:ge2.r1", "en train de"],
    ["f9.50", "Sabiendo la verdad, no puedo callarme.", "En savant la vérité, je ne peux pas me taire.", "gs:ge1.r3", "sachant"],
    ["f9.50", "No hables comiendo. (tú)", "Ne parle pas en manger.", "gs:ge1.r1", "mangeant"],
    ["f9.50", "Al llegar a casa, encendí la luz.", "À l'arriver à la maison, j'ai allumé la lumière.", "gs:ge1.r1", "arrivant"],
    ["f18.3", "Esta iglesia fue construida en 1850.", "Cette église est été construite en 1850.", "gs:pv2.r1", "a été"],
    ["f18.3", "Esta iglesia fue construida en 1850.", "Cette église a été construit en 1850.", "gs:pv1.r2", "construite"],
    ["f18.3", "El jardín está rodeado de árboles.", "Le jardin est entouré par arbres.", "gs:pv3.r2", "de"],
    ["f18.3", "La novela fue escrita por un mexicano.", "Le roman a été écrit pour un Mexicain.", "gs:pv3.r1", "par"],
    ["f18.3", "Las cartas están escritas a mano.", "Les lettres sont écrits à la main.", "gs:pv1.r2", "écrites"],
    ["f18.8", "Aquí se come bien.", "Ici se mange bien.", "onn.on", "on"],
    ["f18.8", "Eso no se dice.", "Ça ne dit pas.", "onn.se", "se"],
    ["f18.8", "Se cortó el pelo. (ella, en el salón)", "Elle s'est faite couper les cheveux.", "onn.faire", "fait"],
    ["f18.8", "Se cortó el pelo. (ella, en el salón)", "Elle s'est coupé les cheveux.", "onn.faire", "infinitivo"],
    ["f18.8", "Lo multaron. (a él)", "Il a fait mettre une amende.", "onn.faire", "être"],
    ["f13.11", "Me haces reír.", "Tu fais me rire.", "fai.pron", "antes"],
    ["f13.11", "Tengo que mandar arreglar mi bicicleta.", "Je dois mander réparer mon vélo.", "fai.inf", "faire"],
    ["f13.11", "Déjame hablar.", "Me laisse parler.", "fai.laisser", "moi"],
    ["f13.11", "¿El carro? Lo mandé lavar.", "La voiture ? Je l'ai faite laver.", "fai.pron", "fait"],
    ["f13.11", "Me haces reír.", "Tu me fais que je ris.", "fai.pron", "infinitivo"],
    ["f9.55", "Tuve que esperar una hora.", "Je devais attendre une heure.", "mpf.im", "dû"],
    ["f9.55", "Debiste haberme llamado. (tú)", "Tu devrais m'avoir appelé.", "mpf.cp", "aurais dû"],
    ["f9.55", "Habrías podido ganar.", "Tu pourrais gagner.", "mpf.cp", "aurais pu"],
    ["f9.55", "Hubo que llamar a un médico.", "Il fallait appeler un médecin.", "mpf.fallu", "fallu"],
    ["f9.55", "Se debe de haber equivocado. (él)", "Il doit se tromper.", "mpf.pc", "a dû"],
    ["f9.55", "Tuve que esperar una hora.", "J'ai eu que attendre une heure.", "mpf.pc", "que"],
    ["f11.24", "Estudió mucho. Sin embargo, reprobó. (él)", "Il a beaucoup étudié. Donc, il a raté l'examen.", "cnx.pourtant", "pourtant"],
    ["f11.24", "Llueve, por lo tanto tomo el camión.", "Il pleut, pourtant je prends le bus.", "cnx.conseq", "donc"],
    ["f11.24", "En mi opinión, es demasiado caro.", "En mon avis, c'est trop cher.", "cnx.avis", "à mon avis"],
    ["f11.24", "Gracias a ti, entendí todo.", "Grâce de toi, j'ai tout compris.", "cnx.grace", "grâce à"],
    ["f11.24", "No dormí por culpa de los vecinos.", "Je n'ai pas dormi grâce aux voisins.", "cnx.grace", "à cause de"],
    ["f11.24", "Como estoy enfermo, me quedo en casa.", "Car je suis malade, je reste à la maison.", "cnx.cause", "comme"],
    ["fx.orl.2", "J'ai rien dit.", "J'ai rien dit.", "orl.reg", "ne"],
    ["f17.9", "Nous allons au cinéma.", "Nous allons au cinéma.", "orl.on", "on"],
    ["f17.9", "Je ne comprends rien.", "Je comprends.", "orl.ne", "mitad"],
    ["f17.11", "(a un amigo) ¿Tienes hambre?", "Tu as faim ?", "orl.on", "t'as"],
    ["f17.11", "(a tu jefe) No puedo venir mañana.", "Je peux pas venir demain.", "orl.reg", "ne"],
    ["f17.11", "(a un amigo) No entiendo.", "Je ne comprends pas.", "orl.ne", "amigo"],
    ["f3.23", "Eres tú quien tiene los boletos.", "C'est toi qui a les billets.", "rlf.qui", "as"],
    ["f3.23", "No puedo vivir sin ellos.", "Je ne peux pas vivre sans ils.", "rlf.ton", "eux"],
    ["f3.23", "Yo no tomo café, pero él sí.", "Moi ne bois pas de café, mais lui, oui.", "rlf.moije", "sujeto"],
    ["f3.23", "Aquí es donde trabajo.", "C'est ici où je travaille.", "rlf.que", "que"],
    ["f3.23", "Es contigo con quien quiero hablar.", "C'est avec toi qui je veux parler.", "rlf.que", "que"],
    ["f5.17", "No como ni carne ni pescado.", "Je ne mange pas ni viande ni poisson.", "ngn.ni", "pas"],
    ["f5.17", "No como ni carne ni pescado.", "Je ne mange ni de la viande ni du poisson.", "ngn.ni", "ni"],
    ["f5.17", "No tengo ningún problema.", "Je n'ai aucuns problèmes.", "ngn.aucun", "singular"],
    ["f5.17", "No vamos a ningún lado.", "Nous n'allons à nulle part.", "ngn.part", "sin preposición"],
    ["f5.17", "Se fue sin despedirse de nadie. (ella)", "Elle est partie sans dire au revoir à quelqu'un.", "ngn.plus", "personne"],
    ["f2.37", "Quiero comer algo bueno.", "Je veux manger quelque chose bon.", "idf.de", "de"],
    ["f2.37", "Cualquiera puede hacerlo.", "N'importe quoi peut le faire.", "idf.nimp", "qui"],
    ["f2.37", "¿Quieres otro café? (tú)", "Tu veux autre café ?", "idf.autre", "un autre"],
    ["f2.37", "Hablemos de otra cosa.", "Parlons de autre chose.", "idf.autre", "d'"],
    ["f2.37", "No hay nada nuevo.", "Il n'y a rien nouveau.", "idf.de", "de"],
    // Session 10 · the 💬 units
    ["f19.9", "Siga derecho hasta la iglesia.", "Allez tout droite jusqu'à l'église.", "way.dir", "tout droit"],
    ["f19.9", "Disculpe, señora, busco el mercado.", "Pardon, madame, je cherche au marché.", "way.ask", "Chercher"],
    ["f19.9", "Un boleto de ida y vuelta a Niza, por favor.", "Un aller-retour à Nice, s'il vous plaît.", "way.ticket", "pour"],
    ["f19.7", "Je descends où, pour le stade ? (en la próxima estación; usted)", "Vous vous descendez à la prochaine.", "way.metro", "se"],
    ["f19.7", "Comment est-ce que tu vas au travail ? (en metro)", "À métro.", "way.far", "en"],
    ["fx.way.4", "Tournez à la gauche après le café.", "Tournez à la gauche après le café.", "way.dir", "artículo"],
    ["f19.14", "Te presento a mis papás.", "Je te présente à mes parents.", "greet.pres", "sin *a*"],
    ["f19.14", "Soy de México, de Monterrey.", "Je viens de Mexique, de Monterrey.", "greet.from", "du"],
    ["f19.14", "Estoy bien, gracias. ¿Y usted?", "Je vais bien, merci. Et toi ?", "greet.tu", "vous"],
    ["f19.14", "Soy estudiante. ¿Y tú? (habla una mujer)", "Je suis étudiante. Et tu ?", "greet.back", "toi"],
    ["f19.14", "Soy estudiante. ¿Y tú? (habla una mujer)", "Je suis une étudiante. Et toi ?", "greet.job", "artículo"],
    ["f19.14", "Vivo en Lyon desde hace seis meses.", "J'habite à Lyon il y a six mois.", "greet.from", "depuis"],
    ["f19.19", "¿Me lo puedo probar? (el pantalón)", "Je peux m'essayer ?", "shop.try", "Sin *me*"],
    ["f19.19", "¿Me lo puedo probar? (el pantalón)", "Je peux le prouver ?", "shop.try", "essayer"],
    ["f19.19", "Me los llevo. (los guantes)", "Je les porte.", "shop.try", "prends"],
    ["f19.19", "Me los llevo. (los guantes)", "Je me les prends.", "shop.try", "sin *me*"],
    ["f19.19", "Un kilo de papas y medio kilo de zanahorias, por favor.", "Un kilo des pommes de terre et une livre des carottes, s'il vous plaît.", "shop.qty", "de"],
    ["f19.17", "Il vous va, ce manteau ? (no: demasiado grande)", "Non, il est très grand.", "shop.price", "trop"],
    ["f19.24", "¿Me trae el menú, por favor? (para leerlo)", "Le menu, s'il vous plaît.", "food.menu", "la carte"],
    ["f19.24", "¡La cuenta, por favor!", "Le compte, s'il vous plaît !", "food.bill", "l'addition"],
    ["f19.24", "Voy a pedir el pollo con papas a la francesa.", "Je veux le poulet avec des frites.", "food.order", "je voudrais"],
    ["f19.24", "Una jarra de agua, por favor.", "Une carafe de l'eau, s'il vous plaît.", "food.how", "artículo"],
    ["f19.24", "Una jarra de agua, por favor.", "Une carafe d'eau, s'il te plaît.", "food.how", "No mezcles"],
    ["f19.24", "Mi bistec, bien cocido, por favor.", "Mon steak, à point, s'il vous plaît.", "food.how", "bien cuit"],
    ["f19.29", "Me duele la cabeza.", "J'ai mal la tête.", "health.mal", "Avoir mal à"],
    ["f19.29", "Me duele la cabeza.", "Je mal à la tête.", "health.mal", "avoir"],
    ["f19.29", "Aquí está mi receta.", "Voilà ma recette.", "health.pharm", "ordonnance"],
    ["f19.29", "Tome una pastilla tres veces al día.", "Prenez un comprimé trois fois au jour.", "health.dose", "par"],
    ["f19.29", "Tome una pastilla tres veces al día.", "Buvez un comprimé trois fois par jour.", "health.dose", "prendre"],
    ["f19.29", "Estoy enferma desde hace dos días.", "Je suis malade il y a deux jours.", "health.sym", "depuis"],
    ["f19.27", "Pourquoi est-ce que tu ne viens pas à la piscine ? (tienes gripa)", "J'ai la grippe.", "health.sym", "influenza"],
    ["f19.34", "Quisiera reservar una habitación doble para dos noches.", "Je voudrais réserver une habitation double pour deux nuits.", "travel.book", "chambre"],
    ["f19.34", "La regadera no sirve.", "La douche ne sert pas.", "travel.prob", "ne marche pas"],
    ["f19.34", "Mi maleta no llegó.", "Ma valise n'est pas arrivé.", "travel.bag", "arrivée"],
    ["f19.34", "Mi maleta no llegó.", "Ma valise n'a pas arrivé.", "travel.bag", "être"],
    ["f19.34", "¿Sería posible cambiar de habitación?", "Serait-il possible changer de chambre ?", "travel.polite", "de"],
    ["f19.34", "¿Sería posible cambiar de habitación?", "Je veux changer de chambre.", "travel.polite", "condicional"],
    ["f19.34", "Si tuviera más tiempo, me quedaría una noche más.", "Si j'aurais plus de temps, je resterais une nuit de plus.", "travel.book", "avais"],
    ["f19.39", "No creo que sea posible.", "Je ne crois pas que c'est possible.", "opin.say", "soit"],
    ["f19.39", "Usted tiene razón, pero no es tan sencillo.", "Vous êtes raison, mais ce n'est pas si simple.", "opin.agree", "avoir"],
    ["f19.39", "No estoy de acuerdo con el autor, porque olvida a los niños.", "Je n'ai pas d'accord avec l'auteur, parce qu'il oublie les enfants.", "opin.agree", "être"],
    ["f19.39", "No estoy de acuerdo con el autor, porque olvida a los niños.", "Je ne suis pas d'accord avec l'auteur, parce qu'il oublie aux enfants.", "opin.agree", "directo"],
    ["f19.39", "Este documento habla de la publicidad.", "Ce document s'agit de la publicité.", "opin.doc", "solo va con *il*"],
    ["f19.39", "Este documento habla de la publicidad.", "Ce document parle sur la publicité.", "opin.doc", "de"],
    // 24 Dec 2026 · a flat, work, offices
    ["f19.44", "Quisiera rentar un departamento amueblado.", "Je voudrais renter un appartement meublé.", "home.ad", "louer"],
    ["fx.home.2", "Le ___ est trop cher pour nous. (la renta)", "rente", "home.ad", "loyer"],
    ["fx.home.2", "Pour la ___, c'est un mois de loyer. (el depósito)", "dépôt", "home.sign", "caution"],
    ["f19.44", "La recámara da al patio.", "La chambre donne au patio.", "home.say", "sur"],
    ["f19.44", "La regadera ya no sirve.", "La douche ne sert plus.", "home.fix", "marche"],
    ["f19.44", "La regadera ya no sirve.", "La douche ne marche pas.", "home.fix", "plus"],
    ["f19.44", "Es más caro que el otro. (el departamento)", "Il est plus cher comme l'autre.", "home.say", "que"],
    ["f19.44", "Disculpe la molestia, soy la vecina.", "Excusez-moi de vous molester, je suis la voisine.", "home.neigh", "déranger"],
    ["fx.home.2", "La cuisine est ___ petite pour une famille. (demasiado)", "très", "home.say", "trop"],
    ["f19.43", "C'est interdit de jouer dans la cour.", "C'est interdit jouer dans la cour.", "home.neigh", "de"],
    ["fx.home.3", "«Vous avez dansé toute la nuit !» — ___ — «Ce n'est pas grave.» (disculpe el ruido)", "Je suis désolé par le bruit.", "home.neigh", "pour"],
    ["f19.49", "Tengo una entrevista mañana. (de trabajo)", "J'ai une interview demain.", "work.job", "entretien"],
    ["f19.49", "Soy contador en una empresa chica.", "Je suis un comptable dans une petite entreprise.", "work.job", "artículo"],
    ["f19.49", "Trabajé tres años de mesera.", "J'ai travaillé trois ans de serveuse.", "work.exp", "comme"],
    ["f19.49", "Voy a llegar un cuarto de hora tarde.", "J'aurai un quart d'heure de tard.", "work.off", "retard"],
    ["fx.work.4", "Désolée, je suis en retard.", "Désolée, je suis tarde.", "work.off", "retard"],
    ["f19.49", "Lo necesito para el martes.", "J'en ai besoin par mardi.", "work.ask", "pour"],
    ["f19.49", "¿Es un trabajo de tiempo completo?", "C'est un travail à complet temps ?", "work.terms", "plein"],
    ["f19.48", "J'ai travaillé un an comme vendeur.", "J'ai travaillé pour un an comme vendeur.", "work.exp", "sin preposición"],
    ["fx.work.2", "Je m'occupe ___ enfants l'après-midi. (de + les)", "les", "work.job", "occuper de"],
    ["fx.work.2", "Le ___ est de mille neuf cents euros. (sueldo)", "sueldo", "work.terms", "salaire"],
    ["f19.54", "¿Falta algo?", "Il faut quelque chose ?", "off.form", "manque"],
    ["f19.53", "Il manque deux documents.", "Ils manquent deux documents.", "off.form", "singular"],
    ["f19.54", "Mi licencia está vencida.", "Mon permis est vencu.", "off.when", "périmé"],
    ["f19.54", "¿Sabe si está abierto mañana?", "Vous savez que c'est ouvert demain ?", "off.polite", "si"],
    ["fx.off.2", "Bonjour, je viens ___ un permis de conduire. (por)", "par", "off.want", "pour"],
    ["fx.off.4", "Vous pourriez me dire où je dois payer ?", "Vous pourriez me dire où est-ce que je dois payer ?", "off.polite", "est-ce que"],
    ["f19.53", "Ce mot veut dire quoi ?", "Ce mot veut parle quoi ?", "off.again", "dire"],
    ["fx.off.2", "Je dois ___ ce formulaire en noir ? (llenar)", "compléter", "off.form", "remplir"],
    // Session 11 · the bonus lessons
    ["f9.57", "Elle ___ seule. (vint)", "a venu", "psi.what", "être"],
    ["f9.57", "Il ___ une maison dans la forêt. (vit)", "a vécu", "psi.irr", "vivió"],
    ["f9.57", "Il ___ son chapeau. (prit)", "est pris", "psi.what", "avoir"],
    ["f9.57", "Les trois sœurs ___ à minuit. (partirent)", "sont partis", "psi.what", "parties"],
    ["f9.57", "Les voisins ___ une grande fête. (firent)", "ont fini", "psi.irr", "faire"],
    ["f9.58", "Le vieil homme mourut en hiver.", "Le vieil homme a mort en hiver.", "psi.what", "être"],
    ["f9.59", "Fue a Roma a pie. (él)", "Il alla à Rome à pied.", "psi.what", "de los libros"],
    ["f9.59", "Fue médico toda su vida. (él)", "Il fut médecin toute sa vie.", "psi.what", "passé composé"],
    ["f9.59", "Nació en Lyon y vivió en París. (ella)", "Elle a née à Lyon et elle a vécu à Paris.", "psi.what", "être"],
    ["f15.12", "Elle est déçue que son fils ___ sans elle. (partir)", "ait parti", "sjp.form", "être"],
    ["f15.12", "J'ai peur qu'ils ___ l'adresse. (oublier)", "soient oublié", "sjp.form", "avoir"],
    ["f15.12", "Je ne pense pas que Paul ___ mon message. (lire)", "a lu", "sjp.trig", "subjonctif"],
    ["f15.12", "Il est possible que les filles ___ en taxi. (rentrer)", "soient rentrés", "sjp.form", "rentrées"],
    ["f15.13", "Tu as réussi ton examen. (je suis content que)", "Je suis content que tu as réussi ton examen.", "sjp.trig", "aies"],
    ["fx.sjp.2", "J'ai réussi. (je suis content)", "Je suis content que j'aie réussi.", "sjp.inf", "misma persona"],
    ["fx.sjp.2", "Tu as réussi. (je suis content)", "Je suis content d'avoir réussi.", "sjp.inf", "distintas"],
    ["f15.14", "Espero que hayas dormido bien.", "J'espère que tu aies bien dormi.", "sjp.trig", "indicativo"],
    ["f15.14", "Me da gusto que hayas venido.", "Je suis content que tu viennes.", "sjp.when", "ya pasó"],
    ["f15.14", "Siento haber llegado tarde.", "Je suis désolé d'avoir arrivé en retard.", "sjp.inf", "être"],
    ["f15.14", "Siento haber llegado tarde.", "Désolé pour le retard.", "sjp.inf", "También se dice"],
    ["f9.61", "Quand tu ___ tes devoirs, tu pourras sortir. (faire)", "aies fait", "fan.quand", "subjuntivo"],
    ["f9.61", "Quand tu ___ tes devoirs, tu pourras sortir. (faire)", "aurais fait", "fan.form", "condicional"],
    ["f9.61", "Quand tu ___ tes devoirs, tu pourras sortir. (faire)", "as fait", "fan.form", "Aquí practicas"],
    ["f9.61", "C'est promis : elle ___ avant minuit. (rentrer)", "aura rentré", "fan.form", "être"],
    ["f9.61", "Quand elle ___, elle ira mieux. (se reposer)", "se sera reposé", "fan.form", "reposée"],
    ["f9.62", "Je mange, puis je sors. (dès que)", "Dès que j'aie mangé, je sortirai.", "fan.quand", "aurai"],
    ["fx.fan.2", "Ils sont sûrement partis sans nous.", "Ils auront parti sans nous.", "fan.form", "seront"],
    ["f9.63", "Para el viernes ya habré terminado.", "Pour vendredi, j'aurai fini.", "fan.by", "d'ici"],
    ["f9.63", "Cuando llegues, ya nos habremos ido.", "Quand tu arrives, nous serons déjà partis.", "fan.quand", "arriveras"],
    ["f9.63", "Cuando hayas terminado, llámame.", "Quand tu aies fini, appelle-moi.", "fan.quand", "auras"],
    ["f9.65", "La tarte que Léa a ___ est délicieuse. (faire)", "fait", "ppa.que", "faite"],
    ["f9.65", "J'ai ___ mes lunettes dans le train. (perdre)", "perdues", "ppa.after", "no cambia"],
    ["f9.65", "Des croissants ? Oui, j'en ai ___ deux. (manger)", "mangés", "ppa.not", "no cambia"],
    ["f9.66", "J'ai mis les clés sur la table. (les)", "Je les ai mis sur la table.", "ppa.pron", "mises"],
    ["f9.66", "J'ai téléphoné à mes sœurs. (leur)", "Je leur ai téléphonées.", "ppa.not", "no cambia"],
    ["fx.ppa.3", "Où est-ce que tu as mis mes chaussures ? (dans l'entrée)", "Je leur ai mises dans l'entrée.", "ppa.pron", "les"],
    ["f9.67", "¿La ventana? Ya la abrí.", "La fenêtre ? Je l'ai déjà ouvert.", "ppa.pron", "ouverte"],
    ["f9.67", "Les escribí ayer. (a mis papás)", "Je les ai écrit hier.", "ppa.not", "leur"],
    ["f9.67", "Las fotos que tomaste son bonitas.", "Les photos que tu as pris sont belles.", "ppa.que", "prises"],
    ["f20.1", "___ du train est prévu à neuf heures. (partir)", "La départ", "nom.suffix", "le"],
    ["f20.1", "___ de l'usine a surpris tout le monde. (fermer)", "La fermation", "nom.short", "fermeture"],
    ["f20.1", "___ de l'ascenseur a coûté cher. (réparer)", "Le réparation", "nom.suffix", "femeninos"],
    ["f20.2", "Les prix ont augmenté.", "L'augmentation les prix", "nom.de", "con **de**"],
    ["fx.nom.2", "Nous avons réussi parce que vous nous avez aidés. (grâce à / votre aide)", "Nous avons réussi merci à votre aide.", "nom.reg", "grâce à"],
    ["fx.nom.2", "Nous avons réussi parce que vous nous avez aidés. (grâce à / votre aide)", "Nous avons réussi grâce de votre aide.", "nom.reg", "llevan **à**"],
    ["f20.3", "Gracias a su ayuda, encontré trabajo. (vous)", "Merci à votre aide, j'ai trouvé du travail.", "nom.reg", "grâce à"],
    ["f20.3", "La limpieza de la cocina me tomó dos horas.", "La nettoyage de la cuisine m'a pris deux heures.", "nom.suffix", "masculinos"],
    ["f18.11", "On a refusé un visa à Karim. (Karim / se voir)", "Karim s'est vu refusé un visa.", "pvx.voir", "refuser"],
    ["f18.11", "Il faut remplir ce formulaire. (être à)", "Ce formulaire est pour remplir.", "pvx.etre", "être à"],
    ["f18.11", "On ne peut pas manger cette viande. (-able)", "Cette viande est inmangeable.", "pvx.able", "immangeable"],
    ["fx.pvx.2", "Je m'ai laissé convaincre.", "Je m'ai laissé convaincre.", "pvx.laisser", "suis"],
    ["fx.pvx.2", "Il s'est laissé volé par un inconnu.", "Il s'est laissé volé par un inconnu.", "pvx.laisser", "voler"],
    ["fx.pvx.3", "Qu'est-ce qu'on fait de ces papiers ? (être à / jeter)", "Il faut les jeter.", "pvx.etre", "être à"],
    ["f18.12", "¡No te dejes!", "Ne te laisse pas !", "pvx.laisser", "faire"],
    ["f18.12", "Le negaron la visa. (ella, se voir)", "On lui a refusé son visa.", "pvx.voir", "está bien"],
    ["f18.12", "Se dejó convencer. (él)", "Il s'est laissé convaincu.", "pvx.laisser", "convaincre"],
    ["f5.19", "Je crains qu'il ___ trop tard. (être)", "n'est", "nex.trig", "subjonctif"],
    ["f5.19", "Je crains qu'il ___ trop tard. (être)", "ne soit pas", "nex.expl", "cambia el sentido"],
    ["f5.19", "Ce film est plus long que je ___. (penser, imparfait)", "pensais", "nex.expl", "al hablar"],
    ["f5.20", "J'ai peur qu'elle ne soit fâchée.", "J'ai peur qu'elle est fâchée.", "nex.trig", "soit"],
    ["f5.20", "J'ai peur qu'elle ne soit fâchée.", "J'ai peur qu'elle ne soit pas fâchée.", "nex.expl", "sin *pas*"],
    ["fx.nex.2", "J'ai peur que tu sois déçu.", "J'ai peur que tu sois déçu.", "nex.expl", "al hablar"],
    ["fx.nex.3", "Pourquoi est-ce que tu m'appelles si tôt ? (temo que Paul **no** venga)", "J'ai peur que Paul ne vienne.", "nex.neg", "de verdad"],
    ["f5.21", "Temo que no haya lugar.", "J'ai peur qu'il n'y ait de place.", "nex.neg", "de verdad"],
    ["f5.21", "Vámonos antes de que llegue el jefe.", "Partons avant que le chef arrivera.", "nex.trig", "arrive"],
    ["f5.21", "Es más caro de lo que pensaba.", "C'est plus cher de ce que je pensais.", "nex.trig", "sin *de*"],
  ];
  cases.forEach(([s, key, typed, rule, word]) => {
    const it = find(s, key), r = it ? C.cxCheck(it, typed, C.cxSection(CX.sets[s].sec)) : {};
    ok(it && !r.ok && r.rule === rule && String(r.msg || "").includes(word), `diagnosis: "${typed}" → ${rule} (got ${r.rule}: ${r.msg})`);
  });
  // (no message leaves a {right} unfilled)
  cases.forEach(([s, key, typed]) => { const it = find(s, key); if (it) ok(!/[{}]/.test(C.cxCheck(it, typed, C.cxSection(CX.sets[s].sec)).msg || ""), `diagnosis: "${typed}": its message is filled in`); });
  // spoken French (ne dropped): right at A1, with its note
  const it = find("f5.2", "Je parle allemand."), r = C.cxCheck(it, "Je parle pas allemand.", C.cxSection("s0.neg"));
  ok(r.ok && r.soft.includes("spoken"), "«je parle pas»: right, with the note that writing keeps the ne");
  const r2 = C.cxCheck(find("f5.3", "J'ai une voiture."), "j ai pas de voiture", C.cxSection("s0.neg"));
  ok(r2.ok && r2.soft.length > 0, "«j ai pas de voiture»: right, with its notes");
  const r3 = C.cxCheck(find("f5.3", "J'ai une voiture."), "", C.cxSection("s0.neg"));
  ok(r3.empty, "empty: nothing graded");
}

// ── what the course says: clean French ──
{
  const clean = t => !/___|→|[()[\]{}<>=\/]|\*/.test(t) && !C.cxEnglish(t) && t === t.trim() && !/\s[.,!?]/.test(t) && !/' /.test(t);
  let n = 0;
  Object.values(CX.sets).forEach(set => C.cxSayItems(set).forEach(it => C.cxSayAll(it, set).forEach(t => { n++; ok(clean(set.gen && set.gen.tense === "ip" ? t.replace(/ !$/, "!") : t), `${set.id}: says clean French «${t}»`); })));
  Object.values(CX.sheets).forEach(sh => (sh.quiz || []).forEach(Q => { const t = C.cxQuizSayText(Q); if (t) { n++; ok(clean(t) && C.cxGermanish(t), `${sh.id}: its quiz says clean French «${t}»`); } }));
  // a Spanish option or label is never said (it would be read with the French voice)
  ["con être el artículo se queda", "No tengo carro."].forEach(o => ok(C.cxQuizSayText({ k: "pick", q: "¿Cuál?", o: [o], a: 0 }) === "", `a Spanish option says nothing («${o}»)`));
  Object.values(CX.sets).forEach(set => (set.items || []).forEach(it => { const k = C.cxItemKind(set, it); if (["transform", "compose", "translate", "answer", "respond"].includes(k)) ok(!!C.cxSayText(it, set), `${set.id}: «${it.q || (it.w || []).join(" ")}» says its answer`); }));
  ok(n > 50, `the course says ${n} texts`);
}

// ── 🎧 items: the word is heard, its spelling picked ──
Object.values(CX.sets).forEach(set => (set.items || []).forEach(it => { if (!it.ear) return;
  ok(C.cxItemKind(set, it) === "pick" && C.cxSayText(it, set) === it.a[0] && !!C.cxItemEn(it, set), `${set.id}: «${it.q}» says exactly its answer, and has its meaning for who can't listen`);
}));

// ── the writing journal (js/course/fr/writing.js) ──
{
  const J = CX.journal || [], T = CX.themes || [], LV = ["A1", "A2", "B1"];
  ok(J.length >= 28, `writing prompts: ${J.length}`);
  ok(new Set(J.map(p => p.id)).size === J.length, "every writing prompt id once");
  LV.forEach(lv => ok(J.filter(p => p.lv === lv).length >= 8, `at least 8 prompts at ${lv}`));
  ok(LV.map(lv => C.cxJournalMin({ lv })).join() === "40,80,160", "words asked: A1 40 · A2 80 · B1 160");
  J.forEach(p => {
    ok(/^w\.[a-z0-9.-]+$/.test(p.id) && LV.includes(p.lv) && T.some(t => t.id === p.th), `${p.id}: id w.<name>, a level, a theme`);
    ok(p.t.length >= 40 && spanish(p.t), `${p.id}: the situation in Spanish`);
    ok(!!p.de && !/[áíóúñ¿¡]/.test(p.de), `${p.id}: a French title`);
    ok(Array.isArray(p.help) && p.help.length >= 3 && p.help.every(h => h.trim() && !/[áíóúñ¿¡]/.test(h)), `${p.id}: French starters`);
    ok(!p.sec || (!!CX.byId[p.sec] && (CX.byId[p.sec].level <= p.lv || CX.byId[p.sec].prio === "C")), `${p.id}: opens after a lesson of its level`);
  });
  ok(LV.every(lv => J.some(p => p.lv === lv && !p.sec)), "each level has prompts open from the start");
  // the writing plan's bank (writing-bank.js, Session 12): no topic twice until the finish date
  {
    const B = CX.wbank || [], low = x => x.toLowerCase(), old = new Set([...J.map(p => low(p.de)), ...T.map(t => low(t.de))]);
    ok(B.length === 60 && LV.map(lv => B.filter(p => p.lv === lv).length).join() === "10,20,30", `the writing bank: 60 topics (${LV.map(lv => lv + " " + B.filter(p => p.lv === lv).length).join(" · ")})`);
    ok(new Set(B.map(p => p.id)).size === B.length && new Set(B.map(p => low(p.de))).size === B.length, "each bank id and title once");
    const task = B.filter(p => p.k === "task").length;
    ok(task >= 18 && task <= 27, `about a third practical, as the DELF's written part (${task})`);
    B.forEach(p => {
      ok(/^wb\.(a1|a2|b1)\.\d\d$/.test(p.id) && p.id.slice(3, 5).toUpperCase() === p.lv && T.some(t => t.id === p.th) && ["task", "me"].includes(p.k), `${p.id}: its id, level, theme and kind`);
      ok(!old.has(low(p.de)), `${p.id}: no title of an older prompt («${p.de}»)`);
      ok(p.t.length >= 40 && spanish(p.t), `${p.id}: the situation in Spanish`);
      ok(!!p.de && !/[áíóúñ¿¡]/.test(p.de) && Array.isArray(p.help) && p.help.length >= 3 && p.help.every(h => h.trim() && !/[áíóúñ¿¡]/.test(h)), `${p.id}: a French title and starters`);
      ok(![p.de, ...p.help].some(x => /[^\s ][?!:;]/.test(x)), `${p.id}: a space before ? ! : ;`);
    });
  }
  // (cxJournal drops a second prompt with the same id without a word — Session 10)
  const ids = [...fs.readFileSync(path.join(ROOT, "js/course/fr/writing.js"), "utf8").matchAll(/^\s*\{ id: "(w\.[^"]+)"/gm)].map(m => m[1]), twice = ids.filter((x, i) => ids.indexOf(x) !== i);
  ok(ids.length === J.length && !twice.length, `every writing prompt has its own id (${ids.length} written, ${J.length} in the app; twice: ${twice.join(" ") || "none"})`);
  ok(T.length >= 10 && T.some(t => t.id === "free") && new Set(T.map(t => t.id)).size === T.length, `writing themes: ${T.length}, with "free"`);
  T.forEach(t => { ok(t.ico && t.name && t.de && !/[áíóúñ¿¡]/.test(t.de), `theme ${t.id}: icon, Spanish name, French title`); LV.forEach(lv => ok(t[lv] && t[lv].length >= 30 && spanish(t[lv]), `theme ${t.id}: a task in Spanish at ${lv}`)); });
}

// ── the 💬 units (Session 10): a conversation on every sheet, the same shape as the German ones ──
{
  const units = CX.sections.filter(s => s.kind === "scenario");
  ok(units.length === 10 && units.every(s => s.built), `the ten conversation units are built (${units.filter(s => s.built).length})`);
  const say = x => String(x || "").replace(/\*+|\{\{|\}\}|\(\(|\)\)|\[\[|\]\]|~~/g, "").replace(/\s+/g, " ").trim();
  units.forEach(s => {
    ok(s.stage === 3 && s.sheets.length >= 1, `${s.id}: its own part (💬), with sheets`);
    s.sheets.forEach(id => {
      const sh = CX.sheets[id], L = sh.lines || [];
      ok(L.length >= 8 && !sh.table, `${id}: a conversation of 8+ lines (and no table in its place)`);
      L.forEach((l, i) => ok(l.length === 3 && l.every(x => typeof x === "string" && x.trim()) && (l[1] !== l[2] || /(\p{Lu}, ){2}/u.test(l[1])) && !/___|→|[()[\]{}<>=\/*~]/.test(say(l[1])) && !/[¿¡ñ]/.test(l[1]) && !/\*|~~/.test(l[2]), `${id} line ${i + 1}: who, French, Spanish («${l[1]}»)`));
      // the French spacing before ? ! : ; as everywhere else in the course
      L.forEach((l, i) => ok(!/[^\s ][?!:;]/.test(l[1]), `${id} line ${i + 1}: a space before ? ! : ;`));
      ok(new Set(L.map(l => l[0])).size >= 2, `${id}: two speakers or more`);
      ok(sh.quiz.some(q => q.at === "lines"), `${id}: a quiz question on its conversation`);
    });
    const kinds = new Set(s.sets.map(id => CX.sets[id].t));
    ok(["order", "respond", "type", "answer", "write"].every(k => kinds.has(k)), `${s.id}: in order, a reply, the missing word, your own answers and a writing set (${[...kinds]})`);
    ok(!!(CX.journal || []).find(p => p.sec === s.id), `${s.id}: a writing prompt opens with it`);
    // the missing line of a conversation: something before it, something after it, and its cue in Spanish
    const gap = s.sets.map(id => CX.sets[id]).find(t => t.t === "answer" && /^fx\./.test(t.id));
    ok(gap && gap.items.every(i => /^«[^»]+» — ___ — «[^»]+» \([^)]+\)$/.test(i.q)), `${s.id}: the missing line sits inside its conversation`);
  });
}

// ── in Spanish (js/course/fr/es.js, CX_ES) ──
{
  const texts = enTexts(C, "fr"), missing = texts.filter(t => !C.cxEnOf(t));
  ok(!missing.length, `every answered sentence has its Spanish (${missing.length} missing: ${missing.slice(0, 5).map(t => `«${t}»`).join(" ")} — node tools/course/en.mjs --lang fr)`);
  const badEs = Object.entries(C.CX_ES).filter(([fr, es]) => !(typeof es === "string" && es.trim() && !/^\s|\s$/.test(es) && (es !== fr || fr.split(" ").length < 3) && (spanish(es) || es.split(" ").length < 4)));
  ok(!badEs.length, `every Spanish line is plain Spanish text, trimmed (${badEs.slice(0, 5).map(e => `«${e[0]}» → «${e[1]}»`).join(" ")})`);
  const alt = Object.values(CX.sets).flatMap(s => (s.items || []).map(i => [s, i])).find(([s, i]) => C.cxItemKind(s, i) !== "pick" && (i.a || []).length > 1);
  ok(!alt || C.cxItemEn(alt[1], alt[0], alt[1].a[1]) === C.cxItemEn(alt[1], alt[0]), "an alternative answer shows the item's Spanish");
}

// ── the screens in Spanish (js/course-fr.js CXF_ES) ──
{
  const keys = cxtKeys(), missing = [...keys.keys()].filter(k => C.cxT(k) === k && !C.CXF_ES[k]);
  ok(!missing.length, `every visible string has its Spanish (${missing.length} missing: ${missing.slice(0, 5).map(t => `«${t}»`).join(" ")} — node tools/course-fr/strings.mjs)`);
  ok(C.cxT("Exercise {0}", "5.1") === "Ejercicio 5.1", "cxT fills its placeholders");
  ok(C.CXF.exam.name === "DELF B1", "the exam: DELF B1");
}

// ── enough practice for each rule, and no sentence over and over (audit of Session 6) ──
// A rule comes back in review for months: with a handful of sentences I'd learn
// the sentences, not the rule. The same sentence in three sets of a lesson is
// the same trap. Lessons of Session 6 on; earlier ones are only kept from getting worse.
{
  const say = t => String(t).toLowerCase().replace(/[^a-zà-ÿœæ' ]/g, " ").replace(/\s+/g, " ").trim();
  CX.sections.filter(s => s.built && s.sets.length).forEach(s => {
    const sets = s.sets.map(C.cxSet).filter(x => x && !x.gen);
    s.rules.forEach(r => {
      const of = sets.flatMap(x => (x.items || []).filter(i => (i.r || x.r || []).includes(r)).map(() => x.t)).filter(t => t !== "write");
      const prod = of.filter(t => ["answer", "compose", "translate"].includes(t)).length, min = 7;
      ok(of.length >= min, `${s.id} · ${r}: only ${of.length} sentences to practise it (at least ${min})`);
      if (s.ses >= 6) ok(prod >= 2, `${s.id} · ${r}: ${prod} sentences where I write it all (at least 2)`);
    });
    if (s.ses < 6) return;
    const at = new Map();
    sets.forEach(x => (x.items || []).forEach(i => { const a = (i.a || [])[0]; if (!a || x.t === "write") return; const t = say(/___/.test(i.q || "") ? i.q.replace(/\([^)]*\)/g, "").replace("___", a) : a); if (t.split(" ").length > 2) (at.get(t) || at.set(t, new Set()).get(t)).add(x.id); }));
    at.forEach((v, t) => ok(v.size < 3, `${s.id}: «${t}» in ${v.size} sets (${[...v].join(", ")})`));
  });
}

if (bad.length) bad.slice(0, 60).forEach(m => console.log("✗ " + m));
console.log(`course (fr): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
