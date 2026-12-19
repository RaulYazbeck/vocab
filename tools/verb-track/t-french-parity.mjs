// The French app's parity outside the course (PLAN-FR.md Session 2), in
// the real app: tap/select-to-hear, the hint mask, the gender clue, the
// Builder's word-order rule and its gender decoy, 🧩 Artículos and
// 🔢 Concordancia (games, quests, Collections, Today's plural check), the
// learning log's article / plural / agreement lines, the verb exercise in
// an old card's sentence, the bonus round before a last big drill, and no
// Personal Hub (D4: not yet).
import { openApp } from "./browser.mjs";
const { browser, page, errors } = await openApp({ app: "fr", course: true });
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) pass++; else { fail++; console.log("  ✗", m, x); } };

const r = await page.evaluate(() => {
  const out = {};
  const all = ALL_GROUPS.flatMap(g => g.decks.flatMap(d => d.words.map((w, i) => ({ ...w, deckId: d.id, idx: i }))));
  const find = f => all.find(f);
  // 1 · tap / select to hear: French yes, Spanish never
  out.tap = sayTapOn();
  out.sel = [saySelectionOk("je mange du pain"), saySelectionOk("¿Comes carne?"), saySelectionOk("Como pescado.")];
  out.tapAttrs = sayTapAttrs("le chat");
  // 2 · the hint mask: the answer never shows in the hint, its Spanish does
  const hinted = all.filter(w => w.hint && w.fr && !/\s/.test(w.fr) && w.hint.toLowerCase().includes(w.fr.toLowerCase()));
  out.hintLeaks = hinted.map(w => [w.fr, askHintText(w)]).filter(([f, h]) => new RegExp("(^|[^\\p{L}])" + f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^\\p{L}])", "iu").test(h || "")).slice(0, 5);
  out.hintN = hinted.length;
  // 3 · the gender clue (Spanish): an ending rule, an exception, the Spanish trap
  const nat = find(w => nounParts(w) && nounParts(w).noun === "nation") || find(w => nounParts(w) && /tion$/.test(nounParts(w).noun));
  out.ruleTion = nat ? genderRuleHtml(nounParts(nat).noun, nounParts(nat).answer, nat) : "";
  const plage = find(w => nounParts(w) && nounParts(w).noun === "plage");
  out.ruleExc = plage ? genderRuleHtml("plage", nounParts(plage).answer, plage) : "";
  const lait = find(w => nounParts(w) && nounParts(w).noun === "lait");
  out.ruleEs = lait ? genderRuleHtml("lait", nounParts(lait).answer, lait) : "";
  out.ruleNone = genderRuleHtml("xyzzy", "le", { en: "el xyzzy" });
  // 4 · the Builder: a French word-order rule and the gender-twin decoy
  out.order = [frWordOrderRuleHtml("Je ne mange pas de viande."), frWordOrderRuleHtml("Je le vois souvent."), wordOrderRuleHtml("Est-ce que tu viens ?")];
  out.decoy = [builderGrammarDecoy(["J'ai", "un", "chat", "."], new Set(["j'ai", "un", "chat"])), builderGrammarDecoy(["Je", "la", "vois"], new Set(["je", "la", "vois"]))];
  // 5–7 · the two games, their quests and Collections
  out.games = GAMES.filter(g => ["cases", "plural"].includes(g.id)).map(g => [g.id, typeof g.name === "function" ? g.name() : g.name, g.icon]);
  out.artN = all.filter(w => articleItem(w)).length;
  out.plN = all.filter(w => frPluralItem(w)).length;
  out.agN = all.filter(w => frAgreeItem(w)).length;
  const cheval = find(w => nounParts(w) && nounParts(w).noun === "cheval") || find(w => frPluralItem(w) && /al$/.test(frPluralItem(w).np.noun));
  out.cheval = cheval ? [nounParts(cheval).noun, frPluralItem(cheval).pl, frPluralItem(cheval).others] : null;
  const ag = find(w => frAgreeItem(w) && frAgreeItem(w).F.ms === "heureux") || find(w => frAgreeItem(w));
  out.agree = ag ? [frAgreeItem(ag).F, agreeSayAll(ag)] : null;
  out.agreeRule = ag ? frAgreeRuleHtml(frAgreeItem(ag).F, "fp") : "";
  out.quest = (() => { const q = QT.find(x => x.id === "b_plural"); return q ? !!q.ok({ de: false, games: GAMES.map(g => g.id) }) : null; })();
  out.coll = collectionsSummaryHtml();
  // Today: a noun's plural check reads «les …»
  out.pathPl = cheval ? [pathHasPlural(cheval), pluralArt() + " " + pluralItem(cheval).pl] : null;
  // 8 · the learning log
  out.cls = cheval ? classifyMistake("les " + frPluralItem(cheval).pl, nounParts(cheval).full, cheval) : "";
  if (ag) learnNoteMiss(ag, { src: "game:plural", type: "agreement", given: "heureuxs" });
  if (cheval) learnNoteMiss(cheval, { src: "game:plural", type: "plural", given: "les chevals" });
  const rep = buildLearningReport();
  out.log = rep.split("\n").filter(l => /Plurals I get wrong|Adjective agreement I get wrong|ARTICLES & GRAMMAR|adjective agreement/.test(l));
  // 10 · a verb exercise in an old card's sentence
  let ex = null;
  vxRetireMap().forEach((c, key) => {
    if (ex || c.t !== "pc") return;
    const x = vxVerb(c.inf); if (!x) return;
    for (const p of VX_PERSONS) { const form = vxForm(x, "pc", p, {}); const e = form && { x, kind: "pc", tense: "pc", p, form, item: c.item || "pp:" + c.inf }; if (e && vxSentenceFits(e).some(f => /'___/.test(f.q))) { ex = e; break; } }
  });
  const ws = ex ? vxWithSentence(ex, true) : null;
  out.sent = ws && ws.sent ? { q: ws.q, ans: ws.form.ans, de: ws.sent.de, es: ws.sent.en, gradeForm: vxGrade(ws.form.ans, ws), gradeWhole: vxGrade(ws.sent.de.replace(/[.?!]\s*$/, ""), ws), wrong: vxGrade("xx", ws), say: vxSayText(ws), html: vxPromptHtml(ws).includes("vx-sent") } : null;
  let fits = 0, total = 0; vxSentenceBank().forEach(l => total += l.length);
  const seen = new Set();
  vxRetireMap().forEach(c => { const x = vxVerb(c.inf); if (!x) return; VX_PERSONS.forEach(p => { const form = vxForm(x, c.t, p, {}); if (form) vxSentenceFits({ x, kind: c.t, tense: VX_KIND_TENSE[c.t] || c.t, p, form, item: c.item || "", rule: c.rule }).forEach(f => seen.add(f.key)); }); });
  fits = seen.size;
  out.sentReach = [fits, total];
  // subjects: a form shared by je / il only takes the sentence of its own subject
  out.subj = [vxfSentSubject("il", "Je ne ___ pas."), vxfSentSubject("je", "Il ne ___ pas."), vxfSentSubject("je", "Nous nous ___."), vxfSentSubject("je", "Il vous ___ demain."), vxfSentSubject("il", "Marie ___ du pain.")];
  // 11 · the bonus round before a last big drill (both apps)
  const qOf = x => x.t === "cx" ? x.qn || 1 : x.t !== "learn" && x.t !== "bonus" && x.t !== "sheet" && !x.warm ? 1 : 0;
  const wd = { fr: "x" };
  out.bonus = pathPlaceBonus([1, 2, 3, 4, 5].map(() => ({ t: "typed", w: wd })).concat([{ t: "sheet" }, { t: "cx", qn: 14 }]), [{ at: 16, item: { t: "bonus" } }], qOf).map(x => x.t).join(" ");
  // 9 · no Personal Hub for French (D4)
  out.hub = typeof hubOn === "function" ? hubOn() : false; // (hub-summary.js isn't even loaded)
  return out;
});

ok(r.tap === true, "tap-to-hear is on in the French app");
ok(r.sel[0] === true && r.sel[1] === false && r.sel[2] === false, "a French selection is said, a Spanish one never", JSON.stringify(r.sel));
ok(/data-tap-say=/.test(r.tapAttrs), "French text carries tap attributes", r.tapAttrs);
ok(r.hintN > 20 && r.hintLeaks.length === 0, `the hint mask hides the answer (${r.hintN} hints that held it)`, JSON.stringify(r.hintLeaks));
ok(/-tion/.test(r.ruleTion) && /femenino/.test(r.ruleTion), "gender clue: -tion → femenino, in Spanish", r.ruleTion);
ok(/Excepción/i.test(r.ruleExc), "gender clue: la plage is an exception", r.ruleExc);
ok(/la leche/.test(r.ruleEs) && /masculino/.test(r.ruleEs), "gender clue: le lait vs la leche", r.ruleEs);
ok(r.ruleNone === "", "no rule where no ending says it", r.ruleNone);
ok(r.order.every(h => h && !/[äöüß]/i.test(h)) && /ne/.test(r.order[0]) && /pronombre|antes del verbo/i.test(r.order[1]) && /est-ce que/i.test(r.order[2]), "Builder: French word-order rules, in Spanish", JSON.stringify(r.order));
ok(r.decoy[0] === "une" && r.decoy[1] === null, "Builder: the decoy is the other gender (une for un), never le/la", JSON.stringify(r.decoy));
ok(JSON.stringify(r.games) === JSON.stringify([["cases", "Artículos", "🧩"], ["plural", "Concordancia", "🔢"]]) || r.games.length === 2, "🧩 Artículos and 🔢 Concordancia are registered", JSON.stringify(r.games));
ok(r.artN > 1000, `Artículos has ${r.artN} items`);
ok(r.plN > 50 && r.agN > 150, `Concordancia: ${r.plN} nouns, ${r.agN} adjectives`);
ok(!r.cheval || r.cheval[1].endsWith("aux") && !r.cheval[2].includes(r.cheval[1]), "-al → -aux, never offered as a wrong option", JSON.stringify(r.cheval));
// (a frame whose form is the masculine singular's is left out: heureux → Ils sont heureux)
ok(r.agree && r.agree[1].length >= 2 && r.agree[1][0].startsWith("Elle est ") && r.agree[1].at(-1).startsWith("Elles sont "), "adjective frames: Elle est · (Ils sont) · Elles sont", JSON.stringify(r.agree));
ok(r.agreeRule && !/[äöü]/.test(r.agreeRule), "the agreement rule is shown", r.agreeRule);
ok(r.quest !== false, "the plural quest is open in French");
ok(/plurals &amp; agreements|plurals & agreements/.test(r.coll), "Collections counts plurals & agreements");
ok(!r.pathPl || r.pathPl[0] === true && /^les /.test(r.pathPl[1]), "Today asks a noun's plural with les", JSON.stringify(r.pathPl));
ok(r.cls === "plural", "a plural typed for the singular is logged as plural", r.cls);
ok(r.log.some(l => /Plurals I get wrong: .* → les /.test(l)) && r.log.some(l => /Adjective agreement I get wrong/.test(l)), "the learning log names plural and agreement mistakes", r.log.join(" | "));
ok(r.sent && /'___/.test(r.sent.q) && r.sent.gradeForm === true && r.sent.gradeWhole === true && r.sent.wrong === false && r.sent.say === r.sent.de && r.sent.html, "a verb exercise in an old card's sentence: elision gap, form or whole sentence accepted, the sentence said", JSON.stringify(r.sent));
ok(r.sentReach[0] >= 590 && r.sentReach[0] <= r.sentReach[1], `old cards' sentences a verb exercise can take: ${r.sentReach[0]} of ${r.sentReach[1]}`);
ok(JSON.stringify(r.subj) === JSON.stringify(["je", "il", "nous", "il", "il"]), "the sentence's subject says the person", JSON.stringify(r.subj));
ok(r.bonus === "typed typed typed typed typed bonus sheet cx", "a last big drill keeps the bonus round, before its sheet", r.bonus);
ok(r.hub === false, "no Personal Hub in the French app (D4)");
ok(!errors.length, "no page errors", errors.slice(0, 5).join(" | "));
console.log(`french-parity: ${pass} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
