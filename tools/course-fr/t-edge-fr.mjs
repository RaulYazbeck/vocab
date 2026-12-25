// Edge cases of the French course in the real app (serve the repo root on
// :8765, as for t-course-fr.mjs) — the German t-edge.mjs, on the French
// course's first lesson and its Spanish screens:
//   • the real keyboard: type + Enter checks, Enter goes on, Enter mashed
//     after a miss never skips its feedback, digits pick an option
//   • "Casi — inténtalo otra vez": the same answer sent again (a double
//     Enter) is never graded, it asks for a change; after a miss Next shows
//     its wait and Enter spammed during it never skips
//   • ✕ in the middle of a test-out: what was answered stays, the card comes
//     back in the next session
//   • HTML typed into an answer is shown as text, never run
//   • a damaged S.course is repaired at load, every screen still draws
//   • 👵 Grandma mode and 🗣️ Speak, don't spell: the course cards still work
//   • the sheet passed on another device mid-session: its card skips
//     itself and the count never grows
//   • the study day rolling over in the middle of a drill
//   • the sheet peeked over a question, then back to it with the keyboard
//   • a day of Regular sessions only (the profile's length): the test-out
//     lesson (≈ 25 questions) comes whole, the same day, within 6 sessions
//   node tools/course-fr/t-edge-fr.mjs
import { openApp } from "../verb-track/browser.mjs";

let fails = 0;
const report = (r, tag) => { console.log(`== ${tag}`); r.log.forEach(l => console.log(l)); r.fails.forEach(l => console.log(l)); fails += r.fails.length; };
const SETUP = () => {
  window.__log = []; window.__fails = [];
  window.ok = (c, m) => { (c ? __log : __fails).push((c ? "✓ " : "✗ ") + m); };
  window.toCx = part => { let g = 0; while (pathSession && pathSession.cur && !(pathSession.cur.t === "cx" && (!part || pathSession.cur.part === part)) && g++ < 400) { if (pathSession.cur.t === "bonus") pathBonus(false); else pathNext(); } return pathSession && pathSession.cur && pathSession.cur.t === "cx"; };
  // answer the card under way, right (or wrong, typed where it can be)
  window.cxAns = right => {
    const c = _cx.list[_cx.i], set = cxSet(c.set), k = cxItemKind(set, c.item);
    if (k === "pick" || k === "respond") { const o = c.item.o || set.o; return cxPick(right ? o.indexOf(c.item.a[0]) : o.findIndex(x => x !== c.item.a[0])); }
    if (k === "order") { c.picked = c.bank.map((b, bi) => [b.i, bi]).sort((x, y) => x[0] - y[0]).map(x => x[1]); if (!right) c.picked.reverse(); return cxCheckCur(); }
    if (k === "write" || k === "open") { document.getElementById("cx-text").value = right ? "Je n'ai pas de voiture et je ne fume pas." : "Je ai une voiture."; return cxCheckCur(); }
    if (c.mode === "tiles" || c.mode === "place") cxTypeInstead();
    document.getElementById("cx-input").value = right ? c.item.a[0] : "c'est faux";
    cxCheckCur(); if (!_cx.answered) cxCheckCur();
  };
};

// ── the keyboard, ✕ and resume, HTML in an answer ──
{
  const { browser, page, errors } = await openApp({ app: "fr", course: true });
  await page.evaluate(SETUP);
  await page.evaluate(() => { startPathSession("long", { noBonus: true }); ok(toCx("testout"), "Today reaches the test-out card"); });
  // a typed question: type it, Enter checks, Enter goes on
  const typed = async right => {
    const a = await page.evaluate(() => { const cur = _cx.list[_cx.i]; if (cur.mode === "tiles" || cur.mode === "place") cxTypeInstead(); const k = cxItemKind(cxSet(cur.set), cur.item); return { k, a: cur.item.a[0], o: (o => o && (cur.order || o.map((_, i) => i)).map(i => o[i]))(cur.item.o || cxSet(cur.set).o), input: !!document.getElementById("cx-input") }; });
    if (a.k === "pick" || a.k === "respond") { const opts = a.o, i = opts.indexOf(a.a); await page.keyboard.press(String((right ? i : (i + 1) % opts.length) + 1)); }
    else if (a.input) { await page.click("#cx-input"); await page.keyboard.type(right ? a.a : "<img src=x onerror=window.__x=1> non"); await page.keyboard.press("Enter"); }
    else await page.evaluate(r => cxAns(r), right);
    return a;
  };
  const a1 = await typed(true);
  await page.evaluate(k => ok(_cx.answered && _cx.list[_cx.i].ok === true, `typed (${k}) + Enter: checked, right`), a1.k);
  await page.keyboard.press("Enter");
  await page.evaluate(() => ok(_cx.i === 1 && !_cx.answered, "Enter: the next question"));
  await typed(false);
  await page.evaluate(() => ok(_cx.answered && _cx.list[_cx.i].ok === false, "a wrong answer"));
  await page.keyboard.press("Enter"); await page.keyboard.press("Enter"); await page.keyboard.press("Enter");
  await page.evaluate(() => ok(_cx.i === 1 && _cx.answered, "Enter mashed right after a miss: the feedback stays (held)"));
  await page.evaluate(() => {
    ok(window.__x !== 1 && !document.querySelector("#cx-fb img"), "HTML typed into an answer is never run or drawn");
    const fb = document.getElementById("cx-fb").innerText;
    ok(!/\b(Answer|You wrote|Rule|Next)\b/.test(fb), `the miss, in Spanish («${fb.replace(/\s+/g, " ").slice(0, 120)}»)`);
  });
  await page.waitForTimeout(1300);
  await page.keyboard.press("Enter");
  await page.evaluate(() => ok(_cx.i === 2, "after the hold, Enter goes on"));
  // ✕ in the middle: what was answered stays, the card comes back
  await page.evaluate(() => {
    const ds0 = JSON.stringify(S.course.ds), sec = pathSession.cur.sec;
    endPathSession(true);
    ok(JSON.stringify(S.course.ds) === ds0 && S.course.dd["new:" + sec], `✕ mid-card: the answers and the day's section are kept (${sec})`);
    startPathSession("long", { noBonus: true });
    ok(pathSession.items.some(x => x.t === "cx" && x.part === "testout"), "the next session brings the test-out again (not finished)");
    endPathSession(true);
  });
  report(await page.evaluate(() => ({ log: __log, fails: __fails })), "keyboard · ✕ · HTML");
  if (errors.length) { console.log("ERRORS", errors.slice(0, 5)); fails++; }
  await browser.close();
}

// ── "Casi": a double Enter never grades it; a miss holds Next ──
{
  const { browser, page, errors } = await openApp({ app: "fr", course: true });
  await page.evaluate(SETUP);
  const near = await page.evaluate(() => {
    startPathSession("long", { noBonus: true });
    if (!toCx("testout")) return null;
    for (let g = 0; g < 40 && !_cx.done; g++) {
      const r = _cx, cur = r.list[r.i], set = cxSet(cur.set), item = cur.item;
      if (cur.mode === "tiles" || cur.mode === "place") cxTypeInstead();
      if (document.getElementById("cx-input")) {
        const a = item.a[0], sec = cxSection(set.sec);
        for (let i = 2; i < a.length - 2; i++) {
          if (!/[a-z]/.test(a[i])) continue;
          const v = a.slice(0, i) + (a[i] === "x" ? "q" : "x") + a.slice(i + 1), res = cxCheck(item, v, sec);
          if (!res.ok && res.near) return { v, a };
        }
      }
      cxAns(true); _mistakeHoldUntil = 0; cxNext();
    }
    return null;
  });
  if (!near) { console.log("✗ no typed question with a \"Casi\" spelling found"); fails++; }
  else {
    await page.click("#cx-input"); await page.keyboard.type(near.v); await page.keyboard.press("Enter");
    await page.evaluate(() => ok(!_cx.answered && _cx.list[_cx.i].near && /Casi/.test(document.getElementById("cx-fb").textContent), "one letter off: Casi — inténtalo otra vez"));
    await page.keyboard.press("Enter"); await page.keyboard.press("Enter");
    await page.evaluate(() => ok(!_cx.answered && /La misma respuesta/.test(document.getElementById("cx-fb").textContent), "Enter again on the same answer: not graded, asks for a change (in Spanish)"));
    await page.waitForTimeout(900);
    await page.focus("#cx-input"); await page.keyboard.press("Enter");
    await page.evaluate(() => ok(!_cx.answered, "…a moment later too: the same answer is never taken"));
    await page.fill("#cx-input", "c'est complètement faux"); await page.keyboard.press("Enter");
    await page.evaluate(() => {
      const b = document.getElementById("cx-next");
      ok(_cx.answered && _cx.list[_cx.i].ok === false, "a changed answer is graded");
      ok(b && b.classList.contains("mistake-hold"), "after the miss Next shows the wait, as in Today");
    });
    const i0 = await page.evaluate(() => _cx.i);
    await page.keyboard.press("Enter"); await page.waitForTimeout(250); await page.keyboard.press("Enter");
    await page.evaluate(i0 => ok(_cx.i === i0 && _cx.answered, "Enter spammed during the wait: the miss stays"), i0);
    await page.waitForTimeout(900);
    await page.keyboard.press("Enter");
    await page.evaluate(i0 => ok(_cx.i === i0 + 1, "after the wait, Enter goes on"), i0);
  }
  report(await page.evaluate(() => ({ log: __log, fails: __fails })), "casi · double Enter · the hold");
  if (errors.length) { console.log("ERRORS", errors.slice(0, 5)); fails++; }
  await browser.close();
}

// ── a damaged S.course ──
{
  const { browser, page, errors } = await openApp({ app: "fr", course: true, extra: { course: { v: 1, sec: null, ds: "x", rot: [], qm: 5, dd: null, dq: "?", day: 7, since: null, mins: "abc" } } });
  await page.evaluate(SETUP);
  await page.evaluate(() => {
    ok(S.course && typeof S.course.sec === "object" && !Array.isArray(S.course.rot) && !("mins" in S.course) && typeof S.course.day === "string", "a damaged S.course is repaired at load");
    renderHome(); renderCourse(); renderCourseSection("s0.neg"); renderDrills(); renderJourney(); openSettingsPage("plan"); closeSettings();
    // (a Quick session brings no new lesson, only its writing card)
    startPathSession("long", { noBonus: true }); ok(pathSession.items.some(x => x.t === "cx" && x.part === "testout"), "and Today still brings the course"); endPathSession(true);
    startPathSession("quick", { noBonus: true }); ok(!!pathSession && pathSession.items.length > 0, "a Quick session draws too"); endPathSession(true);
  });
  report(await page.evaluate(() => ({ log: __log, fails: __fails })), "damaged state");
  if (errors.length) { console.log("ERRORS", errors.slice(0, 5)); fails++; }
  await browser.close();
}

// ── Grandma, Speak, another device, the day rolling over, a peek ──
{
  const { browser, page, errors } = await openApp({ app: "fr", course: true });
  await page.evaluate(SETUP);
  await page.evaluate(() => {
    S.prefs.grandma = true; applyPrefClasses(); backToMenu(); renderHome();
    ok(!!document.getElementById("home").innerText.trim(), "👵 Grandma home draws");
    startPathSession("long", { noBonus: true });
    ok(!pathSession.items.some(i => i.t === "cx" && (i.part === "testout" || i.part === "write")) && toCx("drill") && !!document.getElementById("cx-run"), "👵 Grandma: the lesson's practice runs in Today, no test-out or text");
    endPathSession(true); S.prefs.grandma = false; applyPrefClasses();
    S.prefs.speak = true;
    startPathSession("long", { noBonus: true });
    ok(toCx("testout") && !!document.getElementById("cx-run"), "🗣️ Speak, don't spell: the course card runs");
    endPathSession(true); S.prefs.speak = false;
    // another device passes the sheet while this session is open
    startPathSession("long", { noBonus: true });
    const s = pathSession, cnt = () => +(document.getElementById("p-count").textContent.split("/")[1]);
    const total0 = cnt();
    toCx("testout"); window.mistakeHeld = () => false;
    while (!_cx.done) { cxAns(false); cxNext(); }
    cxFinish();
    const sec = s.cur.sec, sh1 = cxSection(sec).sheets;
    S.course.sec[sec] = { st: 2, sh: 100, ok: Object.fromEntries(sh1.map(id => [id, 100])), to: S.course.sec[sec].to };
    ok(s.cur.t === "cx" && s.cur.part === "sheet", "on the sheet card when the sync lands");
    renderPathCx(s.cur);
    ok(s.cur.part === "drill" && cnt() === total0, `the passed sheet skipped itself, the drill is next, the count stayed (${total0} → ${cnt()})`);
    // the day rolls over in the middle of the drill
    S.course.day = "2000-01-01";
    cxAns(true);
    ok(_cx.answered && S.course.day === studyToday(), "the day rolled over mid-drill: the answer counts on the new day");
    // a peek over a question, then back with the keyboard
    cxNext();
    const host = document.getElementById("cx-run");
    gsPeek("cxf.neg1");
    ok(!!document.getElementById("gs-peek") && _gs.mode === "peek", "the sheet opens over the question");
    const pk = document.getElementById("gs-peek").innerText;
    ok(!/\b(Course|Lesson|Sheet|Rules)\b/.test(pk), `the peeked sheet, in Spanish («${pk.replace(/\s+/g, " ").slice(0, 80)}»)`);
    gsPeekClose();
    ok(!document.getElementById("gs-peek") && document.getElementById("cx-run") === host && !_cx.answered, "closed: the same question, still to answer");
  });
  const a = await page.evaluate(() => { const c = _cx.list[_cx.i]; if (c.mode === "tiles" || c.mode === "place") cxTypeInstead(); return { k: cxItemKind(cxSet(c.set), c.item), input: !!document.getElementById("cx-input") }; });
  if (a.k !== "pick" && a.k !== "respond" && a.input) {
    await page.evaluate(() => { const c = _cx.list[_cx.i]; document.getElementById("cx-input").value = c.item.a[0]; });
    await page.focus("#cx-input"); await page.keyboard.press("Enter");
    await page.evaluate(() => ok(_cx.answered, "Enter checks after the peek"));
  } else if (a.k === "pick" || a.k === "respond") {
    await page.keyboard.press("1");
    await page.evaluate(() => ok(_cx.answered, "a digit picks after the peek"));
  }
  report(await page.evaluate(() => ({ log: __log, fails: __fails })), "modes · another device · rollover · peek");
  if (errors.length) { console.log("ERRORS", errors.slice(0, 5)); fails++; }
  await browser.close();
}
// ── a day of Regular sessions only ──
{
  const { browser, page, errors } = await openApp({ app: "fr", course: true });
  await page.evaluate(SETUP);
  await page.evaluate(() => {
    window.mistakeHeld = () => false;
    ok(S.path.sessionLen === "regular", `the profile's length: ${S.path.sessionLen}`);
    let n = 0, whole = true;
    const sid = cxClockLesson().id;
    for (; n < 8 && !cxSecDone(sid); n++) {
      startPathSession("regular", { noBonus: true });
      const s = pathSession, parts = s.items.filter(x => x.t === "cx" && x.sec === sid).map(x => x.part);
      if (parts.length && parts.join() !== "testout,sheet,drill") whole = false;
      let g = 0;
      while (pathSession && s.cur && g++ < 400) {
        const it = s.cur;
        if (it.t === "repairOffer" || s.repairPhase) break;
        if (it.t === "cx") {
          if (it.part === "sheet") { while (_gs.step < _gs.steps.length) gsGo(1); while (!_gs.quiz.done) { const c = _gs.quiz.list[_gs.quiz.i], Q = c.q; if (Q.k === "type") { document.getElementById("gs-input").value = Q.a[0]; gsQuizCheck(); } else if (Q.k === "order") { c.picked = Q.a.map((_, i) => i); gsQuizCheck(); } else gsQuizPick(Q.a); gsQuizNext(); } gsQuizFinish(); continue; }
          if (!_cx) { pathNext(); continue; }
          let k = 0; while (!_cx.done) { cxAns(!(_cx.opts.kind === "testout" && k++ < 2)); cxNext(); }
          cxFinish(); continue;
        }
        if (it.t === "bonus") { pathBonus(false); continue; }
        pathNext();
      }
      if (pathSession) endPathSession(true);
    }
    ok(cxSecDone(sid) && n <= 6, `Regular sessions only: the lesson (${sid}) done the same day, in session ${n} (6 at most)`);
    ok(whole, "it came whole (test-out, sheet and drill in one session), never cut");
  });
  report(await page.evaluate(() => ({ log: __log, fails: __fails })), "a day of Regular sessions");
  if (errors.length) { console.log("ERRORS", errors.slice(0, 5)); fails++; }
  await browser.close();
}
// ── the wrong gender of a noun, named from the decks (needs the app: node has no decks' genders) ──
{
  const { browser, page, errors } = await openApp({ app: "fr", course: true });
  const r = await page.evaluate(() => {
    const say = (t, a) => CXF.genderMiss(cxToks(t), cxToks(a), a), bad = [];
    for (const [t, a, want] of [["Où est la musée ?", "Où est le musée ?", "**musée** es masculino: **le musée**."], ["la gare", "la gare", ""], ["un infirmière", "une infirmière", "**infirmière** es femenino: **une infirmière**."],
      ["Quelle est ta adresse ?", "Quelle est ton adresse ?", "Ante vocal: **ton adresse**."], ["ce hôtel", "cet hôtel", "Ante vocal: **cet hôtel**."],
      ["ma chef", "mon chef", ""], ["un nouvelle robe", "une nouvelle robe", ""], ["un livre de sucre", "une livre de sucre", ""], ["Je le prends", "Je la prends", ""]]) if (say(t, a) !== want) bad.push(`${t} → ${say(t, a)}`);
    // every noun of the course with the other article: refused, and what is said is the deck's gender
    let n = 0, named = 0; const M = [["le", "la"], ["un", "une"], ["mon", "ma"]];
    for (const st of Object.values(CX.sets)) for (const it of st.items || []) {
      if (["pick", "order", "write", "open", "gap"].includes(cxItemKind(st, it))) continue;
      for (const a of (it.a || []).slice(0, 1)) for (const [m, f] of M) for (const [x, y] of [[m, f], [f, m]]) {
        const rx = new RegExp("(^| )" + x + " (?=[a-zé])", "i"); if (!rx.test(a)) continue;
        const t = a.replace(rx, "$1" + y + " "), R = cxCheck(it, t, cxSection(st.sec)); n++;
        // («elle nous la dira», la réponse: there it's a pronoun, not an article, and the line is one the lesson accepts)
        const pron = new RegExp("(^| )(me|te|se|nous|vous) " + x + " ", "i").test(a) && (it.also || []).includes(t);
        if (R.ok && !pron) bad.push("accepted: " + t);
        const g = /^\*\*(.+)\*\* es (femenino|masculino): \*\*(la|le|une?) /.exec(R.msg || "");
        if (g) { named++; if ((cxNounGender(g[1]) === "la") !== (g[2] === "femenino") || /^la?$|^le$/.test(g[3]) && /^[aeiouéèêh]/i.test(g[1])) bad.push(R.msg); }
      }
    }
    return { bad, n, named };
  });
  const good = !r.bad.length && r.named > r.n / 2 && !errors.length; if (!good) fails++;
  console.log(`${good ? "✓" : "✗"} the other article: ${r.n} tried, all refused, ${r.named} with the noun's gender`, r.bad.slice(0, 6).join(" · "));
  await browser.close();
}
console.log(fails ? `t-edge-fr: ${fails} FAILED` : "t-edge-fr: all passed");
process.exit(fails ? 1 : 0);
