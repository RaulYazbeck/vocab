// Drives the real app in Chromium: opens it with the test profile, and
// returns a page ready for page.evaluate(). The browser, the address, the
// run's day and dice: tools/lib/browser.mjs.
import fs from "node:fs";
import { BASE, launch, virtualTime, watchErrors } from "../lib/browser.mjs";
import { testProfile, storageWith } from "../lib/profile.mjs";
export { BASE };
// state: a file with a real saved state (the "gv5_de" value of a backup)
// to load instead of the test profile. Also REAL_STATE in the environment.
// app: "de" or "fr" (the French app gets profile-fr.js).
// umlautAuto (default): the untimed umlaut choice (hatte / hätte, 1 or 2)
// picks the right form by itself — a test that types the right answer
// means it. t-umlaut / t-tense pass false to drive the real choice.
// vxOff: load without the verb track (it switches itself on at load
// otherwise) — for the tests that measure the old way and the switch.
// course: the grammar course (js/course-de.js) in Today and ☰ — off for
// the scripts written before it (they count Today's cards without it),
// on with COURSE=1 or { course: true } (tools/course).
// clock: "virtual" — no waiting: sleeps, countdowns and animations run on a
// pretend clock (tools/lib/browser.mjs). For the scripts that mostly wait.
export async function openApp({ width = 390, height = 844, profile = true, extra = null, state = process.env.REAL_STATE || "", app = process.env.APP || "de", umlautAuto = true, vxOff = false, course = process.env.COURSE === "1", clock = "real", args = [] } = {}) {
  const browser = await launch({ args });
  // TZID: the learner's time zone (a real profile's days roll over at its 4 AM)
  const tz = process.env.TZID || "";
  const saved = state ? fs.readFileSync(state, "utf8") : profile ? testProfile(app, { tz, extra }) : null;
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, ...(tz ? { timezoneId: tz } : {}), ...(saved ? { storageState: storageWith(BASE, app, saved) } : {}) });
  const page = await ctx.newPage(), errors = watchErrors(page);
  if (clock === "virtual") await virtualTime(page);
  if (vxOff) await page.addInitScript(() => { window.VX_TEST_OFF = true; });
  if (!course) await page.addInitScript(() => { window.CX_TEST_OFF = true; });
  await page.goto(BASE + `/${app}/index.html`);
  await page.waitForFunction(saved => typeof S !== "undefined" && typeof ALL_GROUPS !== "undefined" && (!saved || S.words && Object.keys(S.words).length > 500), !!saved);
  await page.waitForTimeout(400);
  if (umlautAuto) await page.evaluate(() => { if (typeof vxUmlautAsk === "function") window.vxUmlautAsk = (host, ch, onPick) => { onPick(true, ch.right); return true; }; });
  return { browser, page, errors };
}
