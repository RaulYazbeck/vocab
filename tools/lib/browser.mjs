// The one way the tests start Chromium and reach the app:
//   launch(args)        a browser whose every page has the run's day and dice (time.mjs)
//   BASE                where the app is served: $BASE, or a server this file starts by itself
//   virtualTime(page)   from now on waiting costs nothing: every sleep and timer runs on a pretend clock
//   watchErrors(page)   the page's own errors, collected
// Needs playwright-core: `npm install` once in tools/audio/tests.
import { OFFSET, TEST_SEED, setDayAndDice } from "./time.mjs";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { serveRepo } from "../day/serve.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(path.join(here, "../audio/tests/package.json"))("playwright-core");

// (a port of its own each time: two runs side by side never load each other's app)
async function serveHere() { const s = await serveRepo(0); s.unref(); return `http://localhost:${s.address().port}`; }
export const BASE = process.env.BASE || await serveHere();

function chrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const root = process.env.PLAYWRIGHT_BROWSERS_PATH || "/opt/pw-browsers";
  try {
    for (const d of fs.readdirSync(root).filter(d => d.startsWith("chromium-")).sort().reverse()) {
      for (const sub of ["chrome-linux", "chrome-linux64"]) { const p = path.join(root, d, sub, "chrome"); if (fs.existsSync(p)) return p; }
    }
  } catch (e) {}
  return undefined; // (Playwright finds its own)
}
// No test reaches the internet, whatever the machine: Google's servers, fonts and the sign-in don't exist here.
const OFFLINE = ["--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1", "--no-proxy-server"];
let pages = 0;
// The saved learner is put in place by the app's own page, before its first line
// runs, once per context. (Playwright's own way goes through another, hidden page:
// now and then, on a busy machine, the app opened before the save had arrived and
// greeted a new learner. The mark is a cookie: a test may empty the storage.)
function seedStorage([origins, mark]) {
  const mine = origins.find(o => o.origin === location.origin);
  if (!mine || window !== window.top || document.cookie.includes(mark + "=")) return;
  document.cookie = mark + "=1; path=/";
  localStorage.clear();
  for (const { name, value } of mine.localStorage) localStorage.setItem(name, value);
}
// A page closed right after a save, and the next one opened: now and then it still
// read the save before (3 in 100, on a busy machine). So:
//   closed at once (page.close): what it held is what the context's next page starts with;
//   closed as a person does (closePage, its last save comes while it closes): it leaves a
//   mark of what it held, and the next page opens once the storage says the same.
const KEPT = "/audio/__kept"; // (a page of ours; under /audio/ the app's service worker keeps out of it)
function leaveMark(path) {
  window.__mark = () => { let h = 5381; for (const k of Object.keys(localStorage).sort()) for (const s of [k, localStorage.getItem(k)]) for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) | 0; return String(h); };
  if (window !== window.top || !/^http/.test(location.origin) || location.pathname === path) return;
  // (added while the event is on its way: runs after the app's own)
  const mark = () => { document.cookie = "kept=" + __mark() + "; path=/"; };
  for (const e of ["pagehide", "visibilitychange"]) addEventListener(e, () => addEventListener(e, mark, { once: true }), true);
  // (the cloud's answer to the last save can still come in while the page goes: what it notes counts too)
  addEventListener("pagehide", () => { for (const f of ["setItem", "removeItem"]) { const was = Storage.prototype[f]; Storage.prototype[f] = function (...a) { was.apply(this, a); mark(); }; } }, { once: true });
}
async function keepStorage(ctx) {
  const newPage = ctx.newPage.bind(ctx), storageState = ctx.storageState.bind(ctx);
  let kept = null, gone = "", n = 0;
  await ctx.addInitScript(leaveMark, KEPT);
  const arrived = async origin => {
    for (let i = 0; i < 100; i++) {
      const want = (await ctx.cookies(origin)).find(c => c.name === "kept");
      if (!want) return;
      const p = await newPage();
      await p.route("**/*", r => r.fulfill({ body: "<html></html>", contentType: "text/html" }));
      await p.goto(origin + KEPT);
      const got = await p.mainFrame().evaluate(() => __mark());
      await p.close();
      if (got === want.value) return;
      await new Promise(r => setTimeout(r, 50));
    }
    throw new Error("what the page saved while closing never arrived in the storage");
  };
  ctx.newPage = async () => {
    if (gone && !ctx.pages().length) await arrived(gone);
    gone = "";
    const page = await newPage(), close = page.close.bind(page);
    if (kept) { await page.addInitScript(seedStorage, [[kept], `kept${pages}_${++n}`]); kept = null; }
    page.close = async o => {
      const last = !page.isClosed() && ctx.pages().length === 1, from = last && /^http/.test(page.url()) ? new URL(page.url()).origin : "";
      if (from && o?.runBeforeUnload) gone = from;
      else if (from) { gone = ""; kept = await page.mainFrame().evaluate(() => ({ origin: location.origin, localStorage: Object.keys(localStorage).map(name => ({ name, value: localStorage.getItem(name) })) })).catch(() => null); }
      return close(o);
    };
    return page;
  };
  ctx.storageState = async o => {
    if (ctx.pages().length) return storageState(o);
    if (kept) return { cookies: [], origins: [kept] };
    if (gone) await arrived(gone);
    return storageState(o);
  };
}
export async function launch({ args = [] } = {}) {
  const browser = await chromium.launch({ executablePath: chrome(), args: ["--no-sandbox", ...OFFLINE, ...args] });
  const make = browser.newContext.bind(browser);
  browser.newContext = async ({ storageState, ...o } = {}) => {
    const ctx = await make(o);
    if (storageState) await ctx.addInitScript(seedStorage, [storageState.origins, "seeded" + pages]);
    await keepStorage(ctx);
    // (other dice for every context, the same ones every run)
    await ctx.addInitScript(setDayAndDice, [OFFSET, TEST_SEED * 1000 + pages++]);
    return ctx;
  };
  return browser;
}

// Waiting without waiting: page.waitForTimeout, a promise a page.evaluate
// returns and the app's own timers all run on Playwright's fake clock, moved
// on as fast as the page keeps up. What happens, and in what order, stays the
// same. Call it before the first goto. REALTIME=1: the old, real waiting (the
// weekly run on GitHub, to see that both still say the same).
export const REALTIME = process.env.REALTIME === "1";
export async function virtualTime(page) {
  if (REALTIME) return;
  await page.clock.install();
  const evaluate = page.evaluate.bind(page), waitFor = page.waitForFunction.bind(page);
  const pump = async (p, step) => {
    let done = false;
    const q = p.finally(() => { done = true; });
    q.catch(() => {});
    await Promise.race([q.catch(() => {}), new Promise(r => setTimeout(r, 15))]); // (most answer at once)
    while (!done) { try { await page.clock.runFor(step); } catch (e) { if (done || page.isClosed()) break; await new Promise(r => setTimeout(r, 20)); } }
    return q;
  };
  page.evaluate = (f, a) => pump(evaluate(f, a), 400);
  page.waitForFunction = (f, a, o) => pump(waitFor(f, a, o), 100);
  page.waitForTimeout = ms => page.clock.runFor(ms);
}

// The page's own errors (what the network being cut off says apart).
export function watchErrors(page, errors = []) {
  page.on("pageerror", e => errors.push(String(e.stack || e)));
  page.on("console", m => { if (m.type() === "error" && !/firebase|gstatic|Failed to load resource|net::ERR/i.test(m.text())) errors.push(m.text()); });
  return errors;
}
