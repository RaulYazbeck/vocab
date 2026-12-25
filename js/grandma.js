// ── 👵 GRANDMA MODE: ITS SCREENS ──────────────
// The whole app for someone who doesn't want to learn an app: five tabs —
// Today · Games · Lessons · Journey · Settings — each one plain page with
// one obvious thing to do. The same in both apps.
//
// Rules for everything here:
//   • nothing to decode: no stars, ranks, badges, XP, quests, chests or
//     percentages; a number always says what it counts
//   • one big button a screen, and it is the next thing to do
//   • nothing pops up by itself (rewardToast in feedback.js stays silent)
//   • nothing is lost: words, quests, streak and achievements are recorded
//     as always, so the full app has them when this mode is switched off
//
// The engines are the app's own (a Today session, the games, the course):
// the usual screens hand over to these ones when the mode is on —
// renderHome, renderGamesHub, renderCourse, renderCourseSection,
// renderJourney, renderSettingsPanel, renderPathSummary, renderGameResults.

const GM_TABS = [
  { id: "today", icon: "☀️", label: () => "Today" },
  { id: "games", icon: "🎮", label: () => "Games" },
  { id: "course", icon: "📖", label: () => cxT("Lessons"), show: () => navCourse() },
  { id: "journey", icon: "🗺️", label: () => "Journey" },
  { id: "settings", icon: "⚙️", label: () => "Settings" },
];
const GM_LANG = IS_FRENCH_APP ? "French" : "German";

function gmScreen(nav, html, opts = {}) {
  showGameScreen();
  document.getElementById("main-screen").style.paddingBottom = "";
  document.getElementById("main-screen").innerHTML = `<div class="screen gm-screen" data-nav="${nav}" ${opts.root ? "data-root" : ""}>
    <div class="screen-top"><div class="screen-label">${opts.title}</div>${opts.back ? `<button class="back-btn" onclick="${opts.back}">← ${cxT("Back")}</button>` : backBtnHtml()}</div>
    ${html}</div>`;
  if (!opts.keep) scrollPageTop();
}
function gmBarHtml(n, of, cls = "") {
  return `<div class="gm-bar ${cls}" aria-hidden="true"><i style="width:${of ? Math.max(n ? 3 : 0, Math.min(100, Math.round(n / of * 100))) : 0}%"></i></div>`;
}
// A row to tap: a picture, a name, one line under it.
function gmRowHtml(o) {
  return `<button class="gm-row ${o.cls || ""}" onclick="${o.go}">
    <span class="gm-row-i" aria-hidden="true">${o.icon}</span>
    <span class="gm-row-t"><b>${o.name}</b>${o.sub ? `<small>${o.sub}</small>` : ""}${o.bar || ""}</span>
    <span class="set-chev" aria-hidden="true">›</span></button>`;
}

// ── ☀️ TODAY ──────────────────────────────────
// One goal a day, one button. (With a finish date the goal is the day's
// plan, as everywhere else — getDailyGoal.)
const GM_LEN = { quick: { name: "Short", min: 5 }, regular: { name: "Medium", min: 10 }, long: { name: "Long", min: 20 } };
function gmLen() { return GM_LEN[S.path.sessionLen] ? S.path.sessionLen : "regular"; }
function gmGoalDone() { return goalProgress() >= getDailyGoal() || (S.goalDates || []).includes(todayISO()); }
function gmStart() {
  // Nothing left to ask today: the same button brings practice.
  startPathSession(gmLen(), pathOwed(true).total === 0 ? { practice: true } : {});
}
// Monday to Sunday: a tick for every day practised.
function gmWeekHtml() {
  const today = todayISO(), mon = addDays(today, -((new Date(today + "T12:00").getDay() + 6) % 7));
  const Q = S.quests || {}, days = new Set([...(Q.qdays || []), ...(Q.kept || []), ...(S.goalDates || [])]);
  const row = ["M", "T", "W", "T", "F", "S", "S"].map((l, i) => { const d = addDays(mon, i), on = days.has(d);
    return `<span class="gm-day ${on ? "on" : ""} ${d === today ? "now" : ""}"><small>${l}</small><i>${on ? "✓" : ""}</i></span>`; });
  const n = [0, 1, 2, 3, 4, 5, 6].filter(i => days.has(addDays(mon, i))).length;
  return `<div class="gm-week" role="img" aria-label="You practised ${n} day${n === 1 ? "" : "s"} this week"><div class="gm-week-t">This week</div><div class="gm-days">${row.join("")}</div></div>`;
}
function renderGrandmaHome(home) {
  const goal = getDailyGoal(), got = Math.min(goalProgress(), goal), done = gmGoalDone();
  const met = pathTodaySummary().scan.met, first = !met && !got; // (it also settles new words after days away)
  const top = first
    ? `<div class="gm-hello"><div class="gm-big">👋 Welcome!</div><p>Tap <b>Start</b>. You'll see a few new ${GM_LANG} words, then easy questions about them. That's all there is to it.</p></div>`
    : done
      ? `<div class="gm-hello"><div class="gm-tick" aria-hidden="true">✓</div><div class="gm-big">Done for today</div><p>Well done! See you tomorrow.</p></div>`
      : `<div class="gm-goal"><div class="gm-big"><b>${got}</b> of ${goal}</div><p>right answers today</p>${gmBarHtml(got, goal, "big")}</div>`;
  home.innerHTML = `
    <div class="today-card gm-card" id="today-card">
      ${top}
      <button class="tc-start gm-start ${done ? "calm" : ""}" onclick="gmStart()">${done ? "Practise more ▶" : got ? "Keep going ▶" : "Start ▶"}</button>
      <div class="gm-under">about ${GM_LEN[gmLen()].min} minutes</div>
      ${typeof placeHintHtml === "function" ? placeHintHtml() : ""}
      ${first ? "" : gmWeekHtml()}
    </div>`;
}

// ── A TODAY SESSION: ITS WORDS ────────────────
// What a card asks, in full.
function gmAskLabel(w) {
  const art = IS_FRENCH_APP ? "le or la" : "der, die or das";
  return `How do you say this in ${GM_LANG}?${typeof nounParts === "function" && nounParts(w) && !w.vx ? `<span>(with ${art})</span>` : ""}`;
}
// A verb card's tense, in plain words next to its name.
const GM_TENSE = IS_FRENCH_APP
  ? { pr: "ahora", im: "antes, solía", fu: "más adelante", co: "sería, haría…", fp: "voy a…", pc: "ya pasó", pq: "había hecho…", cp: "habría hecho…", sj: "que haga…", ip: "da una orden", ge: "haciendo…", pv: "es hecho", vd: "acabo de…", pp: "hecho", fa: "habré hecho…", sp: "que haya hecho…" }
  : { pr: "now", pt: "in the past", pf: "in the past, with haben or sein", pq: "had done", fu: "later, will", im: "telling someone to do it", k2: "would", k2p: "would have", pv: "is done" };
function gmTenseHtml(t) { return grandmaOn() && GM_TENSE[t] ? `<div class="gm-tense">${GM_TENSE[t]}</div>` : ""; }
// The card's hint without its grammar words ("noun + article", "verb
// regular · … · hat …"): what's left tells two meanings apart, so it stays.
// A participle's hint says which form is asked, so it's put in plain words.
const GM_HINT_WORDS = new RegExp("^(" + ("noun nouns article plural no unchanged only usually adjective adjectives adverb verb verbs regular irregular mixed separable inseparable reflexive modal not is are and an a " +
  "number ordinal cardinal preposition conjunction connector pronoun personal possessive question 1st 2nd 3rd sg pl informal formal person phrase expression umlaut abbreviation colloquial declension declines like add outside the takes governs " +
  "hat haben ist sein sich nominativ akkusativ dativ genitiv i ii n add -n " +
  "sustantivo adjetivo adverbio temporal verbo verbal locución colocación regular irregular reflexivo pronominal número conjunción preposición pronombre interrogativo persona personal posesivo masculino femenino expresión " +
  "les la le nous vous ils être avoir como finir con sin artículo indicativo infinitivo subjonctif mayúscula de se").split(" ").join("|") + ")$", "i");
function gmHintHtml(w) {
  const t = askHintText(w).trim();
  if (/^Partizip II\b/.test(t)) return "as in “I have …”";
  if (/^participio de\b/.test(t)) return "como en «he …»";
  return !t || t.split(/[\s+,;·—–().:/…'’-]+/).filter(Boolean).every(x => GM_HINT_WORDS.test(x)) ? "" : askHintHtml(w);
}
function renderGmRepairOffer(list) {
  const n = list.length;
  document.getElementById("p-card").innerHTML = `
    <div class="p-bonus p-repair"><div class="p-bonus-icon">🔁</div>
      <div class="p-bonus-title">Try ${n === 1 ? "one word" : `${n} words`} again?</div>
      <div class="p-bonus-sub">${n === 1 ? "The one that was tricky." : "The ones that were tricky."} It helps you remember.</div></div>`;
}
// The end of a session. s: the session (ended), abandoned: left early.
function renderGmSummary(s, abandoned) {
  const right = s.stats.correct, all = s.stats.answered, met = s.met.filter(w => w && !w.vx).length;
  const goal = getDailyGoal(), got = Math.min(goalProgress(), goal), done = gmGoalDone();
  const justNow = done && !s.goalWas;
  if (justNow) confettiBurst(50);
  if (!abandoned && all) playAchievement();
  const missed = s.missed.filter(w => !w.vx);
  gmResult({
    icon: justNow ? "🎉" : "👏",
    title: justNow ? "Done for today!" : all && right / all >= 0.6 ? "Well done!" : "Good practice!",
    sub: `${all ? `${right} of ${all} right` : ""}${met ? `${all ? "<br>" : ""}${met} new word${met === 1 ? "" : "s"} learned` : ""}`,
    extra: done ? "" : `<div class="gm-goal small"><p><b>${got}</b> of ${goal} right answers today</p>${gmBarHtml(got, goal, "big")}</div>`,
    missed,
    acts: done ? [["Done ✓", "backToMenu()"], ["Practise more", "gmStart()"]] : [["Keep going ▶", "gmStart()"], ["Stop for now", "backToMenu()"]],
  });
}
// One end screen for sessions and games.
function gmResult(o) {
  showGameScreen();
  document.getElementById("main-screen").innerHTML = `<div class="screen gm-screen gm-end"><div class="result-screen g-results">
    <div class="result-emoji">${o.icon}</div>
    <div class="result-title">${o.title}</div>
    ${o.sub ? `<div class="gm-end-sub">${o.sub}</div>` : ""}
    ${o.extra || ""}
    <div class="g-result-actions gm-acts">${o.acts.map((a, i) => `<button class="${i ? "g-sec-btn" : "g-big-btn"}" id="gm-act${i}">${a[0]}</button>`).join("")}</div>
    ${o.missed && o.missed.length ? missedListHtml(o.missed, "Words to look at again") : ""}
  </div></div>`;
  window.scrollTo({ top: 0, behavior: "instant" });
  // (held a moment: the tap that ended the round must not press them)
  o.acts.forEach((a, i) => { const b = document.getElementById("gm-act" + i), run = () => (typeof a[1] === "function" ? a[1]() : new Function(a[1])());
    if (!i) armOverlayButton(b, run); else { const at = performance.now(); b.onclick = () => { if (performance.now() - at > OVERLAY_GUARD_MS) run(); }; } });
}
// Start pressed and really nothing to ask (new words switched off, all met).
function renderGmNothing() {
  const t = pathTodaySummary(), more = t.frontier && !t.newLeft && t.reason !== "autopaused";
  gmResult({ icon: "✓", title: "All done for now", sub: "There's nothing left to practise today.",
    acts: more ? [[`Learn ${PATH.EXTRA_NEW} more words ▶`, "pathStartExtra()"], ["Done", "backToMenu()"]] : [["Done", "backToMenu()"], ["Play a game", "openGamesHub(null)"]] });
}

// ── 🎮 GAMES ──────────────────────────────────
// Six calm ones as big pictures on one screen: no clock, no stars, a set
// number of questions. The others are one tap further; those with a clock
// are apart.
const GM_CALM = ["match", "listen", "truefalse", "gender", "cloze", "builder"];
const GM_ROUND = 12; // questions a calm round of True or False / Der · Die · Das
const GM_LINE = {
  match: "Match each word with its meaning",
  listen: "Listen, then pick what it means",
  truefalse: "Is this the right meaning?",
  gender: IS_FRENCH_APP ? "Is it le or la?" : "Is it der, die or das?",
  cloze: "Pick the word that is missing",
  builder: "Put the words in the right order",
  plural: IS_FRENCH_APP ? "Pick the right form of the word" : "One cat, two…? Pick the right one",
  cases: IS_FRENCH_APP ? "Pick the right little word: le, du, des…" : "Pick the right little word: der, den or dem",
  thread: "Tap everything that fits the verb",
  timeline: "Is it past, present or future?",
  scramble: "Put the letters in the right order",
  conj: "Find the right form of the verb",
  blitz: "Pick the meaning, quickly",
  rain: "Tap the right word before it lands",
  typerush: "Type as many words as you can",
  timer: "Type each word before time runs out",
};
function gmCalm(id) { return grandmaOn() && GM_CALM.includes(id); }
function gmGameLine(def) { return GM_LINE[def.id] || (typeof def.howTo === "function" ? def.howTo() : def.howTo)[0]; }
// Their names here: what you do, not a brand.
const GM_NAME = {
  match: "Match pairs", listen: "Listen", truefalse: "Right or wrong?", gender: IS_FRENCH_APP ? "le or la?" : "der, die, das?",
  cloze: "Missing word", builder: "Word order", plural: IS_FRENCH_APP ? "Word forms" : "One and many", cases: IS_FRENCH_APP ? "le, du, des?" : "der, den, dem?",
  thread: "Verb puzzle", timeline: "Past or future?", scramble: "Mixed letters", conj: "Verb forms", blitz: "Quick pick", rain: "Falling words", typerush: "Fast typing", timer: "Beat the clock",
};
// A tile's picture is the game itself, tiny: nothing to read about it.
// gmPic(the question on top, ...its answers below); "↔" and "→" stay bare.
const GM_GAP = "<u></u>";
function gmPic(q, ...chips) {
  const cls = { "✗": "n", "✓": "y", der: "m", die: "f", das: "s", le: "m", la: "f" };
  return `${q ? `<b>${q}</b>` : ""}${chips.length ? `<span class="${chips.length > 2 ? "tight" : ""}">${chips.map(c => /^[↔→]$/.test(c) ? c : `<i class="${cls[c] || ""}">${c}</i>`).join("")}</span>` : ""}`;
}
const gmBig = x => `<em>${x}</em>`;
const GM_PIC = {
  listen: gmBig("🔊"), typerush: gmBig("⌨️"),
  ...(IS_FRENCH_APP ? {
    match: gmPic("", "chat", "↔", "gato"), truefalse: gmPic("chat = gato", "✗", "✓"), gender: gmPic("maison", "le", "la"),
    cloze: gmPic(`Je bois du ${GM_GAP}`), builder: gmPic("", "du thé", "je", "bois"), cases: gmPic(`${GM_GAP} pain`, "du", "des"),
    plural: gmPic("beau → belle"), thread: gmPic("nous…", "allons", "vont"), timeline: gmPic("il ira", "◀", "▶"), scramble: gmPic("", "t", "a", "h", "c"),
    conj: gmPic("je + être", "suis"), blitz: gmPic("gato", "chat", "chien"), rain: gmPic("agua", "eau", "pain"), timer: gmPic(`c h a ${GM_GAP}`),
  } : {
    match: gmPic("", "Hund", "↔", "dog"), truefalse: gmPic("Katze = cat", "✗", "✓"), gender: gmPic("Haus", "der", "die", "das"),
    cloze: gmPic(`Ich trinke ${GM_GAP}`), builder: gmPic("", "Tee", "ich", "trinke"), cases: gmPic(`mit ${GM_GAP} Hund`, "den", "dem"),
    plural: gmPic("Katze → Katzen"), thread: gmPic("wir…", "gehen", "geht"), timeline: gmPic("er kam", "◀", "▶"), scramble: gmPic("", "u", "H", "d", "n"),
    conj: gmPic("ich + sein", "bin"), blitz: gmPic("cat", "Katze", "Hund"), rain: gmPic("tea", "Tee", "Brot"), timer: gmPic(`H u n ${GM_GAP}`),
  }),
};
const GM_HUE = { match: 265, listen: 172, truefalse: 145, gender: 335, cloze: 40, builder: 18, plural: 210, cases: 300, thread: 245, timeline: 190, scramble: 28, conj: 350, blitz: 48, rain: 205, typerush: 120, timer: 0 };
function gmTileHtml(g, pool) {
  const ok = gameRequirement(g, pool, "full").ok;
  return `<button class="gm-tile" style="--h:${GM_HUE[g.id] || 200}" ${ok ? `onclick="gmPlay('${g.id}')"` : "disabled"} aria-label="${escapeHtml(gameName(g))}. ${ok ? escapeHtml(gmGameLine(g)) : "Learn a few more words first"}">
    <span class="gm-pic" aria-hidden="true">${GM_PIC[g.id] || gmBig(g.icon)}</span>
    <span class="gm-tile-n">${escapeHtml(gameName(g))}</span>${ok ? "" : `<small>Learn more words first</small>`}</button>`;
}
function gmGameLists() {
  const list = ids => ids.map(getGame).filter(g => g && !gameHiddenNow(g));
  return { calm: list(GM_CALM), rest: list(GAMES.map(g => g.id).filter(id => id !== "boss" && !GM_CALM.includes(id))) };
}
const gmTiles = (list, pool) => `<div class="gm-tiles">${list.map(g => gmTileHtml(g, pool)).join("")}</div>`;
let _gmMore = false; // (a game from "More games" comes back there)
function renderGmGames(more = _gmMore) {
  _gmMore = false;
  const pool = buildGamePool(null), { calm, rest: all } = gmGameLists();
  const rest = all.filter(g => gameRequirement(g, pool, "full").ok); // (a game that can't be played yet: only the six say so)
  if (!calm.some(g => gameRequirement(g, pool, "full").ok)) {
    gmScreen("games", `<div class="gm-empty"><div class="gm-empty-i">🌱</div><div class="gm-big">First, a few words</div>
      <p>The games use the words you have learned. Do one practice, then come back and play.</p>
      <button class="tc-start gm-start" onclick="gmStart()">Start ▶</button></div>`, { root: true, title: "🎮 Games" });
    return;
  }
  if (more) {
    const slow = rest.filter(g => !g.timed), fast = rest.filter(g => g.timed);
    gmScreen("games", `${gmTiles(slow, pool)}${fast.length ? `<div class="gm-h">⏱ Quick ones, with a clock</div>${gmTiles(fast, pool)}` : ""}`, { title: "More games", back: "renderGmGames(false)" });
    return;
  }
  gmScreen("games", `${gmTiles(calm, pool)}${rest.length ? `<button class="gm-more" onclick="renderGmGames(true)">More games ›</button>` : ""}`, { root: true, title: "🎮 Pick a game" });
}
function gmPlay(id) {
  const g = getGame(id), pool = buildGamePool(null);
  if (!g || !gameRequirement(g, pool, "full").ok) return;
  const go = () => { _gmMore = !GM_CALM.includes(id); S.games.lastGameId = id; launchGame(id, { pool }); };
  if (gameUsableNow(g)) { go(); return; }
  appConfirm({ title: "Turn the sound on?", body: "This game reads words aloud.", ok: "Turn it on", cancel: "Not now" }).then(yes => {
    if (!yes) return;
    if (!SOUND.tts) setSoundPref("sound", true);
    if (quietActive()) toggleQuiet();
    if (gameUsableNow(g)) go(); else { appConfirm({ title: "No sound here", body: "This device can't read words aloud.", ok: "OK", cancel: "Back" }); }
  });
}
// A game from "More games": what to do, then Start (the clock waits).
function showGmStart(ctx, onGo) {
  const d = ctx.def;
  const o = overlay(`<div class="g-card"><div class="g-card-icon">${d.icon}</div><div class="g-card-title">${escapeHtml(gameName(d))}</div>
    <div class="gm-end-sub">${escapeHtml(gmGameLine(d))}</div>
    <button class="g-big-btn" id="g-go">Start ▶</button><button class="g-link-btn" onclick="quitGame()">← Back</button></div>`);
  if (o) armOverlayButton(o.querySelector("#g-go"), () => { overlay(""); onGo(); });
}
function renderGmGameEnd(sum, ctx) {
  const { def, result } = sum, ok = result.correct || 0, bad = result.wrong || 0, all = ok + bad;
  playAchievement();
  gmResult({
    icon: def.icon, title: all && ok / all >= 0.6 ? "Well done!" : "Good practice!",
    sub: def.id === "match" ? `${ok} pair${ok === 1 ? "" : "s"} found` : `${ok} of ${all} right`,
    missed: result.missed,
    acts: [["Play again", () => launchGame(def.id, { pool: ctx.pool })], ["Done", "openGamesHub()"]],
  });
}

// ── 📖 LESSONS ────────────────────────────────
// The grammar course as a list: the next lesson with a Start button, then
// the parts. A lesson is: read a short page, answer its questions,
// practise. (Strings through cxT: Spanish in the French app.)
function gmLessons(stage) { return CX.sections.filter(s => (stage === undefined || s.stage === stage) && cxLessonBuilt(s)); }
// What a lesson still asks, in order: { k: "page" | "verb" | "practice" | "check", id }, or null: it's done.
function gmLessonNext(s) {
  if (!s || cxSecDone(s.id)) return null;
  if (cxIsVerb(s)) { const id = s.verb.find(v => !vxSheetPassed(v)); return id ? { k: "verb", id } : null; }
  if (s.checkpoint) return cxCheckpointReady(s) ? { k: "check" } : null;
  const id = s.sheets.find(x => !cxSheetPassed(x));
  return id ? { k: "page", id } : { k: "practice" };
}
function gmLessonGo(id) {
  const s = cxSection(id), n = gmLessonNext(s);
  if (!n) { renderGmLesson(id); return; }
  if (n.k === "verb") { window._cxSec = id; renderGrammarSheet(n.id); }
  else if (n.k === "page") renderCourseSheet(n.id);
  else if (n.k === "check") renderCourseDrill(id, null, "checkpoint");
  else if (cxDrillOwed(id)) renderLessonDrill(id);
  else renderCourseDrill(id);
}
function gmLessonRead(sec, sheet) { if (cxSheet(sheet)) renderCourseSheet(sheet); else { window._cxSec = sec; renderGrammarSheet(sheet); } }
function gmPartToggle(id) { window._cxOpenPart = window._cxOpenPart === id ? null : id; renderGmLessons(true); }
function renderGmLessons(keep) {
  if (typeof gsClose === "function") gsClose();
  cxClose(); migrateCourse();
  window._cxFrom = true; window._cxSec = null; window._cxChap = null; window._cxUnitFrom = null;
  const next = cxNextSections(1)[0], began = next && cxLessonStarted(next);
  const card = next ? `<div class="gm-next"><div class="gm-next-k">${cxT(began ? "Go on with this lesson" : "Next lesson")}</div>
      <div class="gm-next-t">${escapeHtml(next.title)}</div>
      <button class="tc-start gm-start" onclick="gmLessonGo('${next.id}')">${cxT(began ? "Keep going ▶" : "Start ▶")}</button></div>`
    : `<div class="gm-hello"><div class="gm-tick" aria-hidden="true">✓</div><div class="gm-big">${cxT("Every lesson done")}</div></div>`;
  const parts = CX.stages.map(st => {
    const L = gmLessons(st.id); if (!L.length) return "";
    const n = L.filter(s => cxSecDone(s.id)).length, open = window._cxOpenPart === st.id;
    return `<div class="gm-part">${`<button class="gm-row" aria-expanded="${open}" onclick="gmPartToggle(${st.id})"><span class="gm-row-i sign" aria-hidden="true">${escapeHtml(st.sign)}</span>
        <span class="gm-row-t"><b>${escapeHtml(st.name)}</b><small>${n === L.length ? `✓ ${cxT("All done")}` : cxT("{0} of {1} lessons done", n, L.length)}</small></span><span class="set-chev ${open ? "open" : ""}" aria-hidden="true">›</span></button>`}
      ${open ? `<div class="gm-lessons">${L.map((s, i) => { const done = cxSecDone(s.id);
        return `<button class="gm-lesson ${done ? "done" : s === next ? "next" : ""}" onclick="renderGmLesson('${s.id}')"><span class="gm-num">${done ? "✓" : i + 1}</span><span>${escapeHtml(s.title)}</span></button>`; }).join("")}</div>` : ""}</div>`;
  }).join("");
  gmScreen("course", `${card}<div class="gm-h">${cxT("All lessons")}</div>${parts}`, { root: true, title: `📖 ${cxT("Lessons")}`, keep });
  const el = window._cxScrollPart && document.querySelector(".gm-part .gm-lessons");
  window._cxScrollPart = false;
  if (el) el.parentElement.scrollIntoView({ block: "start" });
  if (typeof logScreen === "function") logScreen("course");
}
// One lesson: its steps, and the button that does the next one.
function renderGmLesson(id) {
  const s = cxSection(id);
  if (!s) return renderGmLessons();
  cxClose(); if (typeof gsClose === "function") gsClose();
  migrateCourse();
  window._cxSec = null; window._cxOpenPart = s.stage; window._cxScrollPart = true;
  const done = cxSecDone(id), n = gmLessonNext(s), began = cxLessonStarted(s);
  const sheets = cxIsVerb(s) ? s.verb : s.checkpoint ? [] : s.sheets;
  const read = v => cxIsVerb(s) ? vxSheetPassed(v) : cxSheetPassed(v);
  const title = v => ((cxIsVerb(s) ? vxSheet(v) : cxSheet(v)) || {}).title || "";
  const canPractise = done && !s.checkpoint && (!cxIsVerb(s) || s.sets.some(x => cxSet(x) && !cxSet(x).gen));
  const step = (ok, num, name, sub, go) => `<${go ? `button onclick="${go}"` : "div"} class="gm-step ${ok ? "done" : ""}"><span class="gm-num">${ok ? "✓" : num}</span><span><b>${name}</b><small>${sub}</small></span>${go ? `<span class="set-chev" aria-hidden="true">›</span>` : ""}</${go ? "button" : "div"}>`;
  const many = sheets.length > 1;
  const steps = s.checkpoint
    ? `<p class="gm-say">${cxT(done ? "You've done this one." : n ? "A few questions about everything in this part." : "This comes at the end. Do the other lessons of this part first.")}</p>`
    : `<div class="gm-steps">${sheets.map((v, i) => step(read(v), i + 1, many ? escapeHtml(title(v)) : cxT("Read a short page"), cxT(read(v) ? "Tap to read it again" : many ? "A short page, then a few questions" : "Then answer a few questions"), read(v) ? `gmLessonRead('${id}','${v}')` : "")).join("")}
      ${cxIsVerb(s) ? "" : step(done, sheets.length + 1, cxT("Practise it"), cxT("With short exercises"), "")}</div>`;
  gmScreen("course", `<h2 class="gm-title">${escapeHtml(s.title)}</h2>
    ${done ? `<p class="gm-say ok">✓ ${cxT("You finished this lesson")}</p>` : ""}
    ${steps}
    ${n ? `<button class="tc-start gm-start" onclick="gmLessonGo('${id}')">${cxT(began ? "Keep going ▶" : "Start ▶")}</button>` : ""}
    ${!n && !done ? `<button class="tc-start gm-start" onclick="renderGmLesson('${(cxNextSections(1)[0] || s).id}')">${cxT("Go to the next lesson ▶")}</button>` : ""}
    ${canPractise ? `<button class="tc-start gm-start calm" onclick="renderCourseDrill('${id}')">${cxT("Practise again ▶")}</button>` : ""}`,
    { title: `📖 ${cxT("Lesson")}`, back: "renderGmLessons()" });
}
// After a page's questions, outside Today (grammar-ui.js).
function gmSheetResultHtml(q, r, sec, mode) {
  const s = sec && cxSection(sec), n = r.passed && s ? gmLessonNext(s) : null, path = mode === "path";
  const go = path ? `<button class="g-big-btn" id="gs-done" onclick="gsQuizFinish()">${cxT("Continue ▶")}</button>`
    : r.passed ? `<button class="g-big-btn" onclick="${n ? `gmLessonGo('${sec}')` : s ? `renderGmLesson('${sec}')` : "renderGmLessons()"}">${cxT(!n ? "Done ✓" : n.k === "practice" ? "Now practise it ▶" : "Next page ▶")}</button>`
    : `<button class="g-big-btn" onclick="gsRestart()">${cxT("Read it again")}</button><button class="g-sec-btn" onclick="gsQuizRetake()">${cxT("Try the questions again")}</button>`;
  return `<div class="gs-result ${r.passed ? "ok" : ""}">
    <div class="gs-result-icon">${r.passed ? "👏" : "📖"}</div>
    <div class="gs-result-title">${cxT(r.passed ? "Well done!" : "Almost!")}</div>
    <div class="gs-result-sub">${cxT("{0} of {1} right", q.firstRight, q.n)}</div>
    ${r.passed ? "" : `<div class="gs-result-note">${cxT(path ? "This page will come back another day." : "Get them all right to finish this page.")}</div>${gsMissedHtml(q)}`}
    <div class="gs-result-act">${go}</div></div>`;
}
// After a lesson's practice (course-ui.js), in Today or from Lessons.
function gmDrillResultHtml(r) {
  const o = r.opts, res = r.result || { right: 0, n: 0 }, path = o.mode === "path", done = !path && o.sec && cxSecDone(o.sec);
  const title = !res.n ? cxT("Nothing to practise here now") : done && o.kind !== "practice" ? cxT("Lesson finished!") : cxT(res.right / res.n >= 0.6 ? "Well done!" : "Good practice!");
  const note = o.kind === "checkpoint" && !res.passed && !cxSecDone(o.sec) ? cxT("A few more right answers and this part is done. Try again whenever you like.") : "";
  return `<div class="gs-result ok"><div class="gs-result-icon">${done ? "🎉" : "👏"}</div><div class="gs-result-title">${title}</div>
    ${res.n ? `<div class="gs-result-sub">${cxT("{0} of {1} right", res.right, res.n)}</div>` : ""}${note ? `<div class="gs-result-note">${note}</div>` : ""}
    <div class="gs-result-act"><button class="g-big-btn" id="cx-done" onclick="cxFinish()">${cxT(path ? "Continue ▶" : "Done ✓")}</button></div></div>`;
}

// ── 🗺️ JOURNEY ────────────────────────────────
// How many words so far; the levels, their topics, their words.
// (Cards the verb track took over are practised as verbs: not counted,
// unless learned before.)
function gmCount(x) { return { met: x.met, total: Math.max(x.met, x.total - ((x.ret || 0) - (x.retMet || 0))) }; }
function renderGmJourney() {
  const scan = pathScan(), G = scan.groups.map(g => ({ g, ...gmCount(g) })).filter(x => x.total);
  const met = G.reduce((n, x) => n + x.met, 0), total = G.reduce((n, x) => n + x.total, 0);
  const here = G.find(x => x.met < x.total);
  const rows = G.map(x => { const full = x.met >= x.total;
    return gmRowHtml({ icon: full ? "✅" : x.g.icon, name: escapeHtml(x.g.name), go: `renderGmLevel('${x.g.id}')`, cls: x === here ? "here" : "",
      sub: `${x === here ? `<em>You are here</em> · ` : ""}${full ? "All learned" : `${x.met.toLocaleString()} of ${x.total.toLocaleString()} words`}`, bar: full ? "" : gmBarHtml(x.met, x.total) }); }).join("");
  gmScreen("journey", `<div class="gm-hello"><div class="gm-big"><b>${met.toLocaleString()}</b> word${met === 1 ? "" : "s"} learned</div>
      <p>${met ? scan.known ? `You know ${scan.known.toLocaleString()} of them really well.` : "Practise them a few times and they stay for good." : "Your first words are waiting in Today."}</p>${gmBarHtml(met, total, "big")}</div>
    <div class="gm-h">Your way, step by step</div><div class="gm-rows">${rows}</div>`, { root: true, title: "🗺️ Journey" });
}
function renderGmLevel(gid) {
  const g = pathScan().groups.find(x => x.id === gid);
  if (!g) return renderGmJourney();
  const rows = g.decks.map(d => ({ d, ...gmCount(d) })).filter(x => x.total).map(x => { const full = x.met >= x.total;
    return gmRowHtml({ icon: full ? "✅" : x.d.icon, name: escapeHtml(x.d.name), go: `renderGmTopic('${x.d.id}')`,
      sub: full ? "All learned" : x.met ? `${x.met} of ${x.total} words` : `${x.total} words, still to come`, bar: x.met && !full ? gmBarHtml(x.met, x.total) : "" }); }).join("");
  gmScreen("journey", `<h2 class="gm-title">${escapeHtml(g.name)}</h2><div class="gm-rows">${rows}</div>`, { title: "🗺️ Journey", back: "renderGmJourney()" });
}
function renderGmTopic(did) {
  const d = getDeck(did);
  if (!d) return renderGmJourney();
  const g = (vocabGroups().find(x => x.decks.some(y => y.id === did)) || {}).id || "";
  const words = d.words.map((w, i) => ({ w, met: !!((S.words[did + "_" + i] || {}).st), gone: typeof vxRetired === "function" && vxRetired(did, i) })).filter(x => x.met || !x.gone);
  const row = x => `<div class="gm-word ${x.met ? "" : "off"}"><span><b>${colorArticleHtml(x.w[WORD_KEY])}</b><small>${escapeHtml(x.w.en)}</small></span>
    ${audioOk() ? `<button class="audio-btn" ${speakBtnAttrs(x.w[WORD_KEY])} aria-label="Listen">🔊</button>` : ""}</div>`;
  const on = words.filter(x => x.met), off = words.filter(x => !x.met);
  gmScreen("journey", `<h2 class="gm-title">${d.icon} ${escapeHtml(d.name)}</h2>
    ${on.length ? `<div class="gm-h">Words you've learned</div><div class="gm-words">${on.map(row).join("")}</div>` : ""}
    ${off.length ? `<div class="gm-h">Still to come</div><div class="gm-words">${off.map(row).join("")}</div>` : ""}`,
    { title: "🗺️ Journey", back: `renderGmLevel('${g}')` });
}

// ── ⚙️ SETTINGS ───────────────────────────────
function gmVoicesHtml() {
  if (typeof audioSupported !== "function" || !AUDIO.ready || !audioSupported()) return "";
  if (!AUDIO.remote) audioRefreshRemote();
  const have = audioInstalledKinds().length > 0;
  if (AUDIO.dl) return `<div class="set-choice"><div class="set-choice-head"><span class="set-icon">⬇️</span><span class="set-label">Getting the voices…</span></div>
    <div class="audio-bar"><i id="audio-bar-fill" style="width:${_audioPct(AUDIO.dl)}%"></i></div></div>`;
  if (have) return audioNeedsRepair() || audioUpdateAvailable() ? setNavHtml("⬇️", "Update the voices", "Some recordings are missing or newer", `audioDownloadWithPill(${_audioKindsJs(audioPrefs().want.length ? audioPrefs().want : audioInstalledKinds())})`) : "";
  if (!AUDIO.remote) return "";
  return setNavHtml("⬇️", "Get better voices", `Real recordings instead of the robot voice. Best on Wi-Fi (${audioFmtMB(audioBytes(AUDIO.remote, ["w", "s"]))}).`, "audioDownloadWithPill(['w','s'])");
}
function gmSettingsHtml() {
  const account = settingsAccountName(), len = gmLen(), plan = pathDeadlineOn();
  return `
    ${setChoiceHtml("⏱️", "How long is one practice?", "", Object.keys(GM_LEN).map(k => ({ label: `${GM_LEN[k].name}<small>${GM_LEN[k].min} min</small>`, on: k === len, onclick: `gmSetLen('${k}')` })))}
    ${plan ? "" : setChoiceHtml("🌱", "New words a day", "", PATH.NEW_PER_DAY_OPTIONS.filter(n => n <= 20).map(n => ({ label: n === 0 ? "None" : n, on: S.path.newPerDay === n, onclick: `setPathNewPerDay(${n});renderSettingsPanel()` })))}
    ${setSwitchHtml("🔊", "Sound", "Words are read aloud", SOUND.tts && !quietActive(), "gmToggleSound()")}
    ${gmVoicesHtml()}
    ${setSwitchHtml("🗣️", "Say it, don't type it", "Say the answer out loud, then see if you were right", speakOn(), "toggleSpeakMode()")}
    ${setNavHtml("☁️", account ? "Your account" : "Sign in", account ? `Signed in as ${escapeHtml(account)}. Tap to sign out.` : "Keeps your progress safe", "handleAuth()")}
    ${typeof placeSettingsHtml === "function" ? placeSettingsHtml() : ""}
    <div class="gm-foot">${setSwitchHtml("👵", "Grandma mode", "The simple version of the app", true, "gmLeave()")}</div>`;
}
function gmSettingsLive() { return grandmaOn() && navMainOpen() && !!document.getElementById("gm-settings"); }
function renderGmSettings(keep) {
  gmScreen("settings", `<div id="gm-settings">${gmSettingsHtml()}</div>`, { root: true, title: "⚙️ Settings", keep });
}
function gmSetLen(k) { S.path.sessionLen = k; saveState(); renderSettingsPanel(); }
function gmToggleSound() {
  const on = SOUND.tts && !quietActive();
  if (quietActive()) toggleQuiet();
  if (SOUND.tts === on) setSoundPref("sound", !on);
  renderSettingsPanel();
}
// Off is a whole other app: asked first, and told how to come back.
function gmLeave() {
  appConfirm({ title: "Open the full app?", body: "It has many more buttons. To come back: ☰ › Settings › Modes & games › Grandma mode.", ok: "Open it", cancel: "Stay here", focus: "cancel" })
    .then(yes => { if (yes && grandmaOn()) toggleGrandma(); });
}
