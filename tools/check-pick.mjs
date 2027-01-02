// Which checks a change can touch (check-all --changed, --commit):
//   - a changed test script, or a file it imports: the checks that run it
//   - a changed function of the app: the checks that call it (check-map.json,
//     noted while they ran: check-all --map)
//   - app code outside any function the map knows: every check that uses the file
//   - decks, lessons, recordings, styles: the checks of that content (CONTENT)
//   - a file nothing here knows: everything
// A function nearly every check goes through (CORE) says little about which
// ones matter: then it is the quick ones and one of each kind, and GitHub
// runs the rest.
import fs from "node:fs";
import path from "node:path";
const CORE = 0.5; // of all the checks
const ONE_OF_EACH = /^(de|fr)\.(sim|t-course|t-unit|validate)$|^place\.(t-place|sim-1\.5)|^quests\.(t-quests|t-natural-(morning|evening)-1)|^day\.(t-trips-1|t-travel|t-freeze-fuzz-1|t-unfinished-regular)|^sync\.(sim-two-devices-1|test-)|^games\..*-(1|menu)|^vt\.(t-session|t-flows|t-drill)|^parity\./;
const CONTENT = [
  [/^js\/course\/fr\/|^js\/course-fr/, /^fr\.|^parity|^audio\.runtime/],
  [/^js\/course\//, /^de\.|^parity|^audio\.runtime/],
  [/^js\/(grammar-sheets|grammar-fr|grammar-de|grammar-quiz|verb-track-fr|idioms)/, /^vt\.(test-content|t-french|t-forms|t-quiz)|\.validate|\.keys|^audio\.runtime/],
  [/^fr\/.*deck/, /^decks\.|^vt\.(test-content-fr|t-french|t-forms-fr)|^fr\.(validate|keys)|^audio\.(pack|runtime)/],
  [/^de\/.*deck/, /^decks\.|^vt\.(test-content|t-forms)$|^de\.(validate|keys)|^audio\.(pack|runtime)/],
  [/^(de|fr)\/index\.html$|^sw\.js$|manifest/, /^parity|t-nav|t-screens|^audio\.(update|pack)|\.t-course|t-grandma/],
  [/\.css$/, /t-width|t-screens|^parity|t-scroll|t-nav|t-grandma|t-cosmetics|t-ui$|t-buttons/],
  [/^audio\//, /^audio\./],
  [/^tools\/audio\//, /^audio\./],
  [/^tools\/check-(times|map)\.json$|^tools\/(hub|book|chest-sim|decks\/batches)|\.(md|txt|png|svg|ico|csv|tsv)$|^\.github\/|^\.gitignore/, null], // (nothing to run)
];
export function pickChanged({ root, git, since, map, checks }) {
  const base = (() => { try { return git("merge-base", since, "HEAD").trim(); } catch (e) { return "HEAD"; } })();
  const files = [...new Set([...git("diff", "--name-only", base).split("\n"), ...git("ls-files", "--others", "--exclude-standard").split("\n")])].filter(Boolean);
  const names = new Set(), why = [`${files.length} files changed since ${base.slice(0, 7)}`];
  const add = (f, list, note) => { list.forEach(n => names.add(n)); why.push(`  ${f}: ${list.length} checks${note ? ` (${note})` : ""}`); };
  const all = checks.map(c => c.name), byName = re => all.filter(n => re.test(n));
  // each script with all it imports
  const deps = new Map(), depsOf = f => {
    if (deps.has(f)) return deps.get(f);
    const out = new Set([f]); deps.set(f, out);
    let src = ""; try { src = fs.readFileSync(path.join(root, f), "utf8"); } catch (e) {}
    for (const m of src.matchAll(/(?:from|import)\s*\(?\s*["'](\.[^"']+)["']|here,\s*["'](\.?[^"']+\.js)["']/g)) for (const d of depsOf(path.join(path.dirname(f), m[1] || m[2]))) out.add(d);
    return out;
  };
  const known = map && new Set(map.checks), fnsIn = src => [...src.matchAll(/^(?:async )?function\*? ([\w$]+)/gm)].map(m => m[1]);
  const using = fns => { const s = new Set(); fns.forEach(fn => (map.fns[fn] || []).forEach(i => s.add(map.checks[i]))); return [...s].filter(n => all.includes(n)); };
  for (const f of files) {
    const runs = checks.filter(c => depsOf(c.script).has(f)).map(c => c.name);
    if (runs.length) { add(f, runs.length > all.length * CORE ? all.filter(n => runs.includes(n) && ONE_OF_EACH.test(n)) : runs, "they run it"); continue; }
    if (/^js\/[^/]+\.js$/.test(f) && map && fs.existsSync(path.join(root, f)) && !CONTENT.slice(0, 1).some(([re]) => re.test(f))) {
      const src = fs.readFileSync(path.join(root, f), "utf8"), ls = src.split("\n");
      const inFn = i => { for (let k = i; k >= 0; k--) { const m = /^(?:async )?function\*? ([\w$]+)/.exec(ls[k] || ""); if (m) return ls.slice(k, i).some(l => /^\}/.test(l)) ? "" : m[1]; } return ""; };
      const hunks = [...git("diff", "-U0", base, "--", f).matchAll(/^@@ -\S+ \+(\d+)(?:,(\d+))? @@/gm)].map(m => [+m[1] - 1, m[2] === undefined ? 1 : +m[2]]);
      let fns = new Set(), whole = false;
      for (const [at, n] of hunks) for (let i = at; i < at + Math.max(1, n); i++) { if (n && !/\S/.test(ls[i] || "") || /^\s*\/\//.test(ls[i] || "")) continue; const fn = inFn(i); if (fn && map.fns[fn]) fns.add(fn); else if (!fn || !map.fns[fn]) { whole = true; } }
      const own = [...fns], few = own.filter(fn => map.fns[fn].length <= map.checks.length * CORE), core = own.length > few.length;
      // (code outside the functions: whoever uses a function of this file that isn't everybody's)
      const list = new Set([...using(few), ...(whole ? using(fnsIn(src).filter(fn => map.fns[fn] && map.fns[fn].length <= map.checks.length * CORE)) : []), ...(core ? byName(ONE_OF_EACH) : []), ...all.filter(n => !known.has(n))]);
      const content = CONTENT.find(([re]) => re.test(f)); if (content && content[1]) byName(content[1]).forEach(n => list.add(n));
      add(f, [...list], `${own.slice(0, 4).join(", ")}${own.length > 4 ? "…" : ""}${whole ? `${own.length ? " and " : ""}code outside the functions` : ""}${core ? "; nearly everything uses some of it: one check of each kind" : ""}`);
      continue;
    }
    const c = CONTENT.find(([re]) => re.test(f));
    if (c) { if (c[1]) add(f, byName(c[1])); continue; }
    if (f.startsWith("tools/") && !/\/(lib|day\/serve|check-)/.test(f)) continue; // (a tool no check runs)
    add(f, all, "unknown: everything");
  }
  return { names, why };
}
