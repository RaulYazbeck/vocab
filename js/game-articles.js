// ── GAME: ARTÍCULOS (French app only) ─────────
// The French twin of 🧭 Der · Den · Dem (game-cases.js, German only):
// the choice that costs a Spanish speaker points — le / la / l' / les ·
// un / une / des · du / de la / de l' / des · de / d' after a negation or
// a quantity · au / à la / à l' / aux. From your own example sentences:
// the article in front of one of your nouns is blanked; pick (or, from
// 💠 Platinum, type) the one the sentence needs. Every option is one the
// noun's gender, its number, its first letter or the words before it rule
// out — never a choice of meaning (la pomme / une pomme): only the forms
// of the article the sentence already chose are offered. Every answer
// explains itself, in Spanish.
//
// Registered under the id "cases" so the French app's quests, bonus
// rounds, difficulty and miss log treat it as the German one (PLAN-FR,
// Session 2). Grammar, not the word's meaning: no stage moves (credit:
// null) — a miss flags the noun for a typed check in Today. The
// per-kind stats live in S.games.cases (def · indef · part · de · a).
//
// Ranks: more options; from 🥇 Gold the noun is shown WITHOUT its article
// (you need its gender); 💠 Platinum+ you type the article.

// The kinds, their options (the same family: only gender, number, the
// first letter or the negation tells them apart) and their names.
const ART_FAMILY = {
  def: ["le", "la", "l'", "les"],
  indef: ["un", "une", "des"],
  part: ["du", "de la", "de l'", "des"],
  a: ["au", "à la", "à l'", "aux"],
  de: ["de", "d'", "du", "de la", "de l'", "des", "un", "une"],
};
const ART_LABEL = { def: "le · la · les", indef: "un · une · des", part: "du · de la · des", de: "pas de · beaucoup de", a: "au · aux" };
if (typeof GRAMMAR_LABEL !== "undefined") Object.assign(GRAMMAR_LABEL, IS_FRENCH_APP ? ART_LABEL : {});
// Before the article: a negation or a quantity turns du / de la / des / un / une into de.
const ART_NEG = /^(pas|plus|jamais|guère|point)$/i;
const ART_QTY = /^(beaucoup|peu|trop|assez|moins|autant|combien|tant|kilo|kilos|gramme|grammes|litre|litres|bouteille|bouteilles|verre|verres|tasse|tasses|morceau|morceaux|paquet|paquets|boîte|boîtes|tranche|tranches|pot|pots|douzaine|plein|manque|kg)$/i;
// (être keeps its article after a negation: «ce n'est pas un chat»)
const ART_ETRE = /^(est|sont|suis|es|sommes|êtes|était|étaient|sera|seront|être|c'est|n'est)$/i;
// The noun as the sentence may have it: singular or plural.
function artNounForms(np) {
  const n = np.noun, out = new Set([n.toLowerCase()]);
  if (typeof frNounPlural === "function" && !/\s|-/.test(n)) out.add(frNounPlural(n).toLowerCase());
  return out;
}
const _artCache = new Map();
_gameCacheClearers.push(() => _artCache.clear());
function articleItem(word) {
  if (!IS_FRENCH_APP) return null;
  const k = word[WORD_KEY] + "|" + (word.hint || "");
  if (!_artCache.has(k)) _artCache.set(k, _articleItem(word));
  return _artCache.get(k);
}
function _articleItem(word) {
  const np = nounParts(word);
  if (!np || /\s/.test(np.noun)) return null;
  const forms = artNounForms(np), g = np.answer === "le" ? "m" : "f";
  const items = [];
  // (every example, every place the noun stands: the rarer kinds — de,
  // du, au, des — are kept over le / la, the commonest)
  for (const ex of word.examples || []) {
    const s = ex && ex[WORD_KEY];
    if (!s || !ex.en) continue;
    // words with where they sit; elided articles split off ("l'eau" → l' + eau)
    const re = /[\p{L}'’-]+/gu;
    const toks = [];
    let m;
    while ((m = re.exec(s))) {
      const t = m[0], e = t.match(/^([ldLD])['’](.+)$/u);
      if (e) { toks.push({ t: e[1] + "'", s: m.index, e: m.index + 2 }); toks.push({ t: e[2], s: m.index + 2, e: m.index + t.length }); }
      else toks.push({ t, s: m.index, e: m.index + t.length });
    }
    for (let i = 1; i < toks.length; i++) {
      if (!forms.has(toks[i].t.toLowerCase())) continue;
      const plural = toks[i].t.toLowerCase() !== np.noun.toLowerCase();
      const low = j => (toks[j] ? toks[j].t.toLowerCase().replace(/’/g, "'") : "");
      // the article: one word, or two (de la · de l' · à la · à l')
      let a = i - 1, b = i - 1, det = low(i - 1);
      if ((det === "la" || det === "l'") && (low(i - 2) === "de" || low(i - 2) === "à")) { a = i - 2; det = low(i - 2) + " " + det; }
      let kind = { le: "def", la: "def", "l'": "def", les: "def", un: "indef", une: "indef", du: "part", "de la": "part", "de l'": "part", des: "part", au: "a", aux: "a", "à la": "a", "à l'": "a", de: "de", "d'": "de" }[det];
      if (!kind) continue;
      // (only between words: «à la» after another «de» — «à côté de la» — is still «de la»)
      const before = [low(a - 1), low(a - 2), low(a - 3)];
      const negQty = before.some(t => ART_NEG.test(t) || ART_QTY.test(t)) && !before.some(t => ART_ETRE.test(t)) && !/c['’]est|n['’]est|ce sont/i.test(s);
      if (kind === "de") { if (!negQty) continue; }
      else if (negQty && kind !== "def" && kind !== "a") continue; // «pas de la …»: a contrast, not the rule
      else if (kind === "def" && (low(a - 1) === "de" || low(a - 1) === "à")) continue;
      // number must be readable from the noun itself (les / des with an -s, -x)
      // (a plural article on a noun that doesn't change — «les bras» — has no number to read: dropped below)
      if (!/^(les|des|aux)$/.test(det) && plural) continue;
      // the answer, as the sentence has it (a capital at the start)
      const raw = s.slice(toks[a].s, toks[b].e);
      const cap = /^[A-ZÀ-Ý]/.test(raw);
      const capF = x => cap ? x[0].toUpperCase() + x.slice(1) : x;
      const vowel = typeof frElides === "function" ? frElides(toks[i].t) : /^[aeiouyéèêàâîôûh]/i.test(toks[i].t);
      // the right form by rule (checked against the sentence: a mismatch drops the item)
      const right = kind === "def" ? (plural ? "les" : vowel ? "l'" : g === "m" ? "le" : "la")
        : kind === "indef" ? (plural ? "des" : g === "m" ? "un" : "une")
        : kind === "part" ? (plural ? "des" : vowel ? "de l'" : g === "m" ? "du" : "de la")
        : kind === "a" ? (plural ? "aux" : vowel ? "à l'" : g === "m" ? "au" : "à la")
        : vowel ? "d'" : "de";
      if (right !== det) continue;
      let opts = ART_FAMILY[kind].filter(o => o !== right);
      // (after pas / beaucoup: what the noun would take without them — the Spanish speaker's pick)
      if (kind === "de") opts = plural ? ["des", "du", "de la"]
        : vowel ? ["de l'", "de", g === "m" ? "un" : "une", "des"]
        : [g === "m" ? "du" : "de la", g === "m" ? "un" : "une", "des", g === "m" ? "de la" : "du"];
      // Never a wrong option that would be right too: a noun whose plural
      // is the same (le bras → J'ai mal aux bras, un concours → des
      // concours) loses the plural articles; a person noun written the
      // same in both genders (le / la journaliste) loses the other gender.
      const sameSgPl = !plural && typeof frNounPlural === "function" && frNounPlural(np.noun).toLowerCase() === np.noun.toLowerCase();
      if (sameSgPl) opts = opts.filter(o => !/^(les|des|aux)$/.test(o));
      if (typeof frEpicene === "function" && frEpicene(np.noun) && !vowel)
        opts = opts.filter(o => !(g === "m" ? /^(la|une|à la|de la)$/ : /^(le|un|au|du)$/).test(o));
      if (opts.length < 2) continue;
      // («à le» / «de le» — what a Spanish speaker builds — as the Gold decoy)
      const trap = kind === "a" && right === "au" ? "à le" : kind === "a" && right === "aux" ? "à les" : kind === "part" && right === "du" ? "de le" : kind === "part" && right === "des" ? "de les" : "";
      const glue = x => /'$/.test(x) ? "" : " ";
      const pre = escapeHtml(s.slice(0, toks[a].s)), post = escapeHtml(s.slice(toks[i].s));
      const gap = `<span class="hint-redacted"></span>`;
      // (always a space after the gap: an elided answer — «l'», «d'» — isn't given away)
      const html = `${pre}${gap} ${post}`;
      const reveal = `${pre}<mark class="hint-reveal">${escapeHtml(capF(right))}</mark>${glue(right)}${post}`;
      items.push({ ex, kind, answer: capF(right), options: opts.map(capF), trap: trap ? capF(trap) : "", html, reveal, np, plural, vowel, g, noun: toks[i].t, before: low(a - 1), neg: before.some(t => ART_NEG.test(t)) });
    }
  }
  if (!items.length) return null;
  const rank = { de: 0, part: 1, a: 2, indef: 3, def: 4 };
  const it = items.slice().sort((x, y) => rank[x.kind] - rank[y.kind])[0];
  it.reason = articleReason(it);
  return it;
}
// Why, in Spanish: the noun's gender and number, its first letter, the
// negation or quantity before it — and where Spanish leads you astray.
// du / de la / des after a word that takes de (en haut de, jouer de,
// venir de) is de + the article — Spanish «del»; after a verb of having,
// eating, wanting… it is a quantity Spanish says with no article.
const ART_CONTR_BEFORE = /^(haut|bas|bord|côté|près|loin|face|autour|lors|cause|capitale|fin|début|milieu|centre|viens|vient|venez|viennent|venons|venir|joue|joues|jouons|jouez|jouent|jouer|parle|parles|parlons|parlez|parlent|parler|souviens|souvient|besoin|nom|liste|prix|plan|sortie|entrée|bout)$/;
const ART_PART_BEFORE = /^(avez|avons|ai|as|a|ont|veux|veut|voulez|voudrais|voulons|mange|manges|mangeons|mangez|mangent|manger|bois|boit|buvez|boire|achète|achètes|acheter|achetez|prends|prend|prenez|prendre|faut|avec|cherche|cherches|chercher|mets|met|mettez|mettre|sers|servez|commande|encore|aussi|reste|j'ai|il|qu'il)$/;
function articleReason(it) {
  const b = x => `<strong>${escapeHtml(x)}</strong>`, a = it.answer.toLowerCase(), n = `<em>${escapeHtml(it.noun)}</em>`;
  const gs = it.plural ? "plural" : it.g === "m" ? "masculino singular" : "femenino singular";
  const contr = ART_CONTR_BEFORE.test(it.before || ""), part = !contr && ART_PART_BEFORE.test(it.before || "");
  const qty = part ? ` Es una cantidad sin contar: el español no pone nada (<em>quiero pan</em> → <em>je veux du pain</em>).` : "";
  if (it.kind === "def") return a === "l'" ? `${b("l'")}: ante vocal o h muda, le y la se vuelven l' (${n}).` : a === "les" ? `${b("les")}: plural — el mismo para los dos géneros.` : `${b(a)}: ${n} es ${gs}.`;
  if (it.kind === "indef") return a === "des" ? `${b("des")}: el plural de un / une. En español muchas veces no se dice nada (<em>compro manzanas</em> → <em>j'achète des pommes</em>), en francés hace falta.` : `${b(a)}: ${n} es ${gs}.`;
  if (it.kind === "part") {
    if (a === "des") return contr ? `${b("des")} = de + les (como «de los / de las»): plural.` : `${b("des")}: plural — el de un / une y de du / de la. En español muchas veces no se dice nada (<em>tenemos invitados</em> → <em>on a des invités</em>).`;
    if (a === "de l'") return `${b("de l'")}: ante vocal o h muda (${n}), de la y du se vuelven de l'.${qty}`;
    if (a === "du") return `${b("du")} = de + le (nunca «de le»)${contr ? ", como «del» en español" : ""}: ${n} es masculino singular.${qty}`;
    return `${b("de la")}: ${n} es femenino singular — de la no cambia.${qty}`;
  }
  if (it.kind === "a") return a === "au" ? `${b("au")} = à + le (nunca «à le»), como «al» en español: ${n} es masculino singular.` : a === "aux" ? `${b("aux")} = à + les: plural.` : a === "à l'" ? `${b("à l'")}: ante vocal o h muda (${n}).` : `${b("à la")}: ${n} es femenino singular — à la no cambia.`;
  // (the case the sentence has, not both: «pas de» or «beaucoup de»)
  const elide = a === "d'" ? ` (${b("d'")} ante vocal)` : "";
  if (it.neg) return `${b(a)}: después de una negación, du / de la / des / un / une se vuelven ${b("de")}${elide} — <em>no tengo coche</em> → <em>je n'ai pas de voiture</em>.`;
  return `${b(a)}: después de una cantidad (<em>beaucoup, peu, un verre, un kilo</em>) va solo ${b("de")}${elide}, sin artículo — <em>mucho trabajo</em> → <em>beaucoup de travail</em>.`;
}
function articleWords(pool) { return dedupeWords(pool.filter(w => articleItem(w))); }

if (IS_FRENCH_APP) registerGame({
  id: "cases", name: "Artículos", icon: "🧩", skill: "Grammar · articles", credit: null,
  ranks: [
    { options: 3 }, { options: 4 }, { options: 4, bare: true }, { options: 4, typed: true }, { options: 5, typed: true, bare: true },
  ],
  twists: ["golden", "sudden"],
  howTo: () => ["Pick the article the sentence needs — le, la, l', les, du, de la, des, au, de… Each answer says why, in Spanish."],
  requirement(pool) {
    const n = articleWords(pool).length;
    return n >= 4 ? { ok: true } : { ok: false, reason: `Needs 4 nouns whose example sentence has an article — you have ${n}` };
  },
  stars: [90, 140, 180],
  start(ctx) {
    const rp = ctx.rp;
    const total = ctx.rounds(12, 6, 6);
    const eligible = articleWords(ctx.pool);
    // Weaker kinds weigh more (casesAccuracy: S.games.cases), weak words too.
    const weight = w => (1.2 - casesAccuracy(articleItem(w).kind)) * wordWeakness(w);
    let words = weightedPickDistinct(eligible, Math.min(total, eligible.length), weight);
    while (words.length < total) words.push(...sampleWords(eligible, total - words.length));
    let r = 0, score = 0, combo = 0, maxCombo = 0, correct = 0, wrong = 0, typedOk = 0, q = null;
    const tally = {};
    const done = () => ctx.finish({ score, correct, wrong, maxCombo, typedCorrect: typedOk, note: grammarSummary(tally) });

    const round = () => {
      if (r >= words.length) { done(); return; }
      const w = words[r++];
      const ai = articleItem(w);
      const f = ctx.fmt(w);
      const typed = !!rp.typed && ctx.size === "full" && !f.rookie;
      const bare = !!rp.bare && ctx.size === "full" && !f.rookie;
      const n = f.rookie ? 3 : rp.options || 4;
      // (the Gold decoy «à le» / «de le» first, when there is one)
      const pool = [...(bare && ai.trap ? [ai.trap] : []), ...shuffle(ai.options.slice())];
      const opts = typed ? [] : shuffle([{ text: ai.answer, correct: true }, ...pool.slice(0, Math.max(1, n - 1)).map(t => ({ text: t, correct: false }))]);
      q = { w, ai, opts, typed };
      ctx.teach("");
      ctx.setBar((r - 1) / words.length, "progress");
      ctx.setRound(r, words.length);
      const np = ai.np;
      const nounLine = bare ? `<strong>${escapeHtml(np.noun)}</strong>` : colorArticleHtml(np.full);
      ctx.stage.innerHTML = `
        <div class="cz-card g-enter" id="cs-card">
          <div class="g-q-label">${typed ? "Type the missing article" : "Which article fits?"}${ctx.tag(w)}</div>
          <div class="cz-sentence" id="cs-sentence">${ai.html}</div>
          <div class="cs-noun">${nounLine} <span>= ${escapeHtml(gamePrompt(w))}</span></div>
          <div class="cz-trans">${escapeHtml(ai.ex.en || "")}</div>
        </div>
        ${typed ? gTypedHtml("le, la, l', du, au, de…") : mcOptionsHtml(opts, "mono")}`;
      if (typed) gTypedBind(ctx, v => answerTyped(v));
      ctx.busy = false;
    };
    const settle = (ok, btn, picked) => {
      const c = q.ai.kind;
      const t = tally[c] || (tally[c] = [0, 0]); if (ok) t[0]++; t[1]++;
      recordGrammar(c, ok);
      if (!ok && typeof learnNoteMiss === "function") learnNoteMiss(q.w, { src: "game:cases", type: "article", given: picked && picked.text != null ? picked.text : picked, other: c });
      const card = document.getElementById("cs-card");
      if (card) card.classList.add(ok ? "ok" : "bad");
      const sEl = document.getElementById("cs-sentence");
      if (sEl) { sEl.innerHTML = q.ai.reveal; sEl.classList.add(ok ? "ok" : "bad"); if (sayTapOn()) { sEl.dataset.tapSay = q.ai.ex[WORD_KEY]; sEl.title = "Tap to hear"; } }
      speak(q.ai.ex[WORD_KEY]);
      const np = q.ai.np;
      // (the gender's rule only when the pick had the other gender — «la» for le lait —
      // not for «les» or «du» where le was needed: the reason says that one)
      const pg = { le: "m", un: "m", au: "m", du: "m", la: "f", une: "f", "à la": "f", "de la": "f" }[String(picked || "").toLowerCase().trim()];
      const wrongGender = !ok && pg && pg !== (np.answer === "le" ? "m" : "f");
      const gRule = wrongGender && typeof frGenderRuleHtml === "function" && q.ai.kind !== "de" && !q.ai.plural ? frGenderRuleHtml(np.noun, np.answer, q.w) : "";
      const gender = `<div class="g-teach-sub"><span${sayTapAttrs(np.full)}>${colorArticleHtml(np.full)}</span> = ${escapeHtml(gamePrompt(q.w))}${gRule ? " " + gRule : ""}</div>`;
      if (ok) {
        correct++; combo++; maxCombo = Math.max(maxCombo, combo);
        const pts = ctx.award(q.w, (q.typed ? 15 : 10) + Math.min(combo - 1, 5) * 2);
        score += pts;
        floatScore(btn, "+" + pts, ctx.isGolden(q.w) ? "gold" : "");
        if (combo >= 3) playCombo(combo); else playRight();
        haptic("select");
        ctx.say("Correct!");
        ctx.teach(`✓ ${q.ai.reason}`, "ok");
        gTimeout(round, 2200);
      } else {
        wrong++;
        combo = ctx.comboAfterMiss(combo, q.w);
        const pen = Math.round(5 * ctx.cost(q.w));
        score = Math.max(0, score - pen);
        if (btn) { shakeEl(btn); floatScore(btn, "−" + pen, "bad"); }
        playMiss(); haptic("miss");
        ctx.say(`It's ${q.ai.answer}`);
        ctx.teach(`${picked ? `${ctx.typoPend ? "" : "✗ "}No <s>${escapeHtml(picked)}</s> — ` : ""}${q.ai.reason}${gender}`, "bad");
        ctx.waitContinue(ctx.sudden ? done : round);
      }
      ctx.setScore(score); ctx.setCombo(combo);
    };
    const answer = i => {
      if (!q || q.typed || ctx.busy || ctx.finished || ctx.waiting) return;
      const opt = q.opts[i];
      if (!opt) return;
      ctx.busy = true;
      mcReveal(ctx.stage, q.opts, i);
      settle(opt.correct, ctx.stage.querySelector(`.g-opt[data-i="${i}"]`), opt.correct ? "" : opt.text);
    };
    // (typed: curly or straight apostrophe, any case; «de l» for «de l'» is a typo, not a miss)
    const artKey = v => String(v || "").toLowerCase().replace(/[’‘`´]/g, "'").replace(/\s+/g, " ").trim();
    const answerTyped = v => {
      if (!q || !q.typed || ctx.busy || ctx.finished) return;
      ctx.busy = true;
      const input = document.getElementById("g-typed");
      const want = artKey(q.ai.answer), got = artKey(v);
      const ok = got === want || (want.endsWith("'") && got === want.slice(0, -1));
      if (ok) typedOk++;
      if (!ok && v.trim()) {
        gTypoSnap(ctx);
        ctx.typoPend.word = q.w;
        const cq = q;
        ctx.onTypoOk = () => {
          const c = cq.ai.kind;
          if (tally[c]) tally[c][0]++;
          recordGrammar(c, true);
          wrong--; correct++; typedOk++;
          if (input) { input.classList.remove("wrong"); input.classList.add("correct"); }
        };
      } else ctx.typoPend = null;
      if (input) input.classList.add(ok ? "correct" : "wrong");
      settle(ok, input, ok ? "" : v.trim());
    };
    gListen(ctx.stage, "click", e => { const b = e.target.closest(".g-opt"); if (b) answer(+b.dataset.i); });
    ctx.onKey = e => { const i = digitKey(e, q && q.opts.length ? q.opts.length : 4); if (i >= 0) { e.preventDefault(); answer(i); } };
    ctx.setScore(0);
    round();
  },
});
