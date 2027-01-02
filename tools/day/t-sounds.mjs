// The sounds themselves (feedback.js, GAME SOUNDS): each cue has a note a
// phone's small speaker can play (≥ 300 Hz, loud enough) — the miss too (it was
// at 185–220 Hz: silent on a phone). And the sound wakes up from any stopped
// state (iOS "interrupted"), not only "suspended". That every answer of every
// game has its cue: tools/games/t-games.mjs.
import { openApp } from "../verb-track/browser.mjs";
const { browser, page, errors } = await openApp();
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x); } };
const CUES = ["playRight", "playMiss", "playNear", "playBossHit", "playSuccess", "playCombo"];
const r = await page.evaluate(CUES => {
  SOUND.sfx = true; S.mutedUntil = 0;
  const notes = {}; let cue = "";
  window.playNotes = (list, volume) => { (notes[cue] = notes[cue] || []).push({ f: list.map(n => n.freq), v: volume }); };
  CUES.forEach(n => { cue = n; window[n](5); });
  let resumed = 0;
  audioCtx = { state: "interrupted", resume() { resumed++; this.state = "running"; return Promise.resolve(); } };
  audioWake();
  const interrupted = resumed;
  audioCtx.state = "suspended"; document.dispatchEvent(new Event("pointerdown"));
  audioCtx = null;
  return { notes, interrupted, onTap: resumed };
}, CUES);
for (const cue of CUES) {
  const list = r.notes[cue] || [], loud = list.flatMap(c => c.f.filter(f => f >= 300).map(() => c.v)).reduce((a, b) => Math.max(a, b), 0);
  ok(loud >= 0.1, `${cue}: a note a phone's speaker plays (≥ 300 Hz, volume ${loud})`, JSON.stringify(list));
}
ok(r.interrupted === 1 && r.onTap === 2, "the sound wakes from \"interrupted\" (iOS), and on a tap", JSON.stringify(r));
ok(!errors.length, "no page errors", errors.slice(0, 3).join("\n"));
console.log(`\nsounds: ${pass} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
