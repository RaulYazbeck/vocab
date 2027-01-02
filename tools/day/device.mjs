// A device for the study-day tests: the app on it, its clock and time zone
// set by the test. In Node (tools/lib/app.mjs: seconds instead of minutes);
// BROWSER=1: the same in Chromium, to see that both say the same (the
// weekly run on GitHub does).
import { openNode } from "../lib/app.mjs";
import { testProfile } from "../lib/profile.mjs";
export const BROWSER = process.env.BROWSER === "1";
export const where = BROWSER ? " (Chromium)" : "";
let B = null, browser = null;
export async function openDevice({ app = "de", tz = "Europe/Zurich", at, setup = null, state = null }) {
  state = state || JSON.stringify(testProfile(app, { at, tz, extra: setup }));
  if (!BROWSER) {
    const a = openNode({ app, tz, now: at, state });
    const d = {
      errors: a.errors, tz, now: at,
      async setTz(id) { d.tz = id; a.setTz(id); },
      async setTime(t) { d.now = a.now = t; },
      // the app comes back into view (the laptop opened)
      async wake(ms = 30) { a.fire("focus"); a.runFor(ms); },
      async ev(fn, arg) { return a.ev(fn, arg); },
      async reload() { a.reload(); a.runFor(150); },
      // the app closed, and opened on another saved copy
      async reset(state) { a.ev(() => { localStorage.clear(); }); a.store.set("gv_audio_" + app, '{"asked":true,"want":[]}'); a.start(state); a.runFor(150); },
      async close() {},
    };
    a.runFor(150);
    return d;
  }
  B = B || await import("../lib/browser.mjs");
  const { storageWith, STORAGE_KEY } = await import("../lib/profile.mjs");
  browser = browser || await B.launch();
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, storageState: storageWith(B.BASE, app, state) });
  const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), errors = B.watchErrors(page);
  await page.addInitScript(() => { window.CX_TEST_OFF = true; });
  const ready = async () => { await page.waitForFunction(() => typeof S !== "undefined" && S.words && Object.keys(S.words).length > 500); await page.waitForTimeout(150); };
  const d = {
    errors, tz,
    async setTz(id) { d.tz = id; await cdp.send("Emulation.setTimezoneOverride", { timezoneId: id }); },
    async setTime(t) { d.now = t; await page.clock.setFixedTime(t); },
    async wake(ms = 30) { await page.evaluate(() => { window.dispatchEvent(new Event("focus")); }); await page.waitForTimeout(ms); },
    ev: (fn, arg) => page.evaluate(fn, arg),
    async reload() { await page.reload(); await ready(); },
    async reset(state) {
      await page.goto(B.BASE + "/sw.js"); // (a page without the app: leaving the app saves its copy on the way out)
      await page.evaluate(([k, st, a]) => { localStorage.clear(); localStorage.setItem(k, st); localStorage.setItem(a, '{"asked":true,"want":[]}'); }, [STORAGE_KEY[app], state, "gv_audio_" + app]);
      await page.goto(`${B.BASE}/${app}/index.html`); await ready();
    },
    close: () => ctx.close(),
  };
  await d.setTz(tz); await d.setTime(at);
  await page.goto(`${B.BASE}/${app}/index.html`); await ready();
  return d;
}
export const closeAll = async () => { if (browser) await browser.close(); };
