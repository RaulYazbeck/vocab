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
  ok(C.CXF.exam.name === "DELF B1" && !C.CXF.exam.mocks, "the exam: DELF B1, its mocks later (Session 11)");
  ok(C.cxMockReady && C.cxMockReady() === false, "no mock in French yet");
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
  ok(/letras/.test(say("f6.6", "Son las dos.", "Il est 2 heures.").msg || J(say("f6.6", "Son las dos.", "Il est 2 heures."))), "a number in digits: told to write it out");
  ok(C.cxMockName("2026-12-a") === "mediados de diciembre" && C.cxMockName("2026-12-b") === "fin de diciembre", "a mock's name in Spanish", C.cxMockName("2026-12-b"));
}

console.log(`course unit (fr): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
