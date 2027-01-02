#!/usr/bin/env node
// Runs the checks of both apps (the list: checks.mjs), several at a time,
// and prints one line each: pass / FAIL, seconds, its last line of output.
// How much to run:
//
//   node tools/check-all.mjs --changed       # while coding: what your changes touch
//   node tools/check-all.mjs --commit        # before a commit: every quick check + the slow ones your changes touch
//   node tools/check-all.mjs                 # before a release: everything (GitHub does this on every push to a branch)
//   node tools/check-all.mjs --failed        # only what failed last time
//   node tools/check-all.mjs de.validate fr.t-unit   # some, by name (day.* works too)
//
//   --since REF     what counts as changed: everything since REF (default: origin/main) and not yet committed
//   --fast          without the slow ones · --only de | fr: one app's (and the shared ones)
//   --list          just say what would run
//   --jobs 5        how many at once (default: one more than the CPUs, less when memory is short)
//   --shard 2/6     the second of six equal parts (for six machines)
//   --log DIR       where the output goes (default: $TMPDIR/check-all): <name>.log each, summary.json
//   --compare DIR   also compare pass/fail with an earlier run's DIR/summary.json
//   --save-times    keep this run's times and counts in check-times.json (the order and the parts go by them)
//   --map           run with a note of which function each check uses → check-map.json (--changed goes by it)
//
// Every check believes it is the same day and throws the same dice, so a run
// says the same thing twice. Others: TEST_DATE=2027-03-28, TEST_SEED=7 or
// random (lib/time.mjs); a red line names the command that plays it again.
//
// A check that fails is run once more, alone. Passing then doesn't make it
// pass: it's called UNRELIABLE and the run still fails — something in it
// depends on luck or on time, and that is a bug too. So is a check that says
// it passed without having checked anything.
//
// Needs playwright-core: `npm install` once in tools/audio/tests.
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { serveRepo } from "./day/serve.mjs";
import { CHECKS } from "./checks.mjs";
import { pickChanged } from "./check-pick.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TIMES = path.join(ROOT, "tools/check-times.json"), MAP = path.join(ROOT, "tools/check-map.json");
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { return d; } };
const argv = process.argv.slice(2), VALUED = ["only", "jobs", "log", "compare", "shard", "since"];
const flag = k => argv.includes("--" + k);
const opt = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const die = m => { console.error(m); process.exit(2); };
for (const a of argv) if (a.startsWith("--") && ![...VALUED, "changed", "commit", "failed", "fast", "list", "save-times", "map"].includes(a.slice(2))) die(`unknown option ${a}`);
const only = opt("only", ""), list = flag("list"), mapping = flag("map");
const logDir = path.resolve(opt("log", path.join(os.tmpdir(), "check-all"))), LAST = path.join(logDir, "summary.json");
const named = argv.filter((a, i) => !a.startsWith("--") && !(i > 0 && VALUED.includes(argv[i - 1].slice(2))));
if (only && !["de", "fr"].includes(only)) die('--only takes "de" or "fr"');
const times = readJson(TIMES, {}), cost = c => (times[c.name] || {}).secs || 60; // (a new one: a minute, until timed)

// ── which ones ──
const twice = CHECKS.map(c => c.name).filter((n, i, a) => a.indexOf(n) !== i);
if (twice.length) die(`two checks with one name: ${twice.join(", ")}`);
const gone = CHECKS.filter(c => !fs.existsSync(path.join(ROOT, c.script)));
if (gone.length) die(`no such script: ${gone.map(c => c.script).join(", ")}`);
const like = n => new RegExp("^" + n.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$");
for (const n of named) if (!CHECKS.some(c => like(n).test(c.name))) die(`unknown check "${n}" (--list shows them)`);
let checks = CHECKS.filter(c => !only || c.app === only || c.app === "both");
if (flag("fast")) checks = checks.filter(c => !c.slow);
if (named.length) checks = checks.filter(c => named.some(n => like(n).test(c.name)));
if (flag("failed")) {
  const last = readJson(LAST, null);
  if (!last) die(`no earlier run in ${logDir}`);
  checks = checks.filter(c => last[c.name] && last[c.name].ok === false);
}
if (flag("changed") || flag("commit")) {
  const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
  const last = readJson(LAST, {}), p = pickChanged({ root: ROOT, git, since: opt("since", "origin/main"), map: readJson(MAP, null), checks: CHECKS });
  p.why.forEach(l => console.log(l));
  checks = checks.filter(c => p.names.has(c.name) || flag("commit") && !c.slow || (last[c.name] || {}).ok === false);
}
const [shard, shards] = opt("shard", "1/1").split("/").map(Number);
if (!(shard >= 1 && shard <= shards)) die("--shard takes 2/6");
if (shards > 1) { // (the longest to whoever has least so far: parts that end together)
  const load = Array.from({ length: shards }, () => ({ secs: 0, of: [] }));
  [...checks].sort((a, b) => cost(b) - cost(a) || (a.name < b.name ? -1 : 1)).forEach(c => { const l = load.reduce((x, y) => y.secs < x.secs ? y : x); l.secs += cost(c); l.of.push(c); });
  checks = load[shard - 1].of;
}
const free = os.availableParallelism ? os.availableParallelism() : os.cpus().length;
const jobs = Math.max(1, +opt("jobs", Math.min(free + 1, Math.max(1, Math.floor(os.totalmem() / 2.5e9)))));
const mins = Math.round(Math.max(checks.reduce((n, c) => n + cost(c), 0) / jobs, ...checks.map(cost), 0) / 6) / 10;
if (list) {
  for (const c of checks) console.log(`${c.name.padEnd(30)} ${c.app.padEnd(5)} ${c.slow ? "slow " : "     "}${String(cost(c)).padStart(4)}s  node ${c.script} ${c.args.join(" ").slice(0, 60)}${Object.keys(c.env).length ? "  (" + Object.entries(c.env).map(([k, v]) => k + "=" + v).join(" ") + ")" : ""}`);
  console.log(`\n${checks.length} checks, about ${mins} min with ${jobs} at a time`);
  process.exit(0);
}
// A test script nobody runs goes stale unseen: every t-*.mjs / test-*.mjs is in the list, or says here why not.
const NOT_RUN = ["tools/course-fr/t-course-fr.mjs", "tools/course-fr/t-unit-fr.mjs"]; // (tools/course/t-course.mjs, t-unit.mjs --lang fr run them)
const scripts = new Set(CHECKS.map(c => c.script)), walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => e.name === "node_modules" ? [] : e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]);
const unlisted = walk("tools").filter(f => /\/(t-[^/]*\.mjs|test[-_][^/]*\.(mjs|py))$/.test(f) && !scripts.has(f) && !NOT_RUN.includes(f) && !f.startsWith("tools/audio/tests/"));

// ── running ──
const SEED = process.env.TEST_SEED === "random" ? String(Math.floor(Math.random() * 1e6)) : process.env.TEST_SEED || "1";
const { TEST_DATE } = await import("./lib/time.mjs");
fs.mkdirSync(logDir, { recursive: true });
const shared = path.join(logDir, "shared"); fs.rmSync(shared, { recursive: true, force: true }); fs.mkdirSync(shared); // ($SHARED: what one part works out for the others)
const hits = {}; // (--map: function → the checks that called it)
const note = (fn, name) => { (hits[fn] = hits[fn] || new Set()).add(name); };
const server = mapping ? null : await serveRepo();
const lines = out => out.replace(/\x1b\[[0-9;]*m/g, "").trim().split("\n").map(l => l.trim()).filter(Boolean);
// How many things it checked, as far as it says: its ✓ lines, or the numbers it adds up itself.
const pointsOf = out => Math.max((out.match(/^\s*(✓|ok\b)/gm) || []).length, ...[...out.matchAll(/(\d+) (?:passed|done|checks? ok|tests in)\b/g)].map(m => +m[1]), 0);
const running = new Set();
process.on("SIGINT", () => { running.forEach(p => { try { process.kill(-p.pid, "SIGKILL"); } catch (e) {} }); process.exit(130); });
const again = c => `node tools/check-all.mjs ${c.name}`;
async function run(c, file = c.name + ".log") {
  const t0 = performance.now(), log = fs.createWriteStream(path.join(logDir, file));
  const srv = mapping ? await serveRepo(0, { hit: fn => note(fn, c.name) }) : server;
  const limit = (times[c.name] ? Math.max(600, cost(c) * 8) : 3600) * (process.env.REALTIME === "1" ? 5000 : 1000);
  const r = await new Promise(done => {
    let out = "", late = false;
    const p = spawn(...(/\.py$/.test(c.script) ? ["python3", [path.join(ROOT, c.script), ...c.args]] : [process.execPath, ["--import", path.join(ROOT, "tools/lib/time.mjs"), path.join(ROOT, c.script), ...c.args]]), { cwd: path.dirname(path.join(ROOT, c.script)), detached: true,
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1", TEST_DATE, TEST_SEED: SEED, BASE: `http://localhost:${srv.address().port}`, SHARED: shared, ...(mapping ? { COVER: path.join(shared, c.name + ".cover") } : {}), ...c.env } });
    running.add(p);
    const stop = setTimeout(() => { late = true; try { process.kill(-p.pid, "SIGKILL"); } catch (e) {} }, limit);
    const take = b => { out += b; if (out.length > 4e6) out = out.slice(-2e6); log.write(b); };
    p.stdout.on("data", take); p.stderr.on("data", take);
    p.on("close", code => {
      clearTimeout(stop); running.delete(p); log.end();
      const secs = Math.round((performance.now() - t0) / 1000), points = pointsOf(out), ls = lines(out);
      const nothing = code === 0 && (!ls.length || /\b0 passed, 0 failed\b/.test(out) && !points);
      done({ name: c.name, ok: code === 0 && !nothing && !late, secs, points, last: late ? `still running after ${Math.round(limit / 60000)} min — stopped` : nothing ? "checked nothing" : (ls.at(-1) || "").slice(0, 110), bad: ls.filter(l => /✗|FAIL/.test(l)).slice(0, 3) });
    });
  });
  if (mapping) { srv.close(); const f = path.join(shared, c.name + ".cover"); if (fs.existsSync(f)) fs.readFileSync(f, "utf8").split("\n").forEach(fn => fn && note(fn, c.name)); }
  return r;
}
console.log(`${checks.length} checks, ${jobs} at a time, about ${mins} min — ${TEST_DATE === "real" ? "today's date" : "as if on " + TEST_DATE}, dice ${SEED} — output in ${logDir}\n`);
const t0 = performance.now(), results = [], queue = [...checks].sort((a, b) => cost(b) - cost(a)); // (the longest first: none left running alone at the end)
const show = r => {
  const was = (times[r.name] || {}).points || 0;
  console.log(`${r.ok ? " ok  " : "FAIL "} ${r.name.padEnd(30)} ${String(r.secs).padStart(4)}s  ${r.last}${r.ok && was && r.points < was * 0.9 ? `   ⚠ checked ${r.points} things, it was ${was}` : ""}`);
  if (!r.ok) r.bad.forEach(l => console.log("        " + l.slice(0, 200)));
};
await Promise.all(Array.from({ length: jobs }, async () => { for (let c; (c = queue.shift());) { const r = await run(c); results.push(r); show(r); } }));

// once more, alone: is it broken, or can't it make up its mind?
const red = results.filter(r => !r.ok);
if (red.length && red.length <= 12 && !mapping) {
  console.log(`\nagain, one at a time: ${red.map(r => r.name).join(", ")}`);
  for (const r of red) { const b = await run(checks.find(c => c.name === r.name), r.name + ".again.log"); r.unreliable = b.ok; console.log(`${b.ok ? "UNRELIABLE" : "FAIL again"} ${r.name}${b.ok ? " — failed, then passed: it depends on luck or time, and that needs fixing" : ""}`); }
}
if (server) server.close();

const order = new Map(CHECKS.map((c, i) => [c.name, i]));
results.sort((a, b) => order.get(a.name) - order.get(b.name));
const earlier = flag("failed") || flag("changed") || flag("commit") || named.length ? readJson(LAST, {}) : {}; // (a part of the checks: the others keep what they last said)
fs.writeFileSync(LAST, JSON.stringify({ ...earlier, ...Object.fromEntries(results.map(r => [r.name, { ok: r.ok, ...(r.unreliable ? { unreliable: true } : {}), secs: r.secs, points: r.points, last: r.last }])) }, null, 1));
if (flag("save-times")) {
  const keep = Object.fromEntries(CHECKS.filter(c => times[c.name]).map(c => [c.name, times[c.name]]));
  results.filter(r => r.ok).forEach(r => { keep[r.name] = { secs: r.secs, points: r.points }; });
  fs.writeFileSync(TIMES, "{\n" + Object.keys(keep).sort((a, b) => order.get(a) - order.get(b)).map(n => ` ${JSON.stringify(n)}: ${JSON.stringify(keep[n])}`).join(",\n") + "\n}\n");
}
if (mapping) {
  const names = results.map(r => r.name), old = readJson(MAP, { checks: [], fns: {} }), ran = new Set(names);
  for (const [fn, is] of Object.entries(old.fns)) is.forEach(i => { const n = old.checks[i]; if (!ran.has(n) && order.has(n)) note(fn, n); });
  const all = CHECKS.map(c => c.name).filter(n => ran.has(n) || old.checks.includes(n)), at = new Map(all.map((n, i) => [n, i]));
  fs.writeFileSync(MAP, `{"checks":${JSON.stringify(all)},\n"fns":{\n` + Object.keys(hits).sort().map(fn => `${JSON.stringify(fn)}:${JSON.stringify([...hits[fn]].map(n => at.get(n)).sort((a, b) => a - b))}`).join(",\n") + "\n}}\n");
}
const failed = results.filter(r => !r.ok), shaky = failed.filter(r => r.unreliable), points = results.reduce((n, r) => n + r.points, 0);
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed — ${points} things checked in ${Math.round((performance.now() - t0) / 6000) / 10} min`);
if (failed.length > shaky.length) console.log("FAILED: " + failed.filter(r => !r.unreliable).map(r => r.name).join(", "));
if (shaky.length) console.log("UNRELIABLE (failed, then passed — still a failure): " + shaky.map(r => r.name).join(", "));
if (failed.length) console.log(`play one again: ${SEED !== "1" ? `TEST_SEED=${SEED} ` : ""}${process.env.TEST_DATE ? `TEST_DATE=${TEST_DATE} ` : ""}${again(failed[0])}`);
if (unlisted.length) console.log("NOT IN THE LIST (tools/checks.mjs), so never run: " + unlisted.join(", "));
let changed = [];
if (opt("compare", "")) {
  const before = readJson(path.join(path.resolve(opt("compare", "")), "summary.json"), {});
  changed = results.filter(r => before[r.name] && before[r.name].ok !== r.ok);
  console.log(changed.length ? "CHANGED: " + changed.map(r => `${r.name} ${before[r.name].ok} → ${r.ok}`).join(", ") : "same pass/fail as before");
}
process.exit(failed.length || changed.length || unlisted.length ? 1 : 0);
