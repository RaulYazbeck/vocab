#!/usr/bin/env node
// Append new words at the END of French decks (decks are append-only:
// progress is keyed by deckId_idx, so a word in the middle would shift every
// later word's record onto the wrong card).
//
//   node tools/decks/append.mjs --file additions-s4.mjs   # append what that file lists and isn't there yet
//                                                         # (default: the latest additions-*.mjs)
//   node tools/decks/append.mjs --check   # exit 1 unless every additions-*.mjs batch is in its decks,
//                                         # in order, one batch after the other, after the words the
//                                         # decks had before Session 3 (parity-map.json frBefore)
//
// One file per session (additions-s3.mjs, additions-s4.mjs …: export const
// ADDITIONS = { deckId: [cards] }). Idempotent: a card already in its deck
// (same fr + en) is not added twice.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const argv = process.argv.slice(2);
const check = argv.includes("--check");
// (s3 < s4 < … < s10: by the session number, not alphabetically)
const FILES = fs.readdirSync(HERE).filter(f => /^additions-s\d+\.mjs$/.test(f)).sort((a, b) => parseInt(a.slice(11)) - parseInt(b.slice(11)));
const fi = argv.indexOf("--file");
const pick = fi >= 0 ? path.basename(argv[fi + 1] || "") : FILES[FILES.length - 1];
if (!check && !FILES.includes(pick)) { console.error(`no tools/decks/${pick} (have: ${FILES.join(", ")})`); process.exit(2); }
const BATCHES = [];
for (const f of check ? FILES : [pick]) BATCHES.push([f, (await import(pathToFileURL(path.join(HERE, f)).href)).ADDITIONS]);
const FROZEN = JSON.parse(fs.readFileSync(path.join(HERE, "parity-map.json"), "utf8")).frBefore || {};
const LEVEL = id => id.slice(0, 2);
const file = lv => path.join(ROOT, "fr", `french_decks_${lv}.js`);
const q = s => JSON.stringify(String(s));
const cardLine = c => `{ en:${q(c.en)}, fr:${q(c.fr)}, ${c.g ? `g:${q(c.g)}, ` : ""}hint:${q(c.hint)}, examples:[${c.examples.map(e => `{fr:${q(e.fr)},en:${q(e.en)}}`).join(",")}] },`;

function loadDecks(src, lv) {
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src + `;this.D=DECKS_${lv.toUpperCase()};`, ctx);
  return ctx.D.decks;
}
// Where a deck's words array closes: the "]" matching "words: [" after its id.
function wordsEnd(src, id) {
  const at = src.search(new RegExp(`id:\\s*"${id}"`));
  if (at < 0) throw new Error("no deck " + id);
  let i = src.indexOf("[", src.indexOf("words:", at));
  let depth = 0, str = null;
  for (; i < src.length; i++) {
    const ch = src[i];
    if (str) { if (ch === "\\") i++; else if (ch === str) str = null; continue; }
    if (ch === '"' || ch === "'" || ch === "`") { str = ch; continue; }
    if (ch === "[") depth++;
    else if (ch === "]" && --depth === 0) return i;
  }
  throw new Error("unclosed deck " + id);
}

let added = 0, problems = 0;
for (const lv of ["a1", "a2", "b1"]) {
  let src = fs.readFileSync(file(lv), "utf8");
  // where the next batch may start in each deck (--check)
  const next = {};
  for (const [f, ADDITIONS] of BATCHES) for (const [id, cards] of Object.entries(ADDITIONS).filter(([id]) => LEVEL(id) === lv)) {
    const deck = loadDecks(src, lv).find(d => d.id === id);
    if (!deck) { problems++; console.log(`${f}: no deck ${id}`); continue; }
    const has = c => deck.words.findIndex(w => w.fr === c.fr && w.en === c.en);
    if (check) {
      const idx = cards.map(has);
      const from = next[id] ?? (FROZEN[id] ? FROZEN[id].n : 0);
      if (!FROZEN[id]) { problems++; console.log(`${f}: ${id} has no frozen size in parity-map.json (run parity.mjs --freeze before appending)`); }
      if (idx.some((x, k) => x !== idx[0] + k) || idx[0] < from) { problems++; console.log(`${f}: ${id}: the additions are not one run, in order, after word ${from} (${idx.join(",")}; deck ${deck.words.length})`); }
      next[id] = idx[idx.length - 1] + 1;
      continue;
    }
    const todo = cards.filter(c => has(c) < 0);
    if (!todo.length) continue;
    const end = wordsEnd(src, id);
    // indentation of the deck's last card line
    const before = src.slice(0, end), lastNl = before.lastIndexOf("\n", before.trimEnd().length - 1);
    const lastLine = before.slice(lastNl + 1).split("\n")[0];
    const indent = (lastLine.match(/^\s*/) || [""])[0] || "    ";
    let head = before.trimEnd();
    if (!head.endsWith(",") && !head.endsWith("[")) head += ",";
    const closing = src.slice(before.trimEnd().length, end).replace(/^[^\n]*/, ""); // keep the "]" line's own indentation
    src = head + "\n" + todo.map(c => indent + cardLine(c)).join("\n") + closing + src.slice(end);
    added += todo.length;
  }
  if (!check) fs.writeFileSync(file(lv), src);
  loadDecks(src, lv); // still parses
}
if (check) { if (problems) process.exit(1); console.log(`append: ${BATCHES.map(([f]) => f).join(", ")} — every batch in its decks, in order, after the frozen words`); }
else console.log(`${pick}: appended ${added} word(s)`);
