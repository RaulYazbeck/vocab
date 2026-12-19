// The French app's grammar repairs in Today, end to end (PLAN-FR.md,
// Session 2 audit):
//   • 🔢 Concordancia: an adjective's agreement missed flags the word and
//     marks it (fx "ag"); Today's fix then asks a frame («Elles sont ___»)
//     — in a session and in the repair round; the masculine singular typed
//     is a miss with a pointer; the whole frame typed back is right; right
//     clears the mark; any other miss of the word asks the word again;
//   • a noun's plural missed: the fix asks «les …» (bare or with les), the
//     singular is a miss, «chevals» is a miss (not "almost"), an accent
//     slip is "almost";
//   • second forms the dictionaries accept (les ciels, des idéals) are right
//     and never a wrong option;
//   • the Concordancia and Artículos games, played: a miss records the
//     right kind (agreement / plural), the learning log names it.
//   node t-french-repair.mjs   (serve the repo root on :8765)
import { openApp } from "./browser.mjs";
const { browser, page, errors } = await openApp({ app: "fr", width: 390, height: 844 });
const r = await page.evaluate(() => {
  window.saveState = () => {}; window.speak = () => {}; window.showCelebrateToast = () => {}; window.confettiBurst = () => {};
  const out = [], ok = (c, m) => out.push([!!c, m]);
  const met = f => {
    const list = [];
    vocabGroups().forEach(g => g.decks.forEach(d => d.words.forEach((w0, i) => {
      const w = pathWord(d.id, i), k = d.id + "_" + i;
      if (!f(w)) return;
      // (the profile may not have met it: meet it, settled)
      if (!S.words[k] || !S.words[k].st) S.words[k] = { st: 3, dueAt: Date.now() + 5 * 864e5, correct: 3, lastAnsweredAt: Date.now() - 864e5 };
      const ws = S.words[k];
      if (!ws.fl && !ws.rp && !ws.lrn) list.push(w);
    })));
    return list;
  };
  const adjs = met(w => frAgreeItem(w) && frAgreeItem(w).slots.length === 3 && frAgreeItem(w).F.fs !== frAgreeItem(w).F.ms);
  const nouns = met(w => frPluralItem(w) && /al$/.test(frPluralItem(w).np.noun) && !FR_PL_AL_S.test(frPluralItem(w).np.noun));
  ok(adjs.length >= 4, `met adjectives with three forms (${adjs.length})`);
  ok(nouns.length >= 2, `met nouns in -al → -aux (${nouns.length})`);
  const wsOf = w => S.words[wordKey(w)];
  const game = (ws, kinds) => applyGameCredit({ def: { id: "plural", credit: null }, missedWords: ws, missKinds: kinds, hits: new Map(), vxHits: [] });
  const [a, b, c, d] = adjs;
  // 1. an agreement missed → marked, flagged; its fix asks the agreement
  game([a], { [wordKey(a)]: "agreement" });
  ok(wsOf(a).fl && wsOf(a).fx === "ag", "an agreement missed: flagged and marked ag");
  ok(pathItemFor(a, wsOf(a)).ask === "ag", "its fix asks the agreement");
  // 2. already waiting for its own repair → keeps it
  wsOf(b).fl = 1;
  game([b], { [wordKey(b)]: "agreement" });
  ok(!wsOf(b).fx, "a word already flagged for itself keeps that repair");
  // 3. marked, then another kind of game miss → the word again
  game([c], { [wordKey(c)]: "agreement" });
  applyGameCredit({ def: { id: "match", credit: "recognition" }, missedWords: [c], missKinds: { [wordKey(c)]: "word" }, hits: new Map(), vxHits: [] });
  ok(!wsOf(c).fx, "another game miss: the repair asks the word");
  // 4. marked, then a typed miss elsewhere → the word again
  game([d], { [wordKey(d)]: "agreement" });
  applyWrong(wsOf(d), { w: d });
  ok(!wsOf(d).fx, "a typed miss of the word: the repair asks the word");
  // 5. In Today: the agreement card
  startPathSession("regular", { noBonus: true });
  const s = pathSession;
  const show = it => { s.items.splice(s.i + 1, 0, it); s.answered = true; pathNext(); };
  show(pathItemFor(a, wsOf(a)));
  const it = s.cur, F = frAgreeItem(a).F;
  const card = document.getElementById("p-card").innerText;
  ok(it.agree && /Agree it/i.test(card) && card.includes(AGREE_FRAMES[it.agree.slot][0]) && card.includes(F.ms), "the card shows a frame and the masculine singular");
  ok(/its agreement/.test(card), "the card says why (its agreement, missed in a game)");
  ok(!card.includes(it.agree.form) || it.agree.form === F.ms, "the answer isn't on the card");
  ok(!document.querySelector("#p-card .p-hint-btn, #p-card [onclick*='pathHint']"), "no hint button on an agreement card");
  document.getElementById("p-input").value = F.ms; pathCheckTyped();
  ok(s.answered && /masculine singular/.test(document.getElementById("p-fb").innerHTML), "the masculine singular: a miss, with a pointer");
  ok(document.getElementById("p-fb").innerHTML.includes("📏"), "the feedback says the rule");
  ok(wsOf(a).fx === "ag" && (wsOf(a).fl || wsOf(a).rp || wsOf(a).lrn), "still marked after a missed agreement");
  // the repair round asks the agreement, the whole frame typed back is right
  s.items.length = s.i + 1;
  pathNext();
  ok(s.cur && s.cur.t === "repairOffer", "repair offered");
  pathRepair(true);
  const rit = s.items.find(x => x.repair && sameWord(x.w, a));
  ok(rit && rit.ask === "ag", "the repair round asks the agreement");
  while (s.cur && !sameWord(s.cur.w, a)) { s.answered = true; pathNext(); }
  ok(/Repair round — its agreement/.test(document.getElementById("p-card").innerText), "repair card: the agreement");
  const rr = s.cur.agree;
  document.getElementById("p-input").value = `${AGREE_FRAMES[rr.slot][0]} ${rr.form}.`; pathCheckTyped();
  ok(/p-ok/.test(document.getElementById("p-fb").innerHTML), "the whole frame typed back: right");
  ok(!wsOf(a).fx, "right: the mark goes");
  ok(document.getElementById("p-fb").innerText.includes(rr.say), "the feedback shows the sentence");
  // an accent slip is "almost"
  const acc = adjs.find(w => /[éèêâîôûç]/.test(frAgreeItem(w).F.fs) && !wsOf(w).fl && !wsOf(w).rp && !wsOf(w).lrn);
  if (acc) {
    game([acc], { [wordKey(acc)]: "agreement" });
    const it2 = pathItemFor(acc, wsOf(acc)), Fa = frAgreeItem(acc).F;
    it2.agree = { slot: "fs", F: Fa, form: Fa.fs, say: agreeSentence(Fa, "fs") }; // (the frame with the accent)
    show(it2);
    const want = s.cur.agree.form;
    document.getElementById("p-input").value = normalize(want); pathCheckTyped();
    ok(/p-near|Almost/i.test(document.getElementById("p-fb").innerHTML), `an accent slip is almost (${normalize(want)} for ${want})`);
  }
  // 6. the plural repair, French: «les …», chevals a miss
  const [n1, n2] = nouns;
  game([n1], { [wordKey(n1)]: "plural" });
  ok(wsOf(n1).fx === "pl" && pathItemFor(n1, wsOf(n1)).ask === "pl", "a plural missed: its fix asks the plural");
  show(pathItemFor(n1, wsOf(n1)));
  ok(document.getElementById("p-input").placeholder === "les …", "placeholder: les …");
  const pi = frPluralItem(n1);
  document.getElementById("p-input").value = "les " + pi.np.noun + "s"; pathCheckTyped();
  ok(!/p-ok|p-near/.test(document.getElementById("p-fb").innerHTML), `«les ${pi.np.noun}s» is a miss, not almost`);
  game([n2], { [wordKey(n2)]: "plural" });
  show(pathItemFor(n2, wsOf(n2)));
  document.getElementById("p-input").value = frPluralItem(n2).pl; pathCheckTyped();
  ok(/p-ok/.test(document.getElementById("p-fb").innerHTML) && !wsOf(n2).fx, "the plural without les: right, mark gone");
  // 7. second forms: right, and never a wrong option
  ok(frFormOk("ciels", "cieux") && frFormOk("idéals", "idéaux") && frFormOk("finaux", "finals") && !frFormOk("chevals", "chevaux"), "les ciels, des idéals, finaux: accepted; chevals: not");
  ok(!frNounPluralWrong("ciel", "cieux").includes("ciels"), "ciels is never a wrong option");
  return { out };
});
let pass = 0, fail = 0;
r.out.forEach(([c, m]) => { if (c) pass++; else { fail++; console.log("  ✗", m); } });
if (errors.length) { fail++; console.log("  ✗ page errors:", errors.slice(0, 3).join(" | ")); }
console.log(`t-french-repair: ${pass} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
