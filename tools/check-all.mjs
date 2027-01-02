#!/usr/bin/env node
// The one-command regression check of both apps (PLAN-FR.md §9): runs every
// test suite the German and the French app have, serves the repo itself, and
// prints one line a check (pass / FAIL, seconds, its last line of output).
//
//   node tools/check-all.mjs                 # everything (over an hour)
//   node tools/check-all.mjs --fast          # without the long sims and the slow browser runs
//   node tools/check-all.mjs --only de       # the German app's checks (and the shared ones)
//   node tools/check-all.mjs --only fr       # the French app's checks (and the shared ones)
//   node tools/check-all.mjs --list          # the checks, without running them
//   node tools/check-all.mjs de.validate fr.t-unit   # some checks by name
//   node tools/check-all.mjs --jobs 3        # how many run at once (default: CPUs − 1, at most 3)
//   node tools/check-all.mjs --log DIR       # where each check's output goes (default: $TMPDIR/check-all)
//   node tools/check-all.mjs --compare DIR   # also compare pass/fail with an earlier run's DIR/summary.json
//
// Every check's whole output is kept in the log folder (<name>.log), with a
// summary.json (name → ok, seconds, last line) to compare a later run with:
// the German checks must pass exactly as they did before a change.
//
// Needs playwright-core (`npm install` once in tools/audio/tests) for the
// browser checks; the repo is served on :8765 from inside this process (an
// existing server on that port is used as is).
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import net from "node:net";
import { fileURLToPath } from "node:url";
import { serveRepo } from "./day/serve.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
const flag = k => argv.includes("--" + k);
const opt = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const fast = flag("fast"), only = opt("only", ""), list = flag("list");
const jobs = Math.max(1, +opt("jobs", Math.min(3, Math.max(1, os.cpus().length - 1))));
const logDir = path.resolve(opt("log", path.join(os.tmpdir(), "check-all")));
const compare = opt("compare", "");
const named = argv.filter((a, i) => !a.startsWith("--") && !(i > 0 && /^--(only|jobs|log|compare)$/.test(argv[i - 1])));
if (only && !["de", "fr"].includes(only)) { console.error('--only takes "de" or "fr"'); process.exit(2); }

// A check: name, app ("de" · "fr" · "both"), the script (from the repo root)
// and its arguments, env, slow (left out by --fast), browser (needs :8765).
const C = (name, app, script, args = [], o = {}) => ({ name, app, script, args, env: o.env || {}, slow: !!o.slow, browser: !!o.browser, needs: o.needs || "" });
const course = lang => {
  const L = lang === "fr" ? ["--lang", "fr"] : [], p = lang + ".", needs = lang === "fr" ? "js/course-fr.js" : "";
  return [
    C(p + "validate", lang, "tools/course/validate.mjs", L, { needs }),
    C(p + "t-unit", lang, "tools/course/t-unit.mjs", L, { needs }),
    ...(lang === "fr" ? ["1/2", "2/2"].map(n => C(p + "keys-" + n[0], lang, "tools/course/keys.mjs", [...L, "--part", n], { needs })) : [C(p + "keys", lang, "tools/course/keys.mjs", L, { needs })]),
    C(p + "t-course", lang, "tools/course/t-course.mjs", L, { browser: true, needs }),
    C(p + "t-width", lang, "tools/course/t-width.mjs", L, { browser: true, needs }),
    C(p + "t-read", lang, "tools/course/t-read.mjs", L, { browser: true, needs }),
    // 🎓 the mock with its listening, Today's texts: the engine, then the screens and the logs
    C(p + "t-mock", lang, "tools/course/t-mock.mjs", L, { needs }),
    C(p + "t-mock-ui", lang, "tools/course/t-mock-ui.mjs", L, { browser: true, needs }),
    C(p + "t-stuck", lang, "tools/course/t-stuck.mjs", [], { browser: true, needs, env: lang === "fr" ? { APP: "fr" } : {} }),
    C(p + "t-sides", lang, "tools/course/t-sides.mjs", [], { browser: true, needs, env: lang === "fr" ? { APP: "fr" } : {} }),
    ...(lang === "de" ? [
      C(p + "t-ux", lang, "tools/course/t-ux.mjs", [], { browser: true }),
      C(p + "t-edge", lang, "tools/course/t-edge.mjs", [], { browser: true }),
      C(p + "t-fixes", lang, "tools/course/t-fixes.mjs", [], { browser: true }),
      C(p + "t-fixes2", lang, "tools/course/t-fixes2.mjs", [], { browser: true }),
      C(p + "t-fixes3", lang, "tools/course/t-fixes3.mjs", [], { browser: true }),
      C(p + "t-stage1", lang, "tools/course/t-stage1.mjs", [], { browser: true, slow: true }),
      C(p + "t-writing", lang, "tools/course/t-writing.mjs", []),
    ] : [
      C(p + "t-edge", lang, "tools/course-fr/t-edge-fr.mjs", [], { browser: true, needs }),
      C(p + "t-upgrade", lang, "tools/course-fr/t-upgrade-fr.mjs", [], { browser: true, needs }),
    ]),
    C(p + "sim", lang, "tools/course/sim.mjs", lang === "fr" ? ["--app", "fr", "--on"] : [], { slow: true, needs }),
    C(p + "sim-app", lang, "tools/course/sim-app.mjs", [...L, "--days", "45"], { browser: true, slow: true, needs }),
    // (45 days end at the first Stage 1 lessons: a longer run, to the finish date, plays every lesson and the bonus)
    ...(lang === "fr" ? [C(p + "sim-app-long", lang, "tools/course/sim-app.mjs", [...L, "--days", "245", "--must", "s0.etre,s1.order,s1.neg2,s1.resp,s1.pc,s1.cod,s1.coi,s1.verbcod,s1.codcoi,s1.yen,s1.quel,s1.prep,s1.time,s1.conj,s1.modal,s1.savoir,s1.refl,s1.im,s1.pcim,s1.verbprep,s1.fu,s1.comp,s1.adv,s1.adj,s1.inf,s1.co,s1.tout,s1.impron,s1.recap,s2.rel,s2.relprep,s2.yen,s2.dpron,s2.sj,s2.sjuse,s2.conj,s2.quand,s2.indq,s2.disc,s2.pq,s2.cond,s2.cp,s2.ge,s2.pv,s2.on,s2.faire,s2.modpf,s2.connect,s2.oral,s2.relief,s2.neg3,s2.indef,s2.recap,s3.greet,s3.way,s3.shop,s3.food,s3.health,s3.travel,s3.opinion,s4.ps,s4.sjp,s4.fa,s4.ppacc,s4.nom,s4.pvx,s4.ne"], { browser: true, slow: true, needs })] : []),
  ];
};
// (a script that serves its own copy gets a port of its own)
let _port = 8900; const xport = () => String(_port++);
const CHECKS = [
  ...course("de"),
  ...course("fr"),
  // the verb track (both apps)
  C("vt.t-french", "fr", "tools/verb-track/t-french.mjs", [], { browser: true }),
  C("vt.t-french-parity", "fr", "tools/verb-track/t-french-parity.mjs", [], { browser: true }),
  C("vt.t-french-repair", "fr", "tools/verb-track/t-french-repair.mjs", [], { browser: true }),
  C("vt.test-content", "de", "tools/verb-track/test-content.mjs"),
  C("vt.test-content-fr", "fr", "tools/verb-track/test-content-fr.mjs"),
  C("vt.t-screens", "de", "tools/verb-track/t-screens.mjs", [], { browser: true }),
  C("vt.t-buttons", "de", "tools/verb-track/t-buttons.mjs", [], { browser: true }),
  C("vt.t-ui", "de", "tools/verb-track/t-ui.mjs", [], { browser: true }),
  // the study day: home, travel (both apps), the freeze across devices, the report
  C("day.t-travel", "de", "tools/day/t-travel.mjs", [], { slow: true }),
  C("day.t-travel-fr", "fr", "tools/day/t-travel.mjs", [], { slow: true, env: { APP: "fr", PORT: "8791" } }),
  C("day.t-trips", "de", "tools/day/t-trips.mjs", [], { slow: true }),
  C("day.t-freeze-sync", "de", "tools/day/t-freeze-sync.mjs", [], { browser: true }),
  C("day.t-dayend", "de", "tools/day/t-dayend.mjs", [], { browser: true }),
  // a Quick session never brings the text while anything else is left; build-it shows its words once
  C("day.t-quick", "de", "tools/day/t-quick.mjs", [], { browser: true }),
  C("day.t-quick-fr", "fr", "tools/day/t-quick.mjs", [], { browser: true, env: { APP: "fr" } }),
  // a double tap on Next never answers the next card
  C("day.t-stray-tap", "de", "tools/day/t-stray-tap.mjs", [], { browser: true }),
  C("day.t-stray-tap-fr", "fr", "tools/day/t-stray-tap.mjs", [], { browser: true, env: { APP: "fr" } }),
  // the tabs, the phone's back, the resets' question (js/nav.js)
  C("day.t-nav", "de", "tools/day/t-nav.mjs", [], { browser: true }),
  C("day.t-nav-fr", "fr", "tools/day/t-nav.mjs", [], { browser: true, env: { APP: "fr" } }),
  // 👵 Grandma mode, every tab of it (js/grandma.js)
  C("day.t-grandma", "de", "tools/day/t-grandma.mjs", [], { browser: true }),
  C("day.t-grandma-fr", "fr", "tools/day/t-grandma.mjs", [], { browser: true, env: { APP: "fr" } }),
  // 🎯 the placement test (js/placement.js): where it puts simulated learners, its screens, the weeks after it
  ...["t-place", "t-place-ui"].flatMap(n => [C("place." + n, "de", `tools/placement/${n}.mjs`, [], { browser: true }), C(`place.${n}-fr`, "fr", `tools/placement/${n}.mjs`, [], { browser: true, env: { APP: "fr" } })]),
  ...["0", "0.5", "1.5", "2.5"].flatMap(x => [["de", []], ["fr", ["--lang", "fr"]]].map(([a, L]) => C(`place.sim-${x}${a === "fr" ? "-fr" : ""}`, a, "tools/course/sim-app.mjs", [...L, "--place", x, "--days", "60"], { browser: true, slow: true }))),
  C("day.t-report", "de", "tools/day/t-report.mjs", [], { browser: true }),
  // a new word's typed checks survive leaving the session, at every card (in parts, so no one part is long)
  ...["de", "fr"].flatMap(app => ["quick", "regular", "long", "mess", "rest", "dues", "reload"].map(p => C(`day.t-unfinished-${p}${app === "fr" ? "-fr" : ""}`, app, "tools/day/t-unfinished.mjs", ["--part", p], { browser: true, env: app === "fr" ? { APP: "fr" } : {} }))),
  // quests
  // (every quest played to its end, morning and evening; in parts, so no one part is long)
  ...["de", "fr"].flatMap(app => ["morning", "evening"].flatMap(w => [1, 2, 3, 4, 5, 6].map(i => C(`quests.t-natural-${w}-${i}${app === "fr" ? "-fr" : ""}`, app, "tools/quests/t-natural.mjs", ["--when", w, "--part", `${i}/6`], { browser: true, slow: true, env: app === "fr" ? { APP: "fr" } : {} })))),
  C("quests.t-cosmetics", "de", "tools/quests/t-cosmetics.mjs", [], { browser: true }),
  C("quests.t-cosmetics-fr", "fr", "tools/quests/t-cosmetics.mjs", [], { browser: true, env: { APP: "fr" } }),
  C("quests.t-quests", "de", "tools/quests/t-quests.mjs", [], { browser: true, slow: true }),
  C("quests.t-quests-fr", "fr", "tools/quests/t-quests.mjs", [], { browser: true, slow: true, env: { APP: "fr" } }),
  // sync
  C("sync.test-merge", "both", "tools/sync/test-merge.mjs"),
  C("sync.test-local-pack", "both", "tools/sync/test-local-pack.mjs"),
  C("sync.sim-two-devices", "both", "tools/sync/sim-two-devices.mjs", [], { browser: true }),
  C("sync.sim-two-devices-fr", "fr", "tools/sync/sim-two-devices.mjs", [], { browser: true, env: { APP: "fr" } }),
  // the French decks: append-only and no gap with the German decks (tools/decks)
  C("decks.parity", "fr", "tools/decks/parity.mjs", ["--check"]),
  C("decks.append", "fr", "tools/decks/append.mjs", ["--check"]),
  // the German decks: no hint gives its card's answer while it is asked
  C("decks.hints", "de", "tools/decks/hints.mjs"),
  C("decks.hints-fr", "fr", "tools/decks/hints.mjs", ["fr"]),
  // the rest of the browser and sync tests, one name a script — here so none
  // goes stale unseen (three had, 22 Dec 2026)
  C("day.t-reverse-fr", "fr", "tools/day/t-reverse.mjs", [], { browser: true, env: { APP: "fr" } }),
  C("day.t-reverse", "de", "tools/day/t-reverse.mjs", [], { browser: true }),
  C("day.t-also-fr", "fr", "tools/day/t-also.mjs", [], { browser: true, slow: true, env: { PORT: xport(), APP: "fr" } }),
  ...["t-also", "t-bonus", "t-freeze-fuzz", "t-home-ab", "t-leave", "t-mixup", "t-scroll", "t-sounds"].map(n => C("day." + n, "de", `tools/day/${n}.mjs`, [], { browser: true, slow: true, env: { PORT: xport() } })),
  ...["t-bonus-reroll", "t-daycomplete-shield", "t-lucky", "t-stuck", "t-rules"].map(n => C("quests." + n, "de", `tools/quests/${n}.mjs`, [], { browser: true, slow: true, env: { PORT: xport() } })),
  ...["test-hub", "test-hub-marks", "test-usage-archive", "test-voice-log"].map(n => C("sync." + n, "de", `tools/sync/${n}.mjs`, [], { browser: true, slow: true, env: { PORT: xport() } })),
  ...["t-adopt", "t-alwayson", "t-drill", "t-drillsweep", "t-flows", "t-forms", "t-gamesweep", "t-gameverbs", "t-logs", "t-plan", "t-plural", "t-quiz", "t-review", "t-sentences", "t-session", "t-sheetday", "t-slots-edge", "t-slots-tense", "t-strays", "t-switch", "t-tense", "t-typing", "t-umlaut", "test-sync"].map(n => C("vt." + n, "de", `tools/verb-track/${n}.mjs`, [], { browser: true, slow: true, env: { PORT: xport() } })),
  ...["t-adopt", "t-alwayson", "t-drill", "t-drillsweep", "t-forms", "t-gameverbs", "t-plan", "t-session", "t-sheetday", "t-tense"].map(n => C(`vt.${n}-fr`, "fr", `tools/verb-track/${n}.mjs`, [], { browser: true, slow: true, env: { APP: "fr" } })),
  // (every game × rank takes over ten minutes: in parts, by game)
  C("vt.t-gamematrix-menu", "de", "tools/verb-track/t-gamematrix.mjs", [], { browser: true, slow: true, env: { PART: "menu,runs" } }),
  ...["match,blitz,rain", "gender,listen,plural", "cloze,scramble,builder", "cases,conj,timeline,boss", "thread,truefalse,typerush,timer"].map((g, i) =>
    C("vt.t-gamematrix-" + (i + 1), "de", "tools/verb-track/t-gamematrix.mjs", [], { browser: true, slow: true, env: { PART: "ranks,twists,bonus,rankup", ONLY: g } })),
  C("day.t-sounds-fr", "fr", "tools/day/t-sounds.mjs", [], { browser: true, slow: true, env: { APP: "fr", PORT: xport() } }),
  C("sync.test-hub-fr", "fr", "tools/sync/test-hub.mjs", [], { browser: true, slow: true, env: { APP: "fr", PORT: xport() } }),
  // the German app's own tests that hold as they are on the French one (Session 12) —
  // the rest of them play German words, and the French app has its own (t-french…)
  ...["t-screens", "t-switch", "t-typing"].map(n => C(`vt.${n}-fr`, "fr", `tools/verb-track/${n}.mjs`, [], { browser: true, env: { APP: "fr" } })),
  ...["t-gamesweep", "t-slots-edge", "t-slots-tense"].map(n => C(`vt.${n}-fr`, "fr", `tools/verb-track/${n}.mjs`, [], { browser: true, slow: true, env: { APP: "fr" } })),
  ...["t-bonus", "t-dayend", "t-leave", "t-report", "t-scroll"].map(n => C(`day.${n}-fr`, "fr", `tools/day/${n}.mjs`, [], { browser: true, slow: true, env: { APP: "fr", PORT: xport() } })),
  ...["t-bonus-reroll", "t-daycomplete-shield", "t-lucky", "t-stuck", "t-rules"].map(n => C(`quests.${n}-fr`, "fr", `tools/quests/${n}.mjs`, [], { browser: true, slow: true, env: { APP: "fr", PORT: xport() } })),
  ...["test-usage-archive", "test-voice-log"].map(n => C(`sync.${n}-fr`, "fr", `tools/sync/${n}.mjs`, [], { browser: true, slow: true, env: { APP: "fr", PORT: xport() } })),
  C("vt.t-gamematrix-menu-fr", "fr", "tools/verb-track/t-gamematrix.mjs", [], { browser: true, slow: true, env: { APP: "fr", PART: "menu,runs" } }),
  ...["match,blitz,rain", "gender,listen,plural", "cloze,scramble,builder", "cases,conj,timeline,boss", "thread,truefalse,typerush,timer"].map((g, i) =>
    C(`vt.t-gamematrix-${i + 1}-fr`, "fr", "tools/verb-track/t-gamematrix.mjs", [], { browser: true, slow: true, env: { APP: "fr", PART: "ranks,twists,bonus,rankup", ONLY: g } })),
  // both apps side by side: every screen has the same parts, and none speaks of the other's language
  C("parity.screens", "both", "tools/fr-parity/t-screens-parity.mjs", [], { browser: true }),
  // voice (both apps)
  C("audio.tests", "both", "tools/audio/tests/run.mjs", ["pack", "games", "flag", "flagspam", "say", "heal", "logs", "runtime"], { slow: true }),
  C("audio.update", "both", "tools/audio/tests/run.mjs", ["update"], { slow: true }),
];

let checks = CHECKS.filter(c => (!only || c.app === only || c.app === "both") && (!fast || !c.slow) && (!named.length || named.includes(c.name)));
for (const n of named) if (!CHECKS.some(c => c.name === n)) { console.error(`unknown check "${n}" (--list shows them)`); process.exit(2); }
if (list) {
  for (const c of CHECKS) console.log(`${c.name.padEnd(24)} ${c.app.padEnd(5)} ${c.slow ? "slow " : "     "}${c.browser ? "browser " : "        "}node ${c.script} ${c.args.join(" ")}${Object.keys(c.env).length ? "  (" + Object.entries(c.env).map(([k, v]) => k + "=" + v).join(" ") + ")" : ""}`);
  process.exit(0);
}

fs.mkdirSync(logDir, { recursive: true });
const portBusy = port => new Promise(ok => { const s = net.connect(port, "127.0.0.1"); s.once("connect", () => { s.end(); ok(true); }); s.once("error", () => ok(false)); });
const server = checks.some(c => c.browser) && !(await portBusy(8765)) ? await serveRepo(8765) : null;

const lastLine = out => (out.trim().split("\n").reverse().find(l => l.trim()) || "").replace(/\x1b\[[0-9;]*m/g, "").trim().slice(0, 110);
function run(c) {
  if (c.needs && !fs.existsSync(path.join(ROOT, c.needs))) return Promise.resolve({ name: c.name, ok: null, secs: 0, last: `not built yet (${c.needs})` });
  const t0 = Date.now(), file = path.join(ROOT, c.script);
  return new Promise(done => {
    const log = fs.createWriteStream(path.join(logDir, c.name + ".log"));
    let out = "";
    const p = spawn(process.execPath, [file, ...c.args], { cwd: path.dirname(file), env: { ...process.env, ...c.env } });
    const take = b => { out += b; if (out.length > 4e6) out = out.slice(-2e6); log.write(b); };
    p.stdout.on("data", take); p.stderr.on("data", take);
    p.on("close", code => { log.end(); done({ name: c.name, ok: code === 0, secs: Math.round((Date.now() - t0) / 1000), last: lastLine(out) }); });
  });
}

console.log(`${checks.length} checks, ${jobs} at a time — output in ${logDir}\n`);
const results = [], queue = [...checks];
const show = r => console.log(`${r.ok === null ? "  –  " : r.ok ? " ok  " : "FAIL "} ${r.name.padEnd(24)} ${String(r.secs).padStart(4)}s  ${r.last}`);
await Promise.all(Array.from({ length: jobs }, async () => { for (let c; (c = queue.shift());) { const r = await run(c); results.push(r); show(r); } }));
if (server) server.close();

const order = new Map(checks.map((c, i) => [c.name, i]));
results.sort((a, b) => order.get(a.name) - order.get(b.name));
fs.writeFileSync(path.join(logDir, "summary.json"), JSON.stringify(Object.fromEntries(results.map(r => [r.name, { ok: r.ok, secs: r.secs, last: r.last }])), null, 1));
const failed = results.filter(r => r.ok === false), skipped = results.filter(r => r.ok === null);
console.log(`\n${results.length - failed.length - skipped.length} passed, ${failed.length} failed${skipped.length ? `, ${skipped.length} not built yet` : ""}`);
if (failed.length) console.log("FAILED: " + failed.map(r => r.name).join(", "));
let changed = [];
if (compare) {
  const before = JSON.parse(fs.readFileSync(path.join(path.resolve(compare), "summary.json"), "utf8"));
  changed = results.filter(r => before[r.name] && before[r.name].ok !== r.ok);
  console.log(changed.length ? "CHANGED from " + compare + ": " + changed.map(r => `${r.name} ${before[r.name].ok} → ${r.ok}`).join(", ") : `same pass/fail as ${compare}`);
}
process.exit(failed.length || changed.length ? 1 : 0);
