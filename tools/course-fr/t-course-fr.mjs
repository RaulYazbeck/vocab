// The French course in the real app (Chromium; serve the repo root on :8765,
// as for tools/course/t-course.mjs). Run through `node tools/course/t-course.mjs --lang fr`.
//
//   • progress intact: the French test profile loads with every word record,
//     verb sheet and tense exactly as saved; the course adds nothing until a
//     lesson is learned (its rules live under their own key, cx_…)
//   • Today: the first lesson of Stage 0 — the test-out (missed) → the
//     sheet → its drill; a miss names its rule in Spanish (title, why, the
//     sheet a tap away) and comes back once at the end; the lesson done, its
//     rules in review; the count never changes; the next day they come back
//   • the reports: the usage log's course line, the learning log's course
//     misses; S.course and S.writing saved under gv5_fr and in a backup
//   • the screens in Spanish, on a phone and a desktop with nothing cut off:
//     📖 Curso, a lesson, the sheet, every built drill set right and wrong,
//     📚 Por tema and its theme
//   • 🎓 Examen (Session 11): its row in ☰ and in 📖 Curso, the screen before any
//     mock, with one due, a whole mock answered, its result, its text written and
//     ticked on the checklist, all in Spanish; a practice mock offered after it
//   • ✍️ Escritura: the levels, themes and prompts, a text written and saved,
//     a writing day in Today; the 🎧 items; every sheet at 360 px; the
//     checkpoint
import { openApp } from "../verb-track/browser.mjs";

let fails = 0;
const say = (r, tag) => { console.log(`== ${tag}`); r.log.forEach(l => console.log(l)); r.fails.forEach(l => console.log(l)); fails += r.fails.length; };

// English the French screens must not show (the course's own words, in Spanish now)
const ENGLISH = /\b(Lesson|Lessons|Drill it|Drills|right first time|Coming soon|Course|Answer|You wrote|Check|Next|Sheet|Practise|Practice|Rules|Start|Continue|By chapter|Chapter)\b/;

const HELP = () => {
  window.mistakeHeld = () => false;
  if (typeof cxJournalSave === "function") { const d = addDays(studyToday(), -1); S.writing = { [d.slice(0, 4)]: [{ id: "t0", d, p: "w.me", t: "Je m'appelle Test et j'habite à Mexico.", w: 8 }] }; }
  window.__log = [], window.__fails = [];
  window.ok = (c, m) => { (c ? __log : __fails).push((c ? "✓ " : "✗ ") + m); };
  // a wrong French answer: the typical slips of ne … pas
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
  window.wordsSnap = () => JSON.stringify(Object.keys(S.words).filter(k => !/^cx_/.test(k)).sort().map(k => [k, S.words[k].st, S.words[k].dueAt, S.words[k].correct, S.words[k].wrong]));
};

// ── 1 · progress intact, Today with the first lesson ──
{
  const { browser, page, errors } = await openApp({ app: "fr", course: true });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem(APP_CONFIG.storageKey)));
  await page.evaluate(HELP);
  const r = await page.evaluate(([saved, EN]) => {
    const ENGLISH = new RegExp(EN);
    ok(APP_CONFIG.storageKey === "gv5_fr" && CX_FR === true, `the French app, its own key (${APP_CONFIG.storageKey})`);
    const keys = Object.keys(saved.words);
    const same = keys.every(k => S.words[k] && S.words[k].st === saved.words[k].st && S.words[k].dueAt === saved.words[k].dueAt && S.words[k].correct === saved.words[k].correct && S.words[k].wrong === saved.words[k].wrong);
    ok(same, `every saved word record loads with its stage, due date and counts (${keys.length})`);
    ok(JSON.stringify(saved.verb ? [saved.verb.sh, saved.verb.tu] : null) === JSON.stringify(saved.verb ? [S.verb.sh, S.verb.tu] : null), "verb sheets and tenses load as saved");
    ok(!Object.keys(S.words).some(k => /^cx_/.test(k)), "the course adds no review items until a lesson is learned");
    ok(S.course && S.course.v === 1 && Object.keys(S.course.sec).length === 0, "S.course starts empty");
    const verb0 = JSON.stringify([S.verb.sh, S.verb.tu]);
    const before = wordsSnap();
    const parts = cxTodayParts().map(p => p.part);
    ok(parts.join() === "testout,sheet,drill", `today's course parts: ${parts}`);
    const L = cxClockLesson(), sh0 = L.sheets[0];
    renderHome();
    const line0 = ((document.querySelector(".cx-today") || {}).innerText || "").replace(/\s+/g, " ");
    ok(line0.length > 0 && !ENGLISH.test(line0) && (/lecci/i.test(line0) || line0.includes(L.title)), `Today's grammar line, in Spanish («${line0}»)`);
    const jl = (renderJourney(), document.querySelector("#main-screen .jl-cx").innerText.replace(/\s+/g, " "));
    ok(/Gramática/i.test(jl) && !/\b(Course|Grammar|on track|behind)\b/.test(document.getElementById("main-screen").innerText), `the Journey: its course line in Spanish («${jl.slice(0, 90)}»)`);
    backToMenu();
    ok(L === CX.sections.filter(s => s.built && s.sheets.length)[0] && L.stage === 0, `the clock gives the course's first lesson (${L.id} · ${sh0})`);
    startPathSession("long", { noBonus: true });
    const s = pathSession, cnt = () => (document.getElementById("p-count") || {}).textContent;
    const cx = s.items.filter(x => x.t === "cx");
    ok(cx.length === 3, `3 course cards in Today (${cx.map(x => x.part + ":" + x.qn)})`);
    const total0 = +cnt().split("/")[1];
    let guard = 0, totals = new Set([total0]), last = 0, mono = true;
    const tick = () => { const c = cnt(); totals.add(+c.split("/")[1]); const pos = +c.split("/")[0]; if (pos < last) mono = false; last = pos; return c; };
    let toMissed = 0, ruleBox = "", ruleTitle = "", peeked = false, drillMissSeen = false, reaskSeen = false, cardEnglish = "";
    while (pathSession && s.cur && guard++ < 600) {
      const it = s.cur;
      if (it.t === "repairOffer" || s.repairPhase) break;
      if (it.t === "cx") {
        if (it.part === "sheet") {
          ok(_gs && _gs.mode === "path" && _gs.sh.cx, "the sheet opens in the viewer, in Today");
          const steps = [];
          while (_gs.step < _gs.steps.length) { steps.push(document.getElementById("main-screen").innerText); gsGo(1); }
          const shText = steps.join("\n");
          ok(shText.includes(cxSheet(sh0).title) && /español|francés/i.test(shText), "the sheet speaks Spanish about French");
          ok(!ENGLISH.test(shText), `the sheet's steps: no English (${(shText.match(ENGLISH) || [""])[0]})`);
          ok(!/\b\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}\b/.test(shText), "the sheet's steps: no English dates");
          while (!_gs.quiz.done) { tick(); gsAnswerCur(true); gsQuizNext(); }
          ok(cxSheetPassed(sh0), "sheet passed in Today");
          ok(cxSheet(sh0).rid.every(rr => S.words["cx_" + rr] && S.words["cx_" + rr].st === 1 && S.words["cx_" + rr].lrn), `its ${cxSheet(sh0).rid.length} rules are introduced (stage 1)`);
          gsQuizFinish(); continue;
        }
        if (!_cx) { pathNext(); continue; }
        const kind = _cx.opts.kind;
        let k = 0;
        while (!_cx.done) {
          tick();
          const cur = _cx.list[_cx.i];
          if (!cur.first) reaskSeen = true;
          const card = document.getElementById("cx-run").innerText;
          if (ENGLISH.test(card) && !cardEnglish) cardEnglish = card.match(ENGLISH)[0] + " in «" + card.replace(/\s+/g, " ").slice(0, 80) + "»";
          // (the placeholder is an attribute: innerText never shows it)
          document.querySelectorAll("#cx-run [placeholder]").forEach(el => { if (/\b(the|type|your|word|sentence|answer|German|missing)\b/i.test(el.placeholder) && !cardEnglish) cardEnglish = "placeholder «" + el.placeholder + "»"; });
          // test-out: miss two (it fails) · drill: miss a typed one once
          const typed = !["pick", "respond", "write", "open", "order"].includes(cxItemKind(cxSet(cur.set), cur.item)) && cur.mode !== "tiles" && cur.mode !== "place";
          const right = kind === "testout" ? !(cur.first && k < 2) : !(cur.first && typed && !drillMissSeen && k >= 2);
          cxAnswerCur(right);
          if (!right && kind === "testout") toMissed++;
          if (!right && kind === "drill" && cur.first) {
            const fb = document.getElementById("cx-fb");
            ruleBox = fb ? fb.innerText : "";
            const rid = (cur.item.r || [])[0];
            ruleTitle = rid ? cxRule(rid).title : "";
            drillMissSeen = /✗/.test(ruleBox) && /📏/.test(ruleBox) && !!fb.querySelector(".cx-why") && !!fb.querySelector(".cx-miss-ans");
            const btn = fb && fb.querySelector(".cx-see");
            if (btn) { btn.click(); peeked = !!document.getElementById("gs-peek") && _gs && _gs.mode === "peek" && _gs.sh.cx; gsPeekClose(); }
          }
          k++;
          cxNext();
        }
        if (kind === "testout") ok(!cxSecDone(L.id) && S.course.sec[L.id].to < 100, `test-out with 2 misses: not passed (${S.course.sec[L.id].to}%) → the sheet is next`);
        if (kind === "drill") ok(cxSecDone(L.id), "after its drill the lesson is done");
        cxFinish(); continue;
      }
      tick();
      if (it.t === "learn") { pathNext(); continue; }
      if (it.t === "bonus") { pathBonus(false); continue; }
      pathNext();
    }
    ok(toMissed === 2, "the test-out was missed twice");
    ok(drillMissSeen, `a drill miss, one card: the answer, what you wrote, why, the rule — «${ruleBox.replace(/\n+/g, " · ").slice(0, 200)}»`);
    const ruleShown = ruleBox.replace(/\s+/g, " ");
    ok(!!ruleTitle && ruleShown.includes(ruleTitle.replace(/\*+/g, "")) && !ENGLISH.test(ruleShown), `the miss names its rule in Spanish («${ruleTitle}»), no English on the card`);
    ok(peeked, "📏 the rule's name opens the course sheet over the exercise");
    ok(reaskSeen, "the missed item came back once at the end");
    ok(!cardEnglish, `the runner's cards: no English (${cardEnglish})`);
    ok(totals.size === 1, `counter total never changed (${[...totals]})`);
    ok(mono, "counter only moves forward");
    ok(JSON.stringify([S.verb.sh, S.verb.tu]) === verb0, "verb sheets and tenses unchanged");
    const b = JSON.parse(before), a = new Map(JSON.parse(wordsSnap()).map(x => [x[0], x]));
    ok(b.every(x => a.has(x[0]) && (a.get(x[0])[1] || 0) >= (x[1] || 0) && a.get(x[0])[3] === x[3] && a.get(x[0])[4] === x[4]), `no word record lost or lowered by the course's cards (${b.length})`);
    // ── the reports ──
    const rep = buildUsageReport(), ll = buildLearningReport();
    ok(/Course: 1 section\(s\) done/.test(rep) && rep.includes(L.title), `the usage report has the course line (${(rep.match(/Course:.*/) || [""])[0].slice(0, 90)})`);
    ok(/## GRAMMAR COURSE/.test(ll) && ll.includes(cxRule(L.rules[0]).title) && /grammar course: broke a rule/.test(ll), "the learning log has the course, its rules (in Spanish) and the course misses");
    // ── saved under gv5_fr, and in a backup ──
    saveState(); saveLocalOnly();
    const st = JSON.parse(localStorage.getItem("gv5_fr"));
    ok(st.course && st.course.sec && st.course.sec[L.id] && st.writing && Object.keys(st.writing).length > 0, "S.course and S.writing are saved under gv5_fr");
    ok(L.rules.every(k => st.words["cx_" + k]), `the lesson's rules are saved as review items (cx_${L.rules[0]} …)`);
    ok(!localStorage.getItem("gv5") || !(JSON.parse(localStorage.getItem("gv5")).course || { sec: {} }).sec[L.id], "nothing written to the German key");
    // ── the Today line, the Journey ──
    backToMenu(); renderHome();
    const line = (document.querySelector(".cx-today") || {}).innerText || "";
    ok(!/\b0 (rules?|reglas?)\b/.test(line) && !ENGLISH.test(line), `the Today line, in Spanish («${line.replace(/\s+/g, " ")}»)`);
    renderJourney();
    const jt = document.getElementById("main-screen").innerText;
    ok(!!document.querySelector(".jl-cx, .jf-cx, .cx-jl") || /lecci[oó]n|gramática/i.test(jt), "the Journey shows the course");
    // ── a second session today: nothing new ──
    const parts2 = cxTodayParts().map(p => p.part);
    ok(!parts2.includes("sheet") && !parts2.includes("drill") && !parts2.includes("testout"), `a second session today: no new lesson (${parts2})`);
    // ── the next day ──
    Object.keys(CX.rules).forEach(r => { const ws = S.words["cx_" + r]; if (ws && ws.dueAt && ws.dueAt < Date.now() + 864e5 * 1.5) ws.dueAt = Date.now() - 1000; });
    S.course.day = "2000-01-01"; cxRollDay();
    const d = cxDueRules(), parts3 = cxTodayParts();
    ok(d.fix.length + d.due.length > 0 && parts3.some(p => p.part === "warm" || p.part === "review"), `the next day its rules come back (${parts3.map(p => p.part + ":" + (p.rules || []).length)})`);
    return { log: __log, fails: __fails };
  }, [saved, ENGLISH.source]);
  say(r, "Today: progress intact, the first lesson's test-out → sheet → drill");
  if (errors.length) { console.log("ERRORS", errors.slice(0, 5)); fails++; }
  // a backup carries the course
  const bk = await page.evaluate(() => {
    saveLocalOnly();
    const fn = "buildBackup", b = buildBackup(), st = JSON.parse(b.data.gv5_fr || "{}");
    return { fn, has: !!(st.course && st.course.sec && Object.keys(st.course.sec).length && st.writing && Object.keys(st.writing).length) };
  });
  say({ log: bk.has ? [`✓ a backup (${bk.fn}) carries S.course and S.writing`] : [], fails: bk.has ? [] : [`✗ a backup (${bk.fn}) carries S.course and S.writing`] }, "backup");
  await browser.close();
}

// ── 2 · a test-out passed ──
{
  const { browser, page, errors } = await openApp({ app: "fr", course: true });
  await page.evaluate(HELP);
  const r = await page.evaluate(() => {
    startPathSession("long", { noBonus: true });
    const s = pathSession, L = cxClockLesson();
    let guard = 0;
    while (pathSession && s.cur && guard++ < 600) {
      const it = s.cur;
      if (it.t === "repairOffer" || s.repairPhase) break;
      if (it.t === "cx") {
        if (it.part === "sheet") { ok(false, "the sheet came though the test-out passed"); while (_gs.step < _gs.steps.length) gsGo(1); while (!_gs.quiz.done) { gsAnswerCur(true); gsQuizNext(); } gsQuizFinish(); continue; }
        if (!_cx) { pathNext(); continue; }
        while (!_cx.done) { cxAnswerCur(true); cxNext(); }
        cxFinish(); continue;
      }
      if (it.t === "bonus") { pathBonus(false); continue; }
      pathNext();
    }
    ok(cxSecDone(L.id) && S.course.sec[L.id].to === 100, `the test-out passed: the lesson is done (${JSON.stringify(S.course.sec[L.id])})`);
    ok(L.rules.every(r => S.words["cx_" + r] && S.words["cx_" + r].st === 3), "its rules in light review (stage 3)");
    return { log: __log, fails: __fails };
  });
  say(r, "a test-out passed");
  if (errors.length) { console.log("ERRORS", errors.slice(0, 5)); fails++; }
  await browser.close();
}

// ── 3 · the screens in Spanish (phone + desktop) ──
for (const [w, h, tag] of [[390, 844, "phone"], [1280, 900, "desktop"]]) {
  const { browser, page, errors } = await openApp({ app: "fr", course: true, width: w, height: h });
  await page.evaluate(HELP);
  const noOverflow = async name => {
    const o = await page.evaluate(() => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll("#main-screen *")].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.right > W + 1; }).map(e => e.className || e.tagName).slice(0, 3); });
    await page.evaluate(([n, o]) => ok(!o.length, `${n}: nothing sticks out (${o})`), [`${tag} ${name}`, o]);
  };
  const spanish = async name => {
    await page.evaluate(([n, EN]) => { const t = document.getElementById("main-screen").innerText, m = t.match(new RegExp(EN)); ok(!m, `${n}: in Spanish${m ? ` — «${m[0]}» in «${t.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, " ")}»` : ""}`); }, [`${tag} ${name}`, ENGLISH.source]);
  };
  await page.evaluate(() => {
    const menu = settingsMenuHtml().replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    navDrawTabs(); const tabs = document.querySelector(".tabs-bottom").innerText;
    ok(/Curso/.test(tabs) && /🎓 Examen/.test(menu) && !/fide/i.test(menu), `the 📖 Curso tab, ☰: 🎓 Examen (${tabs.replace(/\s+/g, " ")})`);
    renderCourse();
  });
  await noOverflow("Curso"); await spanish("Curso");
  await page.evaluate(() => {
    const t = document.getElementById("main-screen").innerText;
    ok(/Lo básico/.test(t) && /Construir oraciones/.test(t) && /Después del B1/.test(t), "📖 Curso: the five parts, in Spanish");
    ok(/Examen · /.test(t) && /[Ss]imulacro/.test(t) && !/fide|mock/i.test(t), "the Exam's row on the Course screen, in Spanish");
    document.querySelector("#cx-part-0 .gr-unit").click();
    ok(/Negación|ne … pas/.test(document.getElementById("cx-part-0").innerText), "Lo básico opens in place: the pilot is in it");
    ok(CX.sections.every(s => s.built || s.verb) && !document.querySelector(".cx-sec.coming"), "every lesson is built (Session 11): none «coming»");
    renderCourseSection("s0.neg");
  });
  await noOverflow("lesson"); await spanish("lesson");
  // (a lesson not built yet: every one is now, so one is unbuilt for the look)
  await page.evaluate(() => { cxSection("s4.nom").built = false; renderCourseSection("s4.nom"); });
  await noOverflow("a coming lesson"); await spanish("a coming lesson");
  await page.evaluate(() => { cxSection("s4.nom").built = true; });
  await page.evaluate(() => { renderCourseSheet("cxf.neg1"); });
  await noOverflow("the sheet");
  await page.evaluate(() => { let k = 0; while (_gs.step < _gs.steps.length && k++ < 12) gsGo(1); });
  await noOverflow("the sheet's quiz");
  await page.evaluate(() => {
    while (!_gs.quiz.done) { gsAnswerCur(true); gsQuizNext(); }
    ok(cxSheetPassed("cxf.neg1"), "the sheet passed in ☰ › Curso");
    renderDrills();
  });
  await noOverflow("Drills"); await spanish("Drills");
  // every built drill set through the runner, right then wrong
  await page.evaluate(EN => {
    const ENGLISH = new RegExp(EN), seen = new Set(), english = [];
    CX.sections.filter(s => s.built).forEach(sec => sec.sets.forEach(id => {
      renderCourseDrill(sec.id, id);
      let k = 0;
      while (!_cx.done && k < 40) {
        const cur = _cx.list[_cx.i];
        seen.add(cxItemKind(cxSet(cur.set), cur.item) + ":" + cur.mode);
        const html = document.getElementById("cx-run").innerHTML, txt = document.getElementById("cx-run").innerText;
        if (/undefined|NaN|\[object/.test(html)) ok(false, `${id}: broken text in the card`);
        if (ENGLISH.test(txt)) english.push(`${id}: «${txt.match(ENGLISH)[0]}»`);
        cxAnswerCur(k % 3 !== 1);
        const fb = (document.getElementById("cx-fb") || {}).innerText || "";
        if (ENGLISH.test(fb)) english.push(`${id} feedback: «${fb.match(ENGLISH)[0]}» in «${fb.replace(/\s+/g, " ").slice(0, 80)}»`);
        cxNext(); k++;
      }
      const end = document.getElementById("cx-run").innerText;
      ok(_cx.done, `${id}: runs to its result`);
      if (ENGLISH.test(end)) english.push(`${id} result: «${end.match(ENGLISH)[0]}»`);
    }));
    ok(!english.length, `every drill in Spanish (${english.slice(0, 4).join(" · ")})`);
    ok(["pick:typed", "type:typed", "transform:tiles", "answer:typed", "translate:typed", "write:typed"].every(k => seen.has(k)), `formats met: ${[...seen].sort()}`);
    renderCourseDrill(null, null, "weak"); ok(_cx.list.length > 0, `weak rules drill: ${_cx.list.length} items`);
    renderCourseDrill(null, null, "mixed"); ok(_cx.list.length > 0, `mixed drill: ${_cx.list.length} items`);
    cxClose();
  }, ENGLISH.source);
  await noOverflow("runner");
  // a spoken "j'ai pas de" is right, with a note; a missing apostrophe a soft slip
  await page.evaluate(() => {
    renderCourseDrill("s0.neg", "f5.3");
    const cur = _cx.list[_cx.i], a = cur.item.a[0];
    if (cur.mode === "tiles") { cur.mode = "typed"; cxRender(); }
    const spoken = a.replace(/\bne /, "").replace(/\bn'/, "");
    document.getElementById("cx-input").value = spoken; cxCheckCur();
    const fb = document.getElementById("cx-fb").innerText;
    ok(spoken === a || (_cx.answered && cur.ok !== false && /por escrito lleva «ne»/.test(fb)), `spoken French without ne («${spoken}»): right, with the note (${fb.replace(/\s+/g, " ").slice(0, 100)})`);
    cxClose();
  });
  // ── 🎓 Examen ──
  const EXAM_EN = /\b(mock|fide|due|days|exam|speaking|writing|words|rules|late|open|next|last|your|the)\b/i;
  const examEs = async name => { await noOverflow(name); await page.evaluate(([n, EN]) => { const t = document.getElementById("main-screen").innerText, m = t.match(new RegExp(EN, "i")); ok(!m, `${n}: in Spanish${m ? ` — «${m[0]}» in «${t.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, " ")}»` : ""}`); }, [`${tag} ${name}`, EXAM_EN.source]); };
  await page.evaluate(() => { migrateCourse(); window._secBefore = JSON.stringify(S.course.sec); S.course.sec = {}; S.course.mock = {}; showScreen("exam"); });
  await examEs("Examen, nothing learned yet");
  await page.evaluate(() => { const t = document.getElementById("main-screen").innerText; ok(/DELF B1/.test(t) && !!document.querySelector(".ex-hero .ex-days"), "Examen: the countdown to the DELF B1"); document.querySelector(".ex-about").open = true; });
  await noOverflow("Examen, what the DELF asks");
  await page.evaluate(() => { const t = document.querySelector(".ex-about").innerText; ok(["Comprensión oral", "Comprensión escrita", "Producción escrita", "Producción oral"].every(x => t.includes(x)) && (t.match(/Fuera:/g) || []).length === 4, "the DELF's four parts: in the app and outside it"); });
  await page.evaluate(() => { CX.sections.filter(s => s.built && s.sheets.length && s.stage <= 2).slice(0, 8).forEach(s => { cxSecSet(s.id, { st: 3 }); cxIntroduceRules(s.id, 2); }); S.course.mock = { open: { [cxMockKeyAt(studyToday())]: studyToday() }, hist: {} }; renderExam(); });
  await examEs("Examen, the mock due");
  await page.evaluate(() => { ok(/Empezar el simulacro/.test(document.getElementById("main-screen").innerText), "the mock to start"); const m = settingsMenuHtml().replace(/<[^>]+>/g, " "); ok(/🎓\s*Examen/.test(m) && /[Ss]imulacro/.test(m), "☰ › 🎓 Examen says when it is due"); ok(/Simulacro de (mediados|fin) de/.test(cxMockTodayHtml()), "the mock on Today while it is due"); });
  await page.evaluate(() => { questEnsureToday(); window._okBefore = [S.quests.m.ok || 0, S.quests.m.typed || 0]; renderMock(false); });
  await noOverflow("a mock's question");
  await page.evaluate(EN => {
    ok(_cx.list.length === 20 && _cx.list.filter(e => CX_PRODUCTION.has(e.k)).length === 6 && _cx.list.every(e => cxSection(e.sec).prio !== "C"), "a mock: 20 questions, 6 of production, none from the bonus");
    let n = 0; const bad = [];
    while (_cx && !_cx.done && n++ < 60) { const t = document.getElementById("cx-run").innerText, m = t.match(new RegExp(EN)); if (m) bad.push(m[0]); cxAnswerCur(n !== 3); cxNext(); }
    ok(!_cx && !!cxlRow() && !bad.length, `the whole mock runs, in Spanish, then its recording (${bad})`);
  }, ENGLISH.source);
  await examEs("a mock's recording");
  await page.evaluate(() => (() => { let g = 0; while (cxlRow() && g++ < 3) { const r = cxlRow(); r.h = 2; r.ord.forEach((_, i) => cxlPick(i, 0)); cxlSend(); } })());
  await examEs("a mock's result");
  await page.evaluate(() => {
    const p = (document.querySelector(".ex-res-pct") || { textContent: "" }).textContent.replace(/\s/g, "");
    ok(p === "19,2/20" && cxMockState().st === "done", `the mock kept, 19 + 5 of 25 (${p})`);
    ok(JSON.stringify([S.quests.m.ok || 0, S.quests.m.typed || 0]) === JSON.stringify(window._okBefore), "its answers count for no quest");
    ok(!!document.getElementById("cx-mtext"), "the result offers the text");
    document.getElementById("cx-done").click();
  });
  await examEs("Examen, the mock done, its text to write");
  await page.evaluate(() => { const rd = cxrMockDue(); if (rd) { ok(rd.k === "read" && /renderMockRead/.test(document.querySelector(".ex-text .g-big-btn").getAttribute("onclick")), "the DELF's text to read first, with its own score"); renderMockRead(); _cxr.sel = _cxr.ord.map(o => o.indexOf(0)); _cxr.t.q.forEach((q, i) => document.querySelectorAll(".cxr-q")[i].querySelectorAll(".gs-opt")[_cxr.ord[i].indexOf(0)].click()); document.getElementById("cxr-check").click(); renderExam(); } ok(/texto del simulacro/.test(cxMockTodayHtml()), "Today says the text is still to write"); document.querySelector(".ex-text .g-big-btn").click(); });
  await noOverflow("the mock's text");
  await page.evaluate(() => {
    const min = cxJournalMin(_cj.p), ta = document.getElementById("cx-jtext");
    ok(min === { A1: 40, A2: 80, B1: 160 }[cxLevel()], `the text asks ${min} words at ${cxLevel()}`);
    ta.value = Array(min).fill("mot").join(" "); ta.dispatchEvent(new Event("input")); cxJournalSubmit();
  });
  await examEs("the mock's text, its checklist");
  await page.evaluate(() => {
    const boxes = document.querySelectorAll(".ex-check"), m = cxMockState().m;
    ok(boxes.length >= 5, `a checklist of ${boxes.length} lines`);
    boxes[1].click();
    ok(cxMockText(m).k[1] === 1 && document.querySelectorAll(".ex-check")[1].getAttribute("aria-checked") === "true", "a line ticked is kept");
    ok(cxMockMark(cxMockState().res) === 19.2, "the text never changes the mock's result");
    cxJournalDone();
  });
  await examEs("Examen, all done");
  await page.evaluate(() => {
    ok(!!document.querySelector(".ex-col") && !!document.querySelector(".ex-text.done") && /Simulacro de práctica/.test(document.getElementById("main-screen").innerText), "the mock's column, its text ticked, a practice mock offered");
    ok(cxMockTodayHtml() === "", "nothing left on Today");
    S.course.mock = {}; S.course.sec = JSON.parse(window._secBefore); Object.keys(S.words).filter(k => /^cx_/.test(k)).forEach(k => delete S.words[k]);
    Object.values(S.writing).forEach(l => { for (let i = l.length; i--;) if (l[i].m) l.splice(i, 1); });
  });
  await page.evaluate(() => { renderCourseBook(); });
  await noOverflow("Por tema"); await spanish("Por tema");
  await page.evaluate(() => {
    const t = document.getElementById("main-screen").innerText;
    ok(/Negación/.test(t) && /Artículos/.test(t) && !/Übung|mirrored|generated|planned|exercises/.test(t), "📚 Por tema: the themes and their lessons, no build labels");
    renderCourseChapter("t5");
    const exs = [...document.querySelectorAll(".cx-ex .gr-stt")].map(b => b.innerText.split(" · ")[0]);
    ok(exs.length >= 6 && exs.every(x => /^5\.\d+$/.test(x)), `tema 5: its built exercises (${exs})`);
    const b = [...document.querySelectorAll(".cx-ex")][0];
    if (b) { b.click(); ok(_cx && _cx.list.length > 0, "an exercise runs on its own"); cxClose(); }
  });
  await noOverflow("tema 5"); await spanish("tema 5");
  await page.evaluate(() => {
    showScreen("writing");
    const t = document.getElementById("main-screen").innerText;
    ok(/Escritura/.test(t) && /40\+ palabras/.test(t) && /80\+/.test(t) && /160\+/.test(t) && !/undefined|NaN/.test(t), `✍️ Escritura: the three levels and their words (${t.replace(/\s+/g, " ").slice(0, 80)})`);
    ok(document.querySelectorAll(".cx-theme").length === CX.themes.length + 1 && CX.themes.every(x => t.includes(x.name)), `its ${CX.themes.length} themes, with 🎲`);
  });
  await noOverflow("Escritura"); await spanish("Escritura");
  await page.evaluate(() => {
    cxJournalChoose("lv", "B1"); cxJournalChoose("th", "admin");
    ok(/reclamaci|Compraste/i.test(document.querySelector(".cx-jnext").innerText), "B1 · Trámites: its own prompt");
    cxJournalChoose("lv", "A1"); cxJournalChoose("th", ""); cxJournalStart();
  });
  await noOverflow("a text"); await spanish("a text");
  await page.evaluate(() => {
    const ta = document.getElementById("cx-jtext"), btn = document.getElementById("cx-jsave"), n0 = cxJournalList().length;
    ok(btn.disabled && /0 \/ 40 palabras/.test(document.getElementById("cx-wc").textContent), `40 words asked, Save waits («${document.getElementById("cx-wc").textContent}»)`);
    document.querySelector(".cx-starters button").click();
    ok(ta.value.trim().length > 2, `a starter types itself («${ta.value}»)`);
    ta.value = "J'habite à Lyon et j'aime le café. ".repeat(8); ta.dispatchEvent(new Event("input"));
    ok(!btn.disabled && /✓/.test(document.getElementById("cx-wc").textContent), `enough words: Save opens («${document.getElementById("cx-wc").textContent}»)`);
    btn.click();
    ok(cxJournalList().length === n0 + 1 && /J'habite à Lyon/.test(buildLearningReport()), "saved as written, and in the learning log for Claude");
  });
  await spanish("a text saved");
  // 🎧: the word is heard, its meaning helps who can't listen
  await page.evaluate(() => {
    const said = []; const sp = window.speak; window.speak = t => said.push(t); window.__said = said; window.__sp = sp;
    renderCourseDrill("s0.sounds", "f1.3");
  });
  // (as long as it takes: on a busy machine half a second wasn't always enough)
  await page.waitForFunction(() => __said.length > 0, null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const cur = _cx.list[_cx.i], ear = document.querySelector("#cx-run .cx-ear");
    ok(!!ear && __said.length === 1 && __said[0] === cur.item.a[0], `🎧 the word plays once by itself («${__said}»)`);
    ear.querySelector(".cx-ear-play").click();
    ok(__said.length === 2, "🔊 Escuchar plays it again");
    ear.querySelector(".tc-link").click();
    ok(document.querySelector("#cx-run .cx-ear").innerText.includes(cxItemEn(cur.item, cxSet(cur.set))), "who can't listen sees what it means");
  });
  await noOverflow("🎧"); await spanish("🎧");
  await page.evaluate(() => { cxAnswerCur(true); ok(_cx.answered && _cx.list[_cx.i].ok, "🎧 answered"); cxClose(); window.speak = __sp; });
  const r = await page.evaluate(() => ({ log: __log, fails: __fails }));
  say(r, `screens · ${tag}`);
  if (errors.length) { console.log("ERRORS", errors.slice(0, 5)); fails++; }
  await browser.close();
}

// ── 4 · every sheet at 360 px: its table fits, nothing cut off ──
{
  const { browser, page, errors } = await openApp({ app: "fr", course: true, width: 360, height: 740 });
  await page.evaluate(HELP);
  await page.evaluate(() => {
    const W = document.documentElement.clientWidth, bad = []; let n = 0;
    Object.keys(CX.sheets).forEach(id => {
      renderCourseSheet(id); let k = 0;
      const look = () => {
        document.querySelectorAll("#main-screen *").forEach(e => { const b = e.getBoundingClientRect(); if (b.width && b.right > W + 1) bad.push(`${id}:${_gs.step} ${e.className || e.tagName}`); });
        document.querySelectorAll("#main-screen table").forEach(t => { n++; const box = t.parentElement; if (box.scrollWidth > box.clientWidth + 1) bad.push(`${id}: table ${box.scrollWidth} > ${box.clientWidth}`); });
      };
      look(); while (_gs.step < _gs.steps.length && k++ < 12) { gsGo(1); look(); }
      cxClose();
    });
    // (a 💬 sheet has its conversation where the others have a table)
    const S = Object.values(CX.sheets), T = S.filter(s => s.table).length, L = S.filter(s => s.lines).length;
    ok(!bad.length && n >= T && T + L === S.length, `${S.length} sheets at 360 px, ${n} tables fit, ${L} with a conversation (${[...new Set(bad)].slice(0, 6).join(" · ")})`);
  });
  // a writing day in Today, and the checkpoint once Stage 0 is done
  await page.evaluate(() => {
    S.writing = {}; S.course.td = {};
    ok(cxWriteDue(), "nothing written: a writing day");
    startPathSession("long", { noBonus: true });
    const w = pathSession.items.find(x => x.t === "cx" && x.part === "write");
    ok(!!w, "a writing day has its ✍️ card in Today");
    let g = 0; while (pathSession.cur && pathSession.cur !== w && g++ < 400) { if (pathSession.cur.t === "bonus") pathBonus(false); else pathNext(); }
    const t = document.getElementById("main-screen").innerText;
    ok(!!document.getElementById("cx-jtext") && /palabras/.test(t) && !/\b(words|Save|topic|Writing|Hub)\b/.test(t), `the ✍️ card, in Spanish («${t.replace(/\s+/g, " ").slice(0, 140)}»)`);
    document.getElementById("cx-jtext").value = "Je suis mexicain et j'habite à Paris. ".repeat(8); cxJournalCount(); cxJournalSubmit();
    ok(cxJournalList().length === 1, "written in Today: saved");
    endPathSession(true);
    CX.sections.filter(s => s.stage === 0 && s.id !== "s0.recap").forEach(s => { S.course.sec[s.id] = { st: 3, sh: 100, ok: Object.fromEntries(s.sheets.map(i => [i, 100])) }; (s.verb || []).forEach(v => { S.verb.sh[v] = 100; }); s.rules.forEach(r => { S.words["cx_" + r] = Object.assign(S.words["cx_" + r] || { correct: 0, wrong: 0 }, { st: 2, lrn: Date.now() - 864e5 * 3, dueAt: Date.now() + 864e5 * 5 }); }); });
    const L = cxNextSections(1)[0];
    ok(L && L.id === "s0.recap", `Stage 0 done: the checkpoint is next (${L && L.id})`);
  });
  const r = await page.evaluate(() => ({ log: __log, fails: __fails }));
  say(r, "360 px · a writing day · the checkpoint");
  if (errors.length) { console.log("ERRORS", errors.slice(0, 5)); fails++; }
  await browser.close();
}

// ── 5 · the German app: nothing of the French course ──
{
  const { browser, page, errors } = await openApp({ course: true });
  const r = await page.evaluate(() => {
    const log = [], f = [];
    const ok = (c, m) => (c ? log : f).push((c ? "✓ " : "✗ ") + m);
    ok(typeof CXF === "undefined" && !CX_FR, "no French adapter in the German app");
    ok(!Object.keys(CX.sheets).some(k => /^cxf\./.test(k)), "none of the French sheets");
    return { log, fails: f };
  });
  say(r, "German app");
  if (errors.length) { console.log("ERRORS", errors.slice(0, 5)); fails++; }
  await browser.close();
}
console.log(fails ? `t-course --lang fr: ${fails} FAILED` : "t-course --lang fr: all passed");
process.exit(fails ? 1 : 0);
