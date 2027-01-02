#!/usr/bin/env node
// Runs the voice tests in a real browser (Chromium via Playwright). Never
// calls the real Google: the update scenario uses fake_google.py.
//
//   node tools/audio/tests/run.mjs            # all of them (about 5 minutes)
//   node tools/audio/tests/run.mjs pack flag  # some of them
//
//   pack    the published packs in the app: download, every deck text finds its
//           recording, every clip decodes, sound starts fast, no page errors
//   games   every game in both languages runs with the packs, no page errors
//   flag    the ⚑ flag and the "Copy voice log" row
//   flagspam  the ⚑ hammered: taps, clicks and keys on it, in its sheet and all around it, on every
//           kind of card, both apps (SECS=60 SEED=1: how long, which order)
//   say     hearing German inside the exercises: said once answered, never
//           before; revealed words and sentences play on a tap; selections
//           in a sheet; principal-part hints shortened while asked; French untouched
//   heal    a recording's file missing or damaged on the phone mends itself,
//           within its limits, and never at the cost of what is there
//   logs    usage and learning logs: day attribution, quits and abandoned runs,
//           history kept through a cloud load, mistake types, report building
//   runtime the phrases the app makes while it runs (verb forms, grammar
//           sheets…): state/<lang>/runtime.tsv is exactly what the app says
//           now, and the published pack has a recording for every text
//           (but those of the lessons in state/waiting.json, left for a month with room)
//   update  adding decks later, on a fresh copy with no work folder: the update
//           routine (run_all.py full) records only what is new, then a phone
//           that has the current pack updates by itself, fetches only the
//           changed files, and every card (new ones too) plays its recording
//
// Needs node 18+, python 3, ffmpeg; installs playwright-core here on first run.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import net from "node:net";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const ALL = ["pack", "games", "flag", "flagspam", "say", "heal", "logs", "runtime", "update"];
const want = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
for (const w of want) if (!ALL.includes(w)) { console.error(`unknown test "${w}" (choose from ${ALL.join(", ")})`); process.exit(2); }

if (!fs.existsSync(path.join(HERE, "node_modules", "playwright-core"))) {
  console.log("installing playwright-core (first run)…");
  const r = spawnSync("npm", ["install", "--no-audit", "--no-fund", "--silent"], { cwd: HERE, stdio: "inherit" });
  if (r.status !== 0) process.exit(1);
}

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "voice-tests-"));
const OUT = path.join(TMP, "out"); fs.mkdirSync(OUT);

// A plain static server: no caching headers, so a swapped file is always seen.
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".bin": "application/octet-stream", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json" };
function serve(root) {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(root, p);
    if (!path.resolve(f).startsWith(path.resolve(root))) { res.writeHead(403); return res.end(); }
    try { if (fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); } catch (e) {}
    fs.readFile(f, (err, buf) => {
      if (err) { res.writeHead(404); return res.end("not found"); }
      res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-store" });
      res.end(buf);
    });
  });
  return new Promise(r => srv.listen(0, "127.0.0.1", () => r({ srv, base: `http://localhost:${srv.address().port}` })));
}
const freePort = () => new Promise(r => { const s = net.createServer().listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });
function run(cmd, args, opts = {}) {
  return new Promise(resolve => {
    const p = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"], ...opts });
    let out = "";
    p.stdout.on("data", d => { out += d; if (opts.echo !== false) process.stdout.write(d); });
    p.stderr.on("data", d => { out += d; if (opts.echo !== false) process.stdout.write(d); });
    p.on("close", code => resolve({ code, out }));
  });
}
// The site as GitHub Pages serves it: the repo's files, linked (not copied).
function siteFrom(src, dst, copy = []) {
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src)) {
    if ([".git", "tools", "node_modules"].includes(f)) continue;
    if (copy.includes(f)) continue;
    fs.symlinkSync(path.join(src, f), path.join(dst, f));
  }
  return dst;
}

const results = [];
const servers = [];
let fake = null;
try {
  const { srv, base } = await serve(siteFrom(ROOT, path.join(TMP, "site")));
  servers.push(srv);
  const env = { ...process.env, BASE: base, OUT };
  if (want.includes("flagspam")) {
    console.log("\n━━ flagspam ━━");
    const two = await Promise.all(["de", "fr"].map(l => run("node", [path.join(HERE, "test_flagspam.mjs")], { env: { ...env, LANG_APP: l }, echo: false })));
    two.forEach(r => console.log(r.out));
    results.push(["flagspam", two.every(r => r.code === 0)]);
  }
  for (const name of ["pack", "games", "flag", "say", "heal", "logs"].filter(n => want.includes(n))) {
    console.log(`\n━━ ${name} ━━`);
    const r = await run("node", [path.join(HERE, `test_${name}.mjs`)], { env });
    results.push([name, r.code === 0]);
  }

  if (want.includes("runtime")) {
    console.log("\n━━ runtime ━━");
    let ok = true;
    for (const lang of ["de", "fr"]) {
      const c = await run("node", [path.join(ROOT, "tools/audio/runtime.mjs"), "--lang", lang, "--check"], { echo: false });
      const st = await run("node", [path.join(ROOT, "tools/audio/status.mjs"), "--lang", lang, "--waiting"], { echo: false });
      console.log(`  ${c.code === 0 ? "✓" : "✗ FAIL:"} ${lang}: runtime.tsv ${c.code === 0 ? "matches what the app says" : "is out of date — run tools/audio/runtime.mjs --lang " + lang}`);
      console.log(`  ${st.code === 0 ? "✓" : "✗ FAIL:"} ${lang}: ${(st.out.split("\n")[0] || "").replace(/^\w+: /, "")}; the rest is what state/waiting.json leaves for a later month${(st.out.match(/^  (not on|recorded:).*/gm) || []).join("")}`);
      ok = ok && c.code === 0 && st.code === 0;
    }
    results.push(["runtime", ok]);
  }

  if (want.includes("update")) {
    console.log("\n━━ update ━━");
    // 1. a fresh copy of the repo, without the work folder (as a new session has it)
    const SIM = path.join(TMP, "sim");
    fs.cpSync(ROOT, SIM, { recursive: true, filter: s => !/[\\/](\.git|node_modules|__pycache__)$/.test(s) && !s.startsWith(path.join(ROOT, "tools", "audio", "work")) });
    // the fake Google costs nothing: the real month's count (maybe near the cap) must not stop it
    fs.rmSync(path.join(SIM, "tools", "audio", "state", "usage.json"), { force: true });
    // (…and has no 200-a-minute limit to respect)
    const sy = path.join(SIM, "tools", "audio", "synth.py");
    fs.writeFileSync(sy, fs.readFileSync(sy, "utf8").replace('"--per-minute", type=int, default=180', '"--per-minute", type=int, default=60000'));
    const gport = await freePort();
    fake = spawn("python3", [path.join(HERE, "fake_google.py"), String(gport), "injected-key"], { stdio: "ignore" });
    await new Promise(r => setTimeout(r, 800));
    const genv = { ...process.env, GOOGLE_TTS_ENDPOINT: `http://127.0.0.1:${gport}/v1/text:synthesize` };
    delete genv.AUDIO_WORK; delete genv.GOOGLE_TTS_API_KEY;
    // 2. texts still waiting for a month with room (up to a whole session's) are made first: the phone
    //    of this test has a complete pack, and the update is the deck edit alone
    const WAIT = path.join(TMP, "before"), full = () => run("python3", [path.join(SIM, "tools", "audio", "run_all.py"), "full"], { cwd: SIM, env: genv, echo: false });
    const w = await full();
    if (w.code !== 0) console.log("  ✗ FAIL: recording what was waiting (exit " + w.code + ")\n" + w.out.slice(-600));
    for (const d of ["de", "fr", "audio"]) fs.cpSync(path.join(SIM, d), path.join(WAIT, d), { recursive: true });
    fs.rmSync(path.join(SIM, "tools", "audio", "work"), { recursive: true, force: true });
    // 3. deck edits: a new German deck, one card removed, one sentence edited, a new French conjugation card
    const deF = path.join(SIM, "de", "jm_deck_sammy.js");
    let de = fs.readFileSync(deF, "utf8");
    const end = de.lastIndexOf("  ]\n};");
    if (end < 0) throw new Error("unexpected end of de/jm_deck_sammy.js");
    const lines = de.slice(0, end).split("\n");
    const cards = lines.map((l, i) => /^\s+\{ en:/.test(l) ? i : -1).filter(i => i >= 0);
    lines.splice(cards[cards.length - 1], 1);                                  // remove the last card
    const ed = cards[cards.length - 2];
    lines[ed] = lines[ed].replace(/(examples:\[\{de:")([^"]*?)([.!?]?)"/, (m, a, b) => `${a}${b}, wirklich."`);   // edit a sentence
    de = lines.join("\n") + `    {
      id: "module_test", name: "Test deck", icon: "🧗",
      words: [
        { en:"climber", de:"der Bergsteiger, -", hint:"masc, noun", examples:[{de:"Der Bergsteiger erreicht den Gipfel.",en:"The climber reaches the summit."}] },
        { en:"to climb", de:"klettern", hint:"verb", examples:[{de:"Wir klettern jeden Samstag.",en:"We climb every Saturday."}], conjugation:"klettern, klettert, kletterte, ist geklettert" },
        { en:"either today or tomorrow", de:"entweder heute … oder morgen", hint:"phrase", examples:[{de:"Wir fahren entweder heute oder morgen.",en:"We leave either today or tomorrow."}] },
      ]
    },
` + de.slice(end);
    fs.writeFileSync(deF, de);
    const frF = path.join(SIM, "fr", "french_decks_a1.js");
    const fr = fs.readFileSync(frF, "utf8").split("\n");
    const at = fr.findIndex(l => / — ils", fr:"/.test(l));
    if (at >= 0) fr.splice(at + 1, 0, `        { en:"courir — ils", fr:"courent", hint:"correr", examples:[{fr:"Ils courent dans le parc.",en:"Ellos corren en el parque."}] },`);
    fs.writeFileSync(frF, fr.join("\n"));
    // …and a new line said by a man (runtime.mjs writes this list from the course): made in the second voice
    const HIS = "Der Bergsteiger hat heute, glaube ich, kein Seil dabei.";
    fs.appendFileSync(path.join(SIM, "tools", "audio", "state", "de", "runtime.tsv"), `s\tmodule_test\t♂ ${HIS}\n`);
    // 4. the documented routine again
    const r = await full();
    for (const l of r.out.split("\n")) if (/to record|clips to make|reusing|shards changed|have a recording|⚠|STOPPED|Error/.test(l)) console.log("  " + l.trim());
    const routineOk = r.code === 0 && /de: \d+\/\d+ texts have a recording \(100\.0%\)/.test(r.out) && /fr: \d+\/\d+ texts have a recording \(100\.0%\)/.test(r.out);
    console.log(routineOk ? "  ✓ the update routine recorded only what was new, 100% coverage" : "  ✗ FAIL: the update routine (exit " + r.code + ")");
    // 5. a phone with the current pack sees the new decks and pack published
    const SITE = siteFrom(ROOT, path.join(TMP, "site3"), ["de", "fr", "audio"]);
    fs.mkdirSync(path.join(SITE, "audio"));
    const s3 = await serve(SITE); servers.push(s3.srv);
    const u = await run("node", [path.join(HERE, "test_update.mjs")], { env: { ...process.env, OLD: WAIT, NEW: SIM, SITE, BASE: s3.base } });
    // 6. the second voice: the men's lines, and only those, were made with it; its mark was never sent
    const log = (await (await fetch(`http://127.0.0.1:${gport}/log`)).json()).requests.filter(x => x.text);
    const men = new Set(["de", "fr"].flatMap(l => JSON.parse(fs.readFileSync(path.join(SIM, "tools", "audio", "work", l, "texts.json"), "utf8"))).filter(t => t.text.startsWith("♂ ")).map(t => t.text.slice(2).replace(/…/g, "...")));
    const his = new Set(log.filter(x => !x.voice.endsWith("-Aoede")).map(x => x.text.replace(/ \[pause( short)?\]/g, "")));
    const two = men.has(HIS) && his.has(HIS) && [...his].every(t => men.has(t)) && !log.some(x => x.text.includes("♂") || (x.voice.endsWith("-Aoede") && men.has(x.text.replace(/ \[pause( short)?\]/g, ""))));
    console.log(two ? `  ✓ the new man's line, and only his, was made with the man's voice, and the mark was never sent` : "  ✗ FAIL: the second voice");
    results.push(["update", routineOk && u.code === 0 && two]);
  }
} finally {
  if (fake) fake.kill();
  for (const s of servers) s.close();
}
console.log("\n━━ summary ━━");
for (const [n, good] of results) console.log(`  ${good ? "✓" : "✗"} ${n}`);
console.log(`  screenshots: ${OUT}`);
process.exit(results.every(([, g]) => g) ? 0 : 1);
