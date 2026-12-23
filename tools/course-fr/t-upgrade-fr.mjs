// The newest lessons arriving over real progress, in the real app: a profile
// that did every lesson built before the last session (made in the app as it
// was: the last session's packs are kept from loading) opens in the app as it
// is. Nothing earlier may change; the new lessons come next, in order; each
// one is studied through the app's own screens with a miss on every drill set;
// then the logs are read: the course section, the rules, what I wrote and the
// right sentence, the verb log, the usage log. Last, the state goes back to
// the older app (a phone that hasn't updated) and forward again: nothing lost.
//
//   node t-upgrade-fr.mjs          (serve the repo root on :8765, or BASE=)
//   OLD_BASE=http://… node …       the older app from another server, whole
//
// It reads the session from plan.js, so Sessions 7–11 need no change here.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { openApp, BASE } from "../verb-track/browser.mjs";
import { loadCourse } from "../course/load.mjs";

const C = loadCourse({ lang: "fr" });
const LAST = Math.max(...C.CX.sections.filter(s => s.built).map(s => s.ses));
const NEW = C.CX.sections.filter(s => s.built && s.ses === LAST).map(s => s.id);
const packs = [...new Set(fs.readdirSync(new URL("../../js/course/fr/", import.meta.url)).filter(f => {
  const src = fs.readFileSync(new URL("../../js/course/fr/" + f, import.meta.url), "utf8");
  return !/^(plan|es|writing)\.js$/.test(f) && NEW.some(id => src.includes(`"${id}": {`));
}))];
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x); } };
const tmp = path.join(os.tmpdir(), `upgrade-fr-${process.pid}.json`);
const OLD = process.env.OLD_BASE || BASE;

// Answers the drill or quiz question on the screen, right or wrong (as in t-course-fr.mjs).
const HELP = () => {
  window.cxWrong = a => {
    let w = a;
    if (/\bpas de\b/.test(w)) w = w.replace(/\bpas de\b/, "pas un");
    else if (/\bpas d'/.test(w)) w = w.replace(/\bpas d'/, "pas un ");
    else if (/\bne pas\b/.test(w)) w = w.replace(/\bne pas\b/, "pas");
    else if (/\bpas\b/.test(w)) w = w.replace(/\bpas ?/, "");
    return w === a || !w.trim() ? "C'est faux" : w;
  };
  window.cxAnswerCur = right => {
    const r = _cx, cur = r.list[r.i], set = cxSet(cur.set), item = cur.item, k = cxItemKind(set, item);
    if (k === "pick" || k === "respond") {
      const opts = item.o || set.o, want = right ? item.a[0] : opts.find(o => o !== item.a[0]);
      return cxPick(opts.indexOf(want));
    }
    if (k === "write" || k === "open") { document.getElementById("cx-text").value = "Je n'ai pas de voiture et je ne fume pas."; return cxCheckCur(); }
    if (k === "order") { cur.picked = cur.bank.map((b, bi) => [b.i, bi]).sort((x, y) => x[0] - y[0]).map(x => x[1]); if (!right) cur.picked.reverse(); return cxCheckCur(); }
    if (cur.mode === "place") {
      const pl = cxPlace(item, set);
      cur.at = right ? pl.slots[0] : [...Array(pl.words.length + 1).keys()].find(a => !cxCheck(item, cxPlaceText(pl, a), cxSection(set.sec)).ok);
      return cxCheckCur();
    }
    if (cur.mode === "tiles") {
      if (right) { const words = cxTiles(set, item).tiles; const used = new Set(); cur.picked = words.map(w => { const bi = cur.bank.findIndex((t, i) => t.w === w && !used.has(i)); used.add(bi); return bi; }); }
      else { const w0 = cxTiles(set, item).tiles[0]; cur.picked = [cur.bank.findIndex(t => t.w === w0)]; }
      return cxCheckCur();
    }
    const inp = document.getElementById("cx-input");
    inp.value = right ? item.a[0] : cxWrong(item.a[0]);
    cxCheckCur();
    if (!r.answered) { inp.value = "C'est faux"; cxCheckCur(); }
  };
  window.gsAnswerCur = right => {
    const g = _gs, cur = g.quiz.list[g.quiz.i], Q = cur.q;
    if (Q.k === "type") { document.getElementById("gs-input").value = right ? Q.a[0] : "xyz"; gsQuizCheck(); }
    else if (Q.k === "order") { cur.picked = Q.a.map((_, i) => i); if (!right) cur.picked.reverse(); gsQuizCheck(); }
    else gsQuizPick(right ? Q.a : (Q.a + 1) % Q.o.length);
  };
};

// Opens a saved state in the app: old = without the last session's packs.
async function open(state, old) {
  const { browser, page, errors } = await openApp({ app: "fr", course: true });
  if (!state) state = await page.evaluate(() => JSON.stringify(S));
  // (the service worker out of the way: it would answer for the files kept from loading)
  await page.addInitScript(() => { Object.defineProperty(navigator, "serviceWorker", { value: { register: () => new Promise(() => {}), addEventListener() {}, ready: new Promise(() => {}), getRegistrations: async () => [] } }); });
  await page.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); });
  if (old && OLD === BASE) for (const f of packs) await page.route("**/js/course/fr/" + f + "*", r => r.fulfill({ contentType: "text/javascript", body: "" }));
  await page.goto((old ? OLD : BASE) + "/fr/index.html");
  await page.evaluate(s => { window.saveState = () => {}; localStorage.setItem(APP_CONFIG.storageKey, s); localStorage.setItem(AUDIO_PREF, JSON.stringify({ asked: true, want: [] })); }, state);
  await page.reload();
  await page.waitForFunction(() => typeof S !== "undefined" && S.words && Object.keys(S.words).length > 500 && typeof cxOn === "function");
  await page.waitForTimeout(400);
  await page.evaluate(HELP);
  return { browser, page, errors };
}
const save = page => page.evaluate(() => { saveState(); return JSON.stringify(S); });

console.log(`Session ${LAST}: ${NEW.join(", ")} (${packs.join(", ")})`);
// ── before: every earlier lesson done, with rules at every stage ──
let app = await open(null, true);
let st = await app.page.evaluate(() => {
  migrateCourse();
  const secs = CX.sections.filter(s => s.built);
  secs.forEach(s => {
    s.sheets.forEach(id => cxSheetResult(id, 1, true, "test"));
    cxSecSet(s.id, { st: 2 }); cxDrillDone(s.id, 10, 12);
    (s.verb || []).forEach(id => { S.verb = S.verb || {}; (S.verb.sh = S.verb.sh || {})[id] = 100; cxVerbSheetLearned(id); });
  });
  Object.keys(CX.rules).forEach((r, i) => { const ws = cxRuleWS(r); if (!ws) return; ws.st = 1 + i % 6; ws.pk = ws.st; ws.lrn = 0; ws.correct = i % 9; ws.wrong = i % 3; ws.metOn = addDays(studyToday(), -30); ws.dueAt = Date.now() + (i % 5 - 1) * 864e5; });
  S.course.last = addDays(studyToday(), -5); S.course.since = addDays(studyToday(), -60);
  S.course.dd = {}; S.course.dq = {};
  cxJournalSave(CX.journal[0].id, "J'habite à Lyon et j'aime le café. ".repeat(8));
  saveState();
  return { built: secs.map(s => s.id), rules: Object.keys(CX.rules).length };
});
ok(!st.built.some(id => NEW.includes(id)), `the older app: ${st.built.length} lessons, ${st.rules} rules, none of the new ones`);
const before = await save(app.page);
ok(!app.errors.length, "the older app: no page errors", app.errors.join("\n"));
await app.browser.close();

// ── the update: nothing earlier changes, the new lessons are next ──
app = await open(before, false);
let { page } = app;
const upd = await page.evaluate(([b, NEW]) => {
  const B = JSON.parse(b), diff = [];
  Object.keys(B.words).forEach(k => { const x = B.words[k], y = S.words[k]; if (!y) return diff.push(k + " gone"); ["st", "pk", "correct", "wrong", "dueAt", "metOn", "mastered", "rp", "fl"].forEach(f => { if (JSON.stringify(x[f]) !== JSON.stringify(y[f])) diff.push(`${k}.${f} ${x[f]} → ${y[f]}`); }); });
  Object.keys(B.course.sec).forEach(k => { if (JSON.stringify(B.course.sec[k]) !== JSON.stringify(S.course.sec[k])) diff.push("sec " + k); });
  const order = CX.sections.filter(s => s.built && !cxSecDone(s.id)).map(s => s.id);
  return { diff, exp: [B.exp, S.exp], days: B.loginDates.length <= S.loginDates.length, texts: cxJournalList().length, order, today: (cxNextSections(1)[0] || {}).id, n: Object.keys(B.words).length };
}, [before, NEW]);
ok(!upd.diff.length, `the update: ${upd.n} words and rules, every lesson done — all as they were`, upd.diff.slice(0, 5).join(" · "));
ok(upd.exp[1] >= upd.exp[0] && upd.days && upd.texts === 1, "XP, days and texts kept");
ok(NEW.every(id => upd.order.includes(id)), `the new lessons are open to study: ${upd.order.join(", ")}`);
ok(NEW.includes(upd.today), `the next lesson is a new one (${upd.today})`);

// ── each new lesson through the app's own screens, one miss a set ──
for (const id of NEW) {
  const r = await page.evaluate(async id => {
    const out = { bad: [], sheets: 0, asked: 0, misses: 0, seen: new Set(), all: 0 };
    const sec = cxSection(id), txt = () => document.body.innerText;
    const broken = w => { if (/undefined|NaN|\[object/.test(txt())) out.bad.push(w + ": broken text"); if (document.documentElement.scrollWidth > innerWidth + 1) out.bad.push(w + ": wider than the phone"); };
    window.mistakeHeld = () => false; // (a miss holds its card a moment, to be read)
    window.speak = () => {}; window.vxUmlautAsk = (h, c, f) => { f(true, c.right); return true; };
    renderCourseSection(id); broken("lesson");
    for (const sh of sec.sheets) {
      renderCourseSheet(sh); broken(sh);
      let k = 0; while (_gs.step < _gs.steps.length && k++ < 14) { gsGo(1); broken(sh + " step"); }
      while (!_gs.quiz.done) { gsAnswerCur(true); gsQuizNext(); }
      if (!cxSheetPassed(sh)) out.bad.push(sh + " not passed"); out.sheets++;
    }
    for (const setId of sec.sets) {
      renderCourseDrill(id, setId);
      let k = 0, missed = false;
      while (!_cx.done && k++ < 40) {
        const e = _cx.list[_cx.i], right = missed || k !== 2 || cxItemKind(cxSet(e.set), e.item) === "write";
        out.seen.add(setId + "|" + (e.item.q || (e.item.w || []).join("/")));
        broken(setId);
        cxAnswerCur(right); broken(setId); out.asked++;
        if (!right) { missed = true; out.misses++; if (_cx.list[_cx.i].ok !== false) out.bad.push(setId + ": a wrong answer passed"); }
        else if (_cx.list[_cx.i].ok === false) out.bad.push(`${setId}: a right answer refused («${e.item.a && e.item.a[0]}»)`);
        cxNext();
      }
      if (!_cx.done) out.bad.push(setId + " never ends");
      broken(setId + " end");
    }
    cxDrillDone(id, 10, 12);
    out.rules = sec.rules.map(r => [r, (cxRuleWS(r) || {}).st || 0]);
    out.done = cxSecDone(id); out.seen = out.seen.size; out.sets = sec.sets.length;
    out.verb = !!(sec.verb && sec.verb.length);
    return out;
  }, id);
  ok(!r.bad.length, `${id}: ${r.sheets} sheets, ${r.sets} drill sets to their end: ${r.seen} different questions, ${r.misses} misses, every screen whole`, [...new Set(r.bad)].slice(0, 6).join(" · "));
  ok(r.verb || r.rules.every(([, s]) => s > 0), `${id}: its ${r.rules.length} rules are in review`, r.rules.filter(([, s]) => !s).join(" "));
}

// ── a mistake typed in each lesson reaches every log ──
// (the right sentence: the accepted answer nearest to what I wrote)
const BY_HAND = {}; // a wrong answer of natural.txt for the lessons without a «Corrige el error» set
for (const L of fs.readFileSync(new URL("./natural.txt", import.meta.url), "utf8").split("\n")) if (/^- \|/.test(L)) { const [, sid, q, g] = L.split(" | "); (BY_HAND[sid] = BY_HAND[sid] || []).push([q, g]); }
const logs = await page.evaluate(([NEW, BY_HAND]) => {
  const typed = [];
  NEW.forEach(id => {
    const sec = cxSection(id);
    // (a sentence the validator knows: the «Corrige el error» prompt itself is wrong)
    const set = sec.sets.map(cxSet).find(s => s.fix);
    if (!set) {
      const st = sec.sets.map(cxSet).find(s => BY_HAND[s.id]); if (!st) return;
      const [q, given] = BY_HAND[st.id][0], i = st.items.findIndex(x => (x.q || (x.w || []).join(" ")) === q), item = st.items[i], res = cxCheck(item, given, sec);
      const o = cxRecordAnswer({ set: st.id, i, item }, false, res, { typed: true, given, where: "drill" });
      typed.push({ id, given, right: res.right || item.a[0], rule: o.rule, ok: res.ok });
      return;
    }
    const i = 0, item = set.items[i], given = item.q.replace(/ \([^)]*\)$/, "");
    const res = cxCheck(item, given, sec);
    const o = cxRecordAnswer({ set: set.id, i, item }, false, res, { typed: true, given, where: "drill" });
    typed.push({ id, given, right: res.right || item.a[0], rule: o.rule, ok: res.ok, sheetRule: /^gs:/.test(res.rule || "") });
  });
  const learn = buildLearningReport(), usage = buildUsageReport(), json = cxLearnJson();
  return { typed, learn, usage, json: JSON.stringify(json).length, course: cxReportLines(), verb: JSON.stringify(S.learn || S.verb || {}).length,
    titles: NEW.map(id => cxSection(id)).filter(s => s.sheets.length).map(s => s.title), size: JSON.stringify(S).length };
}, [NEW, BY_HAND]);
ok(logs.typed.length === NEW.filter(id => !/recap/.test(id)).length && logs.typed.every(t => !t.ok), `${logs.typed.length} typical mistakes typed, all refused`);
ok(logs.typed.filter(t => t.rule).every(t => logs.learn.includes(t.given)), "the learning log quotes what I wrote in each lesson", logs.typed.filter(t => t.rule && !logs.learn.includes(t.given)).map(t => t.given).join(" | "));
ok(logs.typed.filter(t => t.rule).every(t => logs.learn.includes(t.right)), "… and the right sentence next to it");
ok(logs.titles.every(t => logs.learn.includes(t)), "the learning log lists the new lessons as done", logs.titles.filter(t => !logs.learn.includes(t)).join(" | "));
ok(logs.titles.every(t => logs.course.join("\n").includes(t)) && logs.usage.includes(logs.course[0]), "the usage log says the same", logs.course[0]);
ok(!/undefined|NaN|\[object/.test(logs.learn + logs.usage), "no broken text in either log");
console.log(`    (the saved state: ${(logs.size / 1024).toFixed(0)} KB)`);

// ── the verb log: a sentence with its verb in imparfait or passé composé ──
const vb = await page.evaluate(NEW => {
  const miss = [], had = [];
  NEW.forEach(id => cxSection(id).sets.map(cxSet).forEach(set => (set.items || []).forEach((item, i) => {
    if (!item.vf || !["type", "translate", "answer"].includes(set.t) || had.some(h => h.id === id)) return;
    const [inf, t, p] = item.vf[0], x = vxVerb(inf), tense = VX_KIND_TENSE[t] || t;
    const n = () => JSON.stringify(S.learn || {});
    const a = n(); cxRecordAnswer({ set: set.id, i, item }, true, cxCheck(item, item.a[0], cxSection(id)), { typed: true, given: item.a[0], where: "drill" });
    const b = n(); cxRecordAnswer({ set: set.id, i, item }, false, cxCheck(item, "zut", cxSection(id)), { typed: true, given: "zut", where: "drill" });
    const c = n(); had.push({ id, what: `${inf} ${tense} ${p}` }); if (a === b || b === c) miss.push(id + " " + inf);
  })));
  return { had, miss };
}, NEW);
ok(vb.had.length > 0 && !vb.miss.length, `the verb log counts them, right and wrong: ${vb.had.map(h => h.what).join(", ")}`, vb.miss.join(", "));

// ── a rule's life: up on time; a first miss opens a 🩹 repair,
//    a second one takes it down a stage; both bring it back the same day ──
const life = await page.evaluate(NEW => {
  const bad = [], now = Date.now; let t = Date.now(); Date.now = () => t;
  NEW.flatMap(id => cxSection(id).rules).forEach(r => {
    const ws = cxRuleWS(r); if (!ws || !ws.st) return;
    ws.st = 1; ws.pk = 1; ws.lrn = 0; ws.dueAt = t; const path = [1], start = t;
    for (let k = 0; k < 12 && ws.st < 6; k++) { t = Math.max(t, ws.dueAt || t) + 36e5; const e = cxReviewFor(r); cxRecordAnswer(e, true, { ok: true }, { where: "review" }); path.push(ws.st); if (!(ws.dueAt > t)) bad.push(r + ": no next date"); }
    if (ws.st !== 6 || path.some((s, i) => i && s < path[i - 1])) bad.push(`${r}: ${path}`);
    // (a miss counts against the sentence's main rule: one of its own sentences)
    const e = cxRulePool(r).find(x => x.item.r[0] === r) || cxReviewFor(r), miss = () => cxRecordAnswer(e, false, { ok: false, right: "x" }, { where: "review", typed: true, given: "y" });
    if (e.item.r[0] !== r) { t = start; return; }
    t += 864e5; miss();
    if (ws.st !== 6 || !ws.rp || !(ws.dueAt - t < 864e5)) bad.push(`${r}: no 🩹 repair after a first miss (stage ${ws.st})`);
    t += 2 * 864e5; miss();
    if (ws.st !== 5 || ws.rp || !(ws.dueAt - t < 864e5)) bad.push(`${r}: a second miss left it at ${ws.st}`);
    t = start;
  });
  Date.now = now; return bad;
}, NEW);
ok(!life.length, "every new rule climbs to learned; a miss opens its repair, a second one drops it, and it comes back the same day", life.slice(0, 5).join(" · "));

// ── reviews from tomorrow: the new rules come back, with their own sentences ──
const rev = await page.evaluate(NEW => {
  const rules = NEW.flatMap(id => cxSection(id).rules), none = [], rep = [];
  rules.forEach(r => { const ws = cxRuleWS(r); if (!ws || !ws.st) return; for (const st of [1, 3, 5, 6]) { const was = ws.st; ws.st = st; const seen = new Set(); for (let k = 0; k < 4; k++) { const e = cxReviewFor(r); if (!e) { none.push(r); break; } seen.add(e.set + "#" + e.i); } if (seen.size < 2) rep.push(`${r} at stage ${st}`); ws.st = was; } });
  return { n: rules.length, none, rep };
}, NEW);
ok(!rev.none.length && !rev.rep.length, `each of the ${rev.n} rules has more than one sentence at every stage`, [...rev.none, ...rev.rep].join(", "));
const after = await save(page);
ok(!app.errors.length, "no page errors", app.errors.slice(0, 3).join("\n"));
await app.browser.close();

// ── a device not updated yet, then updated ──
app = await open(after, true);
await app.page.evaluate(() => { if (typeof renderCourse === "function") renderCourse(); buildLearningReport(); buildUsageReport(); });
ok(!app.errors.length, "the older app opens the newer state without an error", app.errors.slice(0, 3).join("\n"));
const back = await save(app.page);
await app.browser.close();
const keep = (a, b) => { const A = JSON.parse(a), B = JSON.parse(b), lost = []; Object.keys(A.words).filter(k => k.startsWith("cx_")).forEach(k => { if (!B.words[k] || B.words[k].st !== A.words[k].st) lost.push(k); }); Object.keys(A.course.sec).forEach(k => { if (JSON.stringify(A.course.sec[k]) !== JSON.stringify(B.course.sec[k])) lost.push("sec " + k); }); return lost; };
const lost = keep(after, back);
ok(!lost.length, "… and keeps the new lessons and rules it doesn't know", lost.slice(0, 8).join(", "));
if (process.env.KEEP) fs.writeFileSync(tmp, after);
console.log(`\nt-upgrade-fr: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
