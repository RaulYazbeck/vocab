// The ⚑ flag: appears after a recording, hides for the phone voice, note dialog, Settings copy/clear —
// and the word edits copied along with the voice log.
// (Syncing the log between devices: tools/sync/sim-two-devices.mjs voice.)
import fs from "node:fs";
import { launch, BASE, OUT } from "./common.mjs";
const S = OUT, B = BASE;
let pass = 0, fail = 0;
const ok = (c, msg, extra = "") => { if (c) { pass++; console.log("  ✓", msg); } else { fail++; console.log("  ✗ FAIL:", msg, extra); } };
const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", deviceScaleFactor: 2 });
await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: B });
const page = await ctx.newPage(); const errs = []; page.on("pageerror", e => errs.push(e.message));
await page.addInitScript(() => {
  window.__toasts = []; window.__tts = []; speechSynthesis.speak = u => window.__tts.push(u.text);
  new MutationObserver(() => { const t = document.querySelector("#celebrate-toast .ct-title"); if (t && !window.__toasts.includes(t.textContent)) window.__toasts.push(t.textContent); }).observe(document, { childList: true, subtree: true });
});
await page.goto(`${B}/de/index.html`);
await page.waitForFunction(() => typeof AUDIO !== "undefined" && AUDIO.ready && AUDIO.remote, null, { timeout: 20000 });
await page.evaluate(() => { const o = document.getElementById("audio-offer"); if (o) o.remove(); });
await page.evaluate(() => audioDownload(["w", "s"]));
const on = () => page.evaluate(() => { const b = document.getElementById("audio-flag"); return !!b && b.classList.contains("on"); });
const playAndWait = t => page.evaluate(t => new Promise(res => { const el = _audioEl(); const h = () => { el.removeEventListener("playing", h); res(true); }; el.addEventListener("playing", h); speak(t); setTimeout(() => res(false), 3000); }), t);

console.log("1. the ⚑ appears only after a recording");
ok(!(await on()), "hidden before anything plays");
ok(await playAndWait("der Vater"), "a recording plays");
await page.waitForTimeout(150);
ok(await on(), "⚑ shows while/after it plays");
const box = await page.evaluate(() => { const r = document.getElementById("audio-flag").getBoundingClientRect(); return { x: r.x, w: r.width, h: r.height, right: innerWidth - r.right }; });
ok(box.w <= 30 && box.h <= 42 && Math.abs(box.right) < 1, `small and on the right edge (${Math.round(box.w)}×${Math.round(box.h)} px)`);
await page.screenshot({ path: `${S}/flag-button.png` });
await page.evaluate(() => speak("Ein Satz, den es im Paket nicht gibt, zum Testen."));
await page.waitForTimeout(100);
ok(!(await on()), "hides at once when the next thing uses the phone voice");
ok(await playAndWait("die Straße"), "another recording plays");
await page.waitForTimeout(150);
ok(await on() && await page.evaluate(() => document.getElementById("audio-flag").dataset.text) === "die Straße", "⚑ points at the phrase just heard");
await page.waitForFunction(() => _audioEl().ended, null, { timeout: 10000 });
await page.waitForTimeout(5600);
ok(!(await on()), "fades away ~5 s after the recording ends");

console.log("2. flagging with a note");
await playAndWait("je … desto"); await page.waitForTimeout(150);
await page.click("#audio-flag");
ok(await page.isVisible("#audio-flag-sheet"), "tap opens the small dialog");
ok((await page.textContent("#audio-flag-sheet .af-phrase")).includes("je … desto"), "it shows the phrase");
await page.screenshot({ path: `${S}/flag-sheet.png` });
await page.click("#af-play"); await page.waitForTimeout(200);
ok(!(await on()), "▶ replays without the ⚑ popping up over the dialog");
await page.fill("#af-note", "still a bit French");
await page.click("#af-yes");
ok(!(await page.isVisible("#audio-flag-sheet")), "dialog closes");
ok((await page.evaluate(() => window.__toasts)).includes("Flagged"), "'Flagged' toast");
ok(await page.evaluate(() => audioFlagCount()) === 1, "1 flag stored");
await playAndWait("der Vater"); await page.waitForTimeout(150); await page.click("#audio-flag");
await page.click("#af-yes");                                         // no note: optional
await playAndWait("je … desto"); await page.waitForTimeout(150); await page.click("#audio-flag");
ok(await page.inputValue("#af-note") === "still a bit French" && (await page.textContent("#af-yes")) === "Update", "flagging again shows the old note (Update)");
await page.fill("#af-note", "French je | and cut");
await page.keyboard.press("Enter");
ok(await page.evaluate(() => audioFlagCount()) === 2, "Enter saves; same phrase is updated, not duplicated (2 flags)");
await playAndWait("die Straße"); await page.waitForTimeout(150); await page.click("#audio-flag");
await page.keyboard.press("Escape");
ok(!(await page.isVisible("#audio-flag-sheet")) && await page.evaluate(() => audioFlagCount()) === 2, "Escape cancels, nothing stored");
await page.reload(); await page.waitForFunction(() => typeof AUDIO !== "undefined" && AUDIO.ready);
ok(await page.evaluate(() => audioFlagCount()) === 2, "flags survive a restart");

console.log("3. Settings → Account → For developers");
await page.evaluate(() => { const o = document.getElementById("audio-offer"); if (o) o.remove(); openSettings("account"); const d = document.querySelector(".set-dev"); if (d) d.open = true; });
await page.waitForTimeout(400);
const rows = await page.$$eval(".settings-item .set-label", els => els.map(e => e.textContent));
const logRows = rows.filter(t => /voice log|flagged|without a recording/i.test(t));
ok(logRows.length === 1 && logRows[0] === "Copy voice log · 3", "one row: Copy voice log · 3 (2 flagged + 1 without a recording)", JSON.stringify(logRows));
await page.screenshot({ path: `${S}/flag-settings.png`, fullPage: false });
await page.click("text=Copy voice log · 3"); await page.waitForTimeout(300);
const clip = await page.evaluate(() => navigator.clipboard.readText());
console.log("   copied:\n" + clip.split("\n").map(l => "     " + l).join("\n"));
// (flags in the order last flagged: je … desto was flagged again after der Vater)
ok(/^Voice log \(German, pack [0-9a-f]+\):\nFlagged recordings:\nder Vater\nje … desto \| French je \/ and cut\nPhrases without a recording:\nEin Satz, den es im Paket nicht gibt, zum Testen\.$/.test(clip), "both lists in one copy");
ok(await page.evaluate(() => audioFlagCount() + audioMissCount()) === 0, "copying empties the log");
const rowsAfter = (await page.$$eval(".settings-item .set-label", els => els.map(e => e.textContent))).filter(t => /voice log/i.test(t));
ok(rowsAfter.length === 1 && rowsAfter[0] === "Copy the last voice log again", "the log empty: the row offers the last copy again", JSON.stringify(rowsAfter));
await page.evaluate(() => navigator.clipboard.writeText("something else"));
await page.evaluate(() => { const d = document.querySelector(".set-dev"); if (d) d.open = true; });
await page.click("text=Copy the last voice log again"); await page.waitForTimeout(300);
ok(await page.evaluate(() => navigator.clipboard.readText()) === clip, "…which copies exactly the same list again");
// a phrase noted without a recording that this device's pack has (another
// device on an older pack noted it): kept in the log, but not listed
await page.evaluate(() => audioNoteMiss("der Vater"));
ok(await page.evaluate(() => audioMissCount() === 0 && S.voiceLog.misses.length === 1), "a phrase this pack has recorded isn't listed as missing");
ok(await page.evaluate(() => localStorage.getItem(AUDIO_FLAGS) === null && localStorage.getItem(AUDIO_MISS) === null), "the log lives in the synced state, not the old per-device keys");

console.log("4. places where an answer said nothing");
const quiet = () => page.evaluate(() => (S.voiceLog.quiet || []).map(q => ({ t: q.t, n: q.ids.length, ex: q.ex })));
await page.evaluate(() => { if (typeof closeSettings === "function") closeSettings(); audioExpectSay("Test place · miss", "das Wort"); });
await page.waitForTimeout(1800);
let qs = await quiet();
ok(qs.length === 1 && qs[0].t === "Test place · miss" && qs[0].ex === "das Wort", "an answer followed by no voice: its place is noted", JSON.stringify(qs));
await page.evaluate(() => { audioExpectSay("Test place · miss", "der Hund"); });
await page.waitForTimeout(1800);
qs = await quiet();
ok(qs.length === 1 && qs[0].n === 2 && qs[0].ex === "der Hund", "the same place again: one entry, counted twice, the last example", JSON.stringify(qs));
// (each a separate answer: more than AUDIO_QUIET_SAME_MS apart)
await page.evaluate(() => { audioExpectSay("Spoken place · right answer", "der Vater"); speak("der Vater"); });
await page.waitForTimeout(400);
await page.evaluate(() => { audioExpectSay("Delayed place · right answer", "der Vater"); setTimeout(() => speak("der Vater"), 300); });
await page.waitForTimeout(1800);
await page.evaluate(() => { audioExpectSay("Quiet on purpose", "x"); audioQuietOk(); });
await page.waitForTimeout(400);
await page.evaluate(() => { audioExpectSay("A game · right answer", "y"); questEvent("answer", { mode: "path", ok: true, typed: true }); });
await page.waitForTimeout(1800);
qs = await quiet();
ok(qs.map(q => q.t).join("|") === "Test place · miss|A game · right answer", "said (at once or a moment later) or quiet on purpose: nothing noted; the exercise's own name wins over the general one", JSON.stringify(qs));
const soundOffNoted = await page.evaluate(async () => {
  const orig = window.ttsOn; window.ttsOn = () => false;
  audioExpectSay("Sound off place", "z");
  await new Promise(r => setTimeout(r, 1700));
  window.ttsOn = orig;
  return (S.voiceLog.quiet || []).some(q => q.t === "Sound off place");
});
ok(!soundOffNoted, "with Sound off, nothing is noted");
// Next before the answer was said (it waits SAY_AFTER_MS): the learner moved on — not noted
await page.evaluate(() => { audioExpectSay("Left place · right answer", "w"); setTimeout(() => speakStop(), 40); });
await page.waitForTimeout(1800);
qs = await quiet();
ok(!qs.some(q => q.t === "Left place · right answer"), "moved on (Next) before the answer was said: nothing noted", JSON.stringify(qs));
// a real game: ⌨️ Type Rush says the word after a miss — so it never lands here
await page.evaluate(() => {
  window.__pool = ALL_GROUPS[0].decks.flatMap(d => d.words.map((w, i) => ({ ...w, deckId: d.id, deckName: d.name, idx: i, anki: false })));
  window.__pool.forEach(w => { const ws = getWS(w.deckId, w.idx); ws.st = 3; ws.correct = 3; });
  launchGame("typerush", { pool: window.__pool, size: "full" });
});
for (let i = 0; i < 10 && !(await page.$("#game-screen input:not([disabled])")); i++) {
  await page.evaluate(() => { const go = [...document.querySelectorAll("#game-screen .g-big-btn")].find(x => /let.?s go|start|play/i.test(x.textContent)); if (go) go.click(); });
  await page.waitForTimeout(300);
}
await page.fill("#game-screen input", "xq"); await page.keyboard.press("Enter");
await page.waitForTimeout(1800);
qs = await quiet();
ok(!qs.some(q => /Type Rush/.test(q.t)), "a game that speaks after its answers isn't noted", JSON.stringify(qs));
// …and a game made silent for the test is: its place, with the word
await page.evaluate(() => { try { quitGame(); } catch (e) {} window.__speak = window.speak; window.speak = () => {}; launchGame("typerush", { pool: window.__pool, size: "full" }); });
for (let i = 0; i < 10 && !(await page.$("#game-screen input:not([disabled])")); i++) {
  await page.evaluate(() => { const go = [...document.querySelectorAll("#game-screen .g-big-btn")].find(x => /let.?s go|start|play/i.test(x.textContent)); if (go) go.click(); });
  await page.waitForTimeout(300);
}
await page.fill("#game-screen input", "xq"); await page.keyboard.press("Enter");
await page.waitForTimeout(1800);
await page.evaluate(() => { window.speak = window.__speak; try { quitGame(); } catch (e) {} });
qs = await quiet();
ok(qs.some(q => q.t === "Type Rush · miss" && q.ex), "a game that said nothing after a miss is noted: Type Rush · miss, with the word", JSON.stringify(qs));
// 👾 Boss Battle (and Today's minions): a typed hit says the word
await page.evaluate(() => { launchGame("boss", { pool: window.__pool.slice(0, 12), size: "full" }); });
for (let i = 0; i < 10 && !(await page.$("#bb-input")); i++) {
  await page.evaluate(() => { const go = [...document.querySelectorAll("#game-screen .g-big-btn")].find(x => /let.?s go|start|play|fight/i.test(x.textContent)); if (go) go.click(); });
  await page.waitForTimeout(300);
}
await page.evaluate(() => {
  const t = document.getElementById("bb-en").firstChild.textContent.trim(), w = window.__pool.find(x => gamePrompt(x) === t);
  document.getElementById("bb-input").value = gameForm(w); document.getElementById("bb-attack").click();
});
await page.waitForTimeout(1800);
await page.evaluate(() => { try { quitGame(); } catch (e) {} });
qs = await quiet();
ok(!qs.some(q => /^Boss/.test(q.t)), "a Boss Battle hit says its word: not noted", JSON.stringify(qs));
const qText = await page.evaluate(() => audioLogText());
console.log("   the log now:\n" + qText.split("\n").map(l => "     " + l).join("\n"));
ok(/\nExercises that said nothing:\nTest place · miss · ×2 · e\.g\. der Hund\n/.test(qText), "the copy lists them under “Exercises that said nothing”, with the count and an example");
await page.evaluate(() => { openSettings("account"); const d = document.querySelector(".set-dev"); if (d) d.open = true; });
await page.waitForTimeout(300);
const qRow = (await page.$$eval(".settings-item .set-label, .settings-item .set-sub, .settings-item", els => els.map(e => e.textContent))).find(t => /places? that said nothing/.test(t));
ok(!!qRow, "Settings counts them in the Copy voice log row", JSON.stringify(qRow));
await page.click("text=/Copy voice log · \\d+/"); await page.waitForTimeout(300);
ok(await page.evaluate(() => audioQuietCount()) === 0, "copying empties them too");

console.log("5. one tap: the voice log and the word edits");
const devRows = () => page.evaluate(() => { openSettings("account"); const d = document.querySelector(".set-dev"); if (d) d.open = true; return [...document.querySelectorAll(".set-dev .settings-item")].map(e => ({ t: e.querySelector(".set-label").textContent, sub: (e.querySelector(".settings-sub") || {}).textContent || "" })).filter(r => /voice log|word edits/i.test(r.t)); });
const menuEdits = () => page.$$eval(".settings-item .set-label", els => els.map(e => e.textContent).filter(t => /^My word edits/.test(t)));
const tapRow = async t => { await page.click(`.set-dev .settings-item:has-text("${t}")`); await page.waitForTimeout(300); return page.evaluate(() => navigator.clipboard.readText()); };
const lastBefore = await page.evaluate(() => JSON.parse(localStorage.getItem(AUDIO_LAST)).text);
// two real edits, and one of a word that is no longer in the decks (never counted, never copied)
await page.evaluate(() => { const d = ALL_GROUPS[0].decks[0]; S.wordEdits = { [d.id + "_0"]: { hint: "my hint" }, [d.id + "_1"]: { en: "my English" }, "gone_deck_3": { hint: "x" } }; applyWordEdits(); });
let dr = await devRows();
ok(dr.length === 2 && dr[0].t === "Copy word edits · 2" && /^2 word edits\. Paste it to Claude\.$/.test(dr[0].sub) && dr[1].t === "Copy the last voice log again", "the log empty: the row copies the word edits, the last log can still be copied again", JSON.stringify(dr));
ok((await menuEdits())[0] === "My word edits (2)", "My word edits (2) stays up in the menu", JSON.stringify(await menuEdits()));
let both = await tapRow("Copy word edits · 2");
ok(/^WORD EDITS — /.test(both) && /hint: .*→ {2}"my hint"/.test(both) && /en: .*→ {2}"my English"/.test(both) && !/Voice log/.test(both), "word edits alone: only them", both);
ok(await page.evaluate(() => JSON.parse(localStorage.getItem(AUDIO_LAST)).text) === lastBefore, "…and the last voice log is still the one kept");
await page.evaluate(() => { audioFlag("der Vater", "accent"); audioNoteMiss("Noch ein Satz ohne Aufnahme."); });
dr = await devRows();
ok(dr.length === 1 && dr[0].t === "Copy voice log & word edits · 4" && dr[0].sub === "1 flagged, 1 without a recording, 2 word edits. Paste it to Claude.", "both: one row, counted together", JSON.stringify(dr));
await page.screenshot({ path: `${S}/flag-both.png` });
both = await tapRow("Copy voice log & word edits · 4");
ok(/^Voice log \(German, pack [0-9a-f]+\):\nFlagged recordings:\nder Vater \| accent\nPhrases without a recording:\nNoch ein Satz ohne Aufnahme\.\n\nWORD EDITS — [\s\S]*my hint[\s\S]*my English/.test(both), "one tap copies the voice log, then the word edits", both);
ok(await page.evaluate(() => audioFlagCount() + audioMissCount() === 0 && Object.keys(S.wordEdits).length === 3), "the voice log is emptied, the word edits are kept");
dr = await devRows();
ok(dr.length === 2 && dr[0].t === "Copy word edits · 2" && await tapRow("Copy the last voice log again") === both, "copying the last one again gives both", JSON.stringify(dr));
// the clipboard refused: the text is shown, nothing is emptied
await page.evaluate(() => { audioFlag("der Vater", "again"); window.__prompt = window.prompt; window.prompt = (m, t) => { window.__shown = t; return null; }; window.__wt = navigator.clipboard.writeText; navigator.clipboard.writeText = () => Promise.reject(new Error("no")); });
await devRows(); await tapRow("Copy voice log & word edits · 3");
ok(await page.evaluate(() => /der Vater \| again/.test(window.__shown) && /WORD EDITS/.test(window.__shown) && audioFlagCount() === 1), "clipboard refused: shown to copy by hand, nothing emptied");
await page.evaluate(() => { window.prompt = window.__prompt; navigator.clipboard.writeText = window.__wt; audioClearFlags(); });
await page.evaluate(() => { closeSettings(); menuGo("edits"); });
await page.waitForTimeout(300);
ok(await page.$$eval(".we-item", e => e.length) === 2 && !!(await page.$(".we-copy-btn")), "the My word edits screen lists both, with its own Copy");
await page.evaluate(() => { S.wordEdits = {}; applyWordEdits(); });
ok(!(await devRows()).some(r => /word edits/.test(r.t)), "no edits left: the row is the voice log's again");
// the recording tools read such a copy as it is, and never record a word edit
{
  const os = await import("node:os"), path = await import("node:path"), { spawnSync } = await import("node:child_process"), { fileURLToPath } = await import("node:url");
  const tools = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), work = fs.mkdtempSync(path.join(os.tmpdir(), "vlog-")), f = path.join(work, "log.txt"), env = { ...process.env, AUDIO_WORK: work };
  const has = () => JSON.parse(fs.readFileSync(path.join(work, "de", "texts.json"), "utf8")).map(x => x.text);
  fs.writeFileSync(f, both);
  const r = spawnSync("node", [path.join(tools, "extract.mjs"), "--lang", "de", "--extra", f], { env, encoding: "utf8" });
  const t1 = r.status === 0 ? has() : [];
  ok(t1.includes("Noch ein Satz ohne Aufnahme.") && !t1.some(t => /WORD EDITS|my hint|my English|Apply these/.test(t)), "extract --extra: the phrase, none of the word edits", r.stderr);
  const p = spawnSync("python3", [path.join(tools, "synth.py"), "--lang", "de", "--engine", "tone", "--redo-file", f], { env, encoding: "utf8" });
  ok(/--redo-file: \d+ of 1 listed/.test(p.stdout), "synth --redo-file: the one flagged recording, none of the word edits", p.stdout + p.stderr);
  fs.writeFileSync(f, both.slice(both.indexOf("WORD EDITS")));
  const r2 = spawnSync("node", [path.join(tools, "extract.mjs"), "--lang", "de", "--extra", f], { env, encoding: "utf8" });
  ok(r2.status === 0 && !has().some(t => /WORD EDITS|my hint|Apply these/.test(t)), "a copy of word edits alone records nothing", r2.stderr);
  fs.rmSync(work, { recursive: true, force: true });
}
ok(errs.length === 0, "no page errors", errs.join(" | "));
fs.writeFileSync(`${S}/flag-clip.txt`, clip);
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
