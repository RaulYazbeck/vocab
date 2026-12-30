// A Quick session is quick, and building from tiles shows no bubbles (30 Dec 2026, my wish):
//   • the day's text (to write; to read or to listen to since the same day) is never in a Quick session (a "+5" round neither) while the day has
//     more left than the session holds; with 13 words left and the text it brings both; Regular and
//     Long bring it; a day played in Quick sessions alone ends with nothing owed, the text in the
//     one that closes it, once; the Today card says when it isn't in a Quick one
//   • a build-it question shows its words once, as tiles: no cue above them but what no tile says,
//     and the sentence box shows how it ends; typed instead, the cue is back; tapped or dragged,
//     the right tiles are right — every item of the course; a decoy never makes another right one
// APP=fr: the French app. Serve the repo (node run-suite.mjs t-quick.mjs does).
import { openApp } from "../verb-track/browser.mjs";
const { browser, page, errors } = await openApp({ course: true });
page.setDefaultTimeout(0);
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x); } };

// ── 1. the text and the lengths ──
const q = await page.evaluate(() => {
  speak = () => {}; audioOk = () => false; mistakeHeld = () => false; holdAfterMistake = () => {}; confettiBurst = () => {}; rewardToast = () => {}; playSuccess = playFailure = () => {}; saveState = () => {};
  const out = {}, qOf = x => x.t === "cx" ? x.qn || 1 : x.t === "sheet" ? gqSheetSize(vxSheet(x.sheet)) : x.t !== "learn" && x.t !== "bonus" && !x.warm ? 1 : 0;
  const isText = x => x.t === "cx" && (x.part === "write" || x.part === "text"), has = s => !!s && s.items.some(isText), size = s => s.items.reduce((n, x) => n + qOf(x), 0);
  const fresh = () => { invalidatePathScan(); invalidatePathOwed(); };
  // (a sheet learned today: a day between sheets, with a text)
  S.course.last = S.course.since = studyToday(); fresh();
  out.textDue = cxTodayParts().some(p => p.part === "write");
  const count = (len, opts) => { const k = JSON.stringify([S.path, S.quests, S.course]); let n = 0, over = 0;
    for (let i = 0; i < 15; i++) { const s = buildPathQueue(len, { noBonus: true, ...opts }); if (has(s)) n++; if (size(s) > PATH.SESSION_LENGTHS[len]) over++; [S.path, S.quests, S.course] = JSON.parse(k); fresh(); }
    return { n, over }; };
  out.quick = count("quick"); out.regular = count("regular"); out.long = count("long"); out.extra = count("quick", { extra: true });
  // the Today card, its writing line under each length
  const line = len => { S.path.sessionLen = len; fresh(); const d = document.createElement("div"); d.innerHTML = cxTodayHtml(); return d.textContent; };
  const parts = cxTodayParts; cxTodayParts = s => parts(s).filter(p => !["sheet", "testout", "drill"].includes(p.part));
  out.lineQuick = line("quick"); out.lineRegular = line("regular");
  cxTodayParts = parts; fresh();
  // 13 words left and the text → both; 15 words and the text → no text yet
  const real = { words: pathReviewCandidates, half: pathUnfinishedNew, quota: pathNewQuota, owed: pathWordsOwedScan, owed2: pathWordsOwed, due: vxDueItems, vq: vxQuotas, sheets: vxSheetsToday };
  const left = n => { const c = real.words(Date.now()), l = [...c.fix, ...c.due].slice(0, n);
    pathReviewCandidates = () => ({ fix: [], due: l }); pathUnfinishedNew = () => []; pathNewQuota = s => ({ ...real.quota(s), left: 0 }); pathWordsOwedScan = pathWordsOwed = () => l.length;
    vxDueItems = () => ({ fix: [], due: [] }); vxQuotas = s => ({ ...real.vq(s), itemsLeft: 0, cellsLeft: 0 }); vxSheetsToday = () => []; cxTodayParts = s => parts(s).filter(p => p.part === "write"); fresh();
    const s = buildPathQueue("quick", { noBonus: true });
    return { words: l.length, need: pathOwedQ(true), text: has(s), n: size(s), line: line("quick"), all: l.every(x => s.items.some(y => y.w && y.w.deckId === x.d.id && y.w.idx === x.i)) }; };
  const keep0 = JSON.stringify([S.path, S.quests, S.course]);
  out.w13 = left(13); out.w14 = left(14); out.w15 = left(15); out.w0 = left(0);
  ({ words: pathReviewCandidates, half: pathUnfinishedNew, quota: pathNewQuota, owed: pathWordsOwedScan, owed2: pathWordsOwed, due: vxDueItems, vq: vxQuotas, sheets: vxSheetsToday } = real); cxTodayParts = parts;
  [S.path, S.quests, S.course] = JSON.parse(keep0); fresh();
  // …and a day whose big exercise is a text to read, then to listen to: the same rule
  out.text = ["read", "listen"].map(k => { S.writing = {}; S.course.td = {}; delete S.course.dd.text; delete S.course.dd.write; audioOk = () => true;
    const open = cxrOpen; cxrOpen = () => true; const big = cxBigDue, kind = cxrNextKind; cxBigDue = () => S.course.td[studyToday()] ? null : "text"; cxrNextKind = () => k; fresh();
    const o = { due: cxTodayParts().filter(isTextPart).map(p => p.part + ":" + p.k).join(), quick: count("quick"), long: count("long"), line: "" };
    cxTodayParts = s => parts(s).filter(p => !["sheet", "testout", "drill"].includes(p.part)); o.line = [line("quick"), line("regular")]; cxTodayParts = parts;
    cxBigDue = big; cxrNextKind = kind; cxrOpen = open; audioOk = () => false; return o; });
  S.writing = {}; [S.path, S.quests, S.course] = JSON.parse(keep0); fresh();
  // the day, in Quick sessions only, everything right
  const playCx = it => { if (it.part === "write") { if (_cj) { document.getElementById("cx-jtext").value = Array(cxJournalMin(_cj.p) + 2).fill(IS_FRENCH_APP ? "mot" : "Wort").join(" "); cxJournalSubmit(); cxJournalDone(); return; } return pathNext(); }
    if (it.part === "sheet" || it.t === "sheet") { if (_gs && _gs.mode === "path") { let g = 0; while (_gs && !_gs.quiz && g++ < 30) gsGo(1); g = 0;
      while (_gs && _gs.quiz && !_gs.quiz.done && g++ < 60) { const c = _gs.quiz.list[_gs.quiz.i], Q = c.q; if (Q.k === "type") { document.getElementById("gs-input").value = Q.a[0]; gsQuizCheck(); if (!_gs.quiz.answered) gsQuizCheck(); } else if (Q.k === "order") { c.picked = Q.a.map((_, i) => i); gsQuizCheck(); } else gsQuizPick(Q.a); gsQuizNext(); }
      gsQuizFinish(); return; } return pathNext(); }
    if (!_cx) return pathNext();
    let g = 0; while (_cx && !_cx.done && g++ < 80) { const c = _cx.list[_cx.i], set = cxSet(c.set), i = c.item, k = cxItemKind(set, i);
      if (k === "pick" || k === "respond") cxPick((i.o || set.o).indexOf(i.a[0])); else if (k === "write" || k === "open") { document.getElementById("cx-text").value = "Wort Wort Wort Wort"; cxCheckCur(); }
      else if (k === "order") { c.picked = c.bank.map((b, bi) => [b.i, bi]).sort((x, y) => x[0] - y[0]).map(x => x[1]); cxCheckCur(); }
      else { if (c.mode === "tiles" || c.mode === "place") cxTypeInstead(); document.getElementById("cx-input").value = i.a[0]; cxCheckCur(); if (!_cx.answered) cxCheckCur(); } cxNext(); }
    cxFinish(); };
  const play = () => { const s = pathSession; let g = 0; while (pathSession === s && s.cur && g++ < 300) { const it = s.cur;
    if (it.t === "repairOffer") pathRepair(true); else if (it.t === "bonus") it.minion ? pathMinion(false) : pathBonus(false); else if (it.t === "cx" || it.t === "sheet") playCx(it); else if (it.t === "learn") pathNext();
    else { if (it.w.vx) { document.getElementById("p-input").value = it.w.vx.form.ans; pathCheckTyped(); } else if (it.t === "choice" || it.t === "listen") pathAnswerChoice(it.opts.findIndex(o => o.correct)); else pathGradeTyped("zz", true); pathNext(); } } if (pathSession) endPathSession(true); };
  out.day = [];
  for (let n = 0; n < 60 && pathOwed(true).total > 0; n++) {
    const before = pathOwedQ(true), due = cxTodayParts().some(p => p.part === "write");
    startPathSession("quick"); if (!pathSession) break;
    out.day.push({ owed: before, due, text: has(pathSession), n: size(pathSession) }); play(); fresh();
  }
  out.left = pathOwed(true); out.texts = cxJournalList().filter(e => e.d === studyToday() && !/^drill:/.test(e.p)).length;
  return out;
  function isTextPart(p) { return p.part === "write" || p.part === "text"; }
});
ok(q.textDue, "a text is due today");
ok(q.quick.n === 0 && !q.quick.over, "Quick: never the text at the start of the day, never over 15", JSON.stringify(q.quick));
ok(q.extra.n === 0, "a “+5” round: no text either", JSON.stringify(q.extra));
ok(q.regular.n + q.long.n > 0 && q.long.n === 15, "Long brings it", JSON.stringify([q.regular, q.long]));
ok(/Quick/.test(q.lineQuick) && q.lineRegular && !/Quick/.test(q.lineRegular), "the Today card: its writing line says it isn't in a Quick session, only while Quick is picked", JSON.stringify([q.lineQuick, q.lineRegular]));
const texts = q.day.map((d, i) => d.text ? i : -1).filter(i => i >= 0);
ok(q.left.total === 0 && q.texts === 1, `a day in Quick sessions alone (${q.day.length}): nothing left owed, one text written`, JSON.stringify([q.left, q.texts, q.day]));
ok(texts.length === 1 && q.day.every(d => d.text === (d.due && d.owed <= 15)), "…the text once, in the session that closes the day", JSON.stringify(q.day));
ok(q.w13.words === 13 && q.w13.text && q.w13.all && q.w13.n <= 15 && q.w14.text && q.w14.all && q.w14.n <= 15 && !/Quick/.test(q.w13.line), "13 words left and the text: a Quick session brings both (14 too)", JSON.stringify([q.w13, q.w14]));
ok(q.w15.words === 15 && !q.w15.text && /Quick/.test(q.w15.line) && q.w0.text, "15 words left and the text: words only · the text alone: the text", JSON.stringify([q.w15, q.w0]));

q.text.forEach((o, i) => ok(o.due === "text:" + ["read", "listen"][i] && o.quick.n === 0 && !o.quick.over && o.long.n === 15 && /Quick/.test(o.line[0]) && !/Quick/.test(o.line[1]), `a text to ${["read", "listen to"][i]} waits the same way: not in Quick, in every Long, and the card says so`, JSON.stringify(o)));

// ── 2. every build-it item, built from its tiles ──
const b = await page.evaluate(() => {
  document.getElementById("main-screen").innerHTML = '<div id="qh"></div>'; document.getElementById("main-screen").style.display = "block";
  const host = document.getElementById("qh"), bad = [], keep = []; let n = 0;
  Object.values(CX.sets).forEach(set => (set.items || []).forEach((item, i) => {
    if (cxItemKind(set, item) !== "compose") return; n++;
    const at = `${set.id} ${i + 1}`;
    cxRun(host, [{ set: set.id, i, item }], { mode: "menu", kind: "practice", quiet: false });
    const cur = _cx.list[0]; if (cur.mode !== "tiles") { cur.mode = "tiles"; cur.bank = null; cxRender(); }
    if (host.querySelector(".cx-cue, .gs-chip")) bad.push(at + ": bubbles above the tiles");
    const k = host.querySelector(".cx-keep"), end = (/[.!?]+$/.exec(item.a[0]) || [""])[0], shown = host.querySelector("#cx-built .cx-bend");
    if (k) keep.push(k.textContent);
    if ((shown ? shown.textContent : "") !== end) bad.push(at + ": ends " + end + ", shown " + (shown && shown.textContent));
    // nothing the cue said is lost: its brackets and figures are above, or in the tiles
    (item.w || []).forEach(c => { const x = (/\([^)]*\)/.exec(c) || [])[0] || (/\d+/.exec(c) || [])[0]; if (x && !(k && k.textContent.includes(x)) && !cur.bank.some(t => t.w.includes(x))) bad.push(`${at}: “${x}” is nowhere`); });
    // the right tiles, tapped in order
    const left = cxTiles(set, item).tiles.slice(cur.picked.length);
    left.forEach((w, j) => { const bi = cur.bank.findIndex(t => t.i === cxTiles(set, item).tiles.length - left.length + j); host.querySelector(`#cx-bank .gs-tok[data-b="${bi}"]`).click(); });
    const end2 = host.querySelector("#cx-built .cx-bend"); if (end && (!end2 || end2 !== host.querySelector("#cx-built").lastElementChild)) bad.push(at + ": its end mark isn't last");
    document.getElementById("cx-check").click();
    if (!cur.ok) bad.push(at + ": the right tiles are refused");
    // typed instead: the cue, as written
    cxRun(host, [{ set: set.id, i, item }], { mode: "menu", kind: "practice" }); _cx.list[0].mode = "tiles"; cxRender(); cxTypeInstead();
    if ([...host.querySelectorAll(".cx-cue .gs-chip")].map(c => c.textContent).join("|") !== item.w.join("|") || !document.getElementById("cx-input")) bad.push(at + ": typed, the cue isn't there as written");
  }));
  return { n, bad, keep };
});
ok(b.n > 300 && !b.bad.length, `${b.n} build-it items: the words once, as tiles; the end mark last; the right tiles right; typed, the cue is back`, b.bad.slice(0, 8).join(" · "));
ok(b.keep.length > 20 && b.keep.length < b.n / 5 && b.keep.every(x => x.length < 60), `${b.keep.length} of them keep one short line (a tense, a price, what is replaced)`, JSON.stringify(b.keep.slice(0, 5)));

// ── 3. dragged into the empty box and to the end: before the end mark ──
const id = process.env.APP === "fr" ? "f9.13" : "dbus.c";
await page.evaluate(id => { const set = cxSet(id), i = set.items.findIndex(x => /\?$/.test(x.a[0])), host = document.getElementById("qh"); cxRun(host, [{ set: id, i, item: set.items[i] }], { mode: "menu", kind: "practice" }); _cx.list[0].mode = "tiles"; cxRender(); window.scrollTo(0, 0); }, id);
const n = await page.evaluate(() => cxTiles(cxSet(_cx.list[0].set), _cx.list[0].item).tiles.length);
for (let i = 0; i < n; i++) {
  const p = await page.evaluate(i => { const bi = _cx.list[0].bank.findIndex(t => t.i === i), a = document.querySelector(`#cx-bank .gs-tok[data-b="${bi}"]`).getBoundingClientRect(), L = document.getElementById("cx-built").getBoundingClientRect(), t = [...document.querySelectorAll("#cx-built .gs-tok")].pop(), r = t && t.getBoundingClientRect(); return { x: a.x + a.width / 2, y: a.y + a.height / 2, tx: r ? Math.min(r.right + 8, L.right - 6) : L.x + 30, ty: r ? r.y + r.height / 2 : L.y + L.height / 2 }; }, i);
  await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 8, p.y - 8, { steps: 3 }); await page.mouse.move(p.tx, p.ty, { steps: 6 });
  if (i === 1) ok(await page.evaluate(() => { const c = document.querySelector("#cx-built .g-caret"); return !!c && !!c.nextElementSibling && c.nextElementSibling.className === "cx-bend"; }), "a word dragged to the end: the caret stands before the end mark");
  await page.mouse.up(); await page.waitForTimeout(260);
}
await page.waitForTimeout(600);
const drg = await page.evaluate(() => { document.getElementById("cx-check").click(); const c = _cx.list[0]; return { ok: c.ok === true, answered: _cx.answered, got: c.picked.map(b => c.bank[b].w), a: c.item.a[0] }; });
ok(drg.ok, "a question built by dragging alone is right", JSON.stringify(drg));
if (errors.length) { console.log("  page errors:", errors.slice(0, 3)); fail++; }
console.log(fail ? `t-quick: ${fail} FAILED` : `t-quick: all ${pass} passed`);
await browser.close(); process.exit(fail ? 1 : 0);
