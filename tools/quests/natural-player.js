// The player for t-natural.mjs, inside the page: one step at a time on
// whatever is on screen — a Today card, a grammar sheet, a course part, a
// game (tools/lib/game-player.js, loaded before this one) — answered through
// the app's own handlers. window.NP.step(acc) returns { ms: how long a person
// takes for it } or { idle: true } when nothing is left to answer (home, a
// results screen).
(() => {
  const NP = window.NP, { vis, text, T, ask } = NP;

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
    if (typeof activeGame !== "undefined" && activeGame && !activeGame.ctx.finished) return { ...NP.game(right), game: true, idle: false }; // (a game between two questions is not over)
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
