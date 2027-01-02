// ── GAME: CONCORDANCIA (French app only) ──────
// The French twin of 🔢 Plural Hunt (game-plural.js, German only). The
// French decks have no plural field, so the questions come from rules
// (grammar-fr.js §6, the deck's hint wins where it gives a form):
//   · a noun → its plural, only where the plural is worth asking: -al →
//     -aux (but festivals), -eau / -eu → -x (but pneus), -ou → -s (but
//     the seven in -oux), -s / -x / -z unchanged, œil → yeux;
//   · an adjective → the form a short sentence needs (Elle est ___ ·
//     Ils sont ___ · Elles sont ___): heureuse, actifs, naturelles,
//     normaux, blanches…
// The -s you don't hear is where a Spanish speaker loses points in
// writing: every answer says the rule, in Spanish.
//
// Registered under the id "plural" so quests (c_plural, b_plural),
// bonus rounds and difficulty treat it as the German one. Grammar, not
// the word's meaning: no stage moves (credit: null). A noun's plural
// missed flags it for its plural in Today (pathHasPlural, the German way);
// an adjective's agreement missed, for one of its frames (ws.fx "ag"). Three right answers on
// different days add the word to the 🔢 collection (S.games.collect.p).
//
// Ranks: more options; from 💠 Platinum you type the form.

// The noun's plural item — the Path's plural card asks these too
// (pluralItem in game-plural.js routes here in the French app).
function frPluralItem(word) {
  if (!IS_FRENCH_APP || typeof frNounPlural !== "function") return null;
  const np = nounParts(word);
  if (!np || /[\s-]/.test(np.noun) || /^[A-ZÀ-Ý]/.test(np.noun)) return null;
  const low = np.noun.toLowerCase();
  if (FR_PL_NONE.test(low) || /idioma|lengua|nacionalidad/i.test(word.hint || "")) return null;
  const rule = frNounPlural(np.noun), deck = frHintPlural(word);
  if (deck && deck !== rule) return null; // never a form the deck contradicts
  if (!frPluralWorth(np.noun)) return null;
  const others = frNounPluralWrong(np.noun, rule);
  if (others.length < 2) return null;
  return { np, pl: rule, others, kind: "noun" };
}
// An adjective's item: the three forms the frames ask (the masculine
// singular is the card itself), each with its sentence.
// (some say something else of a person — «elle est chaude», «elle est bonne»
// are crude — so those agree with a thing: AGREE_THINGS)
const AGREE_THINGS = { fs: ["La soupe est"], mp: ["Les plats sont"], fp: ["Les soupes sont"] };
const AGREE_NOT_PEOPLE = new Set(["chaud", "bon"]);
function agreeFrame(F, slot) { return (AGREE_NOT_PEOPLE.has(F.ms) ? AGREE_THINGS : AGREE_FRAMES)[slot][0]; }
const AGREE_FRAMES = { fs: ["Elle est", "ella"], mp: ["Ils sont", "ellos"], fp: ["Elles sont", "ellas"] };
const _agreeCache = new Map();
_gameCacheClearers.push(() => _agreeCache.clear());
function frAgreeItem(word) {
  if (!IS_FRENCH_APP || typeof frAdjForms !== "function") return null;
  const k = word[WORD_KEY] + "|" + (word.hint || "");
  if (_agreeCache.has(k)) return _agreeCache.get(k);
  const F = frAdjForms(word);
  let res = null;
  if (F) {
    const forms = [...new Set([F.ms, F.fs, F.mp, F.fp])];
    // (two forms only — jeune / jeunes — leave nothing to choose between three)
    if (forms.length >= 3) res = { F, forms, kind: "adj", slots: ["fs", "mp", "fp"].filter(s => F[s] !== F.ms || s === "fs") };
  }
  _agreeCache.set(k, res);
  return res;
}
// What a frame says once answered (the voice pack records these:
// tools/audio/runtime.mjs, source "agree").
function agreeSentence(F, slot) { return `${agreeFrame(F, slot)} ${F[slot]}.`; }
function agreeSayAll(word) {
  const it = frAgreeItem(word);
  return it ? it.slots.map(s => agreeSentence(it.F, s)) : [];
}
function pluralSayText(item) { return "les " + item.pl; }
function agreeWords(pool) { return dedupeWords(pool.filter(w => frPluralItem(w) || frAgreeItem(w))); }

if (IS_FRENCH_APP) registerGame({
  id: "plural", name: "Concordancia", icon: "🔢", skill: "Grammar · plurals & agreement", credit: null,
  ranks: [
    { options: 3 }, { options: 4 }, { options: 4 }, { options: 4, typed: true }, { options: 4, typed: true },
  ],
  twists: ["golden", "sudden"],
  howTo: () => ["Pick the plural of each noun, or the form of the adjective the sentence needs."],
  requirement(pool) {
    const n = agreeWords(pool).length;
    return n >= 4 ? { ok: true } : { ok: false, reason: `Needs 4 nouns or adjectives with a form to choose — you have ${n}` };
  },
  stars: [70, 120, 160],
  start(ctx) {
    const total = ctx.rounds(10, 5, 5);
    const eligible = agreeWords(ctx.pool);
    const words = sampleWords(eligible, total);
    let r = 0, score = 0, combo = 0, maxCombo = 0, correct = 0, wrong = 0, typedOk = 0, collected = 0, q = null;
    const done = () => ctx.finish({ score, correct, wrong, maxCombo, typedCorrect: typedOk,
      note: collected ? `🔢 ${collected} word${collected > 1 ? "s" : ""} added to your collection` : "" });

    const round = () => {
      if (r >= words.length) { done(); return; }
      ctx.teach("");
      const w = words[r++];
      const f = ctx.fmt(w);
      const typed = !!ctx.rp.typed && f.typed && ctx.size === "full";
      const n = f.rookie ? 3 : ctx.rp.options || 4;
      const pi = frPluralItem(w), ai = !pi || (frAgreeItem(w) && Math.random() < 0.3) ? frAgreeItem(w) : null;
      let head, answer, others, say, label;
      if (ai) {
        const slot = ai.slots[Math.floor(Math.random() * ai.slots.length)];
        answer = ai.F[slot];
        others = ai.forms.filter(x => x !== answer);
        say = agreeSentence(ai.F, slot);
        label = `Agree it${ctx.tag(w)}`;
        head = `<div class="g-q-word target">${escapeHtml(agreeFrame(ai.F, slot))} <span class="hint-redacted"></span>.</div>
          <div class="g-q-sub">${escapeHtml(ai.F.ms)} = ${escapeHtml(gamePrompt(w))}</div>`;
        q = { w, kind: "adj", slot, F: ai.F, answer, say };
      } else {
        answer = pi.pl; others = pi.others; say = pluralSayText(pi);
        label = `One → many${ctx.tag(w)}`;
        head = `<div class="g-q-word target"><span class="${genderClass(pi.np.answer)}-text">${escapeHtml(pi.np.full)}</span></div>
          <div class="g-q-sub">${escapeHtml(gamePrompt(w))}</div><div class="pl-arrow">↓ les …</div>`;
        q = { w, kind: "noun", item: pi, answer, say };
      }
      const opts = typed ? [] : shuffle([{ text: (q.kind === "noun" ? "les " : "") + answer, correct: true },
        ...shuffle(others.slice()).slice(0, n - 1).map(o => ({ text: (q.kind === "noun" ? "les " : "") + o, correct: false }))]);
      q.opts = opts; q.typed = typed;
      ctx.setBar((r - 1) / words.length, "progress");
      ctx.setRound(r, words.length);
      ctx.stage.innerHTML = `
        <div class="g-question g-enter">
          <div class="g-q-label">${label}</div>
          ${head}
        </div>
        ${typed ? gTypedHtml(q.kind === "noun" ? "les …" : "the adjective…") : mcOptionsHtml(opts, "mono")}`;
      if (typed) gTypedBind(ctx, v => answerTyped(v));
      ctx.busy = false;
    };
    const ruleOf = () => q.kind === "noun" ? frAgreeRuleHtml({ ms: q.item.np.noun, pl: q.item.pl }, "noun") : frAgreeRuleHtml(q.F, q.slot);
    const shownOf = () => q.kind === "noun" ? `${colorArticleHtml(q.item.np.full)} → <strong${sayTapAttrs(q.say)}>les ${escapeHtml(q.answer)}</strong>`
      : `<strong${sayTapAttrs(q.say)}>${escapeHtml(q.say)}</strong>`;
    const good = (btn) => {
      correct++; combo++; maxCombo = Math.max(maxCombo, combo);
      if (collectAttr(q.w, "p")) collected++;
      const pts = ctx.award(q.w, 10 + Math.min(combo - 1, 5) * 2);
      score += pts;
      floatScore(btn, "+" + pts, ctx.isGolden(q.w) ? "gold" : "");
      if (combo >= 3) playCombo(combo); else playRight();
      haptic("select");
      ctx.say(`Correct — ${q.say}`);
      gTimeout(round, 1000);
    };
    const bad = (btn, given) => {
      wrong++;
      combo = ctx.comboAfterMiss(combo, q.w);
      const pen = Math.round(6 * ctx.cost(q.w));
      score = Math.max(0, score - pen);
      if (btn) { shakeEl(btn); floatScore(btn, "−" + pen, "bad"); }
      playMiss(); haptic("miss");
      // (a noun's plural: its Today card asks the plural; an adjective: its agreement — "ag", mode-path.js)
      ctx.missed(q.w, { type: q.kind === "noun" ? "plural" : "agreement", given: given || "" });
      ctx.say(q.say);
      const rule = ruleOf();
      ctx.teach(`<div class="g-teach-main">${shownOf()} <span class="g-teach-pl">= ${escapeHtml(gamePrompt(q.w))}</span></div>${rule ? `<div class="g-teach-rule">${rule}</div>` : ""}`, "bad");
      ctx.waitContinue(ctx.sudden ? done : round);
    };

    const answer = i => {
      if (!q || q.typed || ctx.busy || ctx.finished) return;
      if (!q.opts[i]) return;
      ctx.busy = true;
      const btn = ctx.stage.querySelector(`.g-opt[data-i="${i}"]`);
      mcReveal(ctx.stage, q.opts, i);
      const gap = ctx.stage.querySelector(".g-q-word .hint-redacted");
      if (gap) gap.outerHTML = `<mark class="hint-reveal">${escapeHtml(q.answer)}</mark>`;
      speak(q.say);
      if (q.opts[i].correct) good(btn); else bad(btn, q.opts[i].text);
      ctx.setScore(score); ctx.setCombo(combo);
    };
    const answerTyped = v => {
      if (!q || !q.typed || ctx.busy || ctx.finished) return;
      ctx.busy = true;
      const input = document.getElementById("g-typed");
      // (the plural with or without les; an adjective alone or with its frame: «Elles sont heureuses»)
      const bare = q.kind === "noun" ? String(v || "").replace(/^\s*les\s+/i, "")
        : String(v || "").trim().replace(new RegExp("^" + agreeFrame(q.F, q.slot) + "\\s+", "i"), "").replace(/[.!]\s*$/, "");
      // (the ending is the point: only an accent slip is "almost" — «chevals» is a miss)
      const res = frFormOk(bare, q.answer) ? true : normalize(bare) === normalize(q.answer) ? "near" : false;
      speak(q.say);
      const gap = ctx.stage.querySelector(".g-q-word .hint-redacted"), sub = ctx.stage.querySelector(".pl-arrow");
      if (gap) gap.outerHTML = `<mark class="hint-reveal">${escapeHtml(q.answer)}</mark>`;
      if (res === true) { typedOk++; if (input) input.classList.add("correct"); if (sub) sub.textContent = `✓ les ${q.answer}`; good(input); }
      else if (res === "near") { if (input) input.classList.add("near"); playNear(); ctx.say("Almost — check the spelling"); ctx.teach(`≈ Almost — ${diffHtml(bare, q.answer)}`, "near"); ctx.waitContinue(round); }
      else { if (input) input.classList.add("wrong"); if (sub) sub.textContent = `les ${q.answer}`; bad(input, bare); }
      ctx.setScore(score); ctx.setCombo(combo);
    };

    gListen(ctx.stage, "click", e => { const b = e.target.closest(".g-opt"); if (b) answer(+b.dataset.i); });
    ctx.onKey = e => { const i = digitKey(e, q && q.opts.length ? q.opts.length : 4); if (i >= 0) { e.preventDefault(); answer(i); } };
    ctx.setScore(0);
    round();
  },
});
