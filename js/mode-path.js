// ── TODAY SESSION (the Path runner) ───────────
// One button, no decisions: the queue comes from buildPathQueue()
// (path.js) and mixes 🩹 repairs, due reviews, new-word rituals, a 💎
// spot check and optional bonus rounds. Drill-first — most items are
// typed recall. Like Drill and Boss Battle it keeps ONE input element
// for the whole session, so the phone keyboard never closes between
// typed items.
//
// Every answer goes through applyCorrect / applyWrong (srs.js), so the
// stage rules live in one place. Voice is optional: a 🎙️ toggle, off by
// default, never offered while muted until tomorrow.

let pathSession = null;
let _pathKeyBound = false;

function startPathSession(lenKey, opts = {}) {
  // (one still open is ended, not left behind uncounted)
  if (pathSession) endPathSession(true);
  if (typeof quitAllGames === "function") quitAllGames();
  _screenFrom = null;
  lenKey = PATH.SESSION_LENGTHS[lenKey] ? lenKey : (S.path.sessionLen || "regular");
  // (✅ Due today sizes itself to what's due, a "+5" round brings its words:
  // the length you picked for Today stays)
  if (opts.focus !== "dues" && !opts.extra) S.path.sessionLen = lenKey;
  // Nothing owed today: any plain start ("Another round" too) is extra
  // practice, as the Today card's button is — a whole session, never the one
  // word an open quest still asks for.
  if (!opts.focus && !opts.extra && !opts.practice && pathOwed(true).total === 0) opts = { ...opts, practice: true };
  const q = buildPathQueue(lenKey, opts);
  const island = document.getElementById("floating-island");
  if (island) island.remove();
  activeMode = "path";
  sessionCorrect = 0; sessionConsecutive = 0;
  showGameScreen();
  if (!q.items.length) {
    // Nothing due and today's new words met: "practise anyway" gets a
    // refresh session on your least recently seen words (a word only
    // moves up if it's due or near enough to its review — see isEarlyOk).
    if (opts.practice && !opts.focus) { startPathSession(lenKey, { focus: "stale", practice: true }); return; }
    renderPathCaughtUp(); return;
  }
  pathSession = {
    lenKey, extra: !!opts.extra, items: q.items, i: -1, budget: q.budget, startedAt: Date.now(), startExp: S.exp,
    stats: { answered: 0, correct: 0, wrong: 0, near: 0 }, moves: new Map(), met: [], repaired: 0,
    locked: 0, flagged: 0, missed: [], reasks: {}, bonusShown: 0, lastBonus: "", answered: false,
    cur: null, shownAt: 0, pendingReverse: null, typedSeen: 0,
    focus: q.focus ? q.focus : "", focusParam: opts.param || "", practice: !!opts.practice,
    ok5: 0, upCount: 0, wotdHit: false, golden: 0, goalWas: goalProgress() >= getDailyGoal(),
  };
  pathMarkActive();
  logEvent("session_start", { kind: "path", len: lenKey, n: q.items.length, nw: q.newWords, focus: q.focus || "", mix: pathQueueMix(q.items), ...(q.shares ? { sh: q.shares } : {}), ...(q.pad ? { pad: q.pad } : {}) });
  logScreen("path");
  renderPathShell();
  bindPathKeys();
  pathNext();
}

// What a queue holds, for the usage log: items by exercise, its Known+
// items, and how many of those have a sentence a cloze could use.
function pathQueueMix(items) {
  try {
    const t = {}; let k = 0, kz = 0;
    items.forEach(it => {
      t[it.t] = (t[it.t] || 0) + 1;
      const ws = it.w && S.words[wordKey(it.w)];
      if (ws && ws.st >= STAGE_KNOWN && !ws.rt && !pathIsDrill(it.w)) { k++; if (clozeTarget(it.w)) kz++; }
    });
    return { t, k, kz };
  } catch (e) { return undefined; }
}

// ── SHELL ─────────────────────────────────────
function renderPathShell() {
  const el = document.getElementById("main-screen");
  el.style.paddingBottom = "";
  // (👵 the 🎙️ only if it was switched on before)
  const voiceAvail = (!grandmaOn() || S.path.voiceInput) && !quietActive() && typeof voiceEngineUsable === "function" && voiceEngineUsable();
  el.innerHTML = `
    <div class="screen path-screen" id="path-screen">
      <div class="p-top">
        <button class="g-hud-btn" onclick="pathQuit()" aria-label="Leave session">✕</button>
        <div class="p-progress" aria-hidden="true"><div class="p-progress-fill" id="p-prog"></div></div>
        <span class="p-count" id="p-count"></span>
        ${voiceAvail ? `<button class="g-hud-btn p-toggle ${S.path.voiceInput ? "on" : ""}" id="p-voice" onclick="pathToggleVoice()" aria-pressed="${!!S.path.voiceInput}" aria-label="Answer by voice (optional)">🎙️</button>` : ""}
      </div>
      ${pathFocusLabel() ? `<div class="p-focus">${pathFocusLabel()}</div>` : ""}
      <div id="p-nudge"></div>
      <div class="p-card" id="p-card"></div>
      <div class="p-typed" id="p-typed" style="display:none">
        <input type="text" class="german-input" id="p-input" placeholder="type the answer…"
          autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"/>
        ${accentBarHtml("p-input")}
        <div class="p-mic" id="p-mic" style="display:none">
          <button class="mic-btn" id="voice-mic-btn" onclick="pathMicTap()">🎤</button>
          <div class="voice-status" id="voice-status"></div>
        </div>
      </div>
      <div class="p-fb" id="p-fb" aria-live="polite"></div>
      <div class="p-actions" id="p-actions"></div>
    </div>`;
  const input = document.getElementById("p-input");
  input.addEventListener("input", () => { if (voiceActive) { cancelListening(); updateMicBtn(); setVoiceStatus("Typing — tap 🎤 to speak instead"); } });
}
function pathFocusLabel() {
  const s = pathSession;
  if (!s || grandmaOn()) return "";
  if (s.practice) return "🧺 Extra practice — nothing is due, but words close to their next review can still move up";
  if (!s.focus) return "";
  const p = s.focusParam;
  const extra = s.focus === "deck" || s.focus === "new" ? (getDeck(p) ? " · " + escapeHtml(getDeck(p).name) : "")
    : s.focus === "level" ? " · " + escapeHtml((ALL_GROUPS.find(g => g.id === p) || {}).name || "")
    : s.focus === "pos" ? " · " + ({ verb: "verbs", noun: "nouns", adj: "adjectives" }[p] || p) : "";
  return `🎯 ${FOCUS_LABELS[s.focus] || "Focus"}${extra}`;
}
function bindPathKeys() {
  if (_pathKeyBound) return;
  _pathKeyBound = true;
  document.addEventListener("keydown", e => {
    if (!pathSession || !document.getElementById("path-screen")) return;
    if (document.getElementById("g-overlay") && document.getElementById("game-screen")) return;
    const it = pathSession.cur;
    if (!it) return;
    // Any open sheet (word editor, confirm, chest…) owns the keyboard.
    if (document.querySelector(".modal-overlay") || document.getElementById("settings-panel").style.display === "block") return;
    // (an Escape that closes the accent picker — ä ö ü — while typing is the picker's)
    if (e.key === "Escape") { if (e.isComposing || e.keyCode === 229) return; e.preventDefault(); pathQuit(); return; }
    // A 📖 lesson: the sheet viewer has its own keys (grammar-ui.js).
    if (it.t === "sheet") { if (typeof gsKey === "function") gsKey(e); return; }
    // A 📖 course card: its sheet viewer or its drill runner (course-ui.js).
    if (it.t === "cx") { if (it.part === "sheet") { if (typeof gsKey === "function") gsKey(e); } else if (typeof cxKey === "function") cxKey(e); return; }
    if (it.t === "repairOffer") {
      // Guarded: the Enter that pressed the last Next must not also start it.
      // A focused button (Later / Repair now) handles its own Enter.
      if (e.key === "Enter" && !(e.target && e.target.tagName === "BUTTON") && Date.now() - pathSession.shownAt > 400) { e.preventDefault(); pathRepair(true); }
      return;
    }
    // A focused, live button handles its own Enter (no double advance);
    // a stale one (an answered option) falls through to Next.
    if (e.key === "Enter" && e.target && e.target.tagName === "BUTTON" && !e.target.disabled && !e.target.closest(".g-options")) return;
    // Say-it cards: Enter / Space = Show · 1 / 2 / 3 = ✗ / ≈ / ✓.
    if (it.said && !pathSession.answered && !(e.target && e.target.tagName === "INPUT")) {
      if ((e.key === "Enter" || e.key === " ") && !it.revealed) { e.preventDefault(); pathSayReveal(); return; }
      if (it.revealed && ["1", "2", "3"].includes(e.key)) { e.preventDefault(); pathSayGrade(e.key === "1" ? false : e.key === "2" ? "near" : true); return; }
      if (e.key === "Enter") { e.preventDefault(); return; }
    }
    // Private override: Shift+Enter ×3 within 1.5s on a wrong typed answer.
    // Swallowed while an override is possible or was just used, so a stray
    // 4th press never advances.
    if (e.key === "Enter" && e.shiftKey && pathSession.answered && (pathSession.undo || pathSession.secretUsed)) {
      e.preventDefault();
      if (pathSession.undo) pathSecretPress(3, 1500);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (it.asking) { if (speakOn()) { const b = document.querySelector("#p-actions .p-main"); if (b) b.click(); } else pathCheckTyped(); }
      else if (it.t === "learn") { if (document.getElementById("p-go")) pathNext(); }
      else if (it.t === "bonus") { if (it.minion) pathMinion(true); else pathBonus(true); }
      // "Same meaning?" is your call — Enter never answers it for you.
      else if (pathSession.pendingReverse !== null) shakeEl(document.getElementById("p-fb"));
      else if (pathSession.answered) pathGo();
      else if (["typed", "spot", "cloze", "reverse"].includes(it.t)) pathCheckTyped();
      return;
    }
    if ((it.t === "choice" || it.t === "listen") && !pathSession.answered) {
      if (e.target && e.target.tagName === "INPUT") return;
      const d = parseInt(e.key, 10);
      if (d >= 1 && d <= (it.opts || []).length) { e.preventDefault(); pathAnswerChoice(d - 1); }
      if (e.key === " " && it.t === "listen") { e.preventDefault(); speak(gameForm(it.w)); }
    }
  });
}
function pathProgress() {
  const s = pathSession;
  // Learn cards, bonus offers and warm-ups aren't questions: a Regular
  // session reads x/30, like the length you picked — and the total never
  // grows. Mistakes wait for the repair round at the end, which has its
  // own count (🩹 x/N).
  const rep = !!s.repairPhase;
  // A 📖 sheet counts its quiz's questions (first tries; a missed one
  // asked again at the end doesn't add) inside that length (path.js
  // pathGrammarFit). A 📖 course card (course-ui.js) counts the questions
  // it asks the same way.
  const q = x => x.t !== "bonus" && x.t !== "learn" && x.t !== "sheet" && x.t !== "cx" && !x.warm && !!x.repair === rep;
  const sheetQ = x => rep ? 0 : x.t === "cx" ? x.qn || 0 : x.t !== "sheet" ? 0 : x.qn || (x.qn = typeof gqSheetSize === "function" && typeof vxSheet === "function" && vxSheet(x.sheet) ? gqSheetSize(vxSheet(x.sheet)) : 0);
  const cur = s.items[s.i], quiz = cur && cur.t === "sheet" && typeof _gs !== "undefined" && _gs && _gs.mode === "path" ? _gs.quiz : null;
  const total = s.items.filter(q).length + s.items.reduce((n, x) => n + sheetQ(x), 0);
  const before = s.items.slice(0, s.i).filter(q).length + s.items.slice(0, s.i).reduce((n, x) => n + sheetQ(x), 0);
  // Within a sheet the count never goes back ("Read it again" starts a
  // new quiz) and stays inside it (its re-asks too).
  const inSheet = cur && cur.t === "sheet" ? (cur.qAt = Math.min(sheetQ(cur), Math.max(cur.qAt || 0, quiz ? quiz.list.slice(0, quiz.i).filter(x => x.first).length : 0)))
    : cur && cur.t === "cx" && !rep ? (cur.qAt = Math.min(sheetQ(cur), Math.max(cur.qAt || 0, typeof cxPartAt === "function" ? cxPartAt(cur) : 0))) : 0;
  const done = before + inSheet;
  const at = cur && (cur.t === "sheet" || cur.t === "cx") && !rep ? Math.min(done + 1, before + sheetQ(cur)) : done + 1;
  const f = document.getElementById("p-prog");
  if (f) { f.style.width = Math.round(done / Math.max(1, total) * 100) + "%"; f.classList.toggle("repair", rep); }
  const c = document.getElementById("p-count");
  if (c) c.textContent = grandmaOn() ? `${Math.min(at, total)} of ${total}` : `${rep ? "🩹 " : ""}${Math.min(at, total)}/${total}`;
}
function pathSetActions(html) { const a = document.getElementById("p-actions"); if (a) a.innerHTML = html; }
function pathShowTyped(show, placeholder = "type the answer…", accents = true) {
  const t = document.getElementById("p-typed"), input = document.getElementById("p-input");
  if (!t || !input) return;
  t.style.display = show ? "" : "none";
  t.classList.remove("say-only");
  t.classList.toggle("no-accents", !accents);
  input.value = ""; input.className = "german-input"; input.disabled = false;
  input.placeholder = placeholder;
  if (show) {
    try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
    if (IS_STANDALONE) requestAnimationFrame(() => { const c = document.getElementById("path-screen"); if (c) c.scrollIntoView({ block: "start", behavior: "instant" }); });
  }
}

// ── FLOW ──────────────────────────────────────
function pathNext() {
  const s = pathSession;
  if (!s) return;
  stopPathVoice();
  s.i++;
  s.answered = false; s.pendingReverse = null; s.undo = null; s.shield = null; s.secretUsed = false; _secretTaps = [];
  const fb = document.getElementById("p-fb"); if (fb) fb.innerHTML = "";
  if (s.i >= s.items.length) {
    const list = s.repairOffered ? [] : pathRepairList();
    if (list.length) { renderPathRepairOffer(list); return; }
    renderPathSummary(false); return;
  }
  const it = s.items[s.i];
  // A spot check / review whose word changed meanwhile (e.g. a re-ask
  // already fixed it) is still fine to show — every answer is valid.
  s.cur = it; s.shownAt = Date.now();
  // (what the card says once answered — its word, a gap's sentence: read ahead)
  if (it.w && typeof audioWarm === "function") { const ex = it.w.examples && it.w.examples[0]; audioWarm([it.w[WORD_KEY], ex && ex[WORD_KEY]]); }
  if (it.golden === undefined) it.golden = !["learn", "bonus"].includes(it.t) && !grandmaOn() && Math.random() < goldenChance();
  pathProgress();
  const card = document.getElementById("p-card");
  if (card) { card.classList.remove("p-swap"); void card.offsetWidth; card.classList.add("p-swap"); card.classList.toggle("golden", !!it.golden); }
  switch (it.t) {
    case "sheet": return renderPathSheet(it);
    case "cx": return renderPathCx(it);
    case "learn": return it.w && it.w.vx ? renderPathVerbLearn(it) : renderPathLearn(it);
    case "choice": case "listen": return renderPathChoice(it);
    case "bonus": return renderPathBonusOffer(it);
    default: return renderPathTyped(it);
  }
}
// Next after an answer — held for a moment after a mistake.
function pathGo() { if (!mistakeHeld("p-fb")) pathNext(); }
function pathWordHeader(w, ws, extra = "") {
  if (grandmaOn()) return ""; // (👵 no deck, badge or steps: just the question)
  const badge = ws && stageOf(ws) ? `${tierBadgeHtml(ws)} ${pipsHtml(ws)}` : `<span class="tier-badge tier-learning">🌱 New</span>`;
  return `<div class="p-meta"><span class="p-deck">${escapeHtml(w.deckName)}</span>${badge}${extra}</div>`;
}

// Learn card: the word is met the moment it's shown.
function renderPathLearn(it) {
  const s = pathSession, w = it.w;
  // (a level the placement test found half known: asked first, taught if need be — placement-ui.js)
  if (!it.asked && typeof placeAsks === "function" && placeAsks(w)) { it.asking = true; return renderPathAsk(it); }
  if (pathMeetWord(w)) { s.met.push(w); addExp(2); }
  pathShowTyped(false);
  document.getElementById("p-card").innerHTML = `
    <div class="p-learn">
      <div class="p-kicker">🌱 New word</div>
      <div class="p-learn-target">${colorArticleHtml(w[WORD_KEY])}</div>
      <div class="p-learn-prompt">${escapeHtml(w.en)}</div>
      ${frGenderNoteHtml(w)}
      ${w.pl ? `<div class="p-learn-hint">plural: ${escapeHtml(w.pl)}</div>` : ""}
      ${w.hint && !(grandmaOn() && !gmHintHtml(w)) ? `<div class="p-learn-hint">${escapeHtml(w.hint)}</div>` : ""}
      ${examplesHtml(w, "first")}
      ${audioOk() ? `<div class="p-learn-say"><button class="audio-btn" ${speakBtnAttrs(w[WORD_KEY])}>🔊 Listen</button>${audioFlagBtnHtml(w[WORD_KEY])}</div>` : ""}
    </div>`;
  pathSetActions(`<button class="g-big-btn p-main" id="p-go" onclick="pathNext()">Got it →</button>`);
  setTimeout(() => { if (pathSession && pathSession.cur === it) speak(w[WORD_KEY]); }, 250);
  saveState();
}

// Choice / listen: recognition. 3 options for fresh / 🌱 words.
function renderPathChoice(it) {
  const w = it.w, ws = getWS(w.deckId, w.idx);
  pathShowTyped(false);
  const fresh = it.fresh || stageOf(ws) <= 1;
  const n = fresh ? 3 : 4;
  const listen = it.t === "listen" && audioOk();
  const rev = !listen && it.rev;
  const text = x => (listen || rev) ? gamePrompt(x) : gameForm(x);
  const pool = pathSession.items.map(x => x.w).filter(x => x && !x.vx); // (never a verb card's line among a word's meanings)
  const opts = shuffle([{ text: text(w), correct: true },
    ...pickDistractors(w, pool, n - 1, gameForm, null, { ear: listen }).map(x => ({ text: text(x), correct: false }))]);
  it.opts = opts;
  document.getElementById("p-card").innerHTML = `
    ${pathWordHeader(w, it.fresh ? null : ws)}
    <div class="g-question">
      <div class="g-q-label">${listen ? "What did you hear?" : rev ? "What does it mean?" : grandmaOn() ? `How do you say this in ${GM_LANG}?` : "Pick the translation"}</div>
      ${listen ? `<button class="l-play" id="p-listen" aria-label="Play again">🔊</button><div class="l-reveal" id="p-reveal"></div>`
        : `<div class="g-q-word ${rev ? "target" : ""}">${rev ? colorArticleHtml(gameForm(w)) : escapeHtml(gamePrompt(w))}</div>`}
    </div>
    ${mcOptionsHtml(opts)}`;
  document.querySelectorAll("#p-card .g-opt").forEach(b => b.onclick = () => pathAnswerChoice(+b.dataset.i));
  if (listen) {
    document.getElementById("p-listen").onclick = () => { speak(gameForm(w)); popEl(document.getElementById("p-listen")); };
    setTimeout(() => { if (pathSession && pathSession.cur === it) speak(gameForm(w)); }, 200);
  }
  pathSetActions(`<button class="dontknow-btn p-wide" onclick="pathAnswerChoice(-1)">${grandmaOn() ? "I don't know" : "? Don't know"}</button>`);
}
function pathAnswerChoice(i) {
  const s = pathSession;
  if (!s || s.answered) return;
  const it = s.cur, w = it.w;
  s.answered = true;
  const ok = i >= 0 && it.opts[i] && it.opts[i].correct;
  if (i >= 0) mcReveal(document.getElementById("p-card"), it.opts, i);
  else mcReveal(document.getElementById("p-card"), it.opts, -1);
  const rev = document.getElementById("p-reveal");
  if (rev) rev.textContent = gameForm(w);
  const ws = getWS(w.deckId, w.idx);
  const from = stageOf(ws);
  pathLogAnswer(it, ok, { typed: false, st: from });
  if (!ok && typeof learnNoteMiss === "function")
    learnNoteMiss(w, i < 0 ? { src: "path:" + it.t, type: "blank" }
      : { src: "path:" + it.t, type: it.t === "listen" ? "listening" : "recognition", given: it.opts[i] && it.opts[i].text });
  if (ok) {
    ws.lastAnsweredAt = Date.now(); ws.correct++; S.totalCorrect++;
    const res = it.fresh || it.warm ? null : srsReview(ws, true, "recognition");
    if (res) { res._w = w; questEvent("srs", res); }
    pathRecordMove(w, from, res);
    s.stats.correct++; sessionCorrect++; sessionConsecutive++;
    if (Date.now() - s.startedAt < 300000) s.ok5++;
    addExp(2); checkDrillMilestone();
    pathGolden(it);
    questEvent("answer", { mode: "path", ok: true, typed: false, st: from, w, ear: it.t === "listen" });
    playSuccess(); haptic("select");
    speak(gameForm(w));
  } else {
    ws.lastAnsweredAt = Date.now(); ws.wrong++; delete ws.fx;
    const res = it.fresh || it.warm ? null : srsReview(ws, false, "recognition");
    if (res) { res._w = w; questEvent("srs", res); }
    pathRecordMove(w, from, res);
    s.stats.wrong++; sessionConsecutive = 0;
    pathMissed(w);
    // A missed first choice comes back as a choice — typing comes after.
    if (it.fresh || it.warm) pathReask(w, 2, "choice");
    questEvent("answer", { mode: "path", ok: false, typed: false, st: from, w });
    playFailure(); haptic("miss");
    speak(gameForm(w));
  }
  s.stats.answered++;
  saveState();
  const fb = document.getElementById("p-fb");
  // (the word plays again on a tap: sayTapAttrs)
  const tapW = `<span${sayTapAttrs(gameForm(w))}>${colorArticleHtml(gameForm(w))}</span>`;
  if (fb) fb.innerHTML = ok ? `<div class="p-ok">✓ ${tapW} — ${escapeHtml(gamePrompt(w))}</div>`
    : `<div class="p-bad">✗ Answer: ${tapW} — ${escapeHtml(gamePrompt(w))}</div>`;
  pathSetActions(`${audioFlagBtnHtml(gameForm(w))}<button class="g-big-btn p-main" id="p-go" onclick="pathGo()">Next →</button>`);
  if (!ok) holdAfterMistake("p-go");
  // Never auto-skip: you always move on yourself (Enter or Next).
  const go = document.getElementById("p-go"); if (go) try { go.focus({ preventScroll: true }); } catch (e) {}
}

function pathKickerHtml(it, ws) {
  if (grandmaOn()) return it.repair || it.second || it.reask ? `<div class="p-kicker">Once more</div>` : "";
  if (it.agree) return `<div class="p-kicker ${it.repair || ws.rp ? "repair" : "flag"}">🔢 ${it.repair ? "Repair round — " : ""}its agreement: you missed it in a game</div>`;
  if (it.plural) return it.watch && !it.repair ? `<div class="p-kicker flag">🔢 Its plural — you've missed it before (${ws.plw || 1} more to go)</div>`
    : `<div class="p-kicker ${it.repair || ws.rp ? "repair" : "flag"}">🔢 ${it.repair ? "Repair round — " : ""}its plural: you missed it${(ws.plm || 0) >= 2 ? " again" : " in a game"}</div>`;
  if (it.repair) return `<div class="p-kicker repair">🩹 Repair round — one more try</div>`;
  if (it.check && ws.pc) return `<div class="p-kicker">🎯 ${cxT("Taken as known from your test. Is it?")}</div>`;
  return it.t === "spot" ? (it.maint ? `<div class="p-kicker spot">💎 Check-in — a locked-in word, ${(ws.mt || 0) ? "a year" : "4 months"} later</div>` : `<div class="p-kicker spot">🔍 Spot check — a 💎 word</div>`)
    : ws.rp ? `<div class="p-kicker repair">🩹 Repair — get it right to keep its badge</div>`
    : it.second ? `<div class="p-kicker">🌱 Once more, from memory</div>`
    : it.reask ? `<div class="p-kicker">↻ Once more</div>`
    : ws.fl ? `<div class="p-kicker flag">⚠️ Quick check</div>`
    : it.practice ? `<div class="p-kicker">🧺 Extra practice</div>` : "";
}
// Typed recall: plain, spot check, sentence (cloze) or reversed.
// With "Speak, don't spell" on, the same items are Say-it cards.
function renderPathTyped(it) {
  if (it.w && it.w.vx) return renderPathVerb(it); // a verb exercise (grammar-ui.js)
  if (speakOn()) return renderPathSay(it);
  const s = pathSession, w = it.w, ws = getWS(w.deckId, w.idx);
  s.typedSeen++;
  let body = "", placeholder = "type the answer…";
  if (it.ask === "pl" && !it.plural) { const item = pluralItem(w); if (item) it.plural = pluralArt() + " " + item.pl; else it.ask = ""; }
  // (French: an adjective's agreement missed in 🔢 Concordancia — one of its frames)
  if (it.ask === "ag" && !it.agree) {
    const ai = typeof frAgreeItem === "function" ? frAgreeItem(w) : null;
    if (ai) { const slot = ai.slots[Math.floor(Math.random() * ai.slots.length)]; it.agree = { slot, F: ai.F, form: ai.F[slot], say: agreeSentence(ai.F, slot) }; }
    else it.ask = "";
  }
  const kicker = pathKickerHtml(it, ws);
  if (it.t === "cloze") {
    const info = clozeTarget(w);
    if (!info) { it.t = "typed"; return renderPathTyped(it); }
    it.cloze = info;
    body = `<div class="g-q-label">Type the missing word</div>
      <div class="cz-sentence p-cloze">${info.html}</div>
      <div class="cz-trans">${escapeHtml(info.example.en || "")}</div>
      <div class="p-cloze-meaning">(${escapeHtml(gamePrompt(w))})</div>`;
    placeholder = grandmaOn() ? "type the missing word…" : "the word as it appears in the sentence…";
  } else if (it.agree) {
    body = `<div class="g-q-label">${grandmaOn() ? "Fill in the right form" : "Agree it"}</div>
      <div class="english-word p-target">${escapeHtml(agreeFrame(it.agree.F, it.agree.slot))} <span class="hint-redacted"></span>.</div>
      <div class="word-hint">${escapeHtml(it.agree.F.ms)} = ${escapeHtml(gamePrompt(w))}</div>`;
    placeholder = "the adjective…";
  } else if (it.plural) {
    const item = pluralItem(w);
    body = `<div class="g-q-label">${grandmaOn() ? "One, and two or more?" : "One → many"}</div>
      <div class="english-word p-target"><span class="${genderClass(item.np.answer)}-text">${escapeHtml(item.np.full)}</span></div>
      <div class="word-hint">${escapeHtml(gamePrompt(w))} · ↓ the plural</div>`;
    placeholder = pluralArt() + " …";
  } else if (it.t === "reverse") {
    body = `<div class="g-q-label">What does it mean?</div>
      <div class="english-word p-target">${colorArticleHtml(gameForm(w))}</div>`;
    placeholder = WORD_KEY === "fr" ? "type the meaning…" : "type the meaning in English…";
  } else {
    body = `${grandmaOn() ? `<div class="g-q-label">${gmAskLabel(w)}</div>` : ""}<div class="english-word">${escapeHtml(w.en)}</div>
      <div class="word-hint">${grandmaOn() ? gmHintHtml(w) : askHintHtml(w)}</div>`;
  }
  document.getElementById("p-card").innerHTML = `${pathWordHeader(w, it.fresh ? null : ws)}${kicker}<div class="word-display p-word">${body}</div><div id="p-hint"></div>`;
  pathShowTyped(true, placeholder, it.t !== "reverse");
  // 💡 is always there for a plain prompt. Using it is fine — the answer
  // then counts as recognition: right, but no step up (repairs and new
  // words simply come back for an unaided try).
  const hint = (it.t === "typed" || it.t === "spot") && !it.plural && !it.agree ? buildHint(w) : null;
  it.hintHtml = hint; it.hintKind = "context";
  pathSetActions(`
    ${hint ? `<button class="hint-btn" id="p-hint-btn" onclick="pathShowHint()">💡 Hint</button>` : ""}
    <button class="dontknow-btn" onclick="pathDontKnow()">${grandmaOn() ? "I don't know" : "? Don't know"}</button>
    <button class="g-big-btn p-main" id="p-check" onclick="pathCheckTyped()">Check</button>`);
  pathPreventBlur();
  pathMaybeVoice(it);
  pathMaybeNudge();
}
// ── SAY IT (Speak, don't spell) ───────────────
// The typed items without typing: say it, Show, hear it, grade
// yourself (say-it.js). No text box, so the keyboard never opens.
// Show stays off for the first PATH_SAY_COOLDOWN_MS of each card.
const PATH_SAY_COOLDOWN_MS = 800;
function renderPathSay(it) {
  const s = pathSession, w = it.w, ws = getWS(w.deckId, w.idx);
  it.said = true; it.revealed = false; it.fast = false; it.micOk = false;
  let body = "";
  if (it.t === "cloze") {
    const info = clozeTarget(w);
    if (!info) { it.t = "typed"; return renderPathSay(it); }
    it.cloze = info;
    body = `<div class="cz-sentence p-cloze">${info.html}</div>
      <div class="cz-trans">${escapeHtml(info.example.en || "")}</div>
      <div class="p-cloze-meaning">(${escapeHtml(gamePrompt(w))})</div>
      ${sayStepsHtml("cloze", w)}`;
  } else if (it.t === "reverse") {
    // By ear when words can be read aloud: hear it, say what it means.
    it.ear = audioOk();
    body = it.ear
      ? `<button class="l-play say-play" id="p-say-play" aria-label="Play again">🔊</button>
         ${sayStepsHtml("ear", w)}`
      : `<div class="english-word p-target">${colorArticleHtml(gameForm(w))}</div>
         ${sayStepsHtml("meaning", w)}`;
  } else {
    body = `<div class="english-word">${escapeHtml(w.en)}</div>
      <div class="word-hint">${grandmaOn() ? gmHintHtml(w) : askHintHtml(w)}</div>
      ${sayStepsHtml("word", w)}`;
  }
  document.getElementById("p-card").innerHTML = `${pathWordHeader(w, it.fresh ? null : ws)}${pathKickerHtml(it, ws)}<div class="word-display p-word">${body}</div><div id="p-hint"></div>`;
  // The typed area stays for the optional 🎤 only — no text box.
  const t = document.getElementById("p-typed");
  if (t) { t.classList.add("say-only"); t.style.display = pathVoiceFits(it) ? "" : "none"; }
  // 💡 always there for a word: its sentence with the word hidden, or
  // else its first letters. Either way it counts as help (no step up).
  const ctxHint = it.t === "typed" || it.t === "spot" ? buildHint(w) : null;
  it.hintKind = ctxHint ? "context" : "letters";
  it.hintHtml = ctxHint || (it.t === "typed" || it.t === "spot" ? sayLetterHintHtml(w) : null);
  pathSetActions(`
    ${it.hintHtml ? `<button class="hint-btn" id="p-hint-btn" onclick="pathShowHint()">💡 Hint</button>` : ""}
    ${sayShowBtnHtml("pathSayReveal()", "p-show")}`);
  // A short cool-down before Show works — a beat to actually try saying it.
  const show = document.getElementById("p-show");
  if (show) {
    show.disabled = true;
    setTimeout(() => { if (pathSession && pathSession.cur === it && !it.revealed) show.disabled = false; }, PATH_SAY_COOLDOWN_MS);
  }
  if (it.ear) {
    const play = () => { speak(gameForm(w)); popEl(document.getElementById("p-say-play")); };
    document.getElementById("p-say-play").onclick = play;
    setTimeout(() => { if (pathSession && pathSession.cur === it && !it.revealed) speak(gameForm(w)); }, 200);
  }
  pathMaybeVoice(it);
}
// Show: the answer, read aloud, then ✗ / ≈ / ✓. `heard` is what the
// mic caught when it didn't match — shown, never counted against you.
function pathSayReveal(heard = "") {
  const s = pathSession;
  if (!s || s.answered) return;
  const it = s.cur, w = it.w;
  if (!it.said || it.revealed) return;
  if (!heard && !it.spoken && Date.now() - s.shownAt < PATH_SAY_COOLDOWN_MS) return; // cool-down (Enter / Space too)
  it.revealed = true;
  it.revealedAt = Date.now();
  it.fast = !heard && !it.spoken && it.revealedAt - s.shownAt < SAY_MIN_MS;
  stopPathVoice();
  document.querySelectorAll("#p-card .say-steps").forEach(el => el.remove()); // done: said it, tapped Show
  revealAskHints(document.getElementById("p-card"));
  const form = gameForm(w);
  let opts;
  if (it.t === "cloze") opts = { answer: it.cloze.answer, sub: normalize(it.cloze.answer) !== normalize(form) ? `${colorArticleHtml(form)} — in this sentence: <strong>${escapeHtml(it.cloze.answer)}</strong>` : "", audio: it.cloze.example[WORD_KEY] || it.cloze.answer, noSentence: true };
  else if (it.t === "reverse") {
    const alike = frSoundAlikes(w);
    opts = { html: escapeHtml(gamePrompt(w)), audio: form,
      sub: `${colorArticleHtml(form)}${alike.length ? `<div class="say-alike">🔊 Sounds like: ${alike.map(escapeHtml).join(", ")} — if you thought of one of those, “≈ Close” is fair.</div>` : ""}` };
  } else opts = {};
  opts.heard = heard;
  const fb = document.getElementById("p-fb");
  if (fb) fb.innerHTML = sayRevealHtml(w, opts);
  pathSetActions(sayGradeHtml("pathSayGrade"));
  const sayNow = it.t === "cloze" ? it.cloze.answer : form;
  setTimeout(() => { if (pathSession && pathSession.cur === it && !s.answered) speak(sayNow); }, 80);
}
function pathSayGrade(v) {
  const s = pathSession;
  if (!s || s.answered || !s.cur || !s.cur.revealed) return;
  pathGradeTyped("", v === true ? true : v === "near" ? "near" : false);
}

// Buttons must not steal focus from the input (keyboard would close).
function pathPreventBlur() {
  document.querySelectorAll("#p-actions button, #p-fb button").forEach(b => b.addEventListener("pointerdown", e => {
    if (document.getElementById("p-typed").style.display !== "none") e.preventDefault();
  }));
}
function pathShowHint() {
  const s = pathSession;
  if (!s || s.answered || !s.cur.hintHtml) return;
  s.cur.usedHint = true;
  document.getElementById("p-hint").innerHTML = `<div class="hint-wrap"><div class="examples-title">${s.cur.hintKind === "letters" ? "💡 It starts with" : "💡 In context — word hidden"}</div><div class="hint-sentence">${s.cur.hintHtml}</div></div>`;
  const b = document.getElementById("p-hint-btn"); if (b) b.disabled = true;
  logEvent("hint", {});
}
function pathDontKnow() {
  const s = pathSession;
  if (!s || s.answered) return;
  pathGradeTyped("", false);
}
// Accepts the stored answer or its display form ("die Katze" for
// "die Katze, -n").
function pathTypedOk(val, w) { return pathOwnOk(val, w) || !!cardAlso(val, w); }
function pathOwnOk(val, w) { return isCorrect(val, w[WORD_KEY]) || isCorrect(val, gameForm(w)); }
// A meaning as compared: no brackets, no accents, no articles or "to" — in
// the French app the Spanish articles too ("pescado" for "el pescado").
const REVERSE_DROP = typeof WORD_KEY !== "undefined" && WORD_KEY === "fr" ? /(^|\s)(el|la|los|las|un|una|unos|unas|a)(?=\s)/g : /(^|\s)(to|the|a|an)(?=\s)/g;
function reverseNorm(s) {
  return normalize(String(s || "").replace(/\(.*?\)/g, " ")).replace(REVERSE_DROP, " ").replace(/\s+/g, " ").trim();
}
// The meanings a card accepts. The brackets go first: a "/" inside them is
// no alternative ("to taste (good/bad)" is "taste"). An ending in brackets
// counts with and without it: "when(ever)".
function reverseAlternatives(w) {
  const en = String(w.en || ""), out = new Set();
  [en, en.replace(/(\w)\((\w+)\)/g, "$1$2")].forEach(x => x.replace(/\(.*?\)/g, " ").split("/").forEach(a => { const n = reverseNorm(a); if (n) out.add(n); }));
  return [...out];
}
// Possible base forms of an English word, so an inflected version of the
// stored answer counts: going → go, making → make, running → run,
// studies → study, watches → watch.
function englishBases(t) {
  const out = new Set([t]);
  const add = b => { if (b.length >= 2) out.add(b); };
  const undouble = b => (/([^aeiouls])\1$/.test(b) ? b.slice(0, -1) : b);
  if (t.endsWith("ing")) { const b = t.slice(0, -3); add(b); add(b + "e"); add(undouble(b)); }
  else if (t.endsWith("ied")) add(t.slice(0, -3) + "y");
  else if (t.endsWith("ed")) { const b = t.slice(0, -2); add(b); add(b + "e"); add(undouble(b)); }
  else if (t.endsWith("ies")) add(t.slice(0, -3) + "y");
  else if (t.endsWith("es")) { add(t.slice(0, -2)); add(t.slice(0, -1)); }
  else if (t.endsWith("s") && !t.endsWith("ss")) add(t.slice(0, -1));
  return out;
}
function sameEnglishForms(a, v) {
  const x = a.split(/\s+/), y = v.split(/\s+/);
  return x.length === y.length && x.every((t, i) => { const b = englishBases(y[i]); return [...englishBases(t)].some(f => b.has(f)); });
}
function reverseOk(val, w) {
  const v = reverseNorm(val);
  if (!v) return false;
  // (two of its meanings typed, or the whole line as the card shows it — "to
  // try / attempt": right when each of them is)
  const parts = String(val).replace(/\(.*?\)/g, " ").split("/").filter(x => reverseNorm(x));
  if (parts.length > 1) return parts.every(p => reverseOk(p, w));
  return reverseAlternatives(w).some(a => a === v || (a.length >= 5 && levenshtein(a, v) <= 1) || (v.length >= 4 && a.split(/[,;]\s*/).includes(v)) || sameEnglishForms(a, v));
}
// Another card written just the same whose meaning this is ("the invoice"
// for die Rechnung = the bill): right too. → that card, or null.
function reverseTwin(val, w) {
  for (const g of vocabGroups()) for (const d of g.decks) for (let i = 0; i < d.words.length; i++) {
    if (d.words[i][WORD_KEY] !== w[WORD_KEY] || (d.id === w.deckId && i === w.idx)) continue;
    const o = pathWord(d.id, i);
    if (pathCanReverse(o) && reverseOk(val, o)) return o;
  }
  return null;
}
function pathCheckTyped() {
  const s = pathSession;
  if (!s || s.answered) return;
  const input = document.getElementById("p-input");
  const val = input ? input.value : "";
  if (!val.trim()) { shakeEl(input); if (input) input.focus({ preventScroll: true }); return; }
  const it = s.cur, w = it.w;
  if (it.asking) return pathAskTyped(val); // (a new word asked before it is taught — placement-ui.js)
  if (w && w.vx) return pathCheckVerb();
  if (it.t === "cloze") {
    const ans = it.cloze.answer;
    if (normalize(val) === normalize(ans) || isCorrect(val, ans)) return pathGradeTyped(val, true);
    if (isNearMiss(val, [ans])) return pathGradeTyped(val, "near");
    // The base form where the sentence needs another article form (den/dem…)
    // is a grammar slip, not a typo: it counts as wrong, with a pointer.
    if (pathTypedOk(val, w)) return pathGradeTyped(val, false, `Right word — but in this sentence it's <strong>${escapeHtml(ans)}</strong>.`);
    return pathGradeTyped(val, false);
  }
  if (it.t === "reverse") {
    if (reverseOk(val, w)) return pathGradeTyped(val, true);
    if (reverseTwin(val, w)) { it.twin = true; return pathGradeTyped(val, true); }
    return pathReverseMismatch(val);
  }
  if (it.agree) {
    // the form alone, or the whole frame typed back («Elles sont heureuses»)
    const frame = agreeFrame(it.agree.F, it.agree.slot);
    const bare = String(val).trim().replace(new RegExp("^" + frame + "\\s+", "i"), "").replace(/[.!]\s*$/, "").trim();
    if (frFormOk(bare, it.agree.form)) return pathGradeTyped(val, true);
    // (the ending is the point: only an accent slip is "almost")
    if (normalize(bare) === normalize(it.agree.form)) return pathGradeTyped(val, "near");
    if (normalize(bare) === normalize(it.agree.F.ms) && it.agree.F.ms !== it.agree.form) return pathGradeTyped(val, false, `That's the masculine singular — here it's <strong>${escapeHtml(it.agree.form)}</strong>.`);
    return pathGradeTyped(val, false);
  }
  if (it.plural) {
    // "die Tische" or just "Tische".
    const bare = it.plural.replace(/^(die|les)\s+/, "");
    if (isCorrect(val, it.plural) || isCorrect(val, bare) || (IS_FRENCH_APP && frFormOk(val.replace(/^\s*les\s+/i, ""), bare))) return pathGradeTyped(val, true);
    // The singular is not a slip of the plural.
    const np = pluralItem(w).np;
    if (pathTypedOk(val, w) || isCorrect(val, np.full) || normalize(val) === normalize(np.noun)) return pathGradeTyped(val, false, `That's the singular — the plural is <strong>${escapeHtml(it.plural)}</strong>.`);
    // (French: the ending is the point — «chevals» is a miss; only an accent slip is "almost")
    if (IS_FRENCH_APP ? normalize(val.replace(/^\s*les\s+/i, "")) === normalize(bare) : isNearMiss(val, [it.plural, bare])) return pathGradeTyped(val, "near");
    return pathGradeTyped(val, false);
  }
  if (pathTypedOk(val, w)) return pathGradeTyped(val, true);
  if (isNearMiss(val, [w[WORD_KEY], gameForm(w)])) return pathGradeTyped(val, "near");
  return pathGradeTyped(val, false);
}
// Reversed items: English phrasing varies, so a mismatch asks first.
function pathReverseMismatch(val) {
  const s = pathSession, w = s.cur.w;
  s.answered = true; s.pendingReverse = val;
  const input = document.getElementById("p-input");
  if (input) input.classList.add("wrong");
  document.getElementById("p-fb").innerHTML = `
    <div class="p-bad">Expected: <strong>${escapeHtml(gamePrompt(w))}</strong></div>
    <div class="p-sub">You wrote “${escapeHtml(val.trim())}”. Same meaning? Choose below.</div>`;
  pathSetActions(`
    <button class="g-sec-btn" onclick="pathReverseResolve(true)">✓ I was right</button>
    <button class="g-big-btn p-main" id="p-go" onclick="pathReverseResolve(false)">✗ I was wrong</button>`);
  pathPreventBlur();
  holdAfterMistake("p-go");
}
function pathReverseResolve(right) {
  const s = pathSession;
  if (!s || s.pendingReverse === null) return;
  if (mistakeHeld("p-fb")) return;
  const val = s.pendingReverse;
  s.pendingReverse = null; s.answered = false;
  pathGradeTyped(val, right, "", true);
  if (!right) pathNext();
}
// ── PRIVATE "MY TYPO" OVERRIDE ────────────────
// A deliberate triple gesture (tap the ✗ ×3, or Shift+Enter ×3) on a wrong
// typed answer turns it into a full success. Honour system, max 15 a day —
// and without a cap on an "≈ Almost" (one slip), where you judge the typo.
// On a phone the ✗ reacts on touch-down and never takes the focus from
// the answer field: the keyboard stays up and nothing moves between taps.
const SECRET_OK_PER_DAY = 15;
let _secretTaps = [];
function pathSecretPress(need, windowMs) {
  const now = Date.now();
  _secretTaps = _secretTaps.filter(t => now - t < windowMs).concat(now);
  if (_secretTaps.length >= need) { _secretTaps = []; pathSecretOk(); }
}
function pathSecretTap() { pathSecretPress(3, 1200); }
function pathSecretOk() {
  const s = pathSession;
  if (!s || !s.answered || !s.undo || s.pendingReverse !== null) return;
  const P = S.path, today = studyToday();
  if (!P.secretOk || P.secretOk.d !== today) P.secretOk = { d: today, n: 0 };
  const u = s.undo, w = s.cur.w, it = s.cur, k = wordKey(w);
  // An "≈ Almost" is never capped; a wrong answer uses the daily allowance.
  if (!u.near && P.secretOk.n >= SECRET_OK_PER_DAY) { shakeEl(document.getElementById("p-fb")); return; }
  s.undo = null; s.shield = null; s.secretUsed = true;
  if (u.verb) {
    if (!u.near) P.secretOk.n++;
    logEvent("secretOk", { m: "path:verb", n: P.secretOk.n, near: !!u.near });
    pathVerbSecretOk(u);
    return;
  }
  // Roll the wrong back…
  const ws = getWS(w.deckId, w.idx);
  Object.keys(ws).forEach(key => delete ws[key]);
  Object.assign(ws, u.ws);
  sessionConsecutive = u.consec;
  // Quest counters the wrong answer touched (attempt count, run, clean
  // streak, missed list, weekly tally) go back too.
  const Q = S.quests;
  if (Q && u.qm && Q.m) { Object.keys(Q.m).forEach(key => delete Q.m[key]); Object.assign(Q.m, JSON.parse(u.qm)); }
  if (Q && u.qw && Q.week) { Object.keys(Q.week).forEach(key => delete Q.week[key]); Object.assign(Q.week, JSON.parse(u.qw)); }
  if (typeof invalidatePathScan === "function") invalidatePathScan();
  if (u.near) s.stats.near--; else s.stats.wrong--;
  s.stats.answered--;
  if (it.t === "spot" && !u.near) S.path.spotToday = Math.max(0, (S.path.spotToday || 1) - 1);
  if (!u.wasMissed) s.missed = s.missed.filter(x => !sameWord(x, w));
  // 🔀 a pair this answer made: the other word as it was, and no partner in the repair round
  if (u.mix) {
    const ows = S.words[u.mix.k];
    if (ows) { if (u.mix.theirs) ows.mix = JSON.parse(u.mix.theirs); else delete ows.mix; }
    s.mixq = (s.mixq || []).filter(x => !(x.after === k && wordKey(x.w) === u.mix.k));
  }
  if (u.move) s.moves.set(k, u.move); else s.moves.delete(k);
  if (!u.near) P.secretOk.n++;
  // Only take back a mistake note this answer wrote (a mic answer writes none).
  if (u.noted && typeof learnUndoLast === "function") learnUndoLast(w);
  logEvent("secretOk", { m: "path:" + it.t, n: P.secretOk.n, near: !!u.near });
  // …and grade it as correct (fromReverse = bypass the already-answered guard).
  s.answered = false;
  const input = document.getElementById("p-input");
  if (input) input.classList.remove("wrong", "near");
  pathGradeTyped(u.val, true, "", true);
  _mistakeHoldUntil = 0; // it is a success now: Next must not wait on the old miss
  const ok = document.querySelector("#p-fb .p-ok");
  if (ok) ok.innerHTML = ok.innerHTML.replace("✓ Correct!", "✓ Counted");
}
// ok: true / false / "near". Applies bookkeeping and shows feedback.
function pathGradeTyped(val, ok, note = "", fromReverse = false) {
  const s = pathSession, it = s.cur, w = it.w;
  if (s.answered && !fromReverse) return;
  s.answered = true;
  stopPathVoice();
  revealAskHints(document.getElementById("p-card"));
  const ws = getWS(w.deckId, w.idx);
  const from = stageOf(ws);
  const prevAt = ws.lastAnsweredAt;
  const input = document.getElementById("p-input");
  let res = null, genderCollected = false;
  // Can the private "my typo" override turn this answer around? (a typed,
  // non-empty answer — not a reversed or said one). A wrong one uses the
  // daily allowance; an "≈ Almost" is yours to judge — no cap.
  const typed = !fromReverse && !it.said && !!val.trim() && ["typed", "spot", "cloze"].includes(it.t);
  const typoOk = ok !== true && ok !== "near" && typed;
  const nearOk = ok === "near" && typed;
  // Snapshot for pathSecretOk: everything the answer touches, to roll back.
  const snap = () => { const Q = S.quests; s.undo = { val, near: ok === "near", noted: typeof learnNoteMiss === "function" && !spoken, ws: JSON.parse(JSON.stringify(ws)), consec: sessionConsecutive, move: s.moves.get(wordKey(w)),
    qm: Q && Q.m ? JSON.stringify(Q.m) : null, qw: Q && Q.week ? JSON.stringify(Q.week) : null,
    wasMissed: s.missed.some(x => sameWord(x, w)) }; };
  const spoken = !!it.spoken;
  pathLogAnswer(it, ok === true, { st: from, typed: true, near: ok === "near", hint: !!it.usedHint, voice: spoken, say: !!it.said, fast: !!it.fast });
  // (right with the card's other answer: its own word is shown as such)
  const also = ok === true && ["typed", "spot"].includes(it.t) && !it.plural && !it.agree && !pathOwnOk(val, w) ? cardAlso(val, w) : "";
  let missType = null, mixSorted = [];
  if (typeof learnNoteMiss === "function" && !it.said && !spoken) {
    if (ok === true) { if (!fromReverse && it.t !== "reverse" && it.t !== "cloze" && !it.plural && !it.agree && !also) learnNoteSoft(w, val); }
    else if (it.t === "reverse") learnNoteMiss(w, { src: "path:reverse", type: "reverse", given: val });
    else if (it.t === "cloze") missType = learnNoteMiss(w, { src: "path:cloze", given: val, expected: it.cloze.answer, alsoOk: [w[WORD_KEY], gameForm(w)], noNoun: true,
      type: ok === "near" ? "spelling" : undefined });
    else if (it.plural) learnNoteMiss(w, { src: "path:plural", given: val, type: ok === "near" ? "spelling" : "plural", expected: [it.plural] });
    else if (it.agree) learnNoteMiss(w, { src: "path:agree", given: val, type: ok === "near" ? "spelling" : "agreement", expected: [it.agree.form] });
    else missType = learnNoteMiss(w, { src: "path:" + it.t, given: val, type: ok === "near" ? "spelling" : undefined });
  }
  // After the mistake note above, so learnUndoLast removes exactly that one.
  if (typoOk || nearOk) snap();
  pathNoteDirection(ws, it, ok, from); // (after the snapshot: "my typo" grades the answer again)
  // 🔀 Another word I know typed for this one: the two become a pair
  // (path.js MIX-UPS) — after the snapshot, so "my typo" takes it back.
  const mixed = ok !== true && ok !== "near" && missType === "confused" && ["typed", "cloze", "spot"].includes(it.t) ? pathMixMiss(w, val) : null;
  if (ok === true) {
    // Said aloud: a Show tapped too fast to have recalled anything is a look.
    const kind = it.usedHint || (it.said && it.fast && !it.micOk) ? "recognition" : "recall";
    sessionConsecutive++;
    // Extra practice follows the normal rules (a word near its review can
    // step up early); a repair-round word already back on track moves nothing.
    if (it.practice && it.repair) { ws.lastAnsweredAt = Date.now(); ws.correct++; ws.streak++; ws.displayStreak++; S.totalCorrect++; newCheckDone(ws, true); }
    else res = applyCorrect(ws, { quiet: true, kind, w, ms: Date.now() - s.shownAt, rev: it.t === "reverse" });
    if (kind !== "recall" && !(it.practice && it.repair)) newCheckDone(ws, true); // (with a hint: asked all the same — still to be put on schedule)
    if (it.plural) { delete ws.fx; if (it.watch) pluralRight(ws); } // its plural typed right: repaired
    if (it.agree) delete ws.fx; // its agreement typed right: repaired
    // Fixed = back on schedule (a hint-aided answer leaves it to fix later).
    if (it.repair && !(ws.lrn || ws.rp || ws.fl)) s.repairFixed = (s.repairFixed || 0) + 1;
    addExp(5);
    checkDrillMilestone(); sessionCorrect++;
    s.stats.correct++;
    if (Date.now() - s.startedAt < 300000) s.ok5++;
    if (it.t === "spot") S.path.spotToday = (S.path.spotToday || 0) + 1;
    const exact = !/[äöüßéèêàâçôîûùëïœ]/i.test(w[WORD_KEY] || "") || /[äöüßéèêàâçôîûùëïœ]/i.test(val);
    questEvent("answer", { mode: "path", ok: true, typed: true, st: from, w, it: it.t, hint: !!it.usedHint || (it.said && it.fast), voice: spoken,
      ms: Date.now() - s.shownAt, prevAt, raw: exact, said: !!it.said });
    // Typed unaided with its article: a day towards the gender collection.
    if ((it.t === "typed" || it.t === "spot") && !it.plural && !it.agree && !it.usedHint && !it.said && !spoken && typedGenderOk(val, w))
      genderCollected = collectAttr(w, "g");
    if (genderCollected) checkAchievements({ type: "collect" }); // 🎨 Gender Collector
    pathGolden(it);
    if (typeof mixRight === "function") mixSorted = mixRight(w);
    playSuccess(); haptic("select");
    if (input) input.classList.add("correct");
  } else if (ok === "near") {
    s.stats.near++;
    ws.lastAnsweredAt = Date.now(); ws.near = (ws.near || 0) + 1;
    if (ws.pc && typeof placeCheck === "function") res = srsReview(ws, "near", "recall"); // (a slip of the pen: it was known)
    newCheckDone(ws, "near");
    pathMissed(w); // a slip is a mistake too: it gets its try in the repair round
    s.nearRev = s.nearRev || new Set(); // (asked the way it slipped)
    if (it.t === "reverse") s.nearRev.add(wordKey(w)); else s.nearRev.delete(wordKey(w));
    questEvent("answer", { mode: "path", ok: "near", typed: true, st: from, w });
    if (input) input.classList.add("near");
    haptic("select");
  } else {
    sessionConsecutive = 0;
    const before = JSON.parse(JSON.stringify(ws)), moveBefore = s.moves.get(wordKey(w));
    res = applyWrong(ws, { w, keepFx: !!(it.plural || it.agree) });
    // A plural missed again: its repair asks it, and it is watched after.
    if (it.plural) { ws.fx = "pl"; pluralMissed(ws); }
    if (it.agree) ws.fx = "ag"; // (and an agreement: asked again in its repair)
    if (it.t === "reverse") ws.fx = "rv"; // (and a meaning)
    // 🛡️ A memory shield (chest item) can take back a stage loss — you
    // pick the word: the button sits on this feedback. Only offered when
    // this miss really costs the word a stage: not on a 🩹 repair (the
    // badge is kept), a word already down a step today, or one on the
    // first stage (nothing below it).
    if (res.demoted && S.quests && S.quests.shields > 0 && !grandmaOn())
      s.shield = { key: wordKey(w), ws: before, move: moveBefore };
    s.stats.wrong++;
    if (it.t === "spot") S.path.spotToday = (S.path.spotToday || 0) + 1;
    // No re-ask mid-session (the count stays fixed): the word waits for
    // the repair round offered at the end.
    pathMissed(w);
    questEvent("answer", { mode: "path", ok: false, typed: true, st: from, w, it: it.t });
    playFailure(); haptic("miss");
    if (input) input.classList.add("wrong");
  }
  s.stats.answered++;
  pathRecordMove(w, from, res);
  saveState();
  // Feedback
  const answerText = it.t === "cloze" ? it.cloze.answer : it.t === "reverse" ? gamePrompt(w) : it.agree ? it.agree.say : it.plural || w[WORD_KEY];
  // What plays once it is answered: a gap's whole sentence, a plural as
  // asked ("die Katzen"), any other card its word.
  const sayText = it.t === "cloze" ? (it.cloze.example && it.cloze.example[WORD_KEY]) || it.cloze.answer : it.agree ? it.agree.say : it.plural || w[WORD_KEY];
  const evs = res ? res.events : [];
  // The German answer plays again on a tap (not the English of a reversed card).
  const ansTap = it.t === "reverse" ? "" : sayTapAttrs(it.t === "cloze" ? it.cloze.answer : it.agree ? it.agree.say : it.plural || w[WORD_KEY]);
  const chip = evs.includes("locked") ? `<span class="p-chip gold">💎 Locked in!</span>`
    : evs.includes("strong") ? `<span class="p-chip gold">⭐ Strong!</span>`
    : evs.includes("known") ? `<span class="p-chip ok">🌳 Known!</span>`
    : evs.includes("repaired") ? `<span class="p-chip ok">🩹 Repaired</span>`
    : evs.includes("unflagged") ? `<span class="p-chip ok">⚠️ Flag cleared — back on track</span>`
    : evs.includes("repair") ? `<span class="p-chip warn">🩹 Badge kept — repair it next time</span>`
    : evs.includes("tolearn") ? `<span class="p-chip">🌱 ${cxT("New to you, then. It joins your words to learn")}</span>`
    : evs.includes("dropped") ? `<span class="p-chip warn">↓ ${tierOfStage(res.to).icon} back to ${tierOfStage(res.to).name}</span>${pathShieldBtnHtml()}`
    : res && res.promoted ? `<span class="p-chip ok">↑ ${tierOfStage(res.to).icon} ${tierOfStage(res.to).name}</span>`
    : evs.includes("confirm") ? `<span class="p-chip">✓ Good — one more check before it moves up</span>`
    : evs.includes("maintained") ? `<span class="p-chip gold">💎 Check-in passed</span>`
    : evs.includes("spotcheck") ? `<span class="p-chip gold">💎 Still solid</span>`
    : evs.includes("confirmed") ? `<span class="p-chip ok">✓ Scheduled — see you ${stageIntervalDays(ws, stageOf(ws)) === 1 ? "tomorrow" : "in " + stageIntervalDays(ws, stageOf(ws)) + " days"}</span>`
    : it.practice && ok === true ? (it.repair ? `<span class="p-chip ok">🩹 Fixed — already on schedule</span>`
      : `<span class="p-chip ok">✓ Still remembered — schedule unchanged</span>`)
    : it.usedHint && ok === true ? `<span class="p-chip">💡 with hint — no step up</span>`
    : it.said && it.fast && ok === true ? `<span class="p-chip">⚡ Shown straight away — counts as a look, no step up</span>` : "";
  const gm = grandmaOn(); // 👵 right or wrong, and the answer: nothing about steps, badges or collections
  const collectChip = genderCollected && !gm ? ` <span class="p-chip gold">🎨 Added to your Gender collection</span>` : "";
  // 🔀 Mix-ups: the two side by side — just mixed up, a partner asked for
  // its pair, a miss on a word with a pair open; a pair just sorted.
  const src = it.mix ? mixKeyWord(it.mix) : null, open = ok !== true && !mixed && !src ? mixPartners(w)[0] : null;
  const mixHtml = mixed ? `<div class="p-sub p-mix-lead">That's another word — tell them apart:</div>${mixPairHtml(w, mixed)}`
    : src ? `<div class="p-sub p-mix-lead">The pair you mixed up:</div>${mixPairHtml(w, src)}`
    : open ? `<div class="p-sub p-mix-lead">Don't mix it up with:</div>${mixPairHtml(w, open.w)}`
    : mixSorted.length && !gm ? `<span class="p-chip ok">🔀 Sorted — ${mixSorted.map(o => `${escapeHtml(gameForm(o))} / ${escapeHtml(gameForm(w))}`).join(", ")}: told apart on ${MIX_WATCH} days</span>` : "";
  // (French: a le / la slip on a noun — the gender clue, grammar-fr.js)
  const frGMiss = ok !== true && it.t !== "reverse" && it.t !== "cloze" && typeof frGenderMissHtml === "function" ? frGenderMissHtml(w, val) : "";
  const head = it.twin && ok === true ? `<div class="p-ok">✓ Also right! On this card it's <strong>${escapeHtml(answerText)}</strong></div>`
    : also ? `<div class="p-ok">✓ Also right! This card teaches <strong${ansTap}>${colorArticleHtml(answerText)}</strong></div>`
    : ok === true ? `<div class="p-ok">✓ Correct! <strong${ansTap}>${colorArticleHtml(answerText)}</strong></div>`
    : ok === "near" && it.said ? `<div class="p-near">≈ Close — say it once more: <strong>${colorArticleHtml(answerText)}</strong></div><div class="p-sub">${gm ? "You'll get one more try at the end." : "No step up, no step down — one more try at the end of this session."}</div>`
    : ok === "near" ? `<div class="p-near">${nearOk ? `<span class="p-typo" onpointerdown="event.preventDefault();pathSecretTap()">≈</span>` : "≈"} Almost — check the spelling</div><div class="p-diff">${diffHtml(val, answerText)}</div>${note ? `<div class="p-sub">${note}</div>` : ""}<div class="p-sub">${gm ? "You'll get one more try at the end." : "No step up, no step down — one more try at the end of this session."}</div>`
    : `<div class="p-bad">${typoOk ? `<span class="p-typo" onpointerdown="event.preventDefault();pathSecretTap()">✗</span> Answer:` : val.trim() ? "✗ Answer:" : "Answer:"} <strong${ansTap}>${colorArticleHtml(answerText)}</strong></div>${val.trim() ? `<div class="p-diff">${diffHtml(val, answerText)}</div>` : ""}${note ? `<div class="p-sub">${note}</div>` : ""}${frGMiss ? `<div class="p-sub">${frGMiss}</div>` : ""}`;
  const fb = document.getElementById("p-fb");
  if (fb) fb.innerHTML = `
    <div class="p-fb-main">${head}${gm ? "" : chip}${collectChip}${mixHtml}${it.said && it.t !== "reverse" ? frGenderNoteHtml(w) : ""}${w.pl && it.t !== "cloze" && it.t !== "reverse" && !it.plural ? `<div class="p-sub">plural: ${escapeHtml(w.pl)}</div>` : ""}</div>
    ${it.t === "reverse" ? `<div class="p-sub">${colorArticleHtml(gameForm(w))} = ${escapeHtml(gamePrompt(w))}</div>` : ""}
    ${pathCaseNote(it)}${it.plural && typeof pluralRuleHtml === "function" && pluralRuleHtml(pluralItem(w).np.full, it.plural.replace(/^die /, "")) ? `<div class="p-sub">${pluralRuleHtml(pluralItem(w).np.full, it.plural.replace(/^die /, ""))}</div>` : ""}${it.plural && IS_FRENCH_APP && typeof frAgreeRuleHtml === "function" ? `<div class="p-sub">${frAgreeRuleHtml({ ms: pluralItem(w).np.noun, pl: pluralItem(w).pl }, "noun")}</div>` : ""}${it.agree && typeof frAgreeRuleHtml === "function" ? `<div class="p-sub">${frAgreeRuleHtml(it.agree.F, it.agree.slot)}</div>` : ""}
    ${examplesHtml(w, "first")}`;
  pathSetActions(`
    ${gm ? "" : `<button class="audio-btn" onclick="pathEditWord()" title="Edit this word">✏️</button>`}
    ${audioFlagBtnHtml(sayText)}
    ${audioOk() ? `<button class="audio-btn" ${speakBtnAttrs(sayText)}>🔊</button>` : ""}
    <button class="g-big-btn p-main" id="p-go" onclick="pathGo()">Next →</button>`);
  pathPreventBlur();
  // The reversed item's mismatch screen already held; "I was wrong" moves on.
  if (ok !== true && !fromReverse) holdAfterMistake("p-go");
  if (!it.revealed) speak(sayText); // a Say-it reveal has just said it
  if (input) input.focus({ preventScroll: true });
}
function pathShieldBtnHtml() {
  const s = pathSession;
  if (!s || !s.shield) return "";
  return ` <button class="p-chip shield-btn" id="p-shield" onclick="pathUseShield()" title="Use a memory shield: this miss won't cost the word its stage">🛡️ Shield it <small>(${S.quests.shields} left)</small></button>`;
}
// Undo what the miss did to the word's schedule (its stage, repair,
// ease) — the miss itself still counts: the word is ⚠️ flagged and stays
// in the end-of-session repair round.
const SHIELD_FIELDS = ["st", "dueAt", "sAt", "pk", "rp", "lrn", "fl", "dropDay", "k", "cf", "mt", "rc"];
function pathUseShield() {
  const s = pathSession;
  if (!s || !s.shield || !(S.quests.shields > 0)) return;
  const sh = s.shield, w = s.cur.w;
  if (wordKey(w) !== sh.key) return;
  s.shield = null; s.undo = null;
  const ws = getWS(w.deckId, w.idx);
  SHIELD_FIELDS.forEach(f => { if (sh.ws[f] === undefined) delete ws[f]; else ws[f] = sh.ws[f]; });
  // The stage is kept, but the miss still happened: ⚠️ flagged, its next
  // right answer clears the flag instead of stepping it up.
  ws.fl = 1;
  if (sh.move) s.moves.set(sh.key, sh.move); else s.moves.delete(sh.key);
  S.quests.shields--;
  logEvent("shield_used", { key: sh.key, st: stageOf(ws) });
  if (typeof invalidatePathScan === "function") invalidatePathScan();
  saveState();
  const fb = document.getElementById("p-fb");
  const warn = fb && fb.querySelector(".p-chip.warn");
  if (warn) { warn.className = "p-chip ok"; warn.textContent = `🛡️ Shielded — still ${tierOf(ws).icon} ${tierOf(ws).name}`; }
  const btn = document.getElementById("p-shield"); if (btn) btn.remove();
  haptic("select");
}
// Sentence items: why the article in front of the noun has its form
// (display only — grading is unchanged).
function pathCaseNote(it) {
  if (grandmaOn() || it.t !== "cloze" || typeof caseItem !== "function" || !it.cloze) return "";
  const ci = caseItem(it.w);
  return ci && ci.ex === it.cloze.example ? `<div class="p-sub">🧭 ${ci.reason.html}</div>` : "";
}
function pathEditWord() {
  const s = pathSession; if (!s || !s.cur) return;
  const w = s.cur.w;
  openWordEditor(w.deckId, w.idx, () => {
    const src = getDeck(w.deckId).words[w.idx];
    WORD_EDIT_FIELDS.forEach(f => { if (src[f] === undefined) delete w[f]; else w[f] = src[f]; });
  });
}
// 🌟 Golden words: triple XP and a quest counter.
function pathGolden(it) {
  if (!it.golden || it.goldPaid) return;
  it.goldPaid = true;
  pathSession.golden++;
  addExp(10);
  questEvent("golden", {});
  floatScore(document.getElementById("p-card"), "🌟 +10", "gold");
}
// A typed miss that was another word I know (learning-log.js "confused"):
// the pair is noted (path.js mixNote) and the other word follows in this
// session's repair round. "My typo" takes it all back (s.undo.mix).
function pathMixMiss(w, val) {
  const s = pathSession, k = typeof _learnFind === "function" ? _learnFind(val, w) : null;
  if (!k || typeof mixNote !== "function") return null;
  const ows = S.words[k], theirs = ows && ows.mix ? JSON.stringify(ows.mix) : null;
  const ow = mixNote(w, k);
  if (!ow) return null;
  if (s && s.undo) s.undo.mix = { k, theirs };
  if (s) { s.mixq = s.mixq || []; if (!s.mixq.some(x => sameWord(x.w, ow))) s.mixq.push({ after: wordKey(w), w: ow }); }
  return ow;
}
function pathMissed(w) {
  const s = pathSession;
  if (!s.missed.some(x => sameWord(x, w))) s.missed.push(w);
  // Missed again in the repair round: it waits for tomorrow (srs.js slipWaits).
  if (s.repairPhase && s.cur && s.cur.repair && !pathIsDrill(w)) {
    const ws = S.words[wordKey(w)];
    if (ws && (ws.lrn || ws.rp || ws.fl)) ws.tmw = studyToday();
  }
}
// A new word missed at its first multiple choice comes back as another
// choice a few items later (at most twice) — a warm-up, not counted, so
// the session length never grows. Typed misses wait for the repair round.
function pathReask(w, gap) {
  const s = pathSession, k = wordKey(w);
  s.reasks[k] = (s.reasks[k] || 0) + 1;
  if (s.reasks[k] > 2) return;
  let pos = s.i + 1, n = 0;
  while (pos < s.items.length && n < gap) { if (s.items[pos].t !== "bonus" && s.items[pos].t !== "learn") n++; pos++; }
  s.items.splice(pos, 0, { t: "choice", w, reask: true, warm: true, rev: Math.random() < 0.5 });
  pathSpace(s.items, s.i + 1);
}

// A 📖 card asking fewer questions than the session counted for it (a part
// done meanwhile elsewhere, a drill or review with fewer items left): the
// length you picked stays the length. The missing questions come as word
// reviews not in this session yet — due ones first, else practice on the
// least recently seen — spread over the next cards.
function pathTopUp(it, qn) {
  const s = pathSession, lost = (it.qn || 0) - qn;
  it.qn = qn;
  if (!s || lost <= 0 || s.repairPhase) return;
  const have = new Set(s.items.filter(x => x.w && !x.w.vx).map(x => wordKey(x.w)));
  const { fix, due } = pathReviewCandidates(Date.now());
  const add = [];
  [...fix, ...due].forEach(x => { const k = x.d.id + "_" + x.i; if (add.length < lost && !have.has(k)) { have.add(k); add.push(pathItemFor(pathWord(x.d.id, x.i), x.ws)); } });
  if (add.length < lost) focusWords("stale").forEach(x => { const k = x.d.id + "_" + x.i; if (add.length < lost && !have.has(k)) { have.add(k); add.push({ ...focusItem(x, "stale"), practice: true }); } });
  // (after the rest of this grammar block: a sheet and its drill stay together)
  let pos = s.i + 1;
  while (pos < s.items.length && (s.items[pos].t === "cx" || s.items[pos].t === "sheet")) pos++;
  add.forEach(a => {
    // (a 🌱 word meets a multiple choice before typing, as in buildPathQueue)
    const ws = S.words[wordKey(a.w)];
    if (["typed", "spot", "cloze", "reverse"].includes(a.t) && !(ws && (ws.st || 0) >= 2)) { s.items.splice(pos, 0, { t: "choice", w: a.w, warm: true, rev: Math.random() < 0.5 }); pos++; }
    s.items.splice(pos, 0, a);
    pos = Math.min(s.items.length, pos + 2);
  });
  if (add.length) pathSpace(s.items, s.i + 1);
}

// ── REPAIR ROUND (end of session, optional) ───
// Every word missed this session (an "≈ Almost" too) — even one a later
// item, bonus game or minion got right meanwhile: each mistake gets its
// own try at the end. Offered once the session's questions are done: now,
// or the ones still open open the next session (and, with a finish date,
// count in tomorrow's plan — the plan is made each morning from what's
// due, so skipping never breaks it; it just moves the work). Missed
// again in the round, a word stays open for next time.
// A verb drill (a ledger form) has no record of its own: it is open
// until that verb's tense has been produced right.
function pathIsDrill(w) { return !!(w && w.vx && w.vx.cell); }
function pathRepairList() {
  const s = pathSession;
  return s.missed.filter(w => { if (pathIsDrill(w)) return true; const ws = S.words[wordKey(w)]; return ws && ws.st; });
}
// Missed words that still need a correct recall.
function pathOpenMistakes() {
  const s = pathSession;
  return s.missed.filter(w => {
    if (pathIsDrill(w)) return !vxCovHas(w.vx.x.inf, w.vx.tense);
    const ws = S.words[wordKey(w)]; return ws && ws.st && (ws.lrn || ws.rp || ws.fl || newChecksLeft(ws) > 0);
  });
}
function renderPathRepairOffer(list) {
  const s = pathSession;
  s.repairOffered = true;
  s.cur = { t: "repairOffer", list }; s.shownAt = Date.now();
  pathShowTyped(false);
  const n = list.length;
  const mins = Math.max(1, Math.round(n * 12 / 60));
  const goal = getDailyGoal(), got = goalProgress();
  const f = document.getElementById("p-prog"); if (f) f.style.width = "100%";
  const c = document.getElementById("p-count"); if (c) c.textContent = "✓";
  if (grandmaOn()) renderGmRepairOffer(list);
  else document.getElementById("p-card").innerHTML = `
    <div class="p-bonus p-repair">
      <div class="p-bonus-icon">🩹</div>
      <div class="p-bonus-title">Repair ${n} mistake${n > 1 ? "s" : ""}?</div>
      <div class="p-bonus-sub">One more try at ${n > 1 ? "each word" : "the word"} you missed · about ${mins} min</div>
      <ul class="p-repair-why">
        <li><strong>Now</strong> — each fix counts toward today's goal${got < goal ? ` (${got}/${goal})` : ""} and puts the word back on schedule.</li>
        <li><strong>Later</strong> — ${pathDeadlineOn()
          ? "they open your next session, and tomorrow's plan grows to fit them so your finish date holds."
          : "they open your next session."}</li>
      </ul>
    </div>`;
  pathSetActions(`
    <button class="g-sec-btn" id="p-later">${grandmaOn() ? "Not now" : "Later"}</button>
    <button class="g-big-btn p-main" id="p-repair-go">${grandmaOn() ? "Try again ▶" : "Repair now ▶"}</button>`);
  armOverlayButton(document.getElementById("p-repair-go"), () => pathRepair(true));
  // Same guard as Repair: a double tap on the last Next can't land here.
  document.getElementById("p-later").onclick = () => { if (Date.now() - s.shownAt > 400) pathRepair(false); };
}
function pathRepair(yes) {
  const s = pathSession;
  if (!s || !s.cur || s.cur.t !== "repairOffer") return;
  const list = s.cur.list;
  logEvent("repair_offer", { n: list.length, yes });
  if (!yes) { renderPathSummary(false); return; }
  s.repairPhase = true;
  s.repairN = list.length; s.repairFixed = 0;
  const start = s.items.length;
  // A word already back on track (an "≈ Almost", or got right since) is
  // practice here: a miss still counts, a right answer moves nothing.
  list.forEach(w => {
    // A missed verb drill: the same verb and tense, another person.
    if (pathIsDrill(w)) { const ex = vxCellExercise({ x: w.vx.x, t: w.vx.tense }); s.items.push({ t: "typed", w: ex ? vxWord(ex) : w, fix: true, repair: true }); return; }
    const ws = S.words[wordKey(w)], open = !!(ws.lrn || ws.rp || ws.fl);
    s.items.push(pathFixItem(w, ws, { repair: true, practice: !open }, open ? ws.fx === "rv" : !!s.nearRev && s.nearRev.has(wordKey(w))));
    // 🔀 the word I mixed it up with, right after it (practice: nothing missed there)
    (s.mixq || []).filter(x => x.after === wordKey(w) && !slipWaits(S.words[wordKey(x.w)])).forEach(x => s.items.push({ t: "typed", w: x.w, practice: true, mix: wordKey(w) }));
  });
  pathSpace(s.items, start); // never the word you just missed first
  s.i = start - 1; // pathNext steps onto the first repair item
  pathNext();
}
function pathRecordMove(w, from, res) {
  const s = pathSession;
  const k = wordKey(w);
  const prev = s.moves.get(k);
  const to = res ? res.to : from;
  const events = (prev ? prev.events : []).concat(res ? res.events : []);
  s.moves.set(k, { w, from: prev ? prev.from : from, to, events });
}
function pathLogAnswer(it, ok, extra) {
  logEvent("answer", { m: "path:" + it.t, ok, ms: Date.now() - (pathSession ? pathSession.shownAt : Date.now()), src: pathAnswerSrc(it), ...extra });
}

// ── VOICE (optional) ──────────────────────────
function pathToggleVoice() {
  S.path.voiceInput = !S.path.voiceInput;
  saveState();
  logEvent("setting", { k: "voiceInput", v: S.path.voiceInput });
  const b = document.getElementById("p-voice");
  if (b) { b.classList.toggle("on", S.path.voiceInput); b.setAttribute("aria-pressed", S.path.voiceInput); }
  if (pathSession && pathSession.cur && !pathSession.answered) {
    if (S.path.voiceInput) pathMaybeVoice(pathSession.cur); else stopPathVoice();
  }
}
function pathVoiceFits(it) {
  return S.path.voiceInput && !quietActive() && ["typed", "spot"].includes(it.t) &&
    typeof voiceEngineUsable === "function" && voiceEngineUsable();
}
function pathMaybeVoice(it) {
  const mic = document.getElementById("p-mic");
  if (!pathVoiceFits(it)) { if (mic) mic.style.display = "none"; return; }
  if (mic) mic.style.display = "";
  currentWord = it.w;
  voiceSessionRunning = true;
  voiceCapture = (correct, heard, isSkip) => {
    if (!pathSession || pathSession.cur !== it || pathSession.answered) return;
    cancelListening(); updateMicBtn();
    // Say-it: a match grades itself; anything else reveals — a mic that
    // misheard you never counts as a miss.
    if (it.said) {
      if (it.revealed) return;
      if (isSkip && !heard) { setVoiceStatus("Didn't hear anything — tap 🎤 again, or tap Show"); return; }
      it.spoken = true;
      if (correct && !isSkip) { it.micOk = true; pathGradeTyped(heard, true); return; }
      pathSayReveal(isSkip ? "" : heard);
      return;
    }
    if (isSkip && !heard) { setVoiceStatus("Didn't hear anything — tap 🎤 or just type"); return; }
    if (isSkip) { pathGradeTyped("", false); return; }
    it.spoken = true;
    const input = document.getElementById("p-input");
    if (input) input.value = heard;
    if (correct) pathGradeTyped(heard, true);
    else pathGradeTyped(heard, false);
  };
  setVoiceStatus(it.said ? "Listening… say it, or tap Show" : "Listening… say it, or type");
  setTimeout(() => { if (pathSession && pathSession.cur === it && !pathSession.answered) startListening(); }, 350);
}
function pathMicTap() { if (voiceActive) stopListening(); else if (pathSession && pathSession.cur) { voiceSessionRunning = true; startListening(); } }
function stopPathVoice() {
  if (voiceCapture) { voiceCapture = null; }
  if (voiceActive) cancelListening();
  voiceSessionRunning = false;
  const mic = document.getElementById("p-mic"); if (mic) mic.style.display = "none";
}
// A gentle, once-a-day suggestion — never while muted, never forced.
function pathMaybeNudge() {
  const s = pathSession, el = document.getElementById("p-nudge");
  if (!el) return;
  el.innerHTML = "";
  if (grandmaOn() || s.typedSeen !== 4 || S.path.voiceInput || quietActive() || speakOn() || S.path.voiceNudgeDay === todayISO()) return;
  if (typeof voiceEngineUsable !== "function" || !voiceEngineUsable()) return;
  el.innerHTML = `<div class="g-notice soft p-nudge">🎙️ Can you speak right now? Saying answers aloud counts the same — totally optional.
    <button class="g-notice-btn" onclick="pathNudge(true)">Try it</button><button class="g-sec-btn p-nudge-no" onclick="pathNudge(false)">Not now</button></div>`;
}
function pathNudge(yes) {
  S.path.voiceNudgeDay = todayISO();
  saveState();
  logEvent("voice_nudge", { yes });
  const el = document.getElementById("p-nudge"); if (el) el.innerHTML = "";
  if (yes && !S.path.voiceInput) pathToggleVoice();
}

// ── BONUS ROUND (optional) ────────────────────
function pathBonusGame() {
  const s = pathSession;
  const pool = uniqWords(s.items.map(x => x.w).filter(Boolean)).filter(w => isMet(w.deckId, w.idx)).map(w => ({ ...w, anki: false }));
  const ids = PATH_BONUS_IDS;
  const met = pathScan().met;
  const ok = ids.filter(id => {
    const g = getGame(id);
    if (!g || id === s.lastBonus) return false;
    if (met < (PATH_BONUS_UNLOCK[id] || 0)) return false;
    // Audio games need sound; spelling games hide with "Speak, don't spell".
    if (!gameUsableNow(g)) return false;
    return gameRequirement(g, pool, "bonus").ok;
  });
  if (!ok.length) return null;
  // Words missed this session come up first in the round.
  const prefer = new Set(s.missed.map(wordKey));
  // A game an open quest asks for comes first.
  const wanted = questNudges().games.filter(id => ok.includes(id));
  if (wanted.length) return { id: wanted[0], pool, prefer };
  // Otherwise alternate: after a speed game a thinking one, and back.
  const lastSpeed = s.lastBonus ? PATH_BONUS_SPEED.has(s.lastBonus) : null;
  const weights = ok.map(id => ({ id, w: lastSpeed === null || PATH_BONUS_SPEED.has(id) !== lastSpeed ? 3 : 1 }));
  return { id: weightedPick(weights).id, pool, prefer };
}
function renderPathMinionOffer(it) {
  const s = pathSession, b = deckBoss(it.minion), d = getDeck(it.minion);
  S.games.minionDay = todayISO(); saveState();
  pathShowTyped(false);
  document.getElementById("p-card").innerHTML = `
    <div class="p-bonus p-minion">
      <div class="p-bonus-icon">${b.icon}</div>
      <div class="p-bonus-title">A ${escapeHtml(b.name)} minion appears!</div>
      <div class="p-bonus-sub">⚔️ ${MINION_WORDS} words from ${d.icon} ${escapeHtml(d.name)} · 3 lives</div>
      <div class="p-sub">A small trophy — the 👑 boss itself waits until the whole deck is met.</div>
    </div>`;
  pathSetActions(`
    <button class="g-sec-btn" onclick="pathMinion(false)">Skip</button>
    <button class="g-big-btn p-main" onclick="pathMinion(true)">Fight ⚔️</button>`);
}
function pathMinion(take) {
  const s = pathSession;
  if (!s || !s.cur || !s.cur.minion) return;
  logEvent("minion", { taken: take, deck: s.cur.minion });
  if (!take) { pathNext(); return; }
  startMinion(s.cur.minion, resumePathAfterBonus);
}
function renderPathBonusOffer(it) {
  const s = pathSession;
  if (it.minion) return renderPathMinionOffer(it);
  const pick = it.pick || pathBonusGame();
  if (!pick) { pathNext(); return; }
  if (!it.pick) s.bonusShown++; // (counted once — a redraw after the 🐣 / 🏅 choice isn't a new offer)
  it.pick = pick;
  pathShowTyped(false);
  const g = getGame(pick.id);
  document.getElementById("p-card").innerHTML = `
    <div class="p-bonus">
      <div class="p-bonus-icon">🎁</div>
      <div class="p-bonus-title">Bonus round?</div>
      <div class="p-bonus-sub">${g.icon} ${escapeHtml(gameName(g))} — <strong>${bonusGoalText(pick.id)}</strong> to clear it</div>
      <div class="p-sub">${pick.prefer.size ? "The words you missed come first" : "With this session's words"} · optional${bonusUntimed(pick.id) ? " · no clock" : ""}</div>
      ${bonusModeHtml(pick.id, "p-bmode")}
      <div class="p-bonus-stars">${bonusEasy() ? `<span class="p-bonus-how">Easy handling — just practice, no stars</span>`
        : `<span class="p-bonus-st">${starsHtml(gameRankProgress(pick.id).stars, 3)}</span><span class="p-bonus-how">no mistake: ★★★${gameRankOf(pick.id) < GAME_RANKS.length - 1 ? " + next rank" : ""}</span>`}</div>
    </div>`;
  bonusModeBind("p-bmode", () => renderPathBonusOffer(it));
  pathSetActions(`
    <button class="g-sec-btn" onclick="pathBonus(false)">Skip</button>
    <button class="g-big-btn p-main" onclick="pathBonus(true)">Play ▶</button>`);
}
function pathBonus(take) {
  const s = pathSession;
  if (!s || !s.cur || s.cur.t !== "bonus") return;
  if (s.cur.minion) return pathMinion(take);
  logEvent("bonus", { taken: take, id: s.cur.pick && s.cur.pick.id });
  if (!take) { pathNext(); return; }
  const { id, pool, prefer } = s.cur.pick;
  s.lastBonus = id;
  gameRun = { kind: "surprise", ids: [id], i: 0, summaries: [], pool, size: "bonus", title: "🎁 Bonus", onDone: resumePathAfterBonus };
  launchGame(id, { pool, size: "bonus", prefer });
}
function resumePathAfterBonus() {
  const run = gameRun;
  gameRun = null;
  if (!pathSession) { backToMenu(); return; }
  // Misses in a finished bonus round or minion fight join the repair round.
  if (run) run.summaries.forEach(sm => ((sm.result && sm.result.missed) || []).forEach(w => {
    const ws = S.words[wordKey(w)];
    // (a verb form is its own card, of no deck: asked for its deck's word it
    // threw here, and "Back to your session" did nothing — 29 Dec 2026)
    if (w.vx) { if (pathIsDrill(w) || (ws && ws.st)) pathMissed(w); }
    else if (ws && ws.st && getDeck(w.deckId)) pathMissed(pathWord(w.deckId, w.idx));
  }));
  renderPathShell();
  pathNext();
}

// ── LEAVING / SUMMARY ─────────────────────────
// A session with something done in it: leaving it asks first.
function pathHasWork(s = pathSession) { return !!s && (s.stats.answered > 0 || s.met.length > 0); }
// The question, wherever you leave from (✕, the title, Esc, a ☰ screen,
// the games menu). "Keep going" is the default: an Enter meant for an
// answer must not end the session.
function pathConfirmLeave() {
  if (grandmaOn()) return appConfirm({ title: "Stop here?", body: "Everything you've done is saved.", ok: "Stop", cancel: "Keep going", focus: "cancel" });
  return appConfirm({ title: "Leave the session?", body: "Everything you've answered so far is saved.", ok: "Leave", cancel: "Keep going", focus: "cancel" });
}
// Back to the answer box after "Keep going".
function pathRefocus() {
  const i = document.getElementById("p-input"), t = document.getElementById("p-typed");
  if (i && t && t.style.display !== "none") i.focus({ preventScroll: true });
}
// Leaving for another screen (app.js showScreen, games-core.js
// openGamesHub): asks first when the session has something in it, like
// the ✕ — they used to end it without a word (a look at the Journey
// mid-session ended it). go() runs once it's left; how: for the usage log.
function pathLeaveThen(go, how) {
  const s = pathSession;
  if (!s) { go(); return; }
  if (!pathHasWork(s)) { endPathSession(true, "empty"); go(); return; }
  const ctx = typeof activeGame !== "undefined" && activeGame && activeGame.ctx;
  const held = ctx && !ctx.paused && typeof pauseGame === "function" && (pauseGame(), ctx.paused);
  pathConfirmLeave().then(yes => {
    if (pathSession !== s) return;
    if (yes) { endPathSession(true, how); go(); return; }
    if (held && activeGame && activeGame.ctx === ctx && ctx.paused) resumeGame();
    else pathRefocus();
  });
}
// Resolves true when the session was left.
function pathQuit() {
  const s = pathSession;
  if (!s) { backToMenu(); return Promise.resolve(true); }
  if (!pathHasWork(s)) { endPathSession(true, "empty"); backToMenu(); return Promise.resolve(true); }
  return pathConfirmLeave()
    .then(yes => {
      if (yes && pathSession === s) { if (typeof quitAllGames === "function") quitAllGames(); renderPathSummary(true, "quit"); }
      else if (!yes) pathRefocus();
      return yes;
    });
}
// how (left before the end): "quit" (✕ / the title / Esc, asked), "nav" (a
// ☰ screen, asked), "games" (the games menu, asked), "back" (back to
// Today some other way), "empty" (nothing answered yet).
function endPathSession(abandoned, how) {
  const s = pathSession;
  if (!s) return;
  stopPathVoice();
  if (typeof cxrStop === "function") cxrStop();
  const moves = s.moves ? [...s.moves.values()] : [];
  logEvent("session_end", { kind: "path", abandoned, ...(abandoned ? { how: how || (pathHasWork(s) ? "back" : "empty") } : {}), n: s.stats.answered, ok: s.stats.correct, ms: Date.now() - s.startedAt, at: s.i,
    sd: typeof usageDateOf === "function" ? usageDateOf(s.startedAt) : undefined, met: (s.met || []).filter(w => !w.vx).length, vxNew: (s.met || []).filter(w => w.vx).length, vxCells: s.vxCells || 0, up: moves.filter(m => m.to > m.from).length, down: moves.filter(m => m.to < m.from).length });
  questEvent("session_end", { kind: "path", len: s.lenKey, abandoned, stats: s.stats, ms: Date.now() - s.startedAt,
    ok5: s.ok5, up: s.upCount || 0, wotdHit: !!s.wotdHit });
  // 🏃 Session ladders (achievements.js): finished sessions of 5+ answers.
  if (!abandoned && s.stats.answered >= 5) {
    S.sessionsDone = (S.sessionsDone || 0) + 1;
    if (s.stats.answered >= 10 && s.stats.wrong === 0) S.flawlessSessions = (S.flawlessSessions || 0) + 1;
    if (s.lenKey === "long") S.longSessions = (S.longSessions || 0) + 1;
    checkAchievements({ type: "session_end" });
  }
  // ⚡ XP boost from a chest: +50% of this session's XP (achievements
  // aside), used up automatically by the next finished session.
  if (!abandoned && S.quests && S.quests.boosts > 0 && s.stats.answered >= 5) {
    const bonus = Math.round(Math.max(0, S.exp - s.startExp - (s.badgeXp || 0)) * (typeof BOOST_RATE === "number" ? BOOST_RATE : 0.5));
    if (bonus) { S.quests.boosts--; addExp(bonus); s.boosted = bonus; }
  }
  pathSession = null;
  invalidatePathScan();
  if (typeof flushDeferredCelebrations === "function") flushDeferredCelebrations();
}
function renderPathSummary(abandoned, how) {
  const s = pathSession;
  if (!s) return;
  const moves = [...s.moves.values()];
  const up = moves.filter(m => m.to > m.from);
  const repaired = moves.filter(m => m.events.includes("repaired")).length;
  const locked = moves.filter(m => m.events.includes("locked")).length;
  const known = moves.filter(m => m.events.includes("known")).length;
  const flagged = moves.filter(m => m.events.includes("repair") || m.events.includes("dropped")).length;
  const acc = s.stats.answered ? Math.round(s.stats.correct / s.stats.answered * 100) : 0;
  const stats = { ...s.stats };
  // The verb track's share of the session.
  const vxUp = moves.filter(m => m.w && m.w.vx && m.to > m.from).length;
  const vxNew = s.met.filter(w => w && w.vx).length;
  const vxSheets = s.items.slice(0, s.i + 1).filter(x => x.t === "sheet" && typeof vxSheetPassed === "function" && vxSheetPassed(x.sheet)).length;
  const missed = s.missed.slice();
  const met = s.met.slice();
  // (after a "+5" round, another round is one of the length you picked)
  const lenKey = s.extra ? S.path.sessionLen || "regular" : s.lenKey;
  // Mistakes still open (skipped or missed again) wait for next time.
  const openLeft = pathOpenMistakes().length;
  // Small rewards for good habits, no fuss: every mistake repaired, or
  // a session with none at all.
  const cleanSlate = !abandoned && s.repairN > 0 && s.repairFixed === s.repairN;
  const flawless = !abandoned && stats.answered >= 10 && stats.wrong === 0;
  if (cleanSlate || flawless) addExp(10);
  endPathSession(abandoned, how);
  if (grandmaOn()) { renderGmSummary(s, abandoned); return; }
  const xp = Math.max(0, S.exp - s.startExp - (s.badgeXp || 0));
  if (!abandoned && s.stats.answered >= 5) { if (acc >= 90) confettiBurst(40); playAchievement(); }
  const upRow = m => `<div class="p-move">
      <span class="p-move-w">${colorArticleHtml(gameForm(m.w))}<small>${escapeHtml(gamePrompt(m.w))}</small></span>
      <span class="p-move-t">${pipsMoveHtml(m.from, m.to)}${tierOfStage(m.from).id !== tierOfStage(m.to).id ? ` <b>${tierOfStage(m.to).icon}</b>` : ""}</span>
    </div>`;
  // Tier changes first; a long list folds after 8.
  up.sort((a, b) => (tierOfStage(b.to).id !== tierOfStage(b.from).id) - (tierOfStage(a.to).id !== tierOfStage(a.from).id) || b.to - a.to);
  const upRows = up.slice(0, 8).map(upRow).join("") + (up.length > 8
    ? `<details class="p-more"><summary>Show ${up.length - 8} more</summary>${up.slice(8, 60).map(upRow).join("")}</details>` : "");
  const el = document.getElementById("main-screen");
  el.innerHTML = `
    <div class="screen game-screen">
      <div class="result-screen g-results">
        <div class="result-emoji">${abandoned ? "👋" : acc >= 90 ? "🏆" : acc >= 70 ? "🎉" : "💪"}</div>
        <div class="result-title">${abandoned ? "Saved — see you soon" : "Session complete!"}</div>
        <div class="result-sub">${stats.answered} answers · ${acc}% right${stats.near ? ` · ${stats.near} almost` : ""}</div>
        <div class="p-chips">
          ${up.length ? `<span class="p-chip ok">📈 ${up.length} moved up</span>` : ""}
          ${met.length - vxNew ? `<span class="p-chip">🌱 ${met.length - vxNew} new word${met.length - vxNew > 1 ? "s" : ""}</span>` : ""}
          ${vxSheets ? `<span class="p-chip ok">📖 ${vxSheets} sheet${vxSheets > 1 ? "s" : ""} passed</span>` : ""}
          ${vxNew || vxUp ? `<span class="p-chip">🧩 ${vxNew ? `${vxNew} new verb item${vxNew > 1 ? "s" : ""}` : ""}${vxNew && vxUp ? " · " : ""}${vxUp ? `${vxUp} moved up` : ""}</span>` : ""}
          ${s.vxCells ? `<span class="p-chip">📒 ${s.vxCells} verb form${s.vxCells > 1 ? "s" : ""} in your ledger</span>` : ""}
          ${known ? `<span class="p-chip ok">🌳 ${known} Known</span>` : ""}
          ${repaired ? `<span class="p-chip ok">🩹 ${repaired} repaired</span>` : ""}
          ${locked ? `<span class="p-chip gold">💎 ${locked} locked in</span>` : ""}
          ${flawless ? `<span class="p-chip gold">✨ Flawless</span>` : ""}
          ${cleanSlate ? `<span class="p-chip gold">🧹 Clean slate — all ${s.repairN} repaired</span>`
            : s.repairN ? `<span class="p-chip ok">🩹 ${s.repairFixed}/${s.repairN} repaired</span>` : ""}
          ${openLeft ? `<span class="p-chip warn">⏭️ ${openLeft} to fix next time</span>` : flagged ? `<span class="p-chip warn">🩹 ${flagged} need another look</span>` : ""}
          <span class="p-chip gold">+${xp} XP${s.boosted && !grandmaOn() ? ` (⚡ boost +${s.boosted})` : ""}</span>
          ${s.badges ? `<button class="p-chip gold" onclick="showScreen('badges')">🏅 ${s.badges} achievement${s.badges > 1 ? "s" : ""} · +${s.badgeXp} XP</button>` : ""}
          ${s.golden ? `<span class="p-chip gold">🌟 ${s.golden} golden</span>` : ""}
        </div>
        ${typeof questMiniHtml === "function" ? questMiniHtml() : ""}
        ${typeof questFocusCtaHtml === "function" ? questFocusCtaHtml() : ""}
        ${upRows ? `<div class="g-missed p-moves"><div class="examples-title">Moved forward</div>${upRows}</div>` : ""}
        ${missedListHtml(missed, !openLeft && s.repairN ? `Missed today (${missed.length}) — all repaired ✓`
          : openLeft && openLeft < missed.length ? `Missed today (${missed.length}) — ${openLeft} still to fix` : "")}
        <div class="g-result-actions">
          ${dayCompleteCtaHtml()}
          <button class="${dayCompletePending() ? "g-sec-btn" : "g-big-btn"}" id="p-again">Another round ▶</button>
          <button class="g-sec-btn" onclick="backToMenu()">Done ✓</button>
        </div>
      </div>
    </div>`;
  window.scrollTo({ top: 0, behavior: "instant" });
  armOverlayButton(document.getElementById("p-again"), () => startPathSession(lenKey));
}
function renderPathCaughtUp() {
  if (grandmaOn()) { renderGmNothing(); return; }
  const t = pathTodaySummary();
  const el = document.getElementById("main-screen");
  const done = !t.frontier;
  el.innerHTML = `
    <div class="screen">
      <div class="result-screen">
        <div class="result-emoji">${done ? "🏔️" : "✅"}</div>
        <div class="result-title">${done ? "Every word met!" : "All caught up"}</div>
        <div class="result-sub">${done ? "Keep reviewing to lock everything in." :
          t.reason === "autopaused" ? "New words are paused after a few days away — reviews first, then they resume by themselves." :
          t.reason === "paused" ? "New words are paused (Settings → New words/day)." :
          "Nothing is due and today's new words are met."}</div>
        <div class="g-result-actions">
          ${!done && !t.newLeft && t.reason !== "autopaused" ? `<button class="g-big-btn" onclick="pathStartExtra()">🌱 Learn ${PATH.EXTRA_NEW} extra</button>` : ""}
          <button class="g-sec-btn" onclick="openGamesHub(null)">🎮 Play a game</button>
          <button class="g-link-btn" onclick="backToMenu()">← Today</button>
        </div>
      </div>
    </div>`;
}
