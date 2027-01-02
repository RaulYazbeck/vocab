// The phone's own copy, packed when it's big (state.js localPack, 24 Dec 2026):
// it comes back exactly equal, damage is noticed, both apps' year fits a phone.
//   node test-local-pack.mjs [state.json]
import fs from "node:fs";
const src = fs.readFileSync(new URL("../../js/state.js", import.meta.url), "utf8");
const from = src.indexOf("function localPackFrom"), to = src.indexOf("function saveState()");
const store = new Map(); let room = Infinity;
const localStorage = { setItem(k, v) { let n = v.length; store.forEach((x, y) => { if (y !== k) n += x.length; }); if (n > room) throw new Error("QuotaExceededError"); store.set(k, v); }, getItem: k => store.has(k) ? store.get(k) : null };
const L = new Function("localStorage", src.slice(from, to) + "; return { localPack, localUnpack, localStore, localPackFrom };")(localStorage);
let pass = 0, fail = 0; const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log("  ✗ " + m, x === undefined ? "" : x); } };
const back = j => { const z = L.localPack(j); return z.startsWith("~Z1:") && L.localUnpack(z) === j; };
let seed = 7; const rnd = n => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
["", "{}", "a", "aaaa", "aaaaa".repeat(4000), "é«ß»—“”😀🧩", JSON.stringify({ a: "😀".repeat(5000) })].forEach(j => ok(back(j), "comes back equal: " + j.slice(0, 12)));
for (let i = 0; i < 1500; i++) { // any length around the format's edges, any alphabet
  const A = [..."ab{}\":,0123456789éßœ—’😀"], w = 1 + rnd(A.length); let j = ""; for (let k = rnd(700); k > 0; k--) j += rnd(4) ? A[rnd(w)] : j.slice(-rnd(300)).slice(0, 40);
  j = [...j].filter(c => c.length > 1 || c < "\ud800" || c > "\udfff").join(""); ok(back(j), "random text", JSON.stringify(j).slice(0, 80));
}
// a year of words: the size and the time
const word = i => [`a1_deck${i % 60}_${i}`, { correct: rnd(40), wrong: rnd(12), streak: rnd(9), lastAnsweredAt: 1.8e12 + rnd(1e9), anki: { phase: "new", stepIndex: 0, interval: 0, ease: 2.5, due: null, lapses: 0, leech: false, introducedOn: null }, st: rnd(9), dueAt: 1.8e12 + rnd(1e9), metOn: `2027-0${1 + rnd(9)}-1${rnd(9)}`, td: [1, 2, 3, 4].map(() => `2027-0${1 + rnd(9)}-1${rnd(9)}`), mh: [1, 2, 3].map(() => [`2027-0${1 + rnd(9)}-1${rnd(9)}`, "path:typed", "meaning", "el niño " + rnd(900)]) }];
const J = process.argv[2] ? fs.readFileSync(process.argv[2], "utf8") : JSON.stringify({ words: Object.fromEntries(Array.from({ length: 8000 }, (_, i) => word(i))), savedAt: 1 });
// (the best of five: a slow pack is slow every time, a busy machine isn't)
let Z, ms = Infinity; for (let i = 0; i < 5; i++) { const t0 = performance.now(); Z = L.localPack(J); ms = Math.min(ms, Math.round(performance.now() - t0)); }
ok(L.localUnpack(Z) === J && Z.length < J.length / 4, "a year's copy: at most a quarter of the characters", [J.length, Z.length]);
ok(ms < 400, "…packed and read back in under 0.4 s", ms);
ok(!/[\ud800-\udfff]/.test(Z), "no surrogates in what's stored");
// damage: never read as progress
let quiet = 0; for (let i = 0; i < 300; i++) { const at = 30 + rnd(Z.length - 40), bad = i % 3 ? Z.slice(0, at) + String.fromCharCode(32 + (Z.charCodeAt(at) - 32 ^ 1 + rnd(32766))) + Z.slice(at + 1) : Z.slice(0, at); try { if (L.localUnpack(bad) !== J) quiet++; } catch (e) {} if (i > 60 && J.length > 2e6) break; }
ok(!quiet, "a damaged or cut copy is noticed", quiet);
// what's stored where
const small = JSON.stringify({ words: {}, savedAt: 3 });
L.localStore("k", small); ok(store.get("k") === small, "a small copy stays plain JSON");
L.localStore("k", J); ok(store.get("k").startsWith("~Z1:"), "a big one is packed"); L.localStore("k", small); ok(store.get("k") === small, "…and plain again if it shrinks");
store.clear(); room = 2.6e6; let threw = 0; try { L.localStore("gv5_de", J); L.localStore("gv5_fr", J.replace("a1_", "b1_")); } catch (e) { threw = 1; }
ok(!threw && L.localUnpack(store.get("gv5_de")) === J, "both apps' year in the 2.6 million characters of the strictest phone");
const mid = J.slice(0, 500000); store.clear(); room = 300000; L.localStore("k", mid); ok(L.localUnpack(store.get("k")) === mid, "the plain copy doesn't fit → packed");
room = 1000; const was = store.get("k"); threw = 0; try { L.localStore("k", J); } catch (e) { threw = 1; } ok(threw && store.get("k") === was, "nothing fits → the last good copy stays, and it says so");
console.log(`local pack: ${pass} passed, ${fail} failed (${J.length.toLocaleString("en")} → ${Z.length.toLocaleString("en")} characters, ${ms} ms)`);
process.exit(fail ? 1 : 0);
