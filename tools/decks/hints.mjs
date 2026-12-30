#!/usr/bin/env node
// No hint gives the answer (both apps): what every card shows while it
// is asked (askHintText, js/hint.js) is compared with the card's answer.
//
//   node tools/decks/hints.mjs          # the German decks; exit 1 when a hint gives its answer away
//   node tools/decks/hints.mjs fr       # the French decks
//   node tools/decks/hints.mjs --list   # also print every hint as it is shown while asked
//
// A leak is: a word of the answer, or one built on it (four letters in a row
// in common; three for a three-letter noun inside a compound: das Amt in
// "Arbeitsamt"); one of the verb's own forms (Präteritum, Partizip II); the
// noun's gender; the abbreviation's full words; the ending the card asks for.
// Words the English prompt already shows don't count. When a new hint fails:
// write it without the answer — or, if the likeness is chance, add it to FINE.
// (In French, what follows the label may name the answer when js/hint.js hides
// it until the answer: «participio de recevoir», «nouveau → nouvelle».)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
// The app's own functions, taken from their files (no browser needed).
const fn = (file, name) => {
  const s = read(file), i = s.search(new RegExp(`^function ${name}\\(`, "m"));
  if (i < 0) throw new Error(`${file}: no ${name}()`);
  const line = s.slice(i, s.indexOf("\n", i));
  return /\}\s*$/.test(line) ? line : s.slice(i, s.indexOf("\n}", i) + 2);
};
const FR = process.argv.includes("fr"), KEY = FR ? "fr" : "de";
const ctx = {};
vm.createContext(ctx);
vm.runInContext([
  `var WORD_KEY = "${KEY}", IS_FRENCH_APP = ${FR}; const _formCache = new Map();`,
  read("js/games-core.js").match(/^const ARTICLE_RE.*$/m)[0],
  ...["stripAccents", "normalizeChars", "normalize"].map(n => fn("js/config.js", n)),
  ...["formOf", "gameForm"].map(n => fn("js/games-core.js", n)),
  read("js/hint.js"),
  ...(FR ? ["french_decks_a1", "french_decks_a2", "french_decks_b1"] : ["german_decks_a1", "german_decks_a2", "german_decks_b1", "jm_deck_sammy"]).map(f => read(`${KEY}/${f}.js`)),
  `var CARDS = [DECKS_A1, DECKS_A2, DECKS_B1${FR ? "" : ", germanWithSammyDecks"}].flatMap(g => g.decks.flatMap(d => d.words.map((w, i) => ({ id: d.id + "_" + i, w, form: gameForm(w), shown: askHintText(w) }))));`,
].join("\n;\n"), ctx);
const { normalize, CARDS, askHintText } = ctx;

// Reviewed: the likeness is chance, a grammar term, or a plain meaning.
const FINE = {
  b1_expressions_20: "ebenso", b1_politics_11: "organising",
  b1_politics_26: "luck", b1_transport_10: "unchanged",
};
// The grammar words hints are written with.
const TERMS = /^(noun|adjective|adverb|verbs?|phrase|plural|partizip|präteritum|plusquamperfekt|futur|infinitiv|konjunktiv|passiv|akkusativ|dativ|genitiv|nominativ|sich|jemandem|etwas|haben|sein|zu)$/i;
const words = s => String(s || "").match(/\p{L}+/gu) || [];
const common = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) while (i + n < a.length && b.includes(a.slice(i, i + n + 1))) n++; return n; };

function leaks({ id, w, form, shown }) {
  const out = [], noun = /^(der|die|das)\s/.test(form);
  const ans = words(form.replace(/^(der|die|das)\s/, "")).map(normalize), en = new Set(words(w.en).map(normalize));
  for (const t of words(String(shown).replace(/\bto \p{L}+/gu, ""))) { // ("to fall, 1st sg." is the English)
    const n = normalize(t);
    if (TERMS.test(t) || en.has(n) || (FINE[id] && normalize(FINE[id]) === n)) continue;
    if (ans.some(a => a === n && (a.length > 2 || !noun))) out.push(`the answer: ${t}`);
    else if (ans.some(a => common(n, a) >= 4)) out.push(`built like the answer: ${t}`);
    else if (noun && /^\p{Lu}/u.test(t) && ans.some(a => a.length === 3 && n.includes(a))) out.push(`a compound of it: ${t}`);
  }
  const s = String(shown);
  if (noun && /\b(masculine|feminine|neuter)\b/i.test(s)) out.push("the gender");
  if (noun && /\b(der|die|das|den|dem|des|[kmds]?ein(e|en|em|er|es)?|im|am|zum|zur|beim|vom)\s+(\p{L}+\s+)?___/iu.test(s)) out.push("the gender, in front of the gap");
  if (/(^|[·—(]\s*)(hat|ist)(\/(hat|ist))?\s+(sich\s+)?(?!for\b|when\b|sich\b)\p{L}/u.test(s)) out.push("a Partizip II");
  if (/^Präteritum\s+(?!of\b|form\b|stem\b)\p{Ll}/u.test(s) || /irregular \((?!sein\)|auxiliary)[^)…]*\p{L}/u.test(s)) out.push("a verb form");
  if (/^\s*(\p{Ll}+\s+){0,2}\p{Ll}+\s*·\s*(hat|ist|Partizip II identical)/u.test(s) && !/verb|separable/.test(s)) out.push("the Präteritum");
  if (/^=|\babbr(\.|eviation:)|\bshort for (?!…|the\b|a\b)|\balso (spelt|written)\b|\bfrom (sich )?\p{Ll}+en\b/u.test(s)) out.push("its other form");
  if (/same preposition as English|German says '/.test(s)) out.push("the preposition, translated");
  if (/(^|\s)-(e|en|er|es|em|n|s|st)\b|stem \+ (?!umlaut)|\b(da|wo) \+/u.test(s)) out.push("the ending / the parts");
  return out;
}

// French. The hints are Spanish, so a likeness counts only where it is not the
// meaning: the conjugation decks' hints are the Spanish forms («vendré»).
const FINE_FR = {
  a1_saludos_2: "saludo", a1_casa_1: "departamento", b1_transporte_40: "aterrizar", b1_ocio_41: "acampar",
  b1_hogar_26: "aspirar", b1_verbos_regulares_45: "presento", b1_verbos_regulares_100: "informarse",
  b1_verbos_irregulares_45: "vendre", b1_verbos_irregulares_48: "vendre", b1_verbos_irregulares_61: "vendre", // (the class: «como vendre»)
};
const TERMS_FR = /^(sustantivo|adjetivo|adverbio|verbo|verbal|expresión|participio|pronombre|preposición|infinitivo|masculino|femenino|ser|estar)$/i;
const ART_FR = /^(le|la|les|l|un|une|de|d|du|des|se|s|à|en|y)$/i;
function leaksFr({ id, w, form, shown }) {
  const out = [], s = String(shown), conj = /_(conjugacion|imparfait|futur|conj_\w+?)_\d+$/.test(id);
  const ans = words(form).filter(t => !ART_FR.test(t)).map(normalize), en = new Set(words(w.en).map(normalize));
  if (!conj) for (const t of words(s)) {
    const n = normalize(t);
    if (TERMS_FR.test(t) || en.has(n) || (FINE_FR[id] && normalize(FINE_FR[id]) === n)) continue;
    if (ans.some(a => a === n && a.length > 1)) out.push(`the answer: ${t}`);
    else if (ans.some(a => common(n, a) >= 4)) out.push(`built like the answer: ${t}`);
    else if (ans.some(a => a.length === 3 && n.includes(a))) out.push(`built on the answer: ${t}`);
  }
  if (/^(le|la|un|une)\s/.test(form) && /\b(masculino|femenino)\b(?!\s*:)/i.test(s)) out.push("the gender");
  if (/^(le|la|un|une)\s/.test(form) && /(^|[^\p{L}])(le|la|un|une|du|au|ma|mon|ta|ton|sa|son|bon|bonne)\s+(___|…)/iu.test(s)) out.push("the gender, in front of the gap");
  if (/\b(femenino|plural|singular):\s*(l[ea]s?\s+|l['’])?(?!l[ea]s?\s|l['’])\p{L}(?![^—;]*___)/iu.test(s)) out.push("its other form");
  if (/\bparticipio (de (se\s+|s['’])?)?(?!de\b|se\s|s['’]|usado\b|concuerda\b)\p{L}/iu.test(s)) out.push("the verb or its participle");
  if (/\babreviatura (familiar )?de \p{L}/iu.test(s)) out.push("the full word");
  if (/\b(se pronuncia|se lee(?! como palabra)|h aspirada)\b|\bdoble \p{L}\b|\by se vuelve\b/iu.test(s)) out.push("its spelling");
  if (/→/.test(s) && !/^si \+/.test(s)) out.push("how it is built");
  if (/\b((je|nous|il)\s+|j['’])(?!ai\b|(y|en|me|te|se|ne|m|t|s)(?!\p{L}))\p{L}/u.test(s) && /verb/i.test(s)) out.push("a verb form");
  return out;
}
const leaksOf = FR ? leaksFr : leaks;

let bad = 0;
const ok = (c, what) => { if (!c) { bad++; console.log("  ✗ " + what); } };
for (const c of CARDS) {
  if (process.argv.includes("--list")) console.log([c.id, c.w.en, c.form, c.shown].join(" | "));
  const l = leaksOf(c);
  ok(!l.length, `${c.id} «${c.w.en}» → ${c.form} — "${c.shown}": ${l.join(", ")}`);
}
// The check itself still sees a leak (German: the four hints reported on 30 Dec 2026, and other kinds).
for (const [de, en, hint] of FR ? [
  ["la livraison", "la entrega", "sustantivo — de la misma familia que livrer"], ["le sang", "la sangre", "sustantivo — doble g"],
  ["le malheur", "la desgracia", "sustantivo — lo contrario de le bonheur"], ["l'ampoule", "el foco", "sustantivo — también ampolla"],
] : [
  ["z.B.", "for example", "= zum Beispiel · also written z. B."], ["das Amt", "the public office", "neuter noun — Arbeitsamt, Finanzamt"],
  ["die Trennung", "the separation", "feminine noun — from trennen"], ["darauf", "about it", "da + r + auf"],
]) ok(leaksOf({ id: "", w: { en }, form: de, shown: askHintText({ [KEY]: de, en, hint }) }).length, `not seen as a leak: ${de} — ${hint}`);
// The mask: a verb's forms are hidden while asked, words about the verb stay.
for (const [de, hint, shown] of FR ? [
  ["reçu", "participio de recevoir — avoir", "participio de … — avoir"], ["la livraison", "sustantivo — livrer = entregar", "sustantivo — … = entregar"],
  ["le veuf", "sustantivo — femenino: la veuve", "sustantivo — femenino: …"], ["la vaisselle", "sustantivo — 'faire la ___' = lavar los trastes", "sustantivo — 'faire … ___' = lavar los trastes"], ["poursuivre", "verbo irregular — como suivre", "verbo irregular — como …"],
  ["mordre", "verbo -re (como vendre)", "verbo -re (como vendre)"], ["la TVA", "sigla — taxe sur la valeur ajoutée", "sigla"],
  ["la hâte", "sustantivo — h aspirada; j'ai ___ = tengo muchas ganas", "sustantivo — j'ai ___ = tengo muchas ganas"], ["l'urgence", "sustantivo femenino — les urgences = sala de urgencias", "sustantivo femenino — les … = sala de …"],
  ["nouvelle", "femenino irregular — nouveau → nouvelle", "femenino irregular"], ["l'homme", "sustantivo masculino (la h no se pronuncia)", "sustantivo masculino"],
  ["si j'avais le temps", "si + imparfait → conditionnel", "si + imparfait → conditionnel"], ["l'expert", "sustantivo masculino — la t no se pronuncia", "sustantivo masculino"],
] : [
  ["eilen", "eilte · hat/ist geeilt", "… · hat/ist …"], ["anwenden", "wandte an · hat angewandt (auch angewendet)", "… · hat … (auch …)"],
  ["teilnehmen", "verb separable irregular (nimmt teil)", "verb separable irregular (…)"], ["reiten", "verb irregular (sein)", "verb irregular (sein)"],
  ["behalten", "behielt · Partizip II identical to the infinitive, no ge-", "… · Partizip II identical to the infinitive, no ge-"],
  ["bog", "separable · the ab- goes to the end · ist abgebogen", "separable · the ab- goes to the end · ist …"],
  ["gezogen", "Präteritum zog · takes hat", "Präteritum … · takes hat"], ["die Entscheidung", "feminine noun — 'eine ___ treffen'", "noun — '… ___ treffen'"],
]) { const s = askHintText({ [KEY]: de, en: "", hint }); ok(s === shown, `${de}: "${s}", not "${shown}"`); }

console.log(bad ? `${bad} of ${CARDS.length} hints to look at` : `no hint gives its answer (${CARDS.length} ${FR ? "French" : "German"} cards)`);
process.exit(bad ? 1 : 0);
