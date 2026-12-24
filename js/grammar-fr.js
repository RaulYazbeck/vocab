// ── FRENCH VERB ENGINE (+ its Spanish twin) ───
// French app only — every entry point returns null in the German app.
//
//   1. FRENCH FORMS — any verb × person × tense: Présent, Passé composé,
//      Imparfait, Plus-que-parfait, Futur proche, Futur, Conditionnel.
//      Regular -er / -ir / -re rules with their spelling changes
//      (commençons, mangeais, achète, appelle, répète, paie) plus a
//      table of irregular bases; compounds inherit from their base
//      (devenir ← venir, comprendre ← prendre, inscrire ← -crire).
//      Every form also comes split into its parts — stem, tense
//      marker, person ending, auxiliary — for the colour reveal.
//
//   2. SPANISH MEANINGS — the same person × tense in Spanish (México:
//      vous = ustedes; passé composé = pretérito: "as été" → "tú
//      fuiste"), from the Spanish the decks give the verb ("tomar"
//      for prendre). Regular rules + stem changes + irregular bases.
//
//   3. DECK EVIDENCE — like grammar-de.js: a verb (or tense) whose
//      forms disagree with a conjugation card is dropped, and so is a
//      Spanish tense that disagrees with a card's Spanish hint
//      ("seré / estaré"). The engine never shows a form the decks
//      contradict.
// ─────────────────────────────────────────────

const GR_FR = typeof WORD_KEY !== "undefined" && WORD_KEY === "fr";

const FR_PERSONS = ["je", "tu", "il", "nous", "vous", "ils"];
const FR_PERSON_LABEL = { je: "je", tu: "tu", il: "il/elle/on", nous: "nous", vous: "vous", ils: "ils/elles" };
// Timeline order (oldest → latest, then the "if…" cloud).
const FR_TENSES = [
  { id: "pq", name: "Plus-que-parfait" }, { id: "pc", name: "Passé composé" }, { id: "im", name: "Imparfait" },
  { id: "pr", name: "Présent" }, { id: "fp", name: "Futur proche" }, { id: "fu", name: "Futur" }, { id: "co", name: "Conditionnel" },
];
const FR_TENSE_BY_ID = Object.fromEntries(FR_TENSES.map(t => [t.id, t]));

const FR_VOWEL_RE = /^[aeiouyàâäéèêëîïôöùûüœæ]/i;
const FR_H_ASP_RE = /^(ha[iï]r|hai[st]$|haï|hach|hâ?t|han[dt]|harc|haus|heurt|his|hoch|hont|hu[eé]r|hurl|hiss|hériss|hal[eè]t|hasard|heurt)/i;
function frElides(s) { s = String(s || ""); return FR_VOWEL_RE.test(s) || (/^h/i.test(s) && !FR_H_ASP_RE.test(s)); }

// ── 1. FRENCH FORMS ───────────────────────────
// Irregular bases: "présent ×6 | participe passé | futur stem", options:
//   pfx: prefixes that make compounds of the base (devenir, apprendre)
//   sfx: a bound base that only exists inside compounds (-crire, -duire)
//   aux: "être" · imp: imparfait stem · only: impersonal (il only)
const FR_IRR = {
  "être": ["suis es est sommes êtes sont", "été", "ser", { imp: "ét" }],
  "avoir": ["ai as a avons avez ont", "eu", "aur"],
  "aller": ["vais vas va allons allez vont", "allé", "ir", { aux: "être" }],
  "faire": ["fais fais fait faisons faites font", "fait", "fer", { pfx: ["dé", "re", "satis", "contre"] }],
  "dire": ["dis dis dit disons dites disent", "dit", "dir", { pfx: ["re"] }],
  "interdire": ["interdis interdis interdit interdisons interdisez interdisent", "interdit", "interdir"],
  "prédire": ["prédis prédis prédit prédisons prédisez prédisent", "prédit", "prédir"],
  "contredire": ["contredis contredis contredit contredisons contredisez contredisent", "contredit", "contredir"],
  "venir": ["viens viens vient venons venez viennent", "venu", "viendr", { aux: "être", pfx: ["de", "re", "sou", "pré", "con", "inter", "par", "sur", "pro", "circon", "contre", "sub"] }],
  "tenir": ["tiens tiens tient tenons tenez tiennent", "tenu", "tiendr", { pfx: ["appar", "ob", "re", "con", "main", "sou", "dé", "entre", "abs"] }],
  "pouvoir": ["peux peux peut pouvons pouvez peuvent", "pu", "pourr"],
  "vouloir": ["veux veux veut voulons voulez veulent", "voulu", "voudr"],
  "devoir": ["dois dois doit devons devez doivent", "dû", "devr"],
  "savoir": ["sais sais sait savons savez savent", "su", "saur"],
  "voir": ["vois vois voit voyons voyez voient", "vu", "verr", { pfx: ["re", "entre"] }],
  "prévoir": ["prévois prévois prévoit prévoyons prévoyez prévoient", "prévu", "prévoir"],
  "croire": ["crois crois croit croyons croyez croient", "cru", "croir"],
  "boire": ["bois bois boit buvons buvez boivent", "bu", "boir"],
  "prendre": ["prends prends prend prenons prenez prennent", "pris", "prendr", { pfx: ["ap", "com", "re", "sur", "entre", "dé", "ré", "désap"] }],
  "mettre": ["mets mets met mettons mettez mettent", "mis", "mettr", { pfx: ["per", "pro", "ad", "re", "sou", "com", "trans", "entre", "ad", "o", "dé"] }],
  "lire": ["lis lis lit lisons lisez lisent", "lu", "lir", { pfx: ["re", "é"] }],
  "crire": ["cris cris crit crivons crivez crivent", "crit", "crir", { sfx: true, pfx: ["é", "dé", "ins", "pres", "sous", "trans", "circons", "pros", "ré", "réé", "rés"] }],
  "vivre": ["vis vis vit vivons vivez vivent", "vécu", "vivr", { pfx: ["sur", "re"] }],
  "suivre": ["suis suis suit suivons suivez suivent", "suivi", "suivr", { pfx: ["pour"] }],
  "connaître": ["connais connais connaît connaissons connaissez connaissent", "connu", "connaîtr", { pfx: ["re", "mé"] }],
  "paraître": ["parais parais paraît paraissons paraissez paraissent", "paru", "paraîtr", { pfx: ["ap", "dis", "re", "com"] }],
  "naître": ["nais nais naît naissons naissez naissent", "né", "naîtr", { aux: "être", pfx: ["re"] }],
  "partir": ["pars pars part partons partez partent", "parti", "partir", { aux: "être", pfx: ["re"] }],
  "sortir": ["sors sors sort sortons sortez sortent", "sorti", "sortir", { aux: "être", pfx: ["res"] }],
  "dormir": ["dors dors dort dormons dormez dorment", "dormi", "dormir", { pfx: ["en", "ren"] }],
  "sentir": ["sens sens sent sentons sentez sentent", "senti", "sentir", { pfx: ["res", "con", "pres"] }],
  "servir": ["sers sers sert servons servez servent", "servi", "servir", { pfx: ["des", "res"] }],
  "mentir": ["mens mens ment mentons mentez mentent", "menti", "mentir", { pfx: ["dé"] }],
  "ouvrir": ["ouvre ouvres ouvre ouvrons ouvrez ouvrent", "ouvert", "ouvrir", { pfx: ["r", "entr"] }],
  "couvrir": ["couvre couvres couvre couvrons couvrez couvrent", "couvert", "couvrir", { pfx: ["dé", "re", "redé"] }],
  "offrir": ["offre offres offre offrons offrez offrent", "offert", "offrir"],
  "souffrir": ["souffre souffres souffre souffrons souffrez souffrent", "souffert", "souffrir"],
  "cueillir": ["cueille cueilles cueille cueillons cueillez cueillent", "cueilli", "cueiller", { pfx: ["ac", "re"] }],
  "courir": ["cours cours court courons courez courent", "couru", "courr", { pfx: ["par", "se", "ac", "re", "con", "dis", "en"] }],
  "mourir": ["meurs meurs meurt mourons mourez meurent", "mort", "mourr", { aux: "être" }],
  "cevoir": ["çois çois çoit cevons cevez çoivent", "çu", "cevr", { sfx: true, pfx: ["re", "aper", "dé", "con", "per"] }],
  "asseoir": ["assieds assieds assied asseyons asseyez asseyent", "assis", "assiér", { pfx: ["r"] }],
  "falloir": ["faut faut faut faut faut faut", "fallu", "faudr", { only: "il", imp: "fall" }],
  "pleuvoir": ["pleut pleut pleut pleut pleut pleut", "plu", "pleuvr", { only: "il", imp: "pleuv" }],
  "valoir": ["vaux vaux vaut valons valez valent", "valu", "vaudr"],
  "rire": ["ris ris rit rions riez rient", "ri", "rir", { pfx: ["sou"] }],
  "duire": ["duis duis duit duisons duisez duisent", "duit", "duir", { sfx: true, pfx: ["con", "pro", "ré", "tra", "intro", "dé", "sé", "in", "re", "repro", "recon"] }],
  "truire": ["truis truis truit truisons truisez truisent", "truit", "truir", { sfx: true, pfx: ["cons", "dé", "ins", "recons"] }],
  "cuire": ["cuis cuis cuit cuisons cuisez cuisent", "cuit", "cuir", { pfx: ["re"] }],
  "plaire": ["plais plais plaît plaisons plaisez plaisent", "plu", "plair", { pfx: ["dé", "com"] }],
  "taire": ["tais tais tait taisons taisez taisent", "tu", "tair"],
  "eindre": ["eins eins eint eignons eignez eignent", "eint", "eindr", { sfx: true, pfx: ["ét", "p", "att", "t", "c", "f", "dép", "rest", "ast"] }],
  "oindre": ["oins oins oint oignons oignez oignent", "oint", "oindr", { sfx: true, pfx: ["j", "rej", "adj", "conj"] }],
  "aindre": ["ains ains aint aignons aignez aignent", "aint", "aindr", { sfx: true, pfx: ["cr", "pl", "contr"] }],
  "battre": ["bats bats bat battons battez battent", "battu", "battr", { pfx: ["com", "a", "dé", "re"] }],
  "rompre": ["romps romps rompt rompons rompez rompent", "rompu", "rompr", { pfx: ["inter", "cor"] }],
  "vaincre": ["vaincs vaincs vainc vainquons vainquez vainquent", "vaincu", "vaincr", { pfx: ["con"] }],
  "clure": ["clus clus clut cluons cluez cluent", "clu", "clur", { sfx: true, pfx: ["con", "ex", "in"] }],
  "résoudre": ["résous résous résout résolvons résolvez résolvent", "résolu", "résoudr"],
  "quérir": ["quiers quiers quiert quérons quérez quièrent", "quis", "querr", { sfx: true, pfx: ["ac", "con", "re", "en"] }],
  "fuir": ["fuis fuis fuit fuyons fuyez fuient", "fui", "fuir", { pfx: ["en"] }],
  "suffire": ["suffis suffis suffit suffisons suffisez suffisent", "suffi", "suffir"],
  "envoyer": ["envoie envoies envoie envoyons envoyez envoient", "envoyé", "enverr", { pfx: ["r"] }],
  "acquérir": null, // via -quérir
};
// Verbs that look like a compound of an irregular base but conjugate
// like finir (répartir: nous répartissons).
const FR_FINIR_ALSO = new Set(["répartir", "impartir", "assortir", "investir", "ressortir_"]);
// Passé composé with être (besides every reflexive verb).
const FR_ETRE = new Set(["aller", "venir", "devenir", "revenir", "parvenir", "intervenir", "survenir", "provenir", "arriver", "partir", "repartir",
  "sortir", "ressortir", "entrer", "rentrer", "monter", "remonter", "descendre", "redescendre", "rester", "tomber", "retomber", "retourner",
  "naître", "renaître", "mourir", "décéder", "apparaître", "advenir"]);
// -eler / -eter verbs that take è instead of doubling the consonant.
const FR_E_GRAVE_LT = new Set(["acheter", "racheter", "geler", "dégeler", "congeler", "surgeler", "peler", "modeler", "harceler", "marteler",
  "ciseler", "haleter", "déceler", "écarteler", "crocheter", "fureter", "celer"]);
// Never conjugated by the rules (rare / defective / unclear).
const FR_SKIP = new Set(["haïr", "gésir", "faillir", "bouillir", "vêtir", "revêtir", "maudire", "coudre", "moudre", "traire", "braire", "frire", "clore", "éclore", "luire", "nuire", "ouïr", "seoir", "choir", "déchoir", "mouvoir", "émouvoir", "promouvoir", "pourvoir", "surseoir"]);

const FR_ENDS = {
  pr_er: ["e", "es", "e", "ons", "ez", "ent"],
  im: ["ais", "ais", "ait", "ions", "iez", "aient"],
  fu: ["ai", "as", "a", "ons", "ez", "ont"],
};

function frIrrFor(inf) {
  if (FR_IRR[inf]) return { base: inf, pre: "", d: FR_IRR[inf] };
  let best = null;
  for (const base in FR_IRR) {
    const d = FR_IRR[base];
    if (!d || !inf.endsWith(base) || inf.length <= base.length) continue;
    const pre = inf.slice(0, -base.length);
    const o = d[3] || {};
    if (!(o.pfx || []).includes(pre)) continue;
    if (!best || base.length > best.base.length) best = { base, pre, d };
  }
  return best;
}

const _frFormsCache = new Map();
// The verb's whole paradigm → F, or null when the engine can't vouch
// for it. inf may carry its reflexive pronoun ("se lever", "s'habiller").
function frForms(inf) {
  if (!GR_FR && typeof module === "undefined") return null;
  inf = String(inf || "").trim().toLowerCase();
  if (_frFormsCache.has(inf)) return _frFormsCache.get(inf);
  const F = _frForms(inf);
  _frFormsCache.set(inf, F);
  return F;
}
function _frForms(full) {
  let refl = false, inf = full;
  const rm = full.match(/^(?:se\s+|s['’])(.+)$/);
  if (rm) { refl = true; inf = rm[1]; }
  if (!/^[a-zàâäéèêëîïôöùûüç]+$/.test(inf) || FR_SKIP.has(inf)) return null;
  const F = { inf: full, bare: inf, refl, pr: null, im: null, fu: null, pp: "", aux: "avoir", only: null, irr: false, group: "" };
  const irr = FR_FINIR_ALSO.has(inf) ? null : frIrrFor(inf);
  if (irr) {
    const [prS, pp, fut, o = {}] = irr.d;
    const pre = irr.pre;
    F.pr = prS.split(" ").map(x => pre + x);
    F.pp = pre + pp;
    F.futStem = pre + fut;
    F.irr = true; F.group = "irr"; F.base = irr.base;
    if (o.only) F.only = o.only;
    // A base's être passes to a compound only through FR_ETRE below
    // (devenir, revenir… yes; prévenir, convenir: j'ai prévenu).
    if (o.aux && !pre) F.aux = o.aux;
    F.impStem = o.imp ? pre + o.imp : F.pr[3].slice(0, -3);
  } else if (/er$/.test(inf) && inf.length > 2) {
    if (inf === "aller") return null;
    const st = inf.slice(0, -2);
    let boot = st, fut = inf;
    let m;
    if (/[ou]yer$/.test(inf)) { boot = st.slice(0, -1) + "i"; fut = boot + "er"; }
    else if (/ayer$/.test(inf)) { boot = st.slice(0, -1) + "i"; fut = boot + "er"; F.alt = { boot: st, fut: inf }; }
    else if ((m = st.match(/^(.*[^aeiouyàâäéèêëîïôöùûü])e([bcdfghjklmnpqrstvwxz])$/)) && !/[cg]$/.test(st)) {
      boot = (/[lt]/.test(m[2]) && !FR_E_GRAVE_LT.has(inf)) ? m[1] + "e" + m[2] + m[2] : m[1] + "è" + m[2];
      fut = boot + "er";
    } else if ((m = st.match(/^(.*)é([bcdfghjklmnpqrstvwxzç]+)$/))) {
      boot = m[1] + "è" + m[2];
    }
    const nousSt = /c$/.test(st) ? st.slice(0, -1) + "ç" : /g$/.test(st) ? st + "e" : st;
    F.pr = [boot + "e", boot + "es", boot + "e", nousSt + "ons", st + "ez", boot + "ent"];
    F.pp = st + "é";
    F.futStem = fut;
    F.impStem = nousSt;
    F.group = "er";
  } else if (/ir$/.test(inf)) {
    const st = inf.slice(0, -2);
    F.pr = [st + "is", st + "is", st + "it", st + "issons", st + "issez", st + "issent"];
    F.pp = st + "i";
    F.futStem = inf;
    F.impStem = st + "iss";
    F.group = "ir";
  } else if (/[^p]dre$/.test(inf) && !/(ein|oin|ain|soud|coud|moud)dre$/.test(inf)) {
    const st = inf.slice(0, -2);
    F.pr = [st + "s", st + "s", st, st + "ons", st + "ez", st + "ent"];
    F.pp = st + "u";
    F.futStem = st + "r";
    F.impStem = st;
    F.group = "re";
  } else return null;
  if (FR_ETRE.has(inf) || refl) F.aux = "être";
  // Imparfait: the nous stem + -ais… (mangeais / mangions, commençais / commencions).
  const softI = s => s.replace(/ç$/, "c").replace(/([g])e$/, "$1");
  F.im = FR_ENDS.im.map((e, i) => (i === 3 || i === 4 ? softI(F.impStem) : F.impStem) + e);
  F.fu = FR_ENDS.fu.map(e => F.futStem + e);
  F.co = FR_ENDS.im.map(e => F.futStem + e);
  return F;
}

const FR_AUX = {
  avoir: { pr: ["ai", "as", "a", "avons", "avez", "ont"], im: ["avais", "avais", "avait", "avions", "aviez", "avaient"] },
  "être": { pr: ["suis", "es", "est", "sommes", "êtes", "sont"], im: ["étais", "étais", "était", "étions", "étiez", "étaient"] },
};
const FR_ALLER_PR = ["vais", "vas", "va", "allons", "allez", "vont"];
const FR_REFL = ["me", "te", "se", "nous", "vous", "se"];
// The participle as the subject needs it (être: allée, allés, allées).
function frAgree(pp, i, fem) {
  const pl = i >= 3;
  let s = pp;
  if (fem) s = /e$/.test(s) && !/é$/.test(s) ? s : s.replace(/û$/, "u") + "e";
  if (pl && !/[sx]$/.test(s)) s = s.replace(/û$/, "u") + "s";
  return s;
}
function frReflBefore(i, word) {
  const p = FR_REFL[i];
  return (p === "me" || p === "te" || p === "se") && frElides(word) ? p[0] + "'" : p + " ";
}

// One person × tense → { form, full, parts, aux } or null.
//   form  — what the card shows: "allons", "as été", "me suis levé"
//   full  — with the subject pronoun, for audio: "nous allons", "j'ai été"
//   parts — [{ t: text, k: "s"|"t"|"p"|"x"|" " }] stem / tense / person / reflexive
//   fem   — être compounds agree: "est allée", "sont arrivées"
function frCell(F, tense, person, opts = {}) {
  if (!F) return null;
  const i = FR_PERSONS.indexOf(person);
  if (i < 0) return null;
  if (F.only && person !== F.only) return null;
  const fem = !!opts.fem && (tense === "pc" || tense === "pq") && F.aux === "être";
  const R = F.refl ? i : -1;
  let parts = [];
  const add = (t, k) => { if (t) parts.push({ t, k }); };
  const refl = next => { if (R >= 0) add(frReflBefore(R, next).trim(), "x"); };
  const space = () => add(" ", " ");
  if (tense === "pr") {
    const f = F.pr[i];
    if (R >= 0) { refl(f); if (!/'$/.test(parts[parts.length - 1].t)) space(); }
    parts.push(...frSplitPr(F, f, i));
  } else if (tense === "im") {
    const f = F.im[i];
    if (R >= 0) { refl(f); if (!/'$/.test(parts[parts.length - 1].t)) space(); }
    const end = FR_ENDS.im[i], stem = f.slice(0, -end.length);
    const mark = end.startsWith("ai") ? "ai" : "i";
    add(stem, "s"); add(mark, "t"); add(end.slice(mark.length), "p");
  } else if (tense === "fu" || tense === "co") {
    const f = (tense === "fu" ? F.fu : F.co)[i];
    if (R >= 0) { refl(f); if (!/'$/.test(parts[parts.length - 1].t)) space(); }
    const end = (tense === "fu" ? FR_ENDS.fu : FR_ENDS.im)[i];
    const stem = F.futStem.slice(0, -1);
    if (tense === "fu") { add(stem, "s"); add("r", "t"); add(end, "p"); }
    else { const mark = end.startsWith("ai") ? "rai" : "ri"; add(stem, "s"); add(mark, "t"); add(end.slice(mark.length - 1), "p"); }
  } else if (tense === "pc" || tense === "pq") {
    const aux = FR_AUX[F.aux][tense === "pc" ? "pr" : "im"][i];
    if (R >= 0) { refl(aux); if (!/'$/.test(parts[parts.length - 1].t)) space(); }
    if (tense === "pc") add(aux, "p");
    else { const end = FR_ENDS.im[i], st = aux.slice(0, -end.length), mark = end.startsWith("ai") ? "ai" : "i"; add(st, "s"); add(mark, "t"); add(end.slice(mark.length), "p"); }
    space();
    add(F.aux === "être" ? frAgree(F.pp, i, fem) : F.pp, "t");
  } else if (tense === "fp") {
    const a = FR_ALLER_PR[i];
    add(a, "p"); space();
    if (R >= 0) { refl(F.bare); if (!/'$/.test(parts[parts.length - 1].t)) space(); }
    add(F.bare, "t");
  } else return null;
  const form = parts.map(p => p.t).join("");
  // (a feminine compound is said with its feminine subject: «elles sont allées»)
  const subj = fem && person === "il" ? "elle" : fem && person === "ils" ? "elles" : person;
  const full = (person === "je" && frElides(form) ? "j'" : subj + " ") + form;
  return { form, full, parts, aux: tense === "pc" || tense === "pq" ? F.aux : "" };
}
// Présent: stem + person ending where the form shows one ("parl|ons",
// "fin|issons"); a form with no clean ending (suis, vais, a) stays whole.
function frSplitPr(F, f, i) {
  if (["être", "avoir", "aller"].includes(F.base)) return [{ t: f, k: "p" }];
  const ends = [["e", "s", "x"], ["es", "s", "x"], ["e", "t", "d", "c"], ["issons", "ons"], ["issez", "ez", "es"], ["issent", "ent", "ont"]][i];
  for (const e of ends) {
    if (f.endsWith(e) && f.length > e.length + (i >= 3 ? 0 : 1)) {
      const st = f.slice(0, -e.length);
      if (!st) break;
      // "iss" belongs to the stem (finir type): fin|iss|ons — still the nous ending.
      if (e.startsWith("iss")) return [{ t: st, k: "s" }, { t: "iss", k: "s" }, { t: e.slice(3), k: "p" }];
      return [{ t: st, k: "s" }, { t: e, k: "p" }];
    }
  }
  return [{ t: f, k: "p" }];
}

// ── 2. SPANISH (the meanings of the French app) ──
// Persons as the French app maps them: je yo · tu tú · il él ·
// nous nosotros · vous ustedes · ils ellos. ustedes = the ellos form.
const ES_PRON = ["yo", "tú", "él", "nosotros", "ustedes", "ellos"];
const ES_IDX = [0, 1, 2, 3, 4, 4]; // French person → Spanish form (5 forms: yo tú él nos ellos)
const ES_REFL = ["me", "te", "se", "nos", "se", "se"];
const ES_INF_ENC = ["me", "te", "se", "nos", "se", "se"];
// Irregular bases. pr: whole present (5 forms) · yo: just yo ·
// ptS: strong preterite stem (tuv-) · ptJ: -eron after j (dijeron) ·
// pt: whole preterite · im: whole imperfect · fut: future stem · pp ·
// stem: present stem change ("ie" | "ue" | "i") · pfx: compound prefixes.
const ES_IRR = {
  ser: { pr: "soy eres es somos son", pt: "fui fuiste fue fuimos fueron", im: "era eras era éramos eran", pp: "sido" },
  ir: { pr: "voy vas va vamos van", pt: "fui fuiste fue fuimos fueron", im: "iba ibas iba íbamos iban", pp: "ido" },
  estar: { pr: "estoy estás está estamos están", ptS: "estuv" },
  haber: { pr: "he has ha hemos han", ptS: "hub", fut: "habr" },
  tener: { pr: "tengo tienes tiene tenemos tienen", ptS: "tuv", fut: "tendr", pfx: ["ob", "man", "con", "de", "sos", "re", "entre", "a"] },
  venir: { pr: "vengo vienes viene venimos vienen", ptS: "vin", fut: "vendr", pfx: ["pre", "con", "inter", "pro", "sobre", "re"] },
  poner: { yo: "pongo", ptS: "pus", fut: "pondr", pp: "puesto", pfx: ["com", "pro", "su", "im", "dis", "ex", "o", "re", "pos", "de", "trans"] },
  hacer: { yo: "hago", ptS: "hic", pt3: "hizo", fut: "har", pp: "hecho", pfx: ["des", "re"] },
  satisfacer: { yo: "satisfago", ptS: "satisfic", pt3: "satisfizo", fut: "satisfar", pp: "satisfecho" },
  decir: { pr: "digo dices dice decimos dicen", ptS: "dij", ptJ: true, fut: "dir", pp: "dicho", pfx: ["contra", "pre"] },
  traer: { yo: "traigo", ptS: "traj", ptJ: true, pfx: ["a", "dis", "con", "re", "sus"] },
  caer: { yo: "caigo", pfx: ["re", "de"] },
  "oír": { pr: "oigo oyes oye oímos oyen" },
  dar: { pr: "doy das da damos dan", pt: "di diste dio dimos dieron" },
  ver: { pr: "veo ves ve vemos ven", pt: "vi viste vio vimos vieron", im: "veía veías veía veíamos veían", pp: "visto" },
  saber: { yo: "sé", ptS: "sup", fut: "sabr" },
  caber: { yo: "quepo", ptS: "cup", fut: "cabr" },
  poder: { stem: "ue", ptS: "pud", fut: "podr" },
  querer: { stem: "ie", ptS: "quis", fut: "querr" },
  andar: { ptS: "anduv" },
  salir: { yo: "salgo", fut: "saldr", pfx: ["sobre"] },
  valer: { yo: "valgo", fut: "valdr", pfx: ["equi"] },
  ducir: { yo: "duzco", ptS: "duj", ptJ: true, sfx: true, pfx: ["con", "tra", "pro", "re", "intro", "de", "in", "se", "repro"] },
  morir: { stem: "ue", pp: "muerto" },
  oler: { pr: "huelo hueles huele olemos huelen" },
  "reír": { pr: "río ríes ríe reímos ríen", pt: "reí reíste rio reímos rieron", pfx: ["son"] },
  "freír": { pr: "frío fríes fríe freímos fríen", pt: "freí freíste frio freímos frieron", pp: "frito" },
  abrir: { pp: "abierto", pfx: ["entre", "re"] },
  cubrir: { pp: "cubierto", pfx: ["des", "en", "re"] },
  scribir: { pp: "scrito", sfx: true, pfx: ["e", "de", "in", "pre", "su", "tran", "pro", "re"] },
  romper: { pp: "roto" },
  volver: { stem: "ue", pp: "vuelto", pfx: ["de", "en", "re"] },
  solver: { stem: "ue", pp: "suelto", sfx: true, pfx: ["re", "ab", "di"] },
  imprimir: { pp: "impreso" },
  elegir: { stem: "i" }, corregir: { stem: "i" },
  jugar: { stem: "ue" },
  adquirir: { pr: "adquiero adquieres adquiere adquirimos adquieren" },
  prohibir: { pr: "prohíbo prohíbes prohíbe prohibimos prohíben" },
  reunir: { pr: "reúno reúnes reúne reunimos reúnen" },
};
const ES_IE = new Set(("pensar empezar comenzar cerrar despertar sentar entender perder preferir sentir mentir divertir encender defender nevar recomendar " +
  "calentar negar regar confesar atravesar gobernar apretar advertir convertir sugerir hervir herir consentir merendar fregar tropezar quebrar " +
  "temblar enterrar sembrar manifestar extender descender ascender atender tender encerrar arrepentir requerir invertir referir transferir " +
  "inferir digerir diferir interferir").split(" "));
const ES_UE = new Set(("encontrar contar costar mostrar recordar acordar acostar almorzar soñar probar mover llover doler colgar rogar sonar " +
  "volar aprobar demostrar torcer cocer soler morder renovar forzar esforzar descolgar apostar tostar consolar avergonzar recostar dormir " +
  "comprobar resonar promover remover conmover").split(" "));
const ES_I = new Set(("pedir repetir servir seguir conseguir perseguir vestir medir despedir impedir competir gemir rendir elegir corregir " +
  "reír sonreír freír expedir derretir").split(" "));
// A stem-changing verb keeps its change with a prefix (desvestir, proseguir, descontar).
const ES_SET_PFX = ["des", "re", "de", "con", "pro", "per", "com", "im", "ex", "sobre", "entre"];
function esInSet(set, inf) {
  if (set.has(inf)) return true;
  return ES_SET_PFX.some(p => inf.startsWith(p) && set.has(inf.slice(p.length)));
}
const ES_IAR = new Set(("enviar confiar desconfiar esquiar guiar vaciar enfriar ampliar fotografiar variar desviar criar fiar espiar resfriar averiar " +
  "desafiar contrariar hastiar rociar reenviar").split(" "));
const ES_UAR = new Set("continuar actuar evaluar graduar situar acentuar insinuar efectuar habituar perpetuar".split(" "));
// Spanish verbs whose subject is the thing liked / hurting — "yo gusto"
// would be wrong: no meaning row for them.
const ES_NO = new Set(["gustar", "doler", "encantar", "interesar", "importar", "fascinar", "apetecer", "parecer_", "hacer falta"]);

function esStrip(s) { return s.replace(/[áéíóú]/g, c => ({ á: "a", é: "e", í: "i", ó: "o", ú: "u" })[c]); }
function esIrrFor(inf) {
  if (ES_IRR[inf] && !ES_IRR[inf].sfx) return { base: inf, pre: "", d: ES_IRR[inf] };
  let best = null;
  for (const base in ES_IRR) {
    if (!inf.endsWith(base) || inf.length <= base.length) continue;
    const pre = inf.slice(0, -base.length), d = ES_IRR[base];
    if (!(d.pfx || []).includes(pre)) continue;
    if (!best || base.length > best.base.length) best = { base, pre, d };
  }
  return best;
}
// Change the last e / o / u of a stem.
function esStemChange(stem, kind) {
  // The u of gu / qu is silent: seguir → sigue, not "seguie".
  const gu = stem.match(/([gq])u$/);
  if (gu) return esStemChange(stem.slice(0, -2) + gu[1].toUpperCase(), kind).replace(/[GQ]$/, c => c.toLowerCase() + "u");
  const re = kind === "ue" ? /(o|u)(?=[^aeiouáéíóú]*$)/ : /e(?=[^aeiouáéíóú]*$)/;
  const m = stem.match(re);
  if (!m) return stem;
  const to = kind === "ue" ? (m[1] === "u" ? "ue" : "ue") : kind === "ie" ? "ie" : "i";
  const i = m.index;
  let s = stem.slice(0, i) + to + stem.slice(i + 1);
  if (kind === "ue" && i === 0 && m[1] === "o") s = "hue" + stem.slice(1); // oler → huele
  return s;
}

const _esCache = new Map();
// A Spanish infinitive (maybe reflexive, maybe with words after it:
// "llamar por teléfono") → E with 5-form rows per tense, or null.
function esForms(phrase) {
  phrase = String(phrase || "").trim().toLowerCase();
  if (_esCache.has(phrase)) return _esCache.get(phrase);
  const E = _esForms(phrase);
  _esCache.set(phrase, E);
  return E;
}
function _esForms(phrase) {
  const words = phrase.split(/\s+/);
  let inf = words[0];
  const rest = words.slice(1).join(" ");
  if (ES_NO.has(inf) || ES_NO.has(phrase)) return null;
  let refl = false;
  if (/[aeií]rse$/.test(inf)) { refl = true; inf = inf.slice(0, -2); }
  if (!/^[a-záéíóúñü]*(ar|er|ir|ír)$/.test(inf)) return null;
  const irr = esIrrFor(inf);
  const d = irr ? irr.d : {};
  const pre = irr ? irr.pre : "";
  const P = s => s.split(" ").map(x => pre + x);
  const conj = inf.slice(-2).replace("í", "i"); // ar / er / ir
  const stem = inf.slice(0, -2);
  const kind = d.stem || (esInSet(ES_IE, inf) ? "ie" : esInSet(ES_UE, inf) ? "ue" : esInSet(ES_I, inf) ? "i" : "");
  const vowelStem = /[aeo]$/.test(stem) && conj !== "ar"; // leer, caer, oír, creer
  const uir = /[^g]uir$/.test(inf) || /^uir$/.test(inf);
  // ── presente
  let pr;
  if (d.pr) pr = P(d.pr);
  else {
    const endP = conj === "ar" ? ["o", "as", "a", "amos", "an"] : conj === "er" ? ["o", "es", "e", "emos", "en"] : ["o", "es", "e", "imos", "en"];
    let boot = kind ? esStemChange(stem, kind) : stem;
    if (ES_IAR.has(inf)) boot = stem.replace(/i$/, "í");
    if (ES_UAR.has(inf)) boot = stem.replace(/u$/, "ú");
    if (uir) boot = stem + "y";
    pr = endP.map((e, i) => (i === 3 ? stem : boot) + e);
    // yo spelling: escojo, sigo, conozco, venzo
    let yo = pr[0];
    if (d.yo) yo = pre + d.yo;
    else if (/g$/.test(boot) && conj !== "ar") yo = boot.slice(0, -1) + "jo";
    else if (/gu$/.test(boot) && conj === "ir") yo = boot.slice(0, -2) + "go";
    else if (/[aeiouáéíóú]c$/.test(stem) && conj !== "ar") yo = stem.slice(0, -1) + "zco";
    else if (/[^aeiouáéíóú]c$/.test(stem) && conj !== "ar") yo = boot.slice(0, -1) + "zo";
    pr[0] = yo;
  }
  // ── pretérito
  let pt;
  if (d.pt) pt = P(d.pt).map(x => pre && /rio$/.test(x) ? x.replace(/rio$/, "rió") : x); // rio, but sonrió
  else if (d.ptS) {
    const s = pre + d.ptS;
    pt = [s + "e", s + "iste", d.pt3 ? pre + d.pt3 : s + "o", s + "imos", s + (d.ptJ ? "eron" : "ieron")];
  } else if (conj === "ar") {
    const yoSt = /c$/.test(stem) ? stem.slice(0, -1) + "qu" : /gu$/.test(stem) ? stem.slice(0, -2) + "gü" : /g$/.test(stem) ? stem + "u" : /z$/.test(stem) ? stem.slice(0, -1) + "c" : stem;
    pt = [yoSt + "é", stem + "aste", stem + "ó", stem + "amos", stem + "aron"];
  } else if (vowelStem || uir) {
    pt = uir ? [stem + "í", stem + "iste", stem + "yó", stem + "imos", stem + "yeron"]
      : [stem + "í", stem + "íste", stem + "yó", stem + "ímos", stem + "yeron"];
  } else {
    const s3 = conj === "ir" && kind === "ue" ? esStemChange(stem, "ue").replace("ue", "u") : conj === "ir" && (kind === "ie" || kind === "i") ? esStemChange(stem, "i") : stem;
    pt = [stem + "í", stem + "iste", s3 + "ió", stem + "imos", s3 + "ieron"];
    // seguir → siguió; "gui" keeps the u
  }
  // ── imperfecto
  const im = d.im ? P(d.im) : conj === "ar" ? ["aba", "abas", "aba", "ábamos", "aban"].map(e => stem + e) : ["ía", "ías", "ía", "íamos", "ían"].map(e => stem + e);
  // ── futuro / condicional
  const fst = d.fut ? pre + d.fut : esStrip(inf);
  const fu = ["é", "ás", "á", "emos", "án"].map(e => fst + e);
  const co = ["ía", "ías", "ía", "íamos", "ían"].map(e => fst + e);
  // ── participio
  const pp = d.pp ? pre + d.pp : conj === "ar" ? stem + "ado" : vowelStem && !uir ? stem + "ído" : stem + "ido";
  return { inf, refl, rest, pr, pt, im, fu, co, pp, phrase };
}
const ES_HABER_IM = ["había", "habías", "había", "habíamos", "habían"];
const ES_IR_PR = ["voy", "vas", "va", "vamos", "van"];
// French tense → the Spanish phrase without the pronoun ("fuiste", "me levanté").
//   pr presente · pc pretérito · im imperfecto · pq pluscuamperfecto ·
//   fp ir a + inf · fu futuro · co condicional
function esCellForm(E, tense, person) {
  if (!E) return "";
  const fi = FR_PERSONS.indexOf(person);
  if (fi < 0) return "";
  const i = ES_IDX[fi];
  const r = E.refl ? ES_REFL[fi] + " " : "";
  // (a reflexive verb inside the phrase follows the person: «quedar de verse» → quedo de verme, quedamos de vernos)
  const rest = E.rest ? " " + E.rest.replace(/\b([a-záéíóúñ]*[aei]r)se$/i, (m, v) => v + ES_INF_ENC[fi]) : "";
  let core;
  if (tense === "pr") core = r + E.pr[i];
  else if (tense === "pc") core = r + E.pt[i];
  else if (tense === "im") core = r + E.im[i];
  else if (tense === "pq") core = r + ES_HABER_IM[i] + " " + E.pp;
  else if (tense === "fu") core = r + E.fu[i];
  else if (tense === "co") core = r + E.co[i];
  else if (tense === "fp") core = ES_IR_PR[i] + " a " + E.inf + (E.refl ? ES_INF_ENC[fi] : "");
  else return "";
  return core + rest;
}
function esCell(E, tense, person) {
  const f = esCellForm(E, tense, person);
  return f ? ES_PRON[FR_PERSONS.indexOf(person)] + " " + f : "";
}

// ── 3. DECK EVIDENCE ──────────────────────────
// "être (imparfait) — j'" → { inf, tense, person }
const FR_CARD_TENSE = [[/plus-que-parfait/i, "pq"], [/imparfait/i, "im"], [/pass[ée] compos[ée]/i, "pc"], [/conditionnel/i, "co"], [/futur/i, "fu"], [/subjonctif/i, "sj"]];
function frCardParse(w) {
  const en = String(w.en || ""), fr = String(w.fr || "").trim();
  let m = en.match(/^(.+?)\s+—\s+(?:que\s+)?(j'|je|tu|il|elle|on|nous|vous|ils|elles)\s*$/i);
  if (m) {
    const label = m[1];
    const inf = label.replace(/\s*\(.*?\)\s*/g, " ").trim().toLowerCase();
    const hit = FR_CARD_TENSE.find(([re]) => re.test(label));
    const tense = hit ? hit[1] : "pr";
    const p = m[2].toLowerCase();
    const person = p === "j'" ? "je" : p === "elle" || p === "on" ? "il" : p === "elles" ? "ils" : p;
    return { inf, tense, person, ans: fr, hint: String(w.hint || "") };
  }
  // Futur proche cards: "je vais venir", "il va se lever"
  m = fr.match(/^(je|tu|il|elle|nous|vous|ils|elles)\s+(vais|vas|va|allons|allez|vont)\s+((?:se\s+|s')?[a-zàâäéèêëîïôöùûüç]+)$/i);
  if (m && /futur proche/i.test(en)) {
    const p = m[1].toLowerCase();
    const person = p === "elle" ? "il" : p === "elles" ? "ils" : p;
    return { inf: m[3].toLowerCase(), tense: "fp", person, ans: m[2] + " " + m[3], hint: "" };
  }
  return null;
}
// The Spanish verb a deck gives a French verb: "ser/estar" → "ser",
// "vivir (en un lugar)" → "vivir", "llamar por teléfono" stays whole.
function esFromDeck(en) {
  let s = String(en || "").replace(/\(.*?\)/g, " ").split(/\s*[\/,;]\s*|\s+—\s+/)[0].trim().toLowerCase();
  s = s.replace(/\s+/g, " ");
  if (!s || !/^[a-záéíóúñü]+(se)?(\s+[a-záéíóúñü]+){0,3}$/.test(s)) return "";
  if (!/^[a-záéíóúñü]*(ar|er|ir|ír)(se)?\b/.test(s)) return "";
  return s;
}
// A French verb whose Spanish reading isn't the deck's first word.
const ES_FOR_FR = { aimer: "amar", adorer: "adorar", plaire: "", falloir: "", pleuvoir: "llover", "être": "ser", devoir: "deber", partir: "irse", "s'asseoir": "sentarse" };

let _frBank = null;
function frVerbBank() {
  if (!GR_FR && typeof module === "undefined") return { verbs: [], byInf: new Map(), report: { checked: 0, mismatches: [], dropped: [] } };
  if (_frBank) return _frBank;
  const groups = (typeof ALL_GROUPS !== "undefined" ? ALL_GROUPS : []).filter(g => g.type !== "anki");
  const ev = new Map();
  const get = inf => { if (!ev.has(inf)) ev.set(inf, { inf, words: [], cards: [], es: "" }); return ev.get(inf); };
  const CONJ_DECK = /conj|imparfait|futur|pqp/;
  groups.forEach(g => g.decks.forEach(d => {
    d.words.forEach((w, i) => {
      if (CONJ_DECK.test(d.id)) {
        const c = frCardParse(w);
        if (c && c.tense !== "sj") get(c.inf).cards.push({ ...c, w, deckId: d.id, idx: i, level: g.id });
        return;
      }
      const fr = String(w.fr || "").trim().toLowerCase(), hint = String(w.hint || "");
      if (!/verbo/i.test(hint) || /adverbio/i.test(hint)) return;
      if (!/^(se |s')?[a-zàâäéèêëîïôöùûüç]+(er|ir|re|oir)$/.test(fr)) return;
      const e = get(fr);
      e.words.push({ w, deckId: d.id, idx: i, level: g.id });
      if (!e.es) e.es = esFromDeck(w.en);
    });
  }));
  const report = { checked: 0, mismatches: [], dropped: [], esMismatches: [], verbs: 0 };
  const verbs = [];
  const n1 = s => (typeof normalize === "function" ? normalize(String(s)) : String(s).toLowerCase()).replace(/\s+/g, " ").trim();
  ev.forEach(e => {
    const F = frForms(e.inf);
    if (!F) { report.dropped.push(e.inf + " (unparsed)"); return; }
    const bad = new Set(), esBad = new Set();
    let esInf = Object.prototype.hasOwnProperty.call(ES_FOR_FR, e.inf) ? ES_FOR_FR[e.inf] : e.es;
    if (!esInf) { const c = e.cards.find(c => c.tense === "pr" && c.hint); if (c) esInf = esFromDeck(c.hint); }
    const E = esInf ? esForms(esInf) : null;
    e.cards.forEach(c => {
      report.checked++;
      const cell = frCell(F, c.tense, c.person);
      if (!cell || n1(cell.form) !== n1(c.ans)) { bad.add(c.tense); report.mismatches.push(`${e.inf} ${c.tense} ${c.person}: ${cell ? cell.form : "—"} ≠ ${c.ans}`); }
      // Spanish hints of the past / future cards: "era / estaba", "tendrán (ustedes)", "había visto".
      if (E && c.hint && c.tense !== "pr" && c.tense !== "fp") {
        const alts = c.hint.split(/\s*\/\s*|\s+—\s+/).map(x => n1(x.replace(/\(.*?\)/g, "").replace(/^que\s+/, "")));
        const mine = n1(esCellForm(E, c.tense, c.person));
        if (!alts.some(a => a === mine || a.startsWith(mine + " ") || mine.endsWith(" " + a))) { esBad.add(c.tense); report.esMismatches.push(`${e.inf}/${esInf} ${c.tense} ${c.person}: ${mine} ∉ ${c.hint}`); }
      }
    });
    // A verb nobody conjugated for us and the rules can't vouch for:
    // irregular-looking -re / -oir verbs only pass through the table.
    if (!F.irr && F.group === "" ) { report.dropped.push(e.inf + " (no rule)"); return; }
    const tenses = FR_TENSES.map(t => t.id).filter(t => !bad.has(t) && frCell(F, t, F.only || "je"));
    if (!tenses.length) { report.dropped.push(e.inf + " (no tense)"); return; }
    const src = e.words[0] || e.cards[0] || null;
    verbs.push({
      inf: e.inf, F, tenses, es: E && E.phrase, E, esTenses: E ? tenses.filter(t => !esBad.has(t)) : [],
      word: src ? { ...src.w, deckId: src.deckId, idx: src.idx } : null, level: src ? src.level : "",
      words: e.words.map(x => ({ ...x.w, deckId: x.deckId, idx: x.idx })),
      cards: e.cards.map(c => ({ w: { ...c.w, deckId: c.deckId, idx: c.idx }, tense: c.tense, person: c.person })),
    });
  });
  report.verbs = verbs.length;
  _frBank = { verbs, byInf: new Map(verbs.map(v => [v.inf, v])), report };
  return _frBank;
}

// ── 4. GENDER CLUES (the "why" after a le / la miss) ──
// Session 2 of PLAN-FR: the French twin of grammar-de.js genderRuleHtml,
// in Spanish. Endings that predict the gender, with their common
// exceptions, and — the Spanish speaker's own trap — a note when the
// Spanish word has the other gender (el lait? no: la leche → le lait).
// Used by 🎨 Le · La, True/False, the cloze's article trap and the
// Path's miss card. Returns "" when there is nothing to say.
const FR_GENDER_RULES = [
  [/(tion|sion)$/, "f"], [/(ance|ence)$/, "f"], [/(ette)$/, "f"], [/(esse)$/, "f"], [/(ure)$/, "f"],
  [/(té)$/, "f"], [/(ée)$/, "f"], [/(ie)$/, "f"], [/(ade)$/, "f"],
  [/(isme)$/, "m"], [/(ment)$/, "m"], [/(age)$/, "m"], [/(eau)$/, "m"], [/(oir)$/, "m"], [/(ier)$/, "m"], [/(eil|ail)$/, "m"],
];
// The exceptions every learner meets (the noun, lower case, its gender).
const FR_GENDER_EXC = {
  plage: "f", page: "f", image: "f", cage: "f", nage: "f", rage: "f", eau: "f", peau: "f",
  été: "m", côté: "m", comité: "m", pâté: "m", traité: "m", député: "m",
  génie: "m", incendie: "m", parapluie: "m", foie: "m", sosie: "m",
  musée: "m", lycée: "m", trophée: "m", silence: "m", squelette: "m", stade: "m", grade: "m",
  jument: "f",
};
const FR_GENDER_ES = { m: "masculino", f: "femenino" };
const FR_GENDER_ES_PL = { m: "masculinos", f: "femeninos" };
// Spanish nouns with "el" that are feminine (stressed a-): el agua, el alma…
const ES_EL_FEM = /^(agua|alma|ama|alga|arpa|águila|aguila|hambre|arma|aula|hacha|área|area|ala|ancla|hada|asma|alba|haba)$/i;
function frSpanishGender(w) {
  const m = String((w && w.en) || "").trim().match(/^(el|la)\s+([\p{L}-]+)/iu);
  if (!m || /\//.test(String(w.en).split(/[(,;]/)[0])) return null;
  const art = m[1].toLowerCase();
  return { g: art === "la" || ES_EL_FEM.test(m[2]) ? "f" : "m", text: m[0] };
}
// People whose feminine is written the same: only the article tells
// (un / une journaliste, le / la ministre). Their other article is never
// a wrong option (🧩 Artículos) and their ending says nothing of gender.
// (-iste, but not la liste / la piste; things in -aire — le formulaire —
// are not here)
const FR_EPICENE = /^(?!liste$|piste$).{2,}iste$|^(adulte|adversaire|astronaute|athlète|baby-sitter|belge|bénévole|bibliothécaire|cadre|camarade|capitaine|chef|chorégraphe|collègue|colocataire|commissaire|comptable|concierge|destinataire|diplomate|élève|enfant|fonctionnaire|géographe|gosse|guide|interprète|jeune|juge|libraire|locataire|maire|malade|mannequin|médecin|membre|ministre|notaire|partenaire|pédiatre|peintre|photographe|pilote|proche|prof|professeur|propriétaire|psychiatre|psychologue|reporter|responsable|scientifique|secrétaire|sociologue|stagiaire|témoin|vétérinaire)$/;
function frEpicene(noun) { return FR_EPICENE.test(String(noun || "").toLowerCase().trim()); }
function frGenderRuleHtml(noun, answer, w) {
  if (!GR_FR) return "";
  const g = { le: "m", la: "f", "un": "m", une: "f" }[String(answer || "").toLowerCase()];
  if (!g) return "";
  // (a noun of several words: its head — «l'ordre du jour» → ordre)
  const head = String(noun || "").toLowerCase().trim().split(/\s+/)[0].replace(/^l['’]/, "");
  const full = `${g === "m" ? (frElides(head) ? "l'" : "le ") : (frElides(head) ? "l'" : "la ")}${head}`;
  const out = [];
  const exc = FR_GENDER_EXC[head];
  // (no ending rule for a compound — «le porte-monnaie» — nor for a person,
  // whose gender is the person's: «l'invité», «le député», «le camarade»)
  const esHead = String((w && w.en) || "").toLowerCase().replace(/^(el|la|los|las)\s+/, "").split(/[\s(,;/]/)[0];
  const person = /(ado|ido|ito)$/.test(esHead) && /(é|ée)$/.test(head) || frEpicene(head);
  if (!head.includes("-") && !person) for (const [re, rg] of FR_GENDER_RULES) {
    const m = head.match(re);
    if (!m || head.length <= m[1].length + 1) continue;
    const end = m[1];
    if (rg === g && !exc) out.push(`📏 Los sustantivos en <strong>-${escapeHtml(end)}</strong> casi siempre son ${FR_GENDER_ES_PL[rg]}.`);
    else out.push(`⚠️ Excepción: casi todos los sustantivos en <strong>-${escapeHtml(end)}</strong> son ${FR_GENDER_ES_PL[rg]}; <strong>${escapeHtml(full)}</strong> es ${FR_GENDER_ES[g]}.`);
    break;
  }
  const es = frSpanishGender(w);
  if (es && es.g !== g) out.push(`🇲🇽 Ojo, no como en español: <i>${escapeHtml(es.text)}</i> es ${FR_GENDER_ES[es.g]}, pero en francés es ${FR_GENDER_ES[g]}.`);
  return out.join(" ");
}
// The Path's miss card: the article typed has the other gender
// («la lait» for le lait) — the clue under the answer. "" otherwise.
function frGenderMissHtml(w, typed) {
  if (!GR_FR || !w || typeof nounParts !== "function") return "";
  const np = nounParts(w);
  if (!np) return "";
  const t = String(typed || "").trim().toLowerCase().replace(/’/g, "'");
  const m = t.match(/^(le|la|un|une)\s+(.+)$/);
  if (!m || normalize(m[2]) !== normalize(np.noun)) return "";
  const gotG = { le: "m", un: "m", la: "f", une: "f" }[m[1]], wantG = np.answer === "le" ? "m" : "f";
  if (gotG === wantG) return "";
  return frGenderRuleHtml(np.noun, np.answer, w);
}

// ── 5. WORD ORDER (the "why" after a 🧱 Sentence Builder miss) ──
// The French twin of grammar-de.js wordOrderRuleHtml, in Spanish: the
// one rule the sentence shows, the Spanish speaker's way in — what
// French does that Spanish doesn't (the subject never dropped, ne … pas
// around the verb, the pronoun before it, y / en, the adjective after
// the noun but for a few, inversion with a hyphen).
const FR_WO_SUBJ = /^(je|j|tu|il|elle|on|nous|vous|ils|elles|ce|c|ça)$/;
const FR_WO_OBJ = /^(me|m|te|t|se|s|le|la|l|les|lui|leur|nous|vous|y|en)$/;
const FR_WO_BAGS = /^(beau|bel|belle|beaux|belles|bon|bonne|bons|bonnes|grand|grande|grands|grandes|petit|petite|petits|petites|jeune|jeunes|vieux|vieil|vieille|vieilles|nouveau|nouvel|nouvelle|nouveaux|nouvelles|joli|jolie|jolis|jolies|mauvais|mauvaise|mauvaises|gros|grosse|grosses)$/;
const FR_WO_AUX = /^(ai|as|a|avons|avez|ont|suis|es|est|sommes|êtes|sont|avais|avait|avions|aviez|avaient|étais|était|étions|étiez|étaient)$/;
const FR_WO_ADV = /^(déjà|bien|mal|souvent|toujours|beaucoup|trop|encore|vraiment|jamais|rien|tout|assez|peu)$/;
function frWordOrderRuleHtml(sentence) {
  if (!GR_FR) return "";
  // («s'il vous plaît» is a set phrase: its pronoun teaches nothing here)
  const raw = String(sentence || "").replace(/s['’]il (vous|te) plaît/gi, "");
  // (words with their elision split: «l'ai» → l, ai; hyphens kept apart for the imperative and the inversion)
  const words = raw.toLowerCase().replace(/[’]/g, "'").replace(/[.,!?;:«»"“”—]/g, " ").split(/\s+/).filter(Boolean);
  const toks = words.flatMap(t => t.split(/(?<=')/).map(x => x.replace(/'$/, ""))).filter(Boolean);
  const q = /\?\s*[»"]?\s*$/.test(raw);
  // 1. a question: inversion (with its hyphen), est-ce que, or the word order of a statement
  if (q && words.some(t => /-(je|tu|il|elle|on|nous|vous|ils|elles)$/.test(t) || /-t-(il|elle|on)$/.test(t)))
    return "📏 Pregunta con inversión: el verbo va primero y se une al sujeto con guion (<em>Parlez-vous…? · A-t-il…?</em>).";
  if (q && /est-ce qu/.test(raw.toLowerCase())) return "📏 Con <strong>est-ce que</strong> la pregunta guarda el orden normal: <em>est-ce que</em> + sujeto + verbo.";
  // 2. the imperative with its pronoun after, joined by a hyphen
  // (at the head of its clause: «Aide-moi», «Asseyez-vous» — never «un rendez-vous»)
  const heads = raw.toLowerCase().split(/[.,!?;:«»]/).map(c => c.trim().split(/\s+/)[0]).filter(Boolean);
  if (heads.some(t => /^\p{L}+-(le|la|les|lui|leur|moi|toi|nous|vous|y|en)(-\p{L}+)?$/u.test(t) && !/^rendez-vous$/.test(t)))
    return "📏 En el imperativo afirmativo el pronombre va <strong>después</strong> del verbo, con guion (<em>donne-le-moi</em>); en el negativo, antes (<em>ne le fais pas</em>).";
  // 3. negation around the verb
  const ne = toks.findIndex(t => t === "ne" || t === "n");
  const PART = t => t.length >= 3 && !/^(au|du|eu|lui|qui|ici|aussi|celui|ceci|cela|ça|si|ni|mi|tu|vu)$/.test(t) && /(é|ée|és|ées|i|is|ie|ies|u|ue|us|ues|it|its|ert|eint|ort|ris)$/.test(t) || /^(eu|vu|lu|bu|dû|pu|su|plu)$/.test(t);
  if (ne >= 0 && toks[ne + 1] === "pas" && /(er|ir|re|oir)$/.test(toks[ne + 2] || ""))
    return "📏 Con un infinitivo, <strong>ne pas</strong> va junto, antes de él: <em>ne pas parler</em>, <em>j'espère ne pas être en retard</em>.";
  if (ne >= 0 && toks.some((t, i) => i > ne && /^(pas|plus|jamais|rien|personne|guère|que|aucun|aucune|nulle)$/.test(t)))
    return toks.slice(ne + 1).some((t, i, a) => FR_WO_AUX.test(t) && /^(pas|plus|jamais|rien)$/.test(a[i + 1] || "") && PART(a[i + 2] || ""))
      ? "📏 <strong>ne … pas</strong> rodea el auxiliar; el participio va después: <em>je n'ai pas mangé</em>."
      : "📏 <strong>ne</strong> va antes del verbo conjugado (y de sus pronombres) y <strong>pas</strong> (plus, jamais, rien…) justo después.";
  // («il y a» = hay: a set phrase, in this order)
  const ya = toks.findIndex((t, i) => t === "il" && toks[i + 1] === "y" && /^(a|avait|aura|aurait|ait|a-t-il)$/.test(toks[i + 2] || "") || t === "il" && toks[i + 1] === "n" && toks[i + 2] === "y");
  if (ya >= 0) return "📏 <strong>il y a</strong> = <em>hay</em>: una expresión fija, siempre <em>il + y + avoir</em> (<em>il y a</em>, <em>il y avait</em>, <em>il n'y a pas de…</em>).";
  // 4. an object pronoun (or y / en) before the verb
  for (let i = 0; i + 1 < toks.length; i++) if (FR_WO_SUBJ.test(toks[i]) && FR_WO_OBJ.test(toks[i + 1]) && toks[i + 2] && !FR_WO_OBJ.test(toks[i + 2]) || (FR_WO_SUBJ.test(toks[i]) && FR_WO_OBJ.test(toks[i + 1]) && FR_WO_OBJ.test(toks[i + 2] || "") && toks[i + 3])) {
    const p = toks[i + 1];
    if (p === "y" || p === "en") return `📏 <strong>${p}</strong> va antes del verbo conjugado, como los pronombres: <em>${p === "y" ? "j'y vais" : "j'en veux deux"}</em>.`;
    if ((p === "nous" || p === "vous") && toks[i] === p) continue; // «nous nous levons»: reflexive, counted below if nothing else
    return "📏 El pronombre complemento va <strong>antes del verbo</strong> conjugado (<em>je le vois</em>, <em>je lui parle</em>) — antes del auxiliar en el passé composé (<em>je l'ai vu</em>).";
  }
  // 5. with an infinitive the pronoun goes before the infinitive
  for (let i = 1; i + 1 < toks.length; i++) if (FR_WO_OBJ.test(toks[i]) && /(er|ir|re|oir)$/.test(toks[i + 1]) && /^(veux|veut|voulons|voulez|veulent|peux|peut|pouvons|pouvez|peuvent|dois|doit|devons|devez|doivent|vais|vas|va|allons|allez|vont|faut|sais|sait|aime|aimes|aimons|aimez|aiment)$/.test(toks[i - 1]))
    return "📏 Con dos verbos el pronombre va antes del <strong>infinitivo</strong>: <em>je veux le voir</em>, <em>je vais lui écrire</em>.";
  // 6. a short adverb between the auxiliary and the participle
  for (let i = 0; i + 2 < toks.length; i++) if (FR_WO_AUX.test(toks[i]) && FR_WO_ADV.test(toks[i + 1]) && PART(toks[i + 2]))
    return "📏 Los adverbios cortos (<em>déjà, bien, souvent, toujours, beaucoup</em>) van <strong>entre el auxiliar y el participio</strong>: <em>j'ai déjà mangé</em>.";
  // 7. the adjective's place
  if (toks.some((t, i) => i > 0 && FR_WO_BAGS.test(t) && /^(un|une|des|le|la|les|l|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leur|leurs|ce|cet|cette|ces|très|si|plus|trop|assez)$/.test(toks[i - 1]) && toks[i + 1] && !FR_WO_SUBJ.test(toks[i + 1])))
    return "📏 Casi todos los adjetivos van <strong>después</strong> del sustantivo (<em>une voiture rouge</em>), pero <em>beau, bon, grand, petit, jeune, vieux, nouveau, joli, mauvais</em> van <strong>antes</strong> (<em>une petite maison</em>).";
  if (q && /^(où|quand|comment|combien|pourquoi|qui|que|qu|quel|quelle|quels|quelles|à|de|avec|pour)$/.test(toks[0] || ""))
    return "📏 Pregunta con palabra interrogativa: al principio, o al final en francés hablado (<em>Tu vas où ?</em>) — el sujeto nunca se omite.";
  if (q) return "📏 Pregunta de sí o no: basta la entonación, con el orden de una afirmación (<em>Tu viens ?</em>).";
  return "📏 Orden básico, como en español: sujeto + verbo + complemento — pero en francés el <strong>sujeto nunca se omite</strong> (<em>il pleut</em>, <em>c'est</em>).";
}

// ── 6. PLURALS AND AGREEMENT (🔢 Concordancia, the Path's plural card) ──
// The French decks have no plural field: the plural of a noun and the
// four forms of an adjective come from rules, with their exceptions, and
// the deck's own hint wins where it gives one ("plural: les genoux",
// "femenino: végétarienne"). Only nouns whose plural is worth asking —
// an irregular one, an unchanged one, or a regular one that looks like an
// exception (les festivals, les pneus, les trous) — and only adjectives
// whose forms are sure.
const FR_PL_AL_S = /^(bal|carnaval|festival|chacal|récital|régal|cérémonial)$/;
const FR_PL_AIL_X = { travail: "travaux", bail: "baux", vitrail: "vitraux", corail: "coraux", émail: "émaux", soupirail: "soupiraux" };
const FR_PL_OU_X = /^(bijou|caillou|chou|genou|hibou|joujou|pou)$/;
const FR_PL_EU_S = /^(pneu|bleu|émeu|landau|sarrau)$/;
const FR_PL_IRR = { œil: "yeux", ciel: "cieux", monsieur: "messieurs", madame: "mesdames", mademoiselle: "mesdemoiselles" };
// (nouns with no everyday plural: never asked)
const FR_PL_NONE = /^(eau|stress|riz|repos|tennis|paix|télétravail|ail|toux|lait|sang|courage|faim|soif|peur|argent|bonheur|santé|chance|bruit|sport|football|ski|vélo|monde|temps|sud|nord|est|ouest)$/;
function frNounPlural(noun) {
  const n = String(noun || "");
  const low = n.toLowerCase();
  if (FR_PL_IRR[low]) return FR_PL_IRR[low];
  if (/[sxz]$/.test(low)) return n;
  if (/al$/.test(low)) return FR_PL_AL_S.test(low) ? n + "s" : n.slice(0, -2) + "aux";
  if (/ail$/.test(low)) return FR_PL_AIL_X[low] || n + "s";
  if (/(eau|au|eu)$/.test(low)) return FR_PL_EU_S.test(low) ? n + "s" : n + "x";
  if (/ou$/.test(low)) return FR_PL_OU_X.test(low) ? n + "x" : n + "s";
  return n + "s";
}
// Worth asking: not just "+ s" on a word that gives nothing to think about.
function frPluralWorth(noun) { return /(al|ail|eau|au|eu|ou|[sxz])$/i.test(noun) || !!FR_PL_IRR[String(noun).toLowerCase()]; }
// The deck's own word, from its hint: "plural: les genoux".
function frHintPlural(w) { const m = String((w && w.hint) || "").match(/plural:\s*(?:les\s+)?([\p{L}-]+)/iu); return m ? m[1] : ""; }
// Second forms the dictionaries accept too (les ciels of a painting,
// des idéals, des combats finaux): typed, they count; never a wrong option.
const FR_ALT_FORMS = { cieux: "ciels", idéaux: "idéals", finals: "finaux" };
function frFormOk(typed, form) {
  const t = String(typed || "").trim().toLowerCase(), f = String(form || "").trim().toLowerCase();
  return !!t && (t === f || FR_ALT_FORMS[f] === t);
}
// Plausible wrong plurals: the patterns a learner chooses between.
function frNounPluralWrong(noun, real) {
  // (+x only after a vowel — never «moisx»; +es, the Spanish plural, after a consonant)
  const n = String(noun), low = n.toLowerCase(), out = [n + "s", n];
  if (/[aeiouéè]$/.test(low)) out.push(n + "x");
  if (/al$/.test(low)) out.push(n.slice(0, -2) + "aux", n + "es");
  if (/ail$/.test(low) && low.length > 5) out.push(n.slice(0, -3) + "aux");
  if (/[sxzl]$/.test(low)) out.push(n + "es");
  const seen = new Set([String(real).toLowerCase(), FR_ALT_FORMS[String(real).toLowerCase()] || ""]);
  return out.filter(x => { const k = x.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
}

// Adjectives: m. sg, f. sg, m. pl, f. pl. Irregular ones first, then the
// endings; the deck's "femenino: X" / "plural: X" win. Null when unsure
// (invariable words, several words, a card that isn't one adjective).
const FR_ADJ_IRR = {
  beau: ["beau", "belle", "beaux", "belles"], nouveau: ["nouveau", "nouvelle", "nouveaux", "nouvelles"], vieux: ["vieux", "vieille", "vieux", "vieilles"],
  fou: ["fou", "folle", "fous", "folles"], mou: ["mou", "molle", "mous", "molles"], doux: ["doux", "douce", "doux", "douces"],
  faux: ["faux", "fausse", "faux", "fausses"], roux: ["roux", "rousse", "roux", "rousses"], jaloux: ["jaloux", "jalouse", "jaloux", "jalouses"],
  frais: ["frais", "fraîche", "frais", "fraîches"], sec: ["sec", "sèche", "secs", "sèches"], blanc: ["blanc", "blanche", "blancs", "blanches"],
  franc: ["franc", "franche", "francs", "franches"], public: ["public", "publique", "publics", "publiques"], long: ["long", "longue", "longs", "longues"],
  gentil: ["gentil", "gentille", "gentils", "gentilles"], bon: ["bon", "bonne", "bons", "bonnes"], gros: ["gros", "grosse", "gros", "grosses"],
  bas: ["bas", "basse", "bas", "basses"], gras: ["gras", "grasse", "gras", "grasses"], épais: ["épais", "épaisse", "épais", "épaisses"],
  las: ["las", "lasse", "las", "lasses"], favori: ["favori", "favorite", "favoris", "favorites"], grec: ["grec", "grecque", "grecs", "grecques"],
  complet: ["complet", "complète", "complets", "complètes"], inquiet: ["inquiet", "inquiète", "inquiets", "inquiètes"], secret: ["secret", "secrète", "secrets", "secrètes"],
  concret: ["concret", "concrète", "concrets", "concrètes"], discret: ["discret", "discrète", "discrets", "discrètes"],
  nul: ["nul", "nulle", "nuls", "nulles"], pareil: ["pareil", "pareille", "pareils", "pareilles"], sympa: ["sympa", "sympa", "sympas", "sympas"],
  meilleur: ["meilleur", "meilleure", "meilleurs", "meilleures"], extérieur: ["extérieur", "extérieure", "extérieurs", "extérieures"],
  intérieur: ["intérieur", "intérieure", "intérieurs", "intérieures"], supérieur: ["supérieur", "supérieure", "supérieurs", "supérieures"],
  inférieur: ["inférieur", "inférieure", "inférieurs", "inférieures"], majeur: ["majeur", "majeure", "majeurs", "majeures"], mineur: ["mineur", "mineure", "mineurs", "mineures"],
  muet: ["muet", "muette", "muets", "muettes"], net: ["net", "nette", "nets", "nettes"], violet: ["violet", "violette", "violets", "violettes"],
  bref: ["bref", "brève", "brefs", "brèves"], aigu: ["aigu", "aiguë", "aigus", "aiguës"], malin: ["malin", "maligne", "malins", "malignes"],
  menteur: ["menteur", "menteuse", "menteurs", "menteuses"], travailleur: ["travailleur", "travailleuse", "travailleurs", "travailleuses"],
  trompeur: ["trompeur", "trompeuse", "trompeurs", "trompeuses"], flatteur: ["flatteur", "flatteuse", "flatteurs", "flatteuses"],
  final: ["final", "finale", "finals", "finales"], banal: ["banal", "banale", "banals", "banales"], fatal: ["fatal", "fatale", "fatals", "fatales"], naval: ["naval", "navale", "navals", "navales"],
};
// (not one adjective in the forms the frames ask, or no forms to tell apart)
const FR_ADJ_SKIP = /^(peu|beaucoup|enceinte|autre|même|prochain|dernier|premier|maximum|minimum|super|cool|bio|bon marché|chic|marron|orange|accro|plusieurs|chaque|quelque|tel|futur|suivant|nombreux|général|intérieur|extérieur|principal)$/;
// (the frames are «Elle est ___ · Ils sont ___»: an adjective that only
// stands before or after a noun — «la semaine suivante», «de nombreux
// amis» — is left out)
function frAdjForms(w) {
  if (!GR_FR || !w) return null;
  const a = String(w.fr || "").trim(), hint = String(w.hint || "");
  if (!/^adjetivo/i.test(hint) || /invariable|\+ preposición|sustantivo|-ment/i.test(hint) || /\s/.test(a) || FR_ADJ_SKIP.test(a)) return null;
  let F = FR_ADJ_IRR[a];
  if (!F) {
    const fem = a.endsWith("e") ? a
      : /eux$/.test(a) ? a.slice(0, -1) + "se" : /if$/.test(a) ? a.slice(0, -1) + "ve" : /(el|eil|en|on|et)$/.test(a) ? a + a.slice(-1) + "e"
      : /ier$/.test(a) || /er$/.test(a) ? a.slice(0, -2) + "ère" : /(eur|an)$/.test(a) ? null : /[cg]$/.test(a) ? null : a + "e";
    if (!fem) return null;
    const mp = /[sx]$/.test(a) ? a : /al$/.test(a) ? a.slice(0, -2) + "aux" : /eau$/.test(a) ? a + "x" : a + "s";
    F = [a, fem, mp, fem + "s"];
  } else F = F.slice();
  // the deck's own forms win (and a disagreement drops the word: never a form the deck contradicts)
  const hf = hint.match(/femenino:\s*([\p{L}-]+)/u), hp = hint.match(/plural:\s*([\p{L}-]+)/u);
  if (hf && hf[1] !== F[1]) { if (FR_ADJ_IRR[a]) return null; F[1] = hf[1]; F[3] = hf[1] + "s"; }
  if (hp && hp[1] !== F[2]) return null;
  return { ms: F[0], fs: F[1], mp: F[2], fp: F[3] };
}
// The rule a form follows, in Spanish (the "why" after a miss).
function frAgreeRuleHtml(F, slot) {
  if (!F) return "";
  const a = F.ms, b = s => `<strong>${escapeHtml(s)}</strong>`;
  if (slot === "noun") {
    const low = a.toLowerCase(), pl = F.pl;
    if (FR_PL_IRR[low]) return `📏 ${b(a)} → ${b(pl)}: un plural irregular, hay que aprenderlo.`;
    if (/[sxz]$/.test(low)) return `📏 Los sustantivos en <strong>-s, -x, -z</strong> no cambian en plural: ${b("le " + a)} → ${b("les " + pl)}. Solo el artículo dice que son varios.`;
    if (/al$/.test(low)) return FR_PL_AL_S.test(low) ? `📏 Casi todos los sustantivos en <strong>-al</strong> hacen <strong>-aux</strong>, pero ${b(a)} es de los pocos con <strong>-s</strong> (bals, carnavals, festivals).` : `📏 <strong>-al → -aux</strong>: un cheval → des chevaux, un journal → des journaux.`;
    if (/ail$/.test(low)) return FR_PL_AIL_X[low] ? `📏 <strong>-ail</strong> suele llevar <strong>-s</strong> (des détails), pero ${b(a)} hace ${b(pl)}.` : `📏 <strong>-ail</strong> lleva <strong>-s</strong> (des détails) — solo unos pocos hacen -aux (travail → travaux).`;
    if (/(eau|au|eu)$/.test(low)) return FR_PL_EU_S.test(low) ? `📏 <strong>-eu / -au</strong> llevan <strong>-x</strong>, salvo unos pocos como ${b(a)} → ${b(pl)} (pneus, bleus).` : `📏 <strong>-eau, -au, -eu</strong> llevan <strong>-x</strong>, no -s: ${b(a)} → ${b(pl)}.`;
    if (/ou$/.test(low)) return FR_PL_OU_X.test(low) ? `📏 <strong>-ou</strong> lleva <strong>-s</strong>, salvo siete con <strong>-x</strong>: bijou, caillou, chou, genou, hibou, joujou, pou.` : `📏 <strong>-ou</strong> lleva <strong>-s</strong> (des trous) — solo siete llevan -x (bijoux, genoux…).`;
    return `📏 El plural lleva <strong>-s</strong>, que no se pronuncia: solo el artículo (<em>les</em>) se oye.`;
  }
  if (FR_ADJ_IRR[a]) return `📏 ${b(a)} es irregular: ${b(F.fs)} · ${b(F.mp)} · ${b(F.fp)}.`;
  const fsRule = a === F.fs ? `${b(a)} ya termina en <strong>-e</strong>: el femenino no cambia`
    : /eux$/.test(a) ? "<strong>-eux → -euse</strong>" : /if$/.test(a) ? "<strong>-if → -ive</strong>"
    : /(el|eil|en|on|et)$/.test(a) && F.fs === a + a.slice(-1) + "e" ? `<strong>-${a.slice(-2)} → -${a.slice(-2)}${a.slice(-1)}e</strong>: la consonante se dobla`
    : /er$/.test(a) ? "<strong>-er → -ère</strong>" : `el femenino agrega <strong>-e</strong>`;
  const mpRule = a === F.mp ? `termina en -s o -x: el masculino plural no cambia` : /al$/.test(a) && /aux$/.test(F.mp) ? "<strong>-al → -aux</strong> en masculino plural" : "el plural agrega <strong>-s</strong>";
  // (the feminine plural is always the feminine + -s: «normales», «heureuses» — the -aux
  // and the unchanged -x are the masculine's alone)
  const fpRule = `${fsRule}, y el plural agrega <strong>-s</strong> → ${b(F.fp)}${F.mp !== F.ms + "s" && F.mp !== F.fp ? ` (el masculino plural es ${b(F.mp)})` : ""}`;
  const which = slot === "fs" ? fsRule : slot === "mp" ? mpRule : fpRule;
  return `📏 ${which[0].toUpperCase() + which.slice(1)}.`;
}

if (typeof module !== "undefined") module.exports = { frForms, frCell, esForms, esCell, esCellForm, frVerbBank, frCardParse, esFromDeck, FR_TENSES, FR_PERSONS };
