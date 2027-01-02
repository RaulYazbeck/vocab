// Every game, played to the end the way a person plays it — and every single
// answer watched: what was answered, what the app made of it, what it showed,
// played and said, and that the game went on.
//
//   ranks    every game at every rank 🥉→💎, picked on the real start card
//   twists   every twist a game offers, with every word of every deck in play
//   bonus    every game as Today's bonus round, 🐣 Easy and 🏅 Rank up, on a phone
//            and on a desktop, with a session's words and the longest verb prompts
//   perfect  a full round without a mistake at your top rank: ★★★, and the game ranks up
//   menu     every tile of the menu and ▶ Play for today starts — first time and returning
//   runs     🎯 Daily Challenge and 🕹️ Arcade Mix, every round of them
//
// Of every answer: the right one counts as right, the wrong one as wrong (the
// right one worked out from the words again, not only read from the app); its
// sound comes at once and is the right sound; after a right answer the next
// question comes by itself, after a miss the lesson stays, with the clock
// standing still, until Continue — and then the next question comes. Every
// button tapped is on the screen and not under something else. Nowhere
// "undefined", sideways scrolling or cut text; a verb is never asked without its
// person. What is said aloud has a recording.
// Of every round: it ends, its results show, and say what was really played —
// rank, twist, right and wrong answers, stars, score, rank-up; each rank's own
// handling; sudden death ends at the first miss; a bonus can reach its goal, and a race ends there.
//
//   node t-games.mjs                                  all of it (APP=fr: French)
//   PART=ranks,menu ONLY=rain,blitz node t-games.mjs  some of it
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openApp } from "../verb-track/browser.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), APP = process.env.APP || "de";
const PARTS = (process.env.PART || "menu,ranks,twists,bonus,perfect,runs").split(",");
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
// (REALTIME=1 really plays each minute of every game: one rank, one twist and the phone are enough then)
const REAL = process.env.REALTIME === "1", one = list => REAL && list.length ? [list[(+process.env.TEST_SEED || 1) % list.length]] : list;
let failed = 0, passed = 0, errSeen = 0, answers = 0;
const report = (ok, msg) => { if (ok) passed++; else failed++; console.log((ok ? "  ✓ " : "  ✗ ") + `[${APP}] ` + msg); };

const { browser, page, errors } = await openApp({ app: APP, clock: "virtual" });
await page.evaluate(fs.readFileSync(path.join(here, "../lib/game-player.js"), "utf8"));
await page.evaluate(() => {
  const NP = window.NP, GT = window.GT = { ends: [], log: null, problems: null, vxCues: new Map() };
  const { vis, text } = NP, wait = GT.wait = ms => new Promise(r => setTimeout(r, ms));
  SOUND.sfx = true; S.mutedUntil = 0;
  const bad = m => { if (GT.problems && GT.problems.size < 12) GT.problems.add(m); };
  // ── what is listened to: each answer's sound, its points or its miss, what is said, the round's end
  const listen = (obj, name, note) => { const f = obj[name]; obj[name] = function (...a) { note(a); return f.apply(this, a); }; };
  let inside = 0;
  const cue = (name, k) => { const f = window[name]; window[name] = function (...a) { if (!inside) GT.log && GT.log.push({ k, name }); inside++; try { return f.apply(this, a); } finally { inside--; } }; };
  ["playRight", "playCombo", "playSuccess", "playBossHit"].forEach(n => cue(n, "right")); cue("playMiss", "wrong"); cue("playNear", "near"); cue("playPop", "tap"); cue("playTick", "tap");
  // (Verb Thread plays a column's right tone directly)
  listen(window, "playNotes", ([, volume]) => { if (!inside && volume >= 0.18 && GT.log) GT.log.push({ k: "right", name: "columnTone" }); });
  listen(window, "speak", ([t]) => { if (GT.said && t) GT.said.add(String(t)); });
  // (Verb Thread's 🎧 form alone is said by the phone's own voice in French: its recordings wait, tools/audio/README.md)
  GT.ear = new Set(); if (IS_FRENCH_APP) { const say = threadSayText; window.threadSayText = f => { const s = say(f); GT.ear.add(s); return s; }; }
  listen(window, "logEvent", ([type, d]) => { if (type === "game_end" && d && !d.quit) GT.ends.push({ ...d }); });
  const make = window.makeCtx;
  window.makeCtx = function (...a) {
    const ctx = make.apply(this, a);
    GT.counts = { right: 0, missed: 0 };
    listen(ctx, "award", ([, , count]) => { if (count !== false) GT.counts.right++; });
    listen(ctx, "missed", () => { GT.counts.missed++; });
    return ctx;
  };
  // ── a finger: the button has to be there, in view, and nothing over it
  NP.tap = el => {
    const at = () => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    let [x, y] = at();
    if (y < 10 || y > innerHeight - 10) { el.scrollIntoView({ block: "center", behavior: "instant" }); [x, y] = at(); }
    const top = document.elementFromPoint(x, y);
    if (!top || !(el.contains(top) || top.contains(el) && !el.disabled && getComputedStyle(el).pointerEvents === "none")) bad(`"${text(el).slice(0, 30)}" can't be tapped: ${top ? `under .${String(top.className).slice(0, 40)}` : "off the screen"}`);
    el.click();
  };
  // ── what the player sees
  const look = scr => {
    const txt = scr.innerText, odd = txt.match(/.{0,30}(undefined|NaN|\[object)(?!\w).{0,20}/);
    if (odd) bad("text: " + odd[0]);
    if (document.documentElement.scrollWidth > innerWidth + 1) bad("sideways scroll " + document.documentElement.scrollWidth);
    scr.querySelectorAll("button, .g-q-word, .tf-top, .tf-bot, [class*=tile], [class*=drop], [class*=text]").forEach(el => {
      if (el.offsetParent && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== "auto" && el.innerText.trim()) bad(`cut: "${el.innerText.trim().slice(0, 40)}" ${el.scrollWidth}>${el.clientWidth}`);
    });
    // a verb with its tense shows its person too
    for (const [head, p] of GT.vxCues) if (txt.includes(head + " —") && !txt.includes(p)) bad(`verb without its person: ${head}`);
    return txt;
  };
  // The right option, worked out from the words: does the app mark the same one?
  const check = (g, st, notes) => {
    const id = g.def.id, opts = [...st.querySelectorAll(".g-opt")].filter(vis);
    if (!opts.length) return;
    const marked = NP.opts.filter(o => o.correct).length, names = opts.map(b => text(b.querySelector(".g-opt-text") || b));
    notes.options = Math.max(notes.options || 0, opts.length);
    if (marked !== 1) bad(`${marked} right options marked`);
    if (new Set(names).size !== names.length) bad(`the same option twice: ${names.join(" / ")}`);
    const q = text(st.querySelector(".g-q-word")), by = (f, t) => g.ctx.pool.filter(w => f(w) === t);
    let right = null;
    if (id === "blitz" || id === "listen") { const ws = [...by(gamePrompt, q), ...by(gameForm, q), ...(st.querySelector("#bz-say, #l-play") ? by(gameSayText, NP.said) : [])]; if (ws.length) right = ws.flatMap(w => [gameForm(w), gamePrompt(w)]); }
    else if (id === "plural") { const a = NP.plural(st); right = a && [a]; if (!a) bad(`no answer known for "${q}"`); }
    else if (id === "cases" && IS_FRENCH_APP) { const tr = text(st.querySelector(".cz-trans")), noun = text(st.querySelector(".cs-noun")); const w = g.ctx.pool.find(x => { const it = articleItem(x); return it && it.ex.en === tr && noun.endsWith("= " + gamePrompt(x)); }); if (w) right = [articleItem(w).answer]; }
    if (!right) return;
    notes.checked = true;
    const i = opts.findIndex(b => (NP.opts[+b.dataset.i] || {}).correct);
    // (∅ None of these: right when the answer isn't among them)
    if (i >= 0 && /^∅/.test(names[i])) { if (names.some(n => right.includes(n))) bad(`"None of these" marked right with "${right[0]}" among the options`); }
    else if (i < 0 || !right.includes(names[i])) bad(`marked right: "${names[i]}" — for "${q}" it is "${right[0]}"`);
  };
  // ── one round, to its end. acc: the share of right answers; 1: not one mistake.
  GT.play = async acc => {
    const g = activeGame, ctx = g.ctx, id = g.def.id, notes = { given: { right: 0, wrong: 0 }, typed: 0 }, t0 = Date.now();
    GT.problems = new Set(); GT.log = []; NP.gave = null; NP.noAns = 0; NP.want = undefined;
    const sfx = { match: "the pair", thread: "the column" }[id] || "the answer";
    let pending = null, since = Date.now(), after = "the start", given = 0, hold = null, score = 0, changed = true, shown = "", cheers = 0;
    const eye = new MutationObserver(() => { changed = true; }); eye.observe(document.getElementById("game-screen"), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class", "disabled"] });
    while (true) {
      const over = activeGame !== g || ctx.finished;
      if (GT.log.some(e => e.k !== "tap") || over) {
        // an answer's sound: there, and the one it should be
        const e = GT.log.find(e => e.k !== "tap");
        if (pending && e) {
          const want = pending.gave === true ? "right" : "wrong";
          if (pending.gave === "almost" ? false : e.k !== want) bad(`a ${want} answer${pending.q ? ` to "${pending.q}"` : ""} sounded ${e.k} (${e.name})`);
          since = Date.now(); after = `a ${pending.gave === true ? "right" : pending.gave === false ? "wrong" : "nearly right"} answer`; pending = null;
        } else if (e && !over && e.k === "right") bad("a right sound without an answer");
        cheers += GT.log.filter(e => e.k === "right" && e.name !== "columnTone").length;
        GT.log = [];
      }
      if (over) break;
      if (Date.now() - t0 > 900000) { bad("the round did not end in 15 minutes"); break; }
      const scr = document.getElementById("game-screen"), st = document.getElementById("g-stage");
      if (!scr) { bad("game screen gone"); break; }
      if (changed) { changed = false; look(scr); }
      if (pending && Date.now() - pending.t > 400) { bad(`${sfx} (${pending.gave}) has no sound`); pending = null; }
      if (Date.now() - since > (id === "rain" ? 15000 : 6000)) { bad(`stuck after ${after}: ${text(st).slice(0, 80)}`); break; }
      const cont = document.getElementById("g-continue");
      if (vis(cont)) { // the lesson after a miss: the clock waits, and so does the next question
        const at = ctx.clock.elapsed(), q = text(st);
        await wait(3000);
        if (ctx.clock.elapsed() !== at && !ctx.finished) bad(`the clock ran on during the lesson (${Math.round(ctx.clock.elapsed() - at)} ms)`);
        if (!vis(document.getElementById("g-continue"))) bad("the lesson went away by itself");
        notes.lessons = (notes.lessons || 0) + 1; GT.log = []; NP.gave = null;
        NP.tap(cont); since = Date.now(); after = "Continue";
        await wait(100); if (vis(document.getElementById("g-continue")) && !ctx.finished && document.getElementById("g-continue") === cont) bad("Continue did nothing");
        continue;
      }
      // what the rank changes
      if (!ctx.busy && ctx.started) {
        check(g, st, notes);
        if ([...st.querySelectorAll("input.german-input")].some(vis)) notes.typedSeen = true;
        if (st.querySelector(".m-tile.hidden-face")) notes.memory = true;
        if (st.querySelector(".r-drop.rev")) notes.reversed = true;
        if (st.querySelector("#bz-say")) notes.spoken = true;
        if (id === "scramble" && st.querySelector(".sc-tile")) notes.decoys = Math.max(notes.decoys || 0, st.querySelectorAll(".sc-tile").length - st.querySelectorAll(".sc-slot").length);
        if (id === "builder") { const it = NP.tiles.get(text(st.querySelector(".sb-trans"))); if (it) notes.decoys = Math.max(notes.decoys || 0, st.querySelectorAll("#sb-bank .sb-tile").length - it.length); }
        if (id === "typerush") { const h = document.getElementById("tr-hint"); if (h && text(h)) notes.hint = true; }
        const s = document.getElementById("g-score"); if (s) score = +s.textContent.replace(/\D/g, "");
      }
      // (games that end on lost lives alone: after enough answers, no more right ones)
      const want = given > 60 && (id === "rain" || id === "boss") ? false : acc === 1 ? true : given === 0 ? true : given === 1 ? false : Math.random() < acc;
      const q = text(st.querySelector(".g-q-word, #gd-noun, #tf-top, #r-prompt, #tr-prompt, #tm-prompt")).slice(0, 40);
      // a new question is read first — now and then for so long that a hint comes
      if (!ctx.busy && q && q !== shown && id !== "rain") { shown = q; since = Date.now(); await wait(acc < 1 && given % 4 === 3 ? 5500 : 600); since = Date.now(); continue; }
      NP.slips = acc < 1 && given > 2 ? 0.12 : 0;
      let r;
      try { r = NP.game(want); } catch (e) { bad("player: " + e.message); r = { ms: 300 }; }
      if (NP.gave !== null) {
        pending = { gave: NP.gave, t: Date.now(), q }; given++; since = Date.now();
        if (NP.gave === true) notes.given.right++; else if (NP.gave === false) notes.given.wrong++; else notes.given.almost = (notes.given.almost || 0) + 1;
      } else if (!r.idle) since = Date.now();
      await wait(r.idle ? 100 : Math.min(r.ms, NP.gave !== null ? 200 : 300));
    }
    eye.disconnect();
    await wait(1200);
    if (cheers < GT.counts.right) bad(`${GT.counts.right} answers got points, ${cheers} of them a right sound`);
    if (NP.noAns) bad(`${NP.noAns}× no answer known`);
    const res = document.querySelector(".g-results"), resText = res ? look(res) : "", end = GT.ends.at(-1);
    return { notes, problems: [...GT.problems], secs: Math.round((Date.now() - t0) / 1000), end, res: resText, counts: GT.counts, score, rankNow: gameRankOf(id) };
  };
  GT.reset = () => { quitAllGames(); gameRun = null; GT.problems = new Set(); };
  GT.start = async plan => { // the start card, the countdown
    NP.plan = plan || {};
    for (let i = 0; i < 60 && !(activeGame && activeGame.ctx.started); i++) { if (vis(document.getElementById("g-go"))) { await wait(450); NP.game(true); } await wait(150); }
    NP.plan = {};
    if (GT.problems.size) return [...GT.problems].join(" · ");
    return activeGame && activeGame.ctx.started ? "ok" : "not started";
  };
  GT.menu = async (id, plan) => { // the menu → its tile → the start card
    GT.reset(); openGamesHub(); await wait(200);
    const tile = document.querySelector(`.g-card-tile[onclick*="'${id}'"]`);
    if (!tile) return "no tile";
    if (tile.classList.contains("off")) {
      // 🎰 Conjugation Slots in French: its cards all belong to the verb track now, so a learner can't open it
      // (Jan 2027) — played with every word, as the twists are. Any other game closed to this learner is a fault.
      if (!plan || !(IS_FRENCH_APP && id === "conj")) return "off: " + tile.title;
      launchGame(id, { pool: GT.everyWord.slice(), size: "full", rank: plan.rank, twist: "" }); return GT.start();
    }
    NP.tap(tile); await wait(250);
    return GT.start(plan);
  };
  GT.setup = (ranks, seen) => {
    GT.reset(); S.games.rank = S.games.rank || {};
    GAMES.forEach(g => { S.games.rank[g.id] = ranks; S.games.rankStars[g.id] = [0, 0, 0, 0, 0]; if (seen) localStorage.setItem("gv_game_intro_" + g.id, "1"); else localStorage.removeItem("gv_game_intro_" + g.id); });
  };
  GT.said = new Set();
  GT.everyWord = ALL_GROUPS.flatMap(g => g.decks.flatMap(d => d.words.map((w, i) => ({ ...w, deckId: d.id, deckName: d.name, idx: i, anki: false }))))
    // (two words with the same English: the player couldn't tell which one is asked)
    .filter((w, i, all) => all.findIndex(x => gamePrompt(x) === gamePrompt(w)) === i);
});

const games = (await page.evaluate(() => GAMES.map(g => ({ id: g.id, twists: g.twists || [], timed: !!g.timed, ranks: g.ranks })))).filter(g => !ONLY.length || ONLY.includes(g.id));

// Plays the round on screen; expect: what it must have been.
async function play(label, acc, expect = {}) {
  const n0 = await page.evaluate(() => GT.ends.length), top0 = await page.evaluate(() => gameRankOf(activeGame.def.id));
  const r = await page.evaluate(acc => GT.play(acc), acc), probs = [...r.problems], { end, notes } = r;
  const ended = await page.evaluate(n => GT.ends.length - n, n0), id = end && end.id;
  if (ended !== 1) probs.push(`${ended} ends of a round logged`);
  if (!r.res && !expect.noResults) probs.push("no results screen");
  if (end) {
    const near = notes.given.almost || 0;
    if (!(Number.isInteger(end.stars) && end.stars >= 0 && end.stars <= 3)) probs.push("stars " + end.stars);
    if (!Number.isFinite(end.score) || end.score < 0) probs.push("score " + end.score);
    if (expect.rank !== undefined && end.rank !== expect.rank) probs.push(`ran at rank ${end.rank}, not ${expect.rank}`);
    if (expect.twist !== undefined && (end.twist || "") !== expect.twist) probs.push(`twist "${end.twist}", not "${expect.twist}"`);
    // what the results say is what was answered
    if (end.ok !== r.counts.right) probs.push(`results: ${end.ok} right, ${r.counts.right} got points`);
    if (acc === 1 && end.bad && id !== "rain") probs.push(`${end.bad} mistakes in a round without one`);
    // ranking up: three stars at the top rank you have, and only then
    const up = end.stars === 3 && end.rank === top0 && end.rank < 4 && !end.twist;
    if (!!end.rankedUp !== up || r.rankNow !== top0 + (up ? 1 : 0)) probs.push(`★${end.stars} at rank ${end.rank} (top ${top0}) → rank ${r.rankNow}${end.rankedUp ? ", said to rank up" : ""}`);
    if (process.env.DEBUG) console.log("   ", JSON.stringify({ id, given: notes.given, counts: r.counts, ok: end.ok, bad: end.bad, score: end.score, hud: r.score, notes: { ...notes, given: undefined } }));
  }
  if (expect.check) probs.push(...expect.check(r));
  if (!notes.given.right && !expect.none) probs.push("nothing answered right");
  if (errors.length > errSeen) probs.push("page error: " + errors.slice(errSeen).map(e => e.split("\n")[0]).join(" | "));
  errSeen = errors.length; answers += notes.given.right + notes.given.wrong + (notes.given.almost || 0);
  report(!probs.length, `${label}: ${notes.given.right} right, ${notes.given.wrong} wrong${notes.given.almost ? `, ${notes.given.almost} almost` : ""} in ${r.secs} s${end ? `, ★${end.stars} ${end.score} pts` : ""}${probs.length ? " — " + [...new Set(probs)].slice(0, 5).join(" · ") : ""}`);
  return r;
}
const started = (label, s) => { if (s !== "ok") report(false, `${label}: ${s}`); return s === "ok"; };

// What each rank must change, where it shows.
const rankCheck = (g, r) => ({ notes, end }) => {
  const p = g.ranks[r], out = [], want = (c, m) => { if (!c) out.push(m); };
  if (g.id === "match") want(!!notes.memory === !!p.memory, p.memory ? "no face-down tiles" : "face-down tiles");
  if (g.id === "rain") want(p.reverse || !notes.reversed, "turned-around words");
  if (g.id === "scramble") want(p.typed || (notes.decoys || 0) <= p.decoys, `${notes.decoys} extra letters, not ${p.decoys}`);
  if (g.id === "builder") want((notes.decoys || 0) <= (p.decoy || 0), `${notes.decoys} extra words, not ${p.decoy || 0}`);
  if (g.id === "typerush") want(!!notes.hint === !!p.hint || !notes.given.wrong, p.hint ? "no hint came" : "a hint at 💎");
  if (g.id === "blitz") want(!p.audio || notes.spoken, "nothing was asked aloud");
  if (notes.options && p.options) want(notes.options <= p.options, `${notes.options} options, not ${p.options}`);
  if (["listen", "plural", "cloze", "cases", "scramble"].includes(g.id)) want(p.typed || !notes.typedSeen, "typing at a rank without it");
  if (p.sudden) want(end && end.bad <= 1, `${end && end.bad} misses — sudden death ends at the first`);
  return out;
};

if (PARTS.includes("menu")) {
  for (const [ranks, seen, label] of [[0, false, "first time"], [0, true, "returning, 🥉"], [2, true, "returning, 🥇 open"]]) {
    await page.evaluate(([r, s]) => GT.setup(r, s), [ranks, seen]);
    const not = [];
    for (const g of games) { const s = await page.evaluate(id => GT.menu(id), g.id); if (s !== "ok" && !s.startsWith("off")) not.push(`${g.id} (${s})`); }
    const today = await page.evaluate(async () => { GT.reset(); openGamesHub(); await GT.wait(200); const b = document.querySelector(".g-today-btn"); if (!b) return "not offered"; NP.tap(b); return GT.start(); });
    report(!not.length && /^(ok|not offered)$/.test(today), `menu, ${label}: ${games.length} tiles start${not.length ? " — not: " + not.join(", ") : ""} · ▶ Play for today ${today}`);
  }
}
if (PARTS.includes("ranks")) for (const g of games) for (const r of one([0, 1, 2, 3, 4])) {
  // (even ranks picked below the top one you have, odd ones at it)
  await page.evaluate(t => GT.setup(t, true), r % 2 ? r : 4);
  const s = await page.evaluate(([id, rank]) => GT.menu(id, { rank, twist: "" }), [g.id, r]);
  if (started(`${g.id} rank ${r}`, s)) await play(`${g.id} rank ${r}`, 0.75, { rank: r, twist: "", check: rankCheck(g, r) });
}
if (PARTS.includes("twists")) for (const g of games) for (const twist of one(g.twists)) {
  await page.evaluate(() => GT.setup(4, true));
  const s = await page.evaluate(async ([id, twist]) => { launchGame(id, { pool: GT.everyWord.slice(), size: "full", twist, rank: 2 }); return GT.start(); }, [g.id, twist]);
  if (!started(`${g.id} 🌀 ${twist}`, s)) continue;
  await play(`${g.id} 🌀 ${twist}`, 0.75, { rank: 2, twist, check: ({ end }) => twist === "sudden" && end && end.bad > 1 ? [`${end.bad} misses — sudden death ends at the first`] : [] });
}
if (PARTS.includes("bonus")) for (const [w, h, name] of [[390, 844, "phone"], ...(REAL ? [] : [[1280, 900, "desktop"]])]) {
  await page.setViewportSize({ width: w, height: h });
  for (const g of games) for (const easy of [true, false]) {
    await page.evaluate(() => GT.setup(2, true));
    const s = await page.evaluate(async ([id, easy]) => {
      if (!GT.pool) { // a session's words, and one verb of every kind with the longest prompts
        if (!vxOn()) vxSwitchOn();
        startPathSession("regular", { noBonus: true });
        const base = uniqWords(pathSession.items.map(x => x.w).filter(Boolean)).filter(w => !w.vx && isMet(w.deckId, w.idx));
        endPathSession(true);
        const vx = vxCatalog().map(vxMakeExercise).filter(Boolean).map(vxWord).sort((a, b) => gamePrompt(b).length - gamePrompt(a).length), kinds = new Map();
        vx.forEach(w => { if (!kinds.has(w.vx.kind)) kinds.set(w.vx.kind, w); });
        GT.verbs = [...kinds.values(), ...vx.slice(0, 4)];
        GT.verbs.forEach(w => GT.vxCues.set(gamePrompt(w).replace(/\s*—.*$/, ""), gamePrompt(w).replace(/\s*___.*$/, "")));
        GT.pool = uniqWords(GT.verbs.concat(base.slice(0, 14))).map(w => ({ ...w, anki: false }));
        GT.words = uniqWords(base).slice(0, 24).map(w => ({ ...w, anki: false }));
      }
      S.games.bonusEasy = easy;
      if (!gameUsableNow(getGame(id))) return "off";
      // (the game that can't do with these: the learner's own words)
      const pool = [GT.pool, GT.words, buildGamePool(S.games.pool), IS_FRENCH_APP && id === "conj" ? GT.everyWord : []].find(p => gameRequirement(getGame(id), p, "bonus").ok);
      if (!pool) return "off: " + gameRequirement(getGame(id), GT.pool, "bonus").reason;
      gameRun = { kind: "surprise", ids: [id], i: 0, summaries: [], pool, size: "bonus", title: "🎁 Bonus", onDone: () => { GT.done = (GT.done || 0) + 1; } };
      launchGame(id, { pool, size: "bonus", twist: "" }); return GT.start();
    }, [g.id, easy]);
    if (!started(`${g.id} 🎁 ${name}`, s)) continue;
    const [goal, time] = await page.evaluate(id => [bonusGoal(id), getGame(id).timed ? bonusTime(id) : 0], g.id), race = ["gender", "blitz", "truefalse", "typerush", "timer"].includes(g.id);
    await play(`${g.id} 🎁 ${easy ? "🐣 easy" : "🏅 rank up"}, ${name}`, 0.8, { rank: easy ? 0 : 2, noResults: true, check: ({ end }) => !end ? [] : [
      ...(easy && end.stars ? [`easy earned ★${end.stars}`] : []), ...(race && end.ok > goal ? [`went on after the goal: ${end.ok} of ${goal}`] : []),
      ...(g.id !== "boss" && g.id !== "rain" && end.ok + end.bad < goal && !(time && end.ms >= time - 500) ? [`over before the goal could be reached: ${end.ok} right, ${end.bad} wrong of ${goal} in ${Math.round(end.ms / 1000)} s`] : []),
      ...(!easy && end.stars !== (end.ok < goal ? 0 : end.bad === 0 ? 3 : end.bad === 1 ? 2 : 1) ? [`★${end.stars} for ${end.ok} of ${goal} with ${end.bad} mistakes`] : [])] });
  }
  await page.setViewportSize({ width: 390, height: 844 });
}
if (PARTS.includes("perfect")) for (const g of games) {
  await page.evaluate(id => { GT.setup(0, true); S.games.rank[id] = 1; S.games.rankStars[id] = [3, 0, 0, 0, 0]; }, g.id);
  const s = await page.evaluate(id => GT.menu(id, { rank: 1, twist: "" }), g.id);
  if (started(`${g.id} perfect`, s)) await play(`${g.id}, not one mistake at 🥈`, 1, { rank: 1, twist: "", check: ({ end, rankNow }) => end && (end.stars !== 3 || rankNow !== 2) ? [`★${end.stars}, now at rank ${rankNow} — a perfect round should earn ★★★ and 🥇`] : [] });
}
if (PARTS.includes("runs")) for (const [label, fn] of [["🎯 Daily Challenge", "startDailyChallenge"], ["🕹️ Arcade Mix", "startArcadeMix"]]) {
  await page.evaluate(() => GT.setup(1, true));
  const total = await page.evaluate(async fn => {
    const d = S.games.daily; d.date = ""; d.completedDates = (d.completedDates || []).filter(x => x !== todayISO()); openGamesHub(); await GT.wait(200);
    const b = document.querySelector(`button[onclick='${fn}()']`); if (!b || b.disabled) return 0; NP.tap(b); return gameRun ? gameRun.ids.length : 0;
  }, fn);
  let rounds = 0;
  while (rounds < Math.min(8, total)) {
    const s = await page.evaluate(() => GT.start()); if (s !== "ok") { report(false, `${label} round ${rounds + 1}: ${s}`); break; }
    await play(`${label} round ${rounds + 1}/${total}: ${await page.evaluate(() => activeGame.def.id)}`, 0.75);
    rounds++;
    if (!(await page.evaluate(async () => { const b = document.getElementById("g-next"); if (!b) return false; const last = /Back to games/.test(b.textContent); NP.tap(b); await GT.wait(300); return !last; }))) break;
  }
  report(rounds === total && total > 0, `${label}: ${rounds} of ${total} rounds played through`);
}

// (every one recorded: the words, the forms, the sentences)
const said = await page.evaluate(async () => { AUDIO.manifest = await (await fetch(_audioUrl("manifest.json"))).json(); const all = [...GT.said]; return { n: all.length, man: !!AUDIO.manifest, miss: all.filter(t => !audioFind(t) && !GT.ear.has(t)) }; });
report(said.man && !said.miss.length, `said aloud: ${said.n} texts, ${said.miss.length} without a recording${said.miss.length ? ": " + said.miss.slice(0, 8).join(" | ") : ""}`);
await page.evaluate(() => GT.reset());
errors.slice(errSeen).forEach(e => report(false, "page error: " + e.slice(0, 300)));
await browser.close();
console.log(`games (${APP}${ONLY.length ? " " + ONLY.join(" ") : ""}): ${passed} rounds passed, ${failed} failed, ${answers} answers`);
process.exit(failed || !passed ? 1 : 0);
