// The test learner (tools/verb-track/profile.js, profile-fr.js) as the saved
// state the app would load: made here in Node, so a page can open with it
// at once instead of loading the app, writing it and loading again.
import "./time.mjs";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const LANG = { de: "german", fr: "french" };
export const STORAGE_KEY = { de: "gv5_de", fr: "gv5_fr" };
// at: the moment the page opens (default: now). tz: the page's time zone
// (the profile's days are that place's).
export function testProfile(app = "de", { at = Date.now(), tz = "", extra = null } = {}) {
  const was = process.env.TZ;
  if (tz) process.env.TZ = tz;
  try {
    const ctx = vm.createContext({});
    vm.runInContext(`{ const R = Date; globalThis.Date = class Date extends R { constructor(...a) { if (a.length) super(...a); else super(${at}); } static now() { return ${at}; } }; }`, ctx);
    const decks = ["a1", "a2", "b1"].map(l => read(`${app}/${LANG[app]}_decks_${l}.js`)).join("\n;\n");
    vm.runInContext(decks + "\n;var ALL_GROUPS = [DECKS_A1, DECKS_A2, DECKS_B1];\n" + read(`tools/verb-track/profile${app === "fr" ? "-fr" : ""}.js`), ctx);
    const st = JSON.parse(vm.runInContext("JSON.stringify(vxTestProfile())", ctx));
    st.lvCurve = 2; // the one-time "levels follow your journey" note: already seen
    return Object.assign(st, extra);
  } finally { if (tz) { if (was === undefined) delete process.env.TZ; else process.env.TZ = was; } }
}
// What browser.newContext({ storageState }) takes: the app's storage on `base`, holding this state (an object or its JSON).
export const storageWith = (base, app, state, more = {}) => ({ cookies: [], origins: [{ origin: new URL(base).origin, localStorage: [
  ...Object.entries({ [STORAGE_KEY[app]]: typeof state === "string" ? state : JSON.stringify(state), [`gv_audio_${app}`]: JSON.stringify({ asked: true, want: [] }), ...more }).map(([name, value]) => ({ name, value })),
] }] });
