// The French course's rules without a browser — `node tools/course/t-unit.mjs --lang fr`
// (t-unit.mjs hands over to this file; the German tests stay as they are).
//   • the French checker: tolerance (accents, apostrophes, spaces, capitals,
//     hyphens), elision misses, the à / a choice, the question forms, a time
//     phrase at the start or the end, ne … pas and pronoun placement, spoken
//     French (ne dropped)
//   • the verb bridge (vf / gen against the French engine)
//   • sync of S.course in the French app's state
//   • the planner and the day with the French skeleton and the pilot
//   • the screens' Spanish (cxT) and what is said
import fs from "node:fs"; import vm from "node:vm";
import { loadCourse } from "../course/load.mjs";

let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) pass++; else { fail++; console.log("  ✗", m, x); } };
const J = JSON.stringify;

const C = loadCourse({ lang: "fr" });
const sec = C.cxSection("s0.neg");
const chk = (a, typed, extra = {}) => C.cxCheck({ q: "x", a: [].concat(a), r: ["neg.nepas"], ...extra }, typed, sec);

// ── the French side is on ──
ok(C.CX_FR && C.cxOn() && C.CX_LANG === "fr", "CXF loaded: the course is on in French");
ok(C.CX.sections.length >= 75 && C.CX.sections.filter(s => s.stage === 0).every(s => s.built), "the whole skeleton, Stage 0 built", C.CX.sections.filter(s => s.built).map(s => s.id));

// ── tokenizer ──
ok(J(C.cxToks("J'ai l'école aujourd'hui.")) === J(["j'", "ai", "l'", "ecole", "aujourd'", "hui"]) || J(C.cxToks("J'ai l'école aujourd'hui.")) === J(["j'", "ai", "l'", "ecole", "aujourd'hui"]), "apostrophes join: j' · ai, l' · école", J(C.cxToks("J'ai l'école aujourd'hui.")));
ok(J(C.cxToks("Viens-tu ?")) === J(["viens", "tu"]), "a hyphen splits the inversion", J(C.cxToks("Viens-tu ?")));
ok(J(C.cxToks("Il n'y a pas d'œufs.")) === J(["il", "n'", "y", "a", "pas", "d'", "oeufs"]), "œ → oe for the loose key", J(C.cxToks("Il n'y a pas d'œufs.")));

// ── tolerance ──
{
  let r = chk("Je n'ai pas de café.", "je n'ai pas de cafe");
  ok(r.ok && r.soft.includes("accent"), "a missing accent: right, a soft slip", J(r));
  r = chk("Je n'ai pas de café.", "Je n’ai pas de café");
  ok(r.ok && !r.soft.length, "a curly apostrophe: right, nothing to say", J(r));
  r = chk("Tu ne comprends pas ?", "Tu ne comprends pas?");
  ok(r.ok && !r.soft.length, "no space before ?: right", J(r));
  r = chk("Tu ne comprends pas?", "tu ne comprends pas ?");
  ok(r.ok && !r.soft.length, "a space before ?, no capital: right", J(r));
  r = chk("Je n'ai pas de voiture.", "je n ai pas de voiture");
  ok(r.ok && r.soft.includes("apostrophe"), "a missing apostrophe: right, a soft slip", J(r));
  r = chk("Viens-tu ce soir ?", "Viens tu ce soir ?", { fixed: true });
  ok(r.ok && r.soft.includes("hyphen"), "a missing hyphen: right, a soft slip", J(r));
  r = chk("Je ne parle pas anglais.", "Je ne parle pas Anglais.");
  ok(r.ok, "a capital mid-sentence isn't graded (French has none on languages, but it's no grammar)", J(r));
}

// ── accents that are grammar: the 1 / 2 choice (à / a, où / ou, là / la, du / dû, sur / sûr) ──
{
  const it = { q: "x", a: ["Il va à Paris."], r: ["neg.nepas"] };
  const ch = C.cxUmlautChoice(it, "Il va a Paris.");
  ok(ch && ch.right === "à" && (ch.others || [ch.other]).includes("a") && /acento/.test(ch.sub) && ch.ask === "¿Cuál?", "à typed as a: the 1 / 2 choice, in Spanish", J(ch));
  const ch2 = C.cxUmlautChoice({ q: "x", a: ["Tu habites où ?"], r: ["neg.nepas"] }, "Tu habites ou ?");
  ok(ch2 && ch2.right === "où", "où typed as ou: the choice", J(ch2));
  const ch3 = C.cxUmlautChoice({ q: "x", a: ["Je n'ai pas de café."], r: ["neg.nepas"] }, "Je n'ai pas de cafe.");
  ok(!ch3, "café typed as cafe: no choice (no other word)", J(ch3));
  const r = chk("Il a un chat.", "Il à un chat.");
  ok(!r.ok && /acento|accent/i.test(r.msg || ""), "an accent typed on the verb a (à): a mistake, said", J(r));
}

// ── elision ──
{
  let r = chk("J'ai faim.", "Je ai faim.");
  ok(!r.ok && !r.near && /apostrofa/.test(r.msg || ""), "je ai → j'ai: a miss, said in Spanish", J(r));
  r = chk("Il n'habite pas ici.", "Il ne habite pas ici.");
  ok(!r.ok && /n'/.test(r.msg || ""), "ne habite → n'habite: a miss", J(r));
  r = chk("Ce n'est pas loin.", "Ce ne est pas loin.");
  ok(!r.ok && /n'/.test(r.msg || ""), "ne est → n'est: a miss", J(r));
  r = chk("C'est l'école.", "C'est le école.");
  ok(!r.ok && /l'/.test(r.msg || ""), "le école → l'école: a miss", J(r));
}

// ── question forms: intonation · est-ce que · inversion ──
{
  const it = { q: "x", a: ["Tu parles français ?"], r: ["neg.nepas"] };
  ["Est-ce que tu parles français ?", "Parles-tu français ?", "Tu parles français ?"].forEach(t => ok(C.cxCheck(it, t, sec).ok, `the three forms: «${t}» right`));
  ok(!C.cxCheck(it, "Parles français tu ?", sec).ok, "the subject after the object: wrong");
  ok(!C.cxCheck(it, "Est-ce que parles-tu français ?", sec).ok, "est-ce que and inversion together: wrong");
  const it2 = { q: "x", a: ["Il y a du pain ?"], r: ["neg.nepas"] };
  ok(C.cxCheck(it2, "Est-ce qu'il y a du pain ?", sec).ok, "est-ce qu' before a vowel");
  ok(C.cxCheck(it2, "Y a-t-il du pain ?", sec).ok, "the inversion with -t-: Y a-t-il");
  const it3 = { q: "x", a: ["Elle parle anglais ?"], r: ["neg.nepas"] };
  ok(C.cxCheck(it3, "Parle-t-elle anglais ?", sec).ok, "parle-t-elle: -t- between two vowels");
  ok(!C.cxCheck({ q: "x", a: ["Je peux venir ?"], r: ["neg.nepas"] }, "Peux-je venir ?", sec).ok, "no inversion with je (Peux-je)");
  ok(!C.cxCheck({ ...it, fixed: true }, "Est-ce que tu parles français ?", sec).ok, "a fixed set: only its own form");
}

// ── a time phrase at the start or the end ──
{
  const it = { q: "x", a: ["Je travaille demain."], r: ["neg.nepas"] };
  ok(C.cxCheck(it, "Demain, je travaille.", sec).ok && C.cxCheck(it, "Demain je travaille.", sec).ok, "demain at the start (with or without its comma)");
  const it2 = { q: "x", a: ["Le samedi, je ne travaille pas."], r: ["neg.nepas"] };
  ok(C.cxCheck(it2, "Je ne travaille pas le samedi.", sec).ok, "le samedi at the end");
  ok(!C.cxCheck(it2, "Je ne travaille le samedi pas.", sec).ok, "pas after the time phrase: wrong");
  const it3 = { q: "x", a: ["Je pars la semaine prochaine."], r: ["neg.nepas"] };
  ok(C.cxCheck(it3, "La semaine prochaine, je pars.", sec).ok, "a two-word time phrase moves too");
}

// ── ne … pas and pronoun placement ──
{
  const it = { q: "x", a: ["Je ne le vois pas."], r: ["neg.nepas"] };
  ok(!C.cxCheck(it, "Je ne vois pas le.", sec).ok, "the pronoun goes before the verb: «ne vois pas le» wrong");
  ok(!C.cxCheck(it, "Je ne pas le vois.", sec).ok, "pas after the verb: «ne pas le vois» wrong");
  const it2 = { q: "x", a: ["Je veux le voir."], r: ["neg.nepas"] };
  ok(!C.cxCheck(it2, "Je le veux voir.", sec).ok, "with a modal, the pronoun goes before the infinitive");
  const it3 = { q: "x", a: ["Je ne l'ai pas vu."], r: ["neg.nepas"] };
  ok(C.cxCheck(it3, "je ne l ai pas vu", sec).ok && !C.cxCheck(it3, "Je n'ai pas le vu.", sec).ok, "passé composé: ne l'ai pas vu");
  const it4 = { q: "x", a: ["Donne-le-moi !"], r: ["neg.nepas"] };
  ok(C.cxCheck(it4, "donne le moi", sec).ok && !C.cxCheck(it4, "Me le donne !", sec).ok, "the affirmative imperative with its hyphens (left out: a soft slip)");
  const r = C.cxCheck(C.CX.sets["f5.2"].items[0], "Je ne pas parle allemand.", sec);
  ok(!r.ok && r.rule === "neg.nepas" && /pas/.test(r.msg), "«je ne pas parle»: where pas goes", J(r));
}

// ── spoken French: the ne dropped ──
{
  const r = C.cxCheck(C.CX.sets["f5.2"].items[0], "Je parle pas allemand.", sec);
  ok(r.ok && J(r.soft) === J(["spoken"]), "«je parle pas»: right at A1, with the note", J(r));
  const r2 = C.cxCheck(C.CX.sets["f5.3"].items[0], "J'ai pas de voiture.", sec);
  ok(r2.ok && r2.soft.includes("spoken"), "«j'ai pas de voiture»: right, with the note", J(r2));
  const r3 = C.cxCheck(C.CX.sets["f5.3"].items[0], "J'ai pas une voiture.", sec);
  ok(!r3.ok && r3.rule === "neg.pasde", "«j'ai pas une voiture»: still the pas de mistake", J(r3));
  // (ne pas + infinitive is a block: the drill that teaches it wants its ne)
  const inf = C.CX.sets["f5.5"].items.find(x => /ne pas \w+/.test(x.a[0]));
  const r4 = C.cxCheck(inf, inf.a[0].replace(/\bne pas\b/, "pas"), sec);
  ok(!r4.ok, `«${inf.a[0].replace(/\bne pas\b/, "pas")}»: ne pas + infinitive keeps its ne`, J(r4));
  ok(C.cxT("that's how it's said; written French keeps the ne") === "así se dice al hablar; por escrito lleva «ne»", "its note in Spanish");
}

// ── the pilot's typical mistakes ──
{
  const t = (set, i, typed, rule) => { const r = C.cxCheck(C.CX.sets[set].items[i], typed, sec); ok(!r.ok && r.rule === rule && !!r.msg, `«${typed}» → ${rule}`, J(r)); };
  t("f5.3", 0, "Je n'ai pas une voiture.", "neg.pasde");
  t("f5.3", 3, "Je ne bois pas du café le soir.", "neg.pasde");
  t("f5.6", 6, "Non, ce n'est pas de problème.", "neg.etre");
  t("f5.5", 0, "Ne fumer pas ici.", "neg.inf");
  t("f5.9", 2, "Je n'aime pas de viande.", "neg.pasde");
  t("f5.2", 2, "Nous n'habitons à Paris.", "neg.nepas");
  const near = C.cxCheck(C.CX.sets["f5.2"].items[5], "Le magasin n'ouvre pas le dimanshe.", sec);
  ok(!near.ok && near.near, "one letter off in an ordinary word: almost", J(near));
  const notNear = C.cxCheck(C.CX.sets["f5.4"].items[1], "des", sec);
  ok(!notNear.ok && !notNear.near, "a grammar word (de → des): a mistake, not almost", J(notNear));
}

// ── the verb bridge: generated forms and vf against the French engine ──
{
  const x = C.vxVerb("aller"), f = C.cxGenForm(x, "pr", "nous");
  ok(f && f.ans === "allons" && f.acc.includes("nous allons"), "gen: aller · présent · nous = allons (or nous allons)", J(f));
  const pc = C.cxGenForm(C.vxVerb("partir"), "pc", "elle");
  ok(pc && /est partie/.test(pc.acc.join("|")), "gen: partir · passé composé · elle = est partie", J(pc));
  const items = C.cxGenItems({ id: "ftest", sec: "s0.neg", t: "type", gen: { kind: "conj", verbs: ["être", "avoir"], tense: "pr" }, n: 10 }, 10);
  ok(items.length >= 8 && items.every(it => it.a.length && C.cxCheck(it, it.a[0]).ok), "a generated set: 8+ items, each answer passes", J(items.slice(0, 3).map(i => [i.q, i.a])));
  // (one draw of 10 out of 12 leaves out both je's about 1 time in 66: look
  // over 20 draws, so the check never depends on the dice)
  const jq = new Set();
  for (let d = 0; d < 20; d++) C.cxGenItems({ id: "ftest", sec: "s0.neg", t: "type", gen: { kind: "conj", verbs: ["être", "avoir"], tense: "pr" }, n: 10 }, 10).forEach(it => jq.add(it.q));
  ok([...jq].some(q => /j'/.test(q)) && ![...jq].some(q => /^je ___/.test(q)), "je · j' before a vowel (j'ai, j'aime)", J([...jq]));
  const ip = C.cxGenItems({ id: "ftest2", sec: "s0.neg", t: "type", gen: { kind: "conj", verbs: ["parler"], tense: "ip" }, n: 10 }, 10);
  ok(ip.length && ip.every(it => /tu|nous|vous/.test(it.q)), "the imperative asks tu · nous · vous", J(ip.map(i => i.q)));
  ok(C.CXF.genPersons("ip").join() === "tu,nous,vous", "imperative persons");
}

// ── sync: the French state merges like the German ──
{
  const src = fs.readFileSync(new URL("../../js/sync-merge.js", import.meta.url), "utf8");
  const ctx = {}; vm.createContext(ctx); vm.runInContext(src + "\n;this.mergeStates = mergeStates;", ctx);
  const web = { savedAt: 2000, words: { "cx_neg.pasde": { st: 2, lastAnsweredAt: 2000, correct: 3, wrong: 0 } },
    course: { v: 1, since: "2026-12-14", mins: 45, sec: { "s0.neg": { st: 3, sh: 100, ok: { "cxf.neg1": 100 }, at: "2026-12-14" } }, ds: { "f5.3": [5, 6, 3] }, rot: {}, qm: {}, day: "2026-12-14", dd: {}, dq: {} },
    writing: { "2026-12-14": [{ id: "w1", t: "Je n'ai pas de voiture." }] } };
  const phone = { savedAt: 3000, words: {}, course: { v: 1, since: "2026-12-15", mins: 60, sec: { "s0.neg": { st: 1, to: 50 } }, ds: { "f5.3": [2, 9, 1] }, rot: {}, qm: {}, day: "2026-12-15", dd: {}, dq: {} } };
  const m = ctx.mergeStates(phone, web, { localWins: true });
  ok(m.course.sec["s0.neg"].st === 3 && J(m.course.ds["f5.3"]) === J([5, 9, 3]) && m.words["cx_neg.pasde"].st === 2, "S.course and the rule items merge in the French state", J(m.course));
}

// ── planner and day with the French skeleton ──
const fresh = (extra = {}) => {
  C.S = { words: {}, verb: { sh: {} }, path: { deadline: "2027-08-15", newPerDay: 10 }, ...extra };
  C.__today = "2026-12-14";
  C.pathDeadlineOn = () => !!C.S.path.deadline;
  C.pathScan = () => ({ due: C.__due || 60 });
  C.vxSheetPassed = id => !!(C.S.verb.sh[id] > 0);
  C.migrateCourse();
};
C.getWS = (d, i) => C.S.words[d + "_" + i] || (C.S.words[d + "_" + i] = { correct: 0, wrong: 0 });
C.introduceWord = ws => { if (ws.st) return false; ws.st = 1; ws.lrn = 1; ws.dueAt = Date.now(); return true; };
C.scheduleStage = ws => { ws.dueAt = Date.now() + 864e5 * (ws.st || 1); };
C.applyCorrect = ws => { ws.correct++; const from = ws.st; if (ws.lrn) { ws.lrn = 0; C.scheduleStage(ws); return { events: ["confirmed"] }; } if (ws.dueAt <= Date.now()) { ws.st++; C.scheduleStage(ws); return { events: ["up"], from }; } return { events: [] }; };
C.applyWrong = ws => { ws.wrong++; ws.lrn = 1; ws.dueAt = Date.now(); return { events: ["dropped"] }; };
globalThis.__today = "2026-12-14";
{
  fresh();
  const P = C.cxPlanner();
  ok(P.left > 100 && P.left < 220, `sheets ahead: ${P.left} (the whole French course: estimates and the verb lessons)`);
  ok(["green", "amber", "red"].includes(P.status) && P.target === C.addDays("2027-08-15", -40), `15 Aug 2027 → all sheets by ${P.target}: ${P.status}`);
  const before = P.left;
  C.CX.byId["s0.verbs"].verb.forEach(id => { C.S.verb.sh[id] = 100; });
  ok(C.cxPlanner().left === before - C.CX.byId["s0.verbs"].verb.length && C.cxSecDone("s0.verbs"), "the passed French verb sheets count as done (their lesson too)");
  fresh();
  const parts = C.cxTodayParts().filter(p => p.part !== "write").map(p => p.part);
  ok(J(parts) === J(["testout", "sheet", "drill"]), "a first day in French: the pilot's test-out, sheet, drill", J(parts));
  C.cxPartBegin({ part: "testout", sec: "s0.neg" });
  C.cxTestoutResult("s0.neg", 5, 8);
  C.S.course.dd = { "new:s0.neg": 1 };
  C.cxSheetResult("cxf.neg1", 1, true, "path");
  ok(C.S.course.sec["s0.neg"].st === 2 && sec.rules.every(r => C.S.words["cx_" + r].st === 1), "sheet passed: the four rules introduced");
  const e = { set: "f5.3", i: 0, item: C.CX.sets["f5.3"].items[0] };
  const res = C.cxCheck(e.item, "Je n'ai pas une voiture.", sec);
  const mv = C.cxRecordAnswer(e, false, res);
  ok(mv.rule === "neg.pasde" && C.S.words["cx_neg.pasde"].lrn, "a wrong one goes to the rule it broke (pas de)", J(mv));
  C.cxDrillDone("s0.neg", 12, 14);
  ok(C.cxSecDone("s0.neg"), "the drill done: the pilot is done");
  C.cxPartDone({ part: "drill", sec: "s0.neg" });
  ok(!C.cxTodayParts().some(p => ["testout", "sheet", "drill"].includes(p.part)), "nothing else built: no new lesson");
}

// ── the screens' words ──
{
  ok(C.cxT("Course") === "Curso" && C.cxT("Practise") === "Practicar" && C.cxT("By chapter") === "Por tema", "cxT: Curso · Practicar · Por tema");
  ok(C.cxT("{0} of {1} lessons done", 1, 81) === "1 de 81 lecciones listas", "cxT fills its placeholders");
  ok(C.cxT("a string no one translated") === "a string no one translated", "an unknown string stays as it is");
  ok(C.CXF.exam.name === "DELF B1" && C.CXF.exam.mocks && C.CXF.exam.screen, "the exam: DELF B1, its screen and its mocks (Session 11)");
  ok(C.CX.stages[0].name === "Lo básico" && C.CX.chapters.t5 === "Negación", "the stages and themes in Spanish");
  ok(C.cxEnOf("Je n'ai pas de voiture.") === "No tengo carro.", "an answered sentence shows its Spanish");
  ok(C.cxSayClean("Il n' habite pas") === "Il n'habite pas", "said: an elided word joins the next");
  ok(C.cxEnglish("No tengo carro.") && !C.cxEnglish("Je n'ai pas de voiture."), "Spanish is never said with the French voice");
}

// ── Session 4 · Stage 0: right answers in their other natural forms ──
{
  const find = (set, key) => C.CX.sets[set].items.find(it => it.q === key || (it.w || []).join("/") === key);
  const right = [
    ["f2.6", "¿Tienes hijos?", "Est-ce que tu as des enfants ?"], ["f2.6", "¿Tienes hijos?", "As-tu des enfants?"],
    ["f3.6", "¿Habla usted español?", "Parlez-vous espagnol ?"], ["f4.5", "il/habiter/à Paris", "Habite-t-il à Paris ?"],
    ["f4.5", "ils/avoir/des enfants", "Est-ce qu'ils ont des enfants ?"], ["f4.6", "¿Él tiene hijos?", "A-t-il des enfants ?"],
    ["f6.6", "Los lunes trabajo.", "Je travaille le lundi."], ["f7.6", "Mañana voy con el doctor.", "Je vais chez le médecin demain."],
    ["f7.6", "Vamos a Francia en julio.", "En juillet, nous allons en France."], ["f9.3", "Mis amigos vienen hoy en la noche.", "Ce soir, mes amis viennent."],
    ["f9.3", "¿Puede usted repetir?", "Pouvez-vous répéter ?"], ["f3.11", "¿Hay leche?", "Y a-t-il du lait ?"],
    ["f2.13", "No como carne.", "Je mange pas de viande"], ["f6.4", "Tengo veintiún años.", "J'ai vingt-et-un ans"],
    ["f4.10", "Je m'appelle Ana. (comment)", "comment t'appelles tu"], ["f6.2", "70 = soixante-___", "soixante-dix"],
    ["fx.snd.2", "p___ (pan) — ¿ain o an?", "pain"],
  ];
  right.forEach(([s, k, t]) => { const it = find(s, k), r = it && C.cxCheck(it, t, C.cxSection(C.CX.sets[s].sec)); ok(r && r.ok, `right: «${t}» for «${k}»`, J(r)); });
  // a set that fixes the form keeps it
  const it = find("f4.2", "Vous avez l'heure."), r = C.cxCheck(it, "Est-ce que vous avez l'heure ?", C.cxSection("s0.q"));
  ok(!r.ok, "the inversion set wants the inversion");
}

// ── 🎧 items, the journal, the checkpoint ──
{
  const ear = Object.values(C.CX.sets).flatMap(s => (s.items || []).filter(i => i.ear).map(i => [s, i]));
  ok(ear.length >= 15 && ear.every(([s, i]) => C.cxSayText(i, s) === i.a[0]), `🎧 items say their answer (${ear.length})`);
  ok(["A1", "A2", "B1"].map(lv => C.cxJournalMin({ lv })).join() === "40,80,160" && C.cxJournalMin({ lv: "A1", min: 25 }) === 25, "the words a text asks: 40 · 80 · 160, or its own");
  fresh();
  const first = C.cxJournalPick();
  ok(first && first.lv === "A1" && !first.sec, "the first text: A1, one that needs no lesson", first && first.id);
  ok(!C.cxJournalPool("food", "A1").includes("w.notlike"), "a lesson's prompt waits for its lesson");
  C.S.course.sec["s0.neg"] = { st: 3 };
  ok(!C.cxSecDone("s0.neg") || C.cxJournalPool("food", "A1").includes("w.notlike"), "…and opens with it");
  const sx = C.cxSection("s0.recap");
  ok(sx.checkpoint && sx.checkpoint.n === 20 && sx.checkpoint.pass === 0.8, "the checkpoint: 20 questions, 80 %");
}

// ── right answers a learner really gives, and close ones that stay wrong ──
// (second reading of Stage 0, 22 Dec 2026: 24-hour times, everyday synonyms)
{
  const say = (set, q, typed) => {
    const st = C.CX.sets[set], it = st && st.items.find(x => x.q === q);
    return it ? C.cxCheck(it, typed, C.cxSection(st.sec)) : { ok: null };
  };
  for (const [set, q, typed] of [
    ["f6.6", "Son las dos.", "Il est quatorze heures."], ["f6.6", "El tren sale a las ocho.", "Le train part à vingt heures."],
    ["f6.6", "Los lunes trabajo.", "Tous les lundis, je travaille."], ["f4.6", "¿Está lejos?", "C'est loin d'ici ?"],
    ["f4.11", "¿Cuánto cuesta?", "Combien ça fait ?"], ["f3.6", "¿Dónde está la llave? Está en la mesa.", "Où est la clef ? Elle est sur la table."],
    ["f9.3", "Mis amigos vienen hoy en la noche.", "Mes copains viennent ce soir."]]) {
    const r = say(set, q, typed); ok(r.ok === true, `${set}: «${typed}» is right`, J(r));
  }
  for (const [set, q, typed] of [["f6.6", "Son las dos.", "Il est 2 heures."], ["f6.6", "Son las dos.", "Il est quatorze heure."], ["f6.6", "Son las dos.", "Il est douze heures."],
    ["f3.16", "Es la bicicleta de Marie.", "C'est le vélo à Marie."], ["f4.11", "¿Cuánto cuesta?", "Comment ça coûte ?"]]) {
    const r = say(set, q, typed); ok(r.ok === false, `${set}: «${typed}» is not`, J(r));
  }
// (a number in digits, in any lesson: refused, and told the words)
  const num = (typed, right) => (C.cxCheck({ q: "x", a: Array.isArray(right) ? right : [right], r: [] }, typed) || {}).msg || "";
  for (const [typed, right, words] of [
    ["Il est 2 heures.", "Il est deux heures.", "deux heures"], ["J'ai seulement 10 euros.", "J'ai seulement dix euros.", "dix"], ["J'ai 10€", "J'ai dix euros.", "dix"],
    ["J'en ai 3.", "J'en ai trois.", "trois"], ["Le train part à 18h.", "Le train part à dix-huit heures.", "dix-huit heures"], ["Il est 4h30", "Il est quatre heures et demie.", "quatre heures et demie"],
    ["Il est 2:45", "Il est trois heures moins le quart.", "trois heures moins le quart"], ["Il est 12h", "Il est midi.", "midi"], ["Elle a 21 ans.", "Elle a vingt et un ans.", "vingt et un"],
    ["Elle a 92 ans.", "Elle a quatre-vingt-douze ans.", "quatre-vingt-douze"], ["Ça coûte 280 euros.", "Ça coûte deux cent quatre-vingts euros.", "deux cent quatre-vingts"], ["J'ai 1 frère.", "J'ai un frère.", "un"],
    ["C'est le 1 mai.", "C'est le premier mai.", "premier"], ["C'est la 2e rue.", "C'est la deuxième rue.", "deuxième"], ["J'ai deux frères et 3 sœurs.", "J'ai deux frères et trois sœurs.", "trois"]]) {
    const m = num(typed, right); ok(m === `El número va con letras: **${words}**.`, `«${typed}» is told «${words}»`, m);
  }
  for (const [typed, right] of [["J'ai 3 amis.", "J'ai une maison."], ["C'est 5 juin.", "C'est le 5 juin."], ["Il est dix heure.", "Il est dix heures."], ["C'est 3.", "Elle est unie."]])
    ok(!/letras/.test(num(typed, right)), `«${typed}» for «${right}»: nothing said about digits`, num(typed, right));
  ok(C.cxCheck({ q: "x", a: ["C'est le cinq juin.", "C'est le 5 juin."], r: [] }, "C'est le 5 juin").ok === true, "digits stay right where the answer accepts them");
  // every answer of the course with a number in words, typed with digits instead: always told (or accepted)
  {
    let n = 0; const bad = [];
    const W = { deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, quinze: 15, vingt: 20, trente: 30, cent: 100 };
    for (const st of Object.values(C.CX.sets)) for (const it of st.items || []) for (const a of it.a || []) {
      if (/^(order|pick|tiles)$/.test(it.k || st.t) || !/\s/.test(a)) continue;
      const m = a.match(/(?<![\p{L}'-])(deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|quinze|vingt|trente|cent)(?= (?!et |cent|mille|heures?)\p{L})/u);
      if (!m) continue;
      const r = C.cxCheck(it, a.replace(m[0], W[m[0]]), C.cxSection(st.sec)); n++;
      if (!r.ok && !/letras/.test(r.msg || "")) bad.push(`${st.id}: ${a} → ${r.msg || "-"}`);
    }
    ok(n > 20 && !bad.length, `a number typed in digits is explained in every lesson (${n} answers)`, bad.slice(0, 8).join(" | "));
  }
    ok(/letras/.test(say("f6.6", "Son las dos.", "Il est 2 heures.").msg || J(say("f6.6", "Son las dos.", "Il est 2 heures."))), "a number in digits: told to write it out");
  ok(C.cxMockName("2026-12-a") === "mediados de diciembre" && C.cxMockName("2026-12-b") === "fin de diciembre", "a mock's name in Spanish", C.cxMockName("2026-12-b"));
}

// ── Session 5 · Stage 1A: right answers in their other natural forms, and close ones that stay wrong ──
{
  const say = (set, q, typed) => { const st = C.CX.sets[set], it = st && st.items.find(x => x.q === q); return it ? C.cxCheck(it, typed, C.cxSection(st.sec)) : { ok: null }; };
  for (const [set, q, typed] of [
    ["f12.6", "Mañana trabajo en la casa.", "Je travaille à la maison demain."],
    ["f12.6", "Dormí bien.", "j'ai bien dormi"],
    ["f12.6", "Ayer trabajé mucho.", "J'ai beaucoup travaillé hier."],
    ["f12.6", "¿Ya comiste?", "As-tu déjà mangé ?"],
    ["f12.6", "¿Ya comiste?", "Est-ce que tu as déjà mangé ?"],
    ["f12.6", "Siempre tomamos el metro.", "On prend toujours le métro."],
    ["fn5.12", "Nunca fumo.", "Je fume jamais."],
    ["fn5.12", "Nadie llamó.", "Personne n'a appelé."],
    ["fn5.12", "No vimos a nadie.", "On n'a vu personne."],
    ["fn5.12", "Solo tengo diez euros.", "J'ai seulement dix euros."],
    ["f19.4", "De nada. (a una señora)", "De rien, madame."],
    ["f19.4", "¡Con mucho gusto! (te invitan a cenar)", "Volontiers !"],
    ["f9.7", "Fui al cine.", "Je suis allée au cinéma."],
    ["f9.7", "¿Qué hiciste ayer?", "Qu'as-tu fait hier ?"],
    ["f9.7", "¿Cómo te llamas?", "Comment t'appelles-tu ?"],
    ["f9.7", "Vimos una buena película.", "On a vu un bon film."],
    ["f8.6", "No lo veo.", "Je le vois pas."],
    ["f8.6", "¿Puedes ayudarla?", "Est-ce que tu peux l'aider ?"],
    ["f8.6", "¿Puedes ayudarla?", "Peux-tu l'aider ?"],
    ["f8.6", "Quiero verlo. (a él)", "Je voudrais le voir."],
    ["f8.13", "¿Me oyes?", "Est-ce que tu m'entends ?"],
    ["f8.13", "¿Me oyes?", "M'entends-tu ?"],
    ["f8.13", "Le hablé ayer. (a él)", "Hier, je lui ai parlé."],
    ["f8.18", "¿Le contestaste a Marie?", "As-tu répondu à Marie ?"],
    ["f8.18", "Llamo a mis papás los domingos.", "Le dimanche, j'appelle mes parents."],
    ["f8.22", "Lo veo mañana. (a mi hermano)", "Demain, je le vois."],
    ["f8.22", "No le contesto. (a ella)", "Je lui réponds pas."],
    ["f8.29", "¿París? Nunca he ido.", "Paris ? Je n'y suis jamais allée."],
    ["f8.29", "¡Vamos!", "Allons-y !"],
    ["f8.27", "Tu vas au marché ? (oui)", "Oui j'y vais"],
    ["f4.18", "¿Qué comes?", "Que manges-tu ?"],
    ["f4.18", "¿Con quién vives?", "Avec qui vis-tu ?"],
    ["f4.18", "¿Qué es eso?", "C'est quoi ça ?"],
    ["f4.18", "¿Qué idiomas hablas?", "Quelles langues parles-tu ?"],
    ["f4.18", "¿Qué pasa?", "Qu'est-ce qu'il se passe ?"],
    ["f8.29", "¿El mercado? Voy los sábados.", "Le marché ? J'y vais tous les samedis."],
    // (Session 5 audit, 22 Dec 2026)
    ["f8.29", "¿El mercado? Voy los sábados.", "Le marché ? Le samedi, j'y vais."],
    ["f8.29", "¿Pan? Sí, quiero.", "Du pain ? Oui, je veux bien."],
    ["f8.5", "Tu connais Marie ? (oui)", "Oui, je la connais bien."],
    ["f8.22", "Le hablo todos los días. (a mi hermana)", "Tous les jours, je lui parle."],
  ]) { const x = say(set, q, typed); ok(x.ok === true, `${set}: «${typed}» is right`, J(x)); }
  for (const [set, q, typed] of [
    ["fx.cod.1", "La voiture ? Paul ___ vend.", "le"],
    ["f8.8", "Tu écris à tes parents ? — Oui, je ___ écris.", "lui"],
    ["f8.29", "¿Hermanos? Tengo tres.", "Des frères ? J'en trois ai."],
    ["f8.18", "Te extraño.", "Je te manque."],
    ["f9.7", "Tomé el tren.", "J'ai prendu le train."],
    ["f19.4", "Yo tampoco.", "Moi aussi non."],
    ["fn5.12", "No vimos a nadie.", "Nous n'avons pas vu personne."],
    ["f12.6", "Todavía no termino.", "Je n'ai pas fini encore."],
    ["f4.18", "¿A quién buscas?", "À qui tu cherches ?"],
    ["f4.18", "¿Qué idiomas hablas?", "Quels langues tu parles ?"],
    // (a question with tu is answered with te; «je veux» alone is unfinished)
    ["f8.11", "Tu me comprends ? (oui)", "Oui, je vous comprends."],
    ["f8.29", "¿Pan? Sí, quiero.", "Du pain ? Oui, je veux."],
  ]) { const x = say(set, q, typed); ok(x.ok === false, `${set}: «${typed}» is not`, J(x)); }
  // the ten lessons are all built, and a day of drills on one-sheet progress ends in production
  for (const id of ["s1.order", "s1.neg2", "s1.resp", "s1.pc", "s1.cod", "s1.coi", "s1.verbcod", "s1.codcoi", "s1.yen", "s1.quel"]) {
    const sets = Object.values(C.CX.sets).filter(s => s.sec === id);
    ok(sets.length >= 7 && sets.filter(s => s.end).length >= 2, `${id}: ${sets.length} sets, production at the end`);
  }
}

// ── Session 6 · Stage 1B: right answers in their other natural forms, and close ones that stay wrong ──
{
  const say = (set, q, typed) => { const st = C.CX.sets[set], it = st && st.items.find(x => (x.q || (x.w || []).join(" ")) === q); return it ? C.cxCheck(it, typed, C.cxSection(st.sec)) : { ok: null }; };
  for (const [set, q, typed] of [
    ["f10.6", "Hay un café enfrente de la iglesia.", "En face de l'eglise il y a un cafe"],
    ["f10.6", "Las llaves están en mi bolsa.", "Mes clés sont dans mon sac."],
    ["f10.6", "Te espero delante del museo.", "Je t'attends devant le musée"],
    ["f10.6", "Vivo cerca del centro.", "J'habite près du centre-ville."],
    ["f10.4", "Vous habitez où ? (loin de / le centre)", "On habite loin du centre."],
    ["f10.4", "Où est ton téléphone ? (sur / la table)", "Il est sur la table"],
    ["f10.10", "Vivo en Lyon desde hace dos años.", "Ça fait deux ans que j'habite à Lyon."],
    ["f10.10", "Vivo en Lyon desde hace dos años.", "Depuis deux ans, j'habite à Lyon."],
    ["f10.10", "Llevo una hora esperando.", "Il y a une heure que j'attends."],
    ["f10.10", "Regreso en diez minutos.", "Dans dix minutes, je reviens."],
    ["f10.10", "Me voy a México por tres semanas.", "Je vais trois semaines au Mexique."],
    ["f10.10", "Está enferma desde el lunes.", "Depuis lundi, elle est malade."],
    ["f10.10", "Leí el libro en una semana.", "J'ai lu ce livre en une semaine."],
    ["f11.6", "Creo que tienes razón.", "Je crois que tu as raison."],
    ["f11.6", "Creo que tienes razón.", "Je pense que vous avez raison."],
    ["f11.6", "Si llueve, nos quedamos en la casa.", "S'il pleut, on reste chez nous."],
    ["f11.6", "Es tarde, así que me voy.", "Il est tard, donc je m'en vais."],
    ["f11.6", "¿Quieres té o café?", "Est-ce que tu veux du thé ou du café ?"],
    ["f11.6", "No duermo por el ruido.", "Je dors pas à cause du bruit."],
    ["f11.6", "No es lunes, sino martes.", "Ce n'est pas lundi mais mardi."],
    ["f11.4", "Pourquoi vous restez à la maison ? (la pluie)", "À cause de la pluie."],
    ["f11.2", "Il a le temps. Il vient avec nous. (si)", "Il vient avec nous s'il a le temps."],
    ["f9.14", "Tengo que trabajar mañana.", "Demain, je dois travailler."],
    ["f9.14", "No puedo ir.", "Je peux pas venir."],
    ["f9.14", "¿Me puedes ayudar?", "Est-ce que tu peux m'aider ?"],
    ["f9.14", "¿Me puedes ayudar?", "Peux-tu m'aider ?"],
    ["f9.14", "¿Me puedes ayudar?", "Vous pouvez m'aider ?"],
    ["f9.14", "¿Se puede pagar con tarjeta?", "Est-ce qu'on peut payer par carte ?"],
    ["f9.14", "Hay que reservar.", "On doit réserver."],
    ["f9.14", "No contesta: seguro está dormido.", "Il ne répond pas : il dort sûrement."],
    ["f9.12", "Tu veux voir ce film ? (oui)", "Oui, je veux bien."],
    ["f9.12", "Ils veulent parler à la directrice ? (oui)", "Oui, ils veulent lui parler."],
    ["f9.13", "on devoir y aller", "On doit y aller."],
    ["f9.19", "¿Conoces París?", "Est-ce que tu connais Paris ?"],
    ["f9.19", "¿Conoces París?", "Connais-tu Paris ?"],
    ["f9.19", "¿Sabes cocinar?", "Sais-tu cuisiner ?"],
    ["f9.19", "Ya lo sé.", "Je le sais."],
    ["f9.19", "No sé dónde está.", "Je sais pas où il est."],
    ["f9.19", "¿Conoce un buen hotel? (de usted)", "Est-ce que vous connaissez un bon hôtel ?"],
    ["f9.18", "Tu connais mes parents ? (oui)", "Oui, je les connais bien."],
    ["f9.26", "Me lavo los dientes.", "Je me lave les dents."],
    ["f9.26", "Nos levantamos temprano.", "On se lève tôt."],
    ["f9.26", "Se casó con una francesa.", "Il s'est marié avec une Française."],
    ["f9.26", "Tienes que descansar.", "Il faut que tu te reposes."],
    ["f9.26", "Nos llevamos bien.", "On s'entend bien."],
    ["f9.26", "¿Te acuerdas de mí?", "Est-ce que tu te souviens de moi ?"],
    ["f9.26", "Ella se equivocó de camión.", "Elle s'est trompée d'autobus."],
    ["f9.24", "Tu t'es lavé les mains ? (oui)", "Oui, je me suis lavé les mains."],
    ["f9.23", "Les enfants ne s'amusent pas.", "Les enfants se sont pas amusés."],
    ["f9.30", "Antes vivía en México.", "Avant, je vivais au Mexique."],
    ["f9.30", "Cuando era niño, jugaba en la calle.", "Je jouais dans la rue quand j'étais petit."],
    ["f9.30", "Los domingos comíamos con mi abuela.", "On mangeait chez ma grand-mère le dimanche."],
    ["f9.30", "Había mucha gente.", "Il y avait beaucoup de monde."],
    ["f9.34", "Llovía cuando salí.", "Quand je suis sorti, il pleuvait."],
    ["f9.34", "Cuando era niña, vivía en Puebla.", "Quand j'étais petite j'habitais à Puebla"],
    ["f9.34", "Estaba cansado, así que me quedé en la casa.", "J'étais fatigué, alors je suis resté à la maison."],
    ["f9.34", "¿Qué estabas haciendo?", "Que faisais-tu ?"],
    ["f9.34", "¿Qué estabas haciendo?", "Qu'est-ce que vous faisiez ?"],
    ["f9.34", "Todavía no he comido.", "J'ai pas encore mangé."],
    ["f9.34", "Estaba leyendo cuando llegaste.", "Quand tu es arrivé, je lisais."],
    ["f9.34", "Antes íbamos al mar cada verano.", "Avant, on allait à la mer tous les étés."],
    ["f9.34", "Antes íbamos al mar cada verano.", "Avant, on allait chaque été à la mer."],
    ["f9.33", "Il pleut. Je prends un taxi.", "il pleuvait, j'ai pris un taxi"],
    ["fx.pci.5", "Tu as vécu combien de temps à Paris ? (2 años)", "J'ai vécu deux ans à Paris."],
    ["fx.pci.5", "Pourquoi tu n'es pas venu ? (être malade)", "Parce que j'étais malade."],
    ["f10.17", "Necesito un doctor.", "Il me faut un docteur."],
    ["f10.17", "Depende del clima.", "Ça dépend de la météo."],
    ["f10.17", "Tengo ganas de dormir.", "J'ai envie de dormir."],
    ["f10.17", "Sueño con una casa en el campo.", "Je rêve d'une maison à la campagne"],
    ["f10.17", "Mi hermana juega tenis.", "Ma soeur joue au tennis."],
    ["f10.15", "Tu te souviens de Paul ? (oui)", "Oui, je me souviens de lui."],
    ["f10.15", "Vous avez besoin d'argent ? (non)", "Non, on n'a pas besoin d'argent."],
    ["f10.15", "Tu penses à quoi ? (les vacances)", "Je pense aux vacances."],
  ]) { const x = say(set, q, typed); ok(x.ok === true, `${set}: «${typed}» is right`, J(x)); }
  for (const [set, q, typed] of [
    ["f10.6", "La farmacia está al lado del cine.", "La pharmacie est à côté de cinéma."],
    ["f10.6", "Los niños juegan en la calle.", "Les enfants jouent sur la rue."],
    ["f10.10", "Vivo en Lyon desde hace dos años.", "J'ai habité à Lyon depuis deux ans."],
    ["f10.10", "Regreso en diez minutos.", "Je reviens en dix minutes."],
    ["f10.10", "Llegué hace tres días.", "Je suis arrivé ça fait trois jours."],
    ["f11.6", "Si ella quiere, vamos al cine.", "S'elle veut, on va au cinéma."],
    ["f11.6", "No duermo por el ruido.", "Je ne dors pas parce que le bruit."],
    ["f9.14", "Lo quiero comprar.", "Je veux acheter le."],
    ["f9.14", "Quisiera un café, por favor.", "Je voulais un café, s'il vous plaît."],
    ["f9.19", "Conozco a tu hermana.", "Je sais ta sœur."],
    ["f9.19", "¿Sabes cocinar?", "Tu peux cuisiner ?"],
    ["f9.26", "Me quedo en la casa.", "Je me reste à la maison."],
    ["f9.26", "Tienes que descansar.", "Tu dois reposer."],
    ["f9.26", "Nos llevamos bien.", "On entend bien."],
    ["f9.30", "Estábamos cansados.", "Nous avons été fatigués."],
    ["f9.30", "Ellos tenían un perro.", "Ils avait un chien."],
    ["f9.34", "Viví dos años en Francia.", "J'habitais deux ans en France."],
    ["f9.34", "Estaba leyendo cuando llegaste.", "J'étais lisant quand tu es arrivé."],
    ["f9.34", "Llovía cuando salí.", "Il pleuvait quand je sortais."],
    ["f10.17", "Toco el piano.", "Je joue au piano."],
    ["f10.17", "Hablamos de la película.", "On parle sur le film."],
    ["f10.17", "Ellos necesitan tiempo.", "Ils ont besoin de du temps."],
    ["f10.17", "Te necesito.", "Je te besoin."],
  ]) { const x = say(set, q, typed); ok(x.ok === false, `${set}: «${typed}» is not`, J(x)); }
  // the nine lessons are all built, production at the end
  for (const id of ["s1.prep", "s1.time", "s1.conj", "s1.modal", "s1.savoir", "s1.refl", "s1.im", "s1.pcim", "s1.verbprep"]) {
    const sets = Object.values(C.CX.sets).filter(s => s.sec === id);
    ok(sets.length >= 7 && sets.filter(s => s.end).length >= 2, `${id}: ${sets.length} sets, production at the end`);
  }
  // imparfait or passé composé: the verb log learns both from the contrast lesson
  const it = Object.values(C.CX.sets).filter(s => s.sec === "s1.pcim").flatMap(s => s.items || []).flatMap(x => x.vf || []);
  const n = t => it.filter(v => v[1] === t).length;
  ok(n("im") >= 20 && n("pc") >= 20, `s1.pcim: ${n("im")} imparfait, ${n("pc")} passé composé to the verb log`);
}

// ── Session 7 · Stage 1C: right answers in their other natural forms, and close ones that stay wrong ──
{
  const say = (set, q, typed) => { const st = C.CX.sets[set], it = st && st.items.find(x => (x.q || (x.w || []).join(" ")) === q); return it ? C.cxCheck(it, typed, C.cxSection(st.sec)) : { ok: null }; };
  for (const [set, q, typed] of [
    ["f9.38", "Mañana trabajaré en la casa.", "Demain je travaillerai à la maison"],
    ["f9.38", "¿Vendrás con nosotros?", "Est-ce que tu viendras avec nous ?"],
    ["f9.38", "¿Vendrás con nosotros?", "Viendras-tu avec nous ?"],
    ["f9.38", "Hará calor el domingo.", "Dimanche il fera chaud"],
    ["f9.38", "Te escribiré cuando llegue.", "Je t'écrirai quand j'arriverai"],
    ["fx.fu.4", "On se verra quand ? (mardi)", "Nous nous verrons mardi"],
    ["f9.42", "¿Me podría ayudar? (de usted)", "Est-ce que vous pourriez m'aider ?"],
    ["f9.42", "¿Me podría ayudar? (de usted)", "Pourriez-vous m'aider ?"],
    ["f9.42", "¿Me podría ayudar? (de usted)", "Pourriez-vous m'aider, s'il vous plaît ?"],
    ["f9.42", "Si tuviera dinero, compraría una casa.", "Si j'avais de l'argent j'achèterais une maison"],
    ["f12.13", "Soy más alto que mi papá.", "Je suis plus grand que mon papa"],
    ["f12.13", "Hoy me siento mejor.", "Aujourd'hui je me sens mieux."],
    ["f12.13", "París es la ciudad más grande de Francia.", "Paris est la ville la plus grande de France"],
    ["f12.13", "Hay más gente que ayer.", "Il y a plus de monde qu'hier."],
    ["f12.11", "Qui est plus grand, toi ou ton frère ? (mon frère)", "Mon frère est plus grand que moi."],
    ["f12.11", "Le métro est plus rapide que le bus ? (oui)", "Oui, le métro est plus rapide."],
    ["f12.18", "Habla más despacio, por favor. (a un amigo)", "Parle plus doucement, s'il te plaît."],
    ["f12.18", "De verdad me gusta esta canción.", "J'aime vraiment cette chanson"],
    ["f12.18", "Es una buena idea.", "C'est une bonne idee"],
    ["f12.18", "Por desgracia, estoy enfermo.", "Malheureusement je suis malade"],
    ["f12.18", "Por desgracia, estoy enfermo.", "Malheureusement, je suis malade."],
    ["fx.avb.5", "Tu as passé une bonne nuit ? (non / dormir / mauvais)", "Non, j'ai mal dormi cette nuit."],
    ["fx.avb.3", "C'est une conductrice prudente.", "Elle conduit prudemment"],
    ["f2.27", "Es un viejo amigo.", "C'est un vieil ami"],
    ["f2.27", "Ella tiene los ojos cafés.", "Elle a les yeux marron"],
    ["f2.27", "Quiero mi propio cuarto.", "Je veux ma propre chambre"],
    ["f2.27", "Mi hermana es muy trabajadora y muy seria.", "Ma sœur est très sérieuse et très travailleuse."],
    ["f2.25", "Quand est-ce que vous partez ? (el mes próximo)", "Le mois prochain, je pars."],
    ["f2.25", "Comment est ta sœur ? (grand, sportif)", "Elle est grande et sportive"],
    ["f13.6", "Olvidé comprar leche.", "J'ai oublié d'acheter le lait."],
    ["f13.6", "Voy a llamarte mañana.", "Je vais t'appeler demain"],
    ["f13.6", "Se fue sin pagar.", "Elle est partie sans payer"],
    ["f13.6", "Vine para ayudarte.", "Je suis venue pour t'aider"],
    ["f13.6", "Trabaja en lugar de descansar. (él)", "Il travaille au lieu de se reposer"],
    ["f13.6", "Tomo un café antes de trabajar.", "Je bois un café avant de travailler."],
    ["f13.6", "Después de comer, salimos a caminar.", "Après avoir mangé, nous sommes sortis nous promener."],
    ["f13.6", "Después de comer, salimos a caminar.", "Après avoir mangé, on est allés marcher."],
    ["f13.4", "Pourquoi est-ce que tu apprends le français ? (pour / travailler au Canada)", "Pour travailler au Canada."],
    ["f2.32", "Trabajo todos los sábados.", "Tous les samedis, je travaille."],
    ["f2.32", "Todo el mundo habla inglés aquí.", "Tout le monde parle anglais ici"],
    ["f2.32", "Llovió toda la tarde.", "Il a plu toute l'après-midi"],
    ["f2.32", "Compré unas cuantas manzanas.", "J'ai acheté quelques pommes"],
    ["f2.31", "Tu as compris la leçon ? (oui / todo)", "Oui, j'ai tout compris"],
    ["f2.31", "Tes amis sont venus ? (oui / todos)", "Oui, tout le monde est venu."],
    ["f2.31", "Vos filles ont une chambre ? (oui / cada una / su cuarto)", "Oui, chacune a sa chambre"],
    ["f8.34", "Escúchame.", "Écoute moi"],
    ["f8.34", "¿El boleto? Muéstramelo.", "Le billet ? Montre-le-moi !"],
    ["f8.34", "No te preocupes.", "T'inquiète pas."],
    ["f8.34", "No lo compres, es muy caro.", "Ne l'achète pas, c'est trop cher."],
    ["f8.34", "Tus llaves están en la mesa, tómalas.", "Tes clés sont sur la table : prends-les"],
    ["fx.ipn.5", "J'achète ces chaussures ? (oui)", "Oui, achète-les"],
    ["fx.ipn.5", "Je te donne la clé ? (oui)", "Oui, donne-la-moi"],
    ["fx.ipn.5", "Je vais chez le médecin ? (oui)", "Oui, vas-y !"],
    ["fx.ipn.5", "Je prends du dessert ? (oui)", "Oui, prends-en !"],
    ["f8.31", "Marie est triste : parle-___ !", "lui"],
    ["f12.17", "poliment elle a répondu", "Elle a poliment répondu."],
    ["f13.1", "J'essaie ___ arriver à l'heure.", "d'"],
    ["fx.cmp.3", "Le temps est ___ qu'hier. (peor)", "plus mauvais"],
  ]) { const x = say(set, q, typed); ok(x.ok === true, `${set}: «${typed}» is right`, J(x)); }
  for (const [set, q, typed] of [
    ["f9.38", "Te escribiré cuando llegue.", "Je t'écris quand j'arrive."],
    ["f9.38", "No podré venir el lunes.", "Je ne pourrais pas venir lundi."],
    ["f9.42", "Quisiera reservar una mesa para dos.", "Je voudrai réserver une table pour deux."],
    ["f9.42", "Si tuviera dinero, compraría una casa.", "Si j'avais de l'argent, j'achèterai une maison."],
    ["f12.13", "Mi café es mejor que el tuyo. (el tuyo = le tien)", "Mon café est meilleure que le tien."],
    ["f12.13", "Trabajo tanto como ella.", "Je travaille autant comme elle."],
    ["f12.13", "Ella corre tan rápido como tú.", "Elle court aussi rapide que toi."],
    ["f12.13", "París es la ciudad más grande de Francia.", "Paris est la plus grande ville en France."],
    ["f12.18", "Es una buena idea.", "C'est une bon idée."],
    ["f12.18", "Ellos se mudaron recientemente.", "Ils ont déménagé récamment."],
    ["f12.18", "Entendiste mal mi pregunta.", "Tu as compris mal ma question."],
    ["f2.27", "Tengo un departamento nuevo.", "J'ai un nouvelle appartement."],
    ["f2.27", "Mi exprofesora vive en Lyon.", "Mon ancien professeure habite à Lyon."],
    ["f2.27", "Quiero mi propio cuarto.", "Je veux ma chambre propre."],
    ["f2.27", "Es la última vez.", "C'est la fois dernière."],
    ["f13.6", "Decidimos no comprarlo.", "Nous n'avons pas décidé de l'acheter."],
    ["f13.6", "Tomo un café antes de trabajar.", "Je prends un café avant de le travail."],
    ["f13.6", "Empiezo a entender.", "Je commence comprendre."],
    ["f13.6", "Después de comer, salimos a caminar.", "Après avoir manger, nous sommes sortis marcher."],
    ["f2.32", "Todo el mundo habla inglés aquí.", "Tous le monde parle anglais ici."],
    ["f2.32", "Cada una de ellas tiene un perro.", "Chaque d'elles a un chien."],
    ["f2.32", "Vinieron todos. (ellos)", "Ils sont venus tous les."],
    ["f8.34", "¡Vamos! (allá)", "Allons !"],
    ["f8.34", "¿El boleto? Muéstramelo.", "Le billet ? Me le montre."],
    ["f8.34", "No te preocupes.", "Ne t'inquiète-toi pas."],
    ["f8.34", "Díganle que estoy aquí.", "Dites-lui je suis ici."],
  ]) { const x = say(set, q, typed); ok(x.ok === false, `${set}: «${typed}» is not`, J(x)); }
  // the eight lessons are all built, production at the end; the checkpoint waits for the rest of the stage
  for (const id of ["s1.fu", "s1.comp", "s1.adv", "s1.adj", "s1.inf", "s1.co", "s1.tout", "s1.impron"]) {
    const sets = Object.values(C.CX.sets).filter(s => s.sec === id);
    ok(sets.length >= 7 && sets.filter(s => s.end).length >= 2, `${id}: ${sets.length} sets, production at the end`);
  }
  // tu envoies → envoie ! (irregular, but its tu ends like -er)
  for (const [v, w] of [["envoyer", "envoie"], ["aller", "va"], ["ouvrir", "ouvre"], ["finir", "finis"]]) ok(C.vxForm(C.vxVerb(v), "ip", "tu").ans === w, `imperative of ${v}: ${w}`, J(C.vxForm(C.vxVerb(v), "ip", "tu")));
  const rc = C.cxSection("s1.recap");
  ok(rc && rc.built && rc.checkpoint && rc.checkpoint.n === 20 && rc.checkpoint.pass === 0.8, "s1.recap: the checkpoint, 20 questions, 80 %", J(rc && rc.checkpoint));
}

// ── Session 7 audit · what a wrong answer is told ──
// The message must speak about the slip you made, and compare it with the
// right answer you were closest to.
{
  const msg = (set, find, typed) => { const st = C.CX.sets[set], it = st.items.find(x => C.cxAnswers(x).some(a => a.includes(find))); return it ? C.cxCheck(it, typed, C.cxSection(st.sec)) : { msg: "(no item)", ok: null, right: "" }; };
  let x = msg("f2.27", "Quelle jolie", "Quelle joli journée !");
  ok(x.right === "Quelle jolie journée !" && /concordancia/.test(x.msg || ""), "the nearest right answer: jolie, not belle", J(x));
  x = msg("f9.42", "j'achèterais une maison", "Si j'avais de l'argent, j'achèterai une maison.");
  ok(/\*achèterai\*/.test(x.msg || ""), "a message quotes what you wrote with its accents", J(x));
  x = msg("f12.11", "moins loin", "C'est moin loin.");
  ok(x.ok === false && !/concordancia/.test(x.msg || ""), "«moin» is a slip, not an agreement", J(x));
  x = msg("f8.34", "clés sont sur la table", "Te clés sont sur la table, prends-les.");
  ok(x.ok === false && !/vuelve la/.test(x.msg || ""), "«te clés» is not the -s before y / en", J(x));
  x = msg("f8.32", "Manges-en", "Mange-en !");
  ok(/vuelve la \*\*-s\*\*/.test(x.msg || ""), "«Mange-en» is", J(x));
  ok(!C.CXF.elision(["je", "m'", "acheterais"], ["je", "m'", "acheterais"]) && !!C.CXF.elision(["je", "ai", "faim"], ["j'", "ai", "faim"]), "the elision message only where the full word stands before a vowel");
}

// ── Session 8 · Stage 2A: right answers in their other natural forms, and close ones that stay wrong ──
{
  const say = (set, q, typed) => { const st = C.CX.sets[set], it = st && st.items.find(x => (x.q || (x.w || []).join(" ")) === q); return it ? C.cxCheck(it, typed, C.cxSection(st.sec)) : { ok: null }; };
  for (const [set, q, typed] of [
    ["f14.6", "Tengo un hermano que vive en Canadá.", "J'ai un frère qui vit au Canada"],
    ["f14.6", "El día que llegué a Francia, nevaba.", "Il neigeait le jour où je suis arrivée en France"],
    ["f14.6", "Es el restaurante donde comemos los domingos.", "C'est le restaurant où on mange les dimanches"],
    ["f14.6", "¿Dónde está la llave que te di?", "Elle est où, la clé que je t'ai donnée ?"],
    ["f14.6", "¿Dónde está la llave que te di?", "Où est la clef que je t'ai donnée"],
    ["f14.13", "Dime lo que pasó.", "Dis-moi ce qui est arrivé"],
    ["f14.13", "Compré todo lo que necesitamos.", "J'ai acheté tout ce qu'il nous faut"],
    ["f14.13", "La chica con la que vivo es alemana.", "La fille avec qui j'habite est allemande"],
    ["f8.39", "¿El examen? Pienso en eso todos los días.", "J'y pense tous les jours"],
    ["f8.39", "¿De qué tienes miedo?", "Tu as peur de quoi ?"],
    ["f8.39", "¿Esa canción? Sí, me acuerdo.", "Oui, je m'en souviens."],
    ["f8.39", "¿Los boletos? Yo me encargo.", "C'est moi qui m'en occupe."],
    ["f8.44", "¿El libro? Se lo doy mañana. (a ella)", "Le livre ? Demain, je le lui donne."],
    ["f8.44", "¿Me lo puedes explicar?", "Est-ce que tu peux me l'expliquer ?"],
    ["f8.44", "¿Manzanas? Hay cuatro.", "Il y en a quatre"],
    ["fx.dpr.4", "Il y a encore du café ? (oui / un peu)", "Oui, il y en a encore"],
    ["fx.dpr.4", "Tu me prêtes ton stylo ? (oui)", "Bien sûr, je te le prête."],
    ["fx.dpr.4", "Le serveur vous a apporté l'addition ? (non)", "Non, il nous l'a pas apportée."],
    ["f15.3", "Tengo que irme.", "Il faut que j'y aille"],
    ["f15.3", "Tenemos que hacer la limpieza.", "Il faut qu'on fasse le ménage"],
    ["f15.3", "Quisiera que me escribieras.", "J'aimerais bien que tu m'écrives"],
    ["f15.10", "Espero que vengas el sábado.", "J'espère que samedi tu viendras"],
    ["f15.10", "Me da gusto que estés aquí. (dicho por una mujer)", "Je suis très contente que tu sois là"],
    ["f15.10", "Es posible que haga frío.", "Il se peut qu'il fasse froid"],
    ["f15.10", "Más vale que salgamos temprano.", "Il vaudrait mieux qu'on parte tôt"],
    ["f15.10", "¡Qué lástima que no puedas venir!", "Dommage que tu puisses pas venir !"],
    ["f15.10", "No creo que él lo sepa.", "Je crois pas qu'il le sache"],
    ["f11.13", "Aunque es tarde, no tengo sueño.", "Quoiqu'il soit tard, je n'ai pas sommeil"],
    ["f11.13", "Aunque es tarde, no tengo sueño.", "Même s'il est tard, je n'ai pas envie de dormir"],
    ["f11.13", "Come antes de que se enfríe. (la sopa)", "Mange avant qu'elle ne refroidisse"],
    ["f11.13", "Salió sin que nadie lo viera. (él)", "Il est sorti sans que personne ne le voie"],
    ["f11.13", "Salió sin que nadie lo viera. (él)", "Il est sorti sans que personne l'ait vu"],
    ["f11.13", "Espera aquí hasta que regrese yo.", "Attends-moi ici jusqu'à ce que je revienne"],
    ["f11.12", "les enfants ranger avant que leur père revenir", "Les enfants rangent avant que leur pere revienne"],
    ["f11.17", "Cuando llegues, te enseñaré la casa.", "Je te montrerai la maison quand tu seras là"],
    ["f11.17", "En cuanto termine, salgo.", "Dès que j'aurai terminé, je pars"],
    ["f11.17", "En cuanto puedas, mándame la dirección.", "Envoie-moi l'adresse dès que tu peux"],
    ["f11.17", "Si hace buen tiempo mañana, iremos a la playa.", "Demain, s'il fait beau, on ira à la plage"],
    ["f11.17", "¿Qué vas a hacer cuando seas grande?", "Tu feras quoi quand tu seras grande ?"],
    ["f4.23", "Dime qué pasó.", "Dis-moi ce qu'il s'est passé"],
    ["f4.23", "¿Me puede decir qué hora es?", "Pourriez-vous me dire quelle heure il est, s'il vous plaît ?"],
    ["f4.23", "¿Sabes dónde vive Marie?", "Sais-tu où Marie habite ?"],
    ["f4.23", "No sé qué hacen mis vecinos.", "Je ne sais pas ce que mes voisins font"],
    ["f4.22", "vous savoir où être la gare ?", "Vous savez où est la gare"],
    ["f17.6", "Al día siguiente, me llamó. (ella)", "Le jour suivant, elle m'a appelé"],
    ["f17.6", "Me preguntó qué hacía. (él a mí)", "Il m'a demandé ce que j'étais en train de faire"],
    ["f17.6", "Preguntaron si había un hotel cerca. (ellos)", "Ils ont demandé s'il y avait un hôtel à côté"],
    ["f17.4", "Hugo : « Je suis malade. » Qu'est-ce qu'il a dit ?", "Il m'a dit qu'il était malade"],
    ["f17.4", "Ton chef : « Ne soyez pas en retard ! » Qu'est-ce qu'il t'a dit ?", "Il m'a demandé de ne pas être en retard"],
  ]) { const x = say(set, q, typed); ok(x.ok === true, `${set}: «${typed}» is right`, J(x)); }
  for (const [set, q, typed] of [
    ["f14.6", "Tengo un hermano que vive en Canadá.", "J'ai un frère que vit au Canada."],
    ["f14.6", "Busco la calle donde está el museo.", "Je cherche la rue que est le musée."],
    ["f14.13", "Lo que me molesta es el ruido.", "Ce que me dérange, c'est le bruit."],
    ["f14.13", "Tengo un amigo cuyo papá es cocinero.", "J'ai un ami dont son père est cuisinier."],
    ["f14.13", "Es una pregunta en la que pienso seguido.", "C'est une question dont je pense souvent."],
    ["f8.39", "¿El examen? Pienso en eso todos los días.", "L'examen ? J'en pense tous les jours."],
    ["f8.39", "¿Paul? Hablamos de él ayer.", "Paul ? Nous en avons parlé hier."],
    ["f8.39", "¿Mis hermanas? Pienso mucho en ellas.", "Mes sœurs ? Je leur pense beaucoup."],
    ["f8.44", "¿Las llaves? Me las dio ayer. (él)", "Les clés ? Il les m'a données hier."],
    ["f8.44", "¿El secreto? No se lo digas. (a él)", "Le secret ? Ne dis-le-lui pas."],
    ["f15.3", "Quiero que vengas conmigo.", "Je veux que tu vienne avec moi."],
    ["f15.3", "Tienen que tener paciencia. (ustedes)", "Il faut que vous avez de la patience."],
    ["f15.10", "Espero que vengas el sábado.", "J'espère que tu viennes samedi."],
    ["f15.10", "Dudo que este restaurante sea bueno.", "Je doute que ce restaurant est bon."],
    ["f15.10", "Es posible que haga frío.", "Il est possible qu'il fera froid."],
    ["f11.13", "Salió sin decir nada. (él)", "Il est parti sans dire rien."],
    ["f11.13", "Desde que trabajo aquí, estoy contento.", "Depuis que je travaille ici, je sois content."],
    ["f11.13", "Salió sin que nadie lo viera. (él)", "Il est parti sans que personne le voit."],
    ["f11.17", "Cuando llegues, te enseñaré la casa.", "Quand tu arrives, je te montrerai la maison."],
    ["f11.17", "Si llegas tarde, llámame.", "Si tu arriveras en retard, appelle-moi."],
    ["f11.17", "Cuando estoy cansado, tomo café. (siempre)", "Quand je serai fatigué, je bois du café."],
    ["f4.23", "¿Sabes dónde vive Marie?", "Tu sais où est-ce que Marie habite ?"],
    ["f4.23", "No sé qué hacen mis vecinos.", "Je ne sais pas que font mes voisins."],
    ["f17.6", "Me dijo que estaba cansada.", "Elle m'a dit qu'elle est fatiguée."],
    ["f17.6", "Le dije que no viniera. (a él)", "Je lui ai dit de ne venir pas."],
    ["f17.6", "Dijeron que vendrían. (ellos)", "Ils ont dit qu'ils viendront."],
  ]) { const x = say(set, q, typed); ok(x.ok === false && !!x.msg, `${set}: «${typed}» is not, and is told why`, J(x)); }
  // «avant qu'il ne parte»: that ne is optional — leaving it out is no "spoken" slip
  const x = say("f11.12", "les enfants ranger avant que leur père revenir", "Les enfants rangent avant que leur pere revienne.");
  ok(x.soft && !x.soft.includes("spoken"), "«avant que … revienne» without the optional ne: no note about ne", J(x));
  // the ten lessons are built, production at the end; each rule is built or
  // produced at least twice (compose, answer, translate), not only recognised
  for (const id of ["s2.rel", "s2.relprep", "s2.yen", "s2.dpron", "s2.sj", "s2.sjuse", "s2.conj", "s2.quand", "s2.indq", "s2.disc"]) {
    const sets = Object.values(C.CX.sets).filter(s => s.sec === id), sec = C.cxSection(id);
    ok(sets.length >= 7 && sets.filter(s => s.end).length >= 2, `${id}: ${sets.length} sets, production at the end`);
    const made = sets.filter(s => ["answer", "compose", "translate"].includes(s.t)).flatMap(s => s.items);
    const thin = (sec.rules || []).filter(r => made.filter(it => it.r.includes(r)).length < 2);
    ok(!thin.length, `${id}: every rule is produced at least twice`, thin.join(" "));
  }
}

// ── Session 9 · Stage 2B: right answers in their other natural forms, and close ones that stay wrong ──
{
  const say = (set, q, typed) => { const st = C.CX.sets[set], it = st && st.items.find(x => (x.q || (x.w || []).join(" ")) === q); return it ? C.cxCheck(it, typed, C.cxSection(st.sec)) : { ok: null }; };
  for (const [set, q, typed] of [
    ["f9.46", "Cuando llegué, el tren ya había salido.", "Quand je suis arrivé, le train était déjà parti"],
    ["f9.46", "Cuando llegué, el tren ya había salido.", "Le train était déjà parti quand je suis arrivée."],
    ["f9.46", "Nunca había visto el mar. (yo)", "J'avais jamais vu la mer"],
    ["f9.46", "Estaba contenta porque había encontrado trabajo. (ella)", "Elle était contente parce qu'elle avait trouvé un emploi."],
    ["f9.46", "Estaba contenta porque había encontrado trabajo. (ella)", "Elle était heureuse parce qu'elle avait trouvé du travail"],
    ["f9.46", "Ese día me había levantado temprano.", "Je m'étais levée tôt ce jour-là."],
    ["f9.46", "¿Ya habías ido a París? (tú)", "Est-ce que tu étais déjà allé à Paris ?"],
    ["f9.46", "¿Ya habías ido a París? (tú)", "Étais-tu déjà allé à Paris ?"],
    ["f9.46", "Todavía no habíamos terminado.", "On avait pas encore fini."],
    ["f9.46", "Habíamos comido antes de salir.", "On avait mangé avant de sortir."],
    ["f16.6", "Si tuviera tiempo, iría contigo.", "J'irais avec toi si j'avais le temps."],
    ["f16.6", "Si tuviera tiempo, iría contigo.", "Si j'avais du temps, je t'accompagnerais."],
    ["f16.6", "Si quieres, te ayudo.", "Je t'aide si tu veux"],
    ["f16.6", "¿Qué harías si fueras presidente? (tú)", "Tu ferais quoi si tu étais président ?"],
    ["f16.6", "¿Qué harías si fueras presidente? (tú)", "Si tu étais président, qu'est-ce que tu ferais ?"],
    ["f16.6", "Vamos a la playa, a menos que llueva.", "On va à la plage sauf s'il pleut"],
    ["f16.6", "Vamos a la playa, a menos que llueva.", "Nous allons à la plage, à moins qu'il pleuve."],
    ["f16.6", "Si lloviera, nos quedaríamos en casa.", "Nous resterions à la maison s'il pleuvait."],
    ["f16.6", "¡Ojalá viviéramos más cerca!", "Si seulement on vivait plus près !"],
    ["f16.6", "¿Y si pedimos una pizza?", "Et si on commande une pizza ?"],
    ["f16.10", "Me habría gustado verte.", "J'aurais aimé te voir."],
    ["f16.10", "Me habría gustado verte.", "Ça m'aurait plu de te voir."],
    ["f16.10", "Debiste habérmelo dicho. (tú)", "Tu aurais dû me le dire !"],
    ["f16.10", "Si hubiéramos tomado el tren, habríamos llegado antes.", "Si on avait pris le train, on serait arrivés plus tôt."],
    ["f16.10", "Yo no habría dicho eso.", "J'aurais pas dit ça."],
    ["f16.10", "Si no hubiera llovido, habríamos ido a la playa.", "Nous serions allés à la plage s'il n'avait pas plu."],
    ["f16.10", "Si no hubiera llovido, habríamos ido a la playa.", "S'il avait pas plu, on serait allés à la plage."],
    ["f16.10", "Si hubiera podido, habría venido. (yo)", "Je serais venue si j'avais pu"],
    ["f9.50", "Aprendí francés viendo películas.", "J'ai appris le français en regardant des films"],
    ["f9.50", "Al llegar a casa, encendí la luz.", "J'ai allumé la lumière en arrivant à la maison."],
    ["f9.50", "¿Qué estás haciendo?", "Tu fais quoi"],
    ["f9.50", "¿Qué estás haciendo?", "Que fais-tu ?"],
    ["f9.50", "¿Qué estás haciendo?", "Qu'est-ce que vous faites ?"],
    ["f9.50", "Al salir, cierra la puerta. (tú)", "Ferme la porte en partant."],
    ["f9.50", "Al salir, cierra la puerta. (tú)", "En sortant, ferme la porte."],
    ["f18.3", "Esta iglesia fue construida en 1850.", "Cette église a été construite en 1850"],
    ["f18.3", "Me robaron el celular.", "Je me suis fait voler mon téléphone."],
    ["f18.3", "El museo será abierto en mayo.", "Le musée sera ouvert en mai"],
    ["f18.3", "Fuimos invitados por los vecinos.", "On a été invités par les voisins"],
    ["f18.8", "Aquí se come bien.", "On mange bien ici"],
    ["f18.8", "Eso no se dice.", "Ça se dit pas."],
    ["f18.8", "¿Cómo se dice «ventana» en francés?", "Comment on dit ventana en français ?"],
    ["f18.8", "¿Cómo se dice «ventana» en francés?", "Comment se dit « ventana » en français ?"],
    ["f18.8", "Dicen que es muy difícil.", "On dit que c'est très difficile"],
    ["f13.11", "Tengo que mandar arreglar mi bicicleta.", "Je dois faire réparer ma bicyclette."],
    ["f13.11", "Tengo que mandar arreglar mi bicicleta.", "Il faut que je fasse réparer mon vélo"],
    ["f13.11", "Déjame hablar.", "Laisse-moi parler !"],
    ["f13.11", "Me corté el pelo ayer. (en el salón)", "Hier, je me suis fait couper les cheveux."],
    ["f13.11", "¿El carro? Lo mandé lavar.", "La voiture, je l'ai fait laver."],
    ["f13.11", "No lo dejes salir. (al perro)", "Le laisse pas sortir."],
    ["f13.11", "Se hizo construir una casa en la playa. (él)", "Il a fait construire une maison à la mer."],
    ["f9.55", "Tuve que esperar una hora.", "J'ai dû attendre une heure"],
    ["f9.55", "Hubo que llamar a un médico.", "Il a fallu appeler un docteur."],
    ["f9.55", "Se debe de haber equivocado. (él)", "Il a dû se tromper"],
    ["f9.55", "Queríamos salir, pero llovía.", "On voulait sortir mais il pleuvait"],
    ["f9.55", "No pudieron entrar. (ellos)", "Ils ont pas pu entrer"],
    ["f11.24", "En mi opinión, es demasiado caro.", "À mon avis c'est trop cher"],
    ["f11.24", "En mi opinión, es demasiado caro.", "Je trouve que c'est trop cher."],
    ["f11.24", "Estudió mucho. Sin embargo, reprobó. (él)", "Il a beaucoup étudié. Pourtant, il a raté l'examen"],
    ["f11.24", "Estudió mucho. Sin embargo, reprobó. (él)", "Il a beaucoup étudié, pourtant il a raté l'examen"],
    ["f11.24", "Llueve, por lo tanto tomo el camión.", "Il pleut, donc je prends le bus"],
    ["f11.24", "Gracias a ti, entendí todo.", "J'ai tout compris grâce à toi"],
    ["f11.24", "Es un buen hotel. Además, está cerca de la playa.", "C'est un bon hôtel. En plus, il est à côté de la plage."],
    ["f11.24", "A mí me gusta leer; en cambio, mi hermano prefiere el futbol.", "Moi, j'aime lire ; par contre, mon frère préfère le foot."],
    ["f11.24", "Primero comemos, luego vemos una película.", "D'abord on mange, ensuite on regarde un film."],
    ["f11.24", "Primero comemos, luego vemos una película.", "On mange d'abord, puis on regarde un film."],
    ["f11.24", "No dormí por culpa de los vecinos.", "J'ai pas dormi à cause des voisins"],
    ["f17.11", "(a un amigo) No entiendo.", "Je comprends pas"],
    ["f17.11", "(a un amigo) ¿Tienes hambre?", "T'as faim"],
    ["f17.11", "(a tu jefe) ¿Tiene usted cinco minutos?", "Est-ce que vous auriez cinq minutes ?"],
    ["f17.11", "(a tu jefe) No puedo venir mañana.", "Demain, je ne peux pas venir."],
    ["f17.11", "(a un amigo) Nos vamos, ¿eh?", "On y va, hein ?"],
    ["f17.11", "(a un amigo) Pues, no sé.", "Bah je sais pas"],
    ["f17.9", "Je ne sais pas.", "Je sais pas"],
    ["f17.9", "Nous allons au cinéma.", "On va au ciné."],
    ["f17.9", "Tu n'es pas fatiguée ?", "T'es pas fatiguée"],
    ["fx.orl.2", "T'as pas compris.", "Tu n'as pas compris"],
    ["f17.10", "Tu viens ce soir ? (non / pouvoir)", "Je peux pas"],
    ["f17.10", "C'est cher ? (non / être)", "C'est pas cher"],
    ["f17.10", "Tu as entendu quelque chose ? (non / rien)", "J'ai rien entendu"],
    ["f3.23", "¡Yo pago!", "C'est moi qui paie"],
    ["f3.23", "Yo no tomo café, pero él sí.", "Je bois pas de café, mais lui oui."],
    ["f3.23", "Yo no tomo café, pero él sí.", "Moi, je ne bois pas de café, mais lui si."],
    ["f3.23", "¿Y tú qué piensas? (con énfasis en *tú*)", "Et toi, qu'est-ce que tu penses ?"],
    ["f3.23", "¿Y tú qué piensas? (con énfasis en *tú*)", "Et toi, tu penses quoi ?"],
    ["f3.23", "Es contigo con quien quiero hablar.", "C'est avec toi que je veux parler"],
    ["f3.23", "Ven con nosotros. (tú)", "Viens avec nous !"],
    ["f5.17", "No como ni carne ni pescado.", "Je mange ni viande ni poisson."],
    ["f5.17", "No tengo ningún problema.", "J'ai aucun problème."],
    ["f5.17", "No vamos a ningún lado.", "On va nulle part."],
    ["f5.17", "Nunca más lo volveré a ver. (a él)", "Je ne le verrai jamais plus."],
    ["f5.17", "Nunca más lo volveré a ver. (a él)", "Je ne le reverrai jamais."],
    ["f5.17", "No encuentro mi celular en ningún lado.", "Je trouve mon portable nulle part"],
    ["f5.17", "Ya no hay nada que hacer.", "Il y a plus rien à faire."],
    ["f5.17", "Ni Ana ni Luis quieren venir.", "Ni Ana, ni Luis ne veulent venir."],
    ["f2.37", "Quiero comer algo bueno.", "J'aimerais manger quelque chose de bon."],
    ["f2.37", "¿Quieres otro café? (tú)", "Tu veux un autre café"],
    ["f2.37", "No hay nada nuevo.", "Il n'y a rien de nouveau"],
    ["f2.37", "Podemos comer donde sea.", "Nous pouvons manger n'importe où"],
    ["f2.37", "Hablemos de otra cosa.", "On parle d'autre chose ?"],
    ["f2.37", "Hablemos de otra cosa.", "Changeons de sujet."],
    ["f2.37", "¡Dices puras tonterías! (tú)", "Tu dis n'importe quoi"],
    ["f2.37", "La conozco de algún lado. (a ella)", "Je l'ai déjà vue quelque part"],
  ]) { const x = say(set, q, typed); ok(x.ok === true, `${set}: «${typed}» is right`, J(x)); }
  for (const [set, q, typed] of [
    ["f11.24", "Como estoy enfermo, me quedo en casa.", "Je reste chez moi comme je suis malade."],
    ["f11.24", "No dormí por culpa de los vecinos.", "J'ai mal dormi à cause des voisins."],
    ["f17.11", "(a un amigo) ¿Tienes hambre?", "Tu as faim ?"],
    ["f17.11", "(a tu jefe) No puedo venir mañana.", "Je peux pas venir demain."],
    ["f17.11", "(a un amigo) Pues, no sé.", "Ben, je ne sais pas."],
    ["f17.9", "Nous ne mangeons jamais ici.", "On ne mange jamais ici."],
    ["fx.orl.2", "T'as pas compris.", "T'as pas compris."],
    ["fx.orl.2", "T'as pas compris.", "Tu as pas compris."],
    ["fx.orl.2", "Y a plus de lait.", "Y a plus de lait"],
    ["fx.orl.2", "Y a plus de lait.", "Il y a plus de lait"],
    ["f17.10", "Tu viens ce soir ? (non / pouvoir)", "Non, je ne peux pas."],
    ["f3.23", "¡Yo pago!", "Je paie !"],
    ["f3.23", "Aquí es donde trabajo.", "C'est ici où je travaille."],
    ["f5.17", "Se fue sin despedirse de nadie. (ella)", "Elle est partie sans dire au revoir."],
  ]) { const x = say(set, q, typed); ok(x.ok === false, `${set}: «${typed}» is not`, J(x)); }
  // `ne: true` (s2.oral): where the ne is what's asked, leaving it out is a miss, told so — everywhere else it stays right with its note
  let x = say("fx.orl.2", "C'est pas vrai.", "C'est pas vrai.");
  ok(x.ok === false && /\*\*ne\*\*/.test(x.msg || ""), "spoken → written: «c'est pas vrai» asks for its ne back", J(x));
  x = say("f5.17", "No vamos a ningún lado.", "On va nulle part.");
  ok(x.ok === true && x.soft.includes("spoken"), "«on va nulle part»: right, with the note that writing keeps the ne", J(x));
  const flagged = Object.values(C.CX.sets).flatMap(s => (s.items || []).filter(it => it.ne).map(it => [s, it]));
  ok(flagged.length >= 8 && flagged.every(([s, it]) => ["s2.oral", "s4.ne"].includes(s.sec) && C.cxAnswers(it).every(a => /\bne\b|\bn'/i.test(a))), "the ne flag: only in s2.oral and s4.ne, only where every answer has its ne", flagged.length);
  // a message speaks about the slip that was made
  x = say("f16.10", "Si hubiera podido, habría venido. (yo)", "Si j'avai pu, je serais venu.");
  ok(x.ok === false && !/participio concuerda/.test(x.msg || ""), "«j'avai» is no agreement of the participle", J(x));
  // the lessons are built, production at the end; each rule is produced at least twice
  for (const id of ["s2.pq", "s2.cond", "s2.cp", "s2.ge", "s2.pv", "s2.on", "s2.faire", "s2.modpf", "s2.connect", "s2.oral", "s2.relief", "s2.neg3", "s2.indef"]) {
    const sets = Object.values(C.CX.sets).filter(s => s.sec === id), sec = C.cxSection(id);
    ok(sets.length >= 7 && sets.filter(s => s.end).length >= 2, `${id}: ${sets.length} sets, production at the end`);
    const made = sets.filter(s => ["answer", "compose", "translate"].includes(s.t)).flatMap(s => s.items);
    const thin = (sec.rules || []).filter(r => made.filter(it => it.r.includes(r)).length < 2);
    ok(!thin.length, `${id}: every rule is produced at least twice`, thin.join(" "));
  }
  const rc = C.cxSection("s2.recap");
  ok(rc && rc.built && rc.checkpoint && rc.checkpoint.n === 20 && rc.checkpoint.pass === 0.8, "s2.recap: the checkpoint, 20 questions, 80 %", J(rc && rc.checkpoint));
}

// ── no asterisk reaches the screen ──
// Names (lessons, sheets, sets, rules) are shown as they are: no markup in
// them. Everything else goes through the app's own gsMd: nothing left over.
{
  const src = fs.readFileSync(new URL("../../js/grammar-ui.js", import.meta.url), "utf8").match(/function gsMd\(s\) \{[\s\S]*?\n\}/)[0];
  const gsMd = new Function("escapeHtml", src + "; return gsMd;")(x => x);
  const names = [...Object.entries(C.CX.rules).map(([k, r]) => [k, typeof r === "string" ? r : r.name || r.title || ""]), ...C.CX.sections.map(s => [s.id, s.title]),
    ...Object.entries(C.CX.sheets).map(([k, s]) => [k, s.title || ""]), ...Object.values(C.CX.sets).map(s => [s.id, s.title || ""])];
  const raw = names.filter(([, t]) => /[*~]|\{\{|\[\[|\(\(/.test(t));
  ok(names.length > 700 && !raw.length, `${names.length} names shown without markup`, raw.slice(0, 4).join(" | "));
  const left = [], walk = (o, at) => { if (typeof o === "string") { if (o.includes("*") && /\*/.test(gsMd(o))) left.push(at + ": " + o); } else if (Array.isArray(o)) o.forEach(x => walk(x, at)); else if (o && typeof o === "object" && !(o instanceof RegExp)) Object.entries(o).forEach(([k, v]) => { if (!/^(from|to|tok|stem|seq|add)$/.test(k)) walk(v, at); }); };
  Object.entries(C.CX.sheets).forEach(([k, s]) => walk(s, k)); Object.values(C.CX.sets).forEach(s => walk(s, s.id)); C.CX.sections.forEach(s => walk(s.diag, s.id)); walk(C.CX.journal, "journal");
  ok(!left.length, "bold and italics close everywhere (sheets, tasks, messages, writing)", left.slice(0, 4).join(" | "));
}

// ── every lesson, the word bank and the accepted answers ──
{
  const blank = [], twice = [];
  for (const s of Object.values(C.CX.sets)) (s.items || []).forEach((it, i) => {
    const k = C.cxItemKind(s, it);
    if (k === "transform" || k === "compose") { const { tiles } = C.cxTiles(s, it); if (tiles.some(w => !String(w).trim())) blank.push(s.id + " " + (i + 1)); }
    for (const a of it.a || []) if (/\b(\p{L}{4,}(?: \p{L}{4,})?) et \1\b/iu.test(a)) twice.push(s.id + " " + (i + 1) + " " + a);
  });
  ok(!blank.length, "no blank tile in any lesson's word bank", blank.slice(0, 5).join(" | "));
  ok(!twice.length, "no accepted answer says the same thing twice («très sérieuse et très sérieuse»)", twice.slice(0, 5).join(" | "));
  // the bank doesn't give the first word away by its capital, and a name keeps its own
  const banks = Object.values(C.CX.sets).flatMap(s => (s.items || []).filter(it => ["transform", "compose"].includes(C.cxItemKind(s, it))).map(it => [s, C.cxTiles(s, it).tiles]));
  // (a second sentence starts with its capital: «Marie ? Je l'attends»)
  const big = banks.flatMap(([s, t]) => t.slice(0, 1).filter(w => /^(J'|C'|Est-ce|(Je|Tu|Il|Elle|On|Nous|Vous|Ils|Elles|Le|La|Les|Un|Une|Oui|Non)$)/.test(w)).map(w => s.id + " " + w));
  ok(!big.length, "the first word's capital doesn't show in the bank", big.slice(0, 6).join(" | "));
  const small = banks.flatMap(([s, t]) => t.filter((w, i) => /^(marie|paul|ana|paris|lyon|mexique)\b/.test(w) && !(w === "marie" && t[i - 1] === "se")).map(w => s.id + " " + w));
  ok(!small.length, "a name keeps its capital in the bank", small.slice(0, 6).join(" | "));
}

// a table's form typed with its pronoun is said as typed, also before é / ê (never «je j'écoute»)
{
  const bad = Object.values(C.CX.sets).filter(s => s.gen).flatMap(s => C.cxSayItems(s).flatMap(it => C.cxSayAll(it, s))).filter(t => /^(que )?je (j'|je )|^(\S+) \1 (?!\1)/i.test(t) && !/^(nous nous|vous vous) /.test(t));
  ok(!bad.length, "a table says one subject only", bad.slice(0, 5).join(" | "));
}

// ── a verb lesson's sentences reach the verb log (cxfNoteVerbs) ──
// J'ai, n'est, s'est are two words each, ne … pas and adverbs go inside the
// form: a right sentence logs right, a wrong one logs what was written.
{
  const V = loadCourse({ lang: "fr", extra: "var __vl = []; function learnNoteVerb(F, t, p, ok, given, right) { __vl.push([F.inf, t, p, ok, given, right]); }" });
  const note = (vf, given, good) => { V.__vl.length = 0; V.CXF.noteVerbs({ vf: [vf] }, good, given); return V.__vl[0] || []; };
  for (const [vf, given] of [
    [["aller", "pc", "je"], "Je suis allée au cinéma."], [["prendre", "pc", "je"], "J'ai pris le train."],
    [["venir", "pc", "elle"], "Elle n'est pas venue."], [["se lever", "pc", "je"], "Je me suis levé à six heures."],
    [["s'habiller", "ip", "tu"], "Habille-toi vite !"], [["avoir", "pr", "je"], "J'ai trente ans."],
  ]) {
    const a = note(vf, given, true), b = note(vf, given.replace(/ (cinéma|train|six|trente)/, " xx"), false);
    ok(a[3] === true, `verb log: «${given}» right`, J(a));
    ok(b[3] === true, `verb log: «${given}», another word wrong: the verb still right`, J(b));
  }
  for (const [vf, given, wrote] of [
    [["prendre", "pc", "je"], "J'ai prendu le train.", "ai prendu"], [["aller", "pc", "je"], "J'ai allé au cinéma.", "ai allé"],
    [["se lever", "pc", "je"], "Je m'ai levé.", "m'ai levé"], [["avoir", "pr", "je"], "Je suis trente ans.", null],
  ]) { const x = note(vf, given, false); ok(x[3] === false && (wrote === null || x[4] === wrote), `verb log: «${given}» a miss («${x[4]}»)`, J(x)); }
  ok(note(["prendre", "pc", "je"], "", false)[3] === false, "verb log: a blank is a miss");
  // an inversion (Session 10 audit): another word wrong, the verb right
  for (const [vf, given] of [[["pouvoir", "co", "vous"], "Pourriez-vous m'aide ?"], [["faire", "pc", "tu"], "Qu'as-tu fait hiver ?"], [["faire", "fu", "tu"], "Que feras-tu en la vacances ?"], [["être", "co", "il"], "Serait-il possible changer de chambre ?"], [["partir", "fa", "tu"], "Seras-tu parti demain mâtin ?"], [["finir", "fa", "vous"], "Aurez-vous fini à midi demain ?"]]) ok(note(vf, given, false)[3] === true, `verb log: «${given}» — the verb is right`, J(note(vf, given, false)));
  const wrong = note(["pouvoir", "co", "vous"], "Pouvez-vous m'aider ?", false); ok(wrong[3] === false && !/-$|\s/.test(wrong[4].replace("Pouvez-vous m'aider ?", "")), "verb log: an inversion in the wrong tense is a miss", J(wrong));
  V.__vl.length = 0; V.CXF.noteVerbs({ vf: [["venir", "pr", "vous"]], also: ["Vous êtes d'où ?"] }, true, "Vous êtes d'où ?"); ok(!V.__vl.length, "verb log: right with another verb says nothing about this one");
  // both verb lessons feed it: most of their written sentences name their verb
  for (const id of ["s0.verbs", "s1.pc", "s1.im", "s1.fu", "s1.co", "s2.sj"]) {
    const it = Object.values(V.CX.sets).filter(s => s.sec === id && !s.gen && !["pick", "write", "open"].includes(s.t)).flatMap(s => s.items);
    const n = it.filter(x => x.vf).length;
    ok(n / it.length >= 0.7, `${id}: ${n} of ${it.length} written sentences reach the verb log`);
  }
}
// a mixed day: 6 questions, two of them a verb lesson's once one is done
{
  const M = loadCourse({ lang: "fr", extra: "function vxSheetPassed(id) { return !!globalThis.__vdone; }" });
  M.S.course = null; M.migrateCourse();
  M.CX.sections.filter(s => s.built && !s.verb && s.stage === 0).forEach(s => { M.S.course.sec[s.id] = { st: 3 }; });
  const isV = e => !!M.cxSection(M.CX.sets[e.set].sec).verb;
  const run = done => { M.__vdone = done; return M.cxPartList({ part: "review", contrast: true, rules: [] }); };
  const a = run(false), b = run(true);
  ok(a.length === 6 && !a.some(isV), "mixed day, no verb lesson done: 6, none of theirs", J(a.map(e => e.set)));
  ok(b.length === 6 && b.filter(isV).length === 2, "mixed day, verb lessons done: still 6, two of theirs", J(b.map(e => e.set)));
  ok(new Set(b.map(e => e.set + "#" + e.i)).size === 6, "mixed day: no question twice");
  // thirty mixed days with every verb lesson done: each gets its turn, evenly (the passive once waited 215 days)
  M.CX.sections.filter(s => s.verb && s.built).forEach(s => { M.S.course.sec[s.id] = { st: 3 }; });
  M.S.course.ds = {};
  const per = {}, all = M.CX.sections.filter(s => s.verb && M.cxMixSections().includes(s)).map(s => s.id); let two = true;
  for (let d = 0; d < 30; d++) {
    const v = run(true).filter(isV), ids = v.map(e => M.CX.sets[e.set].sec); if (new Set(ids).size !== 2) two = false;
    v.forEach(e => { per[M.CX.sets[e.set].sec] = (per[M.CX.sets[e.set].sec] || 0) + 1; const x = M.S.course.ds[e.set] || (M.S.course.ds[e.set] = [0, 0, 0]); x[1]++; });
  }
  const n = all.map(id => per[id] || 0);
  ok(all.length >= 9 && two && Math.max(...n) - Math.min(...n) <= 1, `mixed days: ${all.length} verb lessons take turns`, J(per));
}
// every rule of Stage 1 can be reviewed once it's strong: two build-or-produce sentences at least
for (const sec of C.CX.sections.filter(s => s.stage === 1 && s.built)) for (const r of sec.rules) {
  const n = Object.values(C.CX.sets).filter(s => !s.gen).flatMap(s => s.items.filter(i => (i.r || []).includes(r) && ["transform", "order", "answer", "compose", "translate"].includes(i.k || s.t))).length;
  ok(n >= 2, `${r}: ${n} sentences to build or say`);
}

// an answer without its Oui, / Non, (23 Dec 2026) — but not where oui / non / si is what's trained
{
  const find = (set, re) => C.cxSet(set).items.find(x => x.a && x.a.some(a => re.test(a)));
  const chk = (set, re, t) => C.cxCheck(find(set, re), t, C.cxSection(C.cxSet(set).sec));
  const y = chk("f8.38", /^Oui, j'y pense/, "J'y pense souvent.");
  ok(y.ok && /^Oui, /.test(y.right), "«J'y pense souvent.» answers it; the full answer is shown", J(y));
  ok(!chk("f8.38", /^Oui, j'y pense/, "Non, j'y pense souvent.").ok && !chk("f8.38", /^Oui, j'y pense/, "Oui.").ok, "…not with the opposite word, nor «Oui.» alone");
  ok(!chk("f8.38", /^Oui, je me souviens d'elle/, "Je m'en souviens.").ok && /persona/.test(chk("f8.38", /^Oui, je me souviens d'elle/, "Je m'en souviens.").msg), "…a mistake in it still gets its message: a person is not *en*");
  const si = C.cxSet("f19.3").items.find(x => (x.a || []).some(a => /^(Oui|Non|Si), /.test(a)));
  ok(si && !C.cxCheck(si, si.a[0].replace(/^(Oui|Non|Si), /, ""), C.cxSection("s1.resp")).ok, "…in the lesson on oui / non / si it is asked");
  ok(chk("f8.38", /je n'y crois pas/, "Je ne crois pas à la chance.").lead === "Non, " && !chk("f8.38", /je n'y crois pas/, "Non, je ne crois pas à la chance.").lead, "…and its missing Non, is not marked as a mistake");
  // hyphens left out
  const at = C.cxSet("f4.2").items.find(x => (x.a || []).some(a => /^A-t-il/.test(a)));
  ok(C.cxCheck(at, "A t il faim ?", null).ok && !C.cxCheck(at, "A il faim ?", null).ok, "«A t il faim ?» lacks only its hyphens; «A il faim ?» its -t-");
  // Stage 2A: explanations that must be true of what was written
  ok(/que/.test(chk("f11.13", /^J'y vais à condition que/, "J'y vais si tu m'accompagnes.").msg) && !/bien que\*\* no lleva/.test(chk("f11.13", /^J'y vais à condition que/, "J'y vais si tu m'accompagnes.").msg), "si for à condition que: not told about bien que");
  ok(/No repitas/.test(chk("f8.38", /je n'y crois pas/, "Non, je ne crois pas à la chance.").msg), "the thing repeated: «no repitas la cosa»");
  ok(/orden/.test(chk("fx.dpr.4", /^Oui, envoie-les-moi/, "Oui, tu peux me les envoyer.").msg), "«tu peux me les envoyer»: right French, but an order is asked");
}

// ── the Session 9 audit: right answers the checker used to refuse, and what must stay wrong ──
{
  const at = (id, n) => { const st = C.CX.sets[id]; return [st.items[n], C.cxSection(st.sec)]; };
  const run = (id, n, t) => { const [it, sc] = at(id, n); return C.cxCheck(it, t, sc); };
  // the woman who speaks (je, tu, nous, vous + être), with its note — never an agreement that isn't one
  for (const [a, t] of [["Je suis fatigué.", "Je suis fatiguée."], ["Nous sommes sortis.", "Nous sommes sorties."], ["Je serais très heureux.", "Je serais très heureuse."], ["Quand je suis arrivé, il pleuvait.", "Quand je suis arrivée, il pleuvait."], ["Tu étais content ?", "Tu étais contente ?"], ["Je n'ai jamais été marié.", "Je n'ai jamais été mariée."]]) { const x = chk(a, t); ok(x.ok && (x.soft || []).includes("fem"), `fem: «${t}» for «${a}»`, J(x)); }
  for (const [a, t] of [["Il est fatigué.", "Il est fatiguée."], ["Je suis fatigué.", "Je suis fatigués."], ["Je me suis lavé les mains.", "Je me suis lavée les mains."], ["Je me suis fait couper les cheveux.", "Je me suis faite couper les cheveux."], ["Nous nous sommes parlé.", "Nous nous sommes parlée."], ["J'ai mangé.", "J'ai mangée."], ["Nous sommes sortis.", "Nous sommes sortie."], ["Les enfants sont arrivés.", "Les enfants sont arrivées."]]) ok(!chk(a, t).ok, `fem: «${t}» stays wrong`, J(chk(a, t)));
  // …and only a word that has a feminine: no ending added to anything after être
  for (const [a, t] of [["Je suis arrivée tard.", "Je suis arrivéee tard."], ["Je suis malade.", "Je suis maladee."], ["Nous ne sommes pas sortis.", "Nous ne sommes pase sortis."], ["Nous sommes sortis.", "Nous sommes sortise."], ["Je suis ici.", "Je suis icie."], ["Nous sommes lundi.", "Nous sommes lundie."], ["Je suis dans le bus.", "Je suis danse le bus."], ["Je n'y suis jamais allé.", "Je n'y suis jamaise allé."], ["J'étais fatigué, donc je suis resté à la maison.", "J'étais fatiguée, donc je suis resté à la maison."]]) ok(!chk(a, t).ok, `fem: «${t}» stays wrong`, J(chk(a, t)));
  ok(chk("J'étais fatigué, donc je suis resté à la maison.", "J'étais fatiguée, donc je suis restée à la maison.").ok, "fem: the same all through the sentence");
  // every right answer with -e, -s, -es added to one word: nothing but real feminines gets the note
  {
    const odd = /ée{2}|(?:^|[ '])(?:pase|jamaise|pluse|icie|danse|lundie|maladee|sortise|\p{L}+e{2})s?(?=[ .,!?]|$)/iu, bad = [];
    for (const st of Object.values(C.CX.sets)) for (const it of st.items || []) if (Array.isArray(it.a) && !it.o && it.k !== "order" && /(suis|es|êtes|sommes|étais|sera|soi|soy)/.test(it.a[0]) && /\b(je|tu|nous|vous)\b|j'/i.test(it.a[0])) {
      const W = it.a[0].split(" ");
      W.forEach((w, i) => { for (const e of ["e", "es"]) { const m = /^(\p{L}{3,}?)([.!?,]*)$/u.exec(w); if (!m) return; const t = [...W.slice(0, i), m[1] + e + m[2], ...W.slice(i + 1)].join(" "), x = C.cxCheck(it, t, C.cxSection(st.sec)); if (x.ok && (x.soft || []).includes("fem") && odd.test(m[1] + e)) bad.push(t); } });
    }
    ok(!bad.length, "fem: no made-up feminine is accepted", bad.slice(0, 5).join(" · "));
  }
  ok(!chk("Nous sommes entrés.", "Nous sommes entrées.", { q: "Comment vous êtes entrés, toi et Tom ?" }).ok, "fem: the question names a man — masculine");
  // t'as, t'es — with its note; not where the written form is asked, nor before a consonant
  for (const [a, t] of [["Tu as faim ?", "T'as faim ?"], ["Tu n'es pas fatigué ?", "T'es pas fatigué ?"]]) ok(chk(a, t).ok && chk(a, t).soft.includes("spokenTu"), `t' : «${t}»`, J(chk(a, t)));
  ok(!chk("Tu as faim ?", "T'as faim ?", { ne: true }).ok && !chk("Tu manges ?", "T'manges ?").ok, "t': not in written French, not before a consonant");
  // je paye = je paie
  ok(chk("Je paie.", "Je paye.").ok && chk("Tu essaieras.", "Tu essayeras.").ok && !chk("Je paie.", "Je payes.").ok && !chk("J'ai payé.", "J'ai paie.").ok, "paye = paie, both spellings right");
  // the clause with si / quand may come last — only this way round
  ok(chk("Si tu veux, je t'aide.", "Je t'aide si tu veux.").ok && chk("Dès qu'il arrive, on mange.", "On mange dès qu'il arrive.").ok, "Si A, B = B si A");
  ok(!chk("Si tu veux, je t'aide.", "Je t'aide si tu veux.", { fixed: true }).ok && !C.CXF.orders("Je ne sais pas si tu viens.").length, "…not when the order is fixed, nor for a reported question");
  // the side sentence in front or last, both ways, with the other joining words
  for (const [a, t] of [["Je reste ici parce qu'il pleut.", "Parce qu'il pleut, je reste ici."], ["Je dormais quand tu as appelé.", "Quand tu as appelé, je dormais."], ["Bien qu'il soit tard, je lis.", "Je lis bien qu'il soit tard."], ["Elle éteint la télé avant de sortir.", "Avant de sortir, elle éteint la télé."], ["En sortant, ferme la porte.", "Ferme la porte en sortant."], ["Appelle-moi si tu as un problème.", "Si tu as un problème, appelle-moi."], ["Qu'est-ce que tu feras quand tu seras grand ?", "Quand tu seras grand, qu'est-ce que tu feras ?"]]) ok(chk(a, t).ok, `both ways: «${t}»`, J(chk(a, t)));
  for (const a of ["Je ne sais pas quand il vient.", "Vous savez si c'est ouvert demain ?", "Il parle comme s'il était le chef.", "On sort, sauf s'il pleut.", "Comme il pleut, je reste ici.", "Je suis si fatigué que je dors.", "Une table pour quatre.", "Pour conclure, je suis contre.", "J'aimerais bien que tu m'écrives.", "Elle s'est levée tôt.", "Le yaourt nature est sans sucre.", "Quand papa arrive, il mange."].filter(x => x)) ok(!C.CXF.flips(a).length, `one way only: «${a}»`, J(C.CXF.flips(a)));
  { const st = C.CX.sets["f16.9"], it = st.items[0], r = C.cxCheck(it, "Tu aurais compris si tu avais été là, écouté.", C.cxSection(st.sec)); ok(!r.ok, "a wrong one stays wrong"); }
  { const st = C.CX.sets["f11.20"], it = st.items.find(x => /^Puisque/.test(x.a[0])); ok(C.cxFlipOff(it), "an exercise with a fixed order doesn't turn"); }
  // messages that weren't true of the sentence
  ok(!/que\*\* \(/.test(run("f9.45", 0, "J'étais fatigué car j'avais mal dormi.").msg || ""), "car: not «falta que»");
  ok(!/Falta \*\*été/.test(run("f18.3", 0, "Cette église fut construite en 1850.").msg || ""), "fut: it says it's literary");
  ok(!/raíz/.test(run("f9.50", 1, "Quand je suis arrivé à la maison, j'ai allumé la lumière.").msg || ""), "quand je suis arrivé: not «raíz + -ant»");
  ok(run("f16.6", 6, "Nous irons à la plage à moins qu'il ne pleuve.").ok, "à moins que + futur is right");
}

// ── Session 10: the 💬 units — polite words around a right line are right, there and only there ──
{
  const run = (id, re, t) => { const st = C.CX.sets[id], it = st.items.find(x => re.test(x.q || "")); return C.cxCheck(it, t, C.cxSection(st.sec)); };
  for (const [id, re, t] of [["f19.9", /cajero/, "Bonjour, il y a un distributeur près d'ici ?"], ["f19.9", /cajero/, "Pardon, madame, il y a un distributeur près d'ici, s'il vous plaît ?"], ["f19.24", /jarra/, "S'il vous plaît, une carafe d'eau."],
    ["f19.27", /garganta/, "Docteur, j'ai mal à la gorge."], ["f19.22", /sin cebolla/, "Non merci, sans oignons."], ["f19.19", /probar/, "Je peux l'essayer, s'il vous plaît ?"], ["f19.34", /taxi/, "Bonsoir, pourriez-vous m'appeler un taxi, s'il vous plaît ?"], ["f19.9", /Niza/, "Bonjour madame, un aller-retour pour Nice s'il vous plaît, merci."]])
    ok(run(id, re, t).ok, `polite words: «${t}» is right`, J(run(id, re, t)));
  // a mistake in the line stays a mistake, with its own message
  const w = run("f19.24", /jarra/, "Bonjour, une carafe de l'eau, s'il vous plaît.");
  ok(!w.ok && /artículo/.test(w.msg), "…around a wrong line, the line keeps its message", J(w));
  // te with vous: one person, one way
  const mix = run("f19.24", /jarra/, "Une carafe d'eau, s'il te plaît."), mix2 = run("f19.34", /taxi/, "Pourriez-vous m'appeler un taxi, s'il te plaît ?");
  ok(!mix.ok && /mezcles/.test(mix.msg) && !mix2.ok && /mezcles/.test(mix2.msg), "s'il te plaît with vous: told not to mix", J(mix) + J(mix2));
  // politeness alone answers nothing
  for (const t of ["Bonjour.", "Merci.", "S'il vous plaît.", "Bonjour, madame."]) ok(!run("f19.24", /jarra/, t).ok, `«${t}» alone is no answer`);
  // only in the 💬 units: a grammar lesson asks for its own sentence
  const it = { q: "x", a: ["Je cherche la gare."], r: [] }, sc = C.CX.sections.find(s => s.kind === "scenario"), gr = C.CX.sections.find(s => s.kind !== "scenario" && s.built);
  ok(C.cxCheck(it, "Bonjour, je cherche la gare.", sc).ok && !C.cxCheck(it, "Bonjour, je cherche la gare.", gr).ok, "polite words are free in the conversation units, not in a grammar lesson");
  // every right answer of the ten units stays right with Bonjour before and merci after
  {
    let n = 0; const bad = [];
    for (const s of C.CX.sections.filter(s => s.kind === "scenario")) for (const id of s.sets) for (const x of C.CX.sets[id].items) {
      if (!/^(answer|translate)$/.test(C.cxItemKind(C.CX.sets[id], x)) || x.o) continue;
      const a = x.a[0], low = a.replace(/^./, c => c.toLowerCase()); n++;
      if (!/^(Bonjour|Pardon|Merci|Excusez|Oui|Non|Si|Madame)/.test(a) && !C.cxCheck(x, "Bonjour, " + low, s).ok) bad.push(id + ": Bonjour, " + low);
      if (!/merci|\?$|^Très bien/i.test(a) && !C.cxCheck(x, a.replace(/ ?([.!?]+)$/, ", merci$1"), s).ok) bad.push(id + ": " + a + " + merci");
    }
    ok(n > 180 && !bad.length, `Bonjour / merci around ${n} right answers`, bad.slice(0, 6).join(" | "));
  }
  // where they stand: after their lessons, outside the checkpoints
  const us = C.CX.sections.filter(s => s.kind === "scenario");
  ok(us.length === 10 && us.every(s => (s.after || []).every(id => C.CX.byId[id] && C.CX.byId[id].built)), "each unit waits only for lessons that exist");
  // the app's own words are in Spanish
  ok(/conversación/i.test(C.cxT ? C.cxT("the conversation") : "conversación"), "«la conversación» in Spanish");
}

// ── a question's other forms (Session 10 audit) ──
// The question word last is the plain question only: «est-ce que tu as quel âge ?»,
// «as-tu quel âge ?» were right for ten sessions. And several sentences: only the
// question turns («Est-ce que je ne peux pas. C'est possible ?» was offered as right).
{
  let n = 0; const bad = [], joined = [];
  for (const [id, st] of Object.entries(C.CX.sets)) for (const it of st.items || []) {
    if (it.k === "order" || st.k === "order") continue;
    for (const a of [...(it.a || []), ...(it.also || []), ...(it.model || []), ...(it.fixed ? [] : (it.a || []).flatMap(x => C.CXF.orders(x)))]) { n++; if (C.CXF.wrongOrder(a)) bad.push(id + ": " + a); }
    if (st.t !== "order") for (const a of it.a || []) { const pre = /^(.*[.!?…]\s+)(?=\p{L})/u.exec(a); if (pre) for (const o of C.CXF.orders(a)) if (!o.startsWith(pre[1])) joined.push(id + ": " + a + " ⇒ " + o); }
  }
  ok(n > 10000 && !bad.length, `${n} right answers: none is told its question word is out of place`, bad.slice(0, 3).join(" · "));
  ok(!joined.length, "a question after another sentence turns alone", joined.slice(0, 3).join(" · "));
  for (const w of ["Est-ce que tu as quel âge ?", "As-tu quel âge ?", "Est-ce que vous faites quoi ?", "Est-ce que le train part de quel quai ?", "Pars-tu quand ?"]) ok(C.CXF.wrongOrder(w), `«${w}» is no question`);
  for (const w of ["Est-ce que tu sais quelle heure il est ?", "Pouvez-vous me dire où est la gare ?", "Où est-ce que tu vas ?", "Est-ce que tu viens quand tu veux ?", "As-tu vu comment il conduit ?", "Est-ce que tu connais quelqu'un qui parle espagnol ?", "Tu as quel âge ?"]) ok(!C.CXF.wrongOrder(w), `«${w}» is one`);
  let tried = 0, passed = [];
  for (const [id, st] of Object.entries(C.CX.sets)) for (const it of st.items || []) for (const a of it.a || []) {
    const m = /^(Tu|Vous) (?!vous |te |en |y )([a-zéèê]+) (?!.*\b(dire|savez|sais)\b)(.*\b(quoi|combien|comment|quand|où|quel \S+|quelle \S+|quels \S+|quelles \S+)) \?$/.exec(a);
    if (!m) continue;
    for (const w of [`Est-ce que ${m[1].toLowerCase()} ${m[2]} ${m[4]} ?`, `${m[2][0].toUpperCase() + m[2].slice(1)}-${m[1].toLowerCase()} ${m[4]} ?`]) { tried++; const r = C.cxCheck(it, w, C.cxSection(st.sec)); if (r.ok) passed.push(id + ": " + w); }
  }
  ok(tried > 60 && !passed.length, `${tried} questions with est-ce que or inversion and the word last: all refused`, passed.slice(0, 3).join(" · "));
}

// ── `also`: lines only accepted ──
{
  let n = 0;
  for (const [id, st] of Object.entries(C.CX.sets)) for (const it of st.items || []) for (const a of it.also || []) {
    n++;
    const sec = C.cxSection(st.sec), r = C.cxCheck(it, a, sec);
    if (!r.ok || !(it.a || []).includes(r.right) && !r.soft.length) ok(false, `${id}: «${a}» is right and answers with a taught line`, J(r));
    if (C.cxCheck({ ...it, also: null, noflip: C.cxFlipOff(it) }, a, sec).ok) ok(false, `${id}: «${a}» needs no \`also\`: the checker takes it by itself`);
    if (/\d/.test(a) && !/\d/.test(it.a.join("") + it.q) || /[^\s] ?[?!]$/.test(a) && !/ [?!]$/.test(a) || /\s{2}/.test(a)) ok(false, `${id}: «${a}» is written as French is`);
    if (C.cxSayAll(it, st).includes(a)) ok(false, `${id}: «${a}» is never asked to be recorded`);
  }
  ok(n > 300, `${n} lines only accepted, each needed`);
}
// ── à + le, de + le: said whatever the lesson ──
ok(/au/.test(C.CXF.contract(["mal", "a", "le", "dos"], ["mal", "au", "dos"])) && C.CXF.contract(["pense", "a", "le", "faire"], ["pense", "au", "travail"]) === "", "à + le is named before the same noun, never for the pronoun");

// ── Session 11: the post-B1 bonus built · the mocks and their calendar · readiness · the mock's text ──
// (the twins of the German Session 9 tests, tools/course/t-unit.mjs)
{
  const S11 = ["s4.ps", "s4.sjp", "s4.fa", "s4.ppacc", "s4.nom", "s4.pvx", "s4.ne"];
  ok(C.CX.sections.every(s => s.built || s.verb), "every lesson of the French course is built", C.CX.sections.filter(s => !s.built && !s.verb).map(s => s.id));
  ok(S11.every(id => C.cxLearnable(C.cxSection(id)) && C.cxSection(id).prio === "C"), "the seven bonus lessons are built");
  fresh(); C.vxOn = () => true;
  ok(S11.every(id => !C.cxLessonReady(C.cxSection(id))), "nothing done: no bonus lesson is ready");
  C.CX.sections.filter(s => s.prio !== "C").forEach(s => { if (s.verb) s.verb.forEach(v => { C.S.verb.sh[v] = 100; }); else C.S.course.sec[s.id] = { st: 3, at: "2026-10-01" }; });
  ok(C.cxBonusOpen() && S11.every(id => C.cxLessonReady(C.cxSection(id))), "everything else done: the bonus opens");
  ok(C.cxClock().bonus === true, "…and the clock spreads it to the finish date itself");
  S11.forEach(id => {
    fresh();
    for (let d = 0; d < 6; d++) {
      const plan = C.cxDrillPlan(id, 14), last = plan[plan.length - 1];
      ok(plan.length >= 8 && ["compose", "translate", "write", "answer"].includes(C.cxItemKind(C.cxSet(last.set), last.item)), `${id} (day ${d + 1}): ${plan.length} items, production last`);
      plan.forEach(e => { const ds = C.S.course.ds[e.set] || (C.S.course.ds[e.set] = [0, 0, 0]); ds[1]++; });
    }
    ok(C.CX.journal.some(p => p.sec === id), `${id}: a writing prompt opens with it`);
  });
  // the two new tenses in the engine: futur antérieur and subjonctif passé
  for (const [v, t, p, right] of [["finir", "fa", "tu", "auras fini"], ["partir", "fa", "elle", "sera partie"], ["se reposer", "fa", "je", "me serai reposé"], ["avoir", "fa", "nous", "aurons eu"],
    ["venir", "sp", "tu", "sois venu"], ["dire", "sp", "il", "ait dit"], ["se perdre", "sp", "ils", "se soient perdus"], ["prendre", "sp", "vous", "ayez pris"]]) {
    const f = C.vxForm(C.vxVerb(v), t, p); ok(String((f && f.ans) || "").includes(right), `${v} · ${t} · ${p}: ${right}`, J(f));
  }

  // ── the mocks, two a month: due the 15th (opens the 8th) · due the month's end (opens 7 days before) ──
  C.fmtShortDate = d => d; C.logEvent = () => {};
  const doneN = n => { C.CX.sections.filter(s => s.built && s.sheets.length && !s.checkpoint).slice(0, n).forEach(s => { C.S.course.sec[s.id] = { st: 3, at: "2026-10-01" }; }); };
  ok(C.cxMockKeyAt("2026-12-07") === "2026-11-b" && C.cxMockKeyAt("2026-12-08") === "2026-12-a" && C.cxMockKeyAt("2026-12-23") === "2026-12-a" && C.cxMockKeyAt("2026-12-24") === "2026-12-b", "December: the 8th–23rd the Mid-month mock's time, from the 24th the End-of-month one's");
  ok(C.cxMockOpens("2026-11-b") === "2026-11-23" && C.cxMockOpens("2027-02-b") === "2027-02-21" && C.cxMockOpens("2028-02-b") === "2028-02-22" && C.cxMockBy("2027-02-b") === "2027-02-28", "the End-of-month mock opens 7 days before the last day (23 Nov · 21 Feb · 22 Feb in a leap year)");
  ok(C.cxMockName("2026-12-a") === "mediados de diciembre" && C.cxMockName("2026-12-b") === "fin de diciembre" && /^31 dic/.test(C.cxMockName("2026-12-b", true)) && C.cxMockName("2026-12") === "", "names: mediados de diciembre · fin de diciembre (short: 31 dic)");
  fresh(); C.__today = "2026-11-23";
  doneN(2);
  ok(C.cxMockState().st === "off" && C.cxMockState().lessons === 2 && !C.cxMockDue(), "two lessons done: no mock yet");
  doneN(3);
  let s = C.cxMockState();
  ok(s.st === "open" && s.m === "2026-11-b" && s.open === "2026-11-23" && s.by === "2026-11-30" && s.left === 7, "three done: the very first opens that day — the End-of-November mock, due the 30th", J(s));
  C.cxMockTouch();
  ok(C.S.course.mock.open["2026-11-b"] === "2026-11-23", "…the day it opened is kept");
  C.__today = "2026-11-29"; ok(C.cxMockState().st === "soon" && C.cxMockState().left === 1, "the day before: due tomorrow");
  C.__today = "2026-11-30"; ok(C.cxMockState().st === "soon" && C.cxMockState().left === 0, "its last day: due today");
  C.__today = "2026-12-01"; s = C.cxMockState();
  ok(s.st === "late" && s.left === -1 && s.next === "2026-12-08" && !!C.cxMockDue(), "past its deadline: late, still open until the next one opens (8 Dec)", J(s));
  C.__today = "2026-12-07"; ok(C.cxMockState().st === "late" && C.cxMockState().m === "2026-11-b", "…still late on the 7th");
  C.__today = "2026-12-08"; s = C.cxMockState();
  ok(s.st === "open" && s.m === "2026-12-a" && s.open === "2026-12-08" && s.by === "2026-12-15" && s.left === 7, "the 8th: November's is missed, the Mid-December mock opens, due the 15th", J(s));
  ok(J(C.cxMockMissed()) === J(["2026-11-b"]) && C.cxMockHistory().some(h => h.m === "2026-11-b" && h.missed), "…the End-of-November mock shows as missed");
  // a mock run: the plan
  doneN(7);
  const plan = C.cxMockPlan();
  ok(plan.length === C.CX_MOCK.n, `a mock asks ${C.CX_MOCK.n} questions (${plan.length})`);
  ok(new Set(plan.map(e => e.set + "#" + e.i)).size === plan.length, "…never the same item twice");
  ok(plan.every(e => !["write", "open"].includes(e.k)), "…never your own writing (it can't be marked)");
  const prodN = plan.filter(e => C.CX_PRODUCTION.has(e.k)).length;
  ok(prodN === C.CX_MOCK.prod, `…${prodN} of them production (build, translate, answer)`);
  ok(plan.every((e, i) => !i || (C.CX_LADDER[plan[i - 1].k] || 0) <= (C.CX_LADDER[e.k] || 0)), "…easiest first: pick → type → build → produce");
  ok(new Set(plan.map(e => e.rule)).size >= 16, `…one rule each where it can (${new Set(plan.map(e => e.rule)).size} rules)`);
  ok(plan.every(e => C.cxSecDone(e.sec)), "…only from the lessons done");
  // the result: kept once a mock, the first try
  const entries = plan.map((e, i) => ({ ...e, first: true, ok: i % 5 !== 0, res: { rule: e.rule } }));
  C.__today = "2026-12-10";
  let rec = C.cxMockResult(entries, { min: 14 });
  ok(rec.r === 16 && rec.n === 20 && C.cxMockPct(rec) === 80 && rec.min === 14 && !rec.late && rec.miss.length === 4 && rec.m === "2026-12-a", "the result: 16/20 = 80 %, its time, the four rules missed", J(rec));
  ok(C.cxMockState().st === "done" && C.S.course.mock.hist["2026-12-a"].r === 16, "…kept as the Mid-December mock");
  rec = C.cxMockResult(entries.map(e => ({ ...e, ok: true })), {});
  ok(rec.practice && C.S.course.mock.hist["2026-12-a"].r === 16, "a second try is practice: the first one stays");
  ok(C.cxMockState().next === "2026-12-24", "the next opens on the 24th (7 days before the 31st)", C.cxMockState().next);
  C.__today = "2026-12-24";
  ok(C.cxMockState().st === "open" && C.cxMockState().by === "2026-12-31" && C.cxMockState().m === "2026-12-b", "the End-of-December mock: open on the 24th, due the 31st");
  // late, then done: kept as late, under its own mock
  C.__today = "2027-01-03"; s = C.cxMockState();
  ok(s.st === "late" && s.m === "2026-12-b", "3 Jan: the End-of-December mock is late", J(s));
  rec = C.cxMockResult(entries, {});
  ok(rec.late && C.S.course.mock.hist["2026-12-b"] && C.S.course.mock.hist["2026-12-b"].late && C.cxMockState().st === "done" && C.cxMockState().next === "2027-01-08", "…done late: kept as late; the next opens on the 8th", J(C.cxMockState()));
  // begun before the next one opened, finished after: still the one begun
  fresh(); C.__today = "2027-01-07"; doneN(7);
  C.S.course.mock = { open: { "2026-12-b": "2026-12-24" }, hist: {} };
  C.__today = "2027-01-08";
  rec = C.cxMockResult(entries, { m: "2026-12-b", by: "2026-12-31" });
  ok(rec.late && C.S.course.mock.hist["2026-12-b"] && !C.S.course.mock.hist["2027-01-a"] && C.cxMockState().st === "open", "begun as the End-of-December mock, finished the next day: kept as that one, the Mid-January one still open", J(C.S.course.mock));
  // the monthly mocks of before: each goes to the half it was taken in
  fresh(); C.__today = "2026-11-29"; doneN(7);
  C.S.course.mock = { open: { "2026-11": "2026-11-23", "2026-10": "2026-10-01", "2026-09": "2026-09-01" }, hist: { "2026-11": { d: "2026-11-27", r: 15, n: 20, st: { 0: [15, 20] } }, "2026-09": { d: "2026-09-04", r: 12, n: 20, st: {} } } };
  s = C.cxMockState();
  ok(s.st === "done" && s.m === "2026-11-b" && s.res.r === 15 && s.next === "2026-12-08", "November's mock (taken the 27th) is the End-of-November mock: done, the next opens 8 Dec", J(s));
  ok(J(Object.keys(C.S.course.mock.hist).sort()) === J(["2026-09-a", "2026-11-b"]) && J(Object.keys(C.S.course.mock.open).sort()) === J(["2026-09-a", "2026-10-a", "2026-11-b"]), "…every old month filed under its half, nothing lost", J(C.S.course.mock));
  ok(J(C.cxMockMissed()) === J(["2026-10-a"]), "…October's missed one stays missed", J(C.cxMockMissed()));
  const again = J(C.S.course.mock); C.cxMockData(); ok(J(C.S.course.mock) === again, "…and doing it again changes nothing");
  // an old device's month arriving by sync next to its new key: the earlier attempt wins
  C.S.course.mock.hist["2026-11"] = { d: "2026-11-25", r: 18, n: 20, st: {} };
  ok(C.cxMockState().res.r === 18 && !C.S.course.mock.hist["2026-11"], "a month from a device not updated yet (taken earlier): it wins, filed under its half");
  // the very first: not in a mock's late days, not with fewer than 3 days to go
  fresh(); C.__today = "2026-12-17"; doneN(7);
  s = C.cxMockState();
  ok(s.st === "wait" && s.next === "2026-12-24", "ready on the 17th (the Mid-December mock's late days): the first waits for the 24th", J(s));
  fresh(); C.__today = "2026-12-14"; doneN(7);
  ok(C.cxMockState().st === "wait", "ready on the 14th, due the 15th: the first waits for the next (no two-day deadline)");
  fresh(); C.__today = "2026-12-13"; doneN(7);
  ok(C.cxMockState().st === "open" && C.cxMockState().left === 2, "ready on the 13th: three days to go — it opens");
  // the weakest part, and readiness
  ok(C.cxMockWeakest({ st: { 0: [8, 8], 1: [5, 8], 2: [1, 1] } }).stage === 1, "the weakest part: the lowest share right, two questions or more");
  ok(C.cxMockWeakest({ st: { 0: [8, 8] } }) === null, "…none when everything was right");
  fresh(); C.__today = "2026-11-23"; doneN(7);
  C.pathDeadlineStatus = () => ({ ok: true, eta: "2027-08-15" }); C.pathScan = () => ({ known: 800, total: 4106, met: 1200, due: 60 });
  // (the lesson clock's own status is tested above: here it's pinned, to test what readiness makes of it)
  const planner0 = C.cxPlanner, pin = st => { C.cxPlanner = (...a) => ({ ...planner0(...a), status: st }); };
  pin("green");
  let R = C.cxReadiness();
  ok(R.days === 265 && R.lessons.done === 7 && R.words.known === 800 && R.talk.total === 10, "readiness: the days to go, the lessons, the words, the conversation units", J({ d: R.days, l: R.lessons }));
  ok(R.level === "green", `on pace, no mock yet: green (${R.level}: ${R.title})`);
  C.S.course.mock = { open: { "2026-11-b": "2026-11-23" }, hist: { "2026-11-b": { d: "2026-11-24", r: 13, n: 20, st: { 0: [9, 10], 1: [4, 10] } } } };
  R = C.cxReadiness();
  ok(R.level === "amber" && /13 de 20/.test(R.hint) && /Construir oraciones/.test(R.hint), "a mock of 65 %: amber, its weakest part named", R.hint);
  C.S.course.mock.hist["2026-11-b"].r = 9;
  ok(C.cxReadiness().level === "red", "under 60 %: red");
  C.pathDeadlineStatus = () => ({ ok: false, eta: "2027-10-01" });
  C.S.course.mock = {};
  R = C.cxReadiness();
  ok(R.level === "red" && /palabras/i.test(R.title) && /1 oct 2027/.test(R.hint), "the words behind: red, and when they'd be done", R.hint);
  C.S.mock = undefined; C.pathDeadlineStatus = () => ({ ok: true, eta: "2027-08-15" }); pin("red");
  ok(C.cxReadiness().level === "red" && /lecciones/i.test(C.cxReadiness().title), "the lessons behind: red");
  pin("amber");
  ok(C.cxReadiness().level === "amber", "the lessons tight: amber");
  C.cxPlanner = planner0;
  C.S.path.deadline = "";
  ok(C.cxReadiness().level === "none", "no finish date: it asks for one");
  // (review round) a mock begun on its last late evening and finished after the day's end is still that one's
  fresh(); C.__today = "2026-12-07"; doneN(7);
  C.S.course.mock = { open: { "2026-11-b": "2026-11-23" }, hist: {} };
  const late = C.cxMockState();
  ok(late.st === "late" && late.m === "2026-11-b", "7 Dec, the End-of-November mock still open (late)");
  C.__today = "2026-12-08";
  const ent = C.cxMockPlan().map((e, i) => ({ ...e, first: true, ok: i % 2 === 0 }));
  rec = C.cxMockResult(ent, { m: "2026-11-b", by: late.by });
  ok(!rec.practice && C.S.course.mock.hist["2026-11-b"] && !C.S.course.mock.hist["2026-12-a"] && C.S.course.mock.hist["2026-11-b"].late === 1, "…finished on 8 Dec: kept as that one (late), the Mid-December one still to do", J(C.S.course.mock.hist));
  ok(C.cxMockState().st === "wait" || C.cxMockState().st === "open", "…and December's comes as usual");
  rec = C.cxMockResult(ent, { practice: true });
  ok(rec.practice && Object.keys(C.S.course.mock.hist).length === 1, "a practice mock is never kept");
  // the mock asks A1 to B1 (the DELF's), never the post-B1 bonus; the conversation units 3 at least
  fresh(); C.__today = "2026-11-23";
  C.CX.sections.forEach(s => { if (!s.verb) C.S.course.sec[s.id] = { st: 3 }; else s.verb.forEach(v => { C.S.verb.sh[v] = 100; }); });
  let noBonus = true, talk = 99;
  for (let k = 0; k < 20; k++) { const p = C.cxMockPlan(); if (p.some(e => e.stage === 4)) noBonus = false; talk = Math.min(talk, p.filter(e => e.stage === 3).length); }
  ok(noBonus, "everything done: no mock question from the bonus lessons (the DELF asks A1–B1)");
  ok(talk >= 3, `…and at least 3 from the conversation units each time (${talk})`);
  // sync: two devices, one mock each month
  {
    const src = fs.readFileSync(new URL("../../js/sync-merge.js", import.meta.url), "utf8");
    const ctx = {}; vm.createContext(ctx); vm.runInContext(src + "\n;this.mergeStates = mergeStates;", ctx);
    const a = { savedAt: 1, words: {}, course: { sec: {}, mock: { open: { "2026-11": "2026-11-23" }, hist: { "2026-11": { d: "2026-11-25", r: 15, n: 20 } } } } };
    const b = { savedAt: 2, words: {}, course: { sec: {}, mock: { open: { "2026-11": "2026-11-24", "2026-12": "2026-12-01" }, hist: { "2026-11": { d: "2026-11-24", r: 12, n: 20 }, "2026-12": { d: "2026-12-03", r: 18, n: 20 } } } } };
    const m = ctx.mergeStates(a, b, { localWins: true });
    ok(m.course.mock.hist["2026-11"].d === "2026-11-24" && m.course.mock.hist["2026-11"].r === 12, "sync: a month's mock as first taken (the earlier attempt)", J(m.course.mock.hist));
    ok(m.course.mock.hist["2026-12"] && m.course.mock.open["2026-11"] === "2026-11-23" && m.course.mock.open["2026-12"] === "2026-12-01", "…every month either side has; the earlier opening day", J(m.course.mock.open));
    const m2 = ctx.mergeStates({ savedAt: 1, words: {}, course: { sec: {} } }, b, {});
    ok(m2.course.mock.hist["2026-12"].r === 18, "…a device that never saw a mock keeps the other's");
  }

  // ── the mock's text: a prompt at my level, kept as an ordinary journal entry ──
  {
    fresh(); C.__today = "2026-12-10"; doneN(7); C.S.writing = {}; C.S.course.mock = {};
    C.S.course.mock = { open: { "2026-12-a": "2026-12-08" }, hist: {} };
    ok(!C.cxMockTextDue(), "the mock not done yet: no text");
    const list = C.cxMockPlan().map(e => ({ ...e, first: true, ok: true }));
    C.cxMockResult(list, {});
    const due = C.cxMockTextDue();
    ok(due && due.m === "2026-12-a" && due.p.lv === C.cxLevel() && C.cxMockTextPrompt().id === due.p.id, "the mock done: one prompt at my level, the same one each time", J(due));
    const before = J(C.S.course.mock.hist["2026-12-a"]);
    const e = C.cxMockTextKeep(C.cxJournalSave(due.p.id, "Un deux trois."), due.m);
    ok(e.m === "2026-12-a" && e.k.length === C.cxMockChecks(due.p).length && e.k.every(x => x === 0) && !C.cxMockTextDue(), "saved: it's this mock's, its checklist empty, nothing left to write", J(e));
    C.cxMockTextTick(e.id, 1);
    ok(C.cxMockText("2026-12-a").k[1] === 1 && J(C.S.course.mock.hist["2026-12-a"]) === before, "a line ticked — and the mock's result never moves");
    C.cxMockTextTick(e.id, 1); ok(C.cxMockText("2026-12-a").k[1] === 0, "…and unticked"); ok(C.cxMockTextTick(e.id, 99) === null, "a line that isn't there: nothing");
    const e2 = C.cxMockTextKeep(C.cxJournalSave(due.p.id, "Encore un texte."), due.m);
    ok(!e2.m, "a second text the same time is an ordinary one");
    C.__today = "2026-12-24"; ok(!C.cxMockTextDue(), "the next mock open: the text belongs to the one done, not to it");
    ok(["A1", "A2", "B1"].every(lv => C.CXF.exam.text[lv].length >= 5) && C.cxJournalMin({ lv: "B1" }) === 160, "a checklist for each level; B1 asks 160 words");
    // everything done: a B1 prompt, 160 words
    C.CX.sections.forEach(s => { if (!s.verb) C.S.course.sec[s.id] = { st: 3 }; else s.verb.forEach(v => { C.S.verb.sh[v] = 100; }); });
    ok(C.cxLevel() === "B1" && C.cxMockTextPrompt().lv === "B1", "at B1: a B1 text");
    // sync: the text comes along, its checklist with it — an older copy without the ticks keeps them
    const src = fs.readFileSync(new URL("../../js/sync-merge.js", import.meta.url), "utf8"), ctx = {}; vm.createContext(ctx); vm.runInContext(src + "\n;this.mergeStates = mergeStates;", ctx);
    const A = { savedAt: 1, words: {}, writing: { 2026: [{ id: "x", d: "2026-12-10", p: "w.a", t: "a", w: 1, m: "2026-12-a", k: [1, 0] }] } }, B = { savedAt: 2, words: {}, writing: { 2026: [{ id: "x", d: "2026-12-10", p: "w.a", t: "a", w: 1 }] } };
    for (const [l, c] of [[A, B], [B, A]]) { const m = ctx.mergeStates(l, c, {}).writing[2026]; ok(m.length === 1 && m[0].m === "2026-12-a" && J(m[0].k) === "[1,0]", "sync: the mock's text once, its mock and its ticks kept", J(m)); }
    { const two = (k1, k2) => ctx.mergeStates({ savedAt: 1, words: {}, writing: { 2026: [{ id: "x", d: "2026-12-10", p: "w.a", t: "a", w: 1, m: "2026-12-a", k: k1 }] } }, { savedAt: 2, words: {}, writing: { 2026: [{ id: "x", d: "2026-12-10", p: "w.a", t: "a", w: 1, m: "2026-12-a", k: k2 }] } }, {}).writing[2026][0].k;
      ok(J(two([1, 0, 0], [0, 0, 1])) === "[1,0,1]" && J(two([1, 1], [0, 0])) === "[1,1]", "sync: a line ticked on either device stays ticked"); }
    // the logs say whose text it is, and what I ticked
    { C.cxMockTextTick(C.cxMockText("2026-12-a").id, 0);
      const L = C.cxJournalLines().filter(l => /the text of the .+ mock, my own checklist 1\/\d/.test(l));
      ok(L.length === 1 && /my own checklist 1\//.test(C.cxJournalCopyText()), "the learning log and the copied texts name the mock, once", J(L));
      ok(C.cxJournalSave("w.a", "mot ".repeat(600)).w === 600, "a text of 600 words is kept whole"); }
    delete C.__today;
  }
}

// ── Session 12: the writing plan — no topic twice until the finish date ──
{
  fresh();
  const secs = C.CX.sections.filter(s => s.built), keep = C.cxLevel, today = globalThis.__today;
  // the course at its real pace (sim.mjs --app fr): A1 to 1 Feb, A2 to 20 Apr, B1 to 10 Jul, then the bonus
  // — each level's lessons done one after the other
  const lvOf = d => d < "2027-02-01" ? "A1" : d < "2027-04-20" ? "A2" : "B1", span = { A1: ["2026-12-14", 49], A2: ["2027-02-01", 78], B1: ["2027-04-20", 81], C1: ["2027-07-10", 31] };
  const by = {}; secs.forEach(s => { const k = span[s.level] && s.prio !== "C" ? s.level : "C1"; (by[k] = by[k] || []).push(s); });
  const when = {}; Object.entries(by).forEach(([k, l]) => l.forEach((s, i) => { when[s.id] = C.addDays(span[k][0], Math.round(span[k][1] * (i + 1) / l.length)); }));
  const texts = []; let cur = "";
  C.cxLevel = () => lvOf(cur);
  for (let d = "2026-12-14"; d <= "2027-08-15"; d = C.addDays(d, 1)) {
    cur = d;
    secs.forEach(s => { if (d >= when[s.id]) { C.S.course.sec[s.id] = { st: 3 }; (s.verb || []).forEach(v => { C.S.verb.sh[v] = 1; }); } });
    if (!C.cxWriteDue(d)) continue;
    const p = C.cxJournalPick(0), W = C.cxWritingStore(), y = d.slice(0, 4);
    if (p) (W[y] || (W[y] = [])).push({ id: "t" + texts.length, d, p: p.id, t: "x", w: 99 });
    texts.push({ d, p: p && p.id, lv: p && p.lv, want: lvOf(d) });
  }
  ok(texts.length >= 100 && texts.length <= 108, `to the finish date, three texts a week: ${texts.length}`);
  ok(texts.every(t => t.p) && new Set(texts.map(t => t.p)).size === texts.length, "never without a topic, never the same one twice");
  const off = texts.filter(t => t.lv !== t.want);
  ok(!off.length, `each at the course's level of that day (${off.slice(0, 4).map(t => t.d + " " + t.lv).join(", ")})`);
  const left = [...C.CX.journal, ...C.CX.wbank].length - texts.length;
  ok(left >= 15, `topics to spare (${left})`);
  // ↻ another topic and the themes never bring a written one back while there are new ones
  const used = new Set(texts.map(t => t.p));
  ok([...Array(left)].every((_, k) => !used.has(C.cxJournalPick(k).id)), "↻ another topic: only new ones");
  ok(C.cxJournalPool("", "B1")[0] && !used.has(C.cxJournalPool("", "B1")[0]), "🎲 the first of a level is new");
  ok(C.cxJournalPool("city", "B1").some(id => /^wb\./.test(id)), "a theme holds the bank's topics too");
  C.cxLevel = keep; globalThis.__today = today; fresh();
  // a done lesson's prompt comes before the bank's
  C.S.course.sec["s0.neg"] = { st: 3 };
  if (C.cxSecDone("s0.neg")) ok(!/^wb\./.test(C.cxJournalPick(0).id), "a done lesson's prompt before the bank's topics");
  const p0 = C.cxJournalPick(0), n0 = C.cxWritePos(p0);
  ok(n0[0] === 1 && n0[1] === 22, `the first text at A1: topic 1 of 22 (${n0})`);
  fresh();
}

// ── answers tried by hand (natural.txt): + right, - wrong ──
for (const L of fs.readFileSync(new URL("./natural.txt", import.meta.url), "utf8").split("\n")) {
  if (!/^[+-] \|/.test(L)) continue;
  const [sign, sid, q, ...typed] = L.split(" | "), st = C.CX.sets[sid], it = st && st.items.find(x => (x.q || (x.w || []).join(" ")) === q);
  if (!it) { ok(false, `natural.txt: ${sid} «${q}» is gone`); continue; }
  for (const t of typed) { const x = C.cxCheck(it, t, C.cxSection(st.sec)); ok(!!x.ok === (sign === "+"), `${sid}: «${t}» is ${sign === "+" ? "right" : "wrong"}`, J(x)); }
}

// ── why it's wrong, told truthfully (Session 12, three readers): "says" must be in the message, "!says" must not ──
for (const [sid, q, t, says] of [
  ["f4.18", "¿A quién buscas?", "Qu'est-ce que tu cherches ?", "Es una persona: **qui**"],
  ["f4.18", "¿Con quién vives?", "Avec que tu habites ?", "Es una persona: **qui**"],
  ["f5.6", "Tu as une voiture ?", "Non, je n'ai plus de voiture.", "aquí se pide el *no* sencillo"],
  ["f3.11", "Hay una farmacia en la calle.", "C'est une pharmacie dans la rue.", "il y a"],
  ["f11.6", "No duermo por el ruido.", "Je ne dors pas pour le bruit.", "à cause de"],
  ["f11.6", "No duermo por el ruido.", "Je ne dors pas à cause de ce bruit.", "!se contrae"],
  ["f11.6", "No es lunes, sino martes.", "Ce n'est pas lundi, sinon mardi.", "**mais**"],
  ["f4.6", "¿Él tiene hijos?", "A-il des enfants ?", "a-**t**-il"],
  ["f3.6", "Es tarde.", "C'est tard.", "il est tard"],
  ["f9.7", "Fui al cine.", "J'ai été au cinéma.", "aquí practicas **aller**"],
  ["f9.7", "Vimos una buena película.", "On a regardé un bon film.", "!irregular"],
  ["f15.10", "Espero que vengas el sábado.", "J'attends que tu viennes samedi.", "**espérer**"],
  ["f10.17", "Depende del clima.", "Ça dépend de le temps.", "**du**"],
  ["f12.13", "Hay más gente que ayer.", "Il y a plus monde que hier.", "Falta **de**"],
  ["f9.26", "¿Te acuerdas de mí?", "Tu te souviens de me ?", "moi, toi"],
  ["f14.13", "No entiendo lo que dices.", "Je ne comprends pas qu'est-ce que tu dis.", "**ce que**"],
  ["f11.13", "Come antes de que se enfríe. (la sopa)", "Mange avant qu'elle refroidit.", "refroidisse"],
  ["f18.7", "Pourquoi tu appelles la police ? (on / voler ma voiture)", "Je me suis fait volé ma voiture.", "**infinitivo**"],
  ["f13.11", "Déjame hablar.", "Laisse-me parler.", "laisse-**moi**"],
  ["f3.23", "Eres tú quien tiene los boletos.", "Tu es toi qui as les billets.", "c'est toi qui"],
  ["f8.29", "¿París? Nunca he ido.", "Paris ? Je n'y suis pas jamais allé.", "Sobra **pas**"],
  ["f19.4", "Buenas noches. (te vas a dormir)", "Bonsoir.", "**bonne nuit**"],
  ["f9.42", "¿Qué harías tú?", "Vous feriez quoi ?", "!la forma no es esa"],
  ["f15.3", "Tenemos que hacer la limpieza.", "Il faut que nous nettoyons la maison.", "!ménage"],
  // (the audit of 24 Dec: the message must be true of this sentence)
  ["f16.4", "Qu'est-ce que tu ferais si tu gagnais au loto ? (acheter une maison)", "Si je gagnais, j'achèterai une maison.", "!**loto**"],
  ["f1.10", "couleur être jolie", "La couleur est joli.", "En femenino es **jolie**"],
  ["f3.3", "Nous sommes à la maison.", "On est à la maisons.", "!lleva el verbo de il"],
  ["f4.4", "Marie a-t-elle une voiture ? (non)", "Non, n'a elle pas de voiture.", "!**-t-**"],
  ["f19.37", "Alors, la ville ou la campagne ? (por un lado hay trabajo; por el otro, hay ruido)", "D'un côté, il y est du travail ; de l'autre, il y a du bruit.", "!Tener razón"],
  ["f11.11", "Tu restes jusqu'à quelle heure ? (jusqu'à ce que / le film / finir)", "Je vais rester jusqu'à ce que le film finissee.", "!**reste**"],
  ["f9.62", "Elle arrive à Lyon, puis elle cherche un hôtel. (quand)", "Quand elle sera à arrivée Lyon, elle cherchera un hôtel.", "!hace el pasado con"],
]) {
  const st = C.CX.sets[sid], it = st && st.items.find(x => (x.q || (x.w || []).join(" ")) === q), x = it && C.cxCheck(it, t, C.cxSection(st.sec)), m = x && x.msg || "";
  ok(x && !x.ok && (says[0] === "!" ? !m.includes(says.slice(1)) : m.includes(says)), `why it's wrong: ${sid} «${t}» ${says[0] === "!" ? "does not say" : "says"} «${says.replace(/^!/, "")}»`, m);
}

// ── 24 Dec 2026: rules added to lessons already done (cxfNewRules), être as the second lesson ──
{
  fresh();
  const CS = C.S.course, old = ["prn.always", "prn.things", "prn.ils"];
  CS.sec["s0.pron"] = { st: 3, at: "2026-12-01" };
  C.CX.byId["s0.pron"].rules.filter(r => r !== "prn.ton").forEach(r => { C.S.words["cx_" + r] = { st: 4, correct: 5, wrong: 1, dueAt: 1 }; });
  const before = J(C.S.words);
  ok(C.cxfNewRules() === 1 && C.S.words["cx_prn.ton"].st === 1, "a rule added to a lesson already done goes into review");
  const { "cx_prn.ton": _new, ...rest } = C.S.words;
  ok(J(rest) === before && old.every(r => C.S.words["cx_" + r].st === 4), "the lesson's other rules keep their records, untouched");
  ok(C.cxfNewRules() === 0, "once only: nothing new the second time");
  fresh();
  ok(C.cxfNewRules() === 0 && !Object.keys(C.S.words).length, "nothing for a course not begun");
  C.S.course.sec["s2.rel"] = { st: 1, ok: { "cxf.rel1": 1 } };
  C.cxfNewRules();
  ok(!C.S.words["cx_clu.forms"], "a sheet not passed yet gives no rules: its lesson will");
  const at = id => C.CX.sections.findIndex(s => s.id === id);
  ok(at("s0.sounds") < at("s0.etre") && at("s0.etre") < at("s0.gender") && at("s0.etre") < at("s0.verbs"), "être, avoir and the everyday verbs come second");
  ok(at("s2.pq") < at("s2.disc") && C.CX.byId["s2.disc"].after.includes("s2.pq"), "the plus-que-parfait before the reported speech that needs it");
  ok(at("s1.adv") < at("s1.comp"), "the adverbs before their comparison");
}

console.log(`course unit (fr): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
