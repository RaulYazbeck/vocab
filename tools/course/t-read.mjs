// 📖 Read and listen (js/course-read.js) in the real app: the list, a text and
// its questions, a recording, the sound pairs, the mock's texts — and that
// nothing else of the learner's state moves.
//   node t-read.mjs [--lang fr] [--shots dir]      (serve the repo root on :8765 first)
import { openApp } from "../verb-track/browser.mjs";
const app = process.argv.includes("fr") ? "fr" : "de", FR = app === "fr", si = process.argv.indexOf("--shots"), dir = si > 0 ? process.argv[si + 1] : "";
let n = 0, bad = 0;
const ok = (c, m) => { if (c) { n++; } else { bad++; console.log("✗ " + m); } };
const { browser, page, errors } = await openApp({ course: true, width: 360, height: 740, app });
const shot = async x => { if (dir) await page.screenshot({ path: `${dir}/${app}-read-${x}.png`, fullPage: true }); };
const text = () => page.evaluate(() => document.getElementById("main-screen").innerText);
const wide = () => page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth + 1);
// what's said, and every line said at once
await page.evaluate(() => {
  window.__said = []; window.__on = true;
  audioOk = () => __on;
  speak = (t, r, o) => { __said.push(t); if (o && o.then) setTimeout(o.then, 1); };
  // (rd: the scores · td, dd, dq: the day's big exercise and its line in Today's plan, looked at apart)
  window.__rest = () => { const { rd, td, dd, dq, ...c } = S.course; return JSON.stringify([c, S.words, S.verb, S.path, S.exp, S.daily]); };
  // three lessons done, nothing past them
  migrateCourse(); S.course.sec = {}; S.verb.sh = {};
  CX.sections.filter(s => s.stage === 0).forEach(s => { S.course.sec[s.id] = { st: 3, at: studyToday() }; (s.verb || []).forEach(v => { S.verb.sh[v] = 100; }); });
  invalidatePathScan();
});

// ── the list ──
await page.evaluate(() => { renderDrills(); });
ok(await page.locator("button.cx-prow", { hasText: FR ? "Leer y escuchar" : "Read and listen" }).count() === 1, "Practise has its row");
const before = await page.evaluate(() => { const b = __rest(); renderReading(); return b; });
const L = await page.evaluate(() => ({ rows: [...document.querySelectorAll(".cx-prow")].map(b => [b.innerText, b.disabled]), open: CXR.texts.filter(t => !t.mock && cxrOpen(t)).length, mock: CXR.texts.filter(t => t.mock).map(t => t.title), sounds: CXR.sounds.length, rd: S.course.rd }));
ok(L.rd === undefined, "looking leaves no trace in the saved state");
ok(L.rows.filter(r => !r[1]).length === L.open + L.sounds && L.rows.filter(r => r[1]).length === 2, `the open ones and one locked line a group (${L.open} open, ${L.rows.filter(r => r[1]).length} locked)`);
ok(L.mock.every(t => !L.rows.some(r => r[0].includes(t))), "the texts kept for the mocks aren't in the list");
ok(await wide(), "the list fits the phone"); await shot("list");

// ── a text ──
const rd = await page.evaluate(() => { const t = CXR.texts.find(t => t.k === "read" && !t.mock && cxrOpen(t)); renderText(t.id); return { id: t.id, q: t.q.length, l: cxrLines(t)[1][1] }; });
ok((await text()).includes(rd.l), "a text to read is on the screen"); ok(await wide(), "a text fits the phone");
ok(await page.locator("#cxr-check").isDisabled(), "Check waits for every question"); await shot("text");
const answer = async wrong => page.evaluate(wrong => _cxr.t.q.forEach((q, i) => { const j = _cxr.ord[i].indexOf(i < wrong ? 1 : 0); document.querySelectorAll(".cxr-q")[i].querySelectorAll(".gs-opt")[j].click(); }), wrong);
await answer(1); await page.click("#cxr-check"); await shot("text-done");
let e = await page.evaluate(id => S.course.rd[id], rd.id);
ok(e && e.n === 1 && e.b === rd.q - 1 && e.t === rd.q, "one wrong: the score is kept");
ok(await page.locator(".cxr-why.ok").count() === rd.q - 1 && await page.locator(".cxr-why.bad").count() === 1 && await page.locator(".cxr .g-opt.right").count() === rd.q, "each question says why, with the right answer marked");
await page.locator(".cxr-again").click(); await answer(0); await page.click("#cxr-check");
e = await page.evaluate(id => S.course.rd[id], rd.id); ok(e.n === 2 && e.b === rd.q, "once more, all right: the best stays");
await page.locator(".cxr-again").click(); await answer(2); await page.click("#cxr-check");
e = await page.evaluate(id => S.course.rd[id], rd.id); ok(e.n === 3 && e.b === rd.q, "a worse try doesn't lower it");
await page.click("#cxr-done"); ok((await text()).includes(FR ? `tu mejor: ${rd.q}/${rd.q}` : `best ${rd.q}/${rd.q}`), "the list shows the best");

// ── a recording ──
const ls = await page.evaluate(() => { const t = CXR.texts.find(t => t.k === "listen" && !t.mock && cxrOpen(t)); renderText(t.id); return { id: t.id, q: t.q.length, lines: cxrLines(t).map(l => gsSayText(l[1])) }; });
ok(!(await text()).includes(ls.lines[0]) && !(await text()).includes(ls.lines[1]), "the recording's text is hidden"); await shot("listen");
await page.evaluate(() => { __said = []; }); await page.click("#cxr-play");
await page.waitForFunction(k => __said.length >= k, ls.lines.length, { timeout: 15000 });
ok(JSON.stringify(await page.evaluate(() => __said)) === JSON.stringify(ls.lines), "every line is said, in order");
await page.evaluate(() => { __said = []; }); await page.click("#cxr-play"); await page.evaluate(() => showScreen("course")); await page.waitForTimeout(1200);
ok((await page.evaluate(() => __said.length)) <= 1, "leaving the page stops it");
await page.evaluate(id => renderText(id), ls.id); await page.locator(".cxr-cant").click();
ok((await text()).includes(ls.lines[0]), "can't listen: the text to read"); await answer(0); await page.click("#cxr-check");
ok(await page.evaluate(id => S.course.rd[id] === undefined, ls.id), "read instead of heard: no score kept");
await page.evaluate(id => renderText(id), ls.id); await answer(0); await page.click("#cxr-check");
ok((await text()).includes(ls.lines[0]) && await page.evaluate(id => S.course.rd[id].b, ls.id) === ls.q, "heard: the score is kept and the text shown");
await page.evaluate(() => { __on = false; }); await page.evaluate(id => renderText(id), ls.id);
ok(await page.locator("#cxr-play").count() === 0 && await page.locator(".cxr-cant").count() === 1, "voice off: says so, and gives the text"); await page.evaluate(() => { __on = true; });

// ── the sound pairs ──
const sp = await page.evaluate(() => { __said = []; renderSounds(CXR.sounds[0].id); return CXR.sounds[0].id; });
await page.waitForFunction(() => __said.length === 1);
for (let i = 0; i < 10; i++) {
  if (i === 1) await shot("sounds");
  const r = await page.evaluate(i => { const q = _cxs.list[_cxs.i], j = i < 3 ? 1 - q.k : q.k; document.querySelectorAll(".cxs-two .gs-opt")[j].click(); const b = [...document.querySelectorAll(".cxs-two .gs-opt")]; return b[q.k].classList.contains("right") && (i >= 3 || b[j].classList.contains("wrong")); }, i);
  ok(r, `sound ${i + 1}: the right one marked`);
  if (i === 1) { await shot("sounds-miss"); ok(await wide(), "a sound pair fits the phone"); }
  await page.click("#cxs-next");
}
ok(JSON.stringify(await page.evaluate(id => { const { n, b, t } = S.course.rd[id]; return [n, b, t]; }, sp)) === "[1,7,10]", "a round of ten: seven right, kept");
for (const id of await page.evaluate(() => CXR.sounds.map(s => s.id))) { await page.evaluate(id => renderSounds(id), id); ok(await wide(), `${id} fits the phone`); }
for (const id of await page.evaluate(() => CXR.texts.map(s => s.id))) { await page.evaluate(id => { renderText(id); _cxr.sel = _cxr.sel.map(() => 0); _cxr.done = true; cxrDraw(); }, id); ok(await wide(), `${id} fits the phone`); }
ok(await page.evaluate(() => __rest()) === before, "lessons, reviews, words, verbs, plan: not a thing moved");
ok(await page.evaluate(id => { const T = S.course.td || {}, k = Object.keys(T); return k.length === 1 && k[0] === studyToday() && T[k[0]] === id + "|1" && S.course.dd.text === 1 && JSON.stringify(S.course.dq) === '{"text:":1}'; }, rd.id), "the day's first new text is the day's big exercise, once: nothing after it adds to it");

// ── the logs: both name what was done ──
ok(await page.evaluate(id => { const u = buildUsageReport(), l = buildLearningReport(); return u.includes(`${id} 7/10`) && l.includes(`${CXR.sndId[id].title} 7/10`) && /Texts with questions, best score — /.test(l); }, sp), "the usage report and the learning log both have the round");
ok(await page.evaluate(() => { const k = S.course.rd; delete S.course.rd; const l = buildLearningReport(); S.course.rd = k; return !/Texts with questions/.test(l); }), "nothing done: no line about it");

// ── 💡 Words of the text: only the ones not learnt yet ──
const G = await page.evaluate(() => {
  const keep = JSON.stringify(S.words), t0 = CXR.texts.filter(t => !t.mock && t.gloss), words = () => { const d = document.querySelector(".cxr-gloss"); return d ? [...d.querySelectorAll("b")].map(b => b.textContent) : null; };
  const { by } = cxrCards(), cardOf = g => (by.get(cxrWordKey(formOf(g[0]))) || []).filter(c => !isAnkiDeck(c.deckId));
  const sure = g => cardOf(g).length === 1 && !g[2] && !/^\(?(here|aquí)\b/i.test(g[1]);
  const t = t0.find(t => t.k === "read" && t.gloss.filter(sure).length >= 2 && t.gloss.some(g => !sure(g) && !cardOf(g).length)), out = { all: t.gloss.map(g => g[0]), none: t.gloss.filter(g => !cardOf(g).length).map(g => g[0]) };
  S.words = {}; const see = () => { renderText(t.id); return words(); };
  out.fresh = see();
  const g = t.gloss.find(sure), c = cardOf(g)[0], st = n => { const ws = getWS(c.deckId, c.idx); ws.st = n; return see(); };
  out.word = g[0]; out.st = [0, 1, 2, 7].map(st); out.back = st(1);
  // every card of it learnt: only what has no card is left; a text whose words are all learnt has no such line
  t.gloss.forEach(g => cardOf(g).forEach(c => { getWS(c.deckId, c.idx).st = 4; })); out.left = see();
  const real = t.gloss; t.gloss = real.filter(sure); out.gone = see(); t.gloss = real;
  // a word that means something else here than on its card always shows
  const o = t0.concat(CXR.texts.filter(t => t.mock && t.gloss)).flatMap(t => t.gloss).filter(g => g[2] === "other"); out.other = o.length;
  o.forEach(g => (by.get(cxrWordKey(formOf(g[0]))) || []).forEach(c => { getWS(c.deckId, c.idx).st = 7; })); out.hid = o.filter(cxrGlossLearnt).map(g => g[0]);
  // looking a text up writes nothing
  S.words = {}; t0.forEach(t => cxrGlossHtml(t)); out.wrote = Object.keys(S.words).length;
  S.words = JSON.parse(keep); return out;
});
const Gs = JSON.stringify(G), without = G.all.filter(x => x !== G.word).join();
ok(G.fresh.join() === G.all.join(), "nothing learnt: every word of the text is explained " + Gs);
ok(G.st[0].join() === G.all.join() && G.st[1].join() === G.all.join(), "met today: still explained " + Gs);
ok(G.st[2].join() === without && G.st[3].join() === without, "past its first day: no longer listed, the others stay " + Gs);
ok(G.back.join() === G.all.join(), "missed back to the start: explained again " + Gs);
ok(G.none.every(x => G.left.includes(x)) && G.left.length < G.all.length, "a word without a card stays " + Gs);
ok(G.gone === null, "all learnt: no “Words of the text” at all " + Gs);
ok(G.other >= 5 && !G.hid.length, "a word with another meaning here than on its card always shows " + Gs);
ok(G.wrote === 0, "looking writes nothing into the words " + Gs);
// …and every word of every text, against its cards found the plain way (written the same, capitals and "!" apart)
const A = await page.evaluate(() => {
  const keep = JSON.stringify(S.words), out = { words: 0, cards: 0, always: 0, hidFresh: [], hidToday: [], kept: [], hidAlways: [] }, flat = s => s.toLowerCase().replace(/[!?.…]/g, "").trim(), of = new Map();
  ALL_GROUPS.forEach(g => g.decks.forEach(d => d.words.forEach((w, i) => { const k = flat(gameForm(w)); if (!of.has(k)) of.set(k, []); of.get(k).push({ k: d.id + "_" + i, id: d.id, anki: isAnkiDeck(d.id), form: cxrFormCard(d.id) }); })));
  const learn = (c, on) => { S.words[c.k] = c.anki ? { st: 0, anki: { phase: on ? "review" : "learning" } } : { st: on ? 2 : 1 }; };
  CXR.texts.flatMap(t => t.gloss || []).forEach(g => {
    out.words++; const mine = of.get(flat(g[0])) || [], name = g[0] + " = " + g[1]; S.words = {}; if (cxrGlossLearnt(g)) out.hidFresh.push(name);
    mine.forEach(c => learn(c, false)); if (cxrGlossLearnt(g)) out.hidToday.push(name);
    if (g[2] || /^\(?(here|aquí)[^\w]/i.test(g[1])) { out.always++; mine.forEach(c => learn(c, true)); if (cxrGlossLearnt(g)) out.hidAlways.push(name); return; }
    const own = mine.filter(c => !c.form); if (mine.length) out.cards++;
    (own.length ? own : mine).forEach(c => { S.words = {}; learn(c, true); if (!cxrGlossLearnt(g)) out.kept.push(name + " (" + c.k + ")"); });   // any one of its cards, alone
  });
  S.words = JSON.parse(keep); return out;
});
ok(A.words > 400 && A.cards > 150 && !A.hidFresh.length && !A.hidToday.length, "every text: nothing hidden that isn't learnt " + JSON.stringify(A));
ok(!A.kept.length, "every text: a learnt word is gone, whichever deck taught it " + JSON.stringify(A.kept));
ok(A.always > 8 && !A.hidAlways.length, "every text: (here) …, aquí: … and “other” always show " + JSON.stringify(A.hidAlways));

// ── the mocks ──
const M = await page.evaluate(() => {
  const today = studyToday(), out = {};
  S.course.mock = { open: {}, hist: {} };
  let s = cxMockState(today); out.st = s.st;
  const key = s.m || "2026-11-b";
  S.course.mock.open[key] = today; S.course.mock.hist[key] = { d: today, r: 15, n: 20, by: today, st: { 0: [15, 20] }, pr: [4, 6], miss: [] };
  s = cxMockState(today); out.old = [s.st, cxrMockDue()]; renderExam(); out.oldHtml = document.querySelectorAll('[onclick="renderMockRead()"]').length;
  const h = JSON.stringify(S.course.mock.hist);
  S.course.mock.hist[key].t = 1; out.key = key; out.h = h;
  out.kinds = cxrMockKinds();
  renderExam(); out.newHtml = document.querySelectorAll('[onclick="renderMockRead()"]').length;
  out.today = cxMockTodayHtml();
  return out;
});
ok(M.old[0] === "done" && M.old[1] === null && M.oldHtml === 0, `a mock done before this never asks a text (${JSON.stringify(M.old)})`);
ok(M.newHtml === 1 && /tc-mock/.test(M.today), "one done from now on does: on the Exam page and in Today"); await shot("exam");
if (FR) ok(await page.evaluate(() => { __on = false; const k = cxrMockDue().k; __on = true; return k + cxrMockDue().k; }) === "readlisten", "the voice off: the reading first, the recording waits");
const used = [];
for (const k of M.kinds) {
  await page.locator('[onclick="renderMockRead()"]').count() && await page.click('[onclick="renderMockRead()"]');
  const t = await page.evaluate(() => ({ id: _cxr.t.id, k: _cxr.t.k, mock: !!_cxr.t.mock, m: _cxr.m }));
  used.push(t.id); ok(t.k === k && t.m === M.key, `the mock's ${k} (${t.id})`);
  ok(await page.locator(".cxr-gloss, .cxr-cant").count() === 0, "no word help in a mock"); if (k === "read") await shot("mock-read");
  await answer(1); await page.click("#cxr-check");
  const got = await page.evaluate(([m, k]) => S.course.rd[`m:${m}:${k}`], [M.key, k]); ok(got && got.r === got.t - 1, "its score is kept beside the mock");
  await page.click("#cxr-done");
}
ok(await page.evaluate(() => cxrMockDue()) === null && await page.locator('[onclick="renderMockRead()"]').count() === 0, "done: nothing more to ask"); await shot("exam-done");
ok(await page.evaluate(([k, h]) => { const x = JSON.parse(JSON.stringify(S.course.mock.hist)); delete x[k].t; return JSON.stringify(x) === h; }, [M.key, M.h]), "the mock's own result is as it was");
// the runner itself: a mock taken now carries the mark
ok(await page.evaluate(FR => { S.course.mock = { open: {}, hist: {} }; const r = cxMockResult([{ stage: 0, k: "type", ok: true, first: true }], { ls: [{ id: "x", r: 3, t: 5, h: 2, sel: [0, 0, 0, 1, 1] }] }); return FR ? r.t === 1 && cxrMockKinds(r).join() === "read" : r.t === undefined && !cxrMockKinds(r).length && cxrMockDue() === null; }, FR), "a mock taken now: its listening is in the mark; in French the reading still follows, in German nothing");
// twelve mocks more: a text every time, never the same twice while a new one is left
const many = await page.evaluate(() => { S.course.rd = {}; CX.sections.forEach(s => { S.course.sec[s.id] = { st: 3, at: studyToday() }; (s.verb || []).forEach(v => { S.verb.sh[v] = 100; }); }); const out = {}; cxrMockKinds().forEach(k => { out[k] = []; for (let i = 0; i < 20; i++) { const t = cxrMockPick(k); out[k].push([t.id, t.mock ? 1 : 0]); S.course.rd[t.id] = { n: 1, b: 1, t: 5, d: addDays("2027-01-01", i) }; } }); return [out, CXR.texts.filter(t => t.mock).length]; });
for (const [k, l] of Object.entries(many[0])) { const total = await page.evaluate(k => CXR.texts.filter(t => t.k === k).length, k); ok(new Set(l.slice(0, Math.min(20, total)).map(x => x[0])).size === Math.min(20, total), `${k}: twenty mocks, no text twice while a new one is left`); }

// ── two devices ──
ok(await page.evaluate(() => { const a = JSON.parse(JSON.stringify(S)), b = JSON.parse(JSON.stringify(S)); a.course.rd = { x: { n: 2, b: 3, t: 5, d: "2027-01-02" } }; b.course.rd = { x: { n: 1, b: 4, t: 5, d: "2027-01-05" }, y: { n: 1, b: 2, t: 4, d: "2027-01-01" } };
  const f = typeof syncMerge === "function" ? syncMerge : mergeStates, r = f(a, b); const s = r.S || r.state || r; return JSON.stringify(s.course.rd.x) === JSON.stringify({ n: 2, b: 4, t: 5, d: "2027-01-05" }) && !!s.course.rd.y; }).catch(e => String(e)) === true, "two devices: the best of both");
await browser.close();
ok(!errors.length, "no page error: " + errors.slice(0, 3).join(" | "));
console.log(`t-read (${app}): ${n} passed, ${bad} failed`);
process.exit(bad ? 1 : 0);
