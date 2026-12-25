// ── 🎯 THE PLACEMENT TEST ─────────────────────
// Where a learner who isn't new starts — at a level, or in the middle of
// one. Both apps. Words and grammar are tested apart, because they often
// stand at different places:
//
//   words    level after level, a word from a different topic each time:
//            pick its meaning from four, or "I don't know". 8 of 10 right
//            moves up a level; the level that stops it is estimated (up to
//            15 questions), so half an A2 is half an A2.
//   grammar  every lesson is a skill, a big verb lesson one skill a tense.
//            The next question is always the one that tells most (an answer
//            says something about the easier and the harder lessons too),
//            until nothing useful is left to ask (at most PL.G_MAX).
//
// Nothing changes until the result is accepted. Then (placeApply):
//   words    the topics known are met: ⭐ Strong but only ASSUMED (ws.pc),
//            like a skipped word (ws.sk 2: no XP, no achievements). Every
//            one of them is asked once, typed, as an ordinary due review —
//            a few a day, spread over the coming weeks. Right: really ⭐,
//            back in a month. Wrong: it's a new word, learnt like any other
//            (placeCheck, called by srsReview). In the level where the test
//            stopped, a new word is asked before it is taught (S.placement.ask).
//   lessons  known: done, its rules in review at stage 3, their first dates
//            spread over four weeks or more. Not sure: the lesson opens with its
//            short test (sec.q; any level). A lesson taken as known whose
//            rules are then missed comes back (placeRuleMissed).
//   verbs    a tense known: its sheets count as passed (score 1: the real
//            quiz always beats it), so it opens; its rules in review as the
//            lessons'. Irregular verbs are never assumed.
//   the rest what was studied already is never touched. The mock exam waits
//            for the next one; no XP, no streak, no achievements.
//
//   S.placement (synced — sync-merge.js: the later test's, `un` the highest)
//     n      this placement's number (every record it made carries it)
//     un     the placements up to this number were taken back
//     at/day when it was applied
//     pos    [share of each level's words taken as known]
//     ask    level ids whose new words are asked before they're taught;
//     aq     [asked, known] — it stops when hardly any is known
//     sh     verb sheets counted as passed · tu { unit: its state before }
//     ul     decks whose words were all unlocked · mk the mock that waits
//     per    checks a day · sp the finish date they're spread for
// The answers of a test under way stay on this device (PL_DRAFT).
// ─────────────────────────────────────────────

const PL = {
  W_PASS: 8, W_N: 10, W_MAX: 15,         // words: right to move up, asked a level, asked where it stops
  G_MIN: 15, G_MAX: 30, G_EACH: 2,       // grammar: questions at least before lessons are skipped, at most, a skill at most
  KNOWN: 0.85, UNSURE: 0.35, SURER: 0.96, // how sure a skill is known: taken as known · its short test first · for "a bit earlier"
  PER_DAY: 15, PER_MAX: 40, SPREAD: 120, // words checked a day: usual, at most; the days a big pile may take
  RULES_A_DAY: 4, RULE_DAYS: 28, RULE_ST: 3, // first dates of the rules taken as known: 4 a day, over four weeks at least
  UNDO_DAYS: 7, HINT_WORDS: 30, ASK_MIN: 0.2,
};
const PL_DRAFT = (typeof STORAGE_KEY !== "undefined" ? STORAGE_KEY : "gv5") + "_placement";
const plT = (s, ...a) => cxT(s, ...a);
function placeOn() { return typeof cxOn === "function" && cxOn() && typeof vocabGroups === "function"; }

// ── THE WORD TEST ─────────────────────────────
// ans: [{ g: level index, r: 1 right · 0 wrong · -1 "I don't know", d?, i? }]
// One level's answers → { n, right, done, pass, share } (share: of its words, guessing taken out).
function plWordLevel(list) {
  const n = list.length, right = list.filter(a => a.r === 1).length, wrong = list.filter(a => a.r === 0).length;
  const share = n ? Math.max(0, Math.min(1, (right - wrong / 3) / n)) : 0;
  const out = (done, pass) => ({ n, right, done, pass, share: pass ? 1 : share });
  if (n < 5) return out(false, false);
  if (n === 5 && !right) return out(true, false);
  if (n <= PL.W_N && right >= PL.W_PASS) return out(true, true);
  if (n < PL.W_N) return n >= PL.W_PASS && right <= 1 ? out(true, false) : out(false, false);
  if (right <= 3) return out(true, false);
  if (n < PL.W_MAX) return out(false, false);
  return out(true, right >= Math.ceil(PL.W_MAX * PL.W_PASS / PL.W_N));
}
// The whole word test: → { next: the level to ask from (-1: over), levels, pos: [share taken as known a level] }
function plWordState(ans, nLevels) {
  const levels = [];
  let next = -1;
  for (let g = 0; g < nLevels; g++) {
    const L = plWordLevel(ans.filter(a => a.g === g));
    levels.push(L);
    if (!L.done) { next = g; break; }
    if (!L.pass) break;
  }
  const pos = Array.from({ length: nLevels }, (_, g) => {
    const L = levels[g];
    if (!L || !L.done) return 0;
    return L.pass ? 1 : plQuarter(L.share);
  });
  return { next, levels, pos };
}
// (a share of a level, in quarters, rounded down a little)
function plQuarter(s) { return s < PL.ASK_MIN ? 0 : s < 0.4 ? 0.25 : s < 0.62 ? 0.5 : 0.75; }
// Where the words stand on one line: 0 … number of levels.
function plWordPos(pos) { return pos.reduce((s, x) => s + x, 0); }

// A word whose meaning anybody could guess from its look says nothing.
function plLookAlike(w) {
  const bare = s => normalize(String(s || "")).replace(/^(der|die|das|le|la|les|l|un|une|el|los|las|to|the|a) /, "").trim();
  const t = bare(gameForm(w));
  if (!t) return true;
  return String(gamePrompt(w)).split(/[\/,;()]| or | o /).map(bare).filter(Boolean).some(p => {
    if (p === t || (p.length >= 4 && t.length >= 4 && p.slice(0, 4) === t.slice(0, 4))) return true;
    return 1 - levenshtein(p, t) / Math.max(p.length, t.length) >= 0.55;
  });
}
function plDeckOk(d) { return !(typeof VX_LEGACY_DECKS !== "undefined" && VX_LEGACY_DECKS.has(d.id)); }
// The next word of level g: from a topic not asked yet.
function plWordPick(ans, g, rnd = Math.random) {
  const group = vocabGroups()[g];
  const used = new Set(ans.map(a => a.d + "_" + a.i)), times = {};
  ans.forEach(a => { times[a.d] = (times[a.d] || 0) + 1; });
  const mix = a => a.map(x => [rnd(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const decks = mix(group.decks.filter(plDeckOk)).sort((a, b) => (times[a.id] || 0) - (times[b.id] || 0));
  for (const d of decks) for (const i of mix(d.words.map((_, k) => k)).slice(0, 40)) {
    if (used.has(d.id + "_" + i)) continue;
    const w = pathWord(d.id, i);
    if (gamePrompt(w).length > 40 || gameForm(w).length > 32 || plLookAlike(w)) continue;
    const pool = group.decks.filter(plDeckOk).flatMap(x => x.words.map((_, k) => pathWord(x.id, k)));
    const others = pickDistractors(w, pool, 3, gameForm, o => !plLookAlike(o));
    if (others.length < 3) continue;
    return { g, d: d.id, i, w, opts: mix([{ t: gamePrompt(w), ok: true }, ...others.map(o => ({ t: gamePrompt(o), ok: false }))]) };
  }
  return null;
}

// ── THE GRAMMAR TEST ──────────────────────────
// The skills, easiest first: every lesson of the course but the checkpoints,
// the conversation units and the post-B1 bonus; a verb lesson one a tense.
const PL_LV = { A1: 0, A2: 1, B1: 2 };
function plSkills() {
  const out = [];
  CX.sections.forEach((s, k) => {
    if (s.prio === "C" || !s.built || s.checkpoint || s.kind === "recap" || s.kind === "scenario" || PL_LV[s.level] === undefined) return;
    if (!cxIsVerb(s)) { out.push({ id: s.id, sec: s.id, lv: PL_LV[s.level], k, items: plItems(s, null) }); return; }
    const units = new Map();
    s.verb.forEach(id => { const u = (vxSheet(id) || {}).unit || "?"; if (!units.has(u)) units.set(u, []); units.get(u).push(id); });
    let j = 0;
    units.forEach((sheets, unit) => out.push({ id: s.id + ":" + unit, sec: s.id, unit, sheets, lv: PL_LV[s.level], k: k + (j++) / 100, items: plItems(s, sheets) }));
  });
  return out.sort((a, b) => a.lv - b.lv || a.k - b.k);
}
// What a skill can ask: its own lesson's items, typed or built (a guess
// would say little) — a choice only where the lesson has nothing else.
function plItems(s, sheets) {
  const all = [];
  s.sets.forEach(id => {
    const set = CX.sets[id];
    if (!set || set.gen) return;
    (set.items || []).forEach((item, i) => {
      const k = cxItemKind(set, item), a = String((item.a || [])[0] || "");
      if (item.ear || !a || !["type", "transform", "compose", "pick"].includes(k)) return;
      if (sheets && !(item.r || []).some(r => sheets.includes((String(r).match(/^gs:([^.]+)/) || [])[1]))) return;
      if (!sheets && !(item.r || []).some(r => s.rules.includes(r))) return;
      // (short ones: the test asks a rule, not a page of vocabulary)
      const cost = (k === "type" ? 0 : k === "pick" ? 9 : 2) + (a.split(/\s+/).length > 8 ? 4 : 0) + (String(item.q || "").length > 90 ? 2 : 0);
      all.push({ set: id, i, item, cost });
    });
  });
  const best = all.filter(e => e.cost < 4);
  return best.length >= 4 ? best : all;
}
const PL_GRID = Array.from({ length: 61 }, (_, i) => -0.15 + i * 0.022);
const plSig = x => 1 / (1 + Math.exp(-x));
// How likely each skill is known: a learner stands somewhere on the line of
// skills (a loose prior from the word test, `at` 0…1), and each answer
// about a skill moves both that skill and the line.
//   ans: [{ s: skill index, r: 1 · 0 · -1 }]
function plPosterior(n, ans, at = null) {
  const pk = 0.9, pu = 0.1, kT = 14, d = i => (i + 0.5) / n;
  const ev = Array.from({ length: n }, () => [1, 1]);
  ans.forEach(a => { if (a.s < 0 || a.s >= n) return; const e = ev[a.s]; e[0] *= a.r === 1 ? pk : 1 - pk; e[1] *= a.r === 1 ? pu : a.r === -1 ? 0.97 : 1 - pu; });
  const asked = ev.map((e, i) => i).filter(i => ev[i][0] !== 1 || ev[i][1] !== 1);
  const lw = PL_GRID.map(g => {
    let l = at === null ? 0 : -0.5 * Math.pow((g - at) / 0.35, 2);
    asked.forEach(i => { const p = plSig(kT * (g - d(i))); l += Math.log(p * ev[i][0] + (1 - p) * ev[i][1]); });
    return l;
  });
  const m = Math.max(...lw), w = lw.map(x => Math.exp(x - m)), sum = w.reduce((a, b) => a + b, 0);
  return ev.map((e, i) => PL_GRID.reduce((P, g, k) => { const p = plSig(kT * (g - d(i))); return P + w[k] / sum * (p * e[0] / (p * e[0] + (1 - p) * e[1])); }, 0));
}
// The skill to ask next: the least certain one (-1: nothing useful left).
function plGramNext(skills, ans, at = null) {
  if (ans.length >= PL.G_MAX) return -1;
  const P = plPosterior(skills.length, ans, at), n = skills.map((_, i) => ans.filter(a => a.s === i).length);
  let best = -1, bv = 0.1;
  skills.forEach((s, i) => {
    if (n[i] >= PL.G_EACH || s.items.length <= n[i]) return;
    const h = Math.min(P[i], 1 - P[i]) / (1 + 0.6 * n[i]);
    if (h > bv + 1e-9) { bv = h; best = i; }
  });
  // (sure already, but lessons would be skipped on a handful of answers: some of them are asked too)
  if (best < 0 && ans.length < PL.G_MIN) skills.forEach((s, i) => { if (!n[i] && P[i] >= PL.KNOWN && s.items.length && (best < 0 || P[i] < P[best])) best = i; });
  return best;
}
function plGramPick(skill, ans, rnd = Math.random) {
  const used = new Set(ans.map(a => a.q));
  const pool = skill.items.filter(e => !used.has(e.set + "#" + e.i));
  if (!pool.length) return null;
  const low = Math.min(...pool.map(e => e.cost)), near = pool.filter(e => e.cost <= low + 2);
  return near[Math.floor(rnd() * near.length)];
}

// ── THE RESULT ────────────────────────────────
// A test's answers → where to start. earlier: "a bit earlier" — half a
// level less in the words, and only the surest lessons taken as known.
function plResult(T, earlier = false) {
  const groups = vocabGroups(), W = plWordState(T.w || [], groups.length), skills = plSkills();
  let at = plWordPos(W.pos);
  if (earlier) at = Math.max(0, at - 0.5);
  const pos = groups.map((_, g) => Math.max(0, Math.min(1, at - g)));
  // the topics taken as known: whole ones — those answered right first, those missed last
  const right = new Map();
  (T.w || []).forEach(a => right.set(a.d, (right.get(a.d) || 0) + (a.r === 1 ? 1 : -1)));
  const decks = [];
  groups.forEach((g, gi) => {
    if (pos[gi] >= 1) { g.decks.forEach(d => decks.push(d.id)); return; }
    if (!(pos[gi] > 0)) return;
    const own = g.decks.filter(plDeckOk), all = own.reduce((s, d) => s + d.words.length, 0);
    const score = d => right.has(d.id) ? Math.sign(right.get(d.id)) : 0;
    let n = 0;
    own.map((d, k) => [d, k]).sort((a, b) => score(b[0]) - score(a[0]) || a[1] - b[1]).forEach(([d]) => {
      if (n + d.words.length / 2 <= pos[gi] * all) { decks.push(d.id); n += d.words.length; }
    });
  });
  // the levels where a new word is asked before it's taught: known in part, or below where the test stood
  const ask = groups.filter((g, gi) => pos[gi] < 1 && (pos[gi] > 0 || (W.levels[gi] && W.levels[gi].done && W.levels[gi].share >= PL.ASK_MIN))).map(g => g.id);
  // (no grammar asked — hardly any word known: every lesson from the start)
  const P = (T.g || []).length ? plPosterior(skills.length, T.g, plAt(W.pos)) : skills.map(() => 0);
  const need = earlier ? PL.SURER : PL.KNOWN;
  const sk = skills.map((s, i) => ({ id: s.id, sec: s.sec, unit: s.unit, sheets: s.sheets, lv: s.lv, p: P[i], st: P[i] >= need ? "known" : P[i] >= PL.UNSURE ? "unsure" : "new" }));
  return { pos, at, decks, ask, skills: sk, levels: W.levels };
}
// The word test's place on the grammar's line (0…1) — its starting guess.
function plAt(pos) { return Math.max(0.05, Math.min(1, plWordPos(pos) / Math.max(1, pos.length))); }
function plEmpty(R) { return !R.decks.length && !R.skills.some(s => s.st !== "new"); }

// ── PUTTING IT IN PLACE ───────────────────────
function placeData() { return S.placement && typeof S.placement === "object" ? S.placement : null; }
// Checks a day: enough to be through a big pile in PL.SPREAD days, or well before the finish date.
function placePerDay(n) {
  let per = Math.max(PL.PER_DAY, Math.min(30, Math.ceil(n / PL.SPREAD)));
  if (typeof pathDeadlineOn === "function" && pathDeadlineOn()) per = Math.max(per, Math.min(PL.PER_MAX, Math.ceil(n / Math.max(14, pathDaysLeft() - 45))));
  return per;
}
// Dates for the words to check, from tomorrow on, `per` a day. The level
// known in part first (most gaps), then down the levels; the topics mixed.
function placeSpread(keys, per, from = 1) {
  const gi = {}; vocabGroups().forEach((g, i) => g.decks.forEach(d => { gi[d.id] = i; }));
  const lv = k => gi[k.slice(0, k.lastIndexOf("_"))] || 0;
  keys.slice().sort((a, b) => lv(b) - lv(a) || hashString(a) - hashString(b) || (a < b ? -1 : 1))
    .forEach((k, i) => { S.words[k].dueAt = studyDayStart(from + Math.floor(i / per)); });
}
function placeRuleDays(n) { return Math.max(PL.RULE_DAYS, Math.ceil(n / PL.RULES_A_DAY)); }
function placeCheckKeys() { return Object.keys(S.words || {}).filter(k => S.words[k] && S.words[k].pc); }
function placeChecksLeft() { return placeData() ? placeCheckKeys().length : 0; }
// Those of the days missed: to the first days with room for them.
function placeCatchUp(keys, per, today) {
  const start = studyDayStart(0), late = keys.filter(k => S.words[k].dueAt < start), by = {};
  if (!late.length) return 0;
  keys.forEach(k => { if (S.words[k].dueAt >= start) { const d = daysBetween(today, clockDayOf(S.words[k].dueAt)); by[d] = (by[d] || 0) + 1; } });
  let d = 0;
  late.sort().forEach(k => { while ((by[d] || 0) >= per) d++; by[d] = (by[d] || 0) + 1; S.words[k].dueAt = studyDayStart(d); });
  return late.length;
}
// Every study day: words and rules left over from days missed go to the end
// of the row instead of piling up; a finish date set since spreads them again.
let _plTick = "";
function placeTick() {
  const D = placeData();
  if (!D || !D.n) return;
  const today = studyToday(), dl = (typeof pathDeadlineOn === "function" && pathDeadlineOn() && S.path.deadline) || "";
  if (_plTick === today + "|" + dl + "|" + D.n) return;
  _plTick = today + "|" + dl + "|" + D.n;
  const keys = placeCheckKeys(), rules = Object.keys(S.words).filter(k => S.words[k] && S.words[k].pl);
  let moved = placeCatchUp(rules, PL.RULES_A_DAY, today);
  if (keys.length && (D.sp || "") !== dl) { D.sp = dl; D.per = placePerDay(keys.length); placeSpread(keys, D.per, D.day === today ? 1 : 0); moved = 1; }
  else moved += placeCatchUp(keys, D.per || PL.PER_DAY, today);
  if (!moved) return;
  invalidatePathScan();
  if (typeof saveState === "function") saveState();
}
// What was studied is left alone: only a word, a rule or a lesson never started is placed.
function placeApply(R) {
  if (!placeOn()) return null;
  migrateCourse();
  const ach = placeAchLevels();
  // (taken again: what the earlier test only assumed goes first)
  if (placeData() && S.placement.n > (S.placement.un || 0)) { S.placement.un = S.placement.n; placeSweep(true); }
  const today = studyToday(), now = Date.now(), old = placeData() || {}, n = Math.max(old.n || 0, old.un || 0) + 1;
  const D = { v: 1, n, un: old.un || 0, at: now, day: today, pos: R.pos.map(x => Math.round(x * 100) / 100), ask: R.ask, aq: [0, 0], sh: [], tu: {}, ul: [], per: PL.PER_DAY, sp: "" };
  if (S.path) { S.path.welcomed = true; S.path.skipFixed = true; } // (skipRetrofit lifts a level that holds skipped words: not this)
  D.mk = typeof cxMockKeyAt === "function" ? cxMockKeyAt(today) : "";

  // the verbs' tenses: their sheets
  const V = S.verb && typeof vxOn === "function" && vxOn() ? S.verb : null;
  const rules = []; // [key, how sure]
  if (V) {
    R.skills.filter(s => s.unit && s.st === "known").forEach(s => s.sheets.forEach(id => {
      if (vxSheetPassed(id)) return;
      V.sh[id] = 1; D.sh.push(id);
    }));
    VX_UNITS.forEach(u => { D.tu[u.id] = vxUnitState(u.id); });
  }
  // the lessons
  const C = S.course;
  if (!C.since) C.since = today;
  const fresh = id => { const st = cxSecState(id); return !st || !((st.st || 0) > 0 || st.to !== undefined || st.at || st.ok); };
  R.skills.filter(s => !s.unit && fresh(s.sec)).forEach(s => {
    if (s.st === "known") { C.sec[s.sec] = { st: 3, pl: n }; cxSection(s.sec).rules.forEach(r => rules.push([CX_DECK, r, s.p])); }
    else if (s.st === "unsure") C.sec[s.sec] = { st: 0, q: 1, pl: n };
  });
  // the conversation units of a level whose lessons are known: a short test, never just skipped
  CX.sections.filter(s => s.kind === "scenario" && s.prio !== "C" && s.built && fresh(s.id)).forEach(s => {
    const L = R.skills.filter(x => x.lv === PL_LV[s.level]), known = L.filter(x => x.st === "known").length;
    if (L.length && known >= L.length * 0.8) C.sec[s.id] = { st: 0, q: 1, pl: n };
  });
  // a part whose every lesson is known: its checkpoint with it
  CX.sections.filter(s => s.checkpoint && fresh(s.id)).forEach(s => {
    const L = CX.sections.filter(x => x.stage === s.stage && x !== s && x.kind !== "recap" && x.prio !== "C");
    if (L.length && L.every(x => cxSecDone(x.id)) && L.some(x => (cxSecState(x.id) || {}).pl === n || (x.verb || []).some(id => D.sh.includes(id)))) C.sec[s.id] = { st: 3, pl: n };
  });
  // (the rules of a tense only once it is open: known in part, it opens with its other sheets)
  if (V) { placeQuietTick(); vxCatalogReset(); }
  if (V) vxCatalog().filter(it => it.kind === "r" && D.sh.includes(it.sheet) && vxUnitOpen(it.unit)).forEach(it => {
    const s = R.skills.find(x => x.sheets && x.sheets.includes(it.sheet));
    rules.push([VX_DECK, it.id, s ? s.p : 1]);
  });
  // the rules known: in review, their first dates spread — the least sure first
  const todo = rules.filter(([d, r]) => !(S.words[d + "_" + r] && S.words[d + "_" + r].st)).sort((a, b) => a[2] - b[2] || hashString(a[1]) - hashString(b[1]));
  const span = placeRuleDays(todo.length);
  todo.forEach(([d, r], i) => {
    const ws = getWS(d, r);
    ws.st = PL.RULE_ST; ws.pk = Math.max(ws.pk || 0, PL.RULE_ST); ws.pl = n; ws.sAt = now;
    ws.dueAt = studyDayStart(1 + Math.floor(i * span / Math.max(todo.length, span)));
    delete ws.lrn;
  });

  // the words: whole topics (a grammar deck only once its tense is open)
  if (V) placeQuietTick();
  const keys = [];
  R.decks.forEach(id => {
    const d = getDeck(id);
    if (!d || (typeof vxGated === "function" && vxGated(id))) return;
    d.words.forEach((_, i) => {
      const k = id + "_" + i;
      if (isMet(id, i) || (typeof vxRetired === "function" && vxRetired(id, i))) return;
      const ws = getWS(id, i);
      ws.st = STAGE_STRONG; ws.pk = STAGE_STRONG; ws.sk = 2; ws.pc = n; ws.sAt = now; ws.mastered = true;
      ["lrn", "rp", "fl", "cf", "rc", "dropDay", "metOn"].forEach(f => delete ws[f]);
      keys.push(k);
    });
    if ((S.unlocked[id] || 0) < d.words.length) { S.unlocked[id] = d.words.length; D.ul.push(id); }
  });
  D.per = placePerDay(keys.length);
  D.sp = typeof pathDeadlineOn === "function" && pathDeadlineOn() ? S.path.deadline : "";
  placeSpread(keys, D.per);
  S.placement = D;
  invalidatePathScan();
  if (V) { vxCatalogReset(); placeQuietTick(); if (typeof vxMirror === "function") vxMirror(); }
  placeSettle(ach);
  if (typeof logEvent === "function") logEvent("placement", { n, pos: D.pos, words: keys.length, per: D.per, rules: todo.length, known: R.skills.filter(s => s.st === "known").length, unsure: R.skills.filter(s => s.st === "unsure").length });
  if (typeof saveState === "function") saveState();
  return { words: keys.length, per: D.per, rules: todo.length, n };
}
// The tenses that open now, without a toast, a log line or an achievement.
function placeQuietTick() {
  const was = _vxDry;
  _vxDry = true;
  try { invalidatePathScan(); vxUnitsTick(true); vxUnitsTick(true); } finally { _vxDry = was; }
}
// The day starts from the new place: its plan, its quests (none done yet), its counts.
function placeSettle(ach) {
  if (typeof _cxSimMemo !== "undefined") _cxSimMemo = null;
  invalidatePathScan();
  if (S.path) { S.path.plan = null; if (typeof pathEnsurePlan === "function") pathEnsurePlan(); }
  if (typeof questGenerate === "function" && S.quests && S.quests.list && S.quests.list.length && !S.quests.list.some(q => q && q.done) && !(S.quests.m && (S.quests.m.ok || 0) > 0)) { questGenerate({ salt: 7 }); invalidatePathScan(); }
  // Achievements: a ladder the test itself moves starts from there, quietly.
  if (ach && S.ach) { const nowAt = placeAchLevels(); Object.keys(nowAt).forEach(id => { if (nowAt[id] > (ach[id] || 0) && nowAt[id] > (S.ach[id] || 0)) S.ach[id] = nowAt[id]; }); }
}
function placeAchLevels() {
  if (typeof ACHIEVEMENTS === "undefined" || typeof migrateAch !== "function") return null;
  migrateAch();
  const out = {};
  ACHIEVEMENTS.forEach(a => { try { const v = a.value(); out[a.id] = a.tiers.filter(t => v >= t).length; } catch (e) {} });
  return out;
}

// ── THE CHECKS ────────────────────────────────
// A word taken as known, answered (srs.js srsReview). Right from memory, a
// slip of the pen included: known for real. A choice or a game says little:
// still to be typed. Wrong: a word to learn, met today like any new one.
function placeCheck(ws, ok, kind, now, res) {
  if (ok === true || ok === "near") {
    if (kind !== "recall") { if (ws.dueAt && ws.dueAt <= now) ws.dueAt = studyDayStart(2, now); return res; }
    delete ws.pc; delete ws.sk;
    if (ok === "near") ws.st = STAGE_KNOWN;
    scheduleStage(ws, now);
    res.to = ws.st; res.events.push("confirmed");
    return res;
  }
  // (a wrong pick in a game: its check comes now)
  if (kind !== "recall") { if (!ws.dueAt || ws.dueAt > now) ws.dueAt = studyDayStart(0, now); return res; }
  delete ws.pc; delete ws.sk; delete ws.cf; delete ws.rp; delete ws.fl;
  ws.st = 1; ws.pk = 1; ws.mastered = false; ws.k = 1;
  ws.lrn = 1; ws.sAt = now; ws.dueAt = now + RELEARN_MS; ws.metOn = studyToday();
  res.to = 1; res.events.push("tolearn");
  if (typeof invalidatePathScan === "function") invalidatePathScan();
  return res;
}
// A rule of a lesson taken as known, answered for the first time. Missed on
// half of its rules (two at least, one if it has one): the lesson wasn't
// known — its sheet comes in Today.
function placeRuleAnswered(rule, ok) {
  const ws = cxRuleWS(rule);
  if (!ws || !ws.pl) return; // (srs.js srsReview takes the mark off)
  const sec = (cxRule(rule) || {}).sec, st = sec && cxSecState(sec);
  if (ok || !st || !st.pl || st.at || st.st < 3) return;
  st.pm = (st.pm || 0) + 1;
  const n = cxSection(sec).rules.length;
  if (st.pm >= Math.max(Math.min(2, n), Math.ceil(n / 2))) {
    st.st = 1; st.re = 1; st.to = 0;
    invalidatePathScan();
    if (typeof logEvent === "function") logEvent("placement_back", { sec });
  }
}

// ── ASKED BEFORE IT'S TAUGHT ──────────────────
// A new word of a level known in part: do you know it? (mode-path.js renderPathLearn)
function placeAsks(w) {
  const D = placeData();
  if (!D || !w || w.vx || !(D.ask || []).length || D.un >= D.n) return false;
  const [n, k] = D.aq || [0, 0];
  if (n >= 15 && k / n < 0.15) return false; // hardly ever known: it only holds things up
  const g = vocabGroups().find(x => x.decks.some(d => d.id === w.deckId));
  return !!g && D.ask.includes(g.id) && plDeckOk({ id: w.deckId }) && !isMet(w.deckId, w.idx);
}
function placeAsked(known) { const D = placeData(); if (!D) return; const a = D.aq || [0, 0]; D.aq = [a[0] + 1, a[1] + (known ? 1 : 0)]; }
// Known: ⭐, seen again in a month — not one of today's new words.
function placeKnows(w) {
  const ws = getWS(w.deckId, w.idx);
  ws.st = STAGE_STRONG; ws.pk = STAGE_STRONG; ws.mastered = true;
  ws.lastAnsweredAt = Date.now(); ws.correct++; S.totalCorrect++;
  scheduleStage(ws, Date.now());
  if ((S.unlocked[w.deckId] || 0) < w.idx + 1) S.unlocked[w.deckId] = w.idx + 1;
  invalidatePathScan();
}

// ── TAKING IT BACK ────────────────────────────
function placeCanUndo() { const D = placeData(); return !!(D && D.n > (D.un || 0) && D.day && daysBetween(D.day, studyToday()) < PL.UNDO_DAYS); }
function placeUndo() {
  const D = placeData();
  if (!D) return;
  D.un = D.n; D.ask = [];
  placeSweep(true);
  placeSettle(null);
  if (typeof logEvent === "function") logEvent("placement_undo", { n: D.n });
  if (typeof saveState === "function") saveState();
}
// Everything a placement taken back had put there goes — never what has been
// answered or studied since. Runs at every load and sync (state.js migrate):
// another device may still bring those records in.
function placeSweep(first = false) {
  const D = placeData();
  if (!D || !placeOn()) return;
  const C = S.course && S.course.sec ? S.course.sec : {};
  // a lesson sent back to its sheet on one device, still "done" from the other
  Object.values(C).forEach(st => { if (st && st.re && st.st >= 3 && !st.at) st.st = 1; });
  const live = D.n > (D.un || 0);
  let n = 0;
  // a tense's sheets (score 1: only ever from a placement) and its state, where they aren't this one's
  if (S.verb && S.verb.sh && typeof vxOn === "function" && vxOn()) {
    Object.keys(S.verb.sh).forEach(id => { if (S.verb.sh[id] === 1 && !(live && (D.sh || []).includes(id))) { delete S.verb.sh[id]; n++; } });
    if (!live) Object.entries(D.tu || {}).forEach(([u, was]) => { if ((S.verb.tu[u] || 0) > was && !vxUnitSheetsPassed(u)) { if (was) S.verb.tu[u] = was; else delete S.verb.tu[u]; n++; } }); // (what the words met open again opens below)
    if (n) vxCatalogReset();
  }
  if (D.un > 0) Object.keys(S.words).forEach(k => { const ws = S.words[k]; if (ws && ((ws.pc && ws.pc <= D.un) || (ws.pl && ws.pl <= D.un))) { delete S.words[k]; n++; } });
  if (D.un > 0) Object.keys(C).forEach(id => {
    const st = C[id];
    if (!st || !st.pl || st.pl > D.un) return;
    if (st.at || st.sh || st.ok || (st.to !== undefined && !st.re)) { delete st.pl; delete st.q; return; } // studied since: kept
    delete C[id]; n++;
  });
  if (n || first) {
    // (the verb-form cards that only followed one of its rules: worked out again)
    if (S.verb && typeof vxOn === "function" && vxOn()) {
      Object.keys(S.words).forEach(k => { const ws = S.words[k]; if (ws && ws.rt && !ws.rtWas && !ws.lastAnsweredAt) delete S.words[k]; });
      vxMirror();
    }
    (live ? [] : D.ul || []).forEach(id => {
      const d = getDeck(id); if (!d || S.unlocked[id] !== d.words.length) return;
      let top = 0; d.words.forEach((_, i) => { if (isMet(id, i)) top = i + 1; });
      S.unlocked[id] = Math.max(top, Math.min(UNLOCK_INITIAL, d.words.length));
    });
    if (S.verb && typeof vxOn === "function" && vxOn()) placeQuietTick();
    invalidatePathScan();
  }
}
