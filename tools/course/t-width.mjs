// Nothing wider than the phone, no text cut or too small: every main screen and
// every grammar and course sheet, at 360 px, in one app (24 Dec 2026).
//   node t-width.mjs [--lang fr] [--shots dir]      (serve the repo root on :8765 first)
import { openApp } from "../verb-track/browser.mjs";
const app = process.argv.includes("fr") ? "fr" : "de", si = process.argv.indexOf("--shots"), dir = si > 0 ? process.argv[si + 1] : "";
const { browser, page, errors } = await openApp({ course: true, width: 360, height: 740, app });
const bad = [];
const measure = name => page.evaluate(name => {
  const out = [], W = innerWidth, inScroller = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") return true; } return false; };
  if (document.scrollingElement.scrollWidth > W + 1) out.push(`${name}: the page is ${document.scrollingElement.scrollWidth} px wide`);
  for (const e of document.querySelectorAll("body *")) {
    if (e.closest("svg") && e.tagName !== "svg") continue;
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0) continue;
    const s = getComputedStyle(e); if (s.visibility === "hidden" || s.opacity === "0" || s.position === "fixed") continue;
    if ((r.right > W + 1.5 || r.left < -1.5) && !inScroller(e)) { out.push(`${name}: <${e.tagName.toLowerCase()} class="${e.getAttribute("class") || ""}"> ${Math.round(r.left)}…${Math.round(r.right)}`); break; }
    if (s.overflowX === "hidden" && s.textOverflow !== "ellipsis" && e.scrollWidth > e.clientWidth + 3 && e.children.length === 0 && e.textContent.trim()) out.push(`${name}: text cut in .${e.className}: ${e.textContent.trim().slice(0, 40)}`);
  }
  return out;
}, name);
const shot = async n => { if (dir) await page.screenshot({ path: `${dir}/${app}-${n}.png`, fullPage: true }); };
let n = 0;
for (const s of ["stats", "journey", "collection", "badges", "edits", "forecast", "games", "bosses", "grammar", "course", "drills", "reading", "writing", "exam"]) {
  await page.evaluate(s => showScreen(s), s); await page.waitForTimeout(120); n++;
  bad.push(...await measure(s)); await shot(s);
}
// every sheet, every lesson's page, and one drill of each kind
const ids = await page.evaluate(() => ({ gs: (typeof GS_SHEETS !== "undefined" ? GS_SHEETS : []).map(s => s.id), sheets: CX.sections.flatMap(s => (s.sheets || []).map(x => x.id)), secs: CX.sections.map(s => s.id),
  sets: Object.values(Object.values(CX.sets).reduce((m, st) => { const k = st.t + ((st.items || [])[0] || {}).k; (m[k] = m[k] || []).length < 4 && m[k].push([st.sec, st.id]); return m; }, {})).flat() }));
const see = async (name, f, arg) => {
  const o = await page.evaluate(([f, arg]) => { try { eval(f)(arg); const m = document.getElementById("main-screen"); return m.innerText.trim().length; } catch (e) { return String(e); } }, [f, arg]);
  if (typeof o !== "number" || o < 40) { bad.push(`${name}: ${o}`); return; }
  n++; bad.push(...await measure(name));
};
for (const id of ids.gs) await see("sheet " + id, `id => { showScreen("grammar"); document.getElementById("main-screen").innerHTML = '<div class="screen grammar gs-screen"><div id="gs-host"></div></div>'; gsOpen(document.getElementById("gs-host"), id, { mode: "menu" }); }`, id);
for (const id of ids.sheets) await see("sheet " + id, "id => renderCourseSheet(id)", id);
for (const id of ids.secs) await see("lesson " + id, "id => renderCourseSection(id)", id);
for (const x of ids.sets) await see("drill " + x[1], "x => renderCourseDrill(x[0], x[1])", x);
await browser.close();
errors.forEach(e => bad.push("page error: " + e));
bad.slice(0, 60).forEach(x => console.log("✗ " + x));
console.log(`width (${app}): ${n} screens and sheets at 360 px, ${bad.length} problems`);
process.exit(bad.length ? 1 : 0);
