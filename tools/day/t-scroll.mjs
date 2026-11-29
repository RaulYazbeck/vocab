// Scrolling keeps the device's own spring (path.css): the page's
// overscroll is "contain" — iPhone's bounce, Android's stretch — never
// "none" (rigid), and never chains into a pull-to-refresh; sheets and
// pop-ups spring inside themselves; behind the spring, the app's colour.
// Phone and desktop sizes. Serve the repo (node run-suite.mjs t-scroll.mjs).
import { openApp } from "../verb-track/browser.mjs";
let pass = 0, fail = 0;
const ok = (c, m, x = "") => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m, x); } };
for (const [W, H] of [[390, 844], [1280, 900]]) {
  const { browser, page, errors } = await openApp({ width: W, height: H });
  const r = await page.evaluate(async () => {
    const cs = el => getComputedStyle(el);
    const out = { html: cs(document.documentElement).overscrollBehaviorY, body: cs(document.body).overscrollBehaviorY, bg: cs(document.body).backgroundColor };
    openSettings();
    await new Promise(r => setTimeout(r, 400));
    const sheet = document.querySelector(".settings-sheet");
    out.sheet = sheet ? cs(sheet).overscrollBehaviorY : "missing";
    closeSettings();
    // (an open sheet holds the page still — body fixed — and lets go once it has closed)
    await new Promise(r => setTimeout(r, 900));
    const m = document.createElement("div"); m.className = "modal-sheet"; document.body.appendChild(m);
    out.modal = cs(m).overscrollBehaviorY; m.remove();
    // the page still scrolls (a long Today card): nothing blocks it
    document.body.style.minHeight = "3000px"; window.scrollTo({ top: 400, behavior: "instant" });
    await new Promise(r => setTimeout(r, 50));
    out.scrolled = window.scrollY > 0; out.dbg = [scrollY, document.body.style.cssText]; document.body.style.minHeight = ""; window.scrollTo({ top: 0, behavior: "instant" });
    return out;
  });
  ok(r.html === "contain" && r.body === "contain", `[${W}] the page springs at its ends (overscroll: contain, not none)`, JSON.stringify(r));
  ok(r.sheet === "contain" && r.modal === "contain", `[${W}] sheets and pop-ups spring inside themselves`, JSON.stringify(r));
  ok(!/rgba\(0, 0, 0, 0\)|transparent/.test(r.bg), `[${W}] the app's colour behind the spring (${r.bg})`);
  ok(r.scrolled, `[${W}] the page scrolls (also after a sheet was open)`, JSON.stringify(r.dbg));
  ok(!errors.length, `[${W}] no page errors`, errors.slice(0, 3).join("\n"));
  await browser.close();
}
console.log(`\nscroll: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
