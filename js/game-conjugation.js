// ── GAME: CONJUGATION SLOTS ───────────────────
// Three reels spin — a person, a verb and (German) a tense — and you
// type the form. A line under the reels says how many words the answer
// takes (never which auxiliary); typing the pronoun too is accepted.
// German Präsens / Präteritum / Imperativ ask the WHOLE verb as the
// verb track does — separable prefix, reflexive pronoun and a Sie
// command's Sie included (schalten Sie ein, beeile dich) — and show
// no part of it.
//
// Two sources of spins:
//   • DECK CARDS from the conjugation decks ("sein — ich ___"): as
//     before, a right form gives recall credit on that card.
//   • UNLIMITED (German): any verb you've met × any person × the
//     tenses of your level — conjugated by grammar-de.js, which only
//     serves verbs/tenses it reproduced from the decks' own data.
//     These spins never touch word stages, your decks or the plan, and
//     nothing about them is shown as progress — your decks are the one
//     track. Behind the scenes a small record per verb × tense
//     (S.games.vf: level 0–5, last day) steers what comes up: weak and
//     unpractised forms more, solid ones less. A form you miss also
//     comes back later in the same round.
//
// Clock: never inside a Today session (bonus) or a Daily / Mix round —
// this is a thinking game. In the Games hub a clock per spin starts at
// 🥈 Silver, sized for reading three reels and typing two words (45 s
// down to 25 s at 💎). From 🥇 Gold, verbs you know show their MEANING
// on the reel ("to be") instead of the infinitive.

const CONJ_DECK_RE = /conj|praet|präter|imparfait|futur|passe|passé|perfekt/i;
const CONJ_RE = /^(.+?)\s+—\s+(.+?)(?:\s+___\s*(.*))?$/;
const _conjCache = new Map();
_gameCacheClearers.push(() => _conjCache.clear());
function conjItem(w) {
  const k = wordKey(w) + "|" + w.en + "|" + w[WORD_KEY];
  if (_conjCache.has(k)) return _conjCache.get(k);
  let res = null;
  if (CONJ_DECK_RE.test(w.deckId || "") && typeof w.en === "string") {
    const m = w.en.match(CONJ_RE);
    const ans = String(w[WORD_KEY] || "").trim();
    if (m && ans && ans.length <= 30) {
      const verb = m[1].trim(), pron = m[2].trim(), tail = (m[3] || "").trim();
      const meaning = String(w.hint || "").replace(/^[^—–]{1,14}\s+[—–]\s+(?=to\s)/i, "").split(/[,—–]/)[0].trim();
      res = { verb, pron: IS_FRENCH_APP ? frElide(pron, verb, ans) : pron, tail, ans, meaning: meaning && meaning.length <= 24 && !/sg\.|pl\./.test(meaning) ? meaning : "" };
      if (IS_FRENCH_APP) res.tense = frCardTense(verb);
    }
  }
  _conjCache.set(k, res);
  return res;
}
// French: "je" → "j'" before a vowel or a mute h (j'aime, j'habite),
// never before an aspirated h (je hais).
const FR_H_ASPIRE = /^(ha[iï]r|hach|hâ?t|han[dt]|harc|haus|heurt|his|hoch|hont|hu[eé]r|hurl)/i;
function frElide(pron, verb, ans) {
  if (pron.toLowerCase() !== "je") return pron;
  const inf = verb.replace(/\s*\(.*?\)\s*/g, "").trim();
  return /^[aeiouyàâäéèêëîïôöùûüœæh]/i.test(ans) && !FR_H_ASPIRE.test(inf) && !FR_H_ASPIRE.test(ans) ? "j'" : pron;
}
// The tense a French card asks, from its label: "être (imparfait) — j'".
const FR_CARD_TENSES = [[/plus-que-parfait/i, "Plus-que-parfait"], [/imparfait/i, "Imparfait"], [/pass[ée] compos[ée]/i, "Passé composé"], [/futur/i, "Futur"], [/conditionnel/i, "Conditionnel"], [/subjonctif/i, "Subjonctif"]];
function frCardTense(verb) {
  const hit = FR_CARD_TENSES.find(([re]) => re.test(verb));
  return hit ? hit[1] : "Présent";
}
// "je aime" → "j'aime": no space after an elided pronoun.
const conjJoin = (pron, form) => /(['’]|&#39;)$/.test(pron) ? pron + form : pron + " " + form;
function conjWords(pool) { return dedupeWords(pool.filter(w => conjItem(w))); }
// What a spin says aloud: the pronoun and the whole form, its prefix and
// reflexive pronoun too ("ich strenge mich an", "bedeuten Sie"). The "…"
// of the shown tail only marks where the rest of the sentence goes.
// c: { kind: "card", it } or { tense, person, cell }. The voice packs
// record exactly this (tools/audio: lib.mjs, runtime.mjs).
function conjSayText(c) {
  if (c.kind === "card") return conjJoin(c.it.pron.split("/")[0], c.it.ans);
  const tail = c.cell.tail ? " " + c.cell.tail.replace(/…\s*/g, "").replace(/!$/, "") : "";
  return `${c.tense === "im" ? "" : PERSON_LABEL[c.person].split("/")[0] + " "}${c.cell.ans}${tail}`.replace(/\s+/g, " ").trim();
}

// ── The unlimited verb track ──────────────────
const CONJ_TENSE_IDS = () => (typeof TENSES !== "undefined" ? TENSES.map(t => t.id) : []);
function conjUnlimitedOn() { return typeof GR_DE !== "undefined" && GR_DE && verbBank().verbs.length >= 4; }
// The machine only asks what you've learned — in Today, in the Daily
// challenge and in the Games hub alike: verbs you've met, and only the
// tenses of the level you're on —
//   A1: Präsens, Perfekt, Imperativ · A2: + Präteritum, Futur I,
//   Konjunktiv II · B1 and beyond: all of them.
const CONJ_LEVEL_TENSES = { a1: ["pr", "pf", "im"], a2: ["pr", "pf", "im", "pt", "fu", "k2"] };
function conjLevelTenses() {
  const fg = typeof pathFrontier === "function" ? pathFrontier() : null;
  const all = CONJ_TENSE_IDS();
  // With the verb track: only the tenses you've been taught (verb-track.js).
  const taught = typeof vxGameTenses === "function" ? vxGameTenses(all) : null;
  if (taught) return taught;
  const lv = fg && CONJ_LEVEL_TENSES[fg.id];
  return lv ? lv.filter(t => all.includes(t)) : all;
}
function conjRoundTenses() { return conjLevelTenses(); }
// Met verbs that have at least one of these tenses.
function conjMineFor(pool, tenses) { return conjVerbSplit(pool).mine.filter(v => v.tenses.some(t => tenses.includes(t) && conjTenseOk(v, t))); }
// Präteritum before its full lesson: only the verbs of Präteritum I.
function conjTenseOk(v, t) { return typeof vxTenseOkFor !== "function" || vxTenseOkFor(v.inf, t); }
const CONJ_CARD_TENSE = it => /präteritum/i.test(it.verb) ? "pt" : "pr";
// Verbs you've met (a word record exists for the verb's own card, or it
// is in the game pool) vs the rest of the A1–B1 list.
function conjVerbSplit(pool) {
  const bank = verbBank().verbs;
  const inPool = new Set(pool.map(wordKey));
  const mine = [], extra = [];
  bank.forEach(v => {
    const w = v.word;
    const ws = w ? S.words[w.deckId + "_" + w.idx] : null;
    if (w && (inPool.has(w.deckId + "_" + w.idx) || (ws && ws.st))) mine.push(v); else extra.push(v);
  });
  return { mine, extra };
}
// ── Hidden practice record (steers the spins; never displayed) ──
// S.games.vf[inf] = { l: one digit 0–5 per tense, d: last day, b: tenses
// already moved up that day }. Right: +1 (once a day per tense). Wrong: −1.
function vfRec(inf) {
  const m = S.games.vf || (S.games.vf = {});
  const n = CONJ_TENSE_IDS().length;
  let r = m[inf];
  if (!r || typeof r.l !== "string") r = m[inf] = { l: "0".repeat(n), d: "", b: 0 };
  if (r.l.length < n) r.l = r.l.padEnd(n, "0");
  return r;
}
function vfLevel(inf, tense) { const r = (S.games.vf || {})[inf]; return r ? +(r.l[CONJ_TENSE_IDS().indexOf(tense)] || 0) : 0; }
function vfRecord(inf, tense, ok) {
  const r = vfRec(inf), i = CONJ_TENSE_IDS().indexOf(tense), today = todayISO();
  if (i < 0) return;
  if (r.d !== today) { r.d = today; r.b = 0; }
  let lv = +r.l[i];
  if (ok) { if (!(r.b & (1 << i))) { lv = Math.min(5, lv + 1); r.b |= 1 << i; } }
  else lv = Math.max(0, lv - 1);
  r.l = r.l.slice(0, i) + lv + r.l.slice(i + 1);
}
// Weight of a verb × tense: low levels and forms not practised today weigh more.
function vfWeight(inf, tense) {
  const r = (S.games.vf || {})[inf];
  const lv = vfLevel(inf, tense);
  const today = r && r.d === todayISO();
  return (6 - lv) * (today ? 0.6 : 1.4);
}
// Pick the next unlimited spin: weak / unpractised forms and verbs you
// find hard in your decks come up more.
function conjPickSpin(verbs, tenses, lastInf) {
  if (!verbs || !verbs.length) return null;
  const cands = weightedPickDistinct(verbs.filter(v => v.inf !== lastInf && v.tenses.some(t => tenses.includes(t) && conjTenseOk(v, t))), 1, v => {
    const ts = v.tenses.filter(t => tenses.includes(t) && conjTenseOk(v, t));
    const w = ts.reduce((s, t) => s + vfWeight(v.inf, t), 0) / Math.max(1, ts.length);
    return w * (v.word ? Math.sqrt(wordWeakness(v.word)) : 1);
  });
  const v = cands[0] || verbs[0];
  return conjSpinFor(v, tenses);
}
function conjSpinFor(v, tenses, notPerson = "") {
  const ts = v.tenses.filter(t => tenses.includes(t) && conjTenseOk(v, t));
  const tense = weightedPickDistinct(ts.length ? ts : v.tenses, 1, t => vfWeight(v.inf, t))[0];
  let persons = tense === "im" ? ["du", "ihr", "Sie"] : PERSONS.slice();
  persons = persons.filter(p => verbCell(v.F, tense, p) && p !== notPerson);
  if (!persons.length) return null;
  const person = persons[Math.floor(Math.random() * persons.length)];
  const cell = verbCell(v.F, tense, person);
  return cell ? { v, tense, person, cell } : null;
}

// The ✗ / ✓ buttons of a Say-it spin call in here.
let _conjSayGrade = null;
function conjSayGrade(v) { if (_conjSayGrade) _conjSayGrade(v); }

registerGame({
  id: "conj", name: "Conjugation Slots", icon: "🎰", get skill() { return speakOn() ? "Grammar · verb forms (said)" : "Grammar · verb forms (typed)"; },
  ranks: [
    { clock: 0 }, { clock: 45000 }, { clock: 35000, meaning: true }, { clock: 30000, meaning: true }, { clock: 25000, meaning: true },
  ],
  twists: ["golden", "turbo", "sudden"],
  howTo: () => [(speakOn() ? "Say" : "Type") + " the verb form for the person and tense shown" + (speakOn() ? ", then tap Show." : "."),
    ...(IS_FRENCH_APP ? [] : ["Type the whole verb: a separable prefix, a reflexive pronoun and a Sie command's Sie are part of the answer (schalten Sie ein). The pronoun on the reel is optional. The line under the reels says how many words."]),
    "Only verbs you've met, in the tenses of your level. In the Games hub, a clock per spin from 🥈 Silver."],
  requirement(pool) {
    // Only with 4 verbs you've met (or 4 deck cards) — never a machine
    // full of verbs you've never seen.
    const on = conjUnlimitedOn(), ts = on ? conjRoundTenses() : [];
    const n = on ? conjMineFor(pool, ts).length : 0;
    const cards = conjWords(pool).filter(w => !on || ts.includes(CONJ_CARD_TENSE(conjItem(w)))).length;
    return n >= 4 || cards >= 4 ? { ok: true } : { ok: false, reason: `Needs 4 verbs you've met — you have ${Math.max(n, cards)}` };
  },
  stars: [90, 150, 200],
  start(ctx) {
    const rp = ctx.rp;
    const unlimited = conjUnlimitedOn();
    const tenses = () => conjRoundTenses(); // met verbs, your level's tenses
    const eligible = conjWords(ctx.pool).filter(w => !unlimited || tenses().includes(CONJ_CARD_TENSE(conjItem(w))));
    const mine = unlimited ? conjMineFor(ctx.pool, tenses()) : [];
    // Fewer than 4 met verbs (it opened on deck cards): cards only.
    const cardsOnly = !unlimited || mine.length < 4;
    const total = cardsOnly ? Math.min(ctx.rounds(10, 5, 6), eligible.length) : ctx.rounds(10, 5, 6);
    // Deck cards keep their share (and their credit): up to 40% of spins.
    const nCards = cardsOnly ? total : Math.min(eligible.length, Math.round(total * 0.4));
    const cards = sampleWords(eligible, nCards);
    let r = 0, score = 0, combo = 0, maxCombo = 0, correct = 0, wrong = 0, goal = 0, cur = null, helped = false, spinT = 0, lastInf = "";
    const perSpin = ctx.size === "full" && rp.clock ? rp.clock * ctx.timeScale : 0;
    // Speak, don't spell: say the form, Show, then ✗ / ✓ (say-it.js).
    const sayMode = speakOn();
    let revealed = false, shownAtMs = 0, revealAtMs = 0;
    // Deck cards and verbs count toward the daily goal.
    const done = () => ctx.finish({ score, correct, wrong, maxCombo, typedCorrect: correct, goalCorrect: goal,
      cleared: ctx.size === "bonus" ? correct >= 4 : true });
    const retry = []; // missed verb × tense: back later this round, another person
    // Which spins come from cards: spread through the round.
    const plan = [];
    for (let i = 0; i < total; i++) plan.push(i < cards.length ? "card" : "gen");
    const order = unlimited ? shuffle(plan) : plan;

    // French cards carry their tense ("Présent", "Imparfait"): a tense reel too.
    const frTenses = IS_FRENCH_APP ? [...new Set(eligible.map(w => conjItem(w).tense))] : [];
    const tenseReel = unlimited || frTenses.length > 0;
    // The verb lab's colour code (Verb Thread, Timeline Drop, the sheets'
    // tables): who in teal, each tense in its own hue. A tense with no
    // hue there (Imperativ, Subjonctif…) stays neutral.
    const tenseHue = name => {
      const t = typeof VL_TENSES !== "undefined" ? VL_TENSES.find(x => normKey(x.name) === normKey(name)) : null;
      return t ? t.hue : null;
    };
    const tenseSpan = name => { const h = tenseHue(name); return `<span class="cj-tn"${h == null ? "" : ` style="--th:${h}"`}>${escapeHtml(name)}</span>`; };
    // A quiet line names the tenses in play.
    const chips = () => unlimited ? `<div class="cj-level">${tenses().map(t => tenseSpan(TENSE_BY_ID[t].name)).join(" · ")}</div>`
      : frTenses.length ? `<div class="cj-level">${frTenses.map(tenseSpan).join(" · ")}</div>` : "";
    ctx.stage.innerHTML = `
      ${chips()}
      <div class="cj-machine ${tenseReel ? "three" : ""}" id="cj-machine">
        <div class="cj-reel pron" id="cj-pron"><span></span></div>
        <div class="cj-reel" id="cj-verb"><span></span></div>
        ${tenseReel ? `<div class="cj-reel tense" id="cj-tense"><span></span></div>` : ""}
      </div>
      <div class="cj-meaning" id="cj-meaning"></div>
      <div class="cj-tail" id="cj-tail"></div>
      <div class="cj-format" id="cj-format"></div>
      <div class="g-typed-wrap">
        <input type="text" class="german-input" id="cj-input" placeholder="the verb form…" ${sayMode ? `style="display:none" tabindex="-1"` : ""}
          autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"/>
        ${sayMode ? `<div class="cj-say-label">${sayStepsHtml("form")}</div>` : accentBarHtml("cj-input")}
        <div class="g-typed-actions" id="cj-actions">
          <button class="hint-btn" id="cj-hint" aria-label="Hint: first letter">💡</button>
          <button class="dontknow-btn" id="cj-skip">? Don't know</button>
          <button class="g-big-btn" id="cj-go">${sayMode ? "Show ▶" : "Check"}</button>
        </div>
        <div id="cj-say"></div>
      </div>
      <div class="tr-fb" id="cj-fb"></div>`;
    const input = document.getElementById("cj-input");
    const verbEl = document.querySelector("#cj-verb span"), pronEl = document.querySelector("#cj-pron span");
    const tenseEl = document.querySelector("#cj-tense span");
    const fb = document.getElementById("cj-fb");
    const reelPool = eligible.map(conjItem);
    const cleanVerb = v => IS_FRENCH_APP ? v.replace(/\s*\(.*?\)\s*/g, " ").trim() : v;
    const reelVerbs = [...reelPool.map(x => cleanVerb(x.verb)), ...mine.slice(0, 60).map(v => v.inf)];
    const reelProns = IS_FRENCH_APP ? ["je", "tu", "il", "elle", "nous", "vous", "ils"] : ["ich", "du", "er/sie/es", "wir", "ihr", "sie/Sie"];
    const reelTenses = unlimited ? TENSES.map(t => t.name) : frTenses.length > 1 ? frTenses : ["Présent", "Imparfait", "Passé composé", "Futur"];
    // The tense reel wears its tense's colour (it flickers through them while it spins).
    const setTense = name => {
      if (!tenseEl) return;
      tenseEl.textContent = name;
      const h = tenseHue(name), reel = tenseEl.parentNode;
      if (h == null) { reel.style.removeProperty("--th"); reel.classList.remove("hued"); }
      else { reel.style.setProperty("--th", h); reel.classList.add("hued"); }
    };
    // A long verb shrinks to fit its reel rather than break mid-word (gratulieren).
    const fitReel = el => {
      if (!el) return;
      el.style.fontSize = "";
      let size = parseFloat(getComputedStyle(el).fontSize) || 19;
      while (el.scrollWidth > el.clientWidth + 1 && size > 12) { size -= 1; el.style.fontSize = size + "px"; }
    };

    // One spin → cur = { kind: "card", w, it } | { kind: "gen", v, tense, person, cell, extra }
    const nextSpin = () => {
      const k = order[r - 1];
      if (k === "card" && cards.length) {
        const w = cards.shift();
        return { kind: "card", w, it: conjItem(w) };
      }
      // A form missed earlier this round comes back (another person).
      if (retry.length && (retry[0].at <= r || r >= total - 1)) {
        const m = retry.shift();
        const again = conjSpinFor(m.v, [m.tense], m.person);
        if (again) { lastInf = m.v.inf; return { kind: "gen", ...again, extra: m.extra }; }
      }
      const pick = conjPickSpin(mine, tenses(), lastInf) || conjPickSpin(mine, tenses(), "");
      if (!pick) return null;
      lastInf = pick.v.inf;
      return { kind: "gen", ...pick, extra: false };
    };

    const spin = () => {
      if (r >= total) { done(); return; }
      r++;
      cur = nextSpin();
      if (!cur) { done(); return; }
      helped = false;
      input.value = ""; input.className = "german-input";
      fb.innerHTML = "";
      if (sayMode) {
        revealed = false;
        document.getElementById("cj-say").innerHTML = "";
        document.getElementById("cj-actions").style.display = "";
        document.querySelector(".cj-say-label").style.display = "";
      }
      ctx.teach("");
      ctx.setBar((r - 1) / total, "progress");
      if (!perSpin) ctx.setRound(r, total);
      let verbTxt, pronTxt, tenseTxt = "", tail = "", meaning = "";
      if (cur.kind === "card") {
        const it = cur.it, f = ctx.fmt(cur.w);
        const useMeaning = !!rp.meaning && ctx.size === "full" && f.st >= 3 && !!it.meaning;
        verbTxt = useMeaning ? `“${it.meaning}”` : unlimited ? it.verb.replace(/\s*\((Präteritum|Präsens)\)/i, "") : cleanVerb(it.verb);
        pronTxt = it.pron;
        tenseTxt = IS_FRENCH_APP ? it.tense : /präteritum/i.test(it.verb) ? "Präteritum" : "Präsens";
        tail = it.tail ? `… ___ ${escapeHtml(it.tail)}` : "";
        tail += ctx.tag(cur.w);
      } else {
        const { v, tense, person, cell } = cur;
        const known = !cur.extra && v.word && wordStage(v.word) >= 3;
        const useMeaning = !!rp.meaning && ctx.size === "full" && known && v.en && v.en.length <= 28;
        verbTxt = useMeaning ? `“${v.en.replace(/\s*\(.*?\)\s*/g, " ").trim()}”` : v.inf;
        pronTxt = tense === "im" ? (person === "Sie" ? "Sie (formal)" : person + " — command") : PERSON_LABEL[person];
        tenseTxt = TENSE_BY_ID[tense].name;
        tail = cell.tail && !genForm(cur) ? `___ ${escapeHtml(cell.tail)}` : "";
        if (!useMeaning) meaning = escapeHtml(v.en || "");
      }
      document.getElementById("cj-tail").innerHTML = tail;
      document.getElementById("cj-meaning").innerHTML = meaning;
      const fmt = formatOf(cur);
      document.getElementById("cj-format").innerHTML = fmt.html;
      input.placeholder = fmt.placeholder;
      const machine = document.getElementById("cj-machine");
      machine.classList.remove("win");
      machine.classList.add("spinning");
      ctx.busy = true;
      let n = 0;
      const tick = () => {
        if (ctx.finished) return;
        verbEl.textContent = reelVerbs[Math.floor(Math.random() * reelVerbs.length)] || "";
        pronEl.textContent = reelProns[Math.floor(Math.random() * reelProns.length)];
        setTense(reelTenses[Math.floor(Math.random() * reelTenses.length)]);
        if (++n < (REDUCED_MOTION ? 1 : 7)) gTimeout(tick, 60);
        else {
          verbEl.textContent = verbTxt; pronEl.textContent = pronTxt;
          setTense(tenseTxt);
          fitReel(verbEl); fitReel(pronEl);
          machine.classList.remove("spinning");
          if (gameSfxOn()) playNotes([{ freq: 660, at: 0, dur: 0.06 }, { freq: 880, at: 0.06, dur: 0.1 }], 0.12);
          ctx.busy = false;
          spinT = ctx.clock.elapsed();
          shownAtMs = Date.now();
          if (!sayMode) try { input.focus({ preventScroll: true }); } catch (e) {}
        }
      };
      tick();
    };
    // The whole-verb answer of a generated German Präsens / Präteritum /
    // Imperativ (the verb track's own form), else null: the cell's.
    const genForm = c => {
      if (c._form === undefined) {
        let f = null;
        if (c.kind === "gen" && !IS_FRENCH_APP && ["pr", "pt", "im"].includes(c.tense) && typeof vxVerb === "function" && typeof vxForm === "function") {
          try { const x = vxVerb(c.v.inf); f = x ? vxForm(x, c.tense, c.person) : null; } catch (e) { f = null; }
          if (f && !(f.acc && f.acc.length)) f = null;
        }
        c._form = f;
      }
      return c._form;
    };
    const answersOf = c => c.kind === "card" ? [c.it.ans] : (genForm(c) || { acc: verbCellAnswers(c.cell) }).acc;
    // What the whole answer is made of, for the hints.
    const NUM_WORDS = { 2: "two", 3: "three", 4: "four" };
    const wholeParts = c => {
      const parts = [];
      if (c.v.F.sep) parts.push("the prefix");
      if (c.v.F.refl) parts.push("the reflexive pronoun");
      if (c.tense === "im" && c.person === "Sie") parts.push("Sie");
      return parts;
    };
    // Typing the pronoun too ("ich habe gespielt", "spielen Sie!") is
    // fine: it's stripped before grading if the bare form doesn't match.
    // A generated German form is graded as Today grades a verb (another
    // person's form is a miss, never Almost) and, this game being
    // untimed, an umlaut off on a verb where it changes the form is asked.
    const conjEx = c => {
      if (c.kind !== "gen" || IS_FRENCH_APP || typeof vxVerb !== "function") return null;
      const x = vxVerb(c.v.inf), acc = answersOf(c);
      return x && acc.length ? { kind: c.tense, x, p: c.person, tense: c.tense, form: { acc, ans: acc[0] } } : null;
    };
    const conjChoice = (val, c) => { const ex = conjEx(c); return ex ? gameUmlautChoice(ctx, val, ex.form.acc, ex.x, vxIsCommand(ex)) : null; };
    // A whole verb typed with words missing (the Sie, the prefix, the
    // reflexive pronoun) → "part"; a du / ihr command typed with its
    // pronoun → "pron". Neither is a miss: one more try, nothing shown.
    const conjWholeSlip = (val, ex) => {
      const words = s => normalize(String(s || "")).split(" ").filter(Boolean);
      const same = (a, t) => vxEq(a, t) || normalize(a) === normalize(t);
      const cmd = vxIsCommand(ex), tries = vxGradeTries(val, cmd), acc = ex.form.acc;
      const part = tries.some(t => {
        const tw = words(t);
        return tw.length && acc.some(a => {
          const aw = words(a);
          if (tw.length >= aw.length || !same(aw[0], tw[0])) return false;
          let j = 0;
          for (const w of aw) if (j < tw.length && same(w, tw[j])) j++;
          return j === tw.length;
        });
      });
      if (part) return "part";
      if (cmd === true && ex.p !== "Sie" && tries.some(t => { const tw = words(t); return tw[0] === ex.p && acc.some(a => same(a, tw.slice(1).join(" "))); })) return "pron";
      return false;
    };
    const gradeConj = (val, c) => {
      const ex = conjEx(c);
      if (ex) {
        const g = vxGrade(val, ex);
        return g || (genForm(c) ? conjWholeSlip(val, ex) : false);
      }
      const answers = answersOf(c);
      const res = gradeTyped(val, answers);
      if (res === true) return res;
      const bare = String(val).trim().replace(/!+$/, "").replace(/^(ich|du|er|sie|es|wir|ihr|je|tu|il|elle|on|nous|vous|ils|elles)\s+|^j[’']\s*/i, "").replace(/\s+Sie$/, "").trim();
      if (bare && bare !== String(val).trim()) { const r2 = gradeTyped(bare, answers); if (r2) return r2; }
      return res;
    };
    // How many words to type — nothing more: no auxiliary, no example
    // (an example like "habe gespielt" gives the haben / sein away).
    const formatOf = c => {
      const verbWord = sayMode ? "🗣️ Say" : "✍️ Type";
      if (c.kind === "card") {
        const nw = c.it.ans.trim().split(/\s+/).length;
        return { html: `${verbWord} <strong>${nw === 1 ? "one word" : nw + " words"}</strong>`, placeholder: "the verb form…" };
      }
      if (IS_FRENCH_APP) return { html: "", placeholder: "the verb form…" };
      const whole = genForm(c);
      if (whole) {
        const n = whole.ans.trim().split(/\s+/).length, parts = wholeParts(c);
        const note = parts.length ? `<div class="cj-format-note">the whole ${c.tense === "im" ? "command" : "verb"} — ${parts.join(" and ")} included</div>` : "";
        const words = n === 1 ? "one word" : `${NUM_WORDS[n] || n} words`;
        return { html: `${verbWord} <strong>${words}</strong>${note}`, placeholder: words + "…" };
      }
      const t = c.tense, own = t === "k2" && c.v.F.k2special;
      const two = ["pf", "pq", "fu"].includes(t) || (t === "k2" && !own);
      // Reflexive compounds are three words (habe mich gefreut); the
      // pronoun is optional, so the count stays two.
      const note = /…/.test(c.cell.tail || "") ? `<div class="cj-format-note">the prefix is shown — no need to type it</div>`
        : two && c.v.F.refl ? `<div class="cj-format-note">+ mich / dich / sich… if you like</div>` : "";
      return { html: `${verbWord} <strong>${two ? "two words" : "one word"}</strong>${note}`, placeholder: two ? "two words…" : "one word…" };
    };
    const shownOf = c => c.kind === "gen" && genForm(c) ? `${c.tense === "im" ? "" : escapeHtml(PERSON_LABEL[c.person].split("/")[0]) + " "}<strong>${escapeHtml(genForm(c).ans)}</strong>${c.tense === "im" ? "!" : ""}`
      : c.kind === "card" ? `${conjJoin(escapeHtml(c.it.pron), `<strong>${escapeHtml(c.it.ans)}</strong>`)}${c.it.tail ? " " + escapeHtml(c.it.tail) : ""}`
      : `${c.tense === "im" ? "" : escapeHtml(PERSON_LABEL[c.person].split("/")[0]) + " "}<strong>${escapeHtml(c.cell.ans)}</strong>${c.cell.tail ? " " + escapeHtml(c.cell.tail.replace(/^… /, "")) : ""}`;
    const reveal = () => {
      if (!sayMode || revealed || !cur || ctx.busy || ctx.finished || ctx.paused || ctx.waiting) return;
      revealed = true; revealAtMs = Date.now();
      document.getElementById("cj-actions").style.display = "none";
      document.querySelector(".cj-say-label").style.display = "none";
      document.getElementById("cj-say").innerHTML = sayRevealHtml(cur.kind === "card" ? cur.w : null,
        { html: shownOf(cur), audio: conjSayText(cur), noSentence: true, ask: "short" }) + sayGradeHtml("conjSayGrade", { close: false });
      speak(conjSayText(cur));
    };
    _conjSayGrade = v => { if (sayMode && revealed && !ctx.busy && !ctx.finished) submit(v !== true, v === true); };
    // said: true = ✓ Got it (right without typing).
    // forced: { val, res } — the answer once the umlaut choice is picked.
    const submit = (skip, said = false, forced = null) => {
      if (ctx.waiting) { ctx.continueNow(); return; }
      if (!cur || ctx.busy || ctx.finished || ctx.paused) return;
      if (sayMode && !revealed && !skip) { reveal(); return; }
      const val = forced ? forced.val : input.value;
      if (!sayMode && !skip && !val.trim()) { shakeEl(input); return; }
      const ch = !forced && !skip && !sayMode ? conjChoice(val, cur) : null;
      const umlautAsk = () => gameUmlautAsk(ctx, ch, input, (ok, picked) => submit(false, false, { val: picked, res: ok }));
      if (ch && !ch.wrong) { umlautAsk(); return; }
      // The right verb and person in another tense (ist umgezogen where
      // the Präsens was asked): never graded — the tense is pointed out,
      // one more try, as in Today and the verb drill. A whole verb with a
      // word left out keeps its own hint (stehen auf for stehen Sie auf:
      // the Sie, not the Präsens), and an umlaut that makes it another
      // tense (hätte for hatte) is that tense, not a miss — as in Today.
      if (!forced && !skip && !sayMode && typeof vxOtherTense === "function") {
        const ex = conjEx(cur), g = ex ? vxGrade(val, ex) : null;
        const slip = ex && !g && genForm(cur) && conjWholeSlip(val, ex);
        const other = !ex || slip ? null : g !== true ? vxOtherTense(val, ex)
          : vxUmlautOnly(val, ex.form.acc, vxIsCommand(ex)) ? vxOtherTense(val, ex, true) : null;
        if (other) {
          const name = t => escapeHtml((typeof VX_TENSE_LABEL !== "undefined" && VX_TENSE_LABEL[t]) || t);
          input.classList.add("near"); playNear();
          fb.innerHTML = `<span class="g-near">${other === "k2w"
            ? `↺ würde + infinitive is right too — this one asks for the verb's own ${name(cur.tense)}`
            : `↺ That's the ${name(other)} — this one asks for the ${name(cur.tense)}. One more try.`}</span>`;
          if (typeof logEvent === "function") logEvent("vx_tense_slip", { want: cur.tense, got: other, inf: cur.v.inf, src: "slots" });
          gTimeout(() => { input.classList.remove("near"); input.select(); }, 700);
          return;
        }
      }
      if (ch) { umlautAsk(); return; } // drücke for drucke: a miss
      if (sayMode) {
        document.getElementById("cj-say").innerHTML = "";
        if (said && sayKind(shownAtMs, revealAtMs, helped) === "recognition") helped = true;
      }
      const res = forced ? forced.res : skip ? false : sayMode ? said : gradeConj(val, cur);
      if (res === "near" || res === "part" || res === "pron") {
        input.classList.add("near"); playNear();
        const n = answersOf(cur)[0].trim().split(/\s+/).length, parts = cur.kind === "gen" ? wholeParts(cur) : [];
        fb.innerHTML = `<span class="g-near">${res === "part" ? `≈ Almost — type ${n === 2 ? "both" : "all " + (NUM_WORDS[n] || n)} words${parts.length ? ": don't leave out " + parts.join(" and ") : ""}`
          : res === "pron" ? `≈ Almost — a ${cur.person}-command takes no “${cur.person}”`
          : `≈ Almost — ${diffHtml(val, answersOf(cur)[0])}`}</span>`;
        gTimeout(() => { input.classList.remove("near"); input.select(); }, 700);
        return;
      }
      if (res !== true && !skip && !sayMode && String(val).trim()) gTypoSnap(ctx); // (before its bookkeeping)
      ctx.busy = true;
      const gen = cur.kind === "gen";
      const vxN = (ctx.vxHits || []).length, rtN = retry.length; // (for a "my typo" take-back)
      if (gen) vfRecord(cur.v.inf, cur.tense, res === true && !helped);
      // Typed: recall credit for the verb items behind the form (a hint
      // makes it a look), and a miss flags them for a typed check.
      if (gen && typeof vxGameHit === "function") vxGameHit(ctx, cur.v.inf, cur.tense, cur.person, res === true, res === true && helped ? "recognition" : "recall");
      if (gen && typeof learnNoteVerb === "function") learnNoteVerb(cur.v.F, cur.tense, cur.person, res === true, skip ? "" : val, cur.cell.ans);
      if (gen && res !== true && !retry.some(x => x.v === cur.v)) retry.push({ v: cur.v, tense: cur.tense, person: cur.person, extra: cur.extra, at: r + 3 });
      if (res === true) {
        correct++; combo++; maxCombo = Math.max(maxCombo, combo);
        if (!gen || !cur.extra) goal++;
        if (!gen) ctx.hit(cur.w, helped ? "recognition" : "recall");
        const pts = ctx.award(gen ? null : cur.w, (helped ? 8 : 15) + Math.min(combo - 1, 5) * 2);
        score += pts;
        input.classList.add("correct");
        const mach = document.getElementById("cj-machine"); if (mach) mach.classList.add("win");
        const lowerSie = gen && cur.tense === "im" && cur.person === "Sie" && /\ssie\b/.test(" " + String(val).trim().replace(/!+$/, ""));
        fb.innerHTML = `<span class="bb-ok">✓ <span${sayTapAttrs(conjSayText(cur))}>${shownOf(cur)}</span></span>${lowerSie ? `<div class="cj-format-note">write Sie with a capital S — it's the polite “you”</div>` : ""}`;
        floatScore(input, "+" + pts, !gen && ctx.isGolden(cur.w) ? "gold" : "");
        if (combo >= 3) playCombo(combo); else playSuccess();
        haptic("select");
        if (!revealed) speak(conjSayText(cur));
        gTimeout(spin, 900);
      } else {
        wrong++;
        combo = gen ? 0 : ctx.comboAfterMiss(combo, cur.w);
        const pen = Math.round(6 * (gen ? 1 : ctx.cost(cur.w)));
        score = Math.max(0, score - pen);
        if (!gen) ctx.missed(cur.w, { given: skip ? "" : val, expected: answersOf(cur) }); // deck cards only — generated forms never flag a word
        // A typed miss can be taken back ("my typo", gTypoSnap — taken in
        // gradeTyped): it counts as typed right, the form's level too.
        if (!skip && !sayMode && val.trim() && ctx.typoPend) {
          const c = cur, c0 = combo;
          ctx.typoPend.word = gen ? c : c.w;
          ctx.onTypoOk = () => {
            wrong--; correct++; combo = c0 + 1; maxCombo = Math.max(maxCombo, combo);
            if (!gen || !c.extra) goal++;
            if (gen) {
              vfRecord(c.v.inf, c.tense, !helped);
              if (ctx.vxHits) ctx.vxHits.length = vxN;
              if (typeof vxGameHit === "function") vxGameHit(ctx, c.v.inf, c.tense, c.person, true, helped ? "recognition" : "recall");
              if (typeof learnNoteVerb === "function") learnNoteVerb(c.v.F, c.tense, c.person, true, val, c.cell.ans);
              retry.length = rtN;
            } else ctx.hit(c.w, helped ? "recognition" : "recall");
            input.classList.remove("wrong"); input.classList.add("correct");
            const mach = document.getElementById("cj-machine"); if (mach) mach.classList.add("win");
            ctx.setCombo(combo);
          };
        } else ctx.typoPend = null;
        input.classList.add("wrong");
        fb.innerHTML = `<span class="bb-bad">${val.trim() ? `<s>${escapeHtml(val.trim())}</s> → ` : ""}<span${sayTapAttrs(conjSayText(cur))}>${shownOf(cur)}</span></span>`;
        playMiss(); haptic("miss");
        if (!revealed) speak(conjSayText(cur));
        if (gen) ctx.teach(`<div class="g-teach-main">${escapeHtml(cur.v.inf)} · ${TENSE_BY_ID[cur.tense].name}${cur.v.en ? ` <span class="g-teach-pl">— ${escapeHtml(cur.v.en)}</span>` : ""}</div>${verbRowHtml(cur.v.F, cur.tense, cur.person)}<div class="g-teach-rule">${verbRuleHtml(cur.v.F, cur.tense, cur.person)}</div>`, "bad");
        else {
          // A deck card whose verb the engine knows: show its whole row too.
          const inf = cur.it.verb.replace(/\s*\(.*?\)\s*/g, " ").trim();
          const v = unlimited ? verbBank().byInf.get(inf) : null;
          const tense = /präteritum/i.test(cur.it.verb) ? "pt" : "pr";
          const person = { "ich": "ich", "du": "du", "er/sie/es": "er", "wir": "wir", "ihr": "ihr", "sie/Sie": "sie" }[cur.it.pron];
          ctx.teach(v && person && v.tenses.includes(tense)
            ? `<div class="g-teach-main">${escapeHtml(v.inf)} · ${TENSE_BY_ID[tense].name}${v.en ? ` <span class="g-teach-pl">— ${escapeHtml(v.en)}</span>` : ""}</div>${verbRowHtml(v.F, tense, person)}<div class="g-teach-rule">${verbRuleHtml(v.F, tense, person)}</div>`
            : wordLessonHtml(cur.w), "bad");
        }
        ctx.waitContinue(ctx.sudden ? done : spin);
      }
      ctx.setScore(score); ctx.setCombo(combo);
    };
    if (!sayMode) ["cj-go", "cj-skip", "cj-hint"].forEach(id => gListen(document.getElementById(id), "pointerdown", e => e.preventDefault()));
    else sayKeys = { root: "cj-machine", close: false, state: () => ctx.waiting ? "done" : !revealed ? "prompt" : "revealed",
      reveal, grade: v => _conjSayGrade(v), next: () => { if (ctx.waiting) ctx.continueNow(); } };
    document.getElementById("cj-go").onclick = () => submit(false);
    document.getElementById("cj-skip").onclick = () => submit(true);
    document.getElementById("cj-hint").onclick = () => {
      if (!cur || ctx.busy || helped || ctx.waiting) return;
      helped = true;
      if (sayMode) fb.innerHTML = `<span class="g-near">💡 It starts with <b>${escapeHtml(answersOf(cur)[0].slice(0, 1))}</b>…</span>`;
      else if (!input.value) input.value = answersOf(cur)[0][0];
      floatScore(document.getElementById("cj-hint"), "help", "bad");
      if (!sayMode) try { input.focus({ preventScroll: true }); } catch (e) {}
    };
    gListen(input, "keydown", e => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); submit(false); } });
    if (perSpin) gInterval(() => {
      if (ctx.finished || ctx.paused) return;
      if (ctx.busy || ctx.waiting || (sayMode && revealed)) return;
      const left = Math.max(0, perSpin - (ctx.clock.elapsed() - spinT));
      ctx.setClock(Math.ceil(left / 1000) + "s", left < 4000);
      if (left <= 0) submit(true);
    }, 150);

    ctx.setScore(0);
    spin();
  },
});
