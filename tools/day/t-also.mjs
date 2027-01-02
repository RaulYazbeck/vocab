// A card's other right answers (`also` in the decks — 25 Dec 2026): die
// Bushaltestelle for "the bus stop" is right, everywhere a card is typed,
// and the feedback names the word the card teaches; the wrong ones stay
// wrong; nothing is noted as a mistake. And the learning log's profile counts
// what the Journey counts. APP=fr for the French decks.
import { openApp } from "../verb-track/browser.mjs";
const { browser, page, errors } = await openApp();
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x); } };

const r = await page.evaluate(() => {
  const out = { bad: [], n: 0, cards: 0 };
  const all = ALL_GROUPS.flatMap(g => g.decks.flatMap(d => d.words.map((w, i) => pathWord(d.id, i)))).filter(Boolean);
  for (const w of all) if (w.also) {
    out.cards++;
    if (!Array.isArray(w.also) || new Set(w.also).size !== w.also.length) out.bad.push("list: " + w[WORD_KEY]);
    for (const a of w.also) { out.n++; if (!pathTypedOk(a, w) || !typedCorrect(a, w) || pathOwnOk(a, w)) out.bad.push(a + " for " + w[WORD_KEY]); }
  }
  const f = t => all.find(w => w[WORD_KEY] === t), FR = WORD_KEY === "fr";
  const [own, other, miss, wrong] = FR
    ? ["porter plainte", "déposer plainte", "la gare", [["porter", "porter plainte"], ["une plainte", "porter plainte"], ["le bulletin", "la fiche de paie"], ["la mi-temps", "le temps partiel"], ["", "de rien"]]]
    : ["die Haltestelle", "die Bushaltestelle", "der Bahnhof", [["das Haltestelle", "die Haltestelle"], ["der Bushaltestelle", "die Haltestelle"], ["die Badezimmer", "das Bad"], ["", "die Haltestelle"], ["die Halte", "die Haltestelle"]]];
  const H = f(own);
  // Punctuation is never asked for: every card's word typed without it.
  const plain = t => t.replace(/[.,;:!?¿¡…„“”"«»]/g, " ").replace(/\s+/g, " ").trim();
  out.punct = all.filter(w => plain(gameForm(w)) !== gameForm(w) && plain(gameForm(w)) && !pathOwnOk(plain(gameForm(w)), w)).map(w => gameForm(w));
  out.abbr = FR ? [] : ["zB", "z.B.", "z. B."].filter(t => !isCorrect(t, "z.B."));
  // A word that is another card's `also` is never one of the wrong choices
  // for it (a second right answer), nor on the same match board.
  // (also the cards that differ by punctuation or capitals only: comment / comment ?)
  const bare = w => gameForm(w).toLowerCase().replace(/[^\p{L}\p{N} ]/gu, "").trim(), by = f => { const m = new Map(); all.forEach(w => m.set(f(w), [...(m.get(f(w)) || []), w])); return m; };
  const own2 = by(gameForm), same = by(bare);
  const twins = all.flatMap(w => [...(w.also || []).flatMap(a => own2.get(a) || []), ...same.get(bare(w))].filter(t => t !== w && normKey(gameForm(t)) !== normKey(gameForm(w)) && typedCorrect(gameForm(t), w)).map(t => [w, t]));
  const met = new Set();
  out.twins = twins.length; out.second = [];
  twins.forEach(([w, t]) => {
    for (const [a, pool] of [[w, [t]], [t, [w]], [w, null]]) {
      if (!pool && (met.has(a) || !met.add(a))) continue; // (among all the words: once a word)
      const got = pickDistractors(a, pool ? pool.concat(all.slice(0, 40)) : all, 3, gameForm, null, { hard: !pool });
      if (got.length < 3) out.second.push("too few for " + gameForm(a));
      got.forEach(d => { if (typedCorrect(gameForm(d), a)) out.second.push(gameForm(d) + " beside " + gameForm(a)); });
    }
  });
  out.wrong = wrong.map(([t, w]) => [t, f(w)]).filter(([t, w]) => pathTypedOk(t, w)).map(x => x[0]);
  startPathSession("regular");
  const s = pathSession, ask = (w, val, t = "typed", x = {}) => { s.cur = { t, w, ...x }; s.answered = false; s.shownAt = Date.now() - 4000; const c = document.getElementById("p-card"); if (!document.getElementById("p-fb")) c.insertAdjacentHTML("beforeend", `<div id="p-fb"></div>`); pathGradeTyped(val, pathTypedOk(val, w)); return document.getElementById("p-fb").innerText.replace(/\s+/g, " "); };
  const k = wordKey(H), before = (getWS(H.deckId, H.idx).correct || 0), mx = JSON.stringify((S.words[k] || {}).mx || {});
  out.fb = ask(H, other);
  out.counted = (S.words[k].correct || 0) - before; out.mx = JSON.stringify(S.words[k].mx || {}) === mx; out.mix = !!S.words[k].mix;
  out.own = ask(H, own);
  out.miss = ask(H, miss);
  if (typeof invalidatePathScan === "function") invalidatePathScan();
  const scan = pathScan(true), rep = buildLearningReport();
  out.teaches = `✓ Also right! This card teaches ${own}`;
  out.log = (rep.match(/Words met: (\d+) of (\d+).*known or better (\d+)/) || []).slice(1).map(Number); out.scan = [scan.met, scan.total, scan.known];
  out.die = (rep.match(/→ die die /g) || []).length;
  return out;
});
ok(r.cards >= 1100 && r.n >= 1600 && !r.bad.length, `${r.n} other answers on ${r.cards} cards, each right and each needed`, r.bad.join(" · "));
ok(!r.wrong.length, "the wrong article, a piece of the word, nothing: still wrong", r.wrong.join(" · "));
ok(!r.punct.length && !r.abbr.length, "a card's word without its punctuation is right (and zB, z. B.)", [...r.punct, ...r.abbr].join(" · "));
ok(r.twins > 200 && !r.second.length, `another right answer is never among the wrong choices (${r.twins} words that are another card's too)`, r.second.join(" · "));
ok(r.fb.startsWith(r.teaches), "the feedback: also right, and the word the card teaches", r.fb);
ok(r.counted === 1 && r.mx && !r.mix, "it counts as right: no mistake noted, no mix-up pair", JSON.stringify([r.counted, r.mx, r.mix]));
ok(/^✓ Correct!/.test(r.own), "the card's own word is simply correct", r.own);
ok(!/✓/.test(r.miss.slice(0, 3)), "another word is a miss", r.miss);
ok(JSON.stringify(r.log) === JSON.stringify(r.scan), "the learning log counts the words as the Journey does", JSON.stringify([r.log, r.scan]));
ok(!r.die, "a plural is written with one article");
ok(!errors.length, "no page errors", errors.join("\n"));
await browser.close();
console.log(`\nalso: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
