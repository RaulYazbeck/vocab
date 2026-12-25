// 🎨 The cosmetics (js/cosmetics.js, cosmetics.css), in the real app:
//   • unique: no two themes, patterns, titles or boss skins look alike —
//     colours measured (CIE Lab), drawings and icons compared; no boss skin
//     has a face the weakest-words boss (the fight it leads) has for free
//   • readable: a theme's accent as text, the black text on its buttons, a
//     boss's line
//   • worth winning: a chest shows the thing itself, "Use it now" wears it;
//     new ones are marked until looked at; the ones to win can be looked at
//   • the Collection: a tap wears it and you stay where you were
//   node t-cosmetics.mjs   (APP=fr; serve the repo root on :8765,
//                           or: node ../day/run-suite.mjs ../quests/t-cosmetics.mjs)
import { openApp } from "../verb-track/browser.mjs";
const APP = process.env.APP || "de";
const { browser, page, errors } = await openApp({ width: 360, height: 740, app: APP, course: true });
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x); } };
const J = JSON.stringify;
await page.evaluate(() => { window.speak = () => {}; window.showCelebrateToast = () => {}; window.confettiBurst = () => {}; S.quests.cos = { owned: [], on: {} }; cosmeticNew([]); applyCosmetics(); backToMenu(); });

// ── unique ──
const list = await page.evaluate(() => COSMETICS.map(c => ({ ...c })));
const lab = h => { const n = parseInt(h.slice(1), 16), [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92; });
  const f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = f((.4124 * r + .3576 * g + .1805 * b) / .95047), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
const dE = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
const hex = s => "#" + s.split(",").map(v => (+v).toString(16).padStart(2, "0")).join("");
const themes = list.filter(c => c.kind === "theme"), near = [];
themes.forEach((a, i) => themes.slice(i + 1).forEach(b => near.push([dE(a.v[0], b.v[0]) + dE(a.v[1], b.v[1]) / 2 + dE(hex(a.sky[0]), hex(b.sky[0])) / 2, dE(a.v[0], b.v[0]), a.name + " / " + b.name])));
near.sort((a, b) => a[0] - b[0]);
ok(near[0][0] >= 45 && near.every(n => n[1] >= 12), `no two of the ${themes.length} themes look alike (nearest: ${near[0][2]}, ${near[0][0].toFixed(0)})`, J(near.slice(0, 5)));
const pats = await page.evaluate(() => COSMETICS.filter(c => c.kind === "card" && !c.free).map(c => { document.body.dataset.cardback = c.id; const s = getComputedStyle(document.getElementById("today-card"), "::before"), v = s.backgroundImage, t = getComputedStyle(document.getElementById("today-card")).backgroundImage; return { id: c.id, v, t }; }));
ok(pats.every(p => p.v !== "none") && new Set(pats.map(p => p.v)).size === pats.length, `every card pattern is drawn, each its own drawing (${pats.length})`, J(pats.filter(p => p.v === "none").map(p => p.id)));
await page.evaluate(() => applyCosmetics());
const twice = a => a.filter((x, i) => a.indexOf(x) !== i);
ok(!twice(list.map(c => c.name)).length, "every name once", J(twice(list.map(c => c.name))));
for (const k of ["theme", "title", "boss"]) { const t = twice(list.filter(c => c.kind === k).map(c => c.icon)); ok(!t.length, `${k}: every icon once`, J(t)); }
const bossFree = await page.evaluate(() => BOSSES.map(b => b.icon)), bosses = list.filter(c => c.kind === "boss");
ok(!bosses.some(b => bossFree.includes(b.icon)), "no boss skin has the face the weakest-words boss has for free", J(bosses.filter(b => bossFree.includes(b.icon)).map(b => b.name)));
ok(!twice(bosses.map(b => b.q)).length && bosses.every(b => b.q && b.v) && !twice(bosses.map(b => b.v)).length, "every boss skin has a line and an aura of its own");
if (APP === "fr") ok(!bosses.some(b => /umlaut|der, die/i.test(b.name + b.q)), "nothing German in the French app's skins");

// ── readable ──
const lum = h => { const n = parseInt(h.slice(1), 16), [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92; }); return .2126 * r + .7152 * g + .0722 * b; };
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const bad = themes.flatMap(t => [[t.name + " as text", Math.min(cr(t.v[0], "#1c2230"), cr(t.v[1], "#1c2230"))], [t.name + " button", Math.min(cr(t.v[0], "#0B0E16"), cr(t.v[1], "#0B0E16"))]]).filter(x => x[1] < 4.5);
ok(!bad.length, "every theme reads: its accent as text, the text on its buttons (4.5:1 or more)", J(bad));

// ── a theme colours the whole app, and leaves nothing behind ──
const look = () => page.evaluate(() => { const g = q => getComputedStyle(document.querySelector(q)); return [g(".tc-start").backgroundImage, g(".tc-start").boxShadow, g(".today-card").backgroundImage, g(".today-card").borderTopColor, g(".sky-orbs").backgroundImage]; });
const plain = await look();
await page.evaluate(() => { S.quests.cos.owned = ["th_ocean", "th_gold"]; wearCosmetic("th_ocean"); });
const ocean = await look();
ok(plain.every((v, i) => v !== ocean[i]), "a theme changes the button, its glow, the Today card, its frame and the sky", J(plain.map((v, i) => v !== ocean[i])));
await page.evaluate(() => wearCosmetic("th_amber"));
ok(J(await look()) === J(plain), "back to Amber: as before");

// ── out of a chest ──
for (const id of ["th_gold", "cb_hearts", "ti_sage", "bs_robot"]) {
  const r = await page.evaluate(id => {
    S.quests.cos = { owned: [], on: {} }; cosmeticNew([]);
    const c = cosmeticById(id), g = window.grantCollectible; window.grantCollectible = () => { S.quests.cos.owned.push(id); cosmeticNew([id]); return `${c.icon} ${c.name}`; };
    let res; try { res = openChest({ src: "daily", min: c.rar === "legendary" ? "legendary" : "epic", at: Date.now() }); } finally { window.grantCollectible = g; }
    showChestModal({ src: "daily" }, res); document.getElementById("chx-skip").click();
    const p = document.querySelector("#chest-modal .prize"), li = [...document.querySelectorAll(".chest-loot li")].map(l => l.textContent);
    const out = { name: p && p.querySelector(".prize-name").textContent === c.name, art: !!(p && p.querySelector(".ca")), once: !li.some(t => t.includes(c.name)), xp: li.some(t => /XP/.test(t)) };
    p.querySelector(".prize-btn").click();
    out.worn = S.quests.cos.on[c.kind] === id && /In use/.test(p.querySelector(".prize-btn").textContent); out.fresh = cosmeticNew().length;
    return out;
  }, id);
  ok(r.name && r.art && r.once && r.xp && r.worn && !r.fresh, `${id} from a chest: shown, named once, "Use it now" wears it`, J(r));
  await page.waitForTimeout(900);
  const fit = await page.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), lid = r(".chx-lid"), w = r("#chx-rar"), k = r("#chx-ok"); return { lid: lid.top >= w.bottom - 6, ok: k.bottom <= innerHeight && k.top > 0, top: r(".chx-src").top >= 0 }; });
  ok(fit.lid && fit.ok && fit.top, "…all of it on a 360 × 740 phone, the lid not over the rarity", J(fit));
  await page.evaluate(() => closeChestModal());
}
// Every one of them, and an idiom, through the real draw: nothing left but it.
const each = await page.evaluate(() => {
  const all = COSMETICS.filter(c => !c.free), bad = [], own = idiomList().map(i => i.id);
  for (const c of all) {
    S.quests.cos = { owned: all.filter(x => x.id !== c.id).map(x => x.id), on: {} }; S.quests.idioms = own.slice();
    const r = openChest({ src: "daily", min: c.rar, at: Date.now() });
    if (r.rar === c.rar && !(r.prize && r.prize.cos === c.id && prizeHtml(r.prize).includes(escapeHtml(c.name)))) bad.push(c.id);
    if (r.rar !== c.rar && r.prize && r.prize.cos !== c.id) bad.push(c.id + "?");
  }
  const i = idiomList().find(x => x.rar === "epic"); S.quests.cos.owned = all.map(x => x.id); S.quests.idioms = own.filter(x => x !== i.id);
  const r = openChest({ src: "daily", min: "epic", at: Date.now() });
  if (r.rar === "epic" && !(r.prize && r.prize.idiom === i.id)) bad.push("idiom " + i.id);
  return { n: all.length, bad };
});
ok(each.n === 46 && !each.bad.length, "each of the 46, drawn from a chest, is shown as itself", J(each.bad));
const idiom = await page.evaluate(() => { const i = idiomList()[0]; S.quests.idioms = [i.id]; return prizeHtml({ idiom: i.id, text: "" }).includes("Read it"); });
ok(idiom, "an idiom card from a chest: shown, to read");

// ── the Collection ──
await page.evaluate(() => { S.quests.cos = { owned: ["th_ocean", "bs_ghost", "ti_owl", "cb_waves"], on: {} }; cosmeticNew(["ti_owl", "bs_ghost"]); applyCosmetics(); backToMenu(); });
ok(await page.evaluate(() => /2 new/.test(settingsMenuHtml())), "☰ says 2 new");
await page.evaluate(() => showScreen("collection", "menu"));
let c = await page.evaluate(() => ({ fresh: document.querySelectorAll(".coll-new").length, locked: document.querySelectorAll(".coll-item.locked").length, menu: /2 new/.test(settingsMenuHtml()), wide: document.documentElement.scrollWidth > innerWidth }));
ok(c.fresh === 2 && !c.locked && !c.menu && !c.wide, "both marked NEW, then seen; no wall of locked ones; nothing wider than the screen", J(c));
await page.evaluate(() => document.querySelector(".coll-more").click());
c = await page.evaluate(() => { const l = [...document.querySelectorAll(".coll-item.locked")]; return { n: l.length, want: COSMETICS.filter(c => c.kind === "theme" && !cosmeticOwned(c.id)).length, art: l.every(e => e.querySelector(".ca")), names: l.every(e => e.querySelector(".coll-name").textContent.length > 2), tap: l.some(e => e.onclick || e.tagName === "BUTTON") }; });
ok(c.n === c.want && c.art && c.names && !c.tap, "“take a look”: the themes to win, each shown", J(c));
await page.evaluate(() => { const b = [...document.querySelectorAll(".coll-item.k-boss.own")][0]; b.scrollIntoView({ block: "center" }); window._y = scrollY; b.click(); });
c = await page.evaluate(() => ({ y: Math.abs(scrollY - _y) < 3, on: S.quests.cos.on.boss, mark: /In use/.test(document.querySelector(".k-boss.on").textContent) }));
ok(c.y && c.on === "bs_ghost" && c.mark, "a tap wears it, marked, the page stays where it was", J(c));
const does = await page.evaluate(() => [...document.querySelectorAll(".coll-use")].map((b, i) => { b.click(); return document.getElementById("coll-does").textContent; }));
ok(does.length === 6 && new Set(does).size === 6 && does.every(t => t.length > 25), "each item says what it does on a tap", J(does));

// ── the boss wears it ──
await page.evaluate(() => { launchGame("boss", { size: "full" }); }); await page.waitForTimeout(400);
await page.evaluate(() => { const b = document.querySelector("#main-screen .g-big-btn"); if (b) b.click(); }); await page.waitForTimeout(900);
const b = await page.evaluate(() => ({ i: (document.getElementById("bb-boss") || {}).textContent, q: (document.querySelector(".bb-quote") || {}).textContent, skin: !!document.querySelector(".bb-stage.skin") }));
ok(b.i === "👻" && /what was the word/.test(b.q || "") && b.skin, "the weakest-words boss: its face, its line, its aura", J(b));
if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
ok(!errors.length, "no page errors", errors.slice(0, 3).join("\n"));
console.log(`cosmetics (${APP}): ${pass} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
