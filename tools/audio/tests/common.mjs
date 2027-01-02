// Shared by the browser tests. run.mjs sets BASE (where the app is served)
// and OUT (where screenshots go); CHROME overrides the browser to use.
import { BASE, launch as open } from "../../lib/browser.mjs";
export { BASE };
export const OUT = process.env.OUT || ".";
export const launch = () => open({ args: ["--autoplay-policy=no-user-gesture-required"] });
export function counter() {
  const c = { pass: 0, fail: 0 };
  c.ok = (cond, msg, extra = "") => { if (cond) { c.pass++; console.log("  ✓", msg); } else { c.fail++; console.log("  ✗ FAIL:", msg, extra); } };
  c.end = () => { console.log(`\n${c.pass} passed, ${c.fail} failed`); return c.fail ? 1 : 0; };
  return c;
}
