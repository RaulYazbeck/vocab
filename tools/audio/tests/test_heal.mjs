// A recording whose file is missing or damaged on the phone (js/audio.js,
// audioHeal): mended by itself in the background, only when the file is really
// broken, within the data limit, and never at the cost of what is there. Words
// pack, real files, both apps at once.
import { launch, BASE } from "./common.mjs";
let pass = 0, fail = 0;
const ok = (c, msg, extra = "") => { if (c) { pass++; console.log("  ✓", msg); } else { fail++; console.log("  ✗ FAIL:", msg, extra); } };
const browser = await launch();
await Promise.all((process.env.LANGS || "de,fr").split(",").map(async lang => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", e => errs.push(e.message));
  const say = (c, m, x) => ok(c, `${lang}: ${m}`, x === undefined ? "" : JSON.stringify(x));
  let bins = [], manifests = 0, serve = null;          // serve: null = the real file, else a function(route)
  await page.route(/\/audio\/.*\.bin$/, r => { bins.push(r.request().url().split("/").pop()); return serve ? serve(r) : r.continue(); });
  await page.route(/\/audio\/.*manifest\.json$/, r => { manifests++; return r.continue(); });
  await page.addInitScript(() => { window.__tts = []; window.__toasts = []; speechSynthesis.speak = u => window.__tts.push(u.text); });
  await page.goto(`${BASE}/${lang}/index.html`);
  await page.waitForFunction(() => typeof AUDIO !== "undefined" && AUDIO.ready && AUDIO.remote, null, { timeout: 20000 });
  await page.evaluate(async () => {
    audioPrefs().asked = true; const o = document.getElementById("audio-offer"); if (o) o.remove();
    AUDIO_HEAL_WAIT_MS = 100; AUDIO_HEAL_GAP_MS = 0;
    const t = showCelebrateToast; window.showCelebrateToast = (...a) => { __toasts.push(a[1]); return t(...a); };
    await audioDownload(["w"]);
    // one word in each of the files, smallest files first
    const by = new Map();
    ALL_GROUPS.forEach(g => g.decks.forEach(d => d.words.forEach(w => { const e = audioFind(gameForm(w)); if (e && !by.has(e[0])) by.set(e[0], gameForm(w)); })));
    window.W = [...by].map(([i, t]) => ({ i, t, f: AUDIO.manifest.shards[i].f, n: AUDIO.manifest.shards[i].n })).filter(x => AUDIO.manifest.shards[x.i].k === "w").sort((a, b) => a.n - b.n);
    window.put = async (f, bytes) => { await (await _audioCache()).put(_audioUrl(f), new Response(bytes)); AUDIO.mem.clear(); };
    window.drop = async f => { await (await _audioCache()).delete(_audioUrl(f)); AUDIO.mem.clear(); };
    window.bytes = async f => { const r = await (await _audioCache()).match(_audioUrl(f)); return r ? new Uint8Array(await r.arrayBuffer()) : null; };
    window.whole = async x => { const b = await bytes(x.f); return !!b && await _audioWhole(b, AUDIO.manifest.shards[x.i]); };
    window.fresh = () => { _aHealBytes = 0; _aHealAsked = false; __tts = []; __toasts = []; };
    // speak it, and say how: a recording or the phone's voice
    window.hear = (t, o) => new Promise(res => { const el = _audioEl(), n = __tts.length; const h = () => end("recording"); const end = r => { el.removeEventListener("playing", h); clearInterval(k); clearTimeout(z); res(r); };
      el.addEventListener("playing", h); const k = setInterval(() => { if (__tts.length > n) end("robot"); }, 20), z = setTimeout(() => end("silent"), o && o.recordedOnly ? 1200 : 8000); speak(t, 0.85, o || {}); });
  });
  const W = await page.evaluate(() => W);
  const start = async () => { bins = []; manifests = 0; serve = null; await page.evaluate(() => fresh()); };
  // (asked again and again from here: waitForFunction takes an async check's promise for a yes)
  const healed = async (x, ms = 6000) => {
    for (const t = Date.now(); Date.now() - t < ms; await page.waitForTimeout(50))
      if (await page.evaluate(async x => !AUDIO.dl && !AUDIO.bad.size && AUDIO.have.has(x.i) && await whole(x), x)) return true;
    return false;
  };
  const hear = (x, o) => page.evaluate(([t, o]) => hear(t, o), [x.t, o]);
  const wait = ms => page.waitForTimeout(ms);
  // (until the n-th download has been asked for and has ended, however busy the machine; then a moment more: no other follows)
  const tries = async n => { for (const t = Date.now(); Date.now() - t < 10000; await wait(30)) if (bins.length >= n && !(await page.evaluate(() => AUDIO.dl))) break; await wait(150); };
  say(W.length >= 8, `words pack on the device (${W.length} files)`);
  const misses0 = await page.evaluate(() => audioMissCount());

  // 1. broken in every way: mended, only that file, no toast, nothing in the log
  const ways = {
    "missing": x => page.evaluate(x => drop(x.f), x),
    "damaged (same size, other bytes)": x => page.evaluate(x => put(x.f, new Uint8Array(x.n).fill(7)), x),
    "cut short": x => page.evaluate(async x => put(x.f, (await bytes(x.f)).slice(0, 50)), x),
    "a web page in its place": x => page.evaluate(x => put(x.f, "<html>Sign in to the Wi-Fi</html>"), x),
  };
  let k = 0;
  for (const [name, brk] of Object.entries(ways)) {
    const x = W[k++]; await start(); await brk(x);
    const first = await hear(x), ok1 = await healed(x), again = await hear(x), toasts = await page.evaluate(() => __toasts);
    say(first === "robot" && ok1 && again === "recording", `${name}: the phone's voice once, then mended and the recording plays`, { first, ok1, again });
    say(JSON.stringify(bins) === JSON.stringify([x.f]) && !toasts.length, `${name}: that one file fetched, no toast`, { bins, toasts });
  }
  // 2. selected text: silent, and mended all the same
  await start(); await ways["damaged (same size, other bytes)"](W[4]);
  const sel = await hear(W[4], { recordedOnly: true });
  say(sel === "silent" && await healed(W[4]) && await hear(W[4], { recordedOnly: true }) === "recording", "a selection: silent, never the robot, then mended and played", sel);
  // 3. read ahead while a question is asked: mended before the answer
  await start(); await ways.missing(W[5]);
  await page.evaluate(t => audioWarm([t]), W[5].t);
  say(await healed(W[5]) && await hear(W[5]) === "recording" && !(await page.evaluate(() => __tts.length)), "found missing while the question is asked: mended, the robot never heard");
  // 4. the file is whole, the phone refuses the sound: nothing is fetched
  await start();
  await page.evaluate(() => { window.__play = HTMLMediaElement.prototype.play; });
  for (const err of ["NotAllowedError", "NotSupportedError"]) {
    await page.evaluate(err => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException("no", err)); }, err);
    await hear(W[0]); await wait(500);
  }
  await page.evaluate(() => { HTMLMediaElement.prototype.play = window.__play; });
  say(!bins.length && !manifests && !(await page.evaluate(() => AUDIO.bad.size)) && await hear(W[0]) === "recording", "the phone refuses the sound: nothing fetched, the file kept", { bins, manifests });
  // 5. offline: nothing asked for; back online: mended by itself
  await start(); await ways["cut short"](W[1]);
  await ctx.setOffline(true); await hear(W[1]); await wait(500);
  const off = bins.length + manifests, kept = await page.evaluate(async x => (await bytes(x.f) || []).length, W[1]);
  await ctx.setOffline(false);
  say(off === 0 && kept === 50 && await healed(W[1]), "offline: nothing tried, nothing deleted; online again: mended by itself", { off, kept });
  // 6. the download fails or is damaged itself: what is there stays, tried again later, within the limit
  await start(); await page.evaluate(async x => { const b = await bytes(x.f); b.fill(7, Math.floor(b.length / 2)); await put(x.f, b); }, W[2]);
  serve = r => r.fulfill({ status: 200, body: Buffer.alloc(W[2].n, 1) });
  await page.evaluate(x => audioHeal(x.i), W[2]); await tries(1);
  const left = await page.evaluate(async x => { const b = await bytes(x.f); return { n: b.length, last: b[b.length - 1], have: AUDIO.have.has(x.i), dl: !!AUDIO.dl }; }, W[2]);
  say(bins.length === 1 && left.n === W[2].n && left.last === 7 && left.have && !left.dl, "a damaged download is thrown away: the file there stays as it was", left);
  for (let i = 0; i < 4; i++) { await page.evaluate(x => { AUDIO_AUTO_UPDATE_BYTES = x.n * 3; return audioHeal(x.i); }, W[2]); await (i < 2 ? tries(i + 2) : wait(450)); }
  say(bins.length === 3 && await page.evaluate(() => !!document.getElementById("audio-update")), "it keeps failing: three times the file's size at most, then the banner asks", { n: bins.length });
  serve = null;
  await page.click("#audio-update .audio-update-go").catch(() => {});
  say(await healed(W[2]) && await hear(W[2]) === "recording", "the banner's Repair mends a damaged file too");
  await page.evaluate(() => { AUDIO_AUTO_UPDATE_BYTES = 8 * 1048576; });
  // 7. missing, the first try fails: the next word from it tries again
  await start(); await ways.missing(W[3]); serve = r => r.abort();
  await hear(W[3]); await tries(1); serve = null;
  const tried = bins.length, robot = await hear(W[3]);
  say(tried === 1 && robot === "robot" && await healed(W[3]) && await hear(W[3]) === "recording", "a try that failed is made again with the next word", { tried, robot });
  // 8. Settings says it, and its Repair works
  await start(); await page.evaluate(x => { AUDIO_HEAL_WAIT_MS = 60000; return put(x.f, "x").then(() => audioHeal(x.i)); }, W[6]);
  const html = await page.evaluate(() => { const h = audioSettingsHtml(); clearTimeout(_aHealTimer); _aHealTimer = 0; AUDIO_HEAL_WAIT_MS = 100; return h; });
  say(/missing or damaged/.test(html) && />Repair</.test(html), "Settings names it, with Repair");
  await page.evaluate(() => audioDownload(audioPrefs().want));
  say(await healed(W[6]) && await page.evaluate(() => !audioNeedsRepair()), "Repair fetches the damaged file, nothing left to mend");
  // 9. many at once: one repair for all; each only once
  await start(); for (const x of W.slice(0, 5)) await ways.missing(x);
  await page.evaluate(xs => { AUDIO_HEAL_WAIT_MS = 400; xs.forEach(x => { audioHeal(x.i); audioHeal(x.i); }); }, W.slice(0, 5));
  for (const x of W.slice(0, 5)) await healed(x);
  say(bins.length === 5 && new Set(bins).size === 5 && manifests <= 2, "five broken files: one repair, each fetched once", { bins: bins.length, manifests });
  // 10. the log
  await page.evaluate(() => { AUDIO_HEAL_WAIT_MS = 100; });
  say(await page.evaluate(() => audioMissCount()) === misses0, "nothing in the voice log: every recording exists");
  // 11. the pack removed while a repair waits: it stays removed
  await start(); await ways.missing(W[0]);
  await page.evaluate(async x => { AUDIO_HEAL_WAIT_MS = 300; await audioHeal(x.i); await audioRemove(); }, W[0]);
  await wait(900);
  say(!bins.length && await page.evaluate(async () => !AUDIO.manifest && !AUDIO.dl && !(await (await _audioCache()).keys()).length), "the pack removed while a repair waits: it stays removed", bins);
  say(!errs.length, "no page errors", errs.slice(0, 3));
  await ctx.close();
}));
console.log(`\n${pass} passed, ${fail} failed`);
await browser.close(); process.exit(fail ? 1 : 0);
