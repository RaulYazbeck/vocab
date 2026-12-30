// ── HUB SUMMARY ───────────────────────────────
// The Personal Hub (a separate private app) shows my German: stats, the
// words to review, verbs, rules, and my written texts with a tutor's
// corrections. The Hub never talks to Firebase itself: my box agent reads
// two docs here and pushes them to the Hub.
//
//   users/{uid}/apps/gv5_de_hub       written by THIS app: a compact
//       summary made with the app's own logic (so the Hub's numbers are
//       the app's numbers). { v: 1, j: "<JSON>", at: ms }
//       j is a JSON string on purpose: no nested lists for Firestore to
//       refuse, and the agent reads one field. Shape: hubSummary() below.
//   users/{uid}/apps/gv5_de_hubmarks  written by the AGENT only: the texts
//       it has corrected in the Hub. { c: { <entry id>: "YYYY-MM-DD" } }
//       This app reads it and ticks those texts (cxJournalMark), so the
//       tick goes through the normal sync to every device. (The agent
//       never edits the writing docs: a copy of the app would write its
//       own list back over them and the tick would be lost.)
//
// Neither doc is part of the sync protocol (sync.js): no _dev/_seen
// stamps, never merged, never in the diff cache. The summary is written
// after a save lands or a load completes, at most once a minute and only
// when it changed; a failed write is simply tried again next time.
// German app only (nothing runs in the French app).
// ─────────────────────────────────────────────

const HUB_DOC = typeof STORAGE_KEY !== "undefined" ? STORAGE_KEY + "_hub" : "gv5_de_hub";
const HUB_MARKS_DOC = typeof STORAGE_KEY !== "undefined" ? STORAGE_KEY + "_hubmarks" : "gv5_de_hubmarks";
const HUB_V = 1;
const HUB_WRITE_GAP_MS = 60e3;    // the summary: at most once a minute
const HUB_MARKS_GAP_MS = 120e3;   // the agent's ticks: read at most every 2 minutes
const HUB_N = { due: 40, hard: 25, mix: 12, mistakes: 8, verbWeak: 12, verbMiss: 15, sheetWeak: 6, rules: 25, days: 14,
  learning: 80, slipping: 30, mistakeEx: 6, trouble: 15 };
// Review's word lists (asked for Dec 2026: "the ones I'm struggling with the most, whether day one or later"):
// Review's lists. A word I'm learning is on it while I miss it more than once per HUB_OK_PER_MISS right answers
// (one miss against 7 right is fine) — a mix-up is a miss like any other. It leaves once it's Known, or once I've
// recalled it unaided (typed or said from its English: no hint, no choices) on WORD_RECALL_DAYS separate days
// since its last miss (srs.js noteRecallDay: ws.td).
const HUB_OK_PER_MISS = 7;
const HUB_SLIP_DAYS = 14;   // Slipping: an old word (it reached Known once) missed in the last 14 days
const HUB_TROUBLE_DAYS = 21; // Conjugation trouble: a verb whose forms I missed in the last 3 weeks

let _hubLastJ = null, _hubLastWriteAt = 0, _hubWriting = false, _hubMarksAt = 0, _hubAgain = false, _hubTimer = 0;

function hubOn() {
  return typeof IS_FRENCH_APP !== "undefined" ? !IS_FRENCH_APP : (typeof WORD_KEY === "undefined" || WORD_KEY !== "fr");
}
// Markup of the sheets' texts, kept: **bold** (the Hub shows it). The rest
// (cloze brackets, strike-through…) dropped.
function hubPlain(s) { return String(s || "").replace(/\{\{|\}\}|\(\(|\)\)|\[\[|\]\]|~~/g, "").replace(/\s+/g, " ").trim(); }
function hubTierId(st) { return typeof tierOfStage === "function" ? tierOfStage(st || 0).id : "new"; }
function hubTense(id) {
  return typeof TENSE_BY_ID !== "undefined" && TENSE_BY_ID[id] ? TENSE_BY_ID[id].name : id;
}
// Accents and ß never count (I type without them, on purpose): a miss of that kind — "umlaut" in the learning
// log (ä/ö/ü/ß or accents) — is taken out before anything is judged: no attention, no mistake type, no wrong
// answer shown, no mix-up between two words that only differ by them. (The app's own grading is unchanged.)
const HUB_SOFT_TYPES = new Set(["umlaut"]);
function hubFold(x) { return String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").toLowerCase().trim(); }
// right: the word's form — a recorded wrong answer that is the right form once accents, ß and capitals are set aside
// (older records may call it "spelling": Gebaude for Gebäude) is dropped too, with its count.
function hubCleanWS(ws, right) {
  const mx = { ...(ws.mx || {}) };
  let soft = 0;
  HUB_SOFT_TYPES.forEach(t => { soft += mx[t] || 0; delete mx[t]; });
  const R = right ? hubFold(right) : null;
  const mh = (ws.mh || []).filter(h => {
    if (!Array.isArray(h) || HUB_SOFT_TYPES.has(h[2])) return false;
    if (R && h[3] && h[1] !== "path:reverse" && hubFold(h[3]) === R) { if (mx[h[2]] > 0) { mx[h[2]]--; soft++; } return false; }
    return true;
  });
  const c = { ...ws, mx, wrong: Math.max(0, (ws.wrong || 0) - soft), mh };
  delete c.sf; // soft slips (no umlaut, lower-case noun) were accepted anyway
  return c;
}
// A reversed miss (Today: the word → its meaning) — what was right is the
// meaning, and the word is what was asked.
function hubReversed(h) { return h[1] === "path:reverse"; }
function hubAsked(h, form, en) { return hubReversed(h) ? { w: String(en).slice(0, 160), en: form } : { w: form, en }; }
// One of a word's last wrong answers. right: only when it isn't the word
// itself (a reversed miss) — the Hub shows the word's form otherwise.
function hubMiss(h, w) {
  return { d: String(h[0]).slice(0, 10), gave: String(h[3] || "").slice(0, 120), type: MISTAKE_LABEL[h[2]] || h[2] || "",
    ...(hubReversed(h) ? { right: String(w.en || "").slice(0, 160) } : {}) };
}
function hubSafe(fn, fallback = null) { try { return fn(); } catch (e) { console.warn("[hub]", e && e.message); return fallback; } }

// ── THE SUMMARY ───────────────────────────────
function hubSummary() {
  if (!hubOn() || !S || !S.words) return null;
  const today = studyToday(), now = Date.now();
  if (typeof migrateLearn === "function") migrateLearn();
  const out = { v: HUB_V, app: STORAGE_KEY, day: today, sv: S.savedAt || 0 };

  out.streak = hubSafe(() => ({ days: getDailyStreak(), safe: !!streakSafeToday() }), { days: 0, safe: false });

  // ── words
  const scan = hubSafe(() => typeof pathScan === "function" ? pathScan(true) : null);
  if (scan) {
    const tiers = {};
    TIERS.forEach(t => { if (t.id !== "new") tiers[t.id] = scan.tiers[t.id] || 0; });
    out.words = {
      met: scan.met, total: scan.total, known: scan.known, due: scan.due, fix: scan.fix, overdue: scan.overdue,
      tiers, next7: scan.dueByDay.slice(0, 7),
      groups: scan.groups.map(g => ({ name: g.name, met: g.met, total: g.total, known: g.known })),
    };
  }
  const form = w => typeof gameForm === "function" ? gameForm(w) : w[WORD_KEY];
  const dayStart = hubSafe(() => studyDayStart(0, now), now);
  const due = [], hard = [], learning = [], slipping = [];
  const slipFrom = addDays(today, -(HUB_SLIP_DAYS - 1)), weekFrom = addDays(today, -6);
  const verbOf = w => hubSafe(() => (typeof vxVerbOfWord === "function" ? vxVerbOfWord(w) : null));
  Object.entries(S.words).forEach(([k, ws]) => {
    if (!ws || ws.rt || !ws.st || k.startsWith("cx_")) return; // rt: a retired card's mirror; cx_: the course's rules
    const w = typeof _learnWord === "function" ? _learnWord(k) : null;
    if (!w || w.anki) return;
    if (isDue(ws, now)) {
      const fix = !!(ws.rp || ws.fl || (ws.lrn && ws.metOn !== today));
      due.push({ w: form(w), en: w.en || "", tier: hubTierId(ws.st), fix, late: ws.dueAt && ws.dueAt < dayStart ? Math.max(1, Math.floor((dayStart - ws.dueAt) / 864e5) + 1) : 0, _at: ws.dueAt || 0 });
    }
    // Needs attention: the learning log's own "hardest words right now" score (_wscore: misses, mistake types,
    // slips, ease, repair flags), with two human corrections — a miss in the last 14 days weighs more, and a word
    // that is Strong again with no miss for 3 weeks no longer counts (an old problem, solved).
    const cw = hubCleanWS(ws, form(w));
    const score = typeof _wscore === "function" ? _wscore(cw) : 0;
    const hist = cw.mh.filter(h => h[0]);
    const lastMiss = hist.length ? hist.map(h => String(h[0])).sort().pop() : "";
    const solved = ws.st >= STAGE_STRONG && (!lastMiss || lastMiss < addDays(today, -21));
    if (score > 1 && !solved) {
      const types = Object.entries(cw.mx).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
      const recent = lastMiss && lastMiss >= addDays(today, -13);
      const flags = [ws.rp && "repair", ws.fl && "flagged", (ws.k || 1) < EASE.HARD_K && "hard"].filter(Boolean);
      hard.push({ w: form(w), en: w.en || "", tier: hubTierId(ws.st), ok: (ws.correct || 0) + (ws.g ? ws.g[0] || 0 : 0), bad: cw.wrong + (ws.g ? ws.g[1] || 0 : 0),
        mx: types[0] ? (MISTAKE_LABEL[types[0][0]] || types[0][0]) : "",
        types: types.slice(0, 4).map(([t, n]) => ({ label: MISTAKE_LABEL[t] || t, n })),
        // the last wrong answers, newest first: what I wrote, when, and what kind of mistake
        last: hist.slice(-4).reverse().map(h => hubMiss(h, w)),
        lastMiss, flags, due: isDue(ws, now), ...(w.pl ? { pl: String(w.pl).slice(0, 80) } : {}),
        _s: score + (recent ? 2 : 0) });
    }
    // Review's lists: words I'm still learning that I keep missing (never reached Known), and old words (Known
    // once) missed lately. Both drop a word once it's recalled unaided on WORD_RECALL_DAYS days since its last miss
    // (see HUB_OK_PER_MISS). Same shape as hardWords, so the Hub shows them with the same rows and detail.
    const bad = cw.wrong + (ws.g ? ws.g[1] || 0 : 0), okN = (ws.correct || 0) + (ws.g ? ws.g[0] || 0 : 0);
    const td = (Array.isArray(ws.td) ? ws.td : []).filter(d => typeof d === "string" && d > String(lastMiss).slice(0, 10)).length;
    const old = !!ws.mastered || ws.st >= STAGE_KNOWN;
    const isNew = !old && bad > 0 && bad * HUB_OK_PER_MISS > okN && td < WORD_RECALL_DAYS;
    const isSlip = old && !!lastMiss && lastMiss >= slipFrom && td < WORD_RECALL_DAYS;
    if (isNew || isSlip) {
      const types = Object.entries(cw.mx).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
      const inf = verbOf({ ...w, deckId: w.deckId, idx: w.idx });
      const item = { w: form(w), en: w.en || "", tier: hubTierId(ws.st), ok: okN, bad,
        mx: types[0] ? (MISTAKE_LABEL[types[0][0]] || types[0][0]) : "",
        types: types.slice(0, 4).map(([t, n]) => ({ label: MISTAKE_LABEL[t] || t, n })),
        last: hist.slice(-4).reverse().map(h => hubMiss(h, w)),
        lastMiss, flags: [ws.rp && "repair", ws.fl && "flagged", (ws.k || 1) < EASE.HARD_K && "hard"].filter(Boolean), due: isDue(ws, now),
        ...(w.pl ? { pl: String(w.pl).slice(0, 80) } : {}),
        verb: !!inf || /^to /i.test(w.en || ""), ...(inf ? { inf } : {}), met: ws.metOn || "", td,
        // struggle first: how often I miss it (the share of my answers), how many times, lately — less each day I got it
        _s: bad / Math.max(1, bad + okN) * 10 + Math.min(bad, 8) + (lastMiss && lastMiss >= weekFrom ? 2 : lastMiss && lastMiss >= slipFrom ? 1 : 0) - td * 1.5 };
      (isNew ? learning : slipping).push(item);
    }
  });
  // To fix first, then the longest waiting.
  due.sort((a, b) => (b.fix - a.fix) || (a._at - b._at) || a.w.localeCompare(b.w));
  out.dueWords = due.slice(0, HUB_N.due).map(({ _at, ...x }) => x);
  // One entry per written form (the same word can sit in two decks).
  const seenHard = new Set();
  out.hardWords = hard.sort((a, b) => b._s - a._s).filter(x => !seenHard.has(x.w) && seenHard.add(x.w)).slice(0, HUB_N.hard).map(({ _s, ...x }) => x);
  // Hardest first (the same score as above), then the latest miss. Verbs and other words are capped apart, so a
  // busy week of new verbs never pushes the other words out of the list.
  const hardest = (a, b) => b._s - a._s || String(b.lastMiss).localeCompare(String(a.lastMiss)) || a.w.localeCompare(b.w);
  const once = () => { const seen = new Set(); return x => !seen.has(x.w) && seen.add(x.w); };
  const half = Math.ceil(HUB_N.learning / 2);
  const lrn = learning.sort(hardest).filter(once());
  out.learning = [...lrn.filter(x => x.verb).slice(0, half), ...lrn.filter(x => !x.verb).slice(0, half)].sort(hardest).map(({ _s, ...x }) => x);
  out.slipping = slipping.sort(hardest).filter(once()).slice(0, HUB_N.slipping).map(({ _s, ...x }) => x);
  // the lists' own rules, so the Hub can say them without hard-coding the app's numbers
  out.review = { days: WORD_RECALL_DAYS, okPerMiss: HUB_OK_PER_MISS, slipDays: HUB_SLIP_DAYS, troubleDays: HUB_TROUBLE_DAYS };

  // ── mix-ups: two words I take for each other. Three signals, all the app's own:
  //   open pairs Today is practising (ws.mix, path.js MIX-UPS) · typed answers that were the other word
  //   (learning log "confused" / "recognition" / "listening": the word I wrote, found by _learnFind) · wrong picks
  //   in games (S.games.confuse). Two words that only differ by accents / ß are no mix-up (see above).
  out.mixups = hubSafe(() => {
    const pairs = new Map(), wk = k => (typeof _learnWord === "function" ? _learnWord(k) : null);
    const pair = (a, b) => {
      const [x, y] = a < b ? [a, b] : [b, a], id = x + "|" + y;
      if (!pairs.has(id)) pairs.set(id, { x, y, n: 0, games: 0, last: "", open: null, wrote: null });
      return pairs.get(id);
    };
    Object.entries(S.words).forEach(([k, ws]) => {
      if (!ws || !ws.st || ws.rt || k.startsWith("cx_")) return;
      Object.entries(ws.mix || {}).forEach(([o, m]) => {
        const p = pair(k, o);
        p.open = p.open || { since: (m && m.s) || "", right: {} };
        p.open.right[k] = ((m && m.d) || []).length;
      });
      const w = wk(k);
      (ws.mh || []).forEach(h => {
        if (!Array.isArray(h) || !["confused", "recognition", "listening"].includes(h[2]) || typeof _learnFind !== "function") return;
        const o = _learnFind(h[3], w);
        if (!o || o === k) return;
        const p = pair(k, o), d = String(h[0] || "").slice(0, 10);
        p.n++;
        if (d >= p.last) { p.last = d; p.wrote = { asked: k, gave: String(h[3] || "").slice(0, 120), d }; }
      });
    });
    Object.entries((S.games && S.games.confuse) || {}).forEach(([k, list]) => (list || []).forEach(o => { if (o !== k) pair(k, o).games++; }));
    const need = typeof MIX_WATCH !== "undefined" ? MIX_WATCH : 2, recentFrom = addDays(today, -13);
    const res = [];
    pairs.forEach(p => {
      const a = wk(p.x), b = wk(p.y);
      if (!a || !b || a.anki || b.anki) return;
      const fa = form(a), fb = form(b);
      if (hubFold(fa) === hubFold(fb)) return;
      const right = p.open ? Math.min(p.open.right[p.x] || 0, p.open.right[p.y] || 0) : null;
      res.push({ a: fa, aEn: a.en || "", b: fb, bEn: b.en || "", n: p.n, games: p.games, last: p.last,
        open: !!p.open, right: right === null ? 0 : Math.min(right, need), need,
        wrote: p.wrote ? { asked: p.wrote.asked === p.x ? fa : fb, gave: p.wrote.gave, d: p.wrote.d } : null,
        _s: p.n * 2 + p.games + (p.open ? 3 : 0) + (p.last && p.last >= recentFrom ? 3 : 0) });
    });
    return res.sort((a, b) => b._s - a._s || String(b.last).localeCompare(String(a.last))).slice(0, HUB_N.mix).map(({ _s, ...x }) => x);
  }, []);

  // ── mistakes by type (the usage log's days)
  out.mistakes = hubSafe(() => {
    const all = {}, recent = {}, from = addDays(today, -13);
    usageAllDays().forEach(([d, v]) => Object.entries(v.mk || {}).forEach(([t, n]) => { all[t] = (all[t] || 0) + n; if (d >= from) recent[t] = (recent[t] || 0) + n; }));
    HUB_SOFT_TYPES.forEach(t => { delete all[t]; delete recent[t]; });
    // Each type with my own latest examples (asked for Dec 2026: "your mistakes, with words"): what I wrote and the
    // right form, from the words' and the verbs' learning logs, newest first. Accents and ß never count (hubCleanWS).
    const ex = {};
    const add = (t, e) => (ex[t] || (ex[t] = [])).push(e);
    Object.entries(S.words || {}).forEach(([k, ws]) => {
      if (!ws || ws.rt || k.startsWith("cx_") || !ws.mh || !ws.mh.length) return;
      const w = typeof _learnWord === "function" ? _learnWord(k) : null;
      if (!w || w.anki) return;
      const f = form(w);
      hubCleanWS(ws, f).mh.forEach(h => { if (h[2]) add(h[2], { ...hubAsked(h, f, w.en || ""), gave: String(h[3] || "").slice(0, 120), d: String(h[0] || "").slice(0, 10) }); });
    });
    // the course's rules (cx_<rule>): the sentence I wrote and the right one, under the rule's title
    Object.entries(S.words || {}).forEach(([k, ws]) => {
      if (!k.startsWith("cx_") || !ws || !ws.mh || !ws.mh.length) return;
      const R = hubSafe(() => (typeof cxRule === "function" ? cxRule(k.slice(3)) : null));
      ws.mh.forEach(h => {
        if (!Array.isArray(h) || !h[2] || HUB_SOFT_TYPES.has(h[2]) || !h[4]) return;
        add(h[2], { w: hubPlain(h[4]).slice(0, 120), en: R && R.title ? hubPlain(R.title).slice(0, 160) : "", gave: String(h[3] || "").slice(0, 120), d: String(h[0] || "").slice(0, 10) });
      });
    });
    Object.entries((S.learn && S.learn.verbs) || {}).forEach(([inf, v]) => (v.mh || []).forEach(h => {
      if (!h[5] || HUB_SOFT_TYPES.has(h[5]) || (h[3] && hubFold(h[3]) === hubFold(h[4]))) return;
      add(h[5], { w: String(h[4] || "").slice(0, 120), en: [inf, hubTense(h[1]), h[2]].filter(Boolean).join(" · "), gave: String(h[3] || "").slice(0, 120), d: String(h[0] || "").slice(0, 10), inf });
    }));
    return Object.entries(all).sort((a, b) => (recent[b[0]] || 0) - (recent[a[0]] || 0) || b[1] - a[1]).slice(0, HUB_N.mistakes)
      .map(([t, n]) => ({ t, label: MISTAKE_LABEL[t] || t, all: n, recent: recent[t] || 0,
        ex: (ex[t] || []).sort((a, b) => b.d.localeCompare(a.d)).slice(0, HUB_N.mistakeEx) }));
  }, []);

  // ── verbs
  out.verbs = hubSafe(() => {
    const V = (S.learn && S.learn.verbs) || {};
    const tAcc = {};
    Object.values(V).forEach(v => Object.entries(v.t || {}).forEach(([t, a]) => { const r = tAcc[t] || (tAcc[t] = [0, 0]); r[0] += a[0] || 0; r[1] += a[1] || 0; }));
    const tenses = Object.entries(tAcc).filter(([, a]) => a[0] + a[1] > 0)
      .map(([id, a]) => ({ id, name: hubTense(id), ok: a[0], n: a[0] + a[1] }))
      .sort((a, b) => a.ok / a.n - b.ok / b.n);
    // Verb × tense levels from the conjugation game (0–5); 0 only with a recorded miss.
    const vf = (S.games && S.games.vf) || {}, ids = typeof CONJ_TENSE_IDS === "function" ? CONJ_TENSE_IDS() : [];
    const weak = [];
    Object.entries(vf).forEach(([inf, r]) => {
      const l = String((r && r.l) || ""), lv = V[inf];
      ids.forEach((t, i) => { const n = +l[i] || 0; if ((n >= 1 && n <= 2) || (n === 0 && lv && lv.t && lv.t[t] && lv.t[t][1])) weak.push({ inf, tense: hubTense(t), lv: n }); });
    });
    weak.sort((a, b) => a.lv - b.lv || a.inf.localeCompare(b.inf));
    const misses = [];
    Object.entries(V).forEach(([inf, v]) => (v.mh || []).forEach(h => misses.push({ d: h[0] || "", inf, tense: hubTense(h[1]), person: h[2] || "", gave: h[3] || "", right: h[4] || "", kind: MISTAKE_LABEL[h[5]] || h[5] || "" })));
    misses.sort((a, b) => String(b.d).localeCompare(String(a.d)));
    const track = typeof vxOn === "function" && vxOn() ? {
      sheets: Object.values((S.verb && S.verb.sh) || {}).filter(x => x > 0).length,
      levels: hubSafe(() => vxLedger().levels.map(L => ({ id: L.id, verbs: L.verbs, done: L.done })), []),
      weakPoints: hubSafe(() => vxQuizWeakPoints(HUB_N.sheetWeak).map(p => ({ title: p.title, text: hubPlain(p.text), missed: p.missed, right: p.right })), []),
    } : null;
    // Conjugation trouble: the verbs whose forms I got wrong in the last 3 weeks, most misses first — each with its
    // meaning, its right / wrong answers and its latest misses (tense, person, what I wrote, the right form).
    const troubleFrom = addDays(today, -(HUB_TROUBLE_DAYS - 1));
    const enOf = inf => hubSafe(() => {
      if (typeof _learnFind !== "function") return "";
      const k = _learnFind(inf) || _learnFind("sich " + inf);
      const w = k ? _learnWord(k) : null;
      return w ? w.en || "" : "";
    }, "");
    const trouble = [];
    Object.entries(V).forEach(([inf, v]) => {
      const mh = (v.mh || []).filter(h => h[5] && !HUB_SOFT_TYPES.has(h[5]) && !(h[3] && hubFold(h[3]) === hubFold(h[4])));
      const recentN = mh.filter(h => String(h[0] || "") >= troubleFrom).length;
      if (!recentN) return;
      let ok = 0, bad = 0;
      Object.values(v.t || {}).forEach(a => { ok += a[0] || 0; bad += a[1] || 0; });
      trouble.push({ inf, en: enOf(inf).slice(0, 160), n: recentN, ok, bad,
        last: mh.slice(-4).reverse().map(h => ({ d: String(h[0] || "").slice(0, 10), tense: hubTense(h[1]), person: h[2] || "", gave: String(h[3] || "").slice(0, 120), right: String(h[4] || "").slice(0, 120), kind: MISTAKE_LABEL[h[5]] || h[5] || "" })) });
    });
    trouble.sort((a, b) => b.n - a.n || String(b.last[0] ? b.last[0].d : "").localeCompare(String(a.last[0] ? a.last[0].d : "")) || a.inf.localeCompare(b.inf));
    return { tenses, weak: weak.slice(0, HUB_N.verbWeak), misses: misses.slice(0, HUB_N.verbMiss), track, trouble: trouble.slice(0, HUB_N.trouble) };
  }, null);

  // ── the grammar course's rules
  out.rules = hubSafe(() => {
    if (typeof cxOn !== "function" || !cxOn() || !S.course) return null;
    const ids = Object.keys(CX.rules);
    const { fix, due: dueR } = cxDueRules(now);
    const list = [...fix.map(r => [r, "fix"]), ...dueR.map(r => [r, "due"])].slice(0, HUB_N.rules).map(([r, why]) => {
      const R = cxRule(r) || {}, ws = cxRuleWS(r) || {}, sec = R.sec && cxSection(R.sec);
      return { id: r, title: R.title || r, text: hubPlain(R.text), section: sec ? sec.title : "", tier: hubTierId(ws.st), ok: ws.correct || 0, bad: ws.wrong || 0, why,
        misses: (ws.mh || []).slice(-3).map(h => ({ gave: h[3] || "", right: h[4] || "" })) };
    });
    const built = CX.sections.filter(s => s.built);
    return { learned: ids.filter(cxRuleLearned).length, started: ids.filter(r => (cxRuleWS(r) || {}).st).length, total: ids.length,
      fix: fix.length, due: dueR.length, list,
      sections: { done: built.filter(s => cxSecDone(s.id)).length, total: built.length } };
  }, null);

  // ── exam readiness (the 🎓 Exam screen's verdict)
  out.exam = hubSafe(() => {
    if (typeof cxReadiness !== "function") return null;
    const R = cxReadiness(today);
    if (!R) return null;
    const date = typeof pathDeadlineOn === "function" && pathDeadlineOn() ? S.path.deadline : null;
    // the last mocks: the mark out of 20, its parts (since 2027 the listening counts), what help was paid for
    const mocks = typeof cxMockHistory === "function" ? cxMockHistory(today).filter(h => !h.missed).slice(-6).reverse().map(h => ({ d: h.d, name: cxMockName(h.m) || h.m, mark: cxMockMark(h), questions: [h.r, h.n],
      listening: h.ls && h.ls.length ? [h.ls.reduce((a, l) => a + l.r, 0), h.ls.reduce((a, l) => a + l.t, 0)] : null, third: h.ls ? h.ls.filter(l => l.x3).length : 0, read: h.ls ? h.ls.filter(l => l.tx).length : 0, late: !!h.late })) : [];
    return { date, days: R.days, level: R.level, title: R.title || "", hint: R.hint || "", mocks };
  }, null);

  // ── writing: counts, and what each text was about (the prompts live in
  // the app's code, not in the writing docs the agent reads).
  out.writing = hubSafe(() => {
    if (typeof cxJournalList !== "function" || typeof cxOn !== "function" || !cxOn()) return null;
    // Every text, however old: the bridge may meet an old text for the first time (a first sync months from now),
    // and the Hub only learns its title from here. One entry per prompt, so it stays small (≈ 200 bytes each).
    const all = cxJournalList(), prompts = {};
    all.forEach(e => {
      if (!e || !e.p || prompts[e.p]) return;
      const p = cxJournalPrompt(e.p), drill = /^drill:/.test(e.p);
      const th = p && p.th ? cxJournalTheme(p.th) : null;
      prompts[e.p] = { title: cxJournalTitle(e), task: p ? p.t || "" : e.q || "", lv: p ? p.lv || "" : "", kind: drill ? "drill" : p && p.k ? p.k : "theme", theme: th ? th.name : "" };
    });
    return { total: all.length, open: all.filter(e => !e.c).length, week: cxWriteWeek(), weekTarget: typeof CX_WRITE_WEEK !== "undefined" ? CX_WRITE_WEEK : 3, prompts };
  }, null);

  // ── the texts to read and to listen to: the week's (two, between the three written), the last ones and their scores
  out.texts = hubSafe(() => {
    if (typeof cxrDays !== "function" || typeof cxOn !== "function" || !cxOn()) return null;
    const last = Object.entries(cxrDays()).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 6).map(([d, v]) => { const x = cxrDayOf(v), t = CXR.byId[x.id]; return t ? { d, title: t.title, kind: t.k, lv: t.lv, right: t.q.length - x.miss.length, of: t.q.length } : null; }).filter(Boolean);
    return { week: cxTextWeek(), weekTarget: CX_TEXT_WEEK, last };
  }, null);

  // ── the last 14 days: active minutes, answers, accuracy
  out.days = hubSafe(() => {
    const by = Object.fromEntries(usageAllDays());
    const res = [];
    for (let i = HUB_N.days - 1; i >= 0; i--) {
      const d = addDays(today, -i), v = by[d];
      let n = 0, ok = 0;
      if (v) Object.values(v.ans || {}).forEach(a => { n += (a && a[0]) || 0; ok += (a && a[1]) || 0; });
      res.push({ d, min: v ? Math.round(v.act != null ? v.act : v.min || 0) : 0, ans: n, ok });
    }
    return res;
  }, []);
  return out;
}

// ── WRITING THE SUMMARY ───────────────────────
// After a save landed (sync.js sendCommit) or a load completed. `force`:
// skip the once-a-minute gap (a text was just saved).
async function hubAfterSync(user, force = false) {
  if (!hubOn() || !user || typeof db === "undefined" || !db) return;
  // The agent's ticks first: they change the writing counts below.
  await hubReadMarks(user).catch(e => console.warn("[hub] marks:", e && e.message));
  if (_hubWriting) { _hubAgain = true; return; }
  const wait = HUB_WRITE_GAP_MS - (Date.now() - _hubLastWriteAt);
  if (!force && wait > 0) {
    // Too soon after the last one: once, when the gap is over.
    if (!_hubTimer) _hubTimer = setTimeout(() => { _hubTimer = 0; if (typeof currentUser !== "undefined" && currentUser) hubAfterSync(currentUser).catch(() => {}); }, wait + 50);
    return;
  }
  const sum = hubSafe(hubSummary);
  if (!sum) return;
  const j = JSON.stringify(sum);
  if (j === _hubLastJ) return;
  _hubWriting = true;
  try {
    // Not a sync doc: no stamps, no diff cache (writeDocs with no ident).
    const failed = await writeDocs(user, [[HUB_DOC, JSON.stringify({ v: HUB_V, j, at: Date.now() })]], null, () => {}, null);
    if (!failed.length) { _hubLastJ = j; _hubLastWriteAt = Date.now(); }
  } finally {
    _hubWriting = false;
  }
  // A call that came while this one wrote: once more, after the gap.
  if (_hubAgain) { _hubAgain = false; hubAfterSync(user).catch(() => {}); }
}

// ── THE AGENT'S TICKS ─────────────────────────
// { c: { id: day } } → each text not ticked yet is ticked (then saved and
// synced like a tick made by hand). A text ticked by hand stays as it is;
// an id this copy doesn't have yet is tried again on a later read. Each
// text takes the agent's tick once (e.hm, kept by the writing merge), so a
// tick taken back by hand is never put back.
async function hubReadMarks(user) {
  if (Date.now() - _hubMarksAt < HUB_MARKS_GAP_MS) return 0;
  _hubMarksAt = Date.now();
  const snap = await withTimeout(db.collection("users").doc(user.uid).collection("apps").doc(HUB_MARKS_DOC).get({ source: "server" }), 8000, "Hub marks");
  if (!snap || !snap.exists) return 0;
  return hubApplyMarks(snap.data());
}
// The marks doc: c = { id: day } corrected in the Hub (a tick, applied
// once), x = { id: day } deleted in the Hub (a text written just to pass
// the exercise): the entry becomes a tombstone — its words wiped, kept
// only so no other copy brings it back; nothing counts it any more.
function hubApplyMarks(data) {
  const obj = v => (v && typeof v === "object" && !Array.isArray(v) ? v : null);
  const c = obj(data && data.c), x = obj(data && data.x);
  if ((!c && !x) || typeof cxJournalList !== "function") return 0;
  const isDay = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
  let n = 0, nx = 0;
  (typeof cxJournalAll === "function" ? cxJournalAll() : cxJournalList()).forEach(e => {
    if (!e || e.x) return;
    if (x && isDay(x[e.id])) { e.x = x[e.id]; e.t = ""; e.w = 0; delete e.q; nx++; return; }
    const day = c && c[e.id];
    // hm: this text already took the agent's tick once — untick it by hand and it stays unticked.
    if (!e.c && !e.hm && isDay(day)) { e.c = day; e.hm = 1; n++; }
  });
  if (n || nx) {
    if (typeof logEvent === "function") logEvent("hub_marks", nx ? { n, x: nx } : { n });
    saveState();
  }
  return n + nx;
}
