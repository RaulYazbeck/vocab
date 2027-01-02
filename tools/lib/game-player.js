// Plays the games inside the page, one move at a time, the way a person does:
// window.NP.game(right) makes the next move of the round on screen and returns
// { ms: how long a person takes for it }. Used by tools/games/t-games.mjs
// (every game, every rank) and tools/quests/t-natural.mjs (whole days).
//   NP.gave   what the move just answered: true (right), false (wrong), "almost"
//             (a slip of the finger), null (no answer yet: a letter, a tile, waiting)
//   NP.plan   { rank, twist }: what to choose on the start card
//   NP.slips  the share of typed right answers sent with two letters swapped
//   NP.tap    how a button is tapped
// The right answer is read where the app makes it: a few functions the games
// share are listened to (mcOptionsHtml, clozeInfo, conjSpinFor…), nothing of
// the app is changed.
(() => {
  const NP = window.NP = { opts: [], tiles: new Map(), acts: 0, odd: [], slips: 0, plan: {}, gave: null };
  const hook = (name, after) => { const f = window[name]; if (typeof f !== "function") return; window[name] = function (...a) { const r = f.apply(this, a); try { after(r, a); } catch (e) {} return r; }; };
  hook("mcOptionsHtml", (r, [o]) => { NP.opts = o; });
  hook("clozeInfo", (r, [w]) => { if (r) NP.cz = { w, info: r }; });
  hook("clozeFormStep", (r, [w, info]) => { NP.czStep = { w, info, step: r }; });
  hook("caseItem", r => { if (r) NP.ci = r; });
  hook("articleItem", r => { if (r) NP.ci = r; });
  hook("conjItem", r => { if (r) NP.cj = { card: r }; });
  hook("conjSpinFor", r => { if (r) NP.cj = { gen: r }; });
  hook("vlSets", r => { NP.sets = r; });
  hook("builderItem", r => { if (r && r.ex) NP.tiles.set(r.ex.en, r.tiles); });
  hook("speak", (r, [t]) => { NP.said = String(t || ""); });
  const vis = NP.vis = el => !!(el && el.offsetParent && !el.disabled);
  const text = NP.text = el => (el ? el.textContent : "").replace(/🌟×3|🌱|\s+/g, m => /\s/.test(m) ? " " : "").trim();
  const T = NP.T = { typed: 2600, pick: 1300, tap: 500, read: 1200 }; // a practised learner's pace (ms)
  const ask = NP.ask = ms => ({ ms });
  const any = list => list[Math.floor(Math.random() * list.length)];
  NP.tap = el => el.click();
  const tap = el => NP.tap(el);
  const type = (input, val) => { input.value = val; input.dispatchEvent(new Event("input", { bubbles: true })); input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); };
  const swapped = s => { const w = [...s]; for (let i = Math.max(1, s.lastIndexOf(" ") + 2); i < w.length - 2; i++) if (w[i] !== w[i + 1]) { [w[i], w[i + 1]] = [w[i + 1], w[i]]; return w.join(""); } return s; };

  NP.game = want => {
    // (one answer, one intention: kept until the answer is given)
    if (NP.want === undefined || NP.answered || NP.on !== activeGame) NP.want = want;
    const r = move(); NP.answered = NP.gave !== null; return r;
  };
  const move = () => {
    NP.gave = null; NP.on = activeGame;
    const right = NP.want, g = activeGame, id = g.def.id, st = document.getElementById("g-stage");
    const cont = document.getElementById("g-continue");
    if (vis(cont)) { NP.wait = (NP.wait || 0) + 1; if (NP.wait > 1) { NP.wait = 0; tap(cont); } return ask(900); }
    const go = document.getElementById("g-go");
    if (vis(go)) { // the start card: the rank and the twist asked for
      const P = NP.plan || {}, rk = P.rank !== undefined && document.querySelector(`#g-overlay .g-rank[data-r="${P.rank}"]`);
      if (rk && !rk.classList.contains("on")) { tap(rk); return ask(500); }
      if (P.twist && (!g.ctx.twist || P.twist !== true && g.ctx.twist !== P.twist)) { const x = document.getElementById(g.ctx.twist ? "g-twist-x" : "g-twist-add"); if (x) { tap(x); return ask(500); } }
      if (P.twist === "" && g.ctx.twist) { const x = document.getElementById("g-twist-x"); if (x) { tap(x); return ask(500); } }
      tap(go); return ask(600);
    }
    if (!g.ctx.started || g.ctx.busy || g.ctx.paused) return { ms: 150, idle: true };
    const pool = g.ctx.pool, by = (f, t) => pool.find(w => f(w) === t);
    // taps one that is right (or one that isn't; if there is no such, the other kind)
    const some = (list, ok) => { const c = list.filter(ok), o = list.filter(x => !ok(x)); return any(right ? (c.length ? c : o) : (o.length ? o : c)); };
    const choose = (list, ok) => { const el = some(list, ok); NP.gave = ok(el); tap(el); };
    const write = (input, ans) => {
      if (right && !ans) NP.noAns = (NP.noAns || 0) + 1;
      if (right && ans) { const slip = NP.slips && Math.random() < NP.slips ? swapped(ans) : ans; NP.gave = slip === ans ? true : "almost"; type(input, slip); }
      else { const skip = document.getElementById("g-typed-skip") || document.getElementById("tr-skip") || document.getElementById("tm-skip"); NP.gave = false; if (vis(skip) && Math.random() < 0.3) tap(skip); else type(input, "qqq"); }
      return ask(T.typed);
    };
    if (id === "match") {
      const L = [...st.querySelectorAll('.m-tile[data-side="L"]:not(.done)')], R = [...st.querySelectorAll('.m-tile[data-side="R"]:not(.done)')];
      if (!L.length || !R.length) return ask(200);
      const b = right ? R.find(t => t.dataset.k === L[0].dataset.k) : (R.find(t => t.dataset.k !== L[0].dataset.k) || R[0]);
      tap(L[0]); if (b) { NP.gave = b.dataset.k === L[0].dataset.k; tap(b); } return ask(T.pick);
    }
    if (id === "rain") {
      const p = text(document.getElementById("r-prompt")), w = by(gamePrompt, p) || by(gameForm, p), drops = [...st.querySelectorAll(".r-drop:not(.gone):not(.hit)")];
      if (!drops.length) return ask(200);
      const hit = d => !!w && (text(d) === gameForm(w) || text(d) === gamePrompt(w));
      if (right ? !drops.some(hit) : !drops.some(d => !hit(d))) return ask(200);
      const d = some(drops, hit); NP.gave = hit(d); d.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); return ask(1100);
    }
    if (id === "gender") {
      const noun = text(document.getElementById("gd-noun")), en = text(document.getElementById("gd-en")), nouns = pool.filter(x => { const np = nounParts(x); return np && np.noun === noun; }), w = nouns.find(x => gamePrompt(x) === en) || nouns[0];
      choose([...st.querySelectorAll(".gd-bucket")], b => !!w && GENDER_BUCKETS[+b.dataset.i].a === nounParts(w).answer); return ask(1100);
    }
    if (id === "truefalse") {
      const top = text(document.getElementById("tf-top")), bot = text(document.getElementById("tf-bot")), m = g.ctx.mirror;
      const w = by(gamePrompt, m ? bot : top), truth = !!w && (m ? top : bot) === gameForm(w);
      NP.gave = right; tap(document.getElementById((right ? truth : !truth) ? "tf-yes" : "tf-no")); return ask(T.pick);
    }
    if (id === "builder") {
      const tiles = NP.tiles.get(text(st.querySelector(".sb-trans"))) || [], line = [...st.querySelectorAll("#sb-line .sb-tile[data-l]")].map(b => b.textContent);
      const chk = document.getElementById("sb-check"), give = document.getElementById("sb-give"), bank = [...st.querySelectorAll("#sb-bank .sb-tile:not(:disabled)")];
      const good = line.length === tiles.length && line.every((t, i) => t === tiles[i]);
      if (vis(chk)) { NP.gave = good; tap(chk); return ask(1200); }
      if (!right && !line.length && vis(give) && Math.random() < 0.3) { NP.gave = false; tap(give); return ask(1200); }
      if (right && line.some((t, i) => t !== tiles[i])) { tap(document.getElementById("sb-clear")); return ask(500); }
      const next = tiles[line.length], b = right || line.some((t, i) => t !== tiles[i]) ? bank.find(x => x.textContent === next) : bank.find(x => x.textContent !== next);
      if (b || bank[0]) tap(b || bank[0]); return ask(800);
    }
    if (id === "thread") {
      const row = st.querySelector(".vt-row.on"), chk = document.getElementById("vt-check");
      if (!row) return { ms: 400, idle: true };
      const chips = [...row.querySelectorAll(".vt-chip:not(:disabled)")], is = c => NP.sets[c.dataset.row].has(c.dataset.v), want = chips.filter(is);
      if (!chips.length) return { ms: 400, idle: true };
      if (right) want.forEach(c => { if (!c.classList.contains("sel")) tap(c); }); else { const c = some(chips, is); if (!c.classList.contains("sel")) tap(c); }
      if (vis(chk)) { NP.gave = right || want.length === 1 && some(chips, is) === want[0]; tap(chk); } return ask(1500 + 400 * want.length);
    }
    if (id === "timeline") {
      const r = vlSentence((st.querySelector("#tl-sent") || {}).textContent || NP.said || ""), chips = [...st.querySelectorAll(".tl-chip:not(:disabled)")];
      if (!chips.length) return { ms: 400, idle: true };
      choose(chips, c => !!r && c.dataset.t === r.t); return ask(3000);
    }
    if (id === "scramble") {
      const tiles = [...st.querySelectorAll(".sc-tile:not(:disabled)")], slots = [...st.querySelectorAll("button.sc-slot")];
      const w = by(gamePrompt, text(st.querySelector(".g-q-word"))), typed = [...st.querySelectorAll("input.german-input")].find(vis);
      if (typed && w) return write(typed, gameForm(w));
      const empty = !slots.some(s => s.classList.contains("filled"));
      if (empty && !right) NP.spoil = Math.random() < 0.6; // (a wrong letter, or giving up)
      if (!right && empty && !NP.spoil) { const b = document.getElementById("sc-give"); if (vis(b)) { NP.gave = false; tap(b); return ask(1500); } }
      if (!w || !tiles.length) return ask(300);
      const pre = text(st.querySelector(".sc-prefix")), word = gameForm(w).replace(new RegExp("^" + (pre ? pre.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*" : "")), "").toLowerCase();
      const at = slots.findIndex(s => !s.classList.contains("filled")), is = t => text(t).toLowerCase() === word[at < 0 ? 0 : at];
      const t = (!right && empty ? tiles.find(t => !is(t)) : tiles.find(is)) || tiles[0];
      const spelled = slots.map((s, i) => i === at ? text(t) : text(s)).join("").toLowerCase();
      if (slots.filter(s => !s.classList.contains("filled")).length === 1) NP.gave = spelled === word;
      tap(t); return ask(450);
    }
    const opts = [...st.querySelectorAll(".g-opt")].filter(vis);
    if (opts.length) { choose(opts, b => { const o = NP.opts[+b.dataset.i]; return !!(o && o.correct); }); return ask(id === "cloze" || id === "cases" ? 3200 : T.pick + (id === "listen" ? 900 : 0)); }
    const input = [...st.querySelectorAll("input.german-input")].find(vis);
    if (input) {
      let ans = "";
      const w = by(gamePrompt, text(st.querySelector("#tr-prompt, #tm-prompt, .english-word, .g-q-word")));
      if (id === "listen") ans = NP.said;
      else if (id === "cases") ans = (NP.ci || {}).answer;
      else if (id === "cloze") { const s = (NP.czStep || {}).step; ans = s && s.kind === "case" ? `${s.ci.det} ${s.ci.noun}` : NP.cz.info.answer; }
      else if (id === "plural") ans = NP.plural && NP.plural(st) || "";
      else if (id === "conj") {
        const c = NP.cj || {};
        if (c.card) ans = c.card.ans;
        else if (c.gen) { const x = !IS_FRENCH_APP && ["pr", "pt", "im"].includes(c.gen.tense) ? vxVerb(c.gen.v.inf) : null, f = x && vxForm(x, c.gen.tense, c.gen.person); ans = f && f.acc && f.acc.length ? f.acc[0] : c.gen.cell.ans; }
      } else if (w) ans = w.vx ? w.vx.form.ans : id === "boss" ? w[WORD_KEY] : gameForm(w);
      return write(input, ans);
    }
    const b = [...st.querySelectorAll("button")].filter(vis)[0]; if (b) { tap(b); return ask(400); }
    return { ms: 400, idle: true };
  };
  // 🔢 Plural / Concordancia: worked out from the words, not read from the app
  // — what the noun's card says, or the form of the adjective its sentence needs.
  NP.plural = st => {
    const pool = activeGame.ctx.pool, q = text(st.querySelector(".g-q-word")), noun = pool.find(x => { const it = pluralItem(x); return it && it.np.full === q; });
    if (noun) return (IS_FRENCH_APP ? "les " : "die ") + pluralItem(noun).pl;
    if (!IS_FRENCH_APP) return "";
    const sub = text(st.querySelector(".g-q-sub")), a = pool.find(x => { const it = frAgreeItem(x); return it && sub === `${it.F.ms} = ${gamePrompt(x)}`; });
    return a ? frAgreeItem(a).F[/^(Elle|La soupe) est/.test(q) ? "fs" : /^(Ils|Les plats) sont/.test(q) ? "mp" : /^(Elles|Les soupes) sont/.test(q) ? "fp" : ""] : "";
  };
})();
