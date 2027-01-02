// The course inside the real app, day after day (Chromium, a fake clock):
// the test profile's words and verbs, the whole course filled with
// synthetic packs (the pilot's sheet and drills under every section's own
// rules), and every Today session played card by card through the app's
// own handlers — word cards, verb sheets, the course's test-outs, sheets,
// drills, reviews, checkpoints and the writing card.
//
// Checked every day: the session count (x/N) never grows (it only drops
// when a passed test-out makes its sheet and drill unnecessary); no page
// error; the course's parts are all done by the end of the day; at most
// one new section (on track) and one text; the day's plan is reachable
// (with every answer right: the right answers reach the target). Every 10
// days and at the end: the state survives a JSON round trip and the cloud
// docs round trip (course, writing) unchanged; the learning log and the
// usage report agree with what was done (texts, words written, course
// answers); the word records the profile started with are all still there.
//
// --mix: the share of wrong word answers typed as another word I know (a
// mix-up, path.js MIX-UPS) — checked every day: pairs on both words, 3 at
// most a word, only between met words; partners come in sessions and
// repair rounds; pairs get sorted; the usage log counts them as made.
// Also every day: the writing plan (never two days running, 3 a week at
// most), a verb card asked in a sentence grades its own form right, and
// each session's bonus rounds follow pathBonusSlots (sessions with them).
// The day's end (29 Nov 2026), every session and day: no length's session
// holds more than its length (Short 15 · Regular 30 · Long 60, mix-up
// partners included — but one grammar part bigger than a Short session, a
// checkpoint of 20, has a session to itself); when a day's work fits in Regular, Long brings the
// same session; the learner plays until Today has nothing left to ask, and
// then the card says 🩹 0 · 📚 0 (no backlog, no rules for later, no slip
// missed again in its repair round — that one opens tomorrow's first
// session, and is in no session before then).
//   node sim-app.mjs [--days 45] [--acc 0.85] [--seed 3] [--skip 0.2] [--mix 0.4] [--lang fr]
//   (--lang fr: the French app, its test profile and its course — the pilot's sheet and
//   drills under every section's rules; no writing prompts until Session 4)
//   --must s1.pc,s1.cod: these lessons must be built, met and done by the last day (a
//   short run never reaches a new stage: PLAN-FR.md §10, Session 5 audit)
//   --save state.json: a real saved state (the "gv5_de" value of a backup) instead of the test profile, with the
//   real course packs only — the file stays private, never in git; the run changes nothing in it.
//   --place 1.5: a new learner put in place by the placement test (js/placement.js) — words up to 1.5 levels, grammar
//   to the same height (--grammar 0.4: another, 0…1) — with the real course packs. Of the words taken as known --know 0.9
//   really are; of the new ones asked first --ask 0.4. --deadline 300: a finish date that many days away. Checked every
//   day: no more checks than its share, no pile of reviews, nobody taught a word they typed right.
//   --len long: the length of the sessions played (regular)
//   (npm install once in tools/audio/tests)
import { openApp } from "../verb-track/browser.mjs";
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? +process.argv[i + 1] : d; };
const DAYS = arg("days", 45), ACC = arg("acc", 0.85), SEED = arg("seed", 3), SKIP = arg("skip", 0), MIX = arg("mix", 0);
const _li = process.argv.indexOf("--lang"), APP = _li > 0 && process.argv[_li + 1] === "fr" ? "fr" : "de";

const _mi = process.argv.indexOf("--must"), MUST = _mi > 0 ? process.argv[_mi + 1].split(",").filter(Boolean) : [];
const word = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const PLACE = arg("place", -1), GRAM = arg("grammar", -1), KNOW = arg("know", 0.9), ASK = arg("ask", 0.4), DEADLINE = arg("deadline", 0);
const SAVE = word("save", ""), LEN = word("len", "regular");

const { browser, page, errors } = await openApp({ course: true, width: 390, height: 844, app: APP, ...(SAVE ? { state: SAVE } : PLACE >= 0 ? { profile: false } : {}) });
page.setDefaultTimeout(0);
const r = await page.evaluate(async ([DAYS, ACC, SEED, SKIP, MIX, APP, MUST, SAVE, LEN, PLACE, GRAM, KNOW, ASK, DEADLINE]) => {
  const FR = APP === "fr";
  // ── the fake clock, quiet effects, a seeded dice ──
  // (the clock stands still while a card is played and moves on a second after
  // it: the same seed and day always give the same run, however fast the machine)
  const start = Date.now(), real = () => start, RD = Date; let off = 0;
  Date.now = () => real() + off;
  window.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(real() + off); } static now() { return real() + off; } };
  // (nobody looks: nothing is laid out or painted — the same run, a third quicker)
  document.documentElement.style.display = "none";
  window.saveState = () => {}; window.saveToCloud = () => {}; window.saveLocalOnly = () => {};
  window.showCelebrateToast = () => {}; window.confettiBurst = () => {}; window.playSuccess = () => {}; window.playFailure = () => {}; window.haptic = () => {}; window.speak = () => {};
  window.mistakeHeld = () => false;
  let seed = SEED; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  Math.random = rnd;
  const to8pm = () => { const d = new RD(Date.now()); d.setHours(20, 0, 0, 0); off += d.getTime() - Date.now(); };
  to8pm();

  // ── a new learner, placed ──
  const _st = window.setTimeout.bind(window);
  if (PLACE >= 0) window.setTimeout = (f, t, ...a) => _st(f, Math.min(t || 0, 1), ...a);
  const plStat = { asked: 0, known: 0, checks: 0, missed: 0, days: [], maxDue: 0 };
  if (PLACE === 0) plStat.res = { at: 0, words: 0, per: 0, known: 0, of: 0, unsure: 0 }; // (a beginner: nothing to place)
  if (PLACE >= 0 && DEADLINE) { S.path.deadline = addDays(studyToday(), DEADLINE); invalidatePathScan(); }
  if (PLACE > 0) {
    const T = { w: [], g: [] }, G = vocabGroups(), sk = plSkills(), at = GRAM >= 0 ? GRAM : PLACE / G.length;
    for (;;) { const W = plWordState(T.w, G.length); if (W.next < 0) break; const q = plWordPick(T.w, W.next, rnd), f = PLACE - q.g, i = T.w.filter(a => a.g === q.g).length; T.w.push({ g: q.g, d: q.d, i: q.i, r: f >= 1 || f > 0 && ((i + 1) * f) % 1 < f ? 1 : -1 }); }
    for (;;) { const s = plGramNext(sk, T.g, plAt(plWordState(T.w, G.length).pos)); if (s < 0) break; const e = plGramPick(sk[s], T.g, rnd); T.g.push({ s, q: e.set + "#" + e.i, r: s < at * sk.length ? 1 : -1 }); }
    const R = plResult(T); plStat.res = { at: R.at, ...placeApply(R), known: R.skills.filter(s => s.st === "known").length, unsure: R.skills.filter(s => s.st === "unsure").length, of: sk.length };
    Object.keys(S.words).forEach(k => { if (S.words[k].st) plStat["w" + (S.words[k].pc ? "pc" : "")] = 1; });
  }
  MUST.forEach(id => { if (!(CX.byId[id] || {}).built) throw new Error("--must " + id + ": not a built lesson"); });
  // ── the whole course: synthetic packs shaped like the pilot ──
  const pilot = CX.byId["s0.neg"], ps = CX.sheets[pilot.sheets[0]];
  CX.sections.forEach(sec => {
    if (sec.built || sec.verb || SAVE) return;
    const k = sec.id.replace(/\W/g, "");
    if (sec.kind === "recap") { cxPack({ id: "sim-" + k, sections: { [sec.id]: { checkpoint: { n: 20, pass: 0.8 } } } }); return; }
    const n = sec.n || 1, rid = Array.from({ length: 4 * n }, (_, i) => "sim." + k + "-r" + (i + 1));
    const sheets = Array.from({ length: n }, (_, j) => ({ id: "cx.sim." + k + j, title: sec.title + (n > 1 ? " " + (j + 1) : ""), qn: 3,
      struct: ps.struct, why: ps.why, rules: ps.rules, ex: ps.ex, trap: ps.trap, quiz: ps.quiz.map(q => ({ ...q })), rid: rid.slice(4 * j, 4 * j + 4) }));
    // (the pilot's sentences, not its detectors: those would blame its real
    // rule — kein — for every miss on these placeholder rules)
    const sets = pilot.sets.map(id => CX.sets[id]).filter(s => !s.gen).map((s, i) => ({ ...s, id: "d.sim." + k + "." + i, ex: undefined,
      items: s.items.map((it, j) => ({ ...it, r: [rid[(i * 3 + j) % rid.length]] })) }));
    cxPack({ id: "sim-" + k, sections: { [sec.id]: { rules: Object.fromEntries(rid.map(x => [x, x])), sheets, drills: sets } } });
  });

  const fails = [], log = [];
  // the day's course cards as they're asked (named when the plan isn't met)
  let trace = [];
  const _list = cxPartList, _done = cxPartDone;
  window.cxPartList = p => { const l = _list(p); if (p.part === "warm" || p.part === "review") trace.push(`${p.part} ${(p.rules || []).length}${p.cut ? " cut" : ""} → ${l.length}`); return l; };
  window.cxPartDone = p => { trace.push(`✓${p.part}${p.cut ? " cut" : ""}`); return _done(p); };
  const fail = m => { if (fails.length < 40) fails.push(m); };
  const wordKeys0 = Object.keys(S.words).filter(k => !/^cx_/.test(k));
  const stats = { answers: 0, cxAnswers: 0, sessions: 0, sheets: 0, cxSheets: 0, texts: 0, words: 0, metDays: 0, perfectDays: 0, perfectMet: 0, newSecs: 0, shrunk: 0, skipped: 0, wordShort: 0 };

  // (what the save had already logged: the reports are compared with what this run adds)
  const readWr = u => [...u.matchAll(/✍️(\d+) \((\d+)w\)/g)].reduce((a, m) => [a[0] + +m[1], a[1] + +m[2]], [0, 0]);
  const readCx = u => [...u.matchAll(/✎(\d+)\/(\d+)/g)].reduce((a, m) => a + +m[2], 0);
  const U0 = SAVE ? buildUsageReport() : "", wr0 = readWr(U0), cxAll0 = readCx(U0);
  const mixDays = () => usageAllDays().reduce((a, [, v]) => { const m = v.mixp || [], b = v.bonus || [0, 0]; return [a[0] + (m[0] || 0), a[1] + (m[2] || 0), a[2] + ((v.vsent || [])[0] || 0), a[3] + b[0] + b[1]]; }, [0, 0, 0, 0]);
  const mix0 = SAVE ? mixDays() : [0, 0, 0, 0];
  const stagesNow = () => { const n = Array(8).fill(0); Object.entries(S.words).forEach(([k, ws]) => { if (ws && !/^(vx|cx)_/.test(k) && ws.st >= 0) n[ws.st || 0]++; }); return n.join(" "); };
  const stages0 = stagesNow(), scan0 = pathScan(true), level0 = [scan0.met, scan0.known].join("/");

  // ── playing a card ──
  let perfect = false; // a day with every answer right (words, sheets, the course)
  const right = () => perfect || rnd() < ACC;
  const playSheet = () => {
    const g = _gs; let k = 0;
    while (g.step < g.steps.length && k++ < 40) gsGo(1);
    k = 0;
    while (g.quiz && !g.quiz.done && k++ < 40) {
      const cur = g.quiz.list[g.quiz.i], Q = cur.q, ok = right();
      if (Q.k === "type") { document.getElementById("gs-input").value = ok ? Q.a[0] : "xyz"; gsQuizCheck(); if (!g.quiz.answered) gsQuizCheck(); }
      else if (Q.k === "order") { cur.picked = Q.a.map((_, i) => i); if (!ok) cur.picked.reverse(); gsQuizCheck(); }
      else gsQuizPick(ok ? Q.a : (Q.a + 1) % Q.o.length);
      gsQuizNext();
    }
    gsQuizFinish();
  };
  const cxAnswer = ok => {
    off += 1000;
    const r = _cx, cur = r.list[r.i], set = cxSet(cur.set), item = cur.item, k = cxItemKind(set, item);
    if (cur.first) stats.cxAnswers++; // (a miss comes back once at the end: logged once)
    if (k === "pick" || k === "respond") { const opts = item.o || set.o, want = ok ? item.a[0] : opts.find(o => o !== item.a[0]); return cxPick(opts.indexOf(want)); }
    if (k === "write" || k === "open") { document.getElementById("cx-text").value = FR ? "Je n'ai pas de télé et pas de voiture." : "Ich habe keinen Fernseher und kein Auto."; stats.texts++; stats.words += FR ? 9 : 7; return cxCheckCur(); }
    if (k === "order") { cur.picked = cur.bank.map((b, bi) => [b.i, bi]).sort((x, y) => x[0] - y[0]).map(x => x[1]); if (!ok) cur.picked.reverse(); return cxCheckCur(); }
    if (cur.mode === "tiles" || cur.mode === "place") cxTypeInstead(); // (built or placed: these runs type)
    const inp = document.getElementById("cx-input");
    inp.value = ok ? item.a[0] : "Das ist ganz falsch";
    cxCheckCur(); if (!r.answered) cxCheckCur();
  };
  const playRunner = () => {
    let k = 0;
    while (_cx && !_cx.done && k++ < 80) { cxAnswer(right()); cxNext(); }
    if (_cx && _cx.done) cxFinish();
  };
  // (a text to read or to listen to, since 30 Dec 2026: every question answered, then on)
  const playText = ok => {
    const r = _cxr;
    r.t.q.forEach((q, i) => { const j = r.ord[i].indexOf(ok() ? 0 : 1); document.querySelectorAll(".cxr-q")[i].querySelectorAll(".gs-opt")[j].click(); });
    document.getElementById("cxr-check").click();
    if (!r.done || !cxrDays()[studyToday()]) fail(`${studyToday()}: the text ${r.t.id} isn't kept as the day's`);
    stats.reads = (stats.reads || 0) + 1;
    document.getElementById("cxr-done").click();
  };
  const playWrite = () => {
    const min = cxJournalMin(_cj.p), words = Array.from({ length: min + 3 }, (_, i) => (FR ? ["J'habite", "à", "Lyon", "depuis", "deux", "ans", "et", "j'apprends", "le", "français."] : ["Ich", "wohne", "seit", "zwei", "Jahren", "in", "Zürich", "und", "lerne", "Deutsch."])[i % 10]).join(" ");
    document.getElementById("cx-jtext").value = words; cxJournalCount();
    if (document.getElementById("cx-jsave").disabled) fail(`${studyToday()}: Save stays off with ${min + 3} words`);
    cxJournalSubmit(); stats.texts++; stats.words += cxWordCount(words);
    cxJournalDone();
  };
  // another word I know, for a mix-up (not the one asked)
  const metWords = () => Object.keys(S.words).filter(k => { const ws = S.words[k]; return ws && ws.st && !ws.rt && !/^(vx|cx)_/.test(k); });
  const mixStats = { typed: 0, sentence: 0, sentenceOk: 0, partners: 0, bonusChecked: 0, bonusSeen: 0 };
  // (the raw event log is capped: mix events counted as they're logged)
  const mixEv = { new: 0, again: 0, sorted: 0 }, _log = logEvent;
  window.logEvent = (type, data) => { if (type === "mix" && data && data.ev in mixEv) mixEv[data.ev]++; return _log(type, data); };
  const playWord = (it, ok) => {
    off += 1000;
    if (it.mix) mixStats.partners++;
    if (it.w && it.w.vx && it.w.vx.sent) { mixStats.sentence++; if (vxGrade(it.w.vx.form.ans, it.w.vx) === true) mixStats.sentenceOk++; else fail(`${studyToday()}: a verb card in a sentence doesn't take its own form: ${it.w.vx.form.ans} · ${it.w.vx.sent.q}`); }
    if (!ok && MIX && !(it.w && it.w.vx) && ["typed", "cloze", "spot"].includes(it.t) && rnd() < MIX) {
      const ks = metWords(), k = ks[Math.floor(rnd() * ks.length)], o = k && mixKeyWord(k);
      if (o && wordKey(o) !== wordKey(it.w)) { mixStats.typed++; pathGradeTyped(o[WORD_KEY], false); stats.answers++; pathNext(); return; }
    }
    if (it.w && it.w.vx) { document.getElementById("p-input").value = ok ? it.w.vx.form.ans : "zzz qqq"; pathCheckTyped(); }
    else if (it.t === "choice" || it.t === "listen") { const i = it.opts.findIndex(o => o.correct); pathAnswerChoice(ok ? i : (i + 1) % it.opts.length); }
    else { const ans = it.t === "cloze" ? it.cloze.answer : it.t === "reverse" ? gamePrompt(it.w) : it.w[WORD_KEY]; pathGradeTyped(ok ? ans : "zzz qqq", ok); }
    stats.answers++;
    pathNext();
  };
  const isQ = it => it && !["learn", "bonus", "sheet", "repairOffer", "cx"].includes(it.t);
  let lastKeys = "";
  const playSession = async (allRight) => {
    startPathSession(LEN, MIX ? {} : { noBonus: true });
    const s = pathSession;
    if (!s) return false;
    // (28 Dec 2026: a quest's one word, session after session)
    const keys = s.items.filter(x => x.w).map(x => wordKey(x.w)).join(" ");
    if (keys && keys === lastKeys && s.items.every(x => x.w)) fail(`${studyToday()}: the same session twice running: ${keys}`);
    lastKeys = keys;
    if (MIX) {
      const qOf = x => x.t === "cx" ? x.qn || 1 : x.t !== "learn" && x.t !== "bonus" && x.t !== "sheet" && !x.warm ? 1 : 0;
      const q = s.items.reduce((n, x) => n + qOf(x), 0), b = s.items.filter(x => x.t === "bonus").length;
      // (one card holding every question — a 30-question test-out — has no place between questions for a round: pathPlaceBonus)
      const many = s.items.filter(qOf).length > 1;
      if (!s.focus && b !== (many ? pathBonusSlots(q).length : 0)) fail(`${studyToday()}: ${b} bonus rounds in a session of ${q} questions (want ${pathBonusSlots(q).length}): ${s.items.map(x => x.t + (x.part ? ":" + x.part : "") + (qOf(x) ? "·" + qOf(x) : "")).join(" ").slice(0, 300)}`);
      mixStats.bonusChecked++;
    }
    stats.sessions++;
    let total = null, guard = 0, prev = "", tested = false; // (tested: a test-out in this session — passed, its sheet and drill go)
    while (pathSession === s && s.cur && guard++ < 900) {
      const it = s.cur;
      const desc = it.t + (it.part ? ":" + it.part + (it.qn !== undefined ? "(qn " + it.qn + ")" : "") : "");
      const mm = ((document.getElementById("p-count") || {}).textContent || "").match(/(\d+)\/(\d+)/);
      if (mm && !s.repairPhase) { if (total === null) total = +mm[2]; else if (+mm[2] > total || +mm[2] < total && !tested) { fail(`${studyToday()}: the count changed ${total} → ${mm[2]} at ${desc}, after ${prev} (item ${s.i}/${s.items.length})`); total = +mm[2]; }
        else if (+mm[2] < total) { stats.shrunk++; total = +mm[2]; } }
      prev = desc; if (/^cx:testout/.test(desc)) tested = true;
      if (it.t === "repairOffer") { pathRepair(true); continue; }
      if (it.t === "bonus") { if (it.minion) pathMinion(false); else { mixStats.bonusSeen++; pathBonus(false); } continue; }
      if (it.asking) { // (a new word asked before it's taught — placement-ui.js)
        plStat.asked++; const k = wordKey(it.w);
        if (rnd() < ASK) { plStat.known++; document.getElementById("p-input").value = it.w[WORD_KEY]; pathCheckTyped(); if (!S.words[k] || S.words[k].st !== 6) fail(`${studyToday()}: ${k} was known, not kept so`);
          for (let w = 0; w < 200 && s.cur === it && !document.getElementById("p-actions").innerHTML; w++) await new Promise(r => _st(r, 1)); }
        else pathAskNo();
        continue;
      }
      if (it.t === "learn") { pathNext(); continue; }
      if (it.t === "sheet" || it.t === "cx" && it.part === "sheet") {
        if (!_gs || _gs.mode !== "path") { fail(`${studyToday()}: a sheet card without its viewer`); pathNext(); continue; }
        if (it.t === "sheet") stats.sheets++; else stats.cxSheets++;
        playSheet(); continue;
      }
      if (it.t === "cx") {
        if (it.part === "write") { if (!_cj) { fail(`${studyToday()}: the writing card didn't open`); pathNext(); continue; } playWrite(); continue; }
        if (it.part === "text") { if (!_cxr || _cxr.t.id !== it.id) { fail(`${studyToday()}: the text card did not open`); pathNext(); continue; } playText(right); continue; }
        if (!_cx) { pathNext(); continue; } // a part that had nothing left skips itself
        playRunner(); continue;
      }
      if (it.check && (S.words[wordKey(it.w)] || {}).pc) { plStat.checks++; const ok = allRight || rnd() < KNOW; if (!ok) plStat.missed++; playWord(it, ok); continue; }
      playWord(it, allRight || right());
    }
    if (pathSession) { fail(`${studyToday()}: a session didn't end (${s.cur && s.cur.t})`); endPathSession(true); }
    return true;
  };
  // ── the lengths and the card (29 Nov 2026) ──
  // (a verb sheet's own questions are inside the length too: pathGrammarFit)
  const qOfL = x => x.t === "cx" ? x.qn || 1 : x.t === "sheet" ? gqSheetSize(vxSheet(x.sheet)) : x.t !== "learn" && x.t !== "bonus" && !x.warm ? 1 : 0;
  const lenOf = len => {
    const keep = [JSON.stringify(S.path), JSON.stringify(S.quests), seed];
    const q = buildPathQueue(len);
    S.path = JSON.parse(keep[0]); S.quests = JSON.parse(keep[1]); seed = keep[2]; invalidatePathScan();
    return { n: q.items.reduce((a, x) => a + qOfL(x), 0), keys: q.items.filter(x => x.w).map(x => wordKey(x.w)), desc: q.items.filter(x => x.t !== "bonus").map(x => x.t + (x.part ? ":" + x.part : "") + (qOfL(x) > 1 ? "·" + qOfL(x) : "") + (x.w ? ":" + wordKey(x.w) : "")) };
  };
  const lenStats = { checked: 0, sameAtEnd: 0, lessonWaits: 0, endsAtZero: 0, waited: 0, waitedFirst: 0 };
  const checkLengths = tag => {
    const L = { quick: lenOf("quick"), regular: lenOf("regular"), long: lenOf("long") };
    lenStats.checked++;
    Object.entries(L).forEach(([k, v]) => { if (v.n > PATH.SESSION_LENGTHS[k] && !(v.desc.length === 1 && v.desc[0].startsWith("cx:"))) fail(`${tag}: a ${k} session of ${v.n} (its length ${PATH.SESSION_LENGTHS[k]}): ${v.desc.join(" ")}`); });
    // (what Long adds must not have fit Regular's spare room: a lesson comes
    // whole or waits for the next session — pathGrammarFit — so a lesson
    // bigger than the room left waits, and Long, with room, brings it)
    if (L.regular.n < PATH.SESSION_LENGTHS.regular) {
      const spare = PATH.SESSION_LENGTHS.regular - L.regular.n, extra = L.long.n - L.regular.n;
      if (extra > 0 && extra <= spare) fail(`${tag}: the day fits in Regular (${L.regular.n}) but Long brings ${L.long.n}: ${L.long.keys.filter(k => !L.regular.keys.includes(k)).join(", ")} · ${L.long.desc.filter(x => !L.regular.desc.includes(x)).join(" ")}`);
      else if (!extra) lenStats.sameAtEnd++; else lenStats.lessonWaits++;
    }
    // a slip missed again in its repair round: in no session today
    const waits = Object.keys(S.words).filter(k => slipWaits(S.words[k]));
    const asked = waits.filter(k => L.long.keys.includes(k));
    if (asked.length) fail(`${tag}: ${asked.length} slip(s) missed again today asked again today (${asked.slice(0, 3).join(", ")})`);
    return L;
  };
  const cardNow = () => {
    const t = pathTodaySummary(), vx = vxTodayCounts(), cx = cxTodayCounts(), ow = pathOwed(true);
    return { fix: t.fix + vx.fix + cx.fix, due: ow.words + vx.due + cx.due, owed: ow.total };
  };
  let sizes = "";
  const roundTrips = tag => {
    const j = JSON.parse(JSON.stringify(S));
    if (JSON.stringify(j.course) !== JSON.stringify(S.course) || JSON.stringify(j.writing) !== JSON.stringify(S.writing)) fail(`${tag}: the state doesn't survive a JSON round trip`);
    const docs = buildSyncDocs(S), snap = Object.entries(docs).map(([k, v]) => ({ id: k, data: () => JSON.parse(JSON.stringify(v)) }));
    // scale: the phone's own copy (iPhones give a site 5 MB) and the largest cloud doc (Firestore: 1 MB)
    const kb = x => Math.round(new Blob([typeof x === "string" ? x : JSON.stringify(x)]).size / 1024), big = Object.entries(docs).map(([k, v]) => [k, kb(v)]).sort((x, y) => y[1] - x[1]);
    sizes = `${tag}: saved state ${kb(S)} KB · cloud docs ${big.length}, the largest ${big.slice(0, 3).map(([k, n]) => `${k} ${n} KB`).join(", ")} · of the state: ${Object.keys(S).map(k => [k, kb(S[k] === undefined ? "" : S[k])]).sort((x, y) => y[1] - x[1]).slice(0, 8).map(([k, n]) => `${k} ${n}`).join(", ")}`;
    if (big[0][1] > 800) fail(`${tag}: cloud doc ${big[0][0]} is ${big[0][1]} KB (it can't pass 1,024)`);
    const z = localPack(JSON.stringify(S)).length; sizes += ` · packed on the phone ${Math.round(z / 1000)} thousand characters`;
    if (!z || z > 1000000) fail(`${tag}: the phone's packed copy has ${z} characters (both apps must fit in 2.6 million)`);
    const back = syncCloudState({ forEach: f => snap.forEach(f) }).state;
    if (JSON.stringify(back.writing || {}) !== JSON.stringify(S.writing || {})) fail(`${tag}: writing doesn't come back the same from the cloud docs`);
    if (JSON.stringify(back.course) !== JSON.stringify(S.course)) fail(`${tag}: the course doesn't come back the same from the cloud docs`);
    const lost = wordKeys0.filter(k => !S.words[k]);
    if (lost.length) fail(`${tag}: ${lost.length} word records gone`);
  };

  // ── the days ──
  // A grammar rule whose review date has come is asked soon: a pile is cleared
  // over about three days, the longest waiting first (cxTodayParts), and a day
  // never asks more than CX_REVIEW[1]. So however many come due on one morning,
  // none may wait on and on (RULE_WAIT study days). A bonus lesson's rule gives
  // way to the exam's: it may wait longer.
  const RULE_WAIT = 4, waits = {};
  let ruleDue = 0, ruleWait = 0, ruleWho = "", bonusWait = 0; // the most rules due in one morning · the longest one waited past its first morning (study days)
  const days = [], day0 = studyToday();
  for (let day = 0; day < DAYS; day++) {
    if (day > 0) { off += 864e5; to8pm(); }
    const today = studyToday();
    if (SKIP && day > 0 && rnd() < SKIP) { stats.skipped++; continue; }
    pathRollDay(); pathMarkActive(); trace = [];
    const plan = pathEnsurePlan(pathScan(true));
    const target = plan ? plan.target : 0;
    const rulesDue = Object.keys(S.words).filter(k => { const w = S.words[k]; return /^cx_/.test(k) && w.st && w.dueAt && w.dueAt <= Date.now() && !(w.rp || w.fl || w.lrn); });
    ruleDue = Math.max(ruleDue, rulesDue.length);
    Object.keys(waits).forEach(k => { if (!rulesDue.includes(k)) delete waits[k]; });
    rulesDue.forEach(k => {
      // (asked since: it may be due again the next morning, a new wait)
      const asked = S.words[k].lastAnsweredAt || 0, w = waits[k] && waits[k].asked === asked ? waits[k] : waits[k] = { asked, n: -1 }, n = ++w.n;
      if (cxRuleBonus(k.slice(3))) { bonusWait = Math.max(bonusWait, n); return; }
      if (n > ruleWait) { ruleWait = n; ruleWho = ` (${k.slice(3)}, ${today})`; }
      if (n === RULE_WAIT + 1) fail(`${today}: the grammar rule ${k.slice(3)} has been due for ${n} study days and wasn't asked (${rulesDue.length} due)`);
    });
    if (PLACE > 0) {
      const now = Date.now(), c = placeCheckKeys().filter(k => S.words[k].dueAt <= now).length, all = pathScan(true).due, rd = Object.keys(S.words).filter(k => /^cx_/.test(k) && S.words[k].st && S.words[k].dueAt <= now).length;
      plStat.maxDue = Math.max(plStat.maxDue, all); plStat.days.push([c, all, rd]);
      if (c > (S.placement.per || 15) + 1) fail(`${today}: ${c} words of the placement test to check in one day (${S.placement.per} a day)`);
// (the rules the test took as known come in a few a day: placeRuleDays)
      const taken = Object.keys(S.words).filter(k => S.words[k].pl && S.words[k].st && S.words[k].dueAt <= now).length;
      plStat.maxTaken = Math.max(plStat.maxTaken || 0, taken);
      if (taken > 2 * PL.RULES_A_DAY) fail(`${today}: ${taken} rules of the placement test to check in one day (${PL.RULES_A_DAY} a day)`);
    }
    const P = cxPlanner(), parts0 = cxTodayParts();
    const sizes0 = parts0.map(p => p.part + (p.sec ? ":" + p.sec.slice(3) : "") + "=" + cxPartSize(p)).join(" ");
    const freshSecs = new Set(parts0.filter(p => ["testout", "sheet", "checkpoint"].includes(p.part) && !cxSecState(p.sec)).map(p => p.sec));
    if (freshSecs.size > (P.status === "red" ? 2 : 1)) fail(`${today}: ${freshSecs.size} new sections (${P.status})`);
    stats.newSecs += freshSecs.size;
    const texts0 = cxJournalList().filter(e => !/^drill:/.test(e.p)).length, cx0 = stats.cxAnswers;
    // Every 4th day everything right: the plan must be met by Today alone.
    const allRight = day % 4 === 3;
    perfect = allRight;
    // yesterday's slips missed again: in today's first session (a fix comes first)
    const waited = Object.keys(S.words).filter(k => { const ws = S.words[k]; return ws && ws.tmw && ws.tmw < today && (ws.lrn || ws.rp || ws.fl) && !/^vx_cell/.test(k); });
    if (waited.length) {
      const first = lenOf("regular");
      lenStats.waited += waited.length; lenStats.waitedFirst += waited.filter(k => first.keys.includes(k)).length;
      // (they come right after the repairs: a fix asked before one of them that isn't there is wrong)
      const missing = waited.filter(k => !first.keys.includes(k) && S.words[k] && !S.words[k].rt);
      const before = first.keys.filter(k => { const ws = S.words[k]; return ws && (ws.lrn || ws.fl) && !ws.rp && !waited.includes(k); });
      // (words and verb items are two queues, each with its own share of the session: a
      // verb fix beside a full words side isn't a word pushed back — like with like)
      const isV = k => /^vx_/.test(k), jumped = before.filter(k => missing.some(m => isV(m) === isV(k)));
      if (missing.length && jumped.length) fail(`${today}: yesterday's slips missed again (${missing.join(", ")}) wait behind other fixes (${jumped.slice(0, 3).join(", ")})`);
    }
    let n = 0;
    while (n++ < (LEN === "quick" ? 20 : 10)) { // (a Quick session is half a Regular one)
      if (!await playSession(allRight)) break;
      off += 20 * 60000; invalidatePathScan();
      checkLengths(`${today} after session ${n}`);
      // (the learner does the day: until the plan's count is reached and Today has nothing left)
      if ((S.quests.m.ok || 0) >= target && !cxTodayParts().length && pathOwed(true).total === 0) break;
    }
    const c = cardNow();
    if (c.owed === 0) { if (c.fix || c.due) fail(`${today}: nothing left to ask, but the card says 🩹 ${c.fix} · 📚 ${c.due}`); else lenStats.endsAtZero++; }
    const left = cxTodayParts();
    if (left.length) fail(`${today}: course parts left at the end of the day: ${left.map(p => p.part).join(", ")}`);
    const texts = cxJournalList().filter(e => !/^drill:/.test(e.p)).length - texts0;
    if (texts > 1) fail(`${today}: ${texts} writing prompts in one day`);
    // the writing plan: never two days running, 3 a week at most
    const wd = cxWriteDays().filter(d => !SAVE || d >= day0);
    if (wd.some((d, i) => i && daysBetween(wd[i - 1], d) < 2)) fail(`${today}: two writing days in a row (${wd.slice(-4).join(", ")})`);
    if (cxWriteWeek(today, wd) > 3) fail(`${today}: ${cxWriteWeek(today, wd)} texts this week`);
    // mix-ups: both sides, 3 at most a word, only between met words
    Object.entries(S.words).forEach(([k, ws]) => {
      if (!ws || !ws.mix) return;
      const ks = Object.keys(ws.mix);
      if (ks.length > 3) fail(`${today}: ${k} has ${ks.length} mix-up pairs`);
      ks.forEach(o => { const ow = S.words[o]; if (!ow || !ow.st || !ow.mix || !ow.mix[k]) fail(`${today}: mix-up ${k} → ${o} on one side only`); });
    });
    // (the plan as it is now: a passed test-out trims it during the day — cxPlanTrim)
    const planNow = S.path.plan && S.path.plan.day === today ? S.path.plan : plan, targetNow = planNow ? planNow.target : target;
    const met = (S.quests.m.ok || 0) >= targetNow;
    if (met) stats.metDays++;
    if (allRight) {
      stats.perfectDays++;
      // The course's share of the plan, and what it credited (its parts all done)
      const cxPlan = planNow && planNow.cx ? cxPlanTarget(planNow.cx) : 0, cxGot = Object.values(S.course.dq || {}).reduce((a, b) => a + b, 0);
      const more = buildPathQueue("regular").items.filter(isQ).length;
      if (met) stats.perfectMet++;
      else if (cxGot < cxPlan) fail(`${today}: every answer right, the plan not met (${S.quests.m.ok}/${targetNow}) — the course credited ${cxGot} of its ${cxPlan} (the morning's parts: ${(planNow.cx.parts || []).join(" ")}) — planned ${sizes0}${planNow.cx.cut ? " (cut " + JSON.stringify(planNow.cx.cut) + ")" : ""}; credited ${JSON.stringify(S.course.dq)} · ${trace.join(" · ")}`);
      else { stats.wordShort++; log.push(`${today}: every answer right, ${S.quests.m.ok}/${targetNow} — the course gave its ${cxGot}/${cxPlan}; the words side short after ${n - 1} sessions (${more} more cards in Today)`); }
    }
    // some days a few rounds more, with nothing owed: whole sessions, other words each time
    if (day % 5 === 2 && c.owed === 0 && (S.quests.m.ok || 0) >= targetNow) {
      const seen = new Set();
      for (let k = 0; k < 2; k++) {
        const w = buildPathQueue(LEN, { practice: true }).items.filter(x => x.w && !x.warm).map(x => wordKey(x.w));
        if (w.length < PATH.SESSION_LENGTHS[LEN] && w.length < scan0.met / 4) fail(`${today}: extra practice of ${w.length} cards`);
        if (!await playSession(allRight)) fail(`${today}: nothing owed, no extra practice`);
        off += 20 * 60000; invalidatePathScan();
        w.forEach(x => seen.add(x));
      }
      // (the words that can be asked: no rule, no retired card, none that waits for tomorrow)
      const askable = Object.keys(S.words).filter(k => { const ws = S.words[k], i = k.lastIndexOf("_"), dk = getDeck(k.slice(0, i)); return ws.st && !ws.rt && !ws.sk && !slipWaits(ws) && dk && dk.words[+k.slice(i + 1)]; }).length;
      if (seen.size < Math.min(PATH.SESSION_LENGTHS[LEN], askable * 0.9)) fail(`${today}: two extra rounds with ${seen.size} words between them, of ${askable}`);
    }
    days.push({ d: today, target: targetNow, ok: S.quests.m.ok || 0, sessions: n, parts: parts0.map(p => p.part[0] + (p.sec ? ":" + p.sec.slice(3) : "")).join(" "), cx: stats.cxAnswers - cx0, text: texts, gap: cxGap(), status: P.status });
    if (day % 10 === 9) roundTrips(today);
  }
  roundTrips("the end"); log.push(sizes); log.push(`grammar rules due in one morning: ${ruleDue} at most · the longest one waited: ${ruleWait} study days${ruleWho} · a bonus lesson's ${bonusWait}`);

  const scan1 = pathScan(true);
  log.push(`cards by stage 0-7: ${stages0} → ${stagesNow()} · met/known ${level0} → ${scan1.met}/${scan1.known}`);

  // ── the logs agree ──
  const L = buildLearningReport(), U = buildUsageReport();
  const open = cxJournalList().filter(e => !e.c);
  if (!/## MY WRITING/.test(L) || open.some(e => !L.includes(e.t))) fail("the learning log misses a text to correct");
  const wr = readWr(U).map((n, i) => n - wr0[i]);
  if (wr[0] !== stats.texts || wr[1] !== stats.words) fail(`usage report: ✍️ ${wr[0]} texts / ${wr[1]} words, written ${stats.texts} / ${stats.words}`);
  const cxAll = readCx(U) - cxAll0;
  if (cxAll < stats.cxAnswers) fail(`usage report: ${cxAll} course answers, given ${stats.cxAnswers}`);
  const rules = Object.keys(S.words).filter(k => /^cx_/.test(k)).length, started = Object.keys(CX.rules).filter(r => (cxRuleWS(r) || {}).st).length;
  if (rules !== started) fail(`${rules} rule items, ${started} rules started`);
  const done = CX.sections.filter(s => s.built && (s.sheets.length || s.checkpoint) && cxSecDone(s.id)).length;
  log.push(`lengths checked ${lenStats.checked} (the day's end in Regular = Long: ${lenStats.sameAtEnd}; a lesson bigger than Regular's room left, waiting for the next session: ${lenStats.lessonWaits}) · days ending at 🩹 0 · 📚 0: ${lenStats.endsAtZero} · slips missed again that waited for the next day: ${lenStats.waited} (in its first session: ${lenStats.waitedFirst})`);
  log.push(`sections done: ${done} · rules started ${started} · texts ${stats.texts} · gap now ${cxGap()} days · planner ${cxPlanner().status}`);
  // the lessons this run is for: done, every rule of theirs in review, answered in Today and moving
  if (MUST.length) {
    const rows = MUST.map(id => {
      const sec = CX.byId[id], st = sec.rules.map(x => cxRuleWS(x) || {}), verb = !!(sec.verb && sec.verb.length);
      // (a verb lesson's rules are the verb track's: here its drill sentences count, asked in the mixes)
      const n = verb ? sec.sets.reduce((a, x) => a + ((S.course.ds[x] || [])[1] || 0), 0) : st.reduce((a, w) => a + (w.correct || 0) + (w.wrong || 0), 0);
      if (!cxSecDone(id)) fail(`${id}: not done in ${DAYS} days`);
      if (sec.checkpoint) return `${id}: the checkpoint, done`; // (it asks the other lessons' rules: none of its own)
      const none = sec.rules.filter((x, i) => !st[i].st);
      if (none.length) fail(`${id}: rules never started: ${none.join(", ")}`);
      const still = sec.rules.filter((x, i) => st[i].st && !(st[i].correct || st[i].wrong));
      if (!n) fail(`${id}: ${verb ? "its drills" : "its rules"} were never asked`);
      return `${id} ${n} answers${verb ? " in its drills" : ", stages " + st.map(w => w.st || 0).join("")}${still.length ? ` (not asked yet: ${still.join(", ")})` : ""}`;
    });
    log.push("lessons this run must reach:\n  " + rows.join("\n  "));
  }
  if (PLACE >= 0) {
    const av = k => (plStat.days.reduce((a, d) => a + d[k], 0) / plStat.days.length).toFixed(1), left = PLACE ? placeChecksLeft() : 0, late = !PLACE ? 0 : placeCheckKeys().filter(k => S.words[k].dueAt < studyDayStart(0)).length;
    log.push(`placed at ${plStat.res.at}: ${plStat.res.words} words, ${plStat.res.per} a day · ${plStat.res.known} of ${plStat.res.of} grammar skills done, ${plStat.res.unsure} unsure · checks answered ${plStat.checks} (${plStat.missed} missed), left ${left}, late ${late} · due a day: checks ${av(0)}, words ${av(1)} (at most ${plStat.maxDue}), rules ${av(2)} (at most ${Math.max(...plStat.days.map(d => d[2]))}) · new words asked first ${plStat.asked}, known ${plStat.known}`);
    if (DAYS >= 20 && plStat.res.words > 100 && plStat.checks < Math.min(plStat.res.words, plStat.res.per * DAYS * 0.8) * (1 - SKIP)) fail(`only ${plStat.checks} of the placement's words checked in ${DAYS} days`);
  }
  if (MIX) {
    const made = mixEv.new, sorted = mixEv.sorted;
    const open = Object.values(S.words).reduce((n, ws) => n + (ws && ws.mix ? Object.keys(ws.mix).length : 0), 0) / 2;
    const [mpNew, mpSorted, vs, bo] = mixDays().map((n, i) => n - mix0[i]);
    if (mpNew !== made || mpSorted !== sorted) fail(`usage log: mix-ups ${mpNew} new / ${mpSorted} sorted, events ${made} / ${sorted}`);
    if (!(U.includes(`open now ${Math.round(open)}`))) fail(`usage report: open pairs not ${Math.round(open)}`);
    if (mixStats.typed && !made) fail("mix-ups typed but no pair made");
    // the usage log agrees: verb cards in a sentence, bonus rounds offered; the learning log lists open pairs
    if (vs !== mixStats.sentence) fail(`usage log: ${vs} verb answers in a sentence, asked ${mixStats.sentence}`);
    // (the report has the line only when there were some — the French verb track asks none yet: PLAN-FR.md §10)
    if (vs ? !U.includes(`Verb exercises asked in an old card's sentence: ${vs + mix0[2]} `) : U.includes("asked in an old card's sentence")) fail("usage report: the sentence line doesn't say " + vs);
    if (bo !== mixStats.bonusSeen) fail(`usage log: ${bo} bonus rounds offered, seen ${mixStats.bonusSeen}`);
    if (open && !/Being practised as pairs in Today now: /.test(L)) fail("the learning log doesn't list the open pairs");
    if (DAYS >= 20 && made && !sorted) fail("no mix-up pair sorted in " + DAYS + " days");
    if (made && !mixStats.partners) fail("no partner ever asked");
    log.push(`mix-ups: typed ${mixStats.typed} · pairs made ${made} · again ${mixEv.again} · sorted ${sorted} · open ${open} · partners asked ${mixStats.partners} · verb cards in a sentence ${mixStats.sentence} (${mixStats.sentenceOk} take their form) · sessions' bonus checked ${mixStats.bonusChecked}`);
  }
  return { fails, log, stats, days };
}, [DAYS, ACC, SEED, SKIP, MIX, APP, MUST, !!SAVE || PLACE >= 0, LEN, PLACE, GRAM, KNOW, ASK, DEADLINE]);

console.table(process.argv.includes("--all") ? r.days : r.days.filter((_, i) => i % 3 === 0 || i === r.days.length - 1));
r.log.forEach(l => console.log(l));
console.log(JSON.stringify(r.stats));
r.fails.forEach(f => console.log("✗", f));
if (errors.length) console.log("page errors:", errors.slice(0, 5));
const ok = !r.fails.length && !errors.length;
console.log(`sim-app: ${ok ? "passed" : "FAILED"}`);
await browser.close();
process.exit(ok ? 0 : 1);
