// The side sentence in front or last, on the real screen: an exercise takes
// both orders, a drill that says which part comes first gives one more try,
// and the Sentence Builder game takes the other order too.
//   node tools/day/run-suite.mjs tools/course/t-sides.mjs      (APP=fr: the French app)
import { openApp } from "../verb-track/browser.mjs";
const FR = process.env.APP === "fr", { browser, page, errors } = await openApp({ course: true });
if (process.env.SHOT) await page.setViewportSize({ width: 390, height: 844 });
const r = await page.evaluate(async FR => {
  const out = {}, wait = ms => new Promise(f => setTimeout(f, ms));
  saveState = () => {}; logEvent = () => {}; speak = () => {}; audioPrefs().asked = true; audioSavePrefs();
  document.querySelectorAll(".modal,.sheet,.overlay").forEach(m => m.remove());
  const type = async (set, a, typed) => {
    const st = CX.sets[set], i = st.items.findIndex(x => x.a[0] === a);
    if (i < 0) return ["gone: " + a];
    let host = document.getElementById("t-host");
    if (!host) { host = document.createElement("div"); host.id = "t-host"; host.style.cssText = "position:fixed;inset:0;z-index:99999;background:#fff;overflow:auto;padding:20px"; document.body.append(host); }
    cxRun(host, [{ set, i, item: st.items[i] }], {}); _cx.list[0].mode = "typed"; cxRender(); await wait(60);
    const said = [];
    for (const t of typed) { const inp = document.getElementById("cx-input"); if (!inp) { said.push("no field"); break; } inp.value = t; cxCheckCur(); await wait(60); said.push((document.getElementById("cx-fb") || {}).innerText || ""); }
    return said;
  };
  if (FR) {
    out.both = await type("f9.45", "J'étais fatigué parce que j'avais mal dormi.", ["Parce que j'avais mal dormi, j'étais fatigué."]);
    out.fixed = await type("fx.qnd.2", "S'il fait beau, nous irons au parc.", ["Nous irons au parc s'il fait beau.", "S'il fait beau, nous irons au parc."]);
  } else {
    out.both = await type("dp.sub", "Ich gehe heute nicht joggen, weil es regnet.", ["Weil es regnet, gehe ich heute nicht joggen."]);
    out.wrong = await type("dp.sub", "Ich gehe heute nicht joggen, weil es regnet.", ["Weil es regnet, ich gehe heute nicht joggen."]);
    out.fixed = await type("dsub.f", "Wenn ich Zeit habe, komme ich mit.", ["Ich komme mit, wenn ich Zeit habe.", "Ich komme mit, wenn ich Zeit habe.", "Wenn ich Zeit habe, komme ich mit."]);
  }
  document.getElementById("t-host").remove(); cxClose();
  // the game: a sentence with a side sentence, its tiles laid the other way round
  const flips = FR ? CXF.flips : cxSideFlips, plain = x => x.toLowerCase().replace(/[^\p{L}\p{N}']+/gu, " ").trim();
  const words = allGameWords().filter(w => { const it = builderItem(w, [3, 14]); return it && flips(it.ex[WORD_KEY]).length; });
  out.words = words.length;
  const all = builderItem; builderWords = () => words; builderItem = w => all(w, [3, 14]);
  launchGame("builder", { pool: allGameWords(), size: "full", rank: 0 });
  for (let i = 0; i < 40 && !document.querySelector("#sb-bank .sb-tile"); i++) { await wait(200); const go = document.getElementById("g-go"); if (go) go.click(); }
  const en = (document.querySelector(".sb-trans") || {}).innerText, w = words.find(x => all(x, [3, 14]).ex.en === en);
  if (w) {
    const want = plain(flips(all(w, [3, 14]).ex[WORD_KEY])[0]).split(" ");
    while (want.length) {
      const tile = [...document.querySelectorAll("#sb-bank .sb-tile:not(:disabled)")].find(b => { const t = plain(b.innerText).split(" "); return t.every((x, i) => x === want[i]); });
      if (!tile) break;
      want.splice(0, plain(tile.innerText).split(" ").length); tile.click(); await wait(20);
    }
    document.getElementById("sb-check").click(); await wait(150);
    out.game = { left: want.length, ok: document.getElementById("sb-line").classList.contains("ok"), text: document.body.innerText.includes("it goes both ways") };
  }
  return out;
}, FR);
const bad = [], need = (c, m) => { if (!c) bad.push(m); };
need(/✓/.test(r.both[0]), "the other order is right");
need((r.both[0].match(FR ? /J'étais fatigué parce/g : /Ich gehe heute nicht joggen/g) || []).length === 1, "the taught sentence is shown once");
need(FR || /right after the comma/.test(r.wrong[0]) && /gehe ich/.test(r.wrong[0]), "the verb after the comma is explained");
need(/≈/.test(r.fixed[0]) && /other part|otra parte/.test(r.fixed[0]) && /✓/.test(r.fixed[r.fixed.length - 1]), "the part asked first: said, and one more try");
need(r.game && !r.game.left && r.game.ok && r.game.text, "the Sentence Builder takes the other order");
need(!errors.length, "page errors: " + errors.slice(0, 2).join(" · "));
if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
await browser.close();
if (bad.length) console.log(JSON.stringify(r, null, 1));
console.log(`side sentences: ${bad.length ? "FAILED " + bad.join(" · ") : `both orders right on the screen and in the game (${r.words} sentences)`}`);
process.exit(bad.length ? 1 : 0);
