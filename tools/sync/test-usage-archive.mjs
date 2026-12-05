// The usage archive (js/usage-log.js): days past the last USAGE_DAYS move
// into one bucket per MONTH ("2026-11" → Firestore doc gv5_de_usage_2026-11),
// so no archive doc can reach Firestore's 1 MB limit; year buckets from the
// first layout ("2026") are split into their months, merging with a month
// that already holds the same day. Pure, no browser: node test-usage-archive.mjs
import fs from "node:fs"; import vm from "node:vm";
const read = f => fs.readFileSync(new URL("../../js/" + f, import.meta.url), "utf8");
const ctx = { STORAGE_KEY: "gv5_de", localStorage: { getItem: () => null, setItem() {} }, console };
vm.createContext(ctx);
vm.runInContext(read("sync-merge.js") + "\n" + read("usage-log.js") +
  "\n;this.migrateUsage = migrateUsage; this.usageDay = usageDay; this.usageAllDays = usageAllDays; this.USAGE_DAYS = USAGE_DAYS;", ctx);
let pass = 0, fail = 0; const ok = (c, m, x = "") => { if (c) pass++; else { fail++; console.log("  ✗", m, x); } };
const J = JSON.stringify;
const day = (min, extra = {}) => ({ min, open: 1, ans: { "path:typed": [min, min - 1, 0] }, hr: new Array(24).fill(0), ...extra });
const dates = (from, n) => Array.from({ length: n }, (_, i) => new Date(Date.parse(from + "T12:00:00Z") + i * 864e5).toISOString().slice(0, 10));

// 1. 100 recorded days: the last 90 stay, the 10 oldest go to their months.
{
  const ds = dates("2026-09-27", 100);
  ctx.S = { usage: { days: Object.fromEntries(ds.map((d, i) => [d, day(i + 1)])) } };
  ctx.migrateUsage();
  const S = ctx.S;
  ok(Object.keys(S.usage.days).length === ctx.USAGE_DAYS, "90 days stay in the meta doc", Object.keys(S.usage.days).length);
  ok(J(Object.keys(S.usageArchive).sort()) === J(["2026-09", "2026-10"]), "the 10 oldest go into month buckets", J(Object.keys(S.usageArchive)));
  ok(Object.keys(S.usageArchive["2026-09"]).length === 4 && Object.keys(S.usageArchive["2026-10"]).length === 6, "each day in its own month", J(Object.keys(S.usageArchive["2026-09"])));
  ok(S.usageArchive["2026-09"]["2026-09-27"].min === 1, "archived days keep their content");
  ok(ctx.usageAllDays().length === 100 && ctx.usageAllDays()[0][0] === "2026-09-27", "every day still reported, oldest first");
  ok(ctx.usageDay("2026-09-28").min === 2 && !S.usage.days["2026-09-28"], "an archived day is found, not recreated");
  ctx.migrateUsage();
  ok(Object.keys(S.usageArchive).length === 2 && Object.keys(S.usage.days).length === 90, "running it again changes nothing");
}

// 2. A year bucket (first layout, or an older copy through the sync) is split
//    into months; a day both hold is merged (higher counts kept).
{
  ctx.S = {
    usage: { days: { "2026-12-05": day(9) } },
    usageArchive: {
      "2026": { "2026-07-01": day(3), "2026-08-15": day(5, { open: 4 }), "junk": day(1) },
      "2026-08": { "2026-08-15": day(7, { open: 2 }) },
    },
  };
  ctx.migrateUsage();
  const A = ctx.S.usageArchive;
  ok(!("2026" in A) && J(Object.keys(A).sort()) === J(["2026-07", "2026-08"]), "the year bucket becomes months", J(Object.keys(A)));
  ok(A["2026-07"]["2026-07-01"].min === 3, "its days land in their month");
  ok(A["2026-08"]["2026-08-15"].min === 7 && A["2026-08"]["2026-08-15"].open === 4, "a day in both: the higher counts of each", J(A["2026-08"]["2026-08-15"]));
  ok(!JSON.stringify(A).includes("junk"), "a key that isn't a date is dropped");
  ok(ctx.usageAllDays().length === 3, "all days reported once");
}

// 3. Size: a month of the heaviest real days stays far below 1 MB.
{
  const heavy = day(200, { latm: Object.fromEntries(Array.from({ length: 12 }, (_, i) => ["m" + i, [123456, 99]])), gx: Object.fromEntries(Array.from({ length: 20 }, (_, i) => ["g" + i, [1, 2, 3, 4, 5, 6, 7, 8, 9]])) });
  const month = Object.fromEntries(dates("2027-01-01", 31).map(d => [d, heavy]));
  const kb = JSON.stringify({ days: month }).length / 1024;
  ok(kb < 200, "a month of heavy days is far below 1 MB", Math.round(kb) + " KB");
}

// 4. Empty / odd states don't throw.
{
  for (const S of [{}, { usage: null }, { usage: { days: {} }, usageArchive: [] }, { usage: { days: {} }, usageArchive: { "2026": null } }]) {
    ctx.S = S;
    let threw = false;
    try { ctx.migrateUsage(); } catch (e) { threw = e.message; }
    ok(!threw && ctx.S.usageArchive && !Array.isArray(ctx.S.usageArchive), "odd state handled: " + J(S), threw);
  }
}
console.log(`usage archive: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
