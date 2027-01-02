// Conjugation Slots, the right verb in another tense: every spin, every
// other tense's form of the same verb and person is typed first — each is
// pointed out (both tenses named), never graded; then the asked form is
// graded right, once. Plus edge cases on hand-made spins.
//   node t-slots-tense.mjs [games=6]
import { openApp } from "./browser.mjs";
const GAMES = +(process.argv[2] || 6);
const { browser, page, errors } = await openApp({ width: 390, height: 844, app: "de", umlautAuto: true, clock: "virtual" });
const r = await page.evaluate(async (GAMES) => {
  window.saveState = () => {}; window.speak = () => {};
  const out = [], ok = (c, m) => out.push([!!c, m]);
  const wait = ms => new Promise(res => setTimeout(res, ms));
  const key = (k, el) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
  let peek = null; const og = vxGrade;
  window.vxGrade = (v, ex) => { if (v === "PROBE") { peek = ex; throw new Error("peek"); } return og(v, ex); };
  window.addEventListener("error", e => { if (/peek/.test(e.message)) e.preventDefault(); });
  const recs = []; const ovf = vfRecord; window.vfRecord = (inf, t, okk) => { recs.push([inf, t, okk]); return ovf(inf, t, okk); };
  const all = CONJ_TENSE_IDS();
  window.conjRoundTenses = () => all;
  try { localStorage.setItem("gv_game_intro_conj", "1"); } catch (e) {}
  const KINDS = ["pr", "pt", "pf", "pq", "fu", "k2w", "k2o", "im"];
  let spins = 0, probes = 0, flagged = 0, wrongMsg = [], graded = [], notRight = [], byTense = {};
  for (let g = 0; g < GAMES; g++) {
    if (typeof quitAllGames === "function") quitAllGames();
    gameRun = null;
    launchGame("conj", { size: "full", twist: "" });
    for (let t = 0; t < 30 && document.getElementById("g-go"); t++) { await wait(150); const b = document.getElementById("g-go"); if (b) b.click(); }
    await wait(500);
    const t0 = Date.now();
    while (Date.now() - t0 < 60000 && activeGame && !activeGame.ctx.finished) {
      if (activeGame.ctx.waiting) { activeGame.ctx.continueNow(); await wait(120); continue; }
      const inp = document.getElementById("cj-input"), fb = document.getElementById("cj-fb");
      if (!inp || activeGame.ctx.busy || inp.disabled) { await wait(80); continue; }
      peek = null; inp.value = "PROBE"; key("Enter", inp); await wait(10);
      const ex = peek;
      if (!ex) { inp.value = "zzz"; key("Enter", inp); await wait(150); continue; } // a deck card
      spins++; byTense[ex.tense] = (byTense[ex.tense] || 0) + 1;
      // Every other tense's forms of this verb and person.
      const tries = [];
      for (const k of KINDS) {
        const t = VX_KIND_TENSE[k]; if (t === ex.tense) continue;
        const p = ex.p === "Sie" && k !== "im" ? "sie" : ex.p;
        let f = null; try { f = vxForm(ex.x, k, p); } catch (e) {}
        if (!f || !f.acc) continue;
        // (Only an umlaut apart from the asked form — sahen for sähen —
        // is the untimed umlaut question, by design: not this test's.)
        const bare = s => normalize(s).replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u");
        f.acc.forEach(a => { if (!ex.form.acc.some(b => vxEq(a, b) || bare(a) === bare(b))) tries.push([t, a]); });
      }
      const r0 = recs.length;
      for (const [t, a] of tries) {
        probes++;
        inp.value = a; key("Enter", inp); await wait(20);
        for (let w = 0; w < 10 && activeGame.ctx.busy && recs.length === r0; w++) await wait(80); // an umlaut pick shows 350 ms
        if (activeGame.ctx.busy || activeGame.ctx.waiting || recs.length !== r0) { graded.push(`${ex.x.inf} ${ex.tense} ${ex.p}: "${a}" (${t}) was graded`); break; }
        const txt = fb.textContent;
        if (/^↺/.test(txt)) {
          flagged++;
          // Named: a tense this form belongs to (ihr macht auf is the
          // Präsens and the Imperativ alike), and the asked one.
          const asked = VX_TENSE_LABEL[ex.tense];
          const fits = tries.filter(([, b]) => vxEq(a, b)).map(([tt]) => VX_TENSE_LABEL[tt]);
          if (!txt.includes("asks for the " + asked) || !fits.some(n => txt.includes("That's the " + n + " "))) wrongMsg.push(`${ex.x.inf} ${ex.p} "${a}": ${txt}`);
        }
      }
      if (activeGame.ctx.busy || activeGame.ctx.waiting) continue;
      inp.value = ex.form.acc[0]; key("Enter", inp); await wait(30);
      for (let w = 0; w < 10 && recs.length === r0; w++) await wait(80); // an umlaut pick shows 350 ms
      const mine = recs.slice(r0);
      if (mine.length !== 1 || mine[0][2] !== true) notRight.push(`${ex.x.inf} ${ex.tense} ${ex.p} "${ex.form.acc[0]}": ${JSON.stringify(mine)}`);
      await wait(50);
    }
  }
  ok(spins >= 20, `spins played: ${spins} (${JSON.stringify(byTense)})`);
  ok(flagged >= 20, `other-tense forms typed: ${probes}, pointed out: ${flagged}`);
  ok(!graded.length, "an other-tense form is never graded" + (graded.length ? ": " + graded.slice(0, 5).join(" · ") : ""));
  ok(!wrongMsg.length, "the message names both tenses" + (wrongMsg.length ? ": " + wrongMsg.slice(0, 5).join(" · ") : ""));
  ok(!notRight.length, "then the asked form: graded right, once" + (notRight.length ? ": " + notRight.slice(0, 5).join(" · ") : ""));
  // Every verb, every person, every tense's form against every other tense: none is ever a
  // plain miss (du hießt for the Konjunktiv II hießest: the two share a form, not this one).
  {
    window.vxGrade = og;
    const P = ["ich", "du", "er", "wir", "ihr", "sie", "Sie"], F = (x, k, p) => { try { return vxForm(x, k, p); } catch (e) { return null; } };
    let n = 0; const lost = [];
    for (const x of vxVerbs()) for (const p of P) for (const k of KINDS) {
      const form = F(x, k, p); if (!form || !form.acc) continue;
      const ex = { kind: k, x, p, form, tense: VX_KIND_TENSE[k] };
      for (const k2 of KINDS) {
        if (VX_KIND_TENSE[k2] === ex.tense) continue;
        const f = F(x, k2, p === "Sie" && k2 !== "im" ? "sie" : p); if (!f || !f.acc) continue;
        for (const a of f.acc) { n++; if (vxGrade(a, ex) !== true && !vxOtherTense(a, ex)) lost.push(`${x.inf} ${k} ${p} "${a}" (${k2})`); }
      }
    }
    ok(n > 100000 && !lost.length, `every form of every verb typed for every other tense: ${n}, none a plain miss` + (lost.length ? `: ${lost.length}, ` + lost.slice(0, 5).join(" · ") : ""));
  }
  window.vxGrade = og; window.vfRecord = ovf;
  if (typeof quitAllGames === "function") quitAllGames();
  return out;
}, GAMES);
let fail = 0;
r.forEach(([c, m]) => { if (!c) fail++; console.log((c ? "  ✓ " : "  ✗ ") + m); });
errors.filter(e => !/peek/.test(e)).forEach(e => { fail++; console.log("  ✗ error: " + e.slice(0, 300)); });
console.log(`slots tense: ${r.length - r.filter(x => !x[0]).length} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
