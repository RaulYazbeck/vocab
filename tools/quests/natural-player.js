// The player for t-natural.mjs, inside the page: one step at a time on
// whatever is on screen — a Today card, a grammar sheet, a course part, a
// game — answered through the app's own handlers. window.NP.step(acc)
// returns { ms: how long a person takes for it } or { idle: true } when
// nothing is left to answer (home, a results screen).
// Right answers are read where the app makes them: a few global functions
// the games share are listened to (mcOptionsHtml, clozeInfo, conjSpinFor…),
// nothing of the app is changed.
(() => {
  const NP = window.NP = { opts: [], tiles: new Map(), acts: 0, odd: [] };
  const hook = (name, after) => { const f = window[name]; if (typeof f !== "function") return; window[name] = function (...a) { const r = f.apply(this, a); try { after(r, a); } catch (e) {} return r; }; };
  hook("mcOptionsHtml", (r, [o]) => { NP.opts = o; });
  hook("clozeInfo", (r, [w]) => { if (r) NP.cz = { w, info: r }; });
  hook("clozeFormStep", (r, [w, info]) => { NP.czStep = { w, info, step: r }; });
  hook("caseItem", r => { if (r) NP.ci = r; });
  hook("conjItem", r => { if (r) NP.cj = { card: r }; });
  hook("conjSpinFor", r => { if (r) NP.cj = { gen: r }; });
  hook("vlSets", r => { NP.sets = r; });
  hook("builderItem", r => { if (r && r.ex) NP.tiles.set(r.ex.en, r.tiles); });
  hook("speak", (r, [t]) => { NP.said = String(t || ""); });
  const vis = el => !!(el && el.offsetParent && !el.disabled);
  const text = el => (el ? el.textContent : "").replace(/🌟×3|🌱|\s+/g, m => /\s/.test(m) ? " " : "").trim();
  const type = (input, val) => { input.value = val; input.dispatchEvent(new Event("input", { bubbles: true })); input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); };
  const T = { typed: 2600, pick: 1300, tap: 500, read: 1200 }; // a practised learner's pace (ms)
  const ask = ms => ({ ms });

  // ── games ──
  const game = right => {
    const g = activeGame, id = g.def.id, st = document.getElementById("g-stage");
    const cont = document.getElementById("g-continue");
    if (vis(cont)) { NP.wait = (NP.wait || 0) + 1; if (NP.wait > 1) { NP.wait = 0; cont.click(); } return ask(900); }
    const go = document.getElementById("g-go");
    if (vis(go)) { // the start card: the rank and the twist a quest asks for
      const P = NP.plan || {}, rk = P.rank !== undefined && document.querySelector(`#g-overlay .g-rank[data-r="${P.rank}"]`);
      if (rk && !rk.classList.contains("on")) { rk.click(); return ask(500); }
      if (P.twist && (!g.ctx.twist || P.twist !== true && g.ctx.twist !== P.twist)) { const x = document.getElementById(g.ctx.twist ? "g-twist-x" : "g-twist-add"); if (x) { x.click(); return ask(500); } }
      go.click(); return ask(600);
    }
    if (!g.ctx.started || g.ctx.busy || g.ctx.paused) return ask(150);
    const pool = g.ctx.pool, by = (f, t) => pool.find(w => f(w) === t);
    const some = (list, ok) => { const c = list.filter(ok), o = list.filter(x => !ok(x)); const L = right ? (c.length ? c : o) : (o.length ? o : c); return L[Math.floor(Math.random() * L.length)]; };
    if (id === "match") {
      const L = [...st.querySelectorAll('.m-tile[data-side="L"]:not(.done)')], R = [...st.querySelectorAll('.m-tile[data-side="R"]:not(.done)')];
      if (!L.length) return ask(200);
      const b = right ? R.find(t => t.dataset.k === L[0].dataset.k) : (R.find(t => t.dataset.k !== L[0].dataset.k) || R[0]);
      L[0].click(); if (b) b.click(); return ask(T.pick);
    }
    if (id === "rain") {
      const p = text(document.getElementById("r-prompt")), w = by(gamePrompt, p) || by(gameForm, p), drops = [...st.querySelectorAll(".r-drop")];
      if (!drops.length) return ask(200);
      const hit = d => !!w && (text(d) === gameForm(w) || text(d) === gamePrompt(w));
      if (right && !drops.some(hit)) return ask(200);
      some(drops, hit).dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); return ask(1100);
    }
    if (id === "gender") {
      const noun = text(document.getElementById("gd-noun")), w = pool.find(x => { const np = nounParts(x); return np && np.noun === noun; });
      some([...st.querySelectorAll(".gd-bucket")], b => !!w && GENDER_BUCKETS[+b.dataset.i].a === nounParts(w).answer).click(); return ask(1100);
    }
    if (id === "truefalse") {
      const top = text(document.getElementById("tf-top")), bot = text(document.getElementById("tf-bot")), m = g.ctx.mirror;
      const w = by(gamePrompt, m ? bot : top), truth = !!w && (m ? top : bot) === gameForm(w);
      const b = document.getElementById((right ? truth : !truth) ? "tf-yes" : "tf-no"); if (b) b.click(); return ask(T.pick);
    }
    if (id === "builder") {
      const tiles = NP.tiles.get(text(st.querySelector(".sb-trans"))) || [], line = [...st.querySelectorAll("#sb-line .sb-tile[data-l]")].map(b => b.textContent);
      const chk = document.getElementById("sb-check"), bank = [...st.querySelectorAll("#sb-bank .sb-tile:not(:disabled)")];
      if (vis(chk)) { chk.click(); return ask(1200); }
      if (line.some((t, i) => t !== tiles[i])) { document.getElementById("sb-clear").click(); return ask(500); }
      const want = right || line.length ? tiles[line.length] : null, b = bank.find(x => x.textContent === want) || bank[0];
      if (b) b.click(); return ask(800);
    }
    if (id === "thread") {
      const row = st.querySelector(".vt-row.on"), chk = document.getElementById("vt-check");
      if (!row) return ask(400);
      const chips = [...row.querySelectorAll(".vt-chip:not(:disabled)")], want = chips.filter(c => NP.sets[c.dataset.row].has(c.dataset.v));
      if (right) want.forEach(c => { if (!c.classList.contains("sel")) c.click(); }); else some(chips, () => true).click();
      if (vis(chk)) chk.click(); return ask(1500 + 400 * want.length);
    }
    if (id === "timeline") {
      const r = vlSentence((st.querySelector("#tl-sent") || {}).textContent || ""), chips = [...st.querySelectorAll(".tl-chip:not(:disabled)")];
      if (!chips.length) return ask(400);
      some(chips, c => !!r && c.dataset.t === r.t).click(); return ask(3000);
    }
    if (id === "scramble") {
      const tiles = [...st.querySelectorAll(".sc-tile:not(:disabled)")], slots = [...st.querySelectorAll("button.sc-slot")];
      const w = by(gamePrompt, text(st.querySelector(".g-q-word")));
      if (!right && !slots.some(s => s.classList.contains("filled"))) { const b = document.getElementById("sc-give"); if (vis(b)) { b.click(); return ask(1500); } }
      const typed = [...st.querySelectorAll("input.german-input")].find(vis);
      if (typed && w) { type(typed, right ? gameForm(w) : "qqq"); return ask(T.typed); }
      if (!w || !tiles.length) return ask(300);
      const pre = text(st.querySelector(".sc-prefix")), word = gameForm(w).replace(new RegExp("^" + (pre ? pre.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*" : "")), "").toLowerCase();
      const at = slots.findIndex(s => !s.classList.contains("filled")), t = tiles.find(t => text(t).toLowerCase() === word[at < 0 ? 0 : at]) || tiles[0];
      t.click(); return ask(450);
    }
    const opts = [...st.querySelectorAll(".g-opt")].filter(vis);
    if (opts.length) { some(opts, b => { const o = NP.opts[+b.dataset.i]; return !!(o && o.correct); }).click(); return ask(id === "cloze" || id === "cases" ? 3200 : T.pick + (id === "listen" ? 900 : 0)); }
    const input = [...st.querySelectorAll("input.german-input")].find(vis);
    if (input) {
      let ans = "";
      const w = by(gamePrompt, text(st.querySelector("#tr-prompt, #tm-prompt, .english-word, .g-q-word")));
      if (id === "listen") ans = NP.said;
      else if (id === "cases") ans = (NP.ci || {}).answer;
      else if (id === "cloze") { const s = (NP.czStep || {}).step; ans = s && s.kind === "case" ? `${s.ci.det} ${s.ci.noun}` : NP.cz.info.answer; }
      else if (id === "conj") {
        const c = NP.cj || {};
        if (c.card) ans = c.card.ans;
        else if (c.gen) { const x = !IS_FRENCH_APP && ["pr", "pt", "im"].includes(c.gen.tense) ? vxVerb(c.gen.v.inf) : null, f = x && vxForm(x, c.gen.tense, c.gen.person); ans = f && f.acc && f.acc.length ? f.acc[0] : c.gen.cell.ans; }
      } else if (w) ans = id === "boss" ? w[WORD_KEY] : gameForm(w);
      if (right && !ans) NP.noAns = (NP.noAns || 0) + 1;
      type(input, right && ans ? ans : "qqq"); return ask(T.typed);
    }
    const b = [...st.querySelectorAll("button")].filter(vis)[0]; if (b) b.click();
    return ask(400);
  };

  // ── sheets, the course ──
  const sheet = right => {
    const g = _gs;
    if (!g.quiz || g.step < g.steps.length && !g.quiz) { gsGo(1); return ask(T.read); }
    if (g.quiz.done) { gsQuizFinish(); return ask(600); }
    const cur = g.quiz.list[g.quiz.i], Q = cur.q;
    if (g.quiz.answered) { gsQuizNext(); return ask(900); }
    if (Q.k === "type") { document.getElementById("gs-input").value = right ? Q.a[0] : "xyz"; gsQuizCheck(); if (!g.quiz.answered) gsQuizCheck(); }
    else if (Q.k === "order") { cur.picked = Q.a.map((_, i) => i); if (!right) cur.picked.reverse(); gsQuizCheck(); }
    else gsQuizPick(right ? Q.a : (Q.a + 1) % Q.o.length);
    gsQuizNext(); return ask(4000);
  };
  const course = right => {
    const r = _cx; if (r.done) { cxFinish(); return ask(800); }
    const cur = r.list[r.i], set = cxSet(cur.set), item = cur.item, k = cxItemKind(set, item);
    if (k === "pick" || k === "respond") { const o = item.o || set.o; cxPick(o.indexOf(right ? item.a[0] : o.find(x => x !== item.a[0]))); }
    else if (k === "write" || k === "open") { document.getElementById("cx-text").value = IS_FRENCH_APP ? "Je n'ai pas de télé et pas de voiture." : "Ich habe keinen Fernseher und kein Auto."; cxCheckCur(); }
    else if (k === "order") { cur.picked = cur.bank.map((b, bi) => [b.i, bi]).sort((x, y) => x[0] - y[0]).map(x => x[1]); if (!right) cur.picked.reverse(); cxCheckCur(); }
    else { if (cur.mode === "tiles" || cur.mode === "place") cxTypeInstead(); document.getElementById("cx-input").value = right ? item.a[0] : "Das ist ganz falsch"; cxCheckCur(); if (!r.answered) cxCheckCur(); }
    cxNext(); return ask(5000);
  };
  const journal = () => {
    document.getElementById("cx-jtext").value = Array.from({ length: cxJournalMin(_cj.p) + 3 }, (_, i) => (IS_FRENCH_APP ? ["J'habite", "à", "Lyon", "depuis", "deux", "ans"] : ["Ich", "wohne", "seit", "zwei", "Jahren", "hier"])[i % 6]).join(" ");
    cxJournalCount(); cxJournalSubmit(); cxJournalDone(); return ask(30000);
  };

  // ── Today ──
  const today = right => {
    const s = pathSession, it = s.cur;
    if (!it) return ask(300);
    if (it.t === "repairOffer") { pathRepair(true); return ask(800); }
    if (it.t === "bonus") { if (it.minion) pathMinion(NP.minions !== false); else if (!it.pick) pathNext(); else pathBonus(NP.bonus !== false); return ask(900); }
    if (it.asking) { pathAskNo(); return ask(900); }
    if (it.t === "learn") { pathNext(); return ask(2500); }
    if (it.t === "sheet" || it.t === "cx" && it.part === "sheet") { if (typeof _gs !== "undefined" && _gs) return sheet(right); pathNext(); return ask(300); }
    if (it.t === "cx") { if (it.part === "write") { if (_cj) return journal(); } else if (_cx) return course(right); pathNext(); return ask(300); }
    if (s.answered) { pathNext(); return ask(700); }
    if (it.t === "choice" || it.t === "listen") { const i = it.opts.findIndex(o => o.correct); pathAnswerChoice(right ? i : (i + 1) % it.opts.length); return ask(T.pick); }
    const input = document.getElementById("p-input");
    if (NP.shown !== it) { NP.shown = it; return ask(T.typed); } // (reading and typing, then ⏎)
    const ans = it.w.vx ? it.w.vx.form.ans : it.plural ? it.plural : it.agree ? it.agree.form : it.t === "cloze" ? it.cloze.answer : it.t === "reverse" ? gamePrompt(it.w) : it.w[WORD_KEY];
    const c0 = s.stats.correct;
    input.value = right ? ans : "zzz qqq"; pathCheckTyped();
    if (!s.answered) { input.value = right ? ans : "zzz qqq"; pathCheckTyped(); }
    // (the app's own answer typed, and not taken: named at the end)
    if (right && s.stats.correct === c0) NP.odd.push(`${it.t} ${wordKey(it.w)}: “${ans}” for “${it.w.vx ? it.w.en : gamePrompt(it.w)}” (${s.answered ? "wrong" : "asked again"})`);
    return ask(300);
  };

  // The games menu: which game the quest needs, and how to start it.
  NP.hub = (q, n) => {
    const c = questContext().games.filter(id => id !== "boss"), rank = id => gameRankOf(id);
    let id = c[n % c.length];
    NP.plan = {};
    if (q.tpl === "c_rankup") id = c.filter(x => rank(x) < 4).sort((a, b) => gameRankProgress(b).stars - gameRankProgress(a).stars || rank(a) - rank(b))[0];
    openGamesHub(null); gameTileTap(id); return id;
  };

  NP.step = acc => {
    NP.acts++;
    const right = Math.random() < acc;
    const am = document.querySelector("#app-confirm, .confirm-overlay");
    if (am && vis(am.querySelector("button"))) { /* never expected */ NP.confirm = text(am); }
    if (typeof activeGame !== "undefined" && activeGame && !activeGame.ctx.finished) return { ...game(right), game: true };
    const hearts = document.getElementById("hc-yes"); if (vis(hearts)) { hearts.click(); return ask(700); }
    const more = [...document.querySelectorAll(".g-results button, .g-interlude button, #game-screen .g-big-btn")].filter(vis);
    if (typeof gameRun !== "undefined" && gameRun) { // the next round of a run, or back into the session
      const go = document.getElementById("g-next") || document.getElementById("g-back-drill") || more[0];
      if (vis(go)) { NP.stuck = 0; go.click(); return ask(700); }
      if ((NP.stuck = (NP.stuck || 0) + 1) < 30) return ask(300);
    }
    if (typeof pathSession !== "undefined" && pathSession) return today(right);
    if (typeof _gs !== "undefined" && _gs) return sheet(right);
    const reveal = document.querySelector(".anki-reveal-btn"), rate = document.querySelector(right ? ".anki-rate-btn.good" : ".anki-rate-btn.again"); // 🃏 Anki
    if (vis(rate)) { rate.click(); return ask(900); }
    if (vis(reveal)) { reveal.click(); return ask(T.typed); }
    return { idle: true };
  };
})();
