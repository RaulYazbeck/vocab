// The course validator — every later session runs it after adding data.
//
//   node validate.mjs              # the checks below; exit 1 on a failure
//   node validate.mjs --lang fr    # the French course instead (tools/course-fr/validate-fr.mjs)
//   BOOK=<dir> node validate.mjs   # also: no item copies a sentence of the
//                                  # book — five words or more; a short simple
//                                  # sentence is anyone's German (dir: chapter
//                                  # texts from pdftotext, kept OUT of the repo)
//
// Checks: every data file is loaded by de/index.html (and none of the
// German packs by the French app) · the format of every section, sheet, rule, drill set and
// item · every item's rules exist and every rule belongs to a sheet ·
// every built section ends with a production drill · every blueprint
// exercise of a built section has a status, and every status points at
// something real · each mirrored exercise has 8+ items of our own ·
// every accepted answer passes the checker, tiles rebuild it, no
// distractor is a right answer · the diagnosis of typical mistakes names
// the right rule · engine-checkable forms agree with the verb engine.
import fs from "node:fs";
import path from "node:path";
import { loadCourse, courseFiles, ROOT, LANG } from "./load.mjs";
import { checkTexts } from "./texts.mjs";

// --lang fr: the French validator (its own file; it exits when done).
if (LANG === "fr") await import("../course-fr/validate-fr.mjs");

let pass = 0, fail = 0;
const bad = [];
function ok(c, msg) { if (c) pass++; else { fail++; bad.push(msg); } }

const C = loadCourse();
const { CX } = C;
const blueprint = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/book/blueprint.json"), "utf8"));

// ── 📖 Read and listen: the texts, the sound pairs ──
checkTexts(C, "de", ok);

// ── files ──
const listed = courseFiles();
const onDisk = ["js/course-de.js", "js/course-read.js", "js/course-play.js", "js/course-ui.js", "js/course-mock.js", ...fs.readdirSync(path.join(ROOT, "js/course")).filter(f => f.endsWith(".js")).map(f => "js/course/" + f)];
onDisk.forEach(f => ok(listed.includes(f), `de/index.html loads ${f}`));
ok(listed[0] === "js/course-de.js" && listed[listed.length - 1] === "js/course-mock.js", "the engine first, the screens last");
// (Since the French course — PLAN-FR.md, Session 1 — the French app loads the shared engine and
// screens, but none of the German packs, and the German app nothing French.)
ok(courseFiles("fr").every(f => !/^js\/course\/[^/]+\.js$/.test(f)), "the French app loads none of the German course packs");
ok(listed.every(f => f !== "js/course-fr.js" && !f.startsWith("js/course/fr/")), "the German app loads nothing of the French course");
ok(!CX.orphans, `packs only fill sections of the skeleton (${(CX.orphans || []).join(", ")})`);
// A sheet, rule or drill-set id used by two packs: the second would replace
// the first without a word (Session 6 nearly reused cx.gen1 — the gender sheet
// — for the genitive: a sheet's id carries the learner's progress).
ok(!CX.dups, `every sheet, rule and drill-set id is used once (${(CX.dups || []).join(", ")})`);
// Every script of the German app shares one global scope: a name declared
// twice silently replaces the first (cxKey once did).
{
  const html = fs.readFileSync(path.join(ROOT, "de/index.html"), "utf8"), seen = new Map();
  [...html.matchAll(/<script src="\.\.\/(js\/[^"]+\.js)"/g)].map(m => m[1]).forEach(f => {
    for (const m of fs.readFileSync(path.join(ROOT, f), "utf8").matchAll(/^(?:async )?function (\w+)\s*\(|^(?:const|let|var) (\w+)\b/gm)) {
      const n = m[1] || m[2];
      ok(!seen.has(n), `${n} is declared once (${seen.get(n) || ""} ${f})`);
      seen.set(n, f);
    }
  });
}

// ── skeleton ──
const ids = new Set();
CX.sections.forEach(s => {
  ok(!ids.has(s.id), `section ${s.id} once`); ids.add(s.id);
  ok(/^s\d\.[a-z0-9]+$/.test(s.id), `section id ${s.id}`);
  ok(CX.stages.some(st => st.id === s.stage), `${s.id}: its stage exists`);
  ok(["M", "S", "C"].includes(s.prio), `${s.id}: prio M/S/C`);
  ok(/^(A1|A2|B1|B2|C1)$/.test(s.level), `${s.id}: level`);
  ok(!!s.title, `${s.id}: title`);
  // the planner's estimate (PLAN.md §9): a whole number of sheets, 1–10 (not a target)
  ok(Number.isInteger(s.n) && s.n >= 1 && s.n <= 10, `${s.id}: n (its estimated sheets) 1–10`);
  // what it builds on: lessons that exist and come before it (the order holds)
  (s.after || []).forEach(a => ok(!!CX.byId[a] && CX.sections.indexOf(CX.byId[a]) < CX.sections.indexOf(s), `${s.id}: after ${a} — an earlier lesson`));
  (s.book || []).forEach(([ch, head]) => {
    ok(!!blueprint[ch], `${s.id}: chapter ${ch} is in the blueprint`);
    if (blueprint[ch]) ok(head === "" || blueprint[ch].sections.includes(head), `${s.id}: "${head}" is a section of ${ch}`);
  });
  (s.verb || []).forEach(v => ok(!!C.GS_SHEET_BY_ID[v], `${s.id}: verb sheet ${v} exists`));
});

// ── rules and sheets ──
Object.values(CX.rules).forEach(r => {
  ok(!/_/.test(r.id), `rule id ${r.id}: no "_" (S.words keys are deck_id)`);
  ok(/^[a-z0-9]+(\.[a-z0-9-]+)+$/.test(r.id), `rule id ${r.id}: shape area.name`);
  ok(!!CX.sheets[r.sheet] && CX.sheets[r.sheet].rid.includes(r.id), `rule ${r.id} belongs to a sheet`);
  ok(r.title && r.title !== r.id, `rule ${r.id}: a short title`);
});
Object.values(CX.sheets).forEach(sh => {
  ok(Array.isArray(sh.struct) && sh.struct.length >= 2, `${sh.id}: struct`);
  ok(!!sh.why && !!sh.trap && (sh.ex || []).length >= 3, `${sh.id}: why, trap, 3+ examples`);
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
const PROD = new Set(["compose", "write", "translate", "answer", "open"]);
Object.values(CX.sets).forEach(set => {
  const tag = set.id;
  ok(/^d[a-z]?[\w.]+$/.test(set.id) && !/_/.test(set.id), `${tag}: id`);
  ok(C.CX_KINDS.includes(set.t), `${tag}: kind ${set.t}`);
  ok(!!set.title && !!set.how, `${tag}: title and how`);
  if (set.ex) {
    const ch = "c" + set.ex.split(".")[0], ex = blueprint[ch] && blueprint[ch].exercises.find(e => e.id === set.ex);
    ok(!!ex, `${tag}: Übung ${set.ex} is in the blueprint`);
    const cov = C.cxCovOf(set.ex);
    ok(cov.set === set.id && ["mirrored", "generated"].includes(cov.st), `${tag}: the coverage of ${set.ex} points to it`);
  }
  if (set.gen) {
    const items = C.cxGenItems(set, set.n || 10);
    ok(items.length >= 8, `${tag}: the generator gives 8+ items (${items.length})`);
    // (whatever the dice, loaded ones too — a high or a low throw nearly every time:
    // as long as it says, no question twice. Fair dice show a short drill once in hundreds)
    const fair = Math.random; let k = 0;
    Math.random = () => { k++; const r = fair(); return k % 3 ? r ** 6 : 1 - r ** 6 * 0.999 - 1e-9; };
    const many = Array.from({ length: 40 }, () => C.cxGenItems(set, set.n || 10)); Math.random = fair;
    const sizes = [...new Set(many.map(l => l.length))];
    ok(sizes.length === 1 && sizes[0] >= 8, `${tag}: 40 draws, always as many items (${sizes.join(", ")})`);
    ok(many.every(l => new Set(l.map(it => it.q)).size === l.length), `${tag}: no question twice in a drill`);
    (set.r || []).forEach(r => ok(ruleOk(r), `${tag}: rule ${r}`));
    const tense = set.gen.tense || "pr";
    ok(["pr", "pt", "im", "pf", "pq", "k2"].includes(tense), `${tag}: tense ${tense}`);
    items.forEach(it => {
      const m = /^(\S+(?: \(they\))?) ___!? \((\S+)\)$/.exec(it.q);
      ok(!!m && m[2] === it.inf, `${tag}: generated "${it.q}"`);
      if (!m) return;
      const f = C.cxGenForm(C.vxVerb(it.inf), tense, it.p);
      ok(f && it.a.includes(f.ans) && C.cxCheck(it, f.ans).ok && it.t === tense, `${tag}: "${it.q}" = the engine's ${f && f.ans}`);
    });
    return;
  }
  ok((set.items || []).length >= 8, `${tag}: 8+ items (${(set.items || []).length})`);
  const qs = new Set();
  (set.items || []).forEach((it, i) => {
    const t = `${tag}#${i}`, k = C.cxItemKind(set, it);
    ok(C.CX_KINDS.includes(k), `${t}: kind ${k}`);
    ok((it.r || []).length > 0 && it.r.every(ruleOk), `${t}: rules ${it.r}`);
    ok((it.r || []).every(r => !CX.rules[r] || CX.rules[r].sec === set.sec), `${t}: its rules are its section's`);
    const key = it.q || (it.w || []).join("/");
    ok(!!key && !qs.has(key), `${t}: a question, once`); qs.add(key);
    if (k === "write" || k === "open") { ok((it.model || []).length > 0, `${t}: a model answer`); return; }
    ok(Array.isArray(it.a) && it.a.length > 0, `${t}: answers`);
    it.a.forEach(a => {
      const r = C.cxCheck(it, a, C.cxSection(set.sec));
      ok(r.ok && !r.soft.length, `${t}: "${a}" passes the checker`);
      ok(C.cxCheck(it, a.toLowerCase().replace(/[.,!?]/g, ""), C.cxSection(set.sec)).ok, `${t}: "${a}" without capitals/punctuation passes`);
      const loose = a.replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u");
      if (loose !== a) { const r2 = C.cxCheck(it, loose, C.cxSection(set.sec)); ok(r2.ok && r2.soft.includes("umlaut"), `${t}: a missing umlaut is a soft slip`); }
    });
    if (k === "pick") {
      const o = it.o || set.o;
      ok(Array.isArray(o) && o.includes(it.a[0]), `${t}: the answer is an option`);
      ok(/___/.test(it.q), `${t}: a gap`);
    }
    if (k === "type") ok(/___/.test(it.q), `${t}: a gap`);
    if (k === "transform" || k === "compose") {
      const { tiles, extra } = C.cxTiles(set, it);
      ok(C.cxCheck(it, tiles.join(" "), C.cxSection(set.sec)).ok, `${t}: its tiles rebuild the answer`);
      extra.forEach(x => ok(!tiles.map(w => w.toLowerCase()).includes(String(x).toLowerCase()), `${t}: distractor "${x}" isn't one of the tiles`));
      if (it.hl) ok(it.q.includes(it.hl), `${t}: the highlight "${it.hl}" is in the sentence`);
      if (k === "compose") ok((it.w || []).length >= 3, `${t}: cue words`);
    }
    // a form the engine can check (vf: [[inf, tense, person]]): every
    // accepted answer holds one of the engine's forms (komm / komme), its
    // words in order — a separable prefix after the rest (ruf … an)
    if ((it.vf || []).length) it.vf.forEach(([inf, tense, p]) => {
      const f = C.vxVerb(inf) && C.vxForm(C.vxVerb(inf), tense, p);
      const has = (a, x) => { const A = C.cxToks(a); let i = 0; return C.cxToks(x).every(t => { while (i < A.length && A[i] !== t) i++; return i++ < A.length; }); };
      ok(f && it.a.every(a => f.acc.some(x => has(a, x))), `${t}: ${inf} ${tense} ${p} = the engine's ${f && f.ans}`);
    });
  });
});

// ── sections ──
// A built section is a lesson (sheets), a checkpoint, or a verb-track
// section with generated drills only.
CX.sections.filter(s => s.built).forEach(s => ok(s.sheets.length > 0 || !!s.checkpoint || (s.verb && s.verb.length), `${s.id}: built as a lesson, a checkpoint or a verb section`));
CX.sections.filter(s => s.built && s.checkpoint).forEach(s => {
  ok(s.checkpoint.n >= 8 && s.checkpoint.pass > 0 && s.checkpoint.pass <= 1, `${s.id}: checkpoint size and pass mark`);
  ok(CX.sections.indexOf(s) > CX.sections.findIndex(x => x.stage === s.stage) && CX.sections.filter(x => x.stage === s.stage).pop() === s, `${s.id}: the checkpoint closes its stage`);
});
CX.sections.filter(s => s.built && s.sheets.length > 1).forEach(s => {
  // Each day of a several-sheet section drills the sheets passed so far.
  s.sheets.forEach((_, k) => {
    C.S.course = { ds: {}, rot: {}, sec: {}, dd: {}, dq: {}, qm: {} };
    const allow = new Set(s.sheets.slice(0, k + 1).flatMap(id => CX.sheets[id].rid));
    const plan = C.cxDrillPlan(s.id, C.CX_DRILL_N[1], allow);
    ok(plan.length >= 6 && plan.every(e => e.item.r.every(r => allow.has(r) || CX.rules[r].sec !== s.id)), `${s.id}: after sheet ${k + 1}, a drill of ${plan.length} items on its rules only`);
  });
});
CX.sections.filter(s => s.built && s.sheets.length).forEach(s => {
  const sets = s.sets.map(id => CX.sets[id]);
  ok(sets.length > 0, `${s.id}: drill sets`);
  ok(sets.some(d => d.end && PROD.has(d.t)) && PROD.has(sets[sets.length - 1].t), `${s.id}: ends with a production drill`);
  ok(s.rules.length >= 2, `${s.id}: rules`);
  s.rules.forEach(r => ok(Object.values(CX.sets).some(d => d.sec === s.id && (d.items || []).some(it => (it.r || []).includes(r))), `${s.id}: rule ${r} is drilled`));
  // Every exercise of the book sections it draws on has a status.
  (s.book || []).forEach(([ch, head]) => (blueprint[ch] ? blueprint[ch].exercises : []).filter(e => e.section === head).forEach(e => {
    ok(C.cxCovOf(e.id).st !== "none", `${s.id}: Übung ${e.id} (${ch} "${head}") has a status`);
  }));
  // A day's drill: 10–14 items, every set, production last.
  for (let k = 0; k < 10; k++) {
    C.S.course = { ds: {}, rot: {}, sec: {}, dd: {}, dq: {}, qm: {} };
    const plan = C.cxDrillPlan(s.id);
    ok(plan.length >= C.CX_DRILL_N[0] && plan.length <= C.CX_DRILL_N[1], `${s.id}: a day's drill has ${plan.length} items`);
    ok(PROD.has(C.cxItemKind(CX.sets[plan[plan.length - 1].set], plan[plan.length - 1].item)), `${s.id}: the day's drill ends in production`);
  }
  const to = C.cxTestoutPlan(s.id);
  ok(to.length === ((s.testout && s.testout.n) || 8) && s.rules.every(r => to.some(e => e.item.r.includes(r))), `${s.id}: a test-out covers every rule (${to.length})`);
});
Object.entries(CX.cov).forEach(([ex, c0]) => {
  const c = C.cxCovOf(ex);
  ok(["mirrored", "generated", "skipped", "planned"].includes(c.st), `cover ${ex}: status`);
  const ch = "c" + ex.split(".")[0];
  ok(!!(blueprint[ch] && blueprint[ch].exercises.some(e => e.id === ex)), `cover ${ex}: in the blueprint`);
  if (c.st === "mirrored" || c.st === "generated") ok(!!CX.sets[c.set] && (CX.sets[c.set].ex === ex || (CX.sets[c.set].also || []).includes(ex)), `cover ${ex}: set ${c.set}`);
  if (c.st === "planned") ok(!!CX.byId[c.sec], `cover ${ex}: section ${c.sec}`);
  if (c.st === "skipped") ok(!!c.why, `cover ${ex}: why skipped`);
  void c0;
});

// ── the checker on typical mistakes (s0.neg) ──
const neg = C.cxSection("s0.neg");
if (neg && neg.built) {
  const item = (set, i) => CX.sets[set].items[i];
  const diag = (set, i, typed) => C.cxCheck(item(set, i), typed, neg);
  const cases = [
    ["d5.4", 0, "Ich habe nicht ein Fahrrad.", "neg.kein"],
    ["d5.4", 0, "Ich habe nicht Fahrrad.", "neg.kein"],
    ["d5.5", 2, "Das ist kein mein Schlüssel.", "neg.kein"],
    ["d5.4", 5, "Ich brauche kein Stuhl.", "neg.kein-end"],
    ["d5.5", 6, "Ich kenne nicht die Frau.", "neg.nicht-pos"],
    ["d5.5", 0, "Der Zug ist pünktlich nicht.", "neg.nicht-pos"],
    ["d5.9", 0, "Ich komme nicht am Montag, aber am Freitag.", "neg.sondern"],
    ["d5.5", 1, "Meine Eltern wohnen in Basel.", "neg.kein"],
  ];
  cases.forEach(([s, i, typed, rule]) => { const r = diag(s, i, typed); ok(!r.ok && r.rule === rule && !!r.msg, `diagnosis: "${typed}" → ${rule} (got ${r.rule}: ${r.msg})`); });
  const r1 = diag("d5.5", 0, "der zug ist nicht punktlich");
  ok(r1.ok && r1.soft.includes("umlaut"), "no capitals, no umlaut: right, a soft slip");
  const r2 = diag("d5.5", 4, "Das Weter wird nicht besser.");
  ok(!r2.ok && r2.near, "one letter off in an ordinary word: almost");
  const r3 = diag("d5.4", 5, "Ich brauche keinem Stuhl.");
  ok(!r3.ok && !r3.near, "one letter off in kein…: a mistake, not almost");
  ok(diag("d5.4", 0, "").empty, "empty: nothing graded");
  ok(/«am Montag/.test(C.cxCheck(item("d5.9", 0), "Ich komme am Montag nicht, sondern am Freitag.", neg).msg || ""), "where nicht goes: the answer's own words, capitals kept («am Montag»)");
  const r4 = C.cxCheck(item("d5.4", 4), "Sie hat keine kinder.", neg);
  ok(r4.ok && r4.soft.includes("caps"), "a noun written small: right, said");
}

// ── the checker on typical mistakes (Session 3's lessons) ──
// each: [set, item, what was typed, the rule it should name, words its message must hold]
{
  const cases = [
    ["d28.7", 0, "Der Schlüssel habe ich im Auto vergessen.", "front.obj", "den"],
    ["dfront.c", 0, "Es regnet, deshalb ich nehme den Bus.", "front.conn", "verb"],
    ["d14.7", 0, "Im Winter wir fahren jedes Wochenende Ski.", "front.one", "verb"],
    ["d28.5", 0, "Niemand kommen heute mit.", "neg2.one", "kommt"],
    ["d28.5", 1, "Ich habe nicht nichts gekauft.", "neg2.one", "nicht nichts"],
    ["dneg2.m", 1, "Nein, ich wohne noch nicht in Basel.", "neg2.mehr", "nicht mehr"],
    ["dp.neg2", 9, "Ich kenne hier nicht jemanden.", "neg2.who", "niemanden"],
    ["d15.2", 0, "meinen Vater", "dat.words", "meinem"],
    ["d15.9", 0, "unseren nette Nachbarn", "dat.adj", "netten"],
    ["d15.11", 0, "Zeigst du sie die Fotos?", "datp.vs", "ihnen"],
    ["d15.12", 1, "Ich gebe ihm es.", "ord.both", "accusative"],
    ["d15.6", 0, "mich", "dv.verbs", "mir"],
    ["ddv.g", 0, "Ich gefalle die Wohnung.", "dv.gef", "mir"],
    ["dad.t", 6, "ihm", "ad.forms", "ihn"],
    ["d28.13", 0, "Wen hilft Lisa beim Umzug?", "wer.case", "wem"],
    ["d28.13", 1, "Mit wen tanzt Tom?", "wer.prep", "wem"],
    ["dwer.w", 2, "welchen", "wer.welch", "welchem"],
    ["dresp.t", 2, "dir", "resp.how", "Ihnen"],
    ["d10.11", 2, "Die Kinder haben in den Wald gegangen.", "gs:pf2.r1", "sein"],
    ["d10.18", 0, "Wir haben den Schlüssel geverloren.", "gs:pf4.r2", "verloren"],
    ["d10.20", 3, "Er hat das Velo gerepariert.", "gs:pf4.r3", "repariert"],
    ["d12.7", 0, "Du zumachst das Fenster.", "gs:pr6.r1", "end"],
  ];
  cases.forEach(([set, i, typed, rule, word]) => {
    const s = CX.sets[set], r = s && C.cxCheck(s.items[i], typed, C.cxSection(s.sec));
    ok(r && !r.ok && r.rule === rule && String(r.msg || "").includes(word), `diagnosis: "${typed}" → ${rule}, «${word}» (got ${r && r.rule}: ${r && r.msg})`);
  });
  // a wrong ending is grammar, never "almost — check the spelling" (that would hand the answer over)
  [["d15.1", 3, "den Leute"], ["d15.9", 0, "unseren nette Nachbarn"], ["d15.2", 3, "seinen Kinder"], ["d10.3", 5, "Ihr habt lange auf den Bus gewartt."]].forEach(([set, i, typed]) => {
    const r = C.cxCheck(CX.sets[set].items[i], typed, C.cxSection(CX.sets[set].sec));
    ok(!r.ok && !r.near, `"${typed}": a wrong ending — a mistake, not almost`);
  });
  // a time word that belongs to a preposition never moves on its own
  ok(!C.cxCheck(CX.sets["d10.19"].items[8], "Heute ist er bis in Thun geblieben.").ok, "«bis heute» stays together: no «Heute ist er bis in Thun geblieben»");
  // "missing nicht" only when the negative is what's missing: another
  // sentence altogether stays the item's own rule (not a kein mistake)
  {
    const set = Object.values(CX.sets).find(s => s.sec === "s0.neg" && (s.items || []).some(it => (it.a || [])[0] === "Der Zug ist nicht pünktlich."));
    const it = set && set.items.find(it => it.a[0] === "Der Zug ist nicht pünktlich."), sec = set && C.cxSection(set.sec);
    ok(it && C.cxCheck(it, "Das Wetter ist heute schön.", sec).rule === "neg.nicht-pos", "another sentence altogether: the item's rule, not neg.kein");
    ok(it && C.cxCheck(it, "Der Zug ist pünktlich.", sec).rule === "neg.kein", "the negative left out: «it needs its negative»");
  }
}

// ── the checker on typical mistakes (Session 4's lessons) ──
{
  const cases = [
    ["d7.10", 0, "dem Park", "ap.list", "den"],
    ["d7.10", 4, "ihm", "ap.pron", "ihn"],
    ["d13.4", 1, "durch es", "ap.da", "dadurch"],
    ["d13.4", 0, "dafür", "ap.da", "person"],
    ["d13.9", 0, "den lange Tunnel", "ap.adj", "langen"],
    ["d13.8", 1, "Um was bittet der Hauswart?", "ap.da", "worum"],
    ["d15.4", 0, "den Hauswart", "dpr.list", "dem"],
    ["d15.14", 1, "ihn", "dpr.pron", "ihm"],
    ["d15.15", 0, "gegenüber euch", "dpr.gegen", "after"],
    ["d15.5", 1, "mit ihm", "dpr.da", "damit"],
    ["dp.dpr", 2, "Die Kinder gehen zu der Schule.", "dpr.short", "zur"],
    ["dp.dpr", 8, "Ich habe seit zwei Jahren in der Schweiz gewohnt.", "dpr.from", "present"],
    ["d19.1", 0, "dem Haus", "tw.wohin", "accusative"],
    ["d19.2", 0, "in dem Garten", "tw.im", "im"],
    ["dp.tw", 4, "Wir gehen heute im Kino.", "tw.wohin", "accusative"],
    ["dtw.t", 0, "seit einem Monat", "tw.time", "vor"],
    ["dp.ww", 1, "Die Milch stellt im Kühlschrank.", "ww.pairs", "steht"],
    ["dp.ww", 0, "Ich stelle die Milch im Kühlschrank.", "ww.ask", "accusative"],
    ["d19.5", 4, "Wo springt die Katze?", "ww.ask", "wohin"],
    ["d14.8", 8, "Tom geht früh ins Bett, denn ist er müde.", "co.denn", "subject"],
    ["dco.p", 4, "aber", "co.sondern", "sondern"],
    ["dco.p", 10, "sondern", "co.sondern", "aber"],
    ["dsub.p", 0, "ich bin krank", "sub.end", "end"],
    ["dsub.two", 0, "Ich komme heute nicht, weil ich muss arbeiten.", "sub.end", "end"],
    ["dp.sub", 1, "Ich weiß, das du viel Arbeit hast.", "sub.dass", "dass"],
    ["d17.13", 0, "Ich gehe früh ins Bett, weil ich muss um fünf aufstehen.", "mod.sub", "last"],
    ["d17.8", 0, "Ich darf bleiben heute länger.", "mod.end", "end"],
    ["dmod.p", 4, "darfst", "mod.neg", "musst"],
    ["d17.10", 1, "möchtet", "mod.form", "möchte"],
    ["d18.2", 1, "kenne", "wk.fact", "weiß"],
    ["d18.2", 0, "wissen", "wk.kennen", "kennen"],
    ["d18.1", 1, "weiße", "wk.forms", "weiß"],
    ["d23.6", 1, "Ich kaufe mich ein Velo.", "refl.dat", "mir"],
    ["d23.5", 6, "Ich wasche sich.", "refl.forms", "mich"],
    ["drefl.p", 7, "sich", "refl.vs", "sie"],
    // (Session 5: a verb pack's detector names its own verb-sheet rule — the message was
    // already this rule's, the stem + te; the miss used to go to the item's r2)
    ["d14.5", 0, "Ich wohnt in Olten.", "gs:pt21.r1", "wohnte"],
    ["d14.6", 1, "arbeitte", "gs:pt21.r3", "arbeitete"],
    ["dp.pt21", 2, "Ich spieltest jeden Tag Fußball.", "gs:pt21.r2", "spielte"],
  ];
  cases.forEach(([set, i, typed, rule, word]) => {
    const s = CX.sets[set], r = s && C.cxCheck(s.items[i], typed, C.cxSection(s.sec));
    ok(r && !r.ok && r.rule === rule && String(r.msg || "").toLowerCase().includes(word.toLowerCase()), `diagnosis: "${typed}" → ${rule}, «${word}» (got ${r && r.rule}: ${r && r.msg})`);
  });
  // a modal's vowel is the grammar — never "almost, check the spelling"
  [["d17.11", 0, "Mögst"], ["d17.12", 0, "wollst"], ["d18.1", 4, "wesst"]].forEach(([set, i, typed]) => {
    const r = C.cxCheck(CX.sets[set].items[i], typed, C.cxSection(CX.sets[set].sec));
    ok(!r.ok && !r.near, `"${typed}": a modal's form — a mistake, not almost`);
  });
  // the fix is shown as it's spelt (möchte, not mochte)
  const r5 = C.cxCheck(CX.sets["d17.10"].items[1], "möchtet", C.cxSection("s1.modal"));
  ok(/möchte\b/.test(r5.msg || "") && !/\bmochte\b/.test(r5.msg || ""), `the fix keeps its umlaut (${r5.msg})`);
}

// ── the checker on typical mistakes (Session 5's lessons) ──
{
  const cases = [
    ["d11.8", 0, "Wir werden kaufen ein neues Sofa.", "gs:fu1.r2", "end"],
    ["d11.8", 1, "Lea werdet die Prüfung machen.", "gs:fu1.r1", "wird"],
    ["d11.8", 2, "Wirst du genug Zeit hast?", "gs:fu1.r2", "infinitive"],
    ["d11.10", 0, "Ich werde am Samstag müssen arbeiten.", "gs:fu1.r2", "last"],
    ["d11.10", 0, "Ich werde am Samstag arbeiten.", "gs:fu1.r2", "müssen"],
    ["d11.12", 0, "Sie werden in den Ferien sein.", "gs:fu2.r3", "wohl"],
    ["d11.6", 2, "Nächste Woche wir fahren ins Engadin.", "gs:fu2.r1", "verb stays second"],
    ["dposs.acc", 0, "mein", "poss.acc", "meinen"],
    ["dposs.acc", 5, "seinen", "poss.who", "ihren"],
    ["dposs.dat", 0, "meinen", "poss.dat", "meinem"],
    ["dposs.dat", 2, "unsere", "poss.dat", "unserer"],
    ["dposs.who", 7, "ihre", "poss.who", "eure"],
    ["dposs.alone", 0, "mein", "poss.alone", "meiner"],
    ["dposs.alone", 2, "mein", "poss.alone", "meins"],
    ["dposs.name", 0, "Das ist Lea s Handy.", "poss.name", "apostrophe"],
    ["dposs.name", 0, "Das ist das Leas Handy.", "poss.name", "no article"],
    ["dposs.von", 2, "unseren Kinder", "poss.dat", "-n"],
    ["d20.8", 3, "teuerer", "comp.er", "teurer"],
    ["dcomp.am", 2, "altsten", "comp.am", "ältesten"],
    ["dcomp.am", 5, "schnellesten", "comp.am", "schnellsten"],
    ["dcomp.irr", 0, "guter", "comp.irr", "besser"],
    ["dcomp.irr", 4, "nahsten", "comp.irr", "nächsten"],
    ["dcomp.gern", 0, "gerner", "comp.gern", "lieber"],
    ["dp.comp", 0, "Bern ist kleiner wie Zürich.", "comp.er", "als"],
    ["dp.comp", 1, "Meine Schwester ist so groß als ich.", "comp.wie", "wie"],
    ["dp.comp", 2, "Der Zug ist mehr schnell als das Auto.", "comp.er", "-er"],
    ["dp.comp", 4, "Wer läuft schnellsten?", "comp.am", "am"],
    ["dadj.der", 5, "nette", "adj.en", "netten"],
    ["dadj.ein", 0, "gute", "adj.ein", "guter"],
    ["dadj.ein", 1, "neue", "adj.ein", "neues"],
    ["dadj.ein", 6, "teueres", "adj.ein", "teures"],
    ["d23.1", 0, "mit einen alten Freund", "adj.eine", "einem"],
    ["d23.1", 6, "durch den dunkelen Wald", "adj.en", "dunklen"],
    ["dadj.zero", 8, "warmen", "adj.zerodat", "warmem"],
    ["d31.14", 4, "Zürich ist die am größten Stadt.", "adj.comp", "no am"],
    ["dp.adj", 3, "Das Wetter ist heute schönes.", "adj.pred", "schön"],
    ["d24.6", 2, "um acht Uhr zu ankommen", "zu.sep", "inside"],
    ["d24.6", 2, "um acht Uhr an zu kommen", "zu.sep", "one"],
    ["d24.6", 2, "um acht Uhr ankommen", "zu.sep", "inside"],
    ["d24.5", 0, "eine neue Sprache lernen", "zu.end", "zu"],
    ["dp.zu", 9, "Ich muss morgen zu arbeiten.", "zu.modal", "no zu"],
    ["dp.zu", 5, "Ich lerne Deutsch, für eine bessere Stelle zu finden.", "zu.um", "um"],
    ["dzu.front", 0, "Um Geld zu sparen, ich fahre Velo.", "zu.front", "verb"],
  ];
  cases.forEach(([set, i, typed, rule, word]) => {
    const s = CX.sets[set], r = s && C.cxCheck(s.items[i], typed, C.cxSection(s.sec));
    ok(r && !r.ok && r.rule === rule && String(r.msg || "").toLowerCase().includes(word.toLowerCase()), `diagnosis: "${typed}" → ${rule}, «${word}» (got ${r && r.rule}: ${r && r.msg})`);
  });
  // one letter off, but it's the rule: a mistake, never "almost" (the detectors marked hard)
  [["d20.8", 3, "teuerer"], ["d20.8", 10, "dunkeler"], ["dcomp.am", 2, "altsten"], ["dcomp.irr", 4, "nahsten"], ["dadj.ein", 6, "teueres"], ["dadj.ein", 0, "gute"], ["dposs.dat", 0, "meinen"]].forEach(([set, i, typed]) => {
    const r = C.cxCheck(CX.sets[set].items[i], typed, C.cxSection(CX.sets[set].sec));
    ok(!r.ok && !r.near, `"${typed}": the grammar — a mistake, not almost`);
  });
}

// ── the checker on typical mistakes (Session 6's lessons) ──
// each: [set, the item's question or first answer, what was typed, the rule it should name, words its message must hold]
{
  const cases = [
    ["dvp.prep", "Ich warte seit einer Stunde ___ den Hauswart.", "für", "vp.fixed", "auf"],
    ["dvp.case", "(der Bus) Wir warten auf ___.", "dem Bus", "vp.acc", "den"],
    ["dvp.case", "(ein neues Velo) Mein Sohn träumt von ___.", "ein neues Velo", "vp.dat", "einem"],
    ["dvp.au", "Danke für die Karte! Ich habe mich sehr ___ deine Karte gefreut.", "auf", "vp.aufueber", "über"],
    ["dvp.refl", "Ich freue ___ auf das Wochenende.", "sich", "vp.refl", "mich"],
    ["dvp.refl", "Ich freue ___ auf das Wochenende.", "mir", "vp.refl", "mich"],
    ["dvp.wen", "Mit wem telefoniert Tom?", "Mit wen telefoniert Tom?", "vp.wen", "wem"],
    ["dvp.wen", "Auf wen wartet Lea?", "Wen wartet Lea auf?", "vp.wen", "first"],
    ["dp.vp", "Ich warte auf den Bus.", "Ich warte für den Bus.", "vp.fixed", "auf"],
    ["dp.vp", "Ich freue mich auf das Wochenende.", "Ich freue auf das Wochenende.", "vp.refl", "reflexive"],
    ["dcj.prep", "___ ich frühstücke, gehe ich joggen.", "Vor", "cj.prepconj", "bevor"],
    ["dcj.prep", "___ dem Frühstück gehe ich joggen.", "Bevor", "cj.prepconj", "vor"],
    ["dcj.nach", "Nachdem die Kinder nach Hause gekommen sind, essen sie etwas.", "Nachdem die Kinder nach Hause gekommen haben, essen sie etwas.", "cj.nachdem", "sind"],
    ["dcj.nach", "Nachdem ich gefrühstückt habe, gehe ich zur Arbeit.", "Nachdem ich frühstücke, gehe ich zur Arbeit.", "cj.nachdem", "Perfekt"],
    ["dcj.join", "Tom geht joggen, obwohl es schneit.", "Tom geht joggen, weil es schneit.", "cj.obwohl", "obwohl"],
    ["dcj.ob", "Es regnet ein bisschen, ___ grillen wir heute.", "obwohl", "cj.trotzdem", "trotzdem"],
    ["dcj.trotz", "Er ist krank, trotzdem geht er arbeiten.", "Er ist krank, trotzdem er geht arbeiten.", "cj.trotzdem", "verb"],
    ["dcj.damit", "Ich spreche langsam, damit du mich verstehst.", "Ich spreche langsam, um du mich verstehst.", "cj.damit", "damit"],
    ["dp.cj", "Ich spreche langsam, damit du mich verstehst.", "Ich spreche langsam, damit du verstehst mich.", "cj.damit", "last"],
    ["dp.cj", "Nachdem ich gegessen habe, gehe ich spazieren.", "Nach ich gegessen habe, gehe ich spazieren.", "cj.prepconj", "nachdem"],
    ["d29.5", "Ich war sehr nervös, ___ ich meine erste Stelle bekam.", "wenn", "aw.als", "als"],
    ["d29.5", "Meine Mutter hat immer gesungen, ___ sie gekocht hat.", "als", "aw.immer", "wenn"],
    ["d29.5", "Weißt du, ___ der letzte Bus fährt?", "wenn", "aw.wann", "wann"],
    ["daw.join", "Als ich ein Kind war, wohnten wir auf dem Land.", "Als ich war ein Kind, wohnten wir auf dem Land.", "aw.als", "end"],
    ["diq.dassob", "Ich weiß nicht, ___ der Zug heute fährt.", "dass", "iq.dassob", "ob"],
    ["diq.wenn", "Ich weiß nicht, ___ ich morgen kommen kann.", "wenn", "iq.wenn", "ob"],
    ["d29.9", "Ich weiß nicht, ob die Post weit von hier ist.", "Ich weiß nicht, die Post weit von hier ist.", "iq.ob", "ob"],
    ["d29.9", "Ich weiß nicht, wer in der Wohnung über uns wohnt.", "Ich weiß nicht, ob wer in der Wohnung über uns wohnt.", "iq.w", "no ob"],
    ["d26.12", "Der Arzt sagt, ich soll viel Wasser trinken.", "Der Arzt sagt, ich viel Wasser trinken.", "iq.soll", "sollen"],
    ["dp.iq", "Ich weiß nicht, wo er wohnt.", "Ich weiß nicht, wo wohnt er.", "iq.w", "last"],
    ["d23.11", "Wir wissen nicht, mit wem Lea Tennis gespielt hat.", "Wir wissen nicht, mit wen Lea Tennis gespielt hat.", "iq.prep", "wem"],
    ["dwd.wo", "(auf) ___ wartest du? — Auf das Tram.", "Woauf", "wd.r", "worauf"],
    ["dwd.wo", "(für) ___ interessiert sich deine Tochter? — Für Pferde.", "Worfür", "wd.r", "wofür"],
    ["dwd.da", "Ich denke oft daran.", "Ich denke oft an sie.", "wd.da", "daran"],
    ["dwd.da", "Wir warten auf ihn.", "Wir warten darauf.", "wd.da", "person"],
    ["d28.15", "Worauf warten die Kinder?", "Auf was warten die Kinder?", "wd.wo", "worauf"],
    ["d28.15", "Über wen ärgert sich Tom?", "Worüber ärgert sich Tom?", "wd.wo", "wen"],
    ["dwd.dass", "Ich freue mich darauf, dass du uns besuchst.", "Ich freue mich auf, dass du uns besuchst.", "wd.dass", "darauf"],
    ["dp.wd", "Ich freue mich darauf.", "Ich freue mich auf es.", "wd.da", "darauf"],
    ["drel.acc", "Der Kaffee, ___ ich trinke, ist kalt.", "der", "rel.acc", "den"],
    ["drel.dat", "Die Gäste, ___ wir die Stadt gezeigt haben, kommen aus Japan.", "den", "rel.dat", "denen"],
    ["d22.6", "Wo ist der Schirm, den ich gestern gekauft habe?", "Wo ist der Schirm, ich gestern gekauft habe?", "rel.form", "den"],
    ["d22.6", "Wo ist der Schirm, den ich gestern gekauft habe?", "Wo ist der Schirm, was ich gestern gekauft habe?", "rel.form", "den"],
    ["d22.6", "Das ist die Ärztin, die mich operiert hat.", "Das ist die Ärztin, die hat mich operiert.", "rel.nom", "closes"],
    ["dp.rel", "Das ist der Mann, der neben uns wohnt.", "Das ist der Mann, wer neben uns wohnt.", "rel.form", "der"],
    ["drp.form", "mit den Kindern → ___", "mit den", "rp.case", "denen"],
    ["d22.8", "Ich habe einen Kollegen, mit dem ich zur Arbeit fahre.", "Ich habe einen Kollegen, dem ich zur Arbeit fahre.", "rp.prep", "preposition"],
    ["d22.8", "Ich habe einen Kollegen, dessen Frau Ärztin ist.", "Ich habe einen Kollegen, deren Frau Ärztin ist.", "rp.gen", "dessen"],
    ["drp.was", "Das ist alles, ___ ich dir sagen kann.", "das", "rp.was", "was"],
    ["drp.was", "Das ist das Kleid, ___ ich mir gekauft habe.", "was", "rp.was", "das"],
    ["d22.4", "Wer Hunger hat, soll etwas essen.", "Der Hunger hat, soll etwas essen.", "rp.wer", "Wer"],
    ["d22.12", "Der Vertrag, welchen wir unterschrieben haben, gilt ein Jahr.", "Der Vertrag, welcher wir unterschrieben haben, gilt ein Jahr.", "rp.welch", "welchen"],
    ["dgeni.pick", "Das ist das Velo ___ Nachbarin.", "des", "geni.art", "der"],
    ["d20.1", "das Auto → ___", "des Auto", "geni.s", "Autos"],
    ["d20.1", "meine Eltern → ___", "meinen Eltern", "geni.art", "meiner"],
    ["dgeni.s", "(das Haus) die Tür des ___", "Haus", "geni.s", "Hauses"],
    ["d20.2", "(mein Bruder) Die Frau ___ ist Ärztin.", "mein Bruders", "geni.art", "meines"],
    ["dgeni.spoken", "Das ist das Velo meines Bruders.", "Das ist das Velo von meines Bruders.", "geni.von", "meinem"],
    ["dgeni.wessen", "Wessen Jacke ist das?", "Wem Jacke ist das?", "geni.wessen", "wessen"],
    ["dgeni.wessen", "Wessen Jacke ist das?", "Wessen die Jacke ist das?", "geni.wessen", "No article"],
    ["d20.5", "(neu) Das ist das Büro des ___ Chefs.", "neue", "geni.adj", "neuen"],
    ["d20.6", "Wo ist die Jacke dieses jungen Mannes?", "Wo ist die Jacke dieser junge Mann?", "geni.art", "dieses"],
    ["d20.3", "(der Regen) Wegen ___ bleiben wir zu Hause.", "dem Regen", "gp.list", "des"],
    ["d20.3", "(meine Erkältung) Wegen ___ bleiben wir zu Hause.", "meine Erkältung", "gp.list", "meiner"],
    ["dgp.ww", "___ der Hitze bleiben wir im Schatten.", "Weil", "gp.weil", "wegen"],
    ["dgp.dat", "wegen dem Stau", "wegen des Stau", "gp.dat", "Staus"],
    ["dadv.viel", "Der zweite Film war ___ besser.", "sehr", "adv.viel", "viel"],
    ["dadv.viel", "Der Film war ___ gut.", "viel", "adv.viel", "sehr"],
    ["dadv.front", "Leider habe ich heute keine Zeit.", "Leider ich habe heute keine Zeit.", "adv.pos", "verb"],
    ["dadv.place", "Ich sehe ihn oft.", "Ich oft sehe ihn.", "adv.order", "after the verb"],
    ["dadv.dir", "Ich gehe ___ und hole meine Jacke.", "oben", "adv.dir", "nach"],
    ["dadv.dir", "Der Hund muss ___.", "draußen", "adv.dir", "raus"],
    ["dp.adv", "Ist das Zimmer groß genug?", "Ist das Zimmer genug groß?", "adv.zu", "after"],
    ["dp.adv", "Ich habe gar keine Zeit.", "Ich habe gar nicht Zeit.", "adv.neg", "keine"],
  ];
  cases.forEach(([set, key, typed, rule, word]) => {
    const s = CX.sets[set], it = s && s.items.find(x => x.q === key || (x.a || [])[0] === key), r = it && C.cxCheck(it, typed, C.cxSection(s.sec));
    ok(r && !r.ok && r.rule === rule && String(r.msg || "").toLowerCase().includes(word.toLowerCase()), `diagnosis: "${typed}" → ${rule}, «${word}» (got ${r ? r.rule + ": " + r.msg : "no such item in " + set})`);
  });
  // what the detectors find here is the grammar — never "almost, check the spelling"
  [["dvp.case", "(der Bus) Wir warten auf ___.", "dem Bus"], ["drel.dat", "Die Gäste, ___ wir die Stadt gezeigt haben, kommen aus Japan.", "den"], ["d20.1", "das Auto → ___", "des Auto"], ["d20.5", "(neu) Das ist das Büro des ___ Chefs.", "neue"], ["dwd.wo", "(auf) ___ wartest du? — Auf das Tram.", "Woauf"], ["d29.5", "Weißt du, ___ der letzte Bus fährt?", "wenn"], ["d22.12", "Der Vertrag, welchen wir unterschrieben haben, gilt ein Jahr.", "Der Vertrag, welcher wir unterschrieben haben, gilt ein Jahr."]].forEach(([set, key, typed]) => {
    const s = CX.sets[set], it = s.items.find(x => x.q === key || (x.a || [])[0] === key), r = it && C.cxCheck(it, typed, C.cxSection(s.sec));
    ok(r && !r.ok && !r.near, `"${typed}": the grammar — a mistake, not almost`);
  });
}

// ── the book's table of contents: every line has its lesson ──
// (each heading of the blueprint — and a chapter's opening part, when it
// has exercises — is named by a section: taught there, in the verb track
// the section links to, or as part of that lesson)
{
  let n = 0;
  Object.entries(blueprint).forEach(([ch, c]) => {
    const heads = [...c.sections, ...(c.exercises.some(e => e.section === "") ? [""] : [])];
    heads.forEach(h => { n++; ok(CX.sections.some(s => (s.book || []).some(b => b[0] === ch && b[1] === h)), `book ${ch} "${h || "(opening)"}": a lesson teaches it`); });
  });
  ok(n > 240, `every line of the book's contents checked (${n})`);
}

// ── the build plan: every lesson has its session; nothing planned is left behind ──
{
  const { DONE, sessionPlans } = await import("./session.mjs");
  CX.sections.forEach(s => ok(s.ses >= 1 && s.ses <= 10, `${s.id}: a build session (ses 1–10)`));
  // a lesson of a finished session: every exercise it draws on has its drill (or a reason)
  CX.sections.filter(s => s.ses <= DONE).forEach(s => (s.book || []).forEach(([ch, h]) => (blueprint[ch] ? blueprint[ch].exercises : []).filter(e => e.section === h).forEach(e =>
    ok(C.cxCovOf(e.id).st !== "none", `${s.id} (session ${s.ses}, done): Übung ${e.id} has its drill`))));
  // a planned exercise waits for a lesson of a later session, and that session uploads its chapter
  const P = sessionPlans(C);
  Object.entries(CX.cov).forEach(([ex, c]) => {
    if (!c || c.st !== "planned") return;
    const sec = CX.byId[c.sec];
    ok(sec && sec.ses > DONE, `Übung ${ex}: planned for ${c.sec}, built in a later session (${sec && sec.ses})`);
    ok(sec && P[sec.ses].chapters.includes("c" + ex.split(".")[0]), `Übung ${ex}: session ${sec && sec.ses} uploads chapter ${ex.split(".")[0]}`);
  });
}

// ── the writing journal's prompts ──
{
  const J = CX.journal || [];
  ok(J.length >= 20, `writing prompts: ${J.length}`);
  ok(new Set(J.map(p => p.id)).size === J.length, "every prompt id once");
  ["A1", "A2", "B1"].forEach(lv => ok(J.filter(p => p.lv === lv).length >= 5, `at least 5 prompts at ${lv}`));
  J.forEach(p => {
    ok(/^w\.[a-z0-9.-]+$/.test(p.id), `${p.id}: id w.<name>`);
    ok(["A1", "A2", "B1"].includes(p.lv), `${p.id}: a level A1 · A2 · B1`);
    ok(typeof p.t === "string" && p.t.length >= 20 && typeof p.de === "string" && p.de.length >= 3, `${p.id}: a situation and a title`);
    ok(!p.help || Array.isArray(p.help) && p.help.every(h => typeof h === "string" && h.length), `${p.id}: help is a list of starters`);
    ok(!p.sec || !!CX.byId[p.sec], `${p.id}: its section ${p.sec} is in the skeleton`);
    ok(!p.min || p.min >= 10 && p.min <= 250, `${p.id}: min words in range`);
  });
  const T = CX.themes || [];
  ok(T.length >= 10 && T.some(t => t.id === "free"), `writing themes: ${T.length}, with "free"`);
  ok(new Set(T.map(t => t.id)).size === T.length, "every theme id once");
  T.forEach(t => {
    ok(/^[a-z]+$/.test(t.id) && t.ico && t.name && t.de, `theme ${t.id}: id, icon, name, German title`);
    ["A1", "A2", "B1"].forEach(lv => ok(typeof t[lv] === "string" && t[lv].length >= 20, `theme ${t.id}: a task at ${lv}`));
  });
  J.forEach(p => ok(!!T.find(t => t.id === p.th), `${p.id}: its theme ${p.th} exists`));
  ["A1", "A2", "B1"].forEach(lv => T.forEach(t => ok(C.cxJournalPool(t.id, lv).length > 0, `theme ${t.id} at ${lv}: something to write`)));
  ok(C.cxJournalPrompt("th.home.B1") && C.cxJournalPrompt("th.home.B1").lv === "B1" && !C.cxJournalPrompt("th.nope.A1"), "a theme's own task resolves by id");
  ok(C.cxWordCount("Ich wohne seit 2021 in Zürich — es gefällt mir, z.B. der See.") === 12, "the word count (numbers and abbreviations count once)");
}

// ── the checker on typical mistakes (Session 7's lessons) ──
// each: [set, the item's question or first answer, what was typed, the rule it should name, words its message must hold]
{
  const cases = [
    // the strong and mixed Präteritum, the Plusquamperfekt
    ["d16.7", "Der Bus kommt zu spät.", "Der Bus kommte zu spät.", "gs:pt22.r1", "kam"],
    ["d16.7", "Die Kinder gehen in den Wald.", "Die Kinder gingten in den Wald.", "gs:pt22.r1", "-te"],
    ["d16.12", "Ich denke oft an meine Familie.", "Ich denkte oft an meine Familie.", "gs:pt23.r1", "dachte"],
    ["d16.13", "Lisa bringt einen Kuchen mit.", "Lisa bringte einen Kuchen mit.", "gs:pt23.r1", "brachte"],
    ["d16.6", "Ihr ___ sehr leise. (sprechen)", "sprach", "gs:pt22.r2", "spracht"],
    ["d16.14", "Ihr ___ gestern nicht zu Hause. (sein)", "wartet", "gs:pt11.trap", "wart"],
    ["d11.3", "wir gehen noch zur Bank", "Bevor wir ins Tessin fuhren, hatten wir noch zur Bank gegangen.", "gs:pq1.r2", "waren"],
    ["d11.3", "wir packen die Koffer", "Bevor wir ins Tessin fuhren, haben wir die Koffer gepackt.", "gs:pq1.r1", "hatten"],
    ["dpq.nach", "Ich mache die Hausaufgaben. Dann sehe ich fern.", "Nachdem ich die Hausaufgaben gemacht hatte, ich sah fern.", "gs:pq2.r2", "side sentence"],
    // Konjunktiv II
    ["d26.16", "Ich kann dir helfen.", "Ich würde dir helfen können.", "gs:k22.r3", "könnte"],
    ["d26.16", "Das ist schön.", "Das würde schön sein.", "gs:k22.r3", "wäre"],
    ["d26.24", "Ich nehme den Zug.", "Ich würde nehmen den Zug.", "gs:k21.r2", "end"],
    ["d26.22", "___ du mir kurz helfen?", "Würde", "gs:k21.r1", "würdest"],
    ["d27.9", "Lea ___ gern einen Hund. (haben)", "hat", "gs:k22.r2", "hätte"],
    // the passive
    ["d25.6", "Das Paket wird geliefert.", "Das Paket ist geliefert geworden.", "gs:pv3.trap", "worden"],
    ["d25.6", "Das Paket wird geliefert.", "Das Paket hat geliefert worden.", "gs:pv3.r1", "sein"],
    ["d25.1", "Die Fenster werden geputzt.", "Die Fenster wurde geputzt.", "gs:pv2.r1", "wurden"],
    ["d25.8", "Wodurch wurde das Dach beschädigt? (der Sturm)", "Das Dach wurde von dem Sturm beschädigt.", "gs:pv4.r2", "durch"],
    ["d25.11", "Die Wohnung ist schon geputzt.", "Die Wohnung wird schon geputzt.", "gs:pv4.r3", "ist"],
    ["d25.2", "Der Mechaniker repariert das Auto.", "Das Auto wird vom Mechaniker reparieren.", "gs:pv1.trap", "repariert"],
    // if and wishes
    ["d26.8", "Ich habe mehr Zeit. Ich lerne Italienisch.", "Wenn ich mehr Zeit habe, würde ich Italienisch lernen.", "cond.unreal", "hätte"],
    ["d26.8", "Ich habe mehr Zeit. Ich lerne Italienisch.", "Wenn ich mehr Zeit hätte, ich würde Italienisch lernen.", "cond.order", "würde"],
    ["d26.8", "Ich habe mehr Zeit. Ich lerne Italienisch.", "Wenn ich mehr Zeit haben würde, würde ich Italienisch lernen.", "cond.unreal", "hätte"],
    ["d26.6", "Ich habe keine Zeit.", "Wenn ich Zeit hätte!", "wish.wenn", "nur"],
    ["d26.7", "Er ist krank.", "Er tut so, wenn er krank wäre.", "wish.alsob", "als ob"],
    ["d27.12", "Wenn ich nur mehr Zeit hätte!", "Ich hätte nur mehr Zeit!", "wish.verb", "first"],
    // modals in the Perfekt
    ["d17.16", "Ich habe lange gewartet. (müssen)", "Ich habe lange warten gemusst.", "mpf.dbl", "no ge-"],
    ["d17.16", "Ich habe lange gewartet. (müssen)", "Ich habe lange gewartet müssen.", "mpf.dbl", "warten"],
    ["d17.16", "Ich bin früh nach Hause gegangen. (müssen)", "Ich bin früh nach Hause gehen müssen.", "mpf.dbl", "haben"],
    ["d17.17", "Er will das nicht. → Er hat das nicht ___. (Perfekt)", "wollen", "mpf.alone", "gewollt"],
    ["d24.1", "Ich muss am Wochenende arbeiten.", "Ich habe am Wochenende müssen arbeiten.", "mpf.dbl", "last"],
    ["dmpf.sub", "Ich bin zu spät gekommen. (weil) Ich habe den Bus nehmen müssen.", "Ich bin zu spät gekommen, weil ich den Bus nehmen müssen habe.", "mpf.sub", "before"],
    // lassen
    ["dlass.do", "Ich repariere das Velo nicht selbst.", "Ich lasse das Velo zu reparieren.", "lass.do", "zu"],
    ["d24.2", "Er lässt das Auto waschen. (Perfekt)", "Er hat das Auto waschen gelassen.", "lass.pf", "no ge-"],
    ["d25.16", "Man kann das Fenster nicht öffnen.", "Das Fenster lässt nicht öffnen.", "lass.sich", "sich"],
    ["dp.lass", "Let me help you! (du)", "Lass mir dir helfen!", "lass.let", "mich"],
    // man, es wird, mir wurde geholfen
    ["d25.3", "Man hilft uns.", "Wir werden geholfen.", "imp.dat", "uns"],
    ["d25.13", "Hier wird Deutsch gesprochen.", "Hier sprechen man Deutsch.", "imp.man", "spricht"],
    ["d25.14", "Man spricht viel.", "Wird viel gesprochen.", "imp.es", "es"],
    ["d25.10", "Hier wird hart gearbeitet.", "Es werden hier hart gearbeitet.", "imp.es", "wird"],
    // particles, short answers
    ["dpart.pick", "Kannst du mir ___ das Salz geben? (friendly)", "ja", "part.mal", "mal"],
    ["dpart.place", "Kannst du mir helfen? (mal)", "Kannst du mal mir helfen?", "part.mal", "helfen"],
    ["dshort.doch", "Hast du keinen Hunger? — ___, ich habe großen Hunger!", "Ja", "short.doch", "doch"],
    ["dshort.auch", "Ich trinke keinen Alkohol. — (me neither) ___", "Ich auch.", "short.auch", "nicht"],
    ["dshort.zwar", "Das Auto ist alt. Es fährt gut.", "Das Auto ist zwar alt, es fährt gut.", "short.zwar", "aber"],
    // participles, n-nouns, adjectives as nouns
    ["d29.11", "lachen → ___ (laughing)", "lachen", "pta.pres", "lachend"],
    ["dpta.end", "Das war ein ___ Tag. (anstrengend)", "anstrengend", "pta.end", "anstrengender"],
    ["d29.14", "Die Frau, die schläft, ist meine Schwester.", "Die geschlafene Frau ist meine Schwester.", "pta.pres", "schlafende"],
    ["d29.13", "the closed door", "die schließende Tür", "pta.past", "geschlossene"],
    ["dnd.case", "(der Kollege) Ich frage ___.", "den Kollege", "nd.cases", "Kollegen"],
    ["dnd.case", "(der Student) ___ wohnt im dritten Stock.", "Der Studenten", "nd.cases", "no -n"],
    ["dnd.case", "(der Nachbar) Das ist der Hund ___.", "des Nachbars", "nd.cases", "Nachbarn"],
    ["dnd.herr", "Ich habe ___ Keller gestern gesehen.", "Herr", "nd.herr", "Herrn"],
    ["dna.end", "(deutsch) Mein Mann ist ___.", "Deutsche", "na.end", "Deutscher"],
    ["dna.etwas", "Gibt es etwas ___? (neu)", "Neu", "na.etwas", "Neues"],
    // indirect questions (27•5, added to Session 6's lesson)
    ["d27.5", "«Hat das Kind Fieber?»", "Die Ärztin hat gefragt, ob hat das Kind Fieber.", "iq.w", "end"],
  ];
  cases.forEach(([set, key, typed, rule, word]) => {
    const s = CX.sets[set], it = s && s.items.find(x => x.q === key || (x.a || [])[0] === key), r = it && C.cxCheck(it, typed, C.cxSection(s.sec));
    ok(r && !r.ok && r.rule === rule && String(r.msg || "").toLowerCase().includes(word.toLowerCase()), `diagnosis: "${typed}" → ${rule}, «${word}» (got ${r ? r.rule + ": " + r.msg : "no such item in " + set})`);
  });
  // what the detectors find here is the grammar — never "almost, check the spelling"
  [["d16.7", "Der Bus kommt zu spät.", "Der Bus kommte zu spät."], ["d25.6", "Das Paket wird geliefert.", "Das Paket ist geliefert geworden."], ["d29.11", "lachen → ___ (laughing)", "lachen"], ["dnd.case", "(der Kollege) Ich frage ___.", "den Kollege"], ["dnd.herr", "Ich habe ___ Keller gestern gesehen.", "Herr"], ["d24.2", "Er lässt das Auto waschen. (Perfekt)", "Er hat das Auto waschen gelassen."], ["dshort.doch", "Hast du keinen Hunger? — ___, ich habe großen Hunger!", "Ja"]].forEach(([set, key, typed]) => {
    const s = CX.sets[set], it = s.items.find(x => x.q === key || (x.a || [])[0] === key), r = it && C.cxCheck(it, typed, C.cxSection(s.sec));
    ok(r && !r.ok && !r.near, `"${typed}": the grammar — a mistake, not almost`);
  });
}

// ── the conversation units (Session 8): a dialogue on every sheet, the typical mistakes ──
{
  const units = CX.sections.filter(s => s.kind === "scenario");
  // (what a dialogue line says on a tap: grammar-ui.js gsLineSay — the German without markup)
  const lineSay = x => String(x || "").replace(/\*+|\{\{|\}\}|\(\(|\)\)|\[\[|\]\]|~~/g, "").replace(/\s+/g, " ").trim();
  ok(units.length === 12 && units.every(s => s.built), `the twelve conversation units are built (${units.filter(s => s.built).length})`);
  units.forEach(s => {
    ok(s.stage === 3 && s.sheets.length >= 1, `${s.id}: its own part (💬), with sheets`);
    s.sheets.forEach(id => {
      const sh = CX.sheets[id];
      // a dialogue: [speaker, German line, English], 8+ lines, two speakers or more
      ok(Array.isArray(sh.lines) && sh.lines.length >= 8 && !sh.table, `${id}: a dialogue of 8+ lines (and no table in its place)`);
      (sh.lines || []).forEach((l, i) => ok(l.length === 3 && l.every(x => typeof x === "string" && x.trim()) && C.cxGermanish(lineSay(l[1])) && !C.cxEnglish(lineSay(l[1])) && !/___|→|[()[\]{}<>=\/*]/.test(lineSay(l[1])), `${id} line ${i + 1}: speaker, German, English («${l[1]}»)`));
      ok(new Set((sh.lines || []).map(l => l[0])).size >= 2, `${id}: two speakers or more`);
      ok(sh.quiz.some(q => q.at === "lines"), `${id}: a quiz question on its dialogue`);
    });
    // every set of a unit ends the section with production; each kind the plan names is there
    const kinds = new Set(s.sets.map(id => CX.sets[id].t));
    ok(["order", "respond", "type", "write"].every(k => kinds.has(k)) || (["order", "type", "write"].every(k => kinds.has(k)) && kinds.has("answer")), `${s.id}: the conversation in order, a reply, the missing word and a writing set (${[...kinds]})`);
    ok(!!(CX.journal || []).find(p => p.sec === s.id), `${s.id}: a writing prompt opens with it`);
  });
  const cases = [
    // greetings and introductions
    ["d30.1", "Ist das dein Sohn?", "Ist das dein Sohn?", "greet.dusie", "Ihr"],
    ["d30.1", "Wie geht's dir?", "Wie geht es dir?", "greet.dusie", "Ihnen"],
    ["d30.4", "Grüßen Sie Ihren Mann von mir!", "Grüß Ihren Mann von mir!", "greet.dusie", "deinen"],
    ["d30.4", "Nehmen Sie Platz!", "Nehm Platz!", "greet.dusie", "nimm"],
    ["d30.7", "Ist das dein Auto?", "Ist das dein Auto?", "greet.dusie", "euer"],
    ["d30.11", "Ask your two guests whether they're hungry (ihr).", "Hast ihr Hunger?", "greet.dusie", "habt"],
    ["d30.6", "(mein Schwager) Kennst du ___?", "mein Schwager", "greet.intro", "meinen"],
    ["d30.3", "«Woher kommen Sie?» (from Portugal)", "Ich komme von Portugal.", "greet.from", "aus"],
    ["d30.3", "«Was machen Sie beruflich?» (an IT specialist: Informatiker)", "Ich bin ein Informatiker.", "greet.from", "no"],
    ["dp.greet", "I've been living in Zug for two years.", "Ich wohne für zwei Jahre in Zug.", "greet.from", "seit"],
    ["d30.10", "Kennst du den Mann von deiner Nichte?", "Kennst du den Mann von deine Nichte?", "greet.family", "deiner"],
    // asking the way
    ["d30.12", "(du) Du nimmst den Bus.", "Nimmst den Bus!", "way.cmddu", "nimm"],
    ["d30.12", "(Sie) Sie gehen geradeaus.", "Gehen geradeaus!", "way.cmd", "Sie"],
    ["d30.12", "(ihr) Ihr wartet an der Ecke.", "Warte an der Ecke!", "way.cmddu", "wartet"],
    ["d30.12", "(Sie) Sie sind pünktlich.", "Seid pünktlich!", "way.cmd", "Seien"],
    ["d30.14", "Die Post ist neben dem Bahnhof. (die Kirche)", "Die Post ist neben die Kirche.", "way.place", "dative"],
    ["d30.14", "Ich gehe in die Stadt. (das Museum)", "Ich gehe in das Museum.", "way.wowohin", "ins"],
    ["dway.t", "Wie komme ich ___ Bahnhof?", "zu dem", "way.ask", "zum"],
    ["dp.way", "Es sind nur zehn Minuten zu Fuß.", "Es ist nur zehn Minuten mit dem Fuß.", "way.far", "zu Fuß"],
    ["dp.way", "We're going into the old town.", "Wir gehen in der Altstadt.", "way.wowohin", "accusative"],
    // the bus stop
    ["dbus.t", "Ich warte ___ den Bus.", "für", "bus.wait", "auf"],
    ["dbus.t", "Wir warten ___ zwanzig Minuten. (and still are)", "für", "bus.wait", "seit"],
    ["dbus.t", "___ du die Frau dort? (kennen)", "Weißt", "bus.know", "kennen"],
    ["dbus.t", "Nein, das ___ ich nicht. (wissen)", "kenne", "bus.know", "wissen"],
    ["dbus.c", "Wo muss ich aussteigen?", "Wo muss ich steigen aus?", "bus.change", "whole"],
    ["dbus.c", "Der Bus fährt um acht Uhr ab.", "Der Bus abfährt um acht Uhr.", "bus.when", "prefix"],
    ["dbus.c", "Meine Nachbarin ist Lehrerin.", "Meine Nachbarin ist eine Lehrerin.", "bus.who", "ein"],
    // shopping
    ["d31.8", "(ein roter Rock) Warum hast du ___ gekauft?", "einen rote Rock", "shop.size", "roten"],
    ["d31.8", "(ich) Das gestreifte Hemd steht ___ nicht.", "mich", "shop.try", "dative"],
    ["dp.shop", "A kilo of tomatoes, please.", "Ein Kilo von Tomaten, bitte.", "shop.amount", "of"],
    ["d31.11", "Ich kaufe zwei Kilo Kartoffeln.", "Ich kaufe zwei Kilos Kartoffeln.", "shop.amount", "singular"],
    ["dp.shop", "How much are the shoes?", "Was kostet die Schuhe?", "shop.price", "kosten"],
    ["dshop.p", "Der Rock? ___ nehme ich.", "Der", "shop.take", "den"],
    // school and study
    ["d31.5", "Heute Abend ___ ich für den Test. (studieren or lernen)", "studiere", "school.stud", "lernen"],
    ["d31.5", "Mein Bruder ___ Medizin in Zürich. (studieren or lernen)", "lernt", "school.stud", "studieren"],
    ["d31.3", "Lea fällt in der Prüfung durch.", "Lea hat in der Prüfung durchgefallen.", "school.past", "sein"],
    ["d31.3", "Ich verstehe die Aufgabe nicht.", "Ich habe die Aufgabe nicht verstehen.", "school.past", "verstanden"],
    ["dschool.p", "Mein Sohn ist acht. Er ist ___.", "Student", "school.who", "Schüler"],
    // travel
    ["dtravel.t", "Sie fahren ___ Türkei.", "nach die", "travel.where", "in die"],
    ["dtravel.t", "Im August fahren wir ___ Meer.", "am", "travel.where", "ans"],
    ["dtravel.t", "Ich ___ gern ein Einzelzimmer. (haben, polite: I'd like)", "habe", "travel.book", "hätte"],
    ["dtravel.t", "___ wir ankamen, war das Hotel schon zu.", "Wenn", "travel.tell", "als"],
    ["dp.travel", "I'd like a return ticket to Olten, please.", "Ich würde gern ein Billett nach Olten, hin und zurück, haben.", "travel.book", "hätte"],
    ["dp.travel", "When we arrived, it was raining.", "Als wir ankamen, es regnete.", "travel.tell", "verb"],
  ];
  cases.forEach(([set, key, typed, rule, word]) => {
    const s = CX.sets[set], it = s && s.items.find(x => x.q === key || (x.a || [])[0] === key), r = it && C.cxCheck(it, typed, C.cxSection(s.sec));
    ok(r && !r.ok && r.rule === rule && String(r.msg || "").toLowerCase().includes(word.toLowerCase()), `diagnosis: "${typed}" → ${rule}, «${word}» (got ${r ? r.rule + ": " + r.msg : "no such item in " + set})`);
  });
  // what these detectors find is the grammar — never "almost, check the spelling"
  [["d30.11", "Ask your two guests whether they're hungry (ihr).", "Hast ihr Hunger?"], ["d31.5", "Heute Abend ___ ich für den Test. (studieren or lernen)", "studiere"], ["d31.11", "Ich kaufe zwei Kilo Kartoffeln.", "Ich kaufe zwei Kilos Kartoffeln."], ["dbus.t", "Nein, das ___ ich nicht. (wissen)", "kenne"], ["d31.8", "(ein roter Rock) Warum hast du ___ gekauft?", "einen rote Rock"]].forEach(([set, key, typed]) => {
    const s = CX.sets[set], it = s.items.find(x => x.q === key || (x.a || [])[0] === key), r = it && C.cxCheck(it, typed, C.cxSection(s.sec));
    ok(r && !r.ok && !r.near, `"${typed}": the grammar — a mistake, not almost`);
  });
  // after a miss with no message of its own, the card shows the rule's first sentence (course-ui.js
  // cxFirstSentence): it must state the rule — not a phrase list, not cut at an example's question
  {
    const ui = fs.readFileSync(path.join(ROOT, "js/course-ui.js"), "utf8").match(/function cxFirstSentence[\s\S]*?\n}/)[0];
    const first = new Function(ui + "; return cxFirstSentence;")();
    Object.values(CX.sheets).forEach(sh => sh.rules.forEach((r, i) => {
      const f = first(r).replace(/\*\*/g, "").trim(), tail = f.split(":").pop().trim();
      ok(f.length >= 18 && !(/\?$/.test(tail) && tail.split(/\s+/).length <= 2), `${sh.id} ${sh.rid[i]}: its first sentence states the rule («${f.slice(0, 70)}»)`);
    }));
  }
  // a conversation's missing line is a whole line: never just the words around a gap
  {
    const it = CX.sets["d30.5"].items.find(x => (x.a || [])[0] === "Sie heißt Nora."), sec = C.cxSection("s3.greet");
    ok(it && !C.cxCheck(it, "Sie Nora", sec).ok && !C.cxCheck(it, "heißt Sie Nora", sec).ok && C.cxCheck(it, "Sie heißt Nora.", sec).ok && C.cxCheck(it, "Nora.", sec).ok, "a missing line («…» — ___ — «…»): «Sie heißt Nora.» or «Nora.» — not «Sie Nora»");
    const lineSets = new Set(); Object.values(CX.sets).forEach(set => (set.items || []).forEach(x => { if (typeof x.q === "string" && C.cxLineGap(x.q)) lineSets.add(set.id); }));
    ok([...lineSets].every(id => CX.byId[CX.sets[id].sec].stage === 3), `…a rule only the conversation units' items meet (${[...lineSets]})`);
  }
  // …and once answered it says the line you gave — never the other speaker's lines run together
  {
    const set = CX.sets["d30.5"], it = set.items.find(x => (x.a || [])[0] === "Meinen Cousin.");
    ok(C.cxSayText(it, set) === "Meinen Cousin." && C.cxSayAll(it, set).every(t => !/Bahnhof ab\?/.test(t)), `a missing line says the answer: «${C.cxSayText(it, set)}»`);
  }
  // gern and gerne are one word: either is right wherever an answer has one (every lesson)
  [["dp.travel", "I'd like to go to Japan one day.", "Ich würde gerne einmal nach Japan fahren."], ["dresp.t", "Danke schön! — ___! (you're welcome)", "Gerne geschehen"], ["dresp.t", "Danke schön! — ___! (you're welcome)", "Gern"]].forEach(([set, key, typed]) => {
    const s = CX.sets[set], it = s.items.find(x => x.q === key || (x.a || [])[0] === key), r = it && C.cxCheck(it, typed, C.cxSection(s.sec));
    ok(r && r.ok, `gern / gerne: "${typed}" is right`);
  });
  ok(C.cxGerne("Ich würde gern fahren.") === "Ich würde gerne fahren." && C.cxGerne("Gerne!") === "Gern!" && C.cxGerne("Ich lerne gerade.") === "", "gern ↔ gerne, whole words only");
  // right German the unit doesn't teach is still right
  [["dp.travel", "Could you help me, please?", "Können Sie mir bitte helfen?"], ["d31.6", "«Der Pulli oder das Hemd?» (you take the jumper)", "Der Pulli."], ["dway.t", "Ist es weit? — Nein, nur zehn Minuten zu ___.", "Fuss"]].forEach(([set, key, typed]) => {
    const s = CX.sets[set], it = s.items.find(x => x.q === key || (x.a || [])[0] === key), r = it && C.cxCheck(it, typed, C.cxSection(s.sec));
    ok(r && r.ok, `"${typed}" is right`);
  });
}

// ── the checker on typical mistakes (Session 10: the lessons the book doesn't have) ──
{
  const got = (set, key, typed) => { const s = CX.sets[set], it = s && s.items.find(x => x.q === key || (x.a || [])[0] === key); return it && C.cxCheck(it, typed, C.cxSection(s.sec)); };
  [
    ["dti.t", "Ich lerne ___ einem halben Jahr Deutsch. (I still do)", "für", "ti.seit"],
    ["dti.t", "Das Paket ist ___ einer Stunde gekommen. (ago)", "seit", "ti.vor"],
    ["dti.t", "Der Zug fährt ___ fünf Minuten ab. (from now)", "nach", "ti.in"],
    ["dti.f", "Ich bin seit ___ hier. (ein Monat)", "ein Monat", "ti.seit"],
    ["dti.f", "Vor ___ war ich noch in Mexiko. (drei Jahre)", "drei Jahre", "ti.vor"],
    ["dp.ti", "I've been living in Zurich for three years.", "Ich wohne für drei Jahre in Zürich.", "ti.seit"],
    ["dp.ti", "I came to Switzerland two years ago.", "Ich bin seit zwei Jahren in die Schweiz gekommen.", "ti.vor"],
    ["dp.ti", "We're moving in a month.", "Wir ziehen nach einem Monat um.", "ti.in"],
    ["dcp.t", "Mein Großvater hat weder ein Handy ___ einen Computer.", "oder", "cp.neither"],
    ["dcp.t", "Zum Frühstück esse ich entweder Müesli ___ Brot.", "noch", "cp.either"],
    ["dcp.t", "Die Reise war nicht nur schön, ___ günstig.", "aber auch", "cp.notonly"],
    ["dcp.join", "Ich habe weder Zeit noch Lust.", "Ich habe nicht weder Zeit noch Lust.", "cp.neither"],
    ["dcp.je", "Je mehr ich übe, desto besser spreche ich.", "Je mehr ich übe, desto besser ich spreche.", "cp.je"],
    ["dcp.je", "Je mehr ich übe, desto besser spreche ich.", "Je mehr ich übe, je besser spreche ich.", "cp.je"],
    ["dcp.je", "Je wärmer es ist, desto mehr trinken wir.", "Je warm es ist, desto mehr trinken wir.", "cp.je"],
    ["dcp.so", "Der Kaffee ist so heiß, dass ich ihn nicht trinken kann.", "Der Kaffee ist so heiß, dass ich kann ihn nicht trinken.", "cp.sodass"],
    ["dcp.in", "Wie spart ihr Strom? Wir machen das Licht aus.", "Wir sparen Strom, indem wir machen das Licht aus.", "cp.indem"],
    ["dp.cp", "I learn German by speaking a lot.", "Ich lerne Deutsch, damit ich viel spreche.", "cp.indem"],
    ["dfood.t", "Ich nehme ___ Kuchen. (der Kuchen)", "der", "food.order"],
    ["dfood.t", "Können Sie ___ bitte noch ein Glas bringen? (ich)", "mich", "food.wrong"],
    ["dfood.t", "Ich habe Tee ___, nicht Kaffee. (ordered)", "gebestellt", "food.wrong"],
    ["dfood.t", "Für ___ das Schnitzel, bitte. (ich)", "mir", "food.order"],
    ["dfood.c", "Ich hätte gern einen Tee mit Zitrone.", "Ich hätte gern ein Tee mit Zitrone.", "food.order"],
    ["dp.food", "Without garlic, please.", "Kein Knoblauch, bitte.", "food.ask"],
    ["dhlth.t", "___ tut der Kopf weh. (ich)", "Mich", "health.hurt"],
    ["dhlth.t", "Mir ___ die Ohren weh.", "tut", "health.hurt"],
    ["dhlth.t", "Ich habe ___ einer Woche Husten. (and still have it)", "für", "health.sym"],
    ["dhlth.t", "Haben Sie etwas ___ Halsschmerzen?", "für", "health.med"],
    ["dp.hlth", "I feel sick.", "Ich bin schlecht.", "health.sym"],
    ["dp.hlth", "My feet hurt.", "Mir tut die Füße weh.", "health.hurt"],
    ["dhome.t", "Wir möchten eine größere Wohnung ___. (rent)", "vermieten", "home.ad"],
    ["dhome.t", "Die Wohnung ist ___ dem ersten April frei. (from)", "von", "home.view"],
    ["dhome.t", "Das Licht im Keller ___ nicht. (work)", "arbeitet", "home.fix"],
    ["dhome.t", "Hier ist es ruhiger ___ in der Stadt.", "wie", "home.say"],
    ["dhome.c", "Es ist verboten, hier zu parkieren.", "Es ist verboten, hier parkieren.", "home.neigh"],
    ["dp.home", "How much is the rent?", "Wie teuer ist die Miete?", "home.ad"],
    ["dp.home", "The heating isn't working.", "Die Heizung arbeitet nicht.", "home.fix"],
    ["dwork.c", "Ich arbeite als Verkäufer bei einem Möbelhaus.", "Ich arbeite als ein Verkäufer bei einem Möbelhaus.", "work.job"],
    ["dwork.c", "Ich interessiere mich für die Stelle.", "Ich interessiere mich in die Stelle.", "work.why"],
    ["dwork.t", "Ich interessiere ___ für die Stelle.", "mir", "work.why"],
    ["dp.work", "I need it by Friday.", "Ich brauche es bei Freitag.", "work.ask"],
    ["dp.work", "I worked at a bank for three years.", "Ich habe für drei Jahre bei einer Bank gearbeitet.", "work.exp"],
    ["dwork.c", "Wäre es möglich, am Freitag früher zu gehen?", "Wäre es möglich, am Freitag früher gehen?", "work.off"],
    ["dwork.c", "Ich kann nicht kommen, weil ich krank bin.", "Ich kann nicht kommen, weil ich bin krank.", "work.off"],
    ["doff.t", "Ich möchte ___ bei der Gemeinde anmelden.", "mir", "off.want"],
    ["dp.off", "I'd like to register.", "Ich möchte anmelden.", "off.want"],
    ["doff.t", "Bitte füllen Sie das Formular ___.", "ein", "off.docs"],
    ["doff.i", "Könnten Sie mir sagen, wo der Eingang ist?", "Könnten Sie mir sagen, wo ist der Eingang?", "off.polite"],
    ["dp.off", "Do you know whether I need an appointment? (Sie)", "Wissen Sie, wenn ich einen Termin brauche?", "off.polite"],
    ["doff.t", "Wir antworten innerhalb ___ drei Tagen.", "in", "off.when"],
    ["dop.v", "Meiner Meinung nach ist das Wasser zu teuer.", "Meiner Meinung nach das Wasser ist zu teuer.", "op.think"],
    ["dop.v", "Ich finde, dass die Stadt mehr Bäume braucht.", "Ich finde, dass die Stadt braucht mehr Bäume.", "op.think"],
    ["dp.op", "You're right. (du)", "Du bist recht.", "op.agree"],
    ["dp.op", "I agree with that.", "Damit habe ich einverstanden.", "op.agree"],
    ["dp.op", "In my opinion, that's wrong.", "Meine Meinung nach ist das falsch.", "op.think"],
    ["dop.t", "Ich bin ___, dass man hier nicht mehr raucht. (in favour)", "für", "op.for"],
    ["dop.c", "Einerseits ist es schön, andererseits ist es weit.", "Einerseits es ist schön, andererseits es ist weit.", "op.weigh"],
    ["dp.op", "What do you think about it? (du)", "Was meinst du darüber?", "op.ask"],
  ].forEach(([set, key, typed, rule]) => { const r = got(set, key, typed); ok(r && !r.ok && r.rule === rule && !/\{\w+\}/.test(r.msg || ""), `diagnosis: "${typed}" → ${rule} (got ${r ? r.rule + ": " + r.msg : "no such item in " + set})`); });
  // right German in other words is still right
  [
    ["dp.ti", "I waited for two hours.", "Ich habe zwei Stunden gewartet."],
    ["dp.cp", "I have neither a car nor a bike.", "Ich habe weder ein Auto noch ein Fahrrad."],
    ["dp.cp", "I was so tired that I went home.", "Ich war so müde, dass ich nach Hause ging."],
    ["dp.food", "I'd like a coffee, please.", "Einen Kaffee, bitte."],
    ["dp.food", "I'd like a coffee, please.", "Ich hätte gerne einen Kaffee"],
    ["dp.hlth", "My back hurts.", "Ich habe Rückenschmerzen."],
    ["dp.home", "Could you be a bit quieter, please? (Sie)", "Könnten Sie bitte ein bisschen leiser sein?"],
    ["dp.work", "I'd like to take Monday off.", "Ich würde gerne am Montag frei nehmen."],
    ["dp.work", "I'd like to take Monday off.", "Ich möchte am Montag freinehmen."],
    ["dp.work", "What is the salary?", "Wie hoch ist das Gehalt?"],
    ["dp.off", "Which documents do you need? (Sie)", "Welche Dokumente brauchen Sie?"],
    ["dp.op", "What do you think about it? (du)", "Was hältst du davon?"],
    ["dp.op", "I think that the film is too long.", "Ich finde den Film zu lang."],
    ["dhlth.a", "«Was fehlt Ihnen?» (your back hurts)", "Ich habe Rückenschmerzen."],
    ["dop.a", "«Wir teilen die Rechnung, ja?» (you agree)", "Ja, einverstanden!"],
  ].forEach(([set, key, typed]) => { const r = got(set, key, typed); ok(r && r.ok, `"${typed}" is right (${set})`); });
}

// ── the checker on typical mistakes (Session 9: the post-B1 bonus) ──
// each: [set, the item's question or first answer, what was typed, the rule it should name, words its message must hold]
{
  const cases = [
    // Konjunktiv I and reported speech
    ["d26.9", "«Ich arbeite gern im Team.»", "Er sagt, er arbeitet gern im Team.", "kj.form", "arbeite"],
    ["d26.9", "«Ich bin erst seit Mai hier.»", "Er sagt, er ist erst seit Mai hier.", "kj.sein", "sei"],
    ["d26.9", "«Ich fahre jeden Tag mit dem Velo.»", "Er sagt, er fährt jeden Tag mit dem Velo.", "kj.form", "fahre"],
    ["d26.9", "«Ich arbeite gern im Team.»", "Er sagt, dass er arbeite gern im Team.", "kj.form", "end"],
    ["d26.5", "«Der Bus kam zwei Minuten später.»", "Der Zeuge sagte, der Bus kam zwei Minuten später.", "kj.past", "no Präteritum"],
    ["dkj.ask", "Die Lehrerin fragte: «Hat Tim seine Hausaufgaben gemacht?»", "Die Lehrerin fragte, dass Tim seine Hausaufgaben gemacht habe.", "kj.ask", "ob"],
    ["dkj.ask", "Die Ärztin sagte: «Bleiben Sie zwei Tage im Bett!»", "Die Ärztin sagte, ich soll zwei Tage im Bett bleiben.", "kj.ask", "solle"],
    ["dkj.fut", "Lea schreibt: «Ich werde dich am Bahnhof abholen.»", "Lea schreibt, sie wird mich am Bahnhof abholen.", "kj.fut", "werde"],
    ["d26.1", "Die Kinder sagen, sie ___ müde. (sein)", "sind", "kj.sein", "seien"],
    ["d26.1", "Sie meint, ihr Sohn ___ schon gut Deutsch. (können)", "kann", "kj.form", "könne"],
    ["d26.1", "Sie meint, ihr Sohn ___ schon gut Deutsch. (können)", "könnte", "kj.use", "spoken"],
    // Konjunktiv II · past
    ["d26.20", "Er kommt gern mit.", "Er hätte gern mitgekommen.", "gs:k2p1.r1", "wäre"],
    ["d26.20", "Wir nehmen den früheren Zug.", "Wir wären den früheren Zug genommen.", "gs:k2p1.r1", "hätten"],
    ["d26.20", "Wir nehmen den früheren Zug.", "Wir haben den früheren Zug genommen.", "gs:k2p1.r1", "really happened"],
    ["d26.21", "Ich müsste mehr Wasser trinken.", "Ich hätte mehr Wasser trinken gemusst.", "gs:k2p2.trap", "müssen"],
    ["dk2p.sub", "Ich habe die Stelle nicht angenommen. Ich hätte am Wochenende arbeiten müssen. (weil)", "Ich habe die Stelle nicht angenommen, weil ich am Wochenende arbeiten müssen hätte.", "gs:k2p2.r3", "before"],
    // Futur II
    ["d21.1", "Anna und Ben werden auf den Gipfel gestiegen ___.", "haben", "fut2.form", "sein"],
    ["d21.1", "Du ___ bestimmt viele Fotos gemacht haben.", "wird", "fut2.form", "wirst"],
    ["d21.5", "Wir fahren vier Stunden lang.", "Wir werden vier Stunden lang gefahren haben.", "fut2.form", "sein"],
    ["d21.5", "Der Lehrling kauft ein Sandwich.", "Der Lehrling wird ein Sandwich gekauft.", "fut2.form", "haben"],
    ["dfut2.sub", "Ich glaube. Er wird den Termin vergessen haben. (dass)", "Ich glaube, dass er wird den Termin vergessen haben.", "fut2.order", "end"],
    // sein … zu, -bar
    ["d25.15", "Kann man den Text gut verstehen?", "Ja, er ist gut verstehen.", "pvx.zu", "zu"],
    ["d25.15", "Kann man den Text gut verstehen?", "Ja, er wird gut zu verstehen.", "pvx.zu", "sein"],
    ["dpvx.must", "Man muss das Formular bis Freitag abgeben.", "Das Formular ist bis Freitag zu abgeben.", "pvx.must", "inside"],
    ["dpvx.bar", "Man kann das Wasser trinken. Es ist ___.", "trink", "pvx.bar", "trinkbar"],
    // prefixes both ways
    ["dpfx.pf", "Hast du den Vertrag schon ___? (übersetzen)", "übergesetzt", "pfx.insep", "übersetzt"],
    ["dpfx.pf", "Wir sind im Mai ___. (umziehen)", "umzogen", "pfx.sep", "umgezogen"],
    // extended modifiers
    ["dext.build", "Die Frau, die im Café sitzt, ist meine Lehrerin.", "Die sitzende im Café Frau ist meine Lehrerin.", "ext.build", "participle last"],
    ["dext.build", "Die Bücher, die zurückgegeben wurden, liegen auf dem Tisch.", "Die zurückgebenden Bücher liegen auf dem Tisch.", "ext.which", "zurückgegebenen"],
    ["dext.which", "das ___ Wasser (kochen — it's boiling now)", "gekochte", "ext.which", "kochende"],
    ["dext.which", "die ___ Tür (schließen — someone has closed it)", "schließende", "ext.which", "geschlossene"],
  ];
  cases.forEach(([set, key, typed, rule, word]) => {
    const s = CX.sets[set], it = s && s.items.find(x => x.q === key || (x.a || [])[0] === key), r = it && C.cxCheck(it, typed, C.cxSection(s.sec));
    ok(r && !r.ok && r.rule === rule && String(r.msg || "").toLowerCase().includes(word.toLowerCase()), `diagnosis: "${typed}" → ${rule}, «${word}» (got ${r ? r.rule + ": " + r.msg : "no such item in " + set})`);
  });
  // what these detectors find is the grammar — never "almost, check the spelling"
  [["d26.1", "Die Kinder sagen, sie ___ müde. (sein)", "sind"], ["d26.20", "Er kommt gern mit.", "Er hätte gern mitgekommen."], ["d21.1", "Du ___ bestimmt viele Fotos gemacht haben.", "wird"], ["dpfx.pf", "Wir sind im Mai ___. (umziehen)", "umzogen"], ["dext.which", "das ___ Wasser (kochen — it's boiling now)", "gekochte"]].forEach(([set, key, typed]) => {
    const s = CX.sets[set], it = s.items.find(x => x.q === key || (x.a || [])[0] === key), r = it && C.cxCheck(it, typed, C.cxSection(s.sec));
    ok(r && !r.ok && !r.near, `"${typed}": the grammar — a mistake, not almost`);
  });
  // the bonus: every lesson built, after everything else, never paced to the date
  const bonus = CX.sections.filter(s => s.prio === "C");
  ok(bonus.length === 6 && bonus.every(s => s.stage === 4 && s.ses === 9 && (s.built || s.verb)), `the six post-B1 lessons are built (${bonus.filter(s => s.built || s.verb).map(s => s.id)})`);
  // every exercise of the book has its status: mirrored, generated or skipped with a reason — none planned, none left
  {
    const all = Object.values(blueprint).flatMap(c => c.exercises), st = all.map(e => C.cxCovOf(e.id).st);
    ok(all.length === 445 && st.every(x => ["mirrored", "generated", "skipped"].includes(x)), `coverage 100 %: ${st.filter(x => x !== "planned" && x !== "none").length} of ${all.length} exercises covered`);
  }
}

// ── what the course says (course-de.js cxSayAll / cxQuizSayText) ──
// Said once a question is answered and recorded by the voice pack
// (tools/audio/runtime.mjs): only whole, clean German — no gap, no cue in
// brackets, no arrow, no English instruction.
{
  const clean = t => !/___|→|[()[\]{}<>=\/]|\*/.test(t) && !C.cxEnglish(t) && t === t.trim() && !/\s[.,!?]/.test(t);
  let n = 0;
  Object.values(CX.sets).forEach(set => C.cxSayItems(set).forEach(it => C.cxSayAll(it, set).forEach(t => { n++; ok(clean(t), `${set.id}: says clean German «${t}»`); })));
  // every sheet's quiz, the course's and the verb track's (its fixed questions; the ones
  // made from your verbs say the verb track's own form)
  [...Object.values(CX.sheets), ...(C.GS_SHEETS || [])].forEach(sh => (sh.quiz || []).filter(Q => !Q.g).forEach(Q => { const t = C.cxQuizSayText(Q); if (t) { n++; ok(clean(t) && C.cxGermanish(t), `${sh.id}: its quiz says clean German «${t}»`); } }));
  // an English option is never said (it would be read with the German voice)
  ["mixed", "oy", "soft, as in huge", "neither — same time, different habit"].forEach(o => ok(C.cxQuizSayText({ k: "pick", q: "Which?", o: [o], a: 0 }) === "", `an English option says nothing («${o}»)`));
  ok(C.cxQuizSayText({ k: "pick", q: "Which?", o: ["Advice: An deiner Stelle würde ich warten."], a: 0 }) === "An deiner Stelle würde ich warten.", "an English label before a sentence is left out");
  // a production item always has something to say once answered
  Object.values(CX.sets).forEach(set => (set.items || []).forEach(it => { const k = C.cxItemKind(set, it); if (["transform", "compose", "translate", "answer", "respond"].includes(k)) ok(!!C.cxSayText(it, set), `${set.id}: «${it.q || (it.w || []).join(" ")}» says its answer`); }));
  ok(n > 5000, `the course says ${n} texts`);
}

// ── in English (js/course/en.js) ──
// Every right sentence a drill or a sheet quiz shows once answered comes
// with its English: a new item without one fails here (tools/course/en.mjs
// lists the missing ones and merges them in).
{
  const { enTexts } = await import("./en.mjs");
  const texts = enTexts(C), missing = texts.filter(t => !C.cxEnOf(t));
  ok(!missing.length, `every answered sentence has its English (${missing.length} missing: ${missing.slice(0, 5).map(t => `«${t}»`).join(" ")} — node tools/course/en.mjs)`);
  ok(Object.values(C.CX_EN).every(e => typeof e === "string" && e.trim() && !/^\s|\s$/.test(e)), "every English line is plain text, trimmed");
  // a verb form the engine makes shows its verb's meaning
  const gen = Object.values(CX.sets).find(s => s.gen), it = gen && C.cxSayItems(gen)[0];
  ok(it && /^\S+ · \S/.test(C.cxItemEn(it, gen)), `a generated verb form shows its meaning («${it && C.cxItemEn(it, gen)}»)`);
  // an alternative answer shows the English of the item (they mean the same)
  const alt = Object.values(CX.sets).flatMap(s => (s.items || []).map(i => [s, i])).find(([s, i]) => C.cxItemKind(s, i) === "transform" && (i.a || []).length > 1);
  ok(alt && C.cxItemEn(alt[1], alt[0], alt[1].a[1]) === C.cxItemEn(alt[1], alt[0]), "an alternative answer shows the item's English");
}

// ── a verb form slip names the form, not an unrelated rule ──
{
  const set = CX.sets["d13.3"], sec = C.cxSection(set.sec);
  const r = C.cxCheck(set.items[0], "Du wohnt in Basel.", sec);
  ok(!r.ok && r.verb && /wohnst/.test(r.msg), `du wohnt → the verb form is named («${r.msg}»)`);
  const r2 = C.cxCheck(set.items[5], "Ihr bestellst eine Pizza.", sec);
  ok(r2.verb && /bestellt/.test(r2.msg), `ihr bestellst → the verb, never an adjective ending («${r2.msg}»)`);
  const r3 = C.cxCheck(set.items[0], "Dich wohnst in Basel.", sec);
  ok(!r3.verb, "a wrong pronoun is still the pronoun's mistake");
}

// ── no book text ──
// The rule: no book text in the repo — our sheets, sentences and stories
// are our own. But the book doesn't own the German language: a simple,
// short everyday sentence (four words or fewer — Wer ist das? · Es wird
// kalt. · Kannst du mir helfen?) is anyone's, and is fine even if the book
// happens to use it too. From five words on, a sentence the book has is
// flagged and rephrased.
const BOOK_MIN_WORDS = 5;
if (process.env.BOOK) {
  const dir = process.env.BOOK;
  const book = fs.readdirSync(dir).filter(f => f.endsWith(".txt")).map(f => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
  const sentences = new Set(book.split(/(?<=[.!?])\s+|\n/).map(s => C.cxLoose(s.replace(/^\s*\d+\.\s*/, ""))).filter(s => s.split(" ").length >= 3));
  const ours = [];
  Object.values(CX.sets).forEach(set => (set.items || []).forEach(it => [it.q, ...(it.a || []), ...(it.model || [])].forEach(s => s && ours.push([set.id, s]))));
  (CX.journal || []).forEach(p => (p.help || []).forEach(h => ours.push([p.id, h])));
  Object.values(CX.sheets).forEach(sh => [...sh.ex.map(e => e[0]), ...sh.quiz.flatMap(q => [q.q, ...(q.o || [])])].forEach(s => ours.push([sh.id, String(s)])));
  // the whole sentences inside a sheet's rules, why, trap, table and lines, and the items' notes
  // (a grammar term — "was für ein" — is no sentence: only what ends in . ! ?)
  const sentencesOf = t => String(t || "").replace(/\*\*|~~|\{\{|\}\}|\(\(|\)\)|\[\[|\]\]/g, "").split(/(?<=[.!?])\s+|\s[·—→]\s|:\s/).map(x => x.replace(/^[·—→\s]+/, "").trim()).filter(x => /[.!?]$/.test(x));
  Object.values(CX.sheets).forEach(sh => [...(sh.rules || []), sh.why, sh.trap, ...((sh.table || {}).rows || []).flat(), ...(sh.lines || []).flat()].forEach(t => sentencesOf(t).forEach(s => ours.push([sh.id, s]))));
  Object.values(CX.sets).forEach(set => (set.items || []).forEach(it => sentencesOf(it.note).forEach(s => ours.push([set.id, s]))));
  let n = 0;
  ours.forEach(([where, s]) => {
    const k = C.cxLoose(s.replace(/\*\*|\(→[^)]*\)/g, ""));
    if (k.split(" ").length < BOOK_MIN_WORDS) return; // short and simple: anyone's German
    n++;
    ok(!sentences.has(k), `${where}: "${s}" is our own (not a sentence of the book)`);
  });
  console.log(`  (${n} of our sentences compared with ${sentences.size} of the book's)`);
}

if (bad.length) bad.slice(0, 60).forEach(m => console.log("✗ " + m));
console.log(`course: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
