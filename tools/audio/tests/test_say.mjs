// Hearing German inside the exercises (German app): the whole right
// sentence plays once a question is answered — never before — and every
// revealed word or sentence plays again on a tap (data-tap-say); a
// selection inside a sheet or an answered question's feedback plays its
// recording, or nothing: never the phone's robotic voice.
// The course drill, the sheet quiz, the games' lesson card, Today; the
// principal-part hints shortened while a card asks; the French app the same
// (its Spanish never said).
import fs from "node:fs";
import path from "node:path";
import { launch, BASE, OUT } from "./common.mjs";
import { collectTexts, loadAudioKey, ROOT } from "../lib.mjs";
const B = BASE;
let pass = 0, fail = 0;
const ok = (c, msg, extra = "") => { if (c) { pass++; console.log("  ✓", msg); } else { fail++; console.log("  ✗ FAIL:", msg, extra); } };
const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", deviceScaleFactor: 1 });
const page = await ctx.newPage(); const errs = []; page.on("pageerror", e => errs.push(e.message));
await page.addInitScript(() => { window.__tts = []; speechSynthesis.speak = u => window.__tts.push(u.text); });
await page.goto(`${B}/de/index.html`);
await page.waitForFunction(() => typeof AUDIO !== "undefined" && AUDIO.ready && AUDIO.remote && typeof cxRun === "function", null, { timeout: 20000 });
await page.evaluate(() => { const o = document.getElementById("audio-offer"); if (o) o.remove(); });
await page.evaluate(() => audioDownload(["w", "s"]));
// Every speak() call, in order (the real one still runs: recording or phone voice).
await page.evaluate(() => { window.__said = []; const o = window.speak; window.speak = (t, r, opts) => { window.__said.push(t); return o(t, r, opts); }; MISTAKE_HOLD_MS; });
const said = () => page.evaluate(() => window.__said.slice());
const clear = () => page.evaluate(() => { window.__said = []; });
const taps = sel => page.$$eval(`${sel} [data-tap-say]`, els => els.map(e => e.dataset.tapSay));

console.log("1. a course drill: a pick item");
await page.evaluate(() => {
  showGameScreen();
  const host = document.getElementById("game-screen") || document.body;
  const set = cxSet("d5.6"), item = set.items[0];
  cxRun(host, [{ set: set.id, item, i: 0 }], { mode: "menu", kind: "practice", sec: set.sec, title: "Test" });
});
await page.waitForSelector("#cx-run .gs-opt");
await page.waitForTimeout(400);
ok((await taps("#cx-run")).length === 0, "nothing to tap while the question is asked");
ok((await said()).length === 0, "nothing said before the answer");
const wrong = await page.evaluate(() => { const it = _cx.list[0].item, o = cxSet("d5.6").o; return o.findIndex(x => x !== it.a[0]); });
await page.evaluate(i => cxPick(i), wrong);
await page.waitForTimeout(500);
ok((await said()).includes("Heute habe ich keine Zeit für Sport."), "after a miss: the whole right sentence is said", JSON.stringify(await said()));
const t1 = await taps("#cx-fb");
ok(t1.includes("Heute habe ich keine Zeit für Sport."), "the miss card's answer / sentence plays on a tap", JSON.stringify(t1));
ok(await page.evaluate(() => document.getElementById("cx-fb").hasAttribute("data-say-zone")), "the answered feedback is a selection zone");
await clear();
await page.click("#cx-fb [data-tap-say]");
ok((await said()).length === 1, "a tap says it (once)");
ok(await page.evaluate(() => audioMissCount()) >= 0, "voice log reachable");

console.log("2. a gap typed: nothing before Check; the gap filled in after");
await clear();
await page.evaluate(() => {
  const host = document.getElementById("game-screen") || document.body;
  const set = cxSet("d5.10"), item = set.items[0];
  cxRun(host, [{ set: set.id, item, i: 0 }], { mode: "menu", kind: "practice", sec: set.sec, title: "Test" });
});
await page.waitForSelector("#cx-input");
const item2 = await page.evaluate(() => ({ q: _cx.list[0].item.q, a: _cx.list[0].item.a[0], say: cxSayText(_cx.list[0].item, cxSet("d5.10")) }));
await page.fill("#cx-input", item2.a.slice(0, -1));
await page.waitForTimeout(300);
ok((await said()).length === 0 && (await taps("#cx-run")).length === 0, "typing: nothing said or tappable");
await page.fill("#cx-input", item2.a);
await page.keyboard.press("Enter");
await page.waitForTimeout(500);
ok(!/___/.test(item2.say) && item2.say.includes(item2.a), `the sentence said is whole: «${item2.say}»`);
ok((await said()).includes(item2.say), "right: the sentence is said after Check");
ok((await taps("#cx-fb")).includes(item2.say), "and shown, to tap");
await page.evaluate(() => cxNext());
ok(await page.evaluate(() => !!document.querySelector("#cx-run .gs-result")), "Next goes on (the result)");

console.log("3. the sheet quiz");
await clear();
await page.evaluate(() => {
  const host = document.getElementById("game-screen") || document.body;
  gsOpen(host, "cx.neg1", { mode: "menu" });
  _gs.step = _gs.steps.length; gsQuizStart(); gsRender();
});
await page.waitForSelector("#gs-step");
const q3 = await page.evaluate(() => { const Q = _gs.quiz.list[0].q; return { k: Q.k, say: cxQuizSayText(Q) }; });
ok((await taps("#gs-step")).length === 0, "nothing to tap while asked");
await page.evaluate(() => {
  const q = _gs.quiz, Q = q.list[0].q;
  if (Q.k === "pick" || Q.k === "why") gsQuizPick((Q.a + 1) % Q.o.length);
  else if (Q.k === "type") { document.getElementById("gs-input").value = "xyz"; gsQuizCheck(); }
  else { q.list[0].picked = Q.a.map((_, i) => i).reverse(); gsQuizCheck(); }
});
await page.waitForTimeout(500);
if (q3.say) {
  ok((await said()).includes(q3.say), `a quiz answer says its sentence: «${q3.say}»`);
  ok((await taps("#gs-qfb")).includes(q3.say), "and shows it to tap");
} else ok((await said()).length === 0, `an English quiz question (${q3.k}) says nothing`);

console.log("3b. everything a quiz or a drill says has its recording in the pack");
// Every verb sheet's quiz drawn 6 times (its questions come from your verbs:
// another verb, another person each time), every course sheet's quiz, and
// every course drill item's sentence for each accepted answer.
const gaps = await page.evaluate(() => {
  const out = new Set();
  const chk = t => { if (t && !audioFind(t)) out.add(t); };
  GS_SHEETS.forEach(sh => { for (let i = 0; i < 6; i++) gqSheetQuiz(sh).forEach(Q => chk(cxQuizSayText(Q))); });
  Object.values(CX.sheets).forEach(sh => (sh.quiz || []).forEach(Q => chk(cxQuizSayText(Q))));
  Object.values(CX.sets).forEach(set => cxSayItems(set).forEach(it => cxSayAll(it, set).forEach(chk)));
  return [...out];
});
// The lessons state/waiting.json leaves for a later month may miss theirs; anything else is a gap.
const waits = JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "audio", "state", "waiting.json"), "utf8")).de || [];
const audioKey = loadAudioKey();
const later = new Set(collectTexts("de").filter(t => waits.includes(t.deck)).map(t => t.key));
const holes = gaps.filter(t => !later.has(audioKey(t)));
ok(holes.length === 0, `nothing said without a recording (${holes.length}), but for the lessons left for a later month (${gaps.length - holes.length})`, holes.slice(0, 8).join(" | "));

console.log("4. a sheet: examples, table sentences, a selection");
await clear();
await page.evaluate(() => { const host = document.getElementById("game-screen") || document.body; gsOpen(host, "cx.neg1", { mode: "menu" }); _gs.step = _gs.steps.findIndex(s => s.id === "table"); gsRender(); });
const cells = await taps("#gs-step");
ok(cells.includes("Heute arbeite ich nicht."), "a German sentence in a table cell plays on a tap", JSON.stringify(cells.slice(0, 3)));
ok(await page.evaluate(() => document.getElementById("gs-step").hasAttribute("data-say-zone")), "a sheet's reading is a selection zone");
const misses0 = await page.evaluate(() => audioMissCount());
await page.evaluate(() => {
  window.__tts = []; window.__clips = [];
  const o = _audioPlayEntry; window._audioPlayEntry = (...a) => { __clips.push(AUDIO.lastText); return o(...a); };
  document.getElementById("gs-step").insertAdjacentHTML("beforeend", '<p id="sel-en">Every regular verb works the same way here.</p><p id="sel-de">Heute arbeite ich nicht.</p>');
});
const heard = (p = page) => p.evaluate(() => ({ tts: __tts.slice(), clips: __clips.slice() }));
const select = async (id, p = page) => {
  await p.evaluate(id => { __tts = []; __clips = []; const r = document.createRange(); r.selectNodeContents(document.getElementById(id)); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }, id);
  await p.waitForTimeout(1100);
  const h = await heard(p);
  await p.evaluate(() => getSelection().removeAllRanges());
  return h;
};
await clear();
let h = await select("sel-en");
ok((await said()).length === 1 && !h.tts.length && !h.clips.length, "random text selected: silent, no robotic voice", JSON.stringify(h));
ok(await page.evaluate(() => audioMissCount()) === misses0, "and isn't noted in the voice log");
h = await select("sel-de");
ok(!h.tts.length && h.clips.length === 1 && h.clips[0] === "Heute arbeite ich nicht.", "a selection with a recording plays it, once", JSON.stringify(h));
const before = await page.evaluate(() => { speak("Heute arbeite ich nicht."); return [AUDIO.seq, _speakTok]; });
await select("sel-en");
ok(JSON.stringify(await page.evaluate(() => [AUDIO.seq, _speakTok])) === JSON.stringify(before), "random text selected: what is playing plays on");
// The voice log: a phrase the app marks as playable, with no recording, is a gap; nothing else is.
const gapsOf = () => page.evaluate(() => _audioOpenMisses().map(e => e.t).filter(t => /Zebra/.test(t)));
await page.evaluate(() => document.getElementById("gs-step").insertAdjacentHTML("beforeend",
  `<p id="g-plain">Das Zebra steht einfach so im Text.</p><p id="g-en">The Zebra rule: the verb comes second.</p>
   <p id="g-tap"><span${sayTapAttrs("Das Zebra lacht heute.")}>Das <b id="g-part">Zebra</b> lacht heute.</span></p>
   <div id="g-ex"><button data-say="Ein Zebra kauft Brot.">🔊</button><span id="g-exde">Ein <b id="g-expart">Zebra</b> kauft Brot.</span><i>A Zebra buys bread.</i></div>`));
for (const id of ["g-plain", "g-en", "g-expart"]) { h = await select(id); ok(!h.tts.length && (await gapsOf()).length === 0, `${id}: silent, and not logged`, JSON.stringify(await gapsOf())); }
h = await select("g-part");
ok(!h.tts.length && JSON.stringify(await gapsOf()) === '["Das Zebra lacht heute."]', "a tap-to-hear sentence without a recording: silent, and logged whole", JSON.stringify(await gapsOf()));
await page.waitForTimeout(3000);                       // (the same words again are ignored for 4 s)
await select("g-part");
ok((await gapsOf()).length === 1, "selected again: still one entry");
await page.evaluate(() => { SOUND.tts = false; });
await select("g-exde");
ok((await gapsOf()).length === 1, "reading aloud switched off: nothing logged");
await page.evaluate(() => { SOUND.tts = true; });
await page.waitForTimeout(3000);
h = await select("g-ex");
ok(!h.tts.length && (await gapsOf()).includes("Ein Zebra kauft Brot.") && (await gapsOf()).length === 2, "a 🔊 example selected with its translation: silent, only its German logged", JSON.stringify(await gapsOf()));
ok(await page.evaluate(() => audioMissCount()) === misses0 + 2, "nothing else went into the log");
// The clip can't be played: a selection stays silent, anything else has the phone's voice.
await page.evaluate(() => { window.__bytes = _audioShardBytes; window._audioShardBytes = () => Promise.reject(new Error("gone")); });
h = await select("sel-de");
ok(h.clips.length === 1 && !h.tts.length, "its recording fails: still no robotic voice", JSON.stringify(h));
await page.evaluate(() => { __tts = []; speak("Heute arbeite ich nicht."); });
await page.waitForTimeout(200);
ok((await heard()).tts.length === 1, "(an answer whose recording fails still has the phone's voice)");
await page.evaluate(() => { window._audioShardBytes = window.__bytes; });

console.log("4b. no voice pack on the device: a real mouse, both apps");
for (const [app, text] of [["de", "Heute arbeite ich nicht."], ["fr", "Je mange du pain."]]) {
  const np = await ctx.browser().newContext({ viewport: { width: 700, height: 844 }, serviceWorkers: "block" });
  const p = await np.newPage(); p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript(() => { window.__tts = []; window.__clips = []; speechSynthesis.speak = u => window.__tts.push(u.text); });
  await p.goto(`${B}/${app}/index.html`);
  await p.waitForFunction(() => typeof AUDIO !== "undefined" && AUDIO.ready && window._sayTapOn, null, { timeout: 20000 });
  await p.evaluate(t => { document.body.insertAdjacentHTML("beforeend", `<div style="position:fixed;inset:0;z-index:99999;background:#fff;color:#000;padding:40px;font-size:24px"${sayZoneAttr()}><p><span id="plain">${t}</span></p><p><span id="tap"${sayTapAttrs(t)}>${t}</span></p></div>`); }, text);
  const drag = async id => {
    const b = await p.locator("#" + id).boundingBox(), y = b.y + b.height / 2;
    await p.evaluate(() => { __tts = []; });
    await p.mouse.move(b.x + 2, y); await p.mouse.down(); await p.mouse.move(b.x + b.width * 0.7, y, { steps: 8 }); await p.mouse.up();
    await p.waitForTimeout(1100);
    return { sel: await p.evaluate(() => String(getSelection())), tts: (await heard(p)).tts };
  };
  for (const id of ["plain", "tap"]) { const d = await drag(id); ok(d.sel.length > 5 && !d.tts.length && await p.evaluate(() => audioMissCount()) === 0, `${app}: dragging over ${id === "tap" ? "a tap-to-hear sentence" : "a sentence"} is silent, nothing logged (no pack: nothing to compare with)`, JSON.stringify(d)); }
  await p.mouse.click(690, 800); await p.evaluate(() => { __tts = []; });
  await p.click("#tap"); await p.waitForTimeout(200);
  ok((await heard(p)).tts.length === 1, `${app}: a plain tap still says it`);
  await np.close();
}

console.log("5. the games' lesson card, Today's hint");
const lesson = await page.evaluate(() => { const w = ALL_GROUPS[0].decks[0].words.find(x => (x.examples || []).length); return { html: wordLessonHtml(w), form: gameForm(w), ex: w.examples[0].de }; });
ok(lesson.html.includes(`data-tap-say="${lesson.form}"`) || lesson.html.includes("data-tap-say="), "the word on a miss card plays on a tap");
ok(lesson.html.includes("data-tap-say") && lesson.html.split("data-tap-say").length === 3, "the word and its example both");
const hint = await page.evaluate(() => { let w = null; ALL_GROUPS.forEach(g => g.decks.forEach(d => d.words.forEach(x => { if (x.de === "trennen") w = x; }))); return w ? { full: w.hint, ask: askHintText(w), lesson: wordLessonHtml(w) } : null; });
ok(hint && !/trennte|getrennt/.test(hint.ask), `principal parts hidden while asked (${hint && hint.ask})`);
ok(hint && hint.lesson.includes(hint.full), "the lesson card after a miss shows the whole hint");
ok(hint && /trennte/.test(hint.full), "the deck's hint itself is unchanged");
await page.evaluate(() => { window.__said = []; document.body.insertAdjacentHTML("beforeend", `<div id="tt" style="position:fixed;top:0;left:0;z-index:99999;background:#fff;padding:20px"><div id="tt-card"><span${sayTapAttrs("der Vater")}>der Vater</span></div></div>`); });
let moved = false;
await page.evaluate(() => document.getElementById("tt-card").addEventListener("click", () => { window.__moved = true; }));
await page.click("#tt [data-tap-say]");
moved = await page.evaluate(() => !!window.__moved);
ok((await said()).includes("der Vater") && !moved, "a tap says it and never also moves a game on");
console.log("5b. a conversation put in order: its lines, one after another");
await clear();
await page.evaluate(() => { const t = document.getElementById("tt"); if (t) t.remove(); });
const conv = await page.evaluate(() => {
  const host = document.getElementById("game-screen") || document.body;
  const set = cxSet("dresp.o"), item = set.items[0];
  cxRun(host, [{ set: set.id, item, i: 0 }], { mode: "menu", kind: "practice", sec: set.sec, title: "Test" });
  return item.a.slice();
});
await page.waitForSelector("#cx-bank .gs-tok");
for (let j = 0; j < conv.length; j++) await page.evaluate(j => { const c = _cx.list[0]; const bi = c.bank.findIndex(b => b.i === j); document.querySelector(`#cx-bank [data-b="${bi}"]`).click(); }, j);
ok((await said()).length === 0, "nothing said while the lines are put in order");
await page.evaluate(() => cxCheckCur());
await page.waitForFunction(n => window.__said.length >= n, conv.length, { timeout: 20000 }).catch(() => {});
ok(JSON.stringify(await said()) === JSON.stringify(conv), "after Check: every line, in order", JSON.stringify(await said()));
ok(await page.evaluate(lines => lines.every(l => audioFind(l)), conv), "every line has its recording");
await page.evaluate(() => { try { cxNext(); } catch (e) {} speakStop(); });

console.log("5c. Type Rush, Timer and True/False say the word once answered");
for (const id of ["typerush", "timer", "truefalse"]) {
  const gp = await ctx.newPage(); gp.on("pageerror", e => errs.push(e.message));
  await gp.addInitScript(() => { speechSynthesis.speak = u => {}; });
  await gp.goto(`${B}/de/index.html`);
  await gp.waitForFunction(() => typeof AUDIO !== "undefined" && AUDIO.ready && typeof launchGame === "function", null, { timeout: 20000 });
  await gp.evaluate(() => { const o = document.getElementById("audio-offer"); if (o) o.remove(); });
  await gp.evaluate(() => audioDownload(["w", "s"]));
  await gp.evaluate(() => {
    window.__said = []; const o = window.speak; window.speak = (t, r, opts) => { window.__said.push(t); return o(t, r, opts); };
    window.__pool = ALL_GROUPS[0].decks.flatMap(d => d.words.map((w, i) => ({ ...w, deckId: d.id, deckName: d.name, idx: i, anki: false })));
    window.__pool.forEach(w => { const ws = getWS(w.deckId, w.idx); ws.st = 3; ws.correct = 3; });
  });
  await gp.evaluate(id => launchGame(id, { pool: window.__pool, size: "full" }), id);
  const ready = id === "truefalse" ? "#game-screen .tf-card" : "#game-screen input:not([disabled])";
  for (let i = 0; i < 10 && !(await gp.$(ready)); i++) {
    await gp.evaluate(() => { const go = [...document.querySelectorAll("#game-screen .g-big-btn")].find(x => /let.?s go|start|play/i.test(x.textContent)); if (go) go.click(); });
    await gp.waitForTimeout(300);
  }
  await gp.waitForTimeout(300);
  await gp.evaluate(() => { window.__said = []; });
  if (id === "truefalse") {
    ok((await gp.evaluate(() => window.__said.length)) === 0, "truefalse: nothing said while a pair is judged");
    // press left, right, … until one is wrong (a right swipe says nothing)
    for (let k = 0; k < 8; k++) {
      const n = await gp.evaluate(() => window.__said.length);
      if (n) break;
      await gp.keyboard.press(k % 2 ? "ArrowRight" : "ArrowLeft");
      await gp.waitForTimeout(500);
      if (await gp.evaluate(() => window.__said.length)) break;
      await gp.evaluate(() => { const c = [...document.querySelectorAll("#game-screen button")].find(x => /continue/i.test(x.textContent)); if (c) c.click(); });
    }
  } else {
    await gp.fill("#game-screen input", "xq");
    await gp.keyboard.press("Enter");
    await gp.waitForTimeout(500);
  }
  const s = await gp.evaluate(() => window.__said.slice());
  ok(s.length === 1 && (await gp.evaluate(t => !!audioFind(t), s[0])), `${id}: a miss says the right word (recorded)`, JSON.stringify(s));
  await gp.close();
}
console.log("5d. Word Rain says the word when it's caught, and when it's missed");
{
  const gp = await ctx.newPage(); gp.on("pageerror", e => errs.push(e.message));
  await gp.addInitScript(() => { speechSynthesis.speak = u => {}; });
  await gp.goto(`${B}/de/index.html`);
  await gp.waitForFunction(() => typeof AUDIO !== "undefined" && AUDIO.ready && typeof launchGame === "function", null, { timeout: 20000 });
  await gp.evaluate(() => { const o = document.getElementById("audio-offer"); if (o) o.remove(); });
  await gp.evaluate(() => audioDownload(["w", "s"]));
  await gp.evaluate(() => {
    window.__said = []; const o = window.speak; window.speak = (t, r, opts) => { window.__said.push(t); return o(t, r, opts); };
    const pool = ALL_GROUPS[0].decks.flatMap(d => d.words.map((w, i) => ({ ...w, deckId: d.id, deckName: d.name, idx: i, anki: false })));
    pool.forEach(w => { const ws = getWS(w.deckId, w.idx); ws.st = 3; ws.correct = 3; });
    // the drop that is right: the one whose word has the prompt's meaning
    window.__drop = right => { const p = document.getElementById("r-prompt").textContent; return [...document.querySelectorAll(".r-drop:not(.burst):not(.fade)")].find(e => pool.some(w => gameForm(w) === e.textContent && p.includes(gamePrompt(w))) === right); };
    window.__tap = right => { const e = window.__drop(right); if (!e) return null; const t = e.textContent; e.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true })); return t; };
    launchGame("rain", { pool, size: "full", rank: 0, twist: "" });
  });
  for (let i = 0; i < 20 && !(await gp.$(".r-drop")); i++) {
    await gp.evaluate(() => { const go = [...document.querySelectorAll("#game-screen .g-big-btn")].find(x => /let.?s go|start|play/i.test(x.textContent)); if (go) go.click(); });
    await gp.waitForTimeout(300);
  }
  await gp.waitForTimeout(4000);                       // the countdown, if any: a wave is falling
  ok((await gp.evaluate(() => window.__said.length)) === 0, "rain: nothing said while the words fall", JSON.stringify(await gp.evaluate(() => window.__said)));
  const caught = [];
  for (let k = 0; k < 3; k++) { caught.push(await gp.evaluate(() => window.__tap(true))); await gp.waitForTimeout(1000); }
  const s = await gp.evaluate(() => window.__said.slice());
  ok(caught.every(Boolean) && JSON.stringify(s) === JSON.stringify(caught), "rain: each caught word is said, once", JSON.stringify({ caught, s }));
  ok(await gp.evaluate(l => l.every(t => audioFind(t)), s), "rain: each has its recording");
  await gp.evaluate(() => { window.__said = []; window.__tap(false); });
  await gp.waitForTimeout(1800);
  ok((await gp.evaluate(() => window.__said.length)) === 1, "rain: a miss says the right word, once", JSON.stringify(await gp.evaluate(() => window.__said)));
  ok(!(await gp.evaluate(() => (S.voiceLog && S.voiceLog.quiet || []).some(q => /^Word Rain/.test(q.t)))), "rain: never in the voice log's places that said nothing");
  await gp.close();
}
ok(errs.length === 0, "no page errors (German)", errs.join(" | "));

console.log("6. the French app: tap / select to hear its French, never its Spanish (PLAN-FR Session 2)");
const fr = await ctx.newPage(); const ferrs = []; fr.on("pageerror", e => ferrs.push(e.message));
await fr.goto(`${B}/fr/index.html`);
await fr.waitForFunction(() => typeof wordLessonHtml === "function" && typeof ALL_GROUPS !== "undefined", null, { timeout: 20000 });
const frR = await fr.evaluate(() => { const w = ALL_GROUPS[0].decks[0].words[0]; return { html: wordLessonHtml(w) + sayTapAttrs("bonjour") + sayZoneAttr(), hint: askHintText({ fr: "manger", en: "comer", hint: "verbe · a mangé" }), sel: [saySelectionOk("je mange"), saySelectionOk("¿Qué comes?")] }; });
ok(/data-tap-say/.test(frR.html) && /data-say-zone/.test(frR.html), "tap-to-hear in the French app", frR.html.slice(0, 200));
ok(frR.sel[0] === true && frR.sel[1] === false, "a French selection is said, a Spanish one isn't", JSON.stringify(frR.sel));
ok(!/mangé/.test(frR.hint), "the French hint hides the asked verb's forms", frR.hint);
ok(ferrs.length === 0, "no page errors (French)", ferrs.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
