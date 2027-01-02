// ── THE COURSE — FRENCH ───────────────────────
// The French app's side of the course (PLAN-FR.md §4): the same engine
// (course-de.js), the same screens (course-ui.js), the same daily loop —
// taught to a Spanish speaker from México (PLAN-FR.md §2, D1–D3: Spanish on
// screen, DELF B1 as the yardstick, everyday life in France). Loaded before
// course-de.js in the French app only; course-de.js and course-ui.js ask CXF
// wherever German and French differ (the verb-track-fr.js pattern).
//
//   TEXT     French letters (é è ê ë à â î ï ô û ù ü ÿ ç œ æ); ' ’ join an
//            elided word to the next (j'ai = j' + ai: «je ai» is a real
//            miss); hyphens join an inversion or an imperative (Viens-tu ?,
//            a-t-il, donne-le-moi). Spaces before ? ! : ; and curly or
//            straight apostrophes never matter.
//   ACCENTS  a missing accent is a soft slip, as everywhere in the app —
//            except where it is the grammar: a / à, ou / où, la / là,
//            du / dû, sur / sûr. There the verb track's 1 / 2 choice asks
//            which was meant (cxUmlautChoice), and an accent typed where none
//            goes (à for the verb a) is a miss.
//   ORDERS   more than one order is right by rule: a time phrase first or
//            last (Demain, je pars · Je pars demain), and a question's three
//            forms — intonation, est-ce que, inversion (Tu viens ? · Est-ce
//            que tu viens ? · Viens-tu ?). A set marked fixed asks for its form.
//   VERBS    vf: [[inf, tense, person]] and gen: { kind: "conj" } go to the
//            French engine (grammar-fr.js via VXF): pr pc im fu co fp pq cp
//            sj ip ge pv fa sp; persons je tu il elle nous vous ils elles.
//   GLOSSES  CX_ES (js/course/fr/es.js): the Spanish of every answered sentence.
//   STRINGS  CXF_ES: what course-de.js and course-ui.js show, in Spanish
//            (cxT; the verb track's VXF_ES for the words both share).
//   EXAM     DELF B1 (all four skills): the 🎓 screen, its mocks and their text (Session 11).
// ─────────────────────────────────────────────

// Letters of a French word (for regex classes), upper case.
const CXF_LET = "A-Za-zÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸŒÆàâäçéèêëîïôöùûüÿœæ";
const CXF_UP = "A-ZÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸŒÆ";
const CXF_APOS = /[’‘`´ʼ]/g;
const CXF_PUNCT = /[.,!?;:„“"«»‚()…–—]/g;

// Strict key: case, punctuation, the space before ? ! : ; and the kind of
// apostrophe don't count.
function cxfStrict(s) {
  return String(s || "").normalize("NFC").toLowerCase().replace(CXF_APOS, "'").replace(CXF_PUNCT, " ")
    .replace(/\s*'\s*/g, "'").replace(/\s+/g, " ").trim().replace(/(^| )clef(s?)(?= |$)/g, "$1clé$2"); // (clef: the same word, its older spelling)
}
// The words as written (accents kept): an elided word is a word of its own
// (j' · ai), a hyphen splits (viens · tu).
function cxfWords(s) {
  return String(s || "").normalize("NFC").replace(CXF_APOS, "'").replace(CXF_PUNCT, " ")
    .replace(/\s*'\s*/g, "' ").replace(/-/g, " ").split(/\s+/).filter(Boolean);
}
// Loose key: no accents, no hyphens — a soft slip, said in the feedback.
// (an apostrophe left out — «je n ai», easy on a phone — is a soft slip: n ai = n'ai)
function cxfLoose(s) {
  // (a t il, parle t elle: the hyphens left out — not an elided te)
  return cxfWords(cxfStrict(s).replace(/ t (?=(il|elle|on)( |$))/g, "-t-").replace(/(^| )(j|l|m|t|s|n|c|d|qu) (?=[aeiouyhéèêàâîôûœ])/g, "$1$2'")).join(" ").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFC");
}
function cxfToks(s) { return cxfLoose(s).split(" ").filter(Boolean); }
const cxfPlain = w => String(w).normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC");

// ── ACCENTS THAT ARE THE GRAMMAR ──────────────
// The word with its accent → the other word, without it.
const CXF_PAIRS = { "à": "a", "où": "ou", "là": "la", "dû": "du", "sûr": "sur", "sûre": "sure", "sûrs": "surs", "sûres": "sures" };
const CXF_PAIR_SAY = { "à": "la preposición **à**", a: "el verbo **a** (avoir)", "où": "**où** (dónde)", ou: "**ou** (o)", "là": "**là** (ahí)", la: "el artículo **la**",
  "dû": "**dû** (deber)", du: "**du** (de + le)", "sûr": "**sûr** (seguro)", sur: "**sur** (sobre)" };
const CXF_PAIR_PLAIN = new Set(Object.values(CXF_PAIRS));
// Word by word (the same number of words, the same letters): the first word
// where the answer and what was typed differ only by an accent.
function cxfAccentDiff(answer, typed) {
  const A = cxfWords(cxfStrict(answer)), T = cxfWords(cxfStrict(typed));
  if (A.length !== T.length) return null;
  for (let i = 0; i < A.length; i++) if (A[i] !== T[i] && cxfPlain(A[i]) === cxfPlain(T[i])) return { right: A[i], typed: T[i], i };
  return null;
}
// An accent typed where the answer has the plain word of a pair (à for the
// verb a, où for ou, là for la): another word — a miss. → { typed, right } or null.
function cxfExtraAccent(answer, typed) {
  const A = cxfWords(cxfStrict(answer)), T = cxfWords(cxfStrict(typed));
  if (A.length !== T.length) return null;
  for (let i = 0; i < A.length; i++) if (A[i] !== T[i] && CXF_PAIR_PLAIN.has(A[i]) && CXF_PAIRS[T[i]] === A[i]) return { typed: T[i], right: A[i] };
  return null;
}
// What a loose match (right but for accents or a hyphen) says.
function cxfSoft(answer, typed) {
  const A = cxfStrict(answer), T = cxfStrict(typed), out = [], noH = x => x.replace(/-/g, " ");
  if (A === T) return out;
  if (noH(A) !== noH(T) && cxfPlain(noH(A)) === cxfPlain(noH(T))) out.push("accent");
  if ((A.match(/-/g) || []).length > (T.match(/-/g) || []).length) out.push("hyphen");
  if ((A.match(/'/g) || []).length > (T.match(/'/g) || []).length) out.push("apostrophe");
  return out;
}
// The 1 / 2 choice (course-ui.js asks it with the verb track's vxUmlautAsk):
// the answer has à / où / là / dû / sûr and that word was typed without
// its accent. → { right, others, word, sub } or null.
function cxfChoice(item, typed, answers) {
  for (const a of answers || []) {
    const d = cxfAccentDiff(a, typed);
    if (d && CXF_PAIRS[d.right] === d.typed) return { right: d.right, others: [d.typed], other: d.typed, word: d.typed, ask: "¿Cuál?", sub: "con o sin acento — las dos son palabras", pickHint: n => n > 2 ? `Elige 1–${n}` : "Elige 1 o 2" };
  }
  return null;
}

// «Je parle pas»: the answer with its ne (n') dropped, as spoken French does
// — right at A1 with a note (taught in s2.oral). Only a ne that goes with
// pas / jamais / plus / rien / personne / que.
function cxfSpokenNe(a, t) {
  const A = cxfLoose(a);
  if (!/\bne\b|\bn'/.test(A) || !/\b(pas|jamais|plus|rien|personne|que|aucun|aucune|ni|nulle)\b/.test(A)) return false;
  // (only around a conjugated verb: "ne pas sortir" — ne right before its
  // negative word, an infinitive's block — keeps its ne even when spoken)
  if (/\bne (pas|jamais|plus|rien|point)\b/.test(A)) return false;
  // (and one with a negative word of its own: «avant qu'il ne parte» has none
  // — that ne is optional, its answer without it is listed)
  if (!/\b(ne\b|n').*\b(pas|jamais|plus|rien|personne|que|aucune?|ni|nulle)\b/.test(A) && !/\b(jamais|rien|personne|aucune?|ni|nulle)\b.*\b(ne\b|n')/.test(A)) return false;
  // (je n'ai pas → j'ai pas: the elision moves to the word before — compared unelided)
  const unel = s => s.replace(/\b([jmtslcd])' ?/g, "$1e ").replace(/\s+/g, " ").trim();
  const drop = A.replace(/\bne /g, "").replace(/\bn' ?/g, "").replace(/\s+/g, " ").trim();
  return drop !== A.replace(/\s+/g, " ").trim() && unel(drop) === unel(cxfLoose(t));
}

// je paye = je paie, tu essayes = tu essaies: both spellings are right.
function cxfPayPaie(a, t) {
  const n = x => cxfStrict(x).replace(/(^|[ '-])((?:re)?(?:pa|essa|bala|effra|ra))y(es?|ent|er(?:ai|as|a|ons|ez|ont|ais|ait|ions|iez|aient))(?=$|[ '-])/g, "$1$2i$3");
  return n(a) === n(t);
}
// «T'as faim ?», «t'es où ?»: tu cut before a vowel, as everyone says it (and
// with its ne dropped too: «t'as pas faim») — right with a note, like the ne.
function cxfSpokenTu(a, t) {
  const T = cxfToks(t);
  if (!T.includes("t'")) return false;
  const A = cxfToks(a), noNe = A.filter(w => w !== "ne" && w !== "n'"), neg = /(^| )(pas|jamais|plus|rien|personne|que|aucune?|ni|nulle)( |$)/.test(A.join(" "));
  const fits = X => X.length === T.length && X.some((w, i) => w === "tu" && T[i] === "t'") && X.every((w, i) => w === T[i] || (w === "tu" && T[i] === "t'" && /^[aeiouyh]/.test(T[i + 1] || "")));
  return fits(A) || (neg && fits(noNe));
}
// «Je suis fatiguée» where the answer says fatigué: je, tu, nous, vous can be
// a woman (or women) — right in every lesson, unless the question names who
// they are (toi et Paul, un hombre). Only a participle in -é or a word of the
// list, right after être; the same all through the sentence (never «j'étais
// fatiguée, je suis resté»); never the participle that doesn't agree (je me
// suis lavé les mains, je me suis fait couper…, nous nous sommes parlé).
const CXF_ETRE = /^(suis|es|sommes|etes|etais|etions|etiez|serai|seras|serons|serez|serais|serions|seriez|sois|soyons|soyez)$/;
const CXF_FEM = (() => {
  const m = {}, put = (list, f) => list.split(" ").forEach(w => { m[w] = f(w); });
  put("parti sorti venu revenu devenu descendu perdu endormi mort surpris assis inscrit connu vu recu decu battu puni gueri ravi poli "
    + "content grand petit sur pret seul present absent patient impatient intelligent important fort lent court president etudiant avocat independant mechant vivant prudent souriant excellent competent satisfait distrait certain bavard "
    + "mexicain francais americain espagnol allemand anglais japonais chinois portugais premier dernier fier etranger", w => w + "e");
  put("heureux malheureux serieux jaloux curieux nerveux amoureux paresseux courageux", w => w.replace(/x$/, "se"));
  put("italien canadien colombien parisien vegetarien musicien gentil bon", w => w + w.slice(-1) + "e");
  put("actif sportif naif attentif", w => w.replace(/f$/, "ve"));
  return Object.assign(m, { beau: "belle", nouveau: "nouvelle", vieux: "vieille", fou: "folle", gros: "grosse", doux: "douce", inquiet: "inquiete" });
})();
// Verbs whose «me» is the direct object (il m'a invitée; never il m'a dite).
const CXF_ME_OBJ = /^(invite|appele|aide|accompagne|attendu|oublie|rencontre|reveille|reconnu|embrasse|ecoute|choque|quitte|remercie|felicite)$/;
// d'être + participle: the subject is the one of the sentence before it («Je suis
// désolé d'être arrivé»), and «Désolé d'être arrivé», with none written, is je.
function cxfInfSelf(A, W, i, k) {
  if (!/^(d'|de|apres)$/.test(A[k - 1] || "") && !/^(d'|de|apres)$/.test(A[k - 2] || "")) return null;
  let j = k - 1, who = "";
  while (--j >= 0) {
    if (/^(il|elle|on|ils|elles|que|qu'|qui)$/.test(A[j])) return null;
    if (/^(je|j'|tu|nous|vous)$/.test(A[j])) { who = /^j/.test(A[j]) ? "je" : A[j]; break; }
  }
  if (!who) { if (!/^(desolee?|contente?|heureu(x|se)|merci|ravie?|fiere?)$/.test(A[0] || "")) return null; who = A[0] === "merci" ? "tu" : "je"; }
  const w = String(W[i] || "").toLowerCase(), pl = /^(nous|vous)$/.test(who), stem = pl && /s$/.test(A[i]) && !CXF_FEM[A[i]] ? A[i].slice(0, -1) : A[i];
  const one = /és?$/.test(w) ? stem + "e" : CXF_FEM[stem] || "";
  return one ? { who, fems: who === "nous" ? [one + "s"] : who === "vous" ? [one, one + "s"] : [one] } : null;
}
// The word at i, when it agrees with je / tu / nous / vous: { who, fems }.
function cxfSelfWord(A, W, i) {
  // («Désolée d'être…», with no je suis: still the one who speaks)
  if (i === 0 && A[0] !== "desole") return /^(content|heureux|ravi|fier)$/.test(A[0]) && /^(d'|de|que|qu'|pour)$/.test(A[1] || "") ? { who: "je", fems: [CXF_FEM[A[0]]] } : null;
  // («Non, désolée, je ne peux pas»: said on its own, before the sentence)
  if (A[i] === "desole" && A.slice(0, i).every(w => /^(non|nan|oui|si|ah|oh|ben|bah|mais|bonjour|pardon)$/.test(w))) return { who: "je", fems: ["desolee"] };
  let k = i - 1;
  while (k > 0 && /^(pas|deja|jamais|bien|mal|tres|trop|toujours|vraiment|encore|plus|moins|souvent|si|aussi|un|peu|assez)$/.test(A[k])) k--;
  if (A[k] === "ete") { k--; while (k > 0 && /^(pas|deja|jamais)$/.test(A[k])) k--; if (!/^(ai|as|avons|avez|avais|avions|aviez|aurais|aurions|auriez|aurai|auras|aurons|aurez|aie|aies|ayons|ayez)$/.test(A[k])) return null; }
  // (désolée d'être arrivée, contente d'être venue: the one who speaks is before the infinitive)
  else if (A[k] === "etre" || /^(m'|t'|nous|vous)$/.test(A[k] || "") && A[k + 1] === "etre") return cxfInfSelf(A, W, i, k);
  else if (!CXF_ETRE.test(A[k] || "")) {
    // (qu'elle ne m'ait pas invitée: I am who is invited)
    if (/^(ai?t|a|ont|aies?|as|aient|avait|avais|avaient|avez|ayez)$/.test(A[k] || "") && /^m'$/.test(A[k - 1] || "") && CXF_ME_OBJ.test(A[i]) && !/^(le|la|les|un|une|des|du|mon|ma|mes)$/.test(A[i + 1] || "")) return { who: "je", fems: [A[i] + "e"], obj: true };
    return null;
  }
  // back over ne and the pronouns to the subject (or tu, vous after the verb)
  let self = false, s = k - 1;
  while (s >= 0 && /^(ne|n'|me|m'|te|t'|nous|vous|y|en)$/.test(A[s])) {
    if (/^(me|m'|te|t')$/.test(A[s]) || (/^(nous|vous)$/.test(A[s]) && A[s - 1] === A[s])) self = true;
    else if (/^(nous|vous)$/.test(A[s])) break;
    s--;
  }
  const who = /^(je|j')$/.test(A[s] || "") ? "je" : /^(tu|nous|vous)$/.test(A[s] || "") ? A[s] : "";
  if (!who) return null;
  if (self && (/^(le|la|les|l'|un|une|des|du|mon|ma|mes|ton|ta|tes|compte|mal)$/.test(A[i + 1] || "") || /^(dit|demande|permis|parle|telephone|ecrit|promis|plu|menti)$/.test(A[i]))) return null;
  // (se voir, se laisser + infinitive: someone else does it — je me suis vu refuser, never vue)
  if (self && /^(vu|laisse|senti|entendu)$/.test(A[i]) && /(er|ir|re)$/.test(A[i + 1] || "")) return null;
  // (-é by its own accent: fatigué, not malade)
  const w = String(W[i] || "").toLowerCase(), pl = /^(nous|vous)$/.test(who), stem = pl && /és$/.test(w) ? A[i].slice(0, -1) : A[i];
  const one = /és?$/.test(w) ? stem + "e" : CXF_FEM[A[i]] || (pl && CXF_FEM[A[i].replace(/s$/, "")]) || "";
  if (!one) return null;
  return { who, fems: who === "nous" ? [one + "s"] : who === "vous" ? [one, one + "s"] : [one] };
}
function cxfFemSelf(item, a, t) {
  const A = cxfToks(a), T = cxfToks(t), W = cxfWords(a), q = String(item.q || "");
  if (A.length !== T.length || W.length !== A.length || /\b(toi|vous|moi) et [A-ZÉ]|\bhombres?\b|\bchicos?\b|\(él\b|\bmonsieur\b/.test(q)) return false;
  const fem = {}, mas = {};
  for (let i = 0; i < A.length; i++) {
    const x = cxfSelfWord(A, W, i);
    if (A[i] === T[i]) { if (x && !x.obj) mas[x.who] = true; continue; }
    if (!x || !x.fems.includes(T[i])) return false;
    fem[x.who] = true;
  }
  return Object.keys(fem).length > 0 && !Object.keys(fem).some(w => mas[w]);
}

// ── WORDS THAT CARRY THE GRAMMAR ──────────────
// A slip in one of them is a mistake, never "almost, check the spelling".
const CXF_GRAMMAR_TOK = /^(ne|n'|pas|plus|jamais|rien|personne|aucun\w*|que|qu'|qui|le|la|les|l'|un|une|des|du|de|d'|au|aux|ce|cet|cette|ces|c'|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leur|leurs|je|j'|tu|il|elle|on|nous|vous|ils|elles|me|m'|te|t'|se|s'|lui|y|en|a|ont|as|ai|avez|avons|est|es|suis|sont|sommes|etes|et|ou|mais|donc|car|si|oui|non|peu\w*|peux|veu\w*|vou\w*|doi\w*|dev\w*|sai\w*|sav\w*)$/;
// Two spellings that differ only in their ending (parle / parles · grand /
// grande · parlez / parlons): the grammar itself (person, gender, number).
function cxfEndingSlip(a, b) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const end = /^(e|s|es|x|t|nt|ent|ez|ons|ai|ais|ait|aient|ions|iez|a|as|e?r|é|ée|és|ées|i|is|it)?$/;
  return i >= 2 && end.test(a.slice(i)) && end.test(b.slice(i));
}

// ── A NUMBER TYPED IN DIGITS ──────────────────
// «J'ai 10 euros», «Il part à 18h30»: refused where the answer has it in
// words — and told so, with the words (an answer that accepts digits — le 5
// juin — never gets here). "" when the answer holds no number in words.
const CXF_NUM = { "zéro": 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 100, cents: 100, mille: 1000 };
const CXF_NUM_RUN = (() => {
  const n = `(?:${Object.keys(CXF_NUM).sort((a, b) => b.length - a.length).join("|")})`, num = `${n}(?:[- ](?:et[- ])?${n})*`;
  // (a time whole: quatre heures et demie · trois heures moins le quart)
  return new RegExp(`(?<![\\p{L}'])(?:(?:${num}) heures?|midi|minuit)(?: et (?:demie?|quart)| moins (?:le quart|${num})| ${num})?(?!\\p{L})|(?<![\\p{L}'])(?:premi(?:er|ère)|\\p{L}+ième|${num})(?!\\p{L})`, "giu");
})();
function cxfNumValue(w) {
  let sum = 0;
  for (const x of w.toLowerCase().split(/[- ]+/)) {
    if (x === "et") continue;
    const v = x === "midi" ? 12 : x === "minuit" ? 0 : /^premi/.test(x) ? 1 : CXF_NUM[x];
    if (v === undefined) break;
    sum = v === 1000 ? (sum || 1) * 1000 : v === 100 ? (sum || 1) * 100 : v === 20 && sum % 100 === 4 ? sum + 76 : sum + v;
  }
  return sum;
}
function cxfDigits(typed, right) {
  const norm = s => String(s || "").normalize("NFC").replace(CXF_APOS, "'");
  const digits = (norm(typed).match(/\d+/g) || []).map(Number);
  if (!digits.length || /\d/.test(norm(right))) return "";
  const plain = s => cxfLoose(s).toLowerCase(), T = ` ${plain(typed)} `;
  // (the numbers of the answer that aren't in your line; un / une may be the plain article: only for a 1)
  const runs = (norm(right).match(CXF_NUM_RUN) || []).filter(w => !T.includes(` ${plain(w)} `) && (!/^une?$/i.test(w) || digits.includes(1)));
  const it = runs.find(w => digits.includes(cxfNumValue(w))) || runs[0];
  return it ? `El número va con letras: **${it.toLowerCase()}**.` : "";
}

// The accepted answer that says the number you typed («19 h» → dix-neuf heures,
// not sept heures, when both are right); none: "".
function cxfDigitsBest(typed, answers) {
  const d = (String(typed || "").match(/\d+/g) || []).map(Number);
  return !d.length ? "" : answers.find(a => !/\d/.test(a) && (String(a).normalize("NFC").replace(CXF_APOS, "'").match(CXF_NUM_RUN) || []).some(w => !/^une?$/i.test(w) && d.includes(cxfNumValue(w)))) || "";
}

// ── WHAT IS SAID: SPANISH NEVER IS ────────────
// Spanish words that never stand in a French sentence (the prompts and
// labels are Spanish): a part made of them isn't said. (Words both
// languages have — la, de, que, en, un, tu, son, es, y, a, su — aren't listed.)
const CXF_ES_WORDS = new Set(("el los las una unos unas yo él ella ellos ellas nosotros nosotras usted ustedes tus sus nuestro nuestra con para por pero porque cuando donde dónde cómo qué quién quiénes cuál cuáles este esta esto estos estas ese esa eso aquí allí muy más también hay está están estoy estás eres soy somos tiene tienes tengo tenemos quiero quieres puedo puedes hoy ayer mañana nunca siempre nada algo alguien nadie ya sin oración pregunta respuesta palabra palabras verbo sujeto negación negativa negativo forma frase escribe responde ejemplo correcto incorrecto no sí dice dijo hace hacer ser estar ir tener amigo amiga casa agua pan trabajo coche carro hermano hermana mamá papá madre padre hijo hija dinero tiempo comer beber vivo vive vives vivimos trabajo trabaja trabajas como come comes bebo bebe necesito necesita gusta gustan prohibido fumar tomar tomo tomas toma carne leche huevos queso cerveza ventana acaba acabo acabas acabamos irse vengo vienes viene venimos gente general suena suenan igual iguales pasiva activa mismo misma mismos sonido pronuncia pronuncian futuro pasado presente condicional subjuntivo imperativo personas persona antes después " +
  "the your his their its it is are what which who you he she we of to with and or this that").split(" "));
// (Spanish letters French never writes — á í ó ú ñ ¿ ¡ — give it away at once)
function cxfForeign(s) { const t = String(s || "").toLowerCase(); return /[áíóúñ¿¡]/.test(t) || t.split(/[^\p{L}]+/u).some(w => CXF_ES_WORDS.has(w)); }
// "Ejemplo: Je ne sais pas.", "Passé composé: …": the label goes.
// A tense's name standing as a part of its own ("j' ___ ___ (parler) — passé
// composé"): a label, never said.
const CXF_TENSE_PART = /^(présent|passé composé|passé récent|imparfait|futur( simple| proche| antérieur)?|conditionnel( présent| passé)?|plus-que-parfait|subjonctif( présent| passé)?|impératif|gérondif|participe( passé| présent)?|infinitif( passé)?|voix passive|passif)$/i;
// A sheet's pick asked in Spanish, without a gap ("En -er, las diferencias
// están en…"): its option is a sentence of French to say only when it reads
// as one (capital or end mark); "nous y vous" is an answer about French.
function cxfQuizNotSaid(Q) {
  if (!Q || Q.k !== "pick" || String(Q.q || "").includes("___") || !cxfForeign(Q.q)) return false;
  const o = String((Q.o || [])[Q.a] || "").trim();
  return !/^[A-ZÀÂÇÉÈÊËÎÏÔÛÙÜŸŒ]/.test(o) && !/[.?!…]$/.test(o);
}
const CXF_SAY_LABEL = /^(consejo|ejemplo|nota|respuesta|formal|informal|hablado|escrito|cortés|présent|passé composé|imparfait|futur|futur proche|conditionnel|subjonctif|impératif|plus-que-parfait)\s*:\s+/i;

// The French words the decks and the course know (lower case, no accents
// stripped): an option mostly made of other words isn't said; a first word
// that isn't one is a name (Marie, Lyon) and keeps its capital.
let _cxfWords = null;
function cxfKnown() {
  if (_cxfWords) return _cxfWords;
  _cxfWords = new Set();
  const put = t => cxfWords(String(t || "").toLowerCase()).forEach(x => x && _cxfWords.add(x.replace(/'$/, "'")));
  try {
    for (const g of ALL_GROUPS) for (const d of g.decks) for (const w of d.words || []) [w.fr, ...(w.examples || []).map(e => e && e.fr)].forEach(put);
    Object.values(CX.sets).forEach(set => (set.items || []).forEach(it => (it.a || []).forEach(put)));
    if (typeof vxVerbs === "function") vxVerbs().forEach(x => { put(x.inf); ["pr", "pc", "im", "fu", "co"].forEach(t => VXF.persons.forEach(p => { try { const f = vxForm(x, t, p); if (f) put(f.ans); } catch (e) {} })); });
  } catch (e) {}
  "je j' tu il elle on nous vous ils elles le la les l' un une des du de d' au aux ce c' ne n' pas que qu' qui et ou où mais est sont a ont".split(" ").forEach(w => _cxfWords.add(w));
  return _cxfWords;
}
function cxfFrenchish(s) {
  // (a capital mid-sentence is a name — Lyon, Marie; the first word counts too, small)
  const K = cxfKnown(), toks = cxfWords(String(s || "")).filter((t, i) => i === 0 || /^[a-zàâäçéèêëîïôöùûüÿœæ]/.test(t)).map(t => t.toLowerCase());
  if (!toks.length) return !cxfForeign(s);
  return !cxfForeign(s) && toks.filter(t => K.has(t)).length * 2 >= toks.length;
}
// The names in the course's sentences (Marie, Paul, Lyon): more often with a
// capital after a small word or a comma than written small («elle se marie»).
let _cxfNames = null;
function cxfNames() {
  if (_cxfNames) return _cxfNames;
  const n = {};
  Object.values(CX.sets).forEach(set => (set.items || []).forEach(it => [...(it.a || []), ...(it.w || []), ...(it.model || [])].forEach(t => {
    const s = String(t || "");
    for (const m of s.matchAll(/[A-Za-zÀ-ÖØ-öø-ÿœŒ]+/g)) {
      const k = m[0].toLowerCase();
      if (!/^[A-ZÀ-ÖØ-ÞŒ]/.test(m[0])) n[k] = (n[k] || 0) - 1;
      else if (/[a-zß-öø-ÿœ,]\s$|[a-z]['’]$/.test(s.slice(0, m.index))) n[k] = (n[k] || 0) + 1;
    }
  })));
  return (_cxfNames = new Set(Object.keys(n).filter(k => n[k] > 0)));
}
// A first word written small in the tiles: every word but a name («j'ai»,
// «est-ce» too: a capital in the bank would say which tile goes first).
function cxfSmallStart(w) {
  const s = String(w || "");
  if (!/^[A-ZÀ-ÖØ-ÞŒ]/.test(s)) return true;
  const parts = cxfWords(s).map(x => x.toLowerCase());
  return !parts.some(x => cxfNames().has(x)) && parts.every(x => /'$/.test(x) || cxfKnown().has(x));
}

// ── THE WORD-ORDER RULES ───────────────────────
// More than one order is right. From each answer the checker builds the
// others by rule (course-de.js cxOrders asks here):
//   (a) a time phrase first (with or without its comma) or last;
//   (b) a question's three forms: intonation · est-ce que · inversion.
// Never in a set marked fixed (its form is the point) — course-de.js.
const CXF_SUBJ = /^(je|j'|tu|il|elle|on|nous|vous|ils|elles)$/i;
const CXF_OBJ = /^(me|m'|te|t'|se|s'|le|la|l'|les|lui|leur|nous|vous|y|en)$/i;
const CXF_TIME1 = /^(aujourd'hui|demain|hier|maintenant|bientôt|ensuite|puis|alors|souvent|parfois|toujours|d'habitude|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)$/i;
const CXF_TIME2A = /^(ce|cet|cette|le|la|l'|demain|hier|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|en|tous|toutes|chaque|à)$/i;
const CXF_TIME2B = /^(matin|soir|midi|après-midi|week-end|weekend|semaine|mois|année|an|été|hiver|automne|printemps|janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|nuit|jours|soirs|matins|ans)$/i;
// (only these move from the end to the front: «Toujours, il pleut» changes the sentence)
const CXF_TIME_END = /^(aujourd'hui|demain|hier|maintenant|ce|cet|cette|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|le|la|l'|en)$/i;
const CXF_WH = /^(où|quand|comment|combien|pourquoi|qui|que|quoi)$/i;
// The time phrase that starts at w[i]: its length (0: none). (la semaine
// prochaine, le week-end dernier: the word after it comes too.)
function cxfTimeLen(w, i) {
  const a = w[i] || "", b = w[i + 1] || "", c = w[i + 2] || "";
  if (CXF_TIME2A.test(a) && CXF_TIME2B.test(b)) return /^(prochain|prochaine|dernier|dernière|soir|matin|après-midi)$/i.test(c) ? 3 : 2;
  return CXF_TIME1.test(a) ? 1 : 0;
}
const cxfCap = s => s.charAt(0).toUpperCase() + s.slice(1);
const cxfSmall = s => (CXF_SUBJ.test(s) || CXF_TIME1.test(s) || CXF_TIME2A.test(s) || CXF_WH.test(s) || /^(est-ce|y|en|ne|n')$/i.test(s)) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
// "Tu viens ?" → words, the end mark (with its space), the elided start.
function cxfSplit(ans) {
  const m = /\s*([.!?]+)\s*$/.exec(ans), end = m ? m[0] : "", body = m ? ans.slice(0, m.index) : ans;
  return { end, w: body.replace(CXF_APOS, "'").replace(/'\s*/g, "' ").split(/\s+/).filter(Boolean) };
}
const cxfJoinW = w => w.join(" ").replace(/' /g, "'");
// The subject pronoun, its verb and anything between (ne, object pronouns):
// → { s: index of the subject, v: index of the verb, pre: the pronouns } or null.
function cxfClause(w, from) {
  if (!CXF_SUBJ.test(w[from] || "")) return null;
  let v = from + 1;
  if (/^(ne|n')$/i.test(w[v] || "")) return { neg: true };
  while (v < w.length && CXF_OBJ.test(w[v])) v++;
  if (!w[v] || /^(ne|n')$/i.test(w[v])) return null;
  return { s: from, v, pre: w.slice(from + 1, v) };
}
// Inversion: tu viens → viens-tu · il a → a-t-il · on y va → y va-t-on ·
// tu le vois → le vois-tu. Not with je, not with ne.
function cxfInvert(w, from) {
  const c = cxfClause(w, from);
  if (!c || c.neg) return null;
  // (with je only the three people say: puis-je, pourrais-je, dois-je)
  if (/^(je|j')$/i.test(w[c.s])) { const j = { peux: "puis-je", pourrais: "pourrais-je", dois: "dois-je" }[w[c.v].toLowerCase()]; return j ? [...w.slice(0, from), ...c.pre, j, ...w.slice(c.v + 1)] : null; }
  const subj = w[c.s].toLowerCase(), verb = w[c.v];
  if (/'$/.test(verb) || /-/.test(verb)) return null;
  const t = /^(il|elle|on)$/.test(subj) && /[ae]$/i.test(verb) ? "-t-" : "-";
  return [...w.slice(0, from), ...c.pre, verb + t + subj, ...w.slice(c.v + 1)];
}
// est-ce que + a clause: est-ce qu' before a vowel.
function cxfEstceque(w, from) {
  const next = w[from] || "";
  return [...w.slice(0, from), ...(/^[aeiouyhéèêàâîôû]/i.test(next) && !/^(je|j')$/i.test(next) ? ["est-ce", "qu'"] : ["est-ce", "que"]), ...w.slice(from)];
}
// "Viens-tu" (the verb with its subject joined) → [verb, subject], or null.
function cxfUninvert(tok) {
  const m = /^(.+?)(-t)?-(je|tu|il|elle|on|nous|vous|ils|elles)$/i.exec(tok || "");
  return m && !/-/.test(m[1]) ? [m[3].toLowerCase(), m[1]] : null;
}
// A question word that isn't first — tu as quel âge ? · tu pars quand ? —
// is the plain spoken question, and has no other form in that order: «est-ce
// que tu as quel âge ?» and «as-tu quel âge ?» are no French. (Tu sais quelle
// heure il est ? asks something else: the word opens its own clause there.)
const CXF_KNOW = /^(sai[ts]|save[zr]|savoir|sauriez|saurais|dire|dites|dis|expliquer|demander?|demandes|connais|connaissez|comprends|comprenez|montrer|rappeler)$/i;
function cxfInSitu(L) {
  for (let i = 1; i < L.length; i++) {
    if (!/^(où|quand|comment|combien|quoi|qui|quel|quelle|quels|quelles|lequel|laquelle|lesquels|lesquelles)$/.test(L[i])) continue;
    if (L.slice(0, i).some(x => CXF_KNOW.test(x)) || L[i - 1] === "ce") return false;
    // (tu te rappelles comment il s'appelle · tu as vu quelle heure il est: the word opens its own clause)
    if (L.slice(i + 1, i + (/^(quel|combien)/.test(L[i]) ? 4 : 2)).some(x => CXF_SUBJ.test(x))) return false;
    if (/^(où|quand)$/.test(L[i]) && i + 1 < L.length) continue; // (la ville où… · quand tu veux)
    if (L[i] === "qui" && i + 1 < L.length) continue; // (le monsieur qui attend)
    return true;
  }
  return false;
}
// «Est-ce que tu as quel âge ?», «As-tu quel âge ?»: typed as an answer → true.
function cxfWrongOrder(typed) {
  if (/\bn['’]importe\b/i.test(String(typed || ""))) return false; // (*n'importe où* asks nothing)
  const last = String(typed || "").trim().split(/[.!?…]\s+(?=\p{L})/u).pop(), L = cxfSplit(last).w.map(x => x.toLowerCase().replace(/,$/, ""));
  if (L.length < 2 || CXF_WH.test(L[0]) || /^(quel|quelle|quels|quelles|qu')$/.test(L[0])) return false;
  const c = L[0] === "est-ce" && /^(que|qu')$/.test(L[1]) ? L.slice(2) : cxfUninvert(L[0]) && L[0] !== "est-ce" ? L.slice(1) : null;
  return !!c && cxfInSitu(["", ...c]) && !(cxfUninvert(L[0]) && CXF_KNOW.test(cxfUninvert(L[0])[1])) && !(/^(pouvez|pourriez|peux|pourrais)-/.test(L[0]) && L.some(x => CXF_KNOW.test(x)))
    // («… me dir combien…»: a slip in *dire* doesn't make it a direct question)
    && !/ (?:pouvez|pourriez|peux|pourrais|pouvez-vous|pourriez-vous|peux-tu|pourrais-tu) (?:me|nous) /.test(` ${L.join(" ")} `);
}
function cxfQuestionForms(ans0) {
  // Several sentences: only the last one is the question that turns
  // («Il y a deux lits. Lequel tu veux ?»); what closes it stays where it is
  // («…, s'il vous plaît ?», «…, monsieur ?»).
  const cut = /^(.*[.!?…]\s+)(?=\p{L})/u.exec(ans0), pre = cut && !/\bM\.\s+$/.test(cut[1]) ? cut[1] : "";
  const tail = /, (s'il (?:vous|te) plaît|monsieur|madame|docteur)(?=\s*\?\s*$)/.exec(ans0), body = ans0.slice(pre.length).replace(tail ? tail[0] : "\u0000", "");
  const out = cxfQuestionForms1(body);
  return tail || pre ? out.map(x => pre + (tail ? x.replace(/\s*\?\s*$/, m => tail[0] + m) : x)) : out;
}
function cxfQuestionForms1(ans) {
  const { end, w } = cxfSplit(ans);
  if (!/\?/.test(end) || w.length < 2 || /,/.test(ans)) return [];
  if (cxfInSitu(w.map(x => x.toLowerCase()))) return [];
  const out = [], L = w.map(x => x.toLowerCase());
  // (a question word first: où, quand, comment… — the rest is a clause)
  const q = CXF_WH.test(L[0]) && !/^(qui|que|quoi)$/.test(L[0]) ? 1 : 0;
  const lead = w.slice(0, q), rest = w.slice(q);
  // (the capital was the sentence's: Est-ce que ça va ? — every start handled below is a small word)
  if (!q) rest[0] = rest[0].charAt(0).toLowerCase() + rest[0].slice(1);
  const R = rest.map(x => x.toLowerCase());
  const mk = list => cxfCap(cxfJoinW([...lead.map(x => x.toLowerCase()), ...list].map((x, i) => i ? cxfSmall(x) : x))) + end;
  // From intonation: tu viens ? / où tu vas ?
  if (CXF_SUBJ.test(R[0] || "")) {
    const inv = cxfInvert(rest, 0);
    out.push(mk(cxfEstceque(rest, 0)));
    if (inv) out.push(mk(inv));
  }
  // From est-ce que: est-ce que tu viens ? / où est-ce que tu vas ?
  else if (R[0] === "est-ce" && /^(que|qu')$/.test(R[1] || "")) {
    const cl = rest.slice(2);
    if (CXF_SUBJ.test(cl[0] || "")) {
      out.push(mk(cl));
      const inv = cxfInvert(cl, 0);
      if (inv) out.push(mk(inv));
    }
  }
  // C'est loin ? / Ça va ? / Le parking est compris ? → est-ce que …
  else if (!q && (/^(c'|ça)$/.test(R[0]) || /^(le|la|l'|les|mon|ma|mes|votre|vos|ce|cet|cette|ces)$/.test(R[0]) && /^(est|sont)$/.test(R[2] || "") && rest.length > 3)) out.push(mk(cxfEstceque(rest, 0)));
  // From inversion: viens-tu ? / le vois-tu ? / où vas-tu ?
  else {
    let k = 0; while (k < R.length && CXF_OBJ.test(R[k])) k++;
    const u = cxfUninvert(rest[k]);
    if (u && !/^(je)$/.test(u[0])) {
      const cl = [u[0], ...rest.slice(0, k), u[1], ...rest.slice(k + 1)];
      out.push(mk(cl), mk(cxfEstceque(cl, 0)));
    }
  }
  // (a question word may also come last in a spoken question: tu vas où ? —
  // not offered: the course teaches it in s2.oral)
  return out.filter(x => cxfStrict(x) !== cxfStrict(ans));
}
function cxfTimeForms(ans) {
  const { end, w } = cxfSplit(ans), out = [];
  if (w.length < 3 || /\?/.test(end) || /[.!?…:;]\s/.test(cxfJoinW(w))) return out;
  // (a) Time, rest → Rest time
  const n = cxfTimeLen(w.map(x => x.replace(/,$/, "")), 0);
  if (n && /,$/.test(w[n - 1]) || n && CXF_SUBJ.test(w[n] || "")) {
    const chunk = w.slice(0, n).map(x => x.replace(/,$/, "")).map((x, i) => i ? x : cxfSmall(x)), rest = w.slice(n);
    if (rest.length >= 2 && !/,/.test(cxfJoinW(rest))) {
      out.push(cxfCap(cxfJoinW([...rest.map((x, i) => i ? x : cxfSmall(x)), ...chunk])) + end);
    }
  }
  // (b) Subject … time (at the end) → Time, subject …
  if (CXF_SUBJ.test(w[0]) && !/,/.test(cxfJoinW(w))) {
    for (let j = w.length - 3; j < w.length; j++) {
      if (j < 2) continue;
      const k = CXF_TIME_END.test(w[j]) ? cxfTimeLen(w, j) : 0;
      if (!k || j + k !== w.length || /^(de|à|depuis|pour|jusqu'|dès|avant|après|pendant)$/i.test(w[j - 1])) continue;
      const chunk = w.slice(j), rest = w.slice(0, j);
      out.push(cxfCap(cxfJoinW([...chunk.map(cxfSmall).slice(0, -1), chunk[chunk.length - 1] + ",", ...rest.map((x, i) => i ? x : cxfSmall(x))])) + end);
      break;
    }
  }
  return out;
}
// Every other order of one answer.
// «Si tu veux, je t'aide» → «Je t'aide si tu veux»; quand, lorsque, dès que
// the same. (Only this way round: «Je ne sais pas si tu viens» has no other.)
function cxfClauseLast(a) {
  const m = /^(Si |S'|Quand |Lorsqu(?:e |')|Dès qu(?:e |'))([^,.;:!?—]+), ([^,.;:!?—]+)( ?[.!?]+)$/.exec(a.replace(CXF_APOS, "'"));
  if (!m || m[2].trim().split(/\s+/).length < 2 || !/\s/.test(m[3].trim())) return [];
  return [cxfCap(m[3].trim()) + " " + m[1].toLowerCase() + m[2].trim() + m[4]];
}
// The other joining words turn too, both ways: «Je reste ici parce qu'il
// pleut» ↔ «Parce qu'il pleut, je reste ici», «Avant de sortir, éteins la
// lumière» ↔ «Éteins la lumière avant de sortir». Not comme (always first),
// sauf si, comme si, si seulement, a reported question (je ne sais pas si /
// quand …), «si beau», «Pour conclure, …».
const CXF_SIDE_SUBJ = "(?:je |j'|tu |il |ils |elle |elles |on |nous |vous |ce |c'|ça |le |la |l'|les |un |une |mon |ma |mes |ton |ta |tes |son |sa |ses |notre |nos |votre |vos |leur |leurs |tout |papa |maman |mamie |papi |[A-ZÉ][a-zéèëï]+ )";
const CXF_SIDE = `(?:(?:si |s'|quand |lorsqu(?:e |')|dès qu(?:e |')|parce qu(?:e |')|pendant qu(?:e |')|depuis qu(?:e |')|bien qu(?:e |')|même (?:si |s')|avant qu(?:e |')|après qu(?:e |')|pour qu(?:e |')|jusqu'à ce qu(?:e |'))${CXF_SIDE_SUBJ}|après (?:avoir|être|s'être|m'être|t'être|nous être|vous être) |(?:avant d(?:e |')|pour |sans |au lieu d(?:e |'))(?:(?:ne pas |me |te |se |nous |vous |le |la |les |lui |leur |y |en )?(?:[mtsl]')?)?[a-zàâçéèêëîïôûœ]+(?:er|ir|re)(?![a-zéèêàçûîô])|en (?:me |te |se |nous |vous )?[a-zàâçéèêëîïôûœ']+ant(?![a-zéè]))`;
const CXF_SIDE_NOUN = /^(?:pour|sans|avant de|avant d'|au lieu de) ?(?:le |la |les |l')?(?:avenir|mémoire|petit-déjeuner|voiture|première|dernière|sucre|histoire|affaire|heure|centre|théâtre|semestre|lettre|mer|père|mère|frère|bière|hiver|soir|loisir|plaisir|espoir|métier|quartier|papier|dossier|escalier|février|janvier|cuisinière|rivière|litre|titre|livre|chambre|fenêtre|montre|octobre|septembre|novembre|décembre|cancer|désir|verre|terre|guerre|nature|culture|lecture|facture|peinture|ceinture|température|manière|matière|infirmière|lumière|carrière|arrière|colère|colocataire|propriétaire|salaire|anniversaire|dictionnaire|commissaire)(?![a-zà-ÿ])|^(?:pour|avant) le (?:dîner|déjeuner|goûter)|^en avant/i;
const CXF_SIDE_1 = new RegExp(`^((?:Oui|Non|Si), )?(${CXF_SIDE}[^,.;:!?—]*), ([^,.;:!?—]+?)( ?[.!?]+)$`);
const CXF_SIDE_9 = new RegExp(`^((?:Oui|Non|Si), )?([^,.;:!?—]+?) (${CXF_SIDE}[^,.;:!?—]*?)( ?[.!?]+)$`);
// (its first word small, for the pattern: «Quand il pleut, …», «Oui, si …»)
const cxfSideSmall = a => a.replace(/^((?:Oui|Non|Si), )?(\p{Lu})/u, (x, l, c) => (l || "") + c.toLowerCase());
function cxfSideFlips(ans) {
  const a = String(ans || "").trim().replace(CXF_APOS, "'"), out = [];
  // (Pour conclure, … · s'il vous plaît has its own rule · une table pour quatre · j'aimerais bien que …)
  if (/^((oui|non|si), )?(si seulement|pour (conclure|finir|terminer|résumer|commencer))|s'il (te|vous) pla|pour (quatre|notre|votre|autre|hier)\b|\b(aim|voudr|préfér)\S+ bien qu/i.test(a)) return out;
  const low = s => { const w = s.trim().split(" "); if (cxfSmallStart(w[0])) w[0] = w[0].charAt(0).toLowerCase() + w[0].slice(1); return w.join(" "); };
  const say = (lead, t, end) => { out.push((lead ? lead + low(t) : cxfCap(t)) + end); };
  let m = CXF_SIDE_1.exec(cxfSideSmall(a));
  if (m) {
    // (Quand papa arrive, il mange → «Il mange quand papa arrive»: someone else)
    const c = /^(?:si |s'|quand |lorsqu(?:e |')|même (?:si |s')|jusqu'à ce qu(?:e |')|\S+ qu(?:e |'))(.*)$/i.exec(m[2]);
    const noun = !!c && !/^(je |j'|tu |ils? |elles? |on |nous |vous |ce |c'|ça |tout )/i.test(c[1]);
    if (!(noun && /^(ils?|elles?)\b/i.test(m[3]))) say(m[1], low(m[3]) + " " + low(m[2]), m[4]);
    return out;
  }
  m = CXF_SIDE_9.exec(a);
  if (!m || /^(que|qu'|qui|où|comment|pourquoi)\b/i.test(m[2]) && !/^(si|s'|quand|lorsqu|dès)/i.test(m[3])) return out;
  const main = m[2], side = m[3];
  if (/(^| )(sauf|comme|même|surtout|seulement|juste|et|mais|ou|assez|trop|jamais|aussi|à)$/i.test(main) || /(^| )(que|qu'\S+)( |$)/i.test(main.replace(/^(qu')?est-ce qu(e |')/i, "").replace(/ est-ce qu(e |')/gi, " "))) return out;
  if (/^(si|s'|quand)/i.test(side) && /(^|[ '-])(sa(is|it|v\S+|ur\S+)|dema\S+|dis|dit|dire|ignor\S+|voir|regard(e|er|ez))(?=$| |-)/i.test(main)) return out;
  // (pour l'avenir, sans sucre, en avant: a noun, no verb · la date pour s'inscrire est …: it belongs to the noun)
  if (CXF_SIDE_NOUN.test(side) || /^(pour|sans|avant d|au lieu) ?.* (est|sont|était|a|ont)( |$)/i.test(side) && !/^(pour|avant) qu/i.test(side)) return out;
  // (On signe quand le bail ?)
  if (/^quand (le|la|les|un|une) \S+$|^quand l'\S+$/i.test(side)) return out;
  if (/^(pour|sans) (?!que|qu')/i.test(side) && /(^| )(viens|vient|venu(e|s|es)?|c'est|il faut|assez|trop)( |$)/i.test(main)) return out;
  say(m[1], side + ", " + low(main), m[4]);
  return out;
}
// The side sentence is the first part of the answer.
const cxfSideFirst = a => /^((oui|non|si), )?[^,]+, /i.test(a) && CXF_SIDE_1.test(cxfSideSmall(String(a).trim().replace(CXF_APOS, "'")));
function cxfOrders(ans, flip = true) {
  const a = String(ans || "").trim();
  if (!a) return [];
  return [...cxfQuestionForms(a), ...cxfTimeForms(a), ...cxfClauseLast(a), ...(flip ? cxfSideFlips(a) : [])];
}

// ── POLITE WORDS (the 💬 units) ────────────────
// Someone who asks the way or orders says *Bonjour,* first and *s'il vous plaît*
// or *merci* last, whether the exercise wrote them or not: a right line with
// them is right. → { t: the line without them } · { t, moved } (s'il vous plaît
// not at the end) · { msg } (te with *s'il vous plaît*, vous with *s'il te
// plaît*) · null: nothing to take away. Words an answer has itself stay, unless
// `all` («Ce sera tout, merci.» where only «Rien, merci.» says merci).
const CXF_POLITE_1 = /^\s*(bonjour|bonsoir|salut|pardon|excusez[- ]moi|excuse[- ]moi|désolée?|merci beaucoup|merci|d'accord|très bien|bien sûr|parfait|ah|euh|alors|docteur|madame|monsieur)(\s*,?\s*(madame|monsieur|docteur))?\s*[,.!:]*\s+(?=\S)/iu;
const CXF_POLITE_9 = /[\s,.!]+(s'il (?:vous|te) pla[iî]t|svp|stp|merci d'avance|merci beaucoup|merci|madame|monsieur|docteur)\s*([.!?…]*)\s*$/iu;
const CXF_SVP = /[\s,]*\bs'il (vous|te) pla[iî]t\b[\s,]*/iu;
const CXF_TU_TOK = /^(tu|te|t'|toi|ton|ta|tes)$/, CXF_VOUS_TOK = /^(vous|votre|vos)$|^(?!chez$|assez$|nez$).+ez$/;
function cxfPolite(item, typed, answers, sec, all = false) {
  if (!sec || sec.kind !== "scenario" || !answers.length || (item.o && item.o.length)) return null;
  const T0 = String(typed || "").replace(CXF_APOS, "'").trim(), said = w => answers.some(a => cxfLoose(a).includes(cxfLoose(w)));
  const has = w => !all && said(w);
  const first = cxfToks(answers[0]), svp = CXF_SVP.exec(T0);
  if (svp && !has("s'il " + svp[1] + " plaît")) {
    const other = svp[1].toLowerCase() === "te" ? first.some(w => CXF_VOUS_TOK.test(w)) : !first.some(w => CXF_VOUS_TOK.test(w)) && first.some(w => CXF_TU_TOK.test(w));
    if (other || has("s'il " + (svp[1].toLowerCase() === "te" ? "vous" : "te") + " plaît")) return { t: "", msg: cxfT("One person, one way: **s'il te plaît** goes with *tu*, **s'il vous plaît** with *vous*.") };
  }
  // (Non merci, sans oignons = Non, sans oignons)
  let t = has("merci") ? T0 : T0.replace(/^(oui|non),? merci\b\s*[,.!]*\s+(?=\S)/iu, "$1, ");
  for (let i = 0; i < 3; i++) {
    // (Moi, je suis serveur · Oui, ma valise est perdue — to a question no answer says yes or no to)
    if (!answers.some(x => /^((oui|non), )?moi, j/i.test(x)) && /^((oui|non), )?moi, (?=j[e'])/i.test(t)) { t = t.replace(/moi, /i, "").replace(/^./u, c => c.toUpperCase()); continue; }
    if (/^oui, (?!oui)(?=\p{L})/iu.test(t) && !answers.some(x => /^(non|si)\b/i.test(x)) && !/\(no\b/i.test(item.q || "")) { t = t.slice(5).replace(/^./u, c => c.toUpperCase()); continue; }
    const a = CXF_POLITE_1.exec(t);
    if (a && !has(a[1])) { t = t.slice(a[0].length).replace(/^./u, c => c.toUpperCase()); continue; }
    const b = CXF_POLITE_9.exec(t);
    if (b && b.index > 0 && !has(b[1])) { t = t.slice(0, b.index) + (b[2] || ""); continue; }
    break;
  }
  // (S'il vous plaît, une carafe d'eau = Une carafe d'eau, s'il vous plaît)
  const m = CXF_SVP.exec(t);
  if (m && said(m[0].trim()) && m.index + m[0].length < t.replace(/[\s.!?]+$/, "").length) {
    const end = (/\s*[.!?]+$/.exec(t) || [""])[0], rest = (t.slice(0, m.index) + " " + t.slice(m.index + m[0].length)).trim().replace(/[\s.!?]+$/, "");
    t = rest.replace(/^./u, c => c.toUpperCase()) + ", " + m[0].replace(/^[\s,]+|[\s,]+$/g, "").toLowerCase() + end;
  }
  return t && t !== T0 ? { t } : null;
}

// ── VERBS (the French engine through VXF) ─────
const CXF_GEN_LABEL = { je: "je · j'", il: "il / elle", ils: "ils / elles", on: "on" };
function cxfGenPersons(t) { return t === "ip" ? ["tu", "nous", "vous"] : ["je", "tu", "il", "nous", "vous", "ils"]; }
// "je · j' ___ (parler)" · "(tu) ___ ! (parler)" · "que tu ___ (faire)"
function cxfGenQ(x, t, p) {
  if (t === "ip") return `(${p}) ___ ! (${x.inf})`;
  const lab = CXF_GEN_LABEL[p] || p;
  return t === "sj" ? `que ${p === "je" ? "je · j'" : lab} ___ (${x.inf})` : t === "ge" ? `en ___ (${x.inf})` : `${lab} ___ (${x.inf})`;
}
// A verb lesson's own sentence → the verb log (the German engine does the same
// in cxRecordAnswer): each form it checks (item.vf) is right when the sentence
// is, or when the form is in it whatever else went wrong; a miss logs what I
// wrote in its place. French needs its own: j'ai, n'est and s'est are two words
// each, and ne … pas or an adverb may stand inside the form (n'est pas venue).
const CXF_AUX = new Set(("ai as a avons avez ont suis es est sommes etes sont avais avait avions aviez avaient etais etait etions etiez etaient " +
  "aurai auras aura aurons aurez auront serai seras sera serons serez seront aurais aurait aurions auriez auraient serais serait serions seriez seraient " +
  "aie aies ait ayons ayez aient sois soit soyons soyez soient").split(" "));
const CXF_INSIDE = new Set(["ne", "n'", "pas", "jamais", "plus", "rien", "encore", "deja", "bien", "mal", "beaucoup", "trop", "toujours", "souvent"]);
function cxfNoteVerbs(item, ok, given = "") {
  if (typeof learnNoteVerb !== "function" || typeof vxVerb !== "function" || typeof vxForm !== "function") return;
  const key = w => cxfToks(w).join(" ");
  // (the hyphen of an inversion splits too: pourriez-vous, as-tu fait)
  const W = String(given || "").replace(CXF_APOS, "'").replace(/[.,!?;:«»()…–—"]/g, " ").replace(/'/g, "' ").replace(/(\p{L})-(?=\p{L})/gu, "$1- ").split(/\s+/).filter(w => key(w) && !CXF_INSIDE.has(key(w)));
  const T = W.map(key), split = a => String(a).replace(CXF_APOS, "'").replace(/'/g, "' ").replace(/-/g, " ").split(/\s+/).map(key).filter(Boolean);
  (item.vf || []).forEach(([inf, t, p]) => {
    const x = vxVerb(inf), f = x && vxForm(x, t, p);
    if (!f) return;
    const tense = (typeof VX_KIND_TENSE !== "undefined" && VX_KIND_TENSE[t]) || t;
    if (typeof VX_TENSE_LABEL !== "undefined" && !VX_TENSE_LABEL[tense]) return;
    const has = a => { let i = 0; return split(a).every(w => { while (i < T.length && T[i] !== w) i++; return i++ < T.length; }); };
    // (right with another verb — «Vous êtes d'où ?» for venez: neither a hit nor a miss of this one)
    if (ok && item.also && T.length && !(f.acc || [f.ans]).some(has)) return;
    const right = !!ok || (T.length > 0 && (f.acc || [f.ans]).some(has));
    let wrote = String(given || "");
    if (!right && T.length) {
      const want = split(f.ans), aux = T.findIndex(w => CXF_AUX.has(w));
      let k = 0;
      T.forEach((w, i) => { if (cxLev(w, want[0]) < cxLev(T[k], want[0])) k = i; });
      // a compound form: from its auxiliary (and the pronoun before it: me suis levé)
      if (want.length > 1 && aux >= 0) k = Math.max(0, aux - Math.max(0, want.length - 2));
      if (want.length > 1 ? aux >= 0 : cxLev(T[k], want[0]) <= 2) wrote = W.slice(k, k + want.length).join(" ").replace(/([-']) /g, "$1").replace(/-$/, "");
    }
    learnNoteVerb(x.F, tense, p, right, wrote, f.ans);
  });
}
// The form, and the same with its pronoun (j'aime, tu aimes) — both right.
function cxfGenForm(x, t, p) {
  const f = vxForm(x, t, p);
  if (!f) return null;
  const acc = [...new Set(f.acc || [f.ans])];
  if (t !== "ip" && t !== "ge" && t !== "sj") acc.slice().forEach(a => { const w = VXF.join(VXF.pron(t, p, a), a); if (!acc.includes(w)) acc.push(w); });
  return { ans: f.ans, acc };
}
// What a generated item says: «j'aime», «nous allons», «Parle !».
function cxfGenSay(item, a) {
  const ans = String(a || "").trim();
  if (item.t === "ip") return cxfCap(ans.replace(/-/g, " ")) + " !";
  // (an answer typed with its pronoun already: as it is)
  if (/^(?:j'|qu'|(?:je|tu|il|elle|on|nous|vous|ils|elles|que)\b)/i.test(ans.replace(CXF_APOS, "'"))) return ans;
  return VXF.join(VXF.pron(item.t, item.p, ans), ans);
}
// A verb's stem, to tell its forms from another word.
function cxfStem(inf) { return cxfLoose(inf).replace(/^(se |s' )/, "").replace(/(er|ir|re|oir)$/, ""); }
// ne, me, te… before a vowel lose their e — the elision rule's own message.
// Two right answers as many words away: the one spelt nearer is the one you
// meant («Quelle joli journée»: jolie, not belle). 0 … under 1.
function cxfNearness(miss, extra) {
  if (!miss.length || !extra.length) return 0;
  return 0.9 * miss.reduce((n, a) => n + Math.max(0, ...extra.map(b => 1 - cxLev(a, b) / Math.max(a.length, b.length))), 0) / miss.length;
}
function cxfElision(T, A) {
  const full = { "j'": "je", "n'": "ne", "l'": "le", "d'": "de", "qu'": "que", "m'": "me", "t'": "te", "s'": "se", "c'": "ce" };
  // (only where it was really written before a vowel: «je m'achèterais» for «j'achèterais» is no elision left out)
  const before = w => T.some((x, i) => x === w && /^[aeiouyhàâäéèêëîïôöûüœæ]/i.test(T[i + 1] || ""));
  for (const [el, w] of Object.entries(full)) if (A.includes(el) && !A.includes(w) && before(w)) return { el, w };
  return null;
}

// ── THE STRINGS ON SCREEN (cxT) ───────────────
// English as course-de.js and course-ui.js write it → Spanish. {0} {1}: the
// values. The verb track's VXF_ES is asked too (the words both share).
const CXF_ES = {
  "The sentence is right, but here start with the other part: **{0}** …": "La oración está bien, pero aquí empieza con la otra parte: **{0}** …",
  "The sentence is right, but here this part goes last.": "La oración está bien, pero aquí esa parte va al final.",
  "With the side sentence in front, the main verb comes right after the comma: …, **{0}** …": "Con la oración secundaria delante, el verbo principal va justo después de la coma: …, **{0}** …",
  "≈ Same answer — change its order first": "≈ La misma respuesta — primero cambia el orden",
  // the placement test (placement-ui.js)
  "French": "francés", "German": "alemán", "Welcome!": "¡Bienvenido!", "Where do you want to start?": "¿Dónde quieres empezar?",
  "I'm new to {0}": "Soy nuevo en {0}", "Start from the very first words": "Empieza desde las primeras palabras",
  "Already know some {0}?": "¿Ya sabes algo de {0}?", "Find your level in 5 to 10 minutes": "Encuentra tu nivel en 5 a 10 minutos", "Close": "Cerrar",
  "I already know some {0}": "Ya sé algo de {0}", "A 5 to 10 minute test finds your place, even in the middle of a level": "Una prueba de 5 a 10 minutos encuentra tu lugar, incluso a la mitad de un nivel",
  "Continue the placement test where you left off": "Sigue la prueba de nivel donde la dejaste",
  "I already have an account": "Ya tengo una cuenta", "Sign in and get your progress back": "Inicia sesión y recupera tu progreso",
  "{0} words taken as known from your test are still to check, about {1} a day. They come with your reviews.": "Faltan por comprobar {0} palabras que la prueba dio por sabidas, unas {1} al día. Vienen con tus repasos.",
  "Taken on {0}": "Hecha el {0}", "{0} words still to check": "faltan {0} palabras por comprobar",
  "Know some {0} already? 5 to 10 minutes find your place. What you studied here stays as it is.": "¿Ya sabes algo de {0}? En 5 a 10 minutos encuentras tu lugar. Lo que ya estudiaste aquí queda igual.",
  "Placement test: continue": "Prueba de nivel: seguir", "Take the placement test again": "Repetir la prueba de nivel", "Placement test": "Prueba de nivel",
  "Take the placement back": "Deshacer la prueba de nivel", "Everything it skipped comes back. What you answered since stays.": "Vuelve todo lo que se saltó. Lo que respondiste desde entonces se queda.",
  "Take the placement back?": "¿Deshacer la prueba de nivel?", "The words and lessons it took as known start from zero again, on all your devices. What you answered since stays.": "Las palabras y lecciones que dio por sabidas empiezan de cero otra vez, en todos tus dispositivos. Lo que respondiste desde entonces se queda.",
  "Take it back": "Deshacer", "Cancel": "Cancelar", "Placement taken back": "Prueba de nivel deshecha",
  "Pause": "Pausa", "Test paused": "Prueba en pausa", "Continue it whenever you like": "Síguela cuando quieras",
  "Find your place": "Encuentra tu lugar",
  "<b>Words:</b> pick what a word means. It stops at the level that gets hard.": "<b>Palabras:</b> elige qué significa cada palabra. Se detiene en el nivel que se pone difícil.",
  "<b>Grammar:</b> type or build short answers. Each one picks the next question.": "<b>Gramática:</b> escribe o arma respuestas cortas. Cada una decide la siguiente pregunta.",
  "Not sure? Tap <b>I don't know</b>. A lucky guess would start you too far.": "¿No estás seguro? Toca <b>No lo sé</b>. Si aciertas por suerte, empezarías demasiado adelante.",
  "Nothing changes until you accept the result. What you already studied here stays as it is.": "Nada cambia hasta que aceptes el resultado. Lo que ya estudiaste aquí queda igual.",
  "Next →": "Siguiente →", "Start the test ▶": "Empezar la prueba ▶", "Start over": "Empezar de nuevo", "5 to 10 minutes · you can pause": "5 a 10 minutos · puedes pausar",
  "Words done ✓": "Palabras listas ✓",
  "Now the grammar: up to {0} short answers to type or build. Endings and word order count; a missing accent or umlaut doesn't.": "Ahora la gramática: hasta {0} respuestas cortas para escribir o armar. Cuentan las terminaciones y el orden; un acento que falta, no.",
  "Previous question": "Pregunta anterior", "What does it mean?": "¿Qué significa?", "I don't know": "No lo sé",
  "You know the words up to {0}": "Sabes las palabras hasta {0}", "You start at {0}": "Empiezas en {0}", "You start at the beginning": "Empiezas desde el principio",
  "You start a quarter into {0}": "Empiezas a un cuarto de {0}", "You start half-way through {0}": "Empiezas a la mitad de {0}", "You start three quarters into {0}": "Empiezas a tres cuartos de {0}",
  "Words": "Palabras",
  "<b>{0} words</b> are taken as known. Each is still asked once, about {1} a day. The ones you miss are taught like new words.": "<b>{0} palabras</b> se dan por sabidas. Aun así, cada una se pregunta una vez, unas {1} al día. Las que falles se enseñan como nuevas.",
  "New words are asked first: the ones you know are skipped, so you never sit through them.": "Las palabras nuevas se preguntan primero: las que ya sabes se saltan.",
  "<b>{0} grammar topics</b> are done. Their rules come back for review over the next weeks.": "<b>{0} temas de gramática</b> quedan listos. Sus reglas vuelven para repasar en las próximas semanas.",
  "<b>{0} topics</b> I couldn't tell start with a short test: pass it and you skip the lesson.": "<b>{0} temas</b> dudosos empiezan con una prueba corta: si la pasas, te saltas la lección.",
  "Your first lesson: <b>{0}</b>": "Tu primera lección: <b>{0}</b>", "You answered: {0}": "Respondiste: {0}", "What you missed ({0})": "Lo que fallaste ({0})",
  "Change nothing": "No cambiar nada", "Start from zero": "Empezar de cero",
  "Most of this is still new to you, so the first lessons are the right place. If a lesson turns out to be easy, its short test lets you skip it.": "Casi todo esto es nuevo para ti, así que las primeras lecciones son el lugar correcto. Si una lección resulta fácil, su prueba corta te deja saltarla.",
  "You're already past this here": "Aquí ya pasaste de este punto", "The test found nothing to skip that you haven't studied already. Everything stays as it is.": "La prueba no encontró nada que saltar que no hayas estudiado ya. Todo queda igual.",
  "Start here ▶": "Empezar aquí ▶", "Back to the test's result": "Volver al resultado de la prueba", "Start a bit earlier": "Empezar un poco antes",
  "You can take it back for {0} days in Settings.": "Puedes deshacerlo durante {0} días en Ajustes.", "Tap Start for your first session": "Toca Start para tu primera sesión",
  "New word. Do you know it already?": "Palabra nueva. ¿Ya la sabes?", "No, show me": "No, enséñamela", "I know it": "La sé", "That wasn't it": "No era esa", "I had it ✓": "La sabía ✓",
  "Done · placement test 🎯": "Lista · prueba de nivel 🎯", "Taken as known from your test. Is it?": "Tu prueba la dio por sabida. ¿Lo es?",
  "New to you, then. It joins your words to learn": "Entonces es nueva. Se suma a tus palabras por aprender",
  // the checker
  "With **est-ce que** or the verb first, the question word opens the question: **Quel âge** as-tu ? It goes last only in the plain one: Tu as **quel âge** ?": "Con **est-ce que** o con el verbo primero, la palabra de pregunta abre la oración: **Quel âge** as-tu ? Al final solo va en la pregunta sencilla: Tu as **quel âge** ?",
  "**{0}** join into one word: **{1}**.": "**{0}** se juntan: **{1}**.",
  "**{0}** is feminine: **{1} {0}**.": "**{0}** es femenino: **{1} {0}**.",
  "**{0}** is masculine: **{1} {0}**.": "**{0}** es masculino: **{1} {0}**.",
  "Before a vowel: **{0}**.": "Ante vocal: **{0}**.",
  "It's masculine: à + le → **au**.": "Es masculino: à + le → **au**.",
  "Before a vowel, not *du*: **de l'**…": "Ante vocal, *du* no va: **de l'**…",
  "One person, one way: **s'il te plaît** goes with *tu*, **s'il vous plaît** with *vous*.": "No mezcles: **s'il te plaît** va con *tu*; **s'il vous plaît**, con *vous*.",
  "With **{0}**, the verb is **{1}**, not {2}.": "Con **{0}**, el verbo es **{1}**, no {2}.",
  "The verb form here is **{0}**, not {1}.": "Aquí la forma del verbo es **{0}**, no {1}.",
  "No umlaut here: **{0}** (not {1}).": "Aquí no lleva acento: **{0}** (no {1}).",
  "at the very end": "al final", "first": "al principio", "right before «{0}»": "justo antes de «{0}»", "«{0}» goes {1}": "«{0}» va {1}",
  "All the right words — only one is out of place: {0}.": "Todas las palabras están bien — solo una está fuera de lugar: {0}.",
  "All the right words, in another order — compare your line with the answer.": "Todas las palabras están bien, en otro orden — compara tu oración con la respuesta.",
  " Here: {0}.": " Aquí: {0}.",
  "It's **{0} {1}** ({2}).": "Es **{0} {1}** ({2}).",
  "{0} is elided before a vowel: **{1}**.": "Antes de vocal, **{0}** se apostrofa: **{1}**.",
  // the screens (course-ui.js) and the menu
  "Course": "Curso",
  // 👵 Grandma mode's Lessons (grandma.js)
  "Lesson": "Lección", "Back": "Atrás",
  "Next lesson": "Siguiente lección", "Go on with this lesson": "Sigue con esta lección",
  "Start ▶": "Empezar ▶", "Keep going ▶": "Seguir ▶", "Practise again ▶": "Practicar otra vez ▶",
  "Every lesson done": "Todas las lecciones terminadas", "All lessons": "Todas las lecciones", "Go to the next lesson ▶": "Ir a la siguiente lección ▶", "All done": "Todo listo",
  "You've done this one.": "Esta ya la hiciste.",
  "A few questions about everything in this part.": "Unas preguntas sobre todo lo de esta parte.",
  "This comes at the end. Do the other lessons of this part first.": "Esto va al final. Haz primero las otras lecciones de esta parte.",
  "Read a short page": "Lee una página corta", "Tap to read it again": "Toca para leerla otra vez",
  "A short page, then a few questions": "Una página corta y unas preguntas", "Then answer a few questions": "Luego responde unas preguntas",
  "Practise it": "Practícala", "With short exercises": "Con ejercicios cortos", "You finished this lesson": "Terminaste esta lección",
  "Read it again": "Leerla otra vez", "Now practise it ▶": "Ahora practícala ▶", "Next page ▶": "Siguiente página ▶", "Try the questions again": "Repetir las preguntas",
  "Well done!": "¡Muy bien!", "Almost!": "¡Casi!", "Good practice!": "¡Buena práctica!",
  "This page will come back another day.": "Esta página volverá otro día.",
  "Get them all right to finish this page.": "Responde todas bien para terminar esta página.",
  "Nothing to practise here now": "Por ahora no hay nada que practicar aquí", "Lesson finished!": "¡Lección terminada!",
  "A few more right answers and this part is done. Try again whenever you like.": "Unas respuestas más y esta parte está lista. Inténtalo otra vez cuando quieras.",
  "Exercise {0}": "Ejercicio {0}",
  "Do you know it already? {0} of {1} right and you skip this lesson — otherwise its sheet comes next.": "¿Ya te lo sabes? Con {0} de {1} bien te saltas esta lección — si no, sigue su ficha.",
  "Once more": "Otra vez",
  "Schreib hier…": "Escribe aquí…",
  "Put the lines in order.": "Pon las líneas en orden.",
  "Your order": "Tu orden",
  "tap the lines in order": "toca las líneas en orden",
  "Where does it go?": "¿Dónde va?",
  "Your sentence": "Tu oración",
  "tap the words in order": "toca las palabras en orden",
  "the {0} missing words…": "las {0} palabras que faltan…",
  "Save": "Guardar",
  "Check": "Revisar",
  "type it instead": "mejor escríbelo",
  "tap to take it out": "toca para quitarla",
  "put it here": "ponla aquí",
  "tap where it goes — or drag it there": "toca donde va — o arrástrala ahí",
  "tap another place to move it": "toca otro lugar para moverla",
  "The sentence": "La oración",
  "It's **{0}** — with the accent.": "Es **{0}** — con acento.",
  "It's **{0}** — without the accent.": "Es **{0}** — sin acento.",
  "≈ Same answer — change it first: check the spelling": "≈ La misma respuesta — cámbiala primero: revisa la ortografía",
  "≈ Almost — check the spelling and try again": "≈ Casi — revisa la ortografía e inténtalo otra vez",
  "✓ Saved for Claude to correct": "✓ Guardado para que Claude lo corrija",
  "A model:": "Un modelo:",
  "✓ Right": "✓ Correcto",
  "Also right:": "También correcto:",
  "Not quite": "No del todo",
  "Answer": "Respuesta",
  "You wrote": "Escribiste",
  "See result": "Ver resultado",
  "Next ›": "Siguiente ›",
  "✓ Counted": "✓ Contado",
  "Tap to hear": "Toca para escuchar",
  "↑ {0} up a step": "↑ {0} sube un paso",
  "✓ in your reviews from tomorrow": "✓ en tus repasos a partir de mañana",
  "🩹 fixed": "🩹 corregido",
  "{0}/{1} right first time": "{0}/{1} correctas a la primera",
  "Nothing to do here right now": "Por ahora no hay nada que hacer aquí",
  "Tested out!": "¡Ya te lo sabías!",
  "Not yet — the sheet first": "Todavía no — primero la ficha",
  "“{0}” is done: its rules join your reviews, lightly. The sheet and drills stay open in 📖 Course.": "«{0}» está lista: sus reglas entran en tus repasos, con calma. La ficha y las prácticas siguen abiertas en 📖 Curso.",
  "{0}/{1} right.": "{0}/{1} bien.",
  "The sheet comes next, then its drill.": "Ahora sigue la ficha, y luego su práctica.",
  "Read the sheet, pass its quiz, then drill it.": "Lee la ficha, aprueba su quiz y luego practícala.",
  "{0} — passed!": "{0} — ¡aprobado!",
  "Checkpoint": "Prueba de etapa",
  // the runner's part labels (CX_PART_LABEL: passed to cxT as a variable)
  "Practice": "Práctica",
  "Test-out": "Prueba de nivel",
  "Drill": "Ejercicios",
  "Review": "Repaso",
  "Warm-up · yesterday's slips": "Calentamiento · los errores de ayer",
  "Contrast day · mixed": "Día de contraste · mezclado",
  "A1 → B1, mixed": "A1 → B1, mezclado",
  "{0}% — moving on anyway": "{0}% — sigues adelante de todos modos",
  "{0}% — {1}% moves on": "{0}% — con {1}% avanzas",
  "On to the next part. Its rules keep coming back in your reviews.": "A la siguiente parte. Sus reglas siguen volviendo en tus repasos.",
  "Third try: the next part starts, so your finish date holds. The rules you missed come first in your reviews.": "Tercer intento: empieza la siguiente parte, para que llegues a tu fecha. Las reglas que fallaste van primero en tus repasos.",
  "The rules you missed come first in your next sessions; the checkpoint comes back tomorrow.": "Las reglas que fallaste van primero en tus próximas sesiones; la prueba vuelve mañana.",
  "The section is done for today. Its rules come back in your reviews until each holds — right twice, on separate days.": "La lección está lista por hoy. Sus reglas vuelven en tus repasos hasta que cada una se quede — bien dos veces, en días distintos.",
  "Done for today. Tomorrow: this section's next sheet.": "Listo por hoy. Mañana: la siguiente ficha de esta lección.",
  "Good practice. The sheet comes back tomorrow — pass its quiz and the section is done.": "Buena práctica. La ficha vuelve mañana — aprueba su quiz y la lección queda lista.",
  "{0} rules up a step. ": "{0} reglas suben un paso. ",
  "{0} rule up a step. ": "{0} regla sube un paso. ",
  "{0} slips — back to their rule, they return soon.": "{0} errores — vuelven a su regla y regresan pronto.",
  "{0} slip — back to their rule, they return soon.": "{0} error — vuelve a su regla y regresa pronto.",
  "To look at again": "Para repasar",
  "Continue ▶": "Continuar ▶",
  "Again — other items": "Otra vez — con otras preguntas",
  "Done ✓": "Listo ✓",
  "Do you know it already?": "¿Ya te lo sabes?",
  "Everything of this part, mixed": "Todo lo de esta parte, mezclado",
  "Today's drill": "La práctica de hoy",
  "Grammar": "Gramática",
  "Yesterday's slips": "Los errores de ayer",
  "Writing": "Escritura",
  "Write it yourself": "Escríbelo tú",
  "Mixed: tell them apart": "Mezcla: distínguelas",
  "Rules due today": "Reglas para hoy",
  " · topic {0} of {1}": " · tema {0} de {1}",
  "Good job — {0} words!": "¡Bien hecho — {0} palabras!",
  "That's {0} texts this week — the week's writing is done.": "Van {0} textos esta semana — la escritura de la semana está lista.",
  "Text {0} of {1} this week.": "Texto {0} de {1} esta semana.",
  " The next one comes {0}.": " El siguiente llega {0}.",
  "Saved for correction: it waits in ✍️ Writing and in your learning log, for Claude to correct; it's ticked here once corrected.": "Guardado para corregir: espera en ✍️ Escritura y en tu registro de aprendizaje a que Claude lo corrija; aquí se marca cuando esté corregido.",
  "{0}+ words": "{0}+ palabras",
  "another text today": "otro texto hoy",
  "text {0} of {1} this week": "texto {0} de {1} esta semana",
  "corrected in your Hub": "lo corrige Claude",
  "Type:": "Tipo:",
  "↻ another topic": "↻ otro tema",
  "{0} words ✓": "{0} palabras ✓",
  "{0} / {1} words": "{0} / {1} palabras",
  "Your texts are copied": "Tus textos están copiados",
  "Paste them into your German project in Claude": "Pégalos en tu proyecto de francés en Claude",
  "Copy your texts:": "Copia tus textos:",
  "{0} of {1} texts this week": "{0} de {1} textos esta semana",
  "<b>{0} of {1}</b> texts this week": "<b>{0} de {1}</b> textos esta semana",
  " · next: <b>{0}</b>": " · siguiente: <b>{0}</b>",
  "{0} new topics left at {1}, never repeated": "Quedan {0} temas nuevos en {1}, nunca repetidos",
  "Every topic written — the older ones come back now": "Ya escribiste todos los temas — ahora vuelven los anteriores",
  "{0}+ words a text": "{0}+ palabras por texto",
  "{0}+ words now, +5 every {1} texts": "{0}+ palabras por ahora, +5 cada {1} textos",
  "today": "hoy",
  "tomorrow": "mañana",
  "Surprise me": "Sorpréndeme",
  "Write": "Escribir",
  // a word to hear before choosing its spelling (🎧, cxEarHtml)
  "Listen": "Escuchar",
  "Can't listen now? See what it means": "¿No puedes escuchar? Ver qué significa",
  "It means: {0}": "Significa: {0}",
  "My texts": "Mis textos",
  " · {0} to correct": " · {0} por corregir",
  "Copy for Claude": "Copiar para Claude",
  "{0} words": "{0} palabras",
  "corrected ✓": "corregido ✓",
  "to correct": "por corregir",
  "↺ Not corrected yet": "↺ Todavía sin corregir",
  "✓ Corrected with Claude": "✓ Corregido con Claude",
  "Nothing yet. Each text is kept with its date, for Claude to correct.": "Todavía nada. Cada texto se guarda con su fecha, para que Claude lo corrija.",
  "Nothing yet. Each text is kept with its date and goes to your Hub, where your tutor corrects it.": "Todavía nada. Cada texto se guarda con su fecha y va a tu Hub, donde tu tutor lo corrige.",
  "📖 Grammar: <b>{0}</b> — {1}in your session": "📖 Gramática: <b>{0}</b> — {1}en tu sesión",
  "its drill, ": "su práctica, ",
  "✍️ Writing: <b>{0}</b> — text {1} of {2} this week": "✍️ Escritura: <b>{0}</b> — texto {1} de {2} esta semana",
  " · not in a Quick session": " · no viene en una sesión Quick",
  "a few lines": "unas líneas",
  "Done · in your verb track": "Lista · en tu sistema de verbos",
  "In your verb track · {0}/{1} sheets": "En tu sistema de verbos · {0}/{1} fichas",
  " · comes in Today": " · llega en Today",
  " · in Today on {0}": " · en Today el {0}",
  "Coming soon": "Muy pronto",
  "Passed · {0}%": "Aprobada · {0}%",
  "Ready · {0}% moves you on": "Lista · con {0}% avanzas",
  " · best {0}%": " · mejor {0}%",
  "After this part's lessons": "Después de las lecciones de esta parte",
  "Done · tested out 🎓": "Lista · ya te la sabías 🎓",
  "Done": "Lista",
  "Sheet passed · its drill next": "Ficha aprobada · ahora su práctica",
  "Ready": "Lista para empezar",
  "Next · comes in Today": "La siguiente · llega en Today",
  "Next · in Today on {0}": "La siguiente · en Today el {0}",
  "After the lessons before it": "Después de las lecciones anteriores",
  "After {0}": "Después de {0}",
  "no break": "sin pausa",
  "about {0} days to practise it": "unos {0} días para practicarla",
  "about {0} day to practise it": "más o menos {0} día para practicarla",
  "Set a finish date (⚙️ Study plan) and the course spreads its lessons to it": "Pon una fecha final (⚙️ Plan de estudio) y el curso reparte sus lecciones hasta ella",
  "On track · each lesson's sheets on days in a row, then {0} · all done by <b>{1}</b>": "Al día · las fichas de cada lección en días seguidos, luego {0} · todo listo para el <b>{1}</b>",
  "Tight · lessons back to back to finish by <b>{0}</b>": "Justo · lecciones una tras otra para terminar el <b>{0}</b>",
  "Behind · {0} days to <b>{1}</b> — a second sheet on some days": "Atrasado · {0} días hasta el <b>{1}</b> — una segunda ficha algunos días",
  ", and still short: a later finish date": ", y aun así no alcanza: una fecha final más tarde",
  "Everything built so far is done — the next lessons arrive with the next update (already counted in the plan).": "Ya hiciste todo lo que existe por ahora — las próximas lecciones llegan con la siguiente actualización (ya cuentan en el plan).",
  "in Today": "en Today",
  "{0}/{1} done": "{0}/{1} listas",
  "if time allows": "si da tiempo",
  "{0} lessons": "{0} lecciones",
  "Your next lesson — {0}": "Tu próxima lección — {0}",
  "comes in Today": "llega en Today",
  "in Today on {0}, or open it now": "en Today el {0}, o ábrela ya",
  "{0} of {1} lessons done": "{0} de {1} lecciones listas",
  " · {0} rules in your reviews, {1} learned": " · {0} reglas en tus repasos, {1} aprendidas",
  ", {0} due": ", {0} para hoy",
  "Practise": "Practicar",
  "By chapter": "Por tema",
  "Verbs": "Verbos",
  "The parts, in the order you learn them": "Las partes, en el orden en que las aprendes",
  "How the course works": "Cómo funciona el curso",
  "<b>Lesson, practise, lesson, practise.</b> A lesson's sheets come in Today one a day, on days in a row (each with its drill); then a few days with no new sheet to practise it — the same break after every lesson, set by your finish date and recounted every day.": "<b>Lección, práctica, lección, práctica.</b> Las fichas de una lección llegan en Today una al día, en días seguidos (cada una con su práctica); luego unos días sin ficha nueva para practicarla — la misma pausa después de cada lección, según tu fecha final y recalculada cada día.",
  "<b>Each rule</b> becomes a review card, like your words. A miss names the rule and sends it back.": "<b>Cada regla</b> se vuelve una tarjeta de repaso, como tus palabras. Un error nombra la regla y la manda de vuelta.",
  "<b>The verb lessons</b> are lessons like the others: their sheets live in your verb track (📐) and come into Today when the course reaches them.": "<b>Las lecciones de verbos</b> son lecciones como las demás: sus fichas están en tu sistema de verbos (📐) y llegan a Today cuando el curso llega a ellas.",
  "<b>Lessons still to come</b> are counted with an estimate of their sheets, so the pace is the whole course's. Once everything built is done, the next built lesson comes — even from the next level.": "<b>Las lecciones que todavía no existen</b> cuentan con un cálculo de sus fichas, así que el ritmo es el del curso entero. Cuando termines todo lo que ya existe, llega la siguiente lección lista — aunque sea del nivel siguiente.",
  "✓ learned — right on two days": "✓ aprendida — bien en dos días",
  "Taught in your verb track — its sheets come into Today one a day when the course reaches this lesson.": "Se enseña en tu sistema de verbos — sus fichas llegan a Today una al día cuando el curso llega a esta lección.",
  "The exercises for these sheets, 12 at a time · any time": "Los ejercicios de estas fichas, de 12 en 12 · cuando quieras",
  "The book's exercises for these sheets, 12 at a time · any time": "Los ejercicios del libro para estas fichas, de 12 en 12 · cuando quieras",
  " · also in your mixed days": " · también en tus días de mezcla",
  "The whole tense in your verb track: its rules, mastery, verbs": "El tiempo completo en tu sistema de verbos: sus reglas, dominio, verbos",
  "{0} mixed questions from this part. {1}% moves you on; if not, it comes back the next day.": "{0} preguntas mezcladas de esta parte. Con {1}% avanzas; si no, vuelve al día siguiente.",
  "{0} questions — or it comes in Today": "{0} preguntas — o llega en Today",
  "Opens once every other lesson of this part is done": "Se abre cuando terminas las demás lecciones de esta parte",
  "Coming with a later update — already counted in your plan.": "Llega con una próxima actualización — ya cuenta en tu plan.",
  "A short test first: {0} of {1} right and the lesson is done. Otherwise {2}.": "Primero una prueba corta: con {0} de {1} bien, la lección queda lista. Si no, {2}.",
  "its {0} sheets, one a day, each with its drill": "sus {0} fichas, una al día, cada una con su práctica",
  "the sheet, then its drill": "la ficha y luego su práctica",
  "Sheet passed — its drill is next: here, or in Today.": "Ficha aprobada — ahora sigue su práctica: aquí o en Today.",
  "The sheet, then its drill — they come in Today.": "La ficha y luego su práctica — llegan en Today.",
  "The sheet": "La ficha",
  "passed": "aprobada",
  "read it, then 3 questions": "léela y luego 3 preguntas",
  "Its drill": "Su práctica",
  "The one Today gives — done here, the lesson is done": "La que te da Today — hecha aquí, la lección queda lista",
  "12 questions, from picking to writing · any time": "12 preguntas, de elegir a escribir · cuando quieras",
  "In your reviews": "En tus repasos",
  "Each rule becomes a review card after the lesson:": "Después de la lección, cada regla se vuelve una tarjeta de repaso:",
  "In the book:": "En el temario:",
  "Your weak rules": "Tus reglas débiles",
  "This chapter's Übungen, mixed": "Los ejercicios de este tema, mezclados",
  "Mixed practice": "Práctica mezclada",
  "Due today · {0}": "Para hoy · {0}",
  "Due today": "Para hoy",
  "✓ Done for today": "✓ Listo por hoy",
  "Weak spots": "Puntos débiles",
  "{0} rules you keep missing": "{0} reglas que sigues fallando",
  "{0} rule you keep missing": "{0} regla que sigues fallando",
  "none right now": "ninguna por ahora",
  "Mixed": "Mezcla",
  "all you've learned": "todo lo que has aprendido",
  "after your first lesson": "después de tu primera lección",
  "One lesson or Übung → By chapter": "Una lección o un ejercicio → Por tema",
  "Drill {0} ▶": "Practicar {0} ▶",
  "Drill them ▶": "Practicarlas ▶",
  "🟢 on track": "🟢 al día",
  "🟠 tight": "🟠 justo",
  "🔴 behind": "🔴 atrasado",
  "a lesson": "una lección",
  "Study along your grammar book: each chapter and the lessons that teach it.": "Estudia por temas: cada tema y las lecciones que lo enseñan.",
  "{0} lesson": "{0} lección",
  "Theme {0}": "Tema {0}",
  "{0} lessons teach it": "{0} lecciones lo enseñan",
  "{0} lesson teaches it": "{0} lección lo enseña",
  "Übungen": "Ejercicios",
  "Mix them": "Mezclarlos",
  "12 questions from all {0}": "12 preguntas de los {0}",
  "lesson after lesson — set a finish date to spread them out": "lección tras lección — pon una fecha final para repartirlas",
  "each lesson, then {0} · {1} {2} · all done by {3}": "cada lección, luego {0} · {1} {2} · todo listo para el {3}",
  "on track": "al día",
  "tight": "justo",
  "behind": "atrasado",
  "Grammar course": "Curso de gramática",
  "that's how it's said; written French keeps the ne": "así se dice al hablar; por escrito lleva «ne»",
  "that's how it's said; written French": "así se dice al hablar; por escrito",
  "right in the feminine too; in the masculine": "en femenino también está bien; en masculino",
  "mind the apostrophe": "ojo con el apóstrofo",
  "mind the accent": "ojo con el acento",
  "mind the hyphen": "ojo con el guion",
  // (German-only slips: never shown in French, kept for completeness)
  "mind the umlaut": "ojo con la diéresis",
  "mind the ß": "ojo con la ß",
  "nouns and Sie take a capital": "los sustantivos y Sie van con mayúscula",
  // the runner's placeholders
  "type it…": "escríbelo…",
  "the whole sentence…": "la oración completa…",
  "the missing word…": "la palabra que falta…",
  "your sentence…": "tu oración…",
  "in German…": "en francés…",
  "your answer…": "tu respuesta…",
  "Nein, …": "Non, …",
  "Auto · {0} — set by your finish date": "Automático · {0} — según tu fecha final",
  "{0} rules due": "{0} reglas para hoy",
  "{0} rule due": "{0} regla para hoy",
  "{0} / {1} lessons": "{0} / {1} lecciones",
  // the 🎓 Exam and its mocks (Session 11)
  "No exam date yet": "Todavía sin fecha de examen",
  "Set your finish date in ⚙️ Study plan: the countdown, the pace and the mocks all follow it.": "Pon tu fecha final en ⚙️ Plan de estudio: la cuenta regresiva, el ritmo y los simulacros salen de ahí.",
  "Just starting": "Apenas empiezas",
  "Your first mock opens once three lessons are done. Until then, the daily hour does the work — for {0}.": "Tu primer simulacro se abre con tres lecciones listas. Mientras, la hora diaria hace el trabajo, rumbo al {0}.",
  "On course for {0}": "Vas bien para el {0}",
  "Lessons and words are on pace. Keep the daily hour and your weekly conversations — that is what the oral test rewards.": "Lecciones y palabras van a buen ritmo. Sigue con la hora diaria y con tus pláticas de cada semana: eso es lo que más cuenta en el oral.",
  "The words are behind": "Las palabras van atrasadas",
  "At the fastest pace, your words would be Known by {0} — after {1}. Short sessions every day help more than long ones now.": "Al ritmo más rápido, te sabrías todas las palabras el {0}, después del {1}. Ahora ayudan más las sesiones cortas de cada día que las largas.",
  "The lessons are behind": "Las lecciones van atrasadas",
  "Some days bring a second sheet now, so the course still ends before {0}. Coming every day keeps it there.": "Algunos días traen una segunda ficha para que el curso termine antes del {0}. Con venir todos los días, se logra.",
  "Your last mock was hard": "Tu último simulacro estuvo difícil",
  " — the weakest part: {0}": " (lo más flojo: {0})",
  "Nearly there": "Ya casi",
  "Tight but on course": "Justo, pero a tiempo",
  "The lessons come back to back to finish before {0}. Studying every day keeps the date.": "Las lecciones vienen una tras otra para terminar antes del {0}. Si estudias todos los días, llegas.",
  "A mock was missed": "Se te pasó un simulacro",
  "A mock went by without being done. The next one shows where you stand — do it before its deadline.": "Se cerró un simulacro sin que lo hicieras. El próximo te dirá cómo vas: hazlo antes de su fecha.",
  "Now read it again, as an examiner would. Tick what is true.": "Ahora vuelve a leerlo como lo haría un examinador. Marca lo que sí cumple.",
  "{0} · {1} days": "{0} · {1} días",
  "{0} · set a date": "{0} · pon una fecha",
  "Mock late": "Simulacro atrasado",
  "Mock {0}": "Simulacro: {0}",
  "Mock due {0}": "Simulacro: hasta el {0}",
  "{0} day late · open until {1}": "{0} día de atraso · abierto hasta el {1}",
  "{0} days late · open until {1}": "{0} días de atraso · abierto hasta el {1}",
  "due today": "vence hoy",
  "due tomorrow": "vence mañana",
  "due {0} · {1} days left": "hasta el {0} · quedan {1} días",
  "<b>Your mock's text</b> is still to write": "Te falta escribir <b>el texto del simulacro</b>",
  "{0} mock": "Simulacro de {0}",
  "{0} days to go": "faltan {0} días",
  "Set your exam date": "Pon tu fecha de examen",
  "First mock {0}": "Primer simulacro: {0}",
  "Mocks after 3 lessons": "Simulacros: desde 3 lecciones",
  "Exam": "Examen",
  "Exam-ready on what you've learned": "Listo para el examen en lo que ya viste",
  "Work to do — and now you know where": "Hay trabajo, y ya sabes en qué",
  "A practice mock — not kept. Every answer still counts for its rule.": "Simulacro de práctica: no se guarda. Cada respuesta sí cuenta para su regla.",
  "Building and translating:": "Armar y traducir:",
  "{0} of {1} right first time": "{0} de {1} bien a la primera",
  "Now the text ✍️": "Ahora, el texto ✍️",
  "Later": "Después",
  "Practice mock": "Simulacro de práctica",
  "Mock": "Simulacro",
  "Leave the mock?": "¿Salir del simulacro?",
  "This practice mock won't be finished.": "Este simulacro de práctica quedará sin terminar.",
  "Leave": "Salir",
  "Keep going": "Seguir",
  "Your scores will show here, one column a mock, from your first one.": "Aquí verás tus resultados, una columna por simulacro, desde el primero.",
  "missed": "no hecho",
  "done after its deadline": "hecho después de su fecha",
  "The mock's text": "El texto del simulacro",
  "one task, as in the DELF's written part. You check it yourself with a list; it's never graded.": "una tarea, como en la parte escrita del DELF. La revisas tú con una lista; no lleva calificación.",
  "Write it ✍️": "Escribirlo ✍️",
  "day to your {0}": "día para tu {0}",
  "days to your {0}": "días para tu {0}",
  "Understanding": "Comprender",
  "Speaking and writing": "Hablar y escribir",
  "{0}% of the way from your first lesson": "{0}% del camino desde tu primera lección",
  "⚙️ Study plan › finish date — the countdown and the pace follow it": "⚙️ Plan de estudio › fecha final: de ahí salen la cuenta regresiva y el ritmo",
  "Open": "Abierto",
  "Due tomorrow": "Vence mañana",
  "Late": "Atrasado",
  "Coming": "Próximo",
  "Not yet": "Todavía no",
  // 📖 Leer y escuchar (course-read.js)
  "Read and listen": "Leer y escuchar",
  "texts, recordings, similar sounds": "textos, audios, sonidos parecidos",
  "<b>Your mock's listening</b> is still to do": "<b>El audio de tu simulacro</b> está pendiente",
  "<b>Your mock's reading</b> is still to do": "<b>La lectura de tu simulacro</b> está pendiente",
  "Now the listening 🎧": "Ahora el audio 🎧",
  "Now the reading text 📖": "Ahora la lectura 📖",
  "best {0}/{1}": "tu mejor: {0}/{1}",
  "{0} more to come": "Faltan {0} por abrir",
  "the next one opens after the lesson “{0}”": "el siguiente se abre después de la lección «{0}»",
  "Extra practice, whenever you like: it changes nothing in your lessons or reviews.": "Práctica extra, cuando quieras: no cambia nada en tus lecciones ni en tus repasos.",
  "Read": "Leer",
  "Similar sounds": "Sonidos parecidos",
  "The voice is off: turn it on in ⚙️ Settings to listen.": "La voz está apagada: préndela en ⚙️ Ajustes para escuchar.",
  "Listen again": "Escuchar otra vez",
  "Slower": "Más lento",
  "Recording": "Audio",
  "Where it stands": "Por dónde va",
  "Play": "Reproducir",
  "Pause": "Pausa",
  "Finished": "Terminado",
  "5 seconds back": "5 segundos atrás",
  "5 seconds on": "5 segundos adelante",
  "5 seconds back: 1 left": "5 segundos atrás: te queda 1",
  "5 seconds back: {0} left": "5 segundos atrás: te quedan {0}",
  "−5 s: {0} left": "−5 s: quedan {0}",
  "From the start": "Desde el principio",
  "Something sounds wrong: flag it": "Algo suena mal: márcalo",
  "Which sentence sounds wrong?": "¿Qué frase suena mal?",
  "When did it sound wrong?": "¿En qué momento sonó mal?",
  "Only the times: the text stays hidden until you hand in.": "Solo los minutos: el texto sigue oculto hasta que entregues.",
  "What's wrong with it?": "¿Qué tiene de malo?",
  "What's wrong with this recording?": "¿Qué tiene de malo este audio?",
  "Accent is wrong": "El acento está mal", "Voice cut off": "La voz se corta", "Wrong word": "Dice otra palabra", "Unclear": "No se entiende",
  "Something else? Write it here…": "¿Otra cosa? Escríbela aquí…",
  "Play it again": "Oírlo otra vez", "Update": "Actualizar",
  "It sounds fine: remove the flag": "Suena bien: quitar la marca", "Flag removed": "Marca quitada",
  "Recording sounds wrong? Flag it": "¿El audio suena mal? Márcalo", "Flagged: change or remove": "Marcado: cambiar o quitar",
  "The log is nearly full: copy it (Settings → Account)": "El registro está casi lleno: cópialo (Ajustes → Cuenta)",
  "Copy the list on any device: Settings → Account": "Copia la lista en cualquier dispositivo: Ajustes → Cuenta",
  "Flag": "Marcar",
  "Flagged": "Marcada",
  "It's in your voice log: Settings → Account": "Está en tu registro de voz: Ajustes → Cuenta",
  "⏸ whenever you like: it goes on from the same place.": "⏸ cuando quieras: sigue desde el mismo punto.",
  "Hearing {0} of {1}, paused.": "Escucha {0} de {1}, en pausa.",
  "Stop": "Parar",
  "Played once": "Lo oíste una vez",
  "Played {0} times": "Lo oíste {0} veces",
  "Read the questions first, then listen: twice, as in an exam.": "Lee primero las preguntas y luego escucha dos veces, como en el examen.",
  "The mock's listening": "El audio del simulacro",
  "The mock's reading": "La lectura del simulacro",
  "Words of the text": "Palabras del texto",
  "{0} of {1} right": "{0} de {1} bien",
  "The text is above now: tap a line to hear it again.": "Arriba ya está el texto: toca una línea para oírla otra vez.",
  "You read it instead of listening, so this score isn't kept.": "Lo leíste en vez de escucharlo, así que este resultado no se guarda.",
  "Look for the line in the text that gives each answer.": "Busca en el texto la línea que da cada respuesta.",
  "You found every answer in the text.": "Encontraste todas las respuestas en el texto.",
  "1 question left": "Falta 1 pregunta",
  "{0} questions left": "Faltan {0} preguntas",
  "Can't listen now? Read it instead": "¿No puedes escuchar ahora? Léelo",
  "Listening:": "Audio:",
  "Reading:": "Lectura:",
  "{0} questions": "{0} preguntas",
  "A short recording with questions, as in the exam. It has its own score: your mock's result stays as it is.": "Un audio corto con preguntas, como en el examen. Lleva su propio resultado: el de tu simulacro no cambia.",
  "A short text with questions, as in the exam. It has its own score: your mock's result stays as it is.": "Un texto corto con preguntas, como en el examen. Lleva su propio resultado: el de tu simulacro no cambia.",
  "Listen 🎧": "Escuchar 🎧",
  "Read it 📖": "Leer 📖",
  "Which word do you hear?": "¿Qué palabra oyes?",
  "It was “{0}”. Tap each one to compare them.": "Era «{0}». Toca cada una para compararlas.",
  "Next": "Siguiente",
  "Due {0} — {1} days left": "Hasta el {0}: quedan {1} días",
  "Start the {0} mock ▶": "Empezar el simulacro ▶",
  " · a few days late": " · con unos días de atraso",
  "Next: the {0} mock — opens <b>{1}</b>, due <b>{2}</b>.": "Sigue el de {0}: se abre el <b>{1}</b> y vence el <b>{2}</b>.",
  "A practice mock — not kept": "Simulacro de práctica (no se guarda)",
  "Your first mock, the {0} one, opens <b>{1}</b> — due <b>{2}</b>. It will show up on your Today card.": "Tu primer simulacro, el de {0}, se abre el <b>{1}</b> y vence el <b>{2}</b>. Saldrá en tu tarjeta de Hoy.",
  "Your first mock opens once three lessons are done — <b>{0}/{1}</b> so far. Then two a month — one due the 15th, one due the month's last day — each with a week to do it.": "Tu primer simulacro se abre con tres lecciones listas: llevas <b>{0}/{1}</b>. Después, dos al mes: uno vence el día 15 y otro el último día del mes, cada uno con una semana para hacerlo.",
  "Lessons": "Lecciones",
  "on pace": "a buen ritmo",
  "Rules learned": "Reglas aprendidas",
  "{0} in your reviews": "{0} en tus repasos",
  "Words known": "Palabras que ya sabes",
  "at this pace {0}": "a este ritmo, {0}",
  "Conversation units": "Unidades de conversación",
  "the oral test's scenes": "las escenas del oral",
  "Last mock:": "Último simulacro:",
  "none yet": "todavía ninguno",
  "{0} missed": "{0} sin hacer",
  "Where you stand": "Cómo vas",
  "Your mocks": "Tus simulacros",
  // 🎓 the mock's listening, its mark out of 20, its review (course-mock.js); Today's texts
  "Your last mock: {0} out of 20. Keep the daily hour and your weekly conversations — that is what the oral test rewards.": "Tu último simulacro: {0} de 20. Sigue con la hora diaria y con tus pláticas de cada semana: eso es lo que más cuenta en el oral.",
  "{0} out of 20{1}. The rules you missed come first in your reviews; the next mock will show the difference.": "{0} de 20{1}. Las reglas que fallaste salen primero en tus repasos; en el próximo se notará la diferencia.",
  "Your last mock: {0} out of 20{1}. Its missed rules come first in your reviews. 16 is the mark to aim for.": "Tu último simulacro: {0} de 20{1}. Las reglas que fallaste salen primero en tus repasos. La meta es 16.",
  "🎧 Listening: <b>{0}</b> — text {1} of {2} this week": "🎧 Para escuchar: <b>{0}</b> · texto {1} de {2} de esta semana",
  "📖 Reading: <b>{0}</b> — text {1} of {2} this week": "📖 Para leer: <b>{0}</b> · texto {1} de {2} de esta semana",
  "Mock: carry on": "Simulacro: seguir",
  "carry on: {0}": "sigue donde ibas: {0}",
  "Last mock {0} · next {1}": "Último: {0} · sigue {1}",
  "The weakest part: <b>{0}</b>.": "Lo más flojo: <b>{0}</b>.",
  "16 out of 20, the mark to aim for. Tap a mock to see it again.": "16 de 20: la meta. Toca un simulacro para volver a verlo.",
  "From here on, the listening is part of the mark; before, the 20 questions alone.": "Desde aquí, el audio cuenta en la calificación; antes, solo las 20 preguntas.",
  "Then a recording with 5 questions: you hear it twice. All of it together makes the mark, out of 20.": "Después, un audio con 5 preguntas: lo oyes dos veces. Todo junto da la calificación, sobre 20.",
  "Then {0} recordings with 5 questions each: you hear them twice. All of it together makes the mark, out of 20.": "Después, {0} audios con 5 preguntas cada uno: los oyes dos veces. Todo junto da la calificación, sobre 20.",
  "About {0} minutes — stop whenever you like, your place is saved.": "Unos {0} minutos. Para cuando quieras: se guarda dónde ibas.",
  "After it, as in the DELF, a text to read and one to write: today or another day.": "Al terminar, como en el DELF, una lectura y un texto para escribir: hoy mismo u otro día.",
  "{0} questions from everything you've learned, A1 to B1. No sheet to peek at: what you miss goes back into your reviews.": "{0} preguntas de todo lo que ya viste, de A1 a B1. Sin fichas a la mano: lo que falles vuelve a tus repasos.",
  "You stopped at: {0}": "Te quedaste en: {0}",
  "Carry on ▶": "Seguir ▶",
  "Answers and recording again": "Ver respuestas y volver a oír el audio",
  "See it again": "Volver a verlo",
  "question {0} of {1}": "pregunta {0} de {1}",
  "recording {0} of {1}": "audio {0} de {1}",
  "the listening is still to do": "falta el audio",
  "Recording {0} of {1}": "Audio {0} de {1}",
  "Hearing {0} of {1}": "Escucha {0} de {1}",
  "The app is muted until tomorrow. Your place is kept: turn the sound on to listen.": "La app está en silencio hasta mañana. Se guarda dónde ibas: prende el sonido para escuchar.",
  "The sound is off. Your place is kept: turn it on to listen.": "El sonido está apagado. Se guarda dónde ibas: préndelo para escuchar.",
  "Turn the sound on": "Prender el sonido",
  "Go on listening": "Seguir escuchando",
  "Hearing {0} was cut short: it goes on from there, nothing is lost.": "La escucha {0} se cortó: sigue desde ahí, no perdiste nada.",
  "Start the recording": "Empezar el audio",
  "Read the questions first. You can hear it twice; it starts when you press.": "Lee primero las preguntas. Puedes oírlo dos veces; empieza cuando toques el botón.",
  "Start your third hearing": "Empezar tu tercera escucha",
  "Start your second hearing": "Empezar tu segunda escucha",
  "1 hearing left": "Te queda 1 escucha",
  "{0} hearings left": "Te quedan {0} escuchas",
  "All three hearings used.": "Ya usaste las tres escuchas.",
  "Both hearings used.": "Ya usaste las dos escuchas.",
  "Stuck? Extra help costs points": "¿Te atoraste? La ayuda extra cuesta puntos",
  "A third hearing": "Una tercera escucha",
  "used": "usada",
  "after your two hearings": "después de tus dos escuchas",
  "once": "una vez",
  "Read the text": "Leer el texto",
  "half of this recording's points": "la mitad de los puntos de este audio",
  "Hand in": "Entregar",
  "You still have a hearing.": "Todavía te queda una escucha.",
  "You still have {0} hearings.": "Todavía te quedan {0} escuchas.",
  "Once handed in, your answers stay as they are.": "Al entregar, tus respuestas ya no se cambian.",
  "This recording can then give {0} points at most, instead of {1}. Your {2} questions keep all their points.": "Entonces este audio puede darte {0} puntos como máximo, en vez de {1}. Tus {2} preguntas conservan todos sus puntos.",
  "A third hearing?": "¿Una tercera escucha?",
  "Read the text?": "¿Leer el texto?",
  "It takes 1 point off your mark out of 20.": "Te quita 1 punto de tu calificación sobre 20.",
  "It halves the points you get for this recording.": "Los puntos que saques en este audio valen la mitad.",
  "You've already used the other help: both are counted.": "Ya usaste la otra ayuda: cuentan las dos.",
  "Yes, −1 point": "Sí, −1 punto",
  "Yes, half the points": "Sí, la mitad de los puntos",
  "Keep trying": "Seguir intentando",
  "Saved": "Guardado",
  "Carry on whenever you like": "Sigue cuando quieras",
  "Handed in": "Entregado",
  "Now recording {0} of {1}": "Ahora, el audio {0} de {1}",
  "Hand in without listening?": "¿Entregar sin escuchar?",
  "You haven't played the recording yet. Once handed in, your answers stay as they are.": "Todavía no pones el audio. Al entregar, tus respuestas ya no se cambian.",
  "Listen first": "Escuchar primero",
  "Questions": "Preguntas",
  "Recording {0}": "Audio {0}",
  "Listening": "Audio",
  "not done in time": "no se hizo a tiempo",
  "you read the text: half": "leíste el texto: la mitad",
  "a third hearing": "una tercera escucha",
  "Your mark": "Tu calificación",
  "{0} questions, all worth the same": "{0} preguntas, todas valen lo mismo",
  "in {0} goes": "en {0} partes",
  "a score of its own": "con su propio resultado",
  "This mock is from before the listening counted: its mark is the 20 questions alone.": "Este simulacro es de antes de que contara el audio: su calificación son solo las 20 preguntas.",
  "The rules you missed come first in your reviews.": "Las reglas que fallaste salen primero en tus repasos.",
  "The listening, again": "El audio, otra vez",
  "The questions to look at again": "Las preguntas para volver a ver",
  "not done before the next mock opened, so it counts 0.": "no se hizo antes de que se abriera el siguiente simulacro, así que vale 0.",
  "heard once": "oído una vez",
  "heard {0} times": "oído {0} veces",
  "Tap a line to hear it alone.": "Toca una línea para oírla sola.",
  "My notes": "Mis notas",
  "Speaking:": "Hablan:",
  "just for you, never graded": "no se califican",
  "Bigger": "Más grande",
  "Names, times, numbers, key words…": "Nombres, horas, números, palabras clave…",
  "Smaller": "Más chico",
  "done for today": "listo por hoy",
};
// A rule name, a lesson title… in Spanish already: as is.
function cxfT(s) {
  if (Object.prototype.hasOwnProperty.call(CXF_ES, s)) return CXF_ES[s];
  if (typeof VXF_ES !== "undefined" && Object.prototype.hasOwnProperty.call(VXF_ES, s)) return VXF_ES[s];
  return null;
}

// ── THE EXAM (DELF B1, PLAN-FR.md §2 D2) ──────
// The mock machinery is the German one (course-de.js CX_MOCK); its words are in
// CXF_ES. What is the DELF's own is here: its four parts (about) and the
// checklist of the mock's text (text, by the text's level) — what the examiners'
// grid looks at, in words I can check myself. Session 11 opened it.
const CXF_EXAM = { name: "DELF B1", mocks: true, screen: true, skills: ["Comprensión oral", "Comprensión escrita", "Producción escrita", "Producción oral"],
  text: {
    A1: ["Contesté todo lo que pide la tarea.", "Cada verbo tiene su sujeto (*je, il, on…*) y su terminación.", "Uní las ideas con **et**, **mais** o **parce que**.", "Hablo todo el tiempo de **tu** o todo el tiempo de **vous**.", "Revisé los artículos: *le* o *la*, *un* o *une*."],
    A2: ["Contesté todo lo que pide la tarea.", "Usé conectores: **d'abord, ensuite, mais, parce que, alors**…", "Lo que pasó va en **passé composé**; cómo era, en **imparfait**.", "Hablo todo el tiempo de **tu** o todo el tiempo de **vous**, con saludo y despedida si es un mensaje.", "Revisé las concordancias: verbo, adjetivo y participio con *être*."],
    B1: ["Contesté **todo** lo que pide la tarea, en 160 palabras o más.", "Usé al menos **tres conectores** distintos: *d'abord, de plus, cependant, c'est pourquoi*…", "Los **tiempos** son los correctos: *passé composé* para lo que pasó, *imparfait* para la situación, *conditionnel* para proponer.", "El **registro** no cambia: *tu* o *vous* de principio a fin, con el saludo y la despedida que tocan.", "Digo qué pienso o qué sentí, con una **razón** o un **ejemplo**.", "Revisé las **concordancias**: verbo, adjetivo, participio."],
  },
  about: `<details class="gr-how ex-about"><summary>ℹ️ Qué pide el DELF B1</summary>
      <p>Cuatro partes de 25 puntos. Se aprueba con <b>50 de 100</b> y al menos <b>5 en cada parte</b>.</p>
      <p><b>🎧 Comprensión oral</b> (unos 25 min): grabaciones cortas que se oyen dos veces. <b>En la app:</b> el audio de cada simulacro (cuenta en la calificación), los de tu tarjeta de Hoy, los de 🧩 Practicar › Leer y escuchar y la voz de cada oración. <b>Fuera:</b> radio y pódcast en francés, un poco cada día.</p>
      <p><b>📖 Comprensión escrita</b> (unos 45 min): encontrar datos en varios textos y entender un artículo. <b>En la app:</b> las lecturas de tu tarjeta de Hoy, las de 🧩 Practicar › Leer y escuchar y la de cada simulacro. <b>Fuera:</b> una noticia corta al día.</p>
      <p><b>✍️ Producción escrita</b> (45 min): un texto de al menos <b>160 palabras</b> con tu opinión o tu experiencia. <b>En la app:</b> ✍️ Escritura y el texto de cada simulacro. <b>Fuera:</b> que Claude o alguien te lo corrija.</p>
      <p><b>🗣️ Producción oral</b> (unos 15 min, más 10 para preparar la última parte): hablar de ti, resolver una situación con el examinador y defender una opinión a partir de un texto. <b>En la app:</b> las unidades 💬. <b>Fuera:</b> hablar con personas, unas tres horas por semana. Es lo que más ayuda.</p>
      <p><b>Los simulacros:</b> dos al mes, cada uno con una semana para hacerlo. El de mediados de mes se abre el día 8 y vence el 15; el de fin de mes se abre una semana antes del último día y vence ese día. Sale en tu tarjeta de Hoy hasta que lo haces. ¿Se te pasó la fecha? Hazlo de todos modos (queda como atrasado) hasta que se abra el siguiente. Solo se guarda tu primer intento. Después de las 20 preguntas viene un audio (dos en B1) con 5 preguntas: lo oyes dos veces, y todo junto da tu calificación sobre 20. Puedes parar cuando quieras y seguir después. Al terminar hay una lectura con su propio resultado y un texto para escribir, sin calificación. Lo que ningún simulacro califica es cómo hablas.</p>
    </details>`,
};

// à + le, de + le and their kin, whatever the lesson: said only when the lesson
// has nothing better to say, and only when the answer has the joined word there.
function cxfContract(T, A) {
  // (the noun after it is the same one: «à le dos» for au dos — never the pronoun of «à le faire»)
  const joined = (x, y, j) => T.some((t, i) => t === x && T[i + 1] === y && T[i + 2] && A.some((w, k) => w === j && A[k + 1] === T[i + 2]));
  for (const [x, y, j, show] of [["a", "le", "au", "à + le"], ["a", "les", "aux", "à + les"], ["de", "le", "du", "de + le"], ["de", "les", "des", "de + les"]])
    if (joined(x, y, j)) return cxfT("**{0}** join into one word: **{1}**.").replace("{0}", show).replace("{1}", j);
  if (joined("a", "la", "au")) return cxfT("It's masculine: à + le → **au**.");
  if (T.some((t, i) => t === "du" && T[i + 1] && A.some((w, k) => w === "de" && A[k + 1] === "l'" && A[k + 2] === T[i + 1]))) return cxfT("Before a vowel, not *du*: **de l'**…");
  return "";
}
// The wrong gender of a noun (la musée, mon valise), whatever the lesson: the same
// noun after the other article. Said only when the decks know the noun, and agree.
const CXF_FEM_DET = { le: "la", un: "une", ce: "cette", mon: "ma", ton: "ta", son: "sa", quel: "quelle", du: "la", au: "la" };
const CXF_BOTH = new Set(["medecin", "chef", "professeur", "prof", "auteur", "juge", "maire", "ministre", "guide", "enfant", "eleve", "collegue"]);
function cxfGenderMiss(T, A, best) {
  if (typeof cxNounGender !== "function") return "";
  for (let i = 0; i + 1 < T.length; i++) for (let k = 0; k + 1 < A.length; k++) {
    if (T[i + 1] !== A[k + 1] || T[i] === A[k]) continue;
    // (ta adresse, ma amie, ce hôtel: the form a vowel takes)
    if (/^(mon|ton|son|cet)$/.test(A[k]) && (CXF_FEM_DET[A[k]] === T[i] || A[k] === "cet" && T[i] === "ce")) {
      const w = cxfWords(best).find(w => cxfToks(w)[0] === A[k + 1]);
      if (w && /^[aeiouyhàâéèêîôûœ]/i.test(w) && (A[k] === "cet" || cxNounGender(w) !== "le")) return cxfT("Before a vowel: **{0}**.").replace("{0}", `${A[k]} ${w}`);
    }
    const g = CXF_FEM_DET[T[i]] === A[k] ? "la" : CXF_FEM_DET[A[k]] === T[i] ? "le" : "";
    if (!g) continue;
    const noun = cxfWords(best).find(w => cxfToks(w)[0] === A[k + 1]);
    // (an adjective before its noun — nouvelle robe — or a job a woman has too: say nothing)
    const next = cxfWords(best).find(w => A[k + 2] && cxfToks(w)[0] === A[k + 2]);
    if (!noun || cxNounGender(noun) !== g || CXF_BOTH.has(A[k + 1]) || (next && next.length > 3 && cxNounGender(next))) continue;
    const art = /^[aeiouyhàâéèêîôûœ]/i.test(noun) ? (g === "la" ? "une" : "un") : g; // (never «la infirmière»)
    return cxfT(g === "la" ? "**{0}** is feminine: **{1} {0}**." : "**{0}** is masculine: **{1} {0}**.").replace(/\{0\}/g, noun).replace("{1}", art);
  }
  return "";
}
// ── WHY IT'S WRONG: what a French detector must check first (24 Dec 2026) ──
// A detector speaks only when what it says is true of the line typed. Its options:
//   if / no    a word the typed line must have / must not have
//   ifA / noA  the same, for the answer
//   next       swap: the word that must follow the one typed (*le* before a vowel)
//   same       swap: the two must be forms of one verb (*nettoyions* is no slip for *fassions*)
//   lone       missing: true even when another word stands in its place
//   end        seq: only at the end of the line (*tu te souviens de me ?*)
function cxfDiagFits(d, T, A) {
  const has = (L, re) => L.some(x => new RegExp(re).test(x));
  if (d.if && !has(T, d.if)) return false;
  if (d.no && has(T, d.no)) return false;
  if (d.ifA && !has(A, d.ifA)) return false;
  if (d.noA && has(A, d.noA)) return false;
  if (d.next && d.t === "swap") { const f = new RegExp(d.from), n = new RegExp(d.next); if (!T.some((x, i) => f.test(x) && T[i + 1] && n.test(T[i + 1]))) return false; }
  return true;
}
// *là* and *la* look the same once the accents are off: keep the adverb apart.
function cxfKeepLa(L, own) {
  if (!own || own.length !== L.length) return L;
  return L.map((t, i) => t === "la" && /^là$/i.test(own[i]) ? "là" : t);
}
// Whose form is it? loose form → its infinitives, from the verb bank.
let _cxfForms = null;
function cxfVerbForms() {
  if (_cxfForms) return _cxfForms;
  const M = _cxfForms = new Map();
  const add = (f, inf) => { const k = cxLoose(String(f || "")); if (k && !/\s/.test(k)) (M.get(k) || M.set(k, new Set()).get(k)).add(inf); };
  try {
    for (const x of vxVerbs()) {
      const inf = x.inf.replace(/^(se\s+|s['’])/, "");
      add(inf, inf);
      for (const t of ["pr", "im", "fu", "co", "sj"]) for (const p of VX_PERSONS) {
        const f = vxForm(x, t, p);
        if (f) (f.acc || [f.ans]).forEach(a => add(String(a).split(/\s|(?<=['’])/).pop(), inf));
      }
      const F = x.F || {};
      if (F.pp) ["", "e", "s", "es"].forEach(e => add(F.pp + e, inf));
    }
  } catch (e) {}
  return M;
}
// (a word after an article is a noun: *le ménage* is no subjonctif, although it ends in -e)
const cxfIsNoun = (t, A) => /^(le|la|l'|les|un|une|du|des|ce|cet|cette|mon|ma|ton|ta|son|sa)$/.test(A[A.indexOf(t) - 1] || "");
const CXF_AUX_PR = /^(ai|as|a|avons|avez|ont|suis|es|est|sommes|etes|sont|vais|vas|va|allons|allez|vont)$/;
const CXF_SMALL = /^(je|j'|tu|il|elle|on|nous|vous|ils|elles|me|m'|te|t'|se|s'|le|la|l'|les|lui|leur|y|en|ne|n'|pas|un|une|des|du|de|d'|a|au|aux|et|ou|que|qu'|qui|si|chez|dans|pour|avec|sans|sur|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leurs|ce|cet|cette|ces|c'|ca)$/;
// Which typed word stands for which right one. A swap between open classes («any
// word in -ait → any in -rais») speaks of ONE verb's form: *sait* for *parle* is
// another verb, another sentence, and the message would be false of it.
const CXF_TENSE = /subjonctif|futur|imparfait|conditionnel|indicatif|participio/i, CXF_VERBISH = /(ai|ais|ait|ons|ez|ent|ions|iez|aient|ra|ras|ront|ee?s?|is?|us?|t|er|ir|re)$/;
const CXF_OPEN = /(^|[^a-z])\\w/; // «\w+ait» is any word in -ait; «conn\w+» is still connaître
function cxfSwapPair(d, tfs, ats, T, A) {
  if (!CXF_OPEN.test(d.to)) {
    if (!d.same) return [tfs[0], ats[0]];
    const M = cxfVerbForms(), at = ats[0], w = M.get(at);
    const tf = tfs.find(x => !w || !M.get(x) || [...M.get(x)].some(i => w.has(i)));
    return tf && !(w && CXF_SMALL.test(tf) && !CXF_AUX_PR.test(tf)) ? [tf, at] : [];
  }
  // (*vous viendrez* for *tu viendras*: the form is right, the person isn't)
  const tu = L => L.some(x => /^(tu|te|t'|toi)$/.test(x)), vous = L => L.includes("vous");
  if (tu(T) !== tu(A) && vous(T) !== vous(A)) return [];
  const M = cxfVerbForms();
  // («je vais rester jusqu'à ce que le film finissee»: the message about the verb after que speaks of that one)
  if (/subjonctif/i.test(d.msg) && ats.length > 1) { const q = Math.max(A.lastIndexOf("que"), A.lastIndexOf("qu'")), L = ats.filter(x => A.lastIndexOf(x) > q); if (q >= 0 && L.length) ats = L; }
  for (const at of ats) for (const tf of tfs) { const a = M.get(at), t = M.get(tf); if (a && t && [...t].some(i => a.has(i))) return [tf, at]; }
  for (const at of ats) for (const tf of tfs) {
    const a = M.get(at), t = M.get(tf);
    if (a && CXF_AUX_PR.test(tf)) return [tf, at];
    // (another word is what's missing — «jusqu'à vingt [heures]», «si je gagnais [au loto]» —: a tense's message isn't about it)
    if (t && !a && CXF_TENSE.test(d.msg) && !CXF_VERBISH.test(at)) continue;
    if (a && t || !a && /subjonctif|futur|imparfait|conditionnel/i.test(d.msg) && cxfIsNoun(at, A) || t && !a && ats.some(x => M.has(x))) continue;
    if (/\\w/.test(d.from) && CXF_SMALL.test(tf)) continue;
    if (CXF_SMALL.test(at) && !CXF_AUX_PR.test(at)) continue;
    return [tf, at];
  }
  return [];
}
// The piece a «goes elsewhere» message names already has its right neighbour: it was
// another part of the sentence that moved (*Demain, je n'y vais pas.*).
function cxfInPlace(T, A, re) {
  const i = T.findIndex(x => re.test(x)), j = A.findIndex(x => re.test(x));
  if (T[i + 1] !== undefined && T[i + 1] === A[j + 1]) return true;
  return i > 0 && j > 0 && T[i - 1] === A[j - 1] && (i === T.length - 1 || j === A.length - 1);
}
// Another word stands in its place (*Quelqu'un m'a volé…* for *On m'a volé…*):
// nothing is missing, it is another way to say it.
function cxfReplaced(T, A, re) {
  const k = A.findIndex(x => re.test(x)), a = A[k - 1], b = A[k + 1];
  return T.some((x, i) => !A.includes(x) && !CXF_AUX_PR.test(x) && (k === 0 ? i === 0 : T[i - 1] === a) && b !== undefined && T[i + 1] === b);
}
// The slips of every lesson, after the lesson's own detectors.
const CXF_DIAG = [
  { t: "seq", seq: ["(se|s')", "(a|ont|avait|avaient|aurait|auraient|aura|auront)"], rule: "", msg: "Con *se*, el pasado va siempre con **être**: il s'**est**…, ils se **sont**…, on se **serait**…", hard: true },
  { t: "seq", seq: ["(ai|as|a|avons|avez|ont|avais|avait|aurais|aurait)", "(venue?s?|revenue?s?|devenue?s?|arrivee?s?|allee?s?|partie?s?|restee?s?)"], rule: "", msg: "Este verbo hace el pasado con **être**, no con *avoir*: je **suis** venu, il **est** arrivé.", hard: true },
  { t: "seq", seq: ["pas", "(jamais|rien|personne|aucune?)"], rule: "", msg: "Sobra **pas**: *jamais, rien, personne* y *aucun* ya ocupan su lugar.", hard: true },
  { t: "swap", from: "^vous$", to: "^(tu|te|t'|toi)$", rule: "", msg: "Aquí le hablas de *tú*: **tu**, no *vous*.", hard: true },
  { t: "swap", from: "^(tu|te|t'|toi)$", to: "^vous$", rule: "", msg: "Aquí hablas de *usted*, o a varias personas: **vous**.", hard: true },
  { t: "seq", seq: ["se", "(reste|restes|restent|restee?s?)"], rule: "", msg: "*Quedarse* es **rester**, sin *se*.", hard: true },
  { t: "seq", seq: ["(de|a|pour|avec|sans|chez)", "(me|te|je|tu)"], end: true, rule: "", msg: "Después de una preposición, la persona es **moi, toi, lui, elle, eux**.", hard: true },
];

// A rule added to a sheet I passed before it was there (*moi, toi, lui* in the
// pronouns, *celui* in the relatives): it goes into review like one just
// learned, so a lesson that grew never leaves a hole in a course already
// under way. Only rules with no record; nothing I have is touched.
function cxfNewRules() {
  if (!S.course || !S.course.sec || !S.words) return 0;
  let n = 0;
  Object.keys(S.course.sec).forEach(id => {
    const sec = cxSection(id);
    if (!sec || !sec.built || sec.verb) return;
    (sec.sheets || []).forEach(sid => {
      if (!cxSheetPassed(sid)) return;
      const fresh = ((cxSheet(sid) || {}).rid || []).filter(r => cxRule(r) && !cxRuleWS(r));
      if (fresh.length) n += cxIntroduceRules(id, 1, fresh);
    });
  });
  return n;
}

const CXF = {
  diag: CXF_DIAG, diagFits: cxfDiagFits, keepLa: cxfKeepLa, swapPair: cxfSwapPair, inPlace: cxfInPlace, replaced: cxfReplaced,
  lang: "fr", langName: "French", locale: "es-MX", let: CXF_LET, up: CXF_UP, deckKey: "fr",
  strict: cxfStrict, loose: cxfLoose, toks: cxfToks, words: cxfWords, soft: cxfSoft, spokenNe: cxfSpokenNe, spokenTu: cxfSpokenTu, payPaie: cxfPayPaie, femSelf: cxfFemSelf, extraAccent: cxfExtraAccent, choice: cxfChoice,
  grammarTok: CXF_GRAMMAR_TOK, endingSlip: cxfEndingSlip, elision: cxfElision, contract: cxfContract, genderMiss: cxfGenderMiss, nearness: cxfNearness, digits: cxfDigits, digitsBest: cxfDigitsBest,
  polite: cxfPolite, orders: cxfOrders, flips: cxfSideFlips, sideFirst: cxfSideFirst, wrongOrder: cxfWrongOrder, subj: CXF_SUBJ, smallStart: cxfSmallStart,
  placeGiven: /^(pas|jamais|plus|aussi|déjà|encore|toujours|souvent|bien|très|vraiment|beaucoup|vite|ici|là)$/i,
  foreign: cxfForeign, frenchish: cxfFrenchish, sayLabel: CXF_SAY_LABEL, tensePart: CXF_TENSE_PART, quizNotSaid: cxfQuizNotSaid,
  genPersons: cxfGenPersons, genQ: cxfGenQ, genForm: cxfGenForm, genSay: cxfGenSay, stem: cxfStem, noteVerbs: cxfNoteVerbs,
  namePersons: ["je", "tu", "nous", "vous"], verbTenses: ["pr", "pc", "im", "fu", "co"],
  genderName: { le: "masculino", la: "femenino" },
  t: cxfT, es: CXF_ES, exam: CXF_EXAM,
  // words a text of the journal asks, by level (DELF B1's essay: 160 and more)
  journalMin: { A1: 40, A2: 80, B1: 160 },
  // the prompt of a translation: from Spanish
  fromFlag: "🇲🇽", answerNo: /^non\b/i, answerNoPh: "Non, …",
};
