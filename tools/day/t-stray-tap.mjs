// A second tap on "Next" never answers the next card: "? Don't know" sits
// in the same place, so a double tap marked the new card wrong with nothing
// chosen (ui-helpers.js, STRAY TAPS). Real taps, in Today and the other
// screens with a Next. APP=fr for the French app.
//   node tools/day/run-suite.mjs tools/day/t-stray-tap.mjs
import { openApp } from "../verb-track/browser.mjs";
const { browser, page, errors } = await openApp({ course: true });
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x); } };
const at = sel => page.evaluate(sel => { const b = document.querySelector(sel); if (!b) return null; b.scrollIntoView({ block: "nearest" }); const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel);
const tap = async p => { await page.mouse.click(p[0], p[1]); };
// n taps in one place, ms apart
const taps = async (p, n, ms) => { for (let i = 0; i < n; i++) { if (i) await page.waitForTimeout(ms); await tap(p); } };
const wait = ms => page.waitForTimeout(ms);

// Today, with the cards given
const today = async types => { await wait(650); return page.evaluate(types => {
  const all = []; vocabGroups()[0].decks.forEach(d => d.words.forEach((x, i) => all.push(pathWord(d.id, i))));
  const plain = all.filter(w => w && !w.vx && !w.en.includes("("));
  if (!pathSession) startPathSession("long");
  const s = pathSession;
  s.items = types.map((t, i) => ({ t, w: plain[i * 7 + 3], golden: false }));
  s.i = -1; s.repairOffered = true; _mistakeHoldUntil = 0;
  pathNext();
}, types); };
const state = () => page.evaluate(() => ({ i: pathSession.i, answered: pathSession.answered, wrong: pathSession.stats.wrong, t: pathSession.cur.t }));
const pick = right => page.evaluate(right => { const it = pathSession.cur, k = it.opts.findIndex(o => !!o.correct === right); document.querySelectorAll("#p-card .g-opt")[k].click(); }, right);

console.log("Today: two taps on Next");
for (const [a, b] of [["choice", "listen"], ["listen", "choice"], ["choice", "typed"], ["choice", "learn"]]) {
  for (const gap of [60, 250]) {
    await today([a, b, "choice"]); await pick(true); await wait(150);
    const w0 = (await state()).wrong;
    await taps(await at("#p-go"), 2, gap); await wait(60);
    const s = await state();
    ok(s.i === 1 && !s.answered && s.wrong === w0, `${a} → ${b}, ${gap} ms apart: the new card waits`, JSON.stringify(s));
  }
}
console.log("Today: impatient taps after a mistake");
{
  await today(["choice", "listen", "choice"]); await pick(false); await wait(100);
  const w0 = (await state()).wrong;
  await taps(await at("#p-go"), 6, 180); await wait(60);
  const s = await state();
  ok(s.i === 1 && !s.answered && s.wrong === w0, "the new card waits", JSON.stringify(s));
}
console.log("Today: a real \"Don't know\" still counts");
{
  await today(["choice", "choice", "choice"]); await pick(true); await wait(150);
  await tap(await at("#p-go")); await wait(900);
  await tap(await at("#p-actions .dontknow-btn")); await wait(60);
  const s = await state();
  ok(s.i === 1 && s.answered && s.wrong > 0, "Next, then Don't know", JSON.stringify(s));
}
{
  await today(["choice", "choice", "choice"]); await pick(true); await wait(150);
  await tap(await at("#p-go")); await wait(80);
  await tap(await at("#p-card .g-opt")); await wait(60);
  const s = await state();
  ok(s.i === 1 && s.answered, "Next, then an answer straight away (another place)", JSON.stringify(s));
}
console.log("The other screens");
{
  await wait(650);
  await page.evaluate(() => { pathQuit(true); renderPlacement(); plBegin(); });
  const n = () => page.evaluate(() => _pl.T.w.length);
  await taps(await at("#pl-dk"), 2, 300); await wait(300);
  ok(await n() === 1, "placement: two taps on I don't know answer one word", await n());
  await wait(700);
  await taps(await at("#pl-host .g-opt"), 2, 300); await wait(300);
  ok(await n() === 2, "placement: two taps on an answer answer one word", await n());
  await wait(700);
  await tap(await at("#pl-dk")); await wait(900); await tap(await at("#pl-dk")); await wait(300);
  ok(await n() === 4, "placement: one tap at a time answers each", await n());
}
{
  const sets = await page.evaluate(() => { cxClose(); _pl = null; return Object.values(CX.sets).filter(s => s.t === "pick" && s.sec).slice(0, 3).map(s => [s.sec, s.id]); });
  for (const [sec, id] of sets) {
    await wait(650);
    await page.evaluate(([sec, id]) => { renderCourseDrill(sec, id); cxPick(0); }, [sec, id]);
    await wait(900);
    await taps(await at("#cx-next"), 3, 150); await wait(60);
    const s = await page.evaluate(() => ({ i: _cx.i, open: !document.getElementById("cx-next") }));
    ok(s.i === 1 && s.open, `course drill ${id}: the next question waits`, JSON.stringify(s));
  }
}
{
  await wait(650);
  await page.evaluate(() => { cxClose(); const d = vocabGroups()[0].decks[0]; activeWords = d.words.slice(0, 12).map((x, i) => pathWord(d.id, i)); activeMode = "drill"; sessionCorrect = 0; drillSubMode = "classic"; startDrill(); dontKnow(); });
  await wait(900);
  const w = await page.evaluate(() => sessionConsecutive + "|" + Object.values(S.words).reduce((n, x) => n + (x.wrong || 0), 0));
  await taps(await at("#drill-next"), 3, 150); await wait(60);
  const s = await page.evaluate(() => ({ answered, w: sessionConsecutive + "|" + Object.values(S.words).reduce((n, x) => n + (x.wrong || 0), 0) }));
  ok(!s.answered && s.w === w, "Drill: the next word waits", JSON.stringify(s) + w);
}
{
  await wait(650);
  await page.evaluate(() => { backToMenu(); });
  await wait(400);
  await taps(await at(`[onclick^="startPathSession"]`), 2, 250); await wait(80);
  const s = await page.evaluate(() => pathSession && { i: pathSession.i, answered: pathSession.answered });
  ok(s && s.i === 0 && !s.answered, "Start: the first card waits", JSON.stringify(s));
}
ok(!errors.length, "no errors", errors[0]);
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
