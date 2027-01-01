// The course in the real app (Chromium; serve the repo root on :8765 and
// `npm install` once in tools/audio/tests, as for tools/verb-track):
//
//   • progress intact: the profile loads with every word record, verb
//     sheet and tense exactly as saved — the course adds nothing until
//     it's used, and its rules live under their own key (cx_…)
//   • Today: the course's cards come after the verb sheet, a third of the
//     way in; the count (x/N) holds their questions inside the length you
//     picked (a lesson that doesn't fit waits), only moves forward and
//     never changes its total; the test-out (missed) → the sheet → its
//     drill of the lesson the clock gives (the first one built: Sounds and
//     spelling since Session 2); a miss names its rule (title, why, the
//     sheet a tap away) and comes back once at the end; the section is
//     done, its rules in review
//   • the next day: the rules come back (warm-up / review cards)
//   • a test-out passed: the section is done, the sheet and drill skipped,
//     its rules in light review (stage 3)
//   • every format of the runner in ☰ › 📖 Course (tiles, typed, pick,
//     answer, compose, translate, write with its checklist), the screens
//     on a phone and a desktop with nothing cut off, the 📚 book map
//   • the French app: its own course only (French Session 1) — none of the
//     German packs, rules or sheets; its test is t-course.mjs --lang fr
//
//   node t-course.mjs            (REAL_STATE=… to run it on a real backup)
//   node t-course.mjs --lang fr  the French course (tools/course-fr/t-course-fr.mjs)
import { openApp } from "../verb-track/browser.mjs";
if (process.argv.includes("--lang") && process.argv[process.argv.indexOf("--lang") + 1] === "fr" || process.argv.includes("--app") && process.argv[process.argv.indexOf("--app") + 1] === "fr") {
  await import("../course-fr/t-course-fr.mjs");
  await new Promise(() => {}); // (the French test exits by itself)
}

let fails = 0;
const say = (r, tag) => { console.log(`== ${tag}`); r.log.forEach(l => console.log(l)); r.fails.forEach(l => console.log(l)); fails += r.fails.length; };

// Helpers inside the page: answer the runner's current question right or wrong.
const HELP = () => {
  window.mistakeHeld = () => false;
  // A text written yesterday: today's writing isn't due (the course cards are counted exactly below).
  if (typeof cxJournalSave === "function") { const d = addDays(studyToday(), -1); S.writing = { [d.slice(0, 4)]: [{ id: "t0", d, p: "w.me", t: "Ich heiße Test und wohne in Bern.", w: 7 }] }; }
  window.__log = [], window.__fails = [];
  window.ok = (c, m) => { (c ? __log : __fails).push((c ? "✓ " : "✗ ") + m); };
  window.cxAnswerCur = right => {
    const r = _cx, cur = r.list[r.i], set = cxSet(cur.set), item = cur.item, k = cxItemKind(set, item);
    if (k === "pick" || k === "respond") {
      const opts = item.o || set.o, want = right ? item.a[0] : opts.find(o => o !== item.a[0]);
      return cxPick(opts.indexOf(want));
    }
    if (k === "write" || k === "open") { document.getElementById("cx-text").value = "Ich habe keinen Fernseher und kein Auto."; return cxCheckCur(); }
    if (k === "order") { cur.picked = cur.bank.map((b, bi) => [b.i, bi]).sort((x, y) => x[0] - y[0]).map(x => x[1]); if (!right) cur.picked.reverse(); return cxCheckCur(); }
    if (cur.mode === "place") {
      // (a word to put in: its right place — or the first wrong one)
      const pl = cxPlace(item, set);
      cur.at = right ? pl.slots[0] : [...Array(pl.words.length + 1).keys()].find(a => !cxCheck(item, cxPlaceText(pl, a), cxSection(set.sec)).ok);
      return cxCheckCur();
    }
    if (cur.mode === "tiles") {
      if (right) { const words = cxTiles(set, item).tiles; const used = new Set(); cur.picked = words.map(w => { const bi = cur.bank.findIndex((t, i) => t.w === w && !used.has(i)); used.add(bi); return bi; }); }
      // (wrong: the answer's first word alone — never the right sentence; [last, first]
      // could be it when two tiles happen to be shuffled the other way round)
      else { const w0 = cxTiles(set, item).tiles[0]; cur.picked = [cur.bank.findIndex(t => t.w === w0)]; }
      return cxCheckCur();
    }
    const inp = document.getElementById("cx-input");
    inp.value = right ? item.a[0] : (/\bkein\w*\b/i.test(item.a[0]) ? item.a[0].replace(/\bkein\w*\b/i, "nicht") : item.a[0].replace(/\bnicht\b/, "kein"));
    if (!right && inp.value === item.a[0]) inp.value = "Das ist falsch";
    cxCheckCur();
    // an "almost" gets one more try (the same answer again is never taken)
    if (!r.answered) { inp.value = "Das ist falsch"; cxCheckCur(); }
  };
  window.gsAnswerCur = right => {
    const g = _gs, cur = g.quiz.list[g.quiz.i], Q = cur.q;
    if (Q.k === "type") { document.getElementById("gs-input").value = right ? Q.a[0] : "xyz"; gsQuizCheck(); }
    else if (Q.k === "order") { cur.picked = Q.a.map((_, i) => i); if (!right) cur.picked.reverse(); gsQuizCheck(); }
    else gsQuizPick(right ? Q.a : (Q.a + 1) % Q.o.length);
  };
  window.wordsSnap = () => JSON.stringify(Object.keys(S.words).filter(k => !/^cx_/.test(k)).sort().map(k => [k, S.words[k].st, S.words[k].dueAt, S.words[k].correct, S.words[k].wrong]));
};

// ── 1 · progress intact, Today with the course ──
{
  const { browser, page, errors } = await openApp({ course: true });
  // What was saved, as it was saved — before the app touches it.
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem(APP_CONFIG.storageKey)));
  await page.evaluate(HELP);
  const r = await page.evaluate(saved => {
    // ── loaded unchanged ──
    const keys = Object.keys(saved.words);
    const same = keys.every(k => S.words[k] && S.words[k].st === saved.words[k].st && S.words[k].dueAt === saved.words[k].dueAt && S.words[k].correct === saved.words[k].correct && S.words[k].wrong === saved.words[k].wrong);
    ok(same, `every saved word record loads with its stage, due date and counts (${keys.length})`);
    ok(!Object.keys(S.words).some(k => /^cx_/.test(k)), "the course adds no review items until a section is learned");
    ok(S.course && S.course.v === 1 && Object.keys(S.course.sec).length === 0, "S.course starts empty");
    const verb0 = JSON.stringify([S.verb.sh, S.verb.tu]);
    // ── Today ──
    const before = wordsSnap();
    const parts = cxTodayParts().map(p => p.part);
    ok(parts.join() === "testout,sheet,drill", `today's course parts: ${parts}`);
    // the lesson the clock gives: the first built one in course order
    const L = cxClockLesson(), sh0 = L.sheets[0], esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    ok(L.id === CX.sections.find(x => x.built && x.sheets.length).id, `the first built lesson comes first (${L.id})`);
    // (a Quick 15 can't hold the lesson — test-out 8 + sheet 3 + drill 14: the drill waits, the session stays 15)
    startPathSession("quick", { noBonus: true });
    ok(pathSession.items.filter(x => x.t === "cx" && ["testout", "sheet", "drill"].includes(x.part)).map(x => x.part).join() === "testout,sheet" && +((document.getElementById("p-count") || {}).textContent || "").split("/")[1] === 15,
      `Quick 15: the lesson doesn't fit whole — its first parts, the count is 15 (${(document.getElementById("p-count") || {}).textContent}; ${pathSession.items.filter(x => x.t === "cx").map(x => x.part)})`);
    pathSession = null; backToMenu();
    startPathSession("long", { noBonus: true });
    const s = pathSession, cnt = () => (document.getElementById("p-count") || {}).textContent;
    const cx = s.items.filter(x => x.t === "cx");
    const iFirstCx = s.items.findIndex(x => x.t === "cx"), iSheet = s.items.findIndex(x => x.t === "sheet");
    ok(cx.length === 3 && iFirstCx > 0 && (iSheet < 0 || iSheet < iFirstCx), `3 course cards (${cx.map(x => x.part + ":" + x.qn)}), after the verb sheet, at ${iFirstCx} of ${s.items.length}`);
    const total0 = +cnt().split("/")[1];
    ok(total0 === 60, `Long: the count is 60 with the grammar inside it (${cnt()})`);
    let guard = 0, totals = new Set([total0]), last = 0, mono = true, seq = [];
    const tick = () => { const c = cnt(); totals.add(+c.split("/")[1]); const pos = +c.split("/")[0]; if (pos < last) mono = false; last = pos; return c; };
    const m0 = S.quests.m.ok;
    let toMissed = 0, ruleBox = "", peeked = false, drillMissSeen = false, reaskSeen = false, plan = 0;
    while (pathSession && s.cur && guard++ < 600) {
      const it = s.cur;
      if (it.t === "repairOffer" || s.repairPhase) break;
      if (it.t === "cx") {
        if (it.part === "sheet") {
          ok(_gs && _gs.mode === "path" && _gs.sh.cx, "the sheet opens in the viewer, in Today");
          while (_gs.step < _gs.steps.length) gsGo(1);
          while (!_gs.quiz.done) { seq.push(tick()); gsAnswerCur(true); gsQuizNext(); }
          ok(cxSheetPassed(sh0), "sheet passed in Today");
          ok(Object.keys(S.course.sec[L.id]).length && S.course.sec[L.id].st === (L.sheets.length > 1 ? 1 : 2), "section: sheet passed (st 2)");
          ok(cxSheet(sh0).rid.every(rr => S.words["cx_" + rr] && S.words["cx_" + rr].st === 1 && S.words["cx_" + rr].lrn), `its ${cxSheet(sh0).rid.length} rules are introduced (stage 1, to confirm)`);
          seq.push("|"); gsQuizFinish(); continue;
        }
        if (!_cx) { pathNext(); continue; }
        const kind = _cx.opts.kind;
        let k = 0;
        while (!_cx.done) {
          seq.push(tick());
          const cur = _cx.list[_cx.i];
          if (!cur.first) reaskSeen = true;
          // test-out: miss two (it fails) · drill: miss the 3rd once
          const right = kind === "testout" ? !(cur.first && k < 2) : !(cur.first && k === 2);
          cxAnswerCur(right);
          if (!right && kind === "testout") toMissed++;
          if (!right && kind === "drill" && cur.first) {
            const fb = document.getElementById("cx-fb");
            ruleBox = fb ? fb.innerText : "";
            // (one card: ✗ · Answer · the answer · You wrote · yours · why · the rule)
            drillMissSeen = /✗/.test(ruleBox) && /📏/.test(ruleBox) && !!fb.querySelector(".cx-why") && !!fb.querySelector(".cx-miss-ans") && fb.querySelector(".cx-miss-ans").innerText.trim().length > 0 && ruleBox.split("\n").filter(l => l.trim()).length <= 7;
            const btn = fb && fb.querySelector(".cx-see");
            if (btn) { btn.click(); peeked = !!document.getElementById("gs-peek") && _gs && _gs.mode === "peek" && _gs.sh.cx; gsPeekClose(); }
          }
          k++;
          cxNext();
        }
        if (kind === "testout") ok(!cxSecDone(L.id) && S.course.sec[L.id].to < 100 && S.course.sec[L.id].st === 1, `test-out with 2 misses: not passed (${S.course.sec[L.id].to}%) → the sheet is next`);
        if (kind === "drill") ok(cxSecDone(L.id) || L.sheets.length > 1, "after its drill the section is done");
        seq.push("|"); cxFinish(); continue;
      }
      tick();
      if (it.t === "learn") { pathNext(); continue; }
      if (it.t === "bonus") { pathBonus(false); continue; }
      if (it.t === "sheet") { gsQuizFinish && pathNext(); continue; }
      pathNext();
    }
    plan = S.quests.m.ok - m0;
    ok(toMissed === 2, "the test-out was missed twice");
    ok(drillMissSeen, `a drill miss, one card: the answer with the fix marked, what you wrote, why, the rule (a tap opens its sheet): "${ruleBox.replace(/\n+/g, " · ").slice(0, 160)}"`);
    ok(peeked, "📏 the rule's name opens the course sheet over the exercise");
    ok(reaskSeen, "the missed item came back once at the end");
    ok(totals.size === 1, `counter total never changed (${[...totals]})`);
    ok(mono, "counter only moves forward");
    ok(plan > 10, `the course's right answers count in today's plan (+${plan})`);
    ok(S.course.dd["sec:" + L.id] && S.course.dd["new:" + L.id], "the day knows the section was today's");
    ok(JSON.stringify([S.verb.sh, S.verb.tu]) === verb0, "verb sheets and tenses unchanged");
    const b = JSON.parse(before), a = new Map(JSON.parse(wordsSnap()).map(x => [x[0], x]));
    ok(b.every(x => a.has(x[0]) && (a.get(x[0])[1] || 0) >= (x[1] || 0) && a.get(x[0])[3] === x[3] && a.get(x[0])[4] === x[4]), `no word record lost or lowered by the course's cards (${b.length})`);
    __log.push("  counter in the course cards: " + seq.join(" "));
    // ── the reports ──
    const rep = buildUsageReport(), ll = buildLearningReport();
    ok(new RegExp("Course: 1 section\\(s\\) done \\(" + esc(L.title) + "\\)").test(rep), `the usage report has the course line (${L.title})`);
    ok(/## GRAMMAR COURSE/.test(ll) && new RegExp("Rules in my reviews: .*" + esc(cxRule(L.rules[0]).title)).test(ll) && /grammar course: broke a rule/.test(ll), "the learning log has the course, its rules and the grammar mistakes");
    // ── the Today line never says "0 rules" ──
    backToMenu(); renderHome();
    const line = (document.querySelector(".cx-today") || {}).innerText || "";
    ok(!/\b0 rules?\b/.test(line), `the Today line says what's left, never "0 rules" ("${line}")`);
    // ── what a second session today brings: nothing new ──
    const parts2 = cxTodayParts().map(p => p.part);
    ok(!parts2.includes("sheet") && !parts2.includes("drill") && !parts2.includes("testout"), `a second session today: no new section (${parts2})`);
    // ── the next day ──
    // (a day later: what's due by tomorrow is due now)
    Object.keys(CX.rules).forEach(r => { const ws = S.words["cx_" + r]; if (ws && ws.dueAt && ws.dueAt < Date.now() + 864e5 * 1.5) ws.dueAt = Date.now() - 1000; });
    S.course.day = "2000-01-01"; cxRollDay();
    const d = cxDueRules(), parts3 = cxTodayParts();
    ok(d.fix.length + d.due.length > 0 && parts3.some(p => p.part === "warm" || p.part === "review"), `the next day its rules come back (${parts3.map(p => p.part + ":" + (p.rules || []).length)})`);
    ok(!parts3.some(p => p.part === "sheet" && p.sec === L.id), "and not its sheet again: the lesson is done");
    return { log: __log, fails: __fails };
  }, saved);
  say(r, "Today: progress intact, test-out → sheet → drill");
  if (errors.length) { console.log("ERRORS", errors.slice(0, 5)); fails++; }
  await browser.close();
}

// ── 2 · a test-out passed ──
{
  const { browser, page, errors } = await openApp({ course: true });
  await page.evaluate(HELP);
  const r = await page.evaluate(() => {
    startPathSession("long", { noBonus: true });
    const s = pathSession;
    const L = cxClockLesson(), plan = pathEnsurePlan(), t0 = plan.target, cut0 = plan.cx && plan.cx.cut && plan.cx.cut[L.id];
    let guard = 0, skipped = [];
    while (pathSession && s.cur && guard++ < 600) {
      const it = s.cur;
      if (it.t === "repairOffer" || s.repairPhase) break;
      if (it.t === "cx") {
        if (it.part !== "testout") { skipped.push(it.part + ":" + it.qn); pathNext(); continue; }
        while (!_cx.done) { cxAnswerCur(true); cxNext(); }
        ok(_cx.result.passed, "8/8: tested out");
        cxFinish(); continue;
      }
      if (it.t === "bonus") { pathBonus(false); continue; }
      pathNext();
    }
    ok(cxSecDone(L.id) && S.course.sec[L.id].to === 100, `the section is done by the test-out (${L.id})`);
    ok(cut0 > 0 && !(plan.cx.cut || {})[L.id] && plan.target <= t0 && plan.target === planTarget(plan.reviews, plan.pace, (plan.vx ? vxPlanTarget(plan.vx) : 0) + cxPlanTarget(plan.cx)), `today's plan stops counting the skipped sheet and drill (${t0} → ${plan.target})`);
    ok(skipped.length === 0, `its sheet and drill skipped themselves (${skipped})`);
    ok(L.rules.every(r => (S.words["cx_" + r] || {}).st === 3), "its rules are in light review (stage 3)");
    renderCourseSection(L.id);
    ok(/tested out/i.test(document.getElementById("main-screen").innerText), "the section says tested out");
    return { log: __log, fails: __fails };
  });
  say(r, "a test-out passed");
  if (errors.length) { console.log("ERRORS", errors.slice(0, 5)); fails++; }
  await browser.close();
}

// ── 2b · the sheet missed in Today: its drill still comes, as practice ──
{
  const { browser, page, errors } = await openApp({ course: true });
  await page.evaluate(HELP);
  const r = await page.evaluate(() => {
    startPathSession("long", { noBonus: true });
    const s = pathSession, cnt = () => (document.getElementById("p-count") || {}).textContent, L = cxClockLesson(), sh0 = L.sheets[0];
    const totals = new Set([+cnt().split("/")[1]]);
    let guard = 0, drillRan = false;
    while (pathSession && s.cur && guard++ < 600) {
      const it = s.cur;
      if (it.t === "repairOffer" || s.repairPhase) break;
      totals.add(+cnt().split("/")[1]);
      if (it.t === "cx" && it.part === "sheet") {
        while (_gs.step < _gs.steps.length) gsGo(1);
        let k = 0; while (!_gs.quiz.done) { gsAnswerCur(k++ !== 0); gsQuizNext(); }
        ok(!cxSheetPassed(sh0), "the sheet missed once in Today: not passed");
        gsQuizFinish(); continue;
      }
      if (it.t === "cx" && _cx) {
        while (!_cx.done) { cxAnswerCur(_cx.opts.kind === "drill"); cxNext(); }
        if (_cx.opts.kind === "drill") { drillRan = true; ok(/comes back tomorrow/.test(document.getElementById("cx-run").innerText), "the drill says the sheet comes back tomorrow"); }
        cxFinish(); continue;
      }
      if (it.t === "bonus") { pathBonus(false); continue; }
      pathNext();
    }
    ok(drillRan && !cxSecDone(L.id), "its drill ran as practice; the section isn't done");
    ok(totals.size === 1, `the count never changed (${[...totals]})`);
    ok(!Object.keys(S.words).some(k => /^cx_/.test(k)), "no rule went into review (the sheet isn't passed)");
    const p = cxTodayParts().map(x => x.part);
    ok(!p.includes("sheet") && !p.includes("drill"), `nothing more of it today (${p})`);
    S.course.day = "2000-01-01";
    ok(cxTodayParts().map(x => x.part).join() === "sheet,drill", "tomorrow: the sheet again, then the drill");
    return { log: __log, fails: __fails };
  });
  say(r, "the sheet missed in Today");
  if (errors.length) { console.log("ERRORS", errors.slice(0, 5)); fails++; }
  await browser.close();
}

// ── 3 · every format, the screens, the book map (phone + desktop) ──
for (const [w, h, tag] of [[390, 844, "phone"], [1280, 900, "desktop"]]) {
  const { browser, page, errors } = await openApp({ course: true, width: w, height: h });
  await page.evaluate(HELP);
  const noOverflow = async name => {
    const o = await page.evaluate(() => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll("#main-screen *")].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.right > W + 1; }).map(e => e.className || e.tagName).slice(0, 3); });
    await page.evaluate(([n, o]) => ok(!o.length, `${n}: nothing sticks out (${o})`), [`${tag} ${name}`, o]);
  };
  await page.evaluate(() => renderCourse()); await noOverflow("Course");
  await page.evaluate(() => renderCourseSection("s0.neg")); await noOverflow("section");
  // (a lesson not built yet — since Session 9 every lesson is built: one is unbuilt for the look; s2.cond until
  // Session 7, s3.travel until Session 8, s4.k1 until Session 9)
  await page.evaluate(() => { cxSection("s4.ext").built = false; renderCourseSection("s4.ext"); }); await noOverflow("a coming section");
  await page.evaluate(() => { cxSection("s4.ext").built = true; });
  // (Session 9) 🎓 Exam: before any mock, with the mock due, after it — and a mock's question and result
  await page.evaluate(() => { migrateCourse(); S.course.mock = {}; renderExam(); }); await noOverflow("Exam, nothing learned yet");
  // (the mock whose time today is, opened today — any day of the month: a first mock never opens with two days to go)
  await page.evaluate(() => { CX.sections.filter(s => s.built && s.sheets.length && s.stage <= 2).slice(0, 8).forEach(s => { cxSecSet(s.id, { st: 3 }); cxIntroduceRules(s.id, 2); }); S.course.mock = { open: { [cxMockKeyAt(studyToday())]: studyToday() }, hist: {} }; renderExam(); });
  await noOverflow("Exam, the mock due");
  await page.evaluate(() => ok(/Start the (Mid|End-of)-\w+ mock/.test(document.getElementById("main-screen").innerText) && !!document.querySelector(".ex-hero .ex-days"), "Exam: the countdown and the month's mock to start"));
  await page.evaluate(() => { questEnsureToday(); window._okBefore = [S.quests.m.ok || 0, S.quests.m.typed || 0, (S.quests.week || {}).ok || 0]; renderMock(false); }); await noOverflow("a mock's question");
  await page.evaluate(() => { let n = 0; while (_cx && !_cx.done && n++ < 60) { const r = _cx, cur = r.list[r.i], set = cxSet(cur.set), k = cxItemKind(set, cur.item);
      if (k === "pick" || k === "respond") cxPick((cur.item.o || set.o).indexOf(cur.item.a[0])); else if (cur.mode === "place") { cur.at = cxPlace(cur.item, set).slots[0]; cxCheckCur(); } else { document.getElementById("cx-input").value = cur.item.a[0]; cxCheckCur(); }
      cxNext(); } });
  // (then its recording, heard twice, every answer right)
  await noOverflow("a mock's recording"); await page.evaluate(() => (() => { let g = 0; while (cxlRow() && g++ < 3) { const r = cxlRow(); r.h = 2; r.ord.forEach((_, i) => cxlPick(i, 0)); cxlSend(); } })());
  await noOverflow("a mock's result");
  await page.evaluate(() => ok(/^20/.test(document.querySelector(".ex-res-pct").textContent) && cxMockState().st === "done", "a mock answered right: 20/20, the mock done"));
  await page.evaluate(() => ok(JSON.stringify([S.quests.m.ok || 0, S.quests.m.typed || 0, (S.quests.week || {}).ok || 0]) === JSON.stringify(window._okBefore), "…its 20 answers count for no quest (the day's right answers, typed, the week's)", JSON.stringify([window._okBefore, S.quests.m.ok])));
  await page.evaluate(() => { document.getElementById("cx-done").click(); }); await noOverflow("Exam, the mock done");
  await page.evaluate(() => ok(!!document.querySelector(".ex-col") && /practice mock/i.test(document.getElementById("main-screen").innerText), "Exam: the month's column, a practice mock offered"));
  await page.evaluate(() => { S.course.mock = {}; CX.sections.forEach(s => { if (S.course.sec[s.id]) delete S.course.sec[s.id]; }); Object.keys(S.words).filter(k => /^cx_/.test(k)).forEach(k => delete S.words[k]); });
  // (Session 8) a conversation unit's sheet: its dialogue, each line with its English, the German said on a tap
  for (const id of ["cx.greet1", "cx.way2", "cx.bus1", "cx.shop1", "cx.school2", "cx.travel2"]) {
    const d = await page.evaluate(id => {
      renderCourseSheet(id);
      for (let k = 0; k < 8 && !document.querySelector("#main-screen .gs-dialogue"); k++) { const n = document.querySelector("#main-screen .gs-next:not([disabled])"); if (!n) break; n.click(); }
      const L = [...document.querySelectorAll("#main-screen .gs-dialogue .gs-line")];
      return { n: L.length, want: cxSheet(id).lines.length, said: L.filter(l => l.querySelector("span[data-tap-say]")).length, en: L.filter(l => (l.querySelector(".gs-line-en") || {}).textContent).length,
        chat: L.some(l => l.classList.contains("gs-line-b")) && L.some(l => !l.classList.contains("gs-line-b")), step: (document.querySelector("#main-screen .gs-step-label, #main-screen .gs-sec-h") || {}).textContent || "",
        first: L[0] ? [L[0].querySelector("b").textContent, L[0].querySelector("span").getAttribute("data-tap-say")] : null };
    }, id);
    await page.evaluate(([id, d]) => ok(d.n === d.want && d.n >= 8 && d.said === d.n && d.en === d.n && d.first[1] === cxSheet(id).lines[0][1].replace(/\*+/g, "") && d.chat && /conversation/i.test(d.step), `${id}: its dialogue (a chat: the speakers on both sides; the step says Conversation) — ${d.n} lines, each said on a tap, each with its English (${JSON.stringify(d)})`), [id, d]);
    await noOverflow(`the dialogue of ${id}`);
  }
  // a lesson that waits says what for: the lesson it builds on that comes last in the course
  await page.evaluate(() => { const g = cxSection("s3.greet"); if (!cxSecDone("s1.datprep")) ok(cxWaitsFor(g) === "After Dative prepositions", `a waiting unit names its lesson: «${cxWaitsFor(g)}»`); ok(!/the lessons it builds on/.test(document.getElementById("main-screen").innerText), "…never the vague «after the lessons it builds on»"); });
  // (Session 4 on) a sheet's table fits the phone whole — no sideways scrolling to find a column
  if (tag === "phone") await page.evaluate(() => {
    const wide = [], seen = [];
    CX.sections.filter(s => s.ses >= 4).forEach(s => s.sheets.forEach(id => {
      renderCourseSheet(id);
      for (let k = 0; k < 6; k++) {
        const w = document.querySelector("#main-screen .gs-table-wrap");
        if (w) { seen.push(id); const t = w.querySelector(".gs-table"); if (t.scrollWidth > w.clientWidth + 1) wide.push(`${id} ${t.scrollWidth}/${w.clientWidth}`); break; }
        const n = document.querySelector("#main-screen .gs-next:not([disabled])"); if (!n) break; n.click();
      }
    }));
    ok(seen.length >= 15 && !wide.length, `Session 4 on: every sheet's table fits the phone (${seen.length} tables${wide.length ? "; too wide: " + wide : ""})`);
  });
  await page.evaluate(() => { renderCourseSection("s0.verbs"); ok(/verb track/.test(document.getElementById("main-screen").innerText), "a verb-track section lists its verb sheets"); });
  await page.evaluate(() => renderDrills()); await noOverflow("Drills");
  // every drill set through the runner, right then wrong
  await page.evaluate(() => {
    const seen = new Set();
    CX.sections.forEach(sec => sec.sets.forEach(id => {
      renderCourseDrill(sec.id, id);
      let k = 0;
      while (!_cx.done && k < 40) {
        const cur = _cx.list[_cx.i];
        seen.add(cxItemKind(cxSet(cur.set), cur.item) + ":" + cur.mode);
        const html = document.getElementById("cx-run").innerHTML;
        if (/undefined|NaN|\[object/.test(html)) ok(false, `${id}: broken text in the card`);
        // an answer card hints "Nein, …" only when its answer starts that way
        const inp = document.getElementById("cx-input");
        if (inp && inp.placeholder === "Nein, …" && !/^nein\b/i.test(String((cur.item.a || [])[0] || ""))) ok(false, `${id}: "Nein, …" hinted for an answer that doesn't start with Nein`);
        cxAnswerCur(k % 3 !== 1); cxNext(); k++;
      }
      ok(_cx.done && /right first time|Tested|Nothing/.test(document.getElementById("cx-run").innerText), `${id}: runs to its result`);
    }));
    ok(["pick:typed", "type:typed", "transform:tiles", "answer:typed", "compose:tiles", "translate:typed", "write:typed"].every(k => seen.has(k)), `formats met: ${[...seen].sort()}`);
    // the formats the pilot doesn't use yet: order a conversation, pick a response, complete freely
    CX.sets["dz.test"] = { id: "dz.test", sec: "s0.neg", t: "order", title: "Formats", how: "—", items: [
      { q: "Put the conversation in order.", a: ["Grüezi, wie geht's?", "Gut, danke. Und Ihnen?", "Auch gut, danke."], r: ["neg.kein"] },
      { k: "respond", q: "Haben Sie heute Zeit?", o: ["Nein, leider nicht.", "Ja, ich heiße Tom."], a: ["Nein, leider nicht."], r: ["neg.kein"] },
      { k: "open", q: "Ich komme heute nicht, weil ___", model: ["Ich komme heute nicht, weil ich krank bin."], check: ["the verb goes last after weil"], r: ["neg.kein"] } ] };
    const host = document.createElement("div"); document.getElementById("main-screen").appendChild(host);
    for (const right of [true, false]) {
      cxRun(host, CX.sets["dz.test"].items.map((item, i) => ({ set: "dz.test", i, item })), { mode: "menu", kind: "practice" });
      const kinds = [];
      while (!_cx.done) { const cur = _cx.list[_cx.i]; if (cur.first) kinds.push(cxItemKind(CX.sets["dz.test"], cur.item)); cxAnswerCur(right); ok(_cx.answered, `${kinds[kinds.length - 1]}: answered (${right ? "right" : "wrong"})`); cxNext(); }
      ok(_cx.result.right === (right ? 3 : 1) && kinds.join() === "order,respond,open", `order · respond · open (your own writing: saved, never wrong): ${_cx.result.right}/3 ${right ? "right" : "wrong"}`);
    }
    delete CX.sets["dz.test"]; host.remove();
    // tiles become typed once a set is going well
    renderCourseDrill("s0.neg", "d5.4"); ok(_cx.list[0].mode === "typed", "d5.4 after a few right: typed, not tiles");
    // the sheet in the menu: read, quiz, pass
    renderCourseSheet("cx.neg1"); while (_gs.step < _gs.steps.length) gsGo(1);
    while (!_gs.quiz.done) { gsAnswerCur(true); gsQuizNext(); }
    ok(cxSheetPassed("cx.neg1") && /Drill it/.test(document.getElementById("main-screen").innerText), "the sheet passed in ☰ › Course offers its drill");
    renderCourseDrill(null, null, "weak"); ok(_cx.list.length > 0, `weak rules drill: ${_cx.list.length} items`);
    renderCourseDrill(null, null, "mixed"); ok(_cx.list.length > 0, `mixed drill: ${_cx.list.length} items`);
  });
  await noOverflow("runner");
  await page.evaluate(() => {
    renderCourseBook();
    const t = document.getElementById("main-screen").innerText;
    ok(/Building sentences/.test(t) && /haben and werden/.test(t) && !/Übung|mirrored|generated|planned|exercises/.test(t), "📚 By chapter: the chapters and their lessons, no build labels");
  });
  await noOverflow("by chapter");
  await page.evaluate(() => {
    renderCourseChapter("c28");
    ok(/nicht or kein/.test(document.getElementById("main-screen").innerText), "chapter 28 lists the lesson that teaches it");
    renderCourseSection("s0.neg");
    const back = document.querySelector(".screen-top .back-btn");
    ok(/Chapter 28/.test(back.textContent), `a lesson opened from a chapter goes back to it (${back.textContent})`);
    back.click(); ok(/teach it/.test(document.getElementById("main-screen").innerText), "back: the chapter");
    // the Course: a part opens its lessons in place, one part at a time
    showScreen("course");
    const parts = () => [...document.querySelectorAll(".cx-part")].map(p => p.classList.contains("open") ? 1 : 0).join("");
    ok(parts() === "00000" && document.querySelector(".cx-part .cx-pbody").inert, `the Course opens with the parts closed (${parts()})`);
    document.querySelector("#cx-part-0 .gr-unit").click();
    ok(parts() === "10000" && /nicht or kein/.test(document.getElementById("cx-part-0").innerText) && /parts, in the order/i.test(document.getElementById("main-screen").innerText), "A1 opens in place: its lessons under it, still the Course");
    document.querySelector("#cx-part-1 .gr-unit").click();
    ok(parts() === "01000" && document.querySelector("#cx-part-0 .cx-pbody").inert, "A2 opens, A1 closes");
    document.querySelector("#cx-part-1 .gr-unit").click(); ok(parts() === "00000", "a tap on the open part closes it");
    document.querySelector("#cx-part-0 .gr-unit").click();
    document.querySelector("#cx-part-0 button.cx-sec").click();
    const lb = document.querySelector(".screen-top .back-btn");
    ok(/Course/.test(lb.textContent), `a lesson goes back to the Course (${lb.textContent})`);
    lb.click(); ok(parts() === "10000", "back from a lesson: its part still open");
    renderCourse(); renderGrammar();
    const gb = document.querySelector(".screen-top .back-btn"); ok(/Course/.test(gb.textContent), `📐 Verbs from the Course: back goes to the Course (${gb.textContent})`);
    gb.click(); ok(/parts, in the order/i.test(document.getElementById("main-screen").innerText), "back: the Course");
    renderCourseSection("s0.verbs"); document.querySelector(".gr-sheet").click();
    ok(/Lesson/.test(document.querySelector(".screen-top .back-btn").textContent), "a verb sheet opened from a lesson goes back to the lesson");
    renderCourseSection("s0.verbs"); document.querySelector(".gr-mastery[onclick*=renderGrammarUnit]").click();
    ok(/Lesson/.test(document.querySelector(".screen-top .back-btn").textContent), "its tense in the verb track: back goes to the lesson");
    document.querySelector(".gr-sheet").click(); ok(!/Lesson/.test(document.querySelector(".screen-top .back-btn").textContent), "a sheet opened from the tense goes back to the tense");
    // (since Session 9 every lesson is built: one is unbuilt here to see the quiet row)
    cxSection("s4.ext").built = false; renderCourse();
    ok(document.querySelectorAll(".cx-sec.coming").length > 0 && !document.querySelector("button.cx-sec.coming") && /🏁/.test(document.getElementById("main-screen").innerText), "a part: lessons not built yet are quiet rows (nothing to open), the checkpoint flagged");
    cxSection("s4.ext").built = true; renderCourse();
    ok(!document.querySelector(".cx-sec.coming"), "every lesson built: no «Coming soon» row left");
    { const keep = { ...S.verb.sh }; S.verb.sh.pr6 = 90; renderCourse();
      const a2 = [...document.querySelectorAll(".gr-unit")][1].innerText; S.verb.sh = keep;
      ok(/1\/\d+ done/.test(a2) && !/🔒/.test(a2), `a part with a lesson done in the verb track says so, not locked (${a2.replace(/\n/g, " ")})`); }
    showScreen("grammar"); ok(!/Course/.test(document.querySelector(".screen-top .back-btn").textContent), "📐 opened on its own: back as before");
    // 📚 a chapter's Übungen: each one on its own, back to the chapter
    renderCourseChapter("c5");
    const exs = [...document.querySelectorAll(".cx-ex .gr-stt")].map(b => b.innerText.split(" · ")[0]);
    ok(exs.join() === "5.1,5.2,5.4,5.5,5.6,5.7,5.8,5.9,5.10,5.11" && /5\.1 · 5\.3 · /.test(document.getElementById("main-screen").innerText), `chapter 5: its Übungen with drills, in the book's order (${exs})`);
    [...document.querySelectorAll(".cx-ex")].find(b => /^5\.4 /.test(b.querySelector(".gr-stt").innerText)).click();
    ok(_cx && _cx.list.every(e => e.set === "d5.4") && /Chapter 5/.test(document.querySelector(".screen-top .back-btn").textContent), "Übung 5.4 runs on its own; back goes to chapter 5");
    _cx.opts.onDone(); ok(document.querySelectorAll(".cx-ex").length === 10 && /Chapter 5/.test(document.querySelector(".screen-label").textContent), "done: back on the chapter");
    renderCourseChapter("c28");
    ok([...document.querySelectorAll(".cx-ex .gr-stt")].map(b => b.innerText.split(" · ")[0]).join() === "28.1,28.2,28.3,28.4,28.5,28.6,28.7,28.8,28.9,28.10,28.11,28.12,28.13,28.14,28.15,28.16,28.17,28.18,28.19,28.20",
      "chapter 28: every Übung has its drill (Session 6: the wo- / da- compounds' 28.15, 28.18–28.21 — 28.21 with 28.19)");
    ok(/28\.19 · 28\.21/.test(document.getElementById("main-screen").innerText) && !/planned|mirrored|generated/.test(document.getElementById("main-screen").innerText), "28.21 is listed with 28.19; no build labels");
    // Session 4's chapters: their built Übungen, the later lessons' not yet
    renderCourseChapter("c19");
    ok([...document.querySelectorAll(".cx-ex .gr-stt")].map(b => b.innerText.split(" · ")[0]).join() === "19.1,19.2,19.3,19.4,19.5,19.6,19.7,19.8,19.9",
      "chapter 19: all nine (Session 6: 19.8 with the wo- / da- compounds, 19.9 with verb + preposition)");
    renderCourseChapter("c18");
    ok([...document.querySelectorAll(".cx-ex .gr-stt")].map(b => b.innerText.split(" · ")[0]).join() === "18.1,18.2,18.3,18.4", "chapter 18: all four (18.4, its commands, with the A1 verb lesson)");
    [...document.querySelectorAll(".cx-ex")].find(b => /^18\.4 /.test(b.querySelector(".gr-stt").innerText)).click();
    ok(_cx && _cx.list.every(e => e.set === "d18.4") && /Chapter 18/.test(document.querySelector(".screen-top .back-btn").textContent), "Übung 18.4 runs on its own; back goes to chapter 18");
    cxClose();
    renderCourseChapter("c14");
    ok([...document.querySelectorAll(".cx-ex .gr-stt")].map(b => b.innerText.split(" · ")[0]).join() === "14.1,14.2,14.3,14.4,14.5,14.6,14.7,14.8,14.9,14.10", "chapter 14: every Übung now has its drill");
    // Session 5's chapters: their built Übungen — the later lessons' (and the one skipped) not listed
    const exOf = ch => { renderCourseChapter(ch); return [...document.querySelectorAll(".cx-ex .gr-stt")].map(b => b.innerText.split(" · ")[0]).join(); };
    ok(exOf("c11") === "11.1,11.2,11.3,11.4,11.5,11.6,11.7,11.8,11.9,11.10,11.11,11.12,11.13", "chapter 11: all thirteen (Session 7: the past perfect's 11.1–11.5)");
    ok(exOf("c20") === "20.1,20.2,20.3,20.4,20.5,20.6,20.7,20.8,20.9", "chapter 20: all nine (Session 6: the genitive's 20.1–20.3, 20.5–20.7)");
    ok(exOf("c24") === "24.1,24.2,24.3,24.4,24.5,24.6,24.8,24.9,24.10,24.11,24.12,24.13,24.14", "chapter 24: all but the skipped 24.7 (Session 7: 24.1–24.4, the double infinitive)");
    ok(exOf("c31") === "31.1,31.2,31.3,31.4,31.5,31.6,31.7,31.8,31.9,31.10,31.11,31.12,31.13,31.14" && exOf("c23") === "23.1,23.2,23.3,23.4,23.5,23.6,23.7,23.8,23.9,23.10,23.11,23.12,23.13", "chapter 31: all fourteen (Session 8: the conversations; 31.14 with the adjective endings) · chapter 23: all thirteen (Session 6: 23.3, 23.11, 23.13)");
    // Session 8's chapters: the conversations
    ok(exOf("c30") === "30.1,30.2,30.3,30.4,30.5,30.6,30.7,30.8,30.9,30.10,30.11,30.12,30.13,30.14", `chapter 30: all fourteen (${exOf("c30")})`);
    renderCourseChapter("c30");
    [...document.querySelectorAll(".cx-ex")].find(b => /^30\.9 /.test(b.querySelector(".gr-stt").innerText)).click();
    ok(_cx && _cx.list.every(e => e.set === "d30.9") && /Chapter 30/.test(document.querySelector(".screen-top .back-btn").textContent), "Übung 30.9 (a conversation in order) runs on its own; back goes to chapter 30");
    cxClose();
    // Session 6's chapters
    ok(exOf("c22") === "22.1,22.2,22.4,22.5,22.6,22.7,22.8,22.10,22.12,22.13,22.14,22.15,22.20", `chapter 22: every Übung has its drill — 22.3 · 22.9 with 22.12, 22.11 with 22.7, 22.16 with 22.10, 22.17–22.19 with 22.14 (${exOf("c22")})`);
    ok(["22.3", "22.9", "22.11", "22.16", "22.17", "22.18", "22.19"].every(x => new RegExp("\\b" + x.replace(".", "\\.") + "\\b").test(document.getElementById("main-screen").innerText)), "…the ones drilled together are named on their set");
    ok(exOf("c26") === Array.from({ length: 30 }, (_, i) => "26." + (i + 1)).filter(x => x !== "26.3").join(","), `chapter 26: every Übung since Session 9 — 26.3 with 26.2 (${exOf("c26")})`);
    ok(exOf("c29") === "29.1,29.2,29.3,29.4,29.5,29.6,29.7,29.8,29.9,29.10,29.11,29.12,29.13,29.14,29.15,29.16,29.17,29.18,29.19,29.20,29.21", `chapter 29: all twenty-one (Session 7: participles 29.11–29.17, zwar 29.18 · 29.19) (${exOf("c29")})`);
    // Session 7's chapters
    ok(exOf("c16") === "16.1,16.3,16.4,16.6,16.7,16.8,16.10,16.11,16.12,16.13,16.14,16.16,16.17,16.19,16.20" && /16\.1 · 16\.2 · 16\.18/.test(document.getElementById("main-screen").innerText), `chapter 16: every Übung — the tables drilled together (16.1 · 16.2 · 16.18) (${exOf("c16")})`);
    ok(exOf("c17") === "17.1,17.3,17.4,17.5,17.6,17.7,17.8,17.9,17.10,17.11,17.12,17.13,17.14,17.15,17.16,17.17", `chapter 17: every Übung (Session 7: lassen's 17.5 · 17.6, the modals' Perfekt 17.16 · 17.17) (${exOf("c17")})`);
    ok(exOf("c25") === Array.from({ length: 25 }, (_, i) => "25." + (i + 1)).join(","), `chapter 25: all twenty-five since Session 9 (sein … zu's 25.15) (${exOf("c25")})`);
    ok(exOf("c27") === Array.from({ length: 15 }, (_, i) => "27." + (i + 1)).filter(x => x !== "27.4").join(","), `chapter 27: every Übung since Session 9 — 27.4 with 27.5 (${exOf("c27")})`);
    // Session 9's chapters
    ok(exOf("c21") === "21.1,21.2,21.3,21.4,21.5,21.6", `chapter 21: the Futur II's six (${exOf("c21")})`);
    ok(["12.5", "12.11"].every(x => exOf("c12").split(",").includes(x)), `chapter 12: the prefixes both ways, 12.5 and 12.11 (${exOf("c12")})`);
    renderCourseChapter("c25");
    [...document.querySelectorAll(".cx-ex")].find(b => /^25\.13 /.test(b.querySelector(".gr-stt").innerText)).click();
    ok(_cx && _cx.list.every(e => e.set === "d25.13") && /Chapter 25/.test(document.querySelector(".screen-top .back-btn").textContent), "Übung 25.13 runs on its own; back goes to chapter 25");
    cxClose();
    renderCourseChapter("c16");
    [...document.querySelectorAll(".cx-ex")].find(b => /^16\.1 /.test(b.querySelector(".gr-stt").innerText)).click();
    ok(_cx && _cx.list.length >= 8 && _cx.list.every(e => e.set === "d16.1" && e.item.gen && e.item.t === "pt"), "Übung 16.1 (generated: the strong Präteritum) runs on its own");
    cxClose();
    // a pick whose options differ only by an umlaut: the miss says which one fits (not "a spelling slip"), and its note why
    renderCourseDrill("s2.modpf", "d24.4");
    { const it = cxSet("d24.4").items.find(x => x.q === "Ich ___ gestern leider nicht anrufen."), k = _cx.list.findIndex(e => e.item === it); const [e] = _cx.list.splice(k, 1); _cx.list.unshift(e); _cx.i = 0; cxRender();
      const o = [...document.querySelectorAll("#cx-run .gs-opt")].find(b => b.querySelector(".g-opt-text").textContent === "könnte"); o.click();
      const t = document.getElementById("cx-fb").innerText;
      ok(/without the umlaut/.test(t) && /Konjunktiv II/.test(t) && !/No umlaut here/.test(t), `an umlaut-only pick missed: «It's konnte — without the umlaut» and the note (${t.replace(/\s+/g, " ").slice(0, 160)})`); }
    cxClose();
    renderCourseChapter("c22");
    [...document.querySelectorAll(".cx-ex")].find(b => /^22\.6 /.test(b.querySelector(".gr-stt").innerText)).click();
    ok(_cx && _cx.list.every(e => e.set === "d22.6") && /Chapter 22/.test(document.querySelector(".screen-top .back-btn").textContent), "Übung 22.6 runs on its own; back goes to chapter 22");
    cxClose();
    renderCourseChapter("c24");
    [...document.querySelectorAll(".cx-ex")].find(b => /^24\.9 /.test(b.querySelector(".gr-stt").innerText)).click();
    ok(_cx && _cx.list.every(e => e.set === "d24.9") && /Chapter 24/.test(document.querySelector(".screen-top .back-btn").textContent), "Übung 24.9 runs on its own; back goes to chapter 24");
    cxClose();
    // a passed verb lesson: its book exercises, one Practise card on its page
    renderCourseSection("s0.verbs");
    const pr = [...document.querySelectorAll(".gr-mastery")].find(b => /Practise/.test(b.innerText));
    ok(!!pr, "the verb lesson's page: a Practise card for the book's exercises");
    pr.click(); ok(_cx && _cx.list.length === 12 && _cx.list.every(e => cxSet(e.set).sec === "s0.verbs") && /📖|Practise/.test(document.getElementById("main-screen").innerText), `…12 of its book exercises (${_cx && [...new Set(_cx.list.map(e => e.set))].join(" ")})`);
    cxClose();
    // umlauts are never typed (agreed): "Fahrt" for fährt asks 1 / 2 — the right pick is right, the other a miss
    const umlTry = pickRight => {
      S.course.ds["d8.7"] = [5, 5, 0]; // typed, not tiles
      renderCourseDrill("s0.verbs", "d8.7");
      for (let g = 0; g < 14 && !_cx.done; g++) {
        const cur = _cx.list[_cx.i];
        if (/Ich fahre nach Hause/.test(cur.item.q) && cur.mode !== "tiles") {
          // (the harness answers the 1 / 2 box itself — umlautAuto; here it picks as told)
          const auto = window.vxUmlautAsk; let asked = null;
          window.vxUmlautAsk = (host, ch, onPick) => { asked = ch; onPick(pickRight, pickRight ? ch.right : ch.other); return true; };
          document.getElementById("cx-input").value = "Fahrt er nach Hause?"; cxCheckCur();
          window.vxUmlautAsk = auto;
          const res = [!!asked && asked.right === "fährt" && asked.other === "fahrt", _cx.answered, cur.ok]; cxClose(); return res;
        }
        cxAnswerCur(true); cxNext();
      }
      cxClose(); return null;
    };
    const ua = umlTry(true), ub = umlTry(false);
    ok(ua && ua[0] && ua[1] && ua[2] === true && ub && ub[0] && ub[2] === false, `"Fahrt er nach Hause?": asked fährt or fahrt — fährt is right, fahrt a miss (${JSON.stringify([ua, ub])})`);
    // a Stage 0 lesson of two sheets: what its test-out takes
    renderCourseSection("s0.gender");
    ok(/6 of 7 right/.test(document.getElementById("main-screen").innerText) && /its 2 sheets, one a day/.test(document.getElementById("main-screen").innerText), "a two-sheet lesson says what its test-out takes (6 of 7) and that its sheets come one a day");
    renderCourseChapter("c5");
  });
  await noOverflow("chapter");
  // ✍️ the writing journal: a live count, saved as it is, in the learning log, ticked when corrected
  await page.evaluate(() => { ok(cxJournalList().some(e => /^drill:dw\.neg/.test(e.p) && e.q), "the drills' own writing was saved for Claude, with its task"); S.writing = {}; renderJournal(); ok(/Nothing yet/.test(document.getElementById("main-screen").innerText), "✍️ My writing: empty (texts cleared for this check)"); });
  await noOverflow("Writing (empty)");
  await page.evaluate(() => {
    const m = document.getElementById("main-screen");
    ok(m.querySelectorAll(".cx-seg button").length === 3 && m.querySelectorAll(".cx-theme").length >= 14 && m.querySelectorAll(".cx-jgo").length === 1, "✍️ Writing: a level, the themes, one Write button");
    cxJournalChoose("lv", "B1"); cxJournalChoose("th", "home");
    ok(/Ein Problem in der Wohnung/.test(m.innerText) && /70\+ words/.test(m.innerText), "B1 · Home: its prompt shows before writing (B1 starts at 70 words — the writing plan’s ramp)");
    cxJournalChoose("th", "food"); cxJournalChoose("lv", "B1");
    ok(/Essen und Trinken/.test(m.innerText), "a theme without a prompt at that level: its own task");
    document.querySelector(".cx-jgo").click();
    ok(_cj && _cj.p.id === "th.food.B1" && /Writing/.test(document.querySelector(".screen-top .back-btn").textContent) && !/another topic/.test(m.innerText), "Write: the editor, back to Writing (one task: no other topic)");
    document.querySelector(".screen-top .back-btn").click();
    cxJournalChoose("lv", "A1"); cxJournalChoose("th", "me"); document.querySelector(".cx-jgo").click();
    ok(_cj && _cj.p.id === "w.me", `A1 · Me & family: Über mich (${_cj && _cj.p.id})`);
  });
  await noOverflow("Writing prompt");
  await page.click("#cx-jtext");
  await page.keyboard.type("Ich heiße <b>Raul</b> und wohne in Zürich.");
  await page.evaluate(() => {
    ok(document.getElementById("cx-jsave").disabled && /^9 \/ 30 words$/.test(document.getElementById("cx-wc").textContent), `under the minimum: Save waits (${document.getElementById("cx-wc").textContent})`);
    // leave and come back: the draft is still there
    const pid = _cj.p.id; renderJournal(); cxJournalOpen(document.getElementById("main-screen"), { mode: "menu", prompt: pid });
    ok(/wohne in Zürich/.test(document.getElementById("cx-jtext").value), "left and back: the draft is kept");
  });
  await page.click("#cx-jtext"); await page.keyboard.press("End");
  await page.keyboard.type(" Meine Wohnung hat drei Zimmer, aber wir haben keinen Balkon. Ich arbeite nicht am Montag, sondern am Dienstag. Am Abend koche ich gern mit meiner Frau.");
  await page.evaluate(() => ok(!document.getElementById("cx-jsave").disabled && /words ✓/.test(document.getElementById("cx-wc").textContent), `enough words: Save is on (${document.getElementById("cx-wc").textContent})`));
  await page.click("#cx-jsave");
  await page.evaluate(() => {
    const t = document.getElementById("main-screen").innerText;
    ok(/Good job — 3\d words/.test(t) && /goes to your Hub \(German › Corrections\)/.test(t) && /ticked here once corrected/.test(t), "saved: good job, it goes to the Hub to be corrected");
    const L = buildLearningReport();
    ok(/## MY WRITING \(1 text since/.test(L) && /Please correct/.test(L) && /Ich heiße <b>Raul<\/b>/.test(L) && /"writing":\[\[/.test(L), "the learning log carries the text (and its JSON)");
    { const m = buildUsageReport().match(/✍️(\d+) \((\d+)w\)/); ok(m && +m[1] >= 2 && +m[2] >= 30, `the usage report counts the day's texts (the drills' and this one) and their words (${m && m[0]})`); }
    cxJournalDone();
    const m = document.getElementById("main-screen");
    ok(/to correct/.test(m.innerText) && !m.querySelector(".cx-jbody b"), "listed, to correct — the HTML typed shows as text");
  });
  await noOverflow("Writing (a text)");
  await page.evaluate(() => {
    document.querySelector(".cx-jentry").open = true;
    document.querySelector(".cx-jentry .g-sec-btn").click();
    const L2 = buildLearningReport();
    ok(/corrected ✓/.test(document.getElementById("main-screen").innerText) && !/Please correct/.test(L2) && /Already corrected[^\n]*Über mich|Already corrected[^\n]*\d+w ✓/.test(L2), "ticked as corrected: kept, listed by date as corrected in the learning log");
    ok(/Already corrected[\s\S]*Ich heiße <b>Raul<\/b>/.test(cxJournalCopyText()), "and ✍️ Copy my texts still has it in full");
  });
  await page.evaluate(() => { navDrawTabs(); const tabs = document.querySelector(".tabs-bottom").textContent; ok(/Course/.test(tabs) && !/Drills/.test(tabs), "the tabs have 📖 Course (Drills live inside it — one place, not two)");
    openSettingsPage("plan"); ok(/Grammar course/.test(document.getElementById("settings-panel").innerText) && /Grammar course[\s\S]*set by your finish date/.test(document.getElementById("settings-panel").innerText) && !/Minutes a day/.test(document.getElementById("settings-panel").innerText), "⚙️ Study plan: the grammar pace, set by the finish date (no minutes to pick)"); closeSettings(); });
  // 🧩 Practise: four rows · ✅ Due today: today's share, listed, drilled alone
  await page.evaluate(() => {
    const rs = Object.keys(CX.rules).slice(0, 2);
    Object.keys(CX.rules).forEach(r => { delete S.words["cx_" + r]; });
    S.words["cx_" + rs[0]] = { st: 3, dueAt: Date.now() - 1000, correct: 2 };
    S.words["cx_" + rs[1]] = { st: 2, dueAt: Date.now() - 1000, correct: 1, wrong: 1, rp: 1 };
    S.course.dd.review = 1; // Today already did its rule reviews
    const D = pathDues();
    renderDrills();
    const rows = [...document.querySelectorAll("#main-screen .gr-sheets > *")].map(b => b.innerText.replace(/\n/g, " "));
    ok(rows.length === 4 && /Due today · \d+/.test(rows[0]) && /Weak spots/.test(rows[1]) && /Mixed/.test(rows[2]) && /Read and listen/.test(rows[3]) && D.rules.fix.length === 1 && D.rules.due.length === 1,
      `🧩 Practise: four rows, no lesson list (${rows.join(" | ")})`);
    // the backlog your plan spreads over the next days isn't today's
    const plan = pathEnsurePlan(), all = pathReviewCandidates(), allN = all.fix.length + all.due.length;
    ok(!plan || D.words.fix.length + D.words.due.length === Math.max(0, allN - (plan.leave || 0)), `today's words only: ${D.words.fix.length + D.words.due.length} of ${allN} due (${plan ? plan.leave : 0} wait for later days)`);
    document.querySelector(".cx-dues-btn").click();
    const t = document.getElementById("main-screen").innerText;
    ok(new RegExp("^" + D.n + "$", "m").test(t) && /🩹/.test(t) && /← Practise/.test(t) && document.querySelectorAll(".cx-due").length > 0, "Due today: the number, what's due (the ones to fix marked), back to Practise");
    document.querySelector(".cx-jgo").click();
    const s = pathSession, cx = s.items.filter(x => x.t === "cx");
    ok(s.focus === "dues" && !s.items.some(x => x.t === "learn" && !(x.w && x.w.vx) || x.t === "bonus" || x.t === "sheet" || x.fresh) && s.items.length > 0, `the round: only what's due — no new words, sheets or bonus rounds (${s.items.length} cards)`);
    ok(cx.length === 1 && cx[0].part === "review" && cx[0].rules.length === 2 && cx[0].rules[0] === rs[1] && cxPartLive(cx[0]), `the rules: one card, the one to fix first — even after Today's reviews (${cx.map(c => c.part + ":" + c.rules + ":" + cxPartLive(c))} want ${rs[1]})`);
    const n = Math.min(PATH.SESSION_LENGTHS.long, D.n);
    ok(+document.getElementById("p-count").textContent.split("/")[1] === n, `at most a Long session's worth, the count right (${document.getElementById("p-count").textContent} of ${D.n} due)`);
    // the rule card run to the end: Today's reviews aren't closed by it
    while (pathSession.cur !== cx[0]) pathNext();
    const before = (S.course.dq || {})["review:"] || 0;
    while (_cx && !_cx.done) { cxAnswerCur(true); if (_cx && !_cx.done) cxNext(); }
    ok(((S.course.dq || {})["review:"] || 0) === before && !cxDueRules().fix.length && !cxDueRules().due.length, `My dues' rules: answered (none due now), without using Today's review share (${before})`);
    delete S.course.dd.review; cxPartDone({ part: "review", rules: [], dues: true });
    ok(!S.course.dd.review, "a My dues card doesn't close Today's reviews (rules due later today still come)");
    endPathSession(true); backToMenu();
  });
  await noOverflow("Due today");
  await page.evaluate(() => {
    // nothing due left today: the row closes, the others stay open
    const keep = window.pathDues; window.pathDues = () => ({ words: { fix: [], due: [] }, verbs: { fix: [], due: [] }, rules: { fix: [], due: [] }, n: 0 });
    renderDrills(); const b = document.querySelector("#main-screen .gr-sheets > *");
    ok(b.disabled && /Done for today/.test(b.innerText), "0 due: ✓ Done for today, closed");
    window.pathDues = keep;
    // 📚 a chapter's Übungen mixed
    renderCourseChapter("c5"); document.querySelector(".cx-chmix").click();
    const sets = new Set(_cx.list.map(e => e.set));
    ok(_cx.list.length === 12 && sets.size >= 4 && [...sets].every(id => /^d5\./.test(id)) && /Chapter 5/.test(document.querySelector(".screen-top .back-btn").textContent), `chapter 5 mixed: 12 from its Übungen (${[...sets].join(" ")}), back to the chapter`);
    cxClose(); backToMenu();
  });
  // 🗺️ Journey: the course in a few lines, its days under the forecast
  await page.evaluate(() => {
    const rs = Object.keys(CX.rules).slice(0, 3);
    S.words["cx_" + rs[0]] = { st: 3, dueAt: Date.now() - 1000, correct: 2 };
    S.words["cx_" + rs[1]] = { st: 3, dueAt: Date.now() - 1000, correct: 2 };
    S.words["cx_" + rs[2]] = { st: 3, dueAt: studyDayStart(3) + 3600e3, correct: 2 };
    renderJourney();
    const m = document.getElementById("main-screen"), t = m.innerText;
    ok(/Grammar/.test(t) && /\d+\/81/.test(t) && /on track|tight|behind/.test(t), "Journey: 📖 Grammar · lessons done · the pace, in a few words");
    const days = m.querySelectorAll(".cx-wday");
    ok(days.length === 7 && days[0].classList.contains("on") && /📖/.test(days[0].textContent) && !m.querySelector(".jf-cx") && !/Today: \d+ reviews/.test(t), `the next 7 days, today's lesson lit; nothing under the bars, no long note (${[...days].map(d => d.textContent).join(" ")})`);
    ok(/🎯/.test(t) && !/Quests are sized/.test(t) && !/via the verb track/.test(t) && !!m.querySelector(".jl-cx") && !/📐 Grammar/.test(t), "the header: the goal date only, no long lines; the link opens the Course");
    m.querySelector(".jl-cx").click(); ok(/parts, in the order/i.test(document.getElementById("main-screen").innerText), "tap: the Course");
    renderJourney();
  });
  await noOverflow("Journey");
  await page.evaluate(() => {
    ok(!/sections/.test(settingsMenuHtml()), "☰: no 'sections'");
  });
  const r = await page.evaluate(() => ({ log: __log, fails: __fails }));
  say(r, `screens · ${tag}`);
  if (errors.length) { console.log("ERRORS", errors.slice(0, 5)); fails++; }
  await browser.close();
}

// ── 4 · the French app: its own course, nothing of the German one ──
// (Until French Session 1 the French app had no course at all; now it has
// its own — tested by t-course.mjs --lang fr. Here: none of the German one.)
{
  const { browser, page, errors } = await openApp({ app: "fr", course: true });
  const r = await page.evaluate(() => {
    const log = [], f = [];
    const ok = (c, m) => (c ? log : f).push((c ? "✓ " : "✗ ") + m);
    ok(typeof CX_FR !== "undefined" && CX_FR === true && typeof CXF !== "undefined", "the French course is loaded (its own adapter)");
    ok(Object.keys(CX.sheets).every(k => /^cxf\./.test(k)) && Object.keys(CX.sets).every(k => /^f/.test(k)), "none of the German sheets or drill sets");
    ok(Object.keys(CX.rules).every(k => Object.keys(CX.sheets).some(sh => cxSheet(sh).rid.includes(k))), `every rule belongs to a French sheet — none of the German rules (${Object.keys(CX.rules).length})`);
    ok(!Object.keys(S.words).some(k => /^cx_/.test(k)), "no cx_ items before a lesson is learned");
    navDrawTabs(); const tabs = document.querySelector(".tabs-bottom").textContent;
    ok(!tabs.includes("Course") && tabs.includes("Curso"), "the tab says 📖 Curso, in Spanish");
    return { log, fails: f };
  });
  say(r, "French app");
  if (errors.length) { console.log("ERRORS", errors.slice(0, 5)); fails++; }
  await browser.close();
}
console.log(fails ? `t-course: ${fails} FAILED` : "t-course: all passed");
process.exit(fails ? 1 : 0);
