#!/usr/bin/env node
// The lines of a dialogue in the order they're said, for voices.py:
//   node tools/audio/voices.mjs --lang de|fr --text ls.lost   → { title, lines: [{ who, man, text }] }
import { loadCourse } from "../course/load.mjs";
const opt = (n, d) => { const i = process.argv.indexOf("--" + n); return i >= 0 ? process.argv[i + 1] : d; };
const t = loadCourse({ lang: opt("lang", "de") }).CXR.byId[opt("text", "ls.lost")];
if (!t) { console.error("no such text"); process.exit(1); }
console.log(JSON.stringify({ title: t.title, lines: t.lines.map(l => Array.isArray(l) ? l : ["", l]).map(([who, x]) => ({ who, man: (who ? (t.voices || {})[who] : t.voice) === "m", text: x.replace(/\*/g, "") })) }));
