#!/usr/bin/env node
// The deck audit (PLAN-FR.md §1, plan-fr/S03-decks-voice.md §1): does every
// concept of the German decks have a French counterpart?
//
//   node tools/decks/parity.mjs            # check + write tools/decks/PARITY.md
//   node tools/decks/parity.mjs --check    # check only (exit 1 on any gap or stale entry)
//
// How a German card is matched. The decks are parallel (a1_greetings ↔
// a1_saludos …), so each German deck was read beside its French twin, card by
// card, the English of the German card against the Spanish of the French one.
// What had a counterpart there is not listed. What had none is listed in
// parity-map.json under its German word, with the French word that carries
// the concept, or "- reason" when French doesn't need it. This script then
// looks that French word up in every French deck of every level:
//   · found in a card that was there before Session 3  → covered elsewhere
//   · found in a card appended in Session 3            → added
//   · not found                                        → a GAP (exit 1)
// A German deck that grows past the size it was read at shows its new cards
// as "not read yet" (exit 1): the audit never goes stale silently.
//
// It also proves the French decks stayed append-only: the first `n` words of
// every French deck (n = its size before Session 3) must be what they were,
// in the same order (a fingerprint per deck in parity-map.json).
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const MAP_FILE = path.join(ROOT, "tools/decks/parity-map.json");
const OUT = path.join(ROOT, "tools/decks/PARITY.md");
const checkOnly = process.argv.includes("--check");
const LEVELS = ["a1", "a2", "b1"];

function loadDecks(lang) {
  const out = {};
  for (const lv of LEVELS) {
    const f = path.join(ROOT, lang, `${lang === "fr" ? "french" : "german"}_decks_${lv}.js`);
    const ctx = {};
    vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(f, "utf8") + `;this.D=DECKS_${lv.toUpperCase()};`, ctx);
    out[lv] = ctx.D.decks;
  }
  return out;
}
const de = loadDecks("de"), fr = loadDecks("fr");
const map = JSON.parse(fs.readFileSync(MAP_FILE, "utf8"));

// French text → the key a concept is looked up by: lower case, straight
// apostrophes, no article in front, no end punctuation.
const norm = s => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim()
  .replace(/^(le |la |les |l'|un |une |des |du |de la |de l')/, "").replace(/\s*[?!.]+$/, "").trim();
const fp = words => crypto.createHash("sha1").update(words.map(w => w.fr + "\u0001" + w.en).join("\u0002")).digest("hex").slice(0, 12);

const errors = [];
const frDeck = {}, frIndex = new Map();
for (const lv of LEVELS) for (const d of fr[lv]) {
  frDeck[d.id] = { lv, d };
  d.words.forEach((w, i) => {
    for (const k of new Set([norm(w.fr), ...String(w.fr).split(/\s*\/\s*/).map(norm)])) {
      if (!frIndex.has(k)) frIndex.set(k, []);
      frIndex.get(k).push({ deck: d.id, lv, i, w });
    }
  });
}
// --freeze: record the French decks as they are now (size + fingerprint), for
// decks not yet recorded — run once before appending, never after.
if (process.argv.includes("--freeze")) {
  map.frBefore = map.frBefore || {};
  for (const [id, x] of Object.entries(frDeck)) if (!map.frBefore[id]) map.frBefore[id] = { n: x.d.words.length, fp: fp(x.d.words) };
  fs.writeFileSync(MAP_FILE, JSON.stringify(map, null, 1) + "\n");
  console.log("frozen", Object.keys(map.frBefore).length, "French decks");
}
const before = map.frBefore || {};
const isNew = h => before[h.deck] && h.i >= before[h.deck].n;
// Append-only proof.
for (const [id, b] of Object.entries(before)) {
  const x = frDeck[id];
  if (!x) { errors.push(`French deck ${id} is gone (decks are append-only)`); continue; }
  if (x.d.words.length < b.n) errors.push(`French deck ${id} has ${x.d.words.length} words, had ${b.n} (append-only)`);
  else if (fp(x.d.words.slice(0, b.n)) !== b.fp) errors.push(`French deck ${id}: its first ${b.n} words changed or moved (append-only)`);
}
for (const id of Object.keys(frDeck)) if (!before[id]) errors.push(`French deck ${id} is not in frBefore: add it with --freeze`);

// A candidate is a French word; "a|b" tries each; "word~gloss" also needs
// the Spanish of the card to contain «gloss» (one French word, two concepts:
// «si» = si / sí, «le temps» = el clima / el tiempo).
const lookup = cand => {
  for (const c of String(cand).split("|")) {
    const [w, gloss] = c.split("~");
    const hits = (frIndex.get(norm(w)) || []).filter(h => !gloss || h.w.en.toLowerCase().includes(gloss.toLowerCase()));
    if (hits.length) return hits;
  }
  return null;
};

const rows = [], detail = {};
const tot = {};
for (const lv of LEVELS) {
  tot[lv] = { de: 0, fr: 0, frBefore: 0, read: 0, elsewhere: 0, added: 0, skipped: 0, grammar: 0, gap: 0, unread: 0 };
  const T = tot[lv];
  for (const d of fr[lv]) { T.fr += d.words.length; T.frBefore += (before[d.id] || {}).n || 0; }
  for (const d of de[lv]) {
    T.de += d.words.length;
    const m = (map.decks || {})[d.id];
    const out = { id: d.id, fr: m && m.fr, n: d.words.length, elsewhere: [], added: [], skipped: [], gap: [], unread: [], stale: [] };
    detail[d.id] = out;
    if (!m) { errors.push(`German deck ${d.id} is not in parity-map.json`); T.unread += d.words.length; out.unread = d.words.map(w => w.de); continue; }
    if (m.fr && !frDeck[m.fr]) errors.push(`${d.id}: its French twin ${m.fr} doesn't exist`);
    if (m.grammar) { out.grammar = m.grammar; T.grammar += Math.min(d.words.length, m.read); }
    if (d.words.length > m.read) { out.unread = d.words.slice(m.read).map(w => w.de); T.unread += out.unread.length; errors.push(`${d.id}: ${out.unread.length} German card(s) added since the audit, not read yet`); }
    if (m.grammar) continue;
    const seen = d.words.slice(0, m.read);
    const counted = new Set();
    for (const [key, val] of Object.entries(m.miss || {})) {
      const [word, at] = key.split("@");
      const idx = at != null ? +at : seen.findIndex(w => w.de === word);
      if (idx < 0 || !seen[idx] || seen[idx].de !== word) { out.stale.push(key); errors.push(`${d.id}: "${key}" is not a card of the German deck (stale entry)`); continue; }
      counted.add(idx);
      const e = { de: word, en: seen[idx].en };
      if (String(val).startsWith("-")) { e.why = String(val).replace(/^-\s*/, ""); out.skipped.push(e); T.skipped++; continue; }
      const hits = lookup(val);
      e.fr = String(val).split("|")[0].split("~")[0];
      if (!hits) { out.gap.push(e); T.gap++; errors.push(`${d.id}: "${word}" (${seen[idx].en}) → «${val}» is in no French deck`); continue; }
      const h = hits.find(isNew) && !hits.some(x => !isNew(x)) ? hits.find(isNew) : hits.find(x => !isNew(x)) || hits[0];
      e.at = `${h.deck}` + (h.lv !== lv ? ` (${h.lv.toUpperCase()})` : "");
      e.fr = h.w.fr;
      if (h.deck === m.fr && !isNew(h)) { counted.delete(idx); continue; } // the twin deck has it: matched (checked)
      if (isNew(h)) { out.added.push(e); T.added++; } else { out.elsewhere.push(e); T.elsewhere++; }
    }
    T.read += seen.length - counted.size;
  }
}

// French-only additions (what a German deck lacks and French life needs).
const extra = [];
for (const [deck, words] of Object.entries(map.frExtra || {})) {
  for (const [w, why] of Object.entries(words)) {
    const hits = frIndex.get(norm(w)) || [];
    const h = hits.find(x => x.deck === deck);
    if (!h) { errors.push(`frExtra: «${w}» is not in ${deck}`); continue; }
    extra.push({ deck, fr: h.w.fr, es: h.w.en, why, isNew: isNew(h) });
  }
}

if (!checkOnly) {
  const L = [];
  const lvName = { a1: "A1", a2: "A2", b1: "B1" };
  L.push("# Deck parity — German ↔ French (generated)", "");
  L.push("Written by `node tools/decks/parity.mjs` from `parity-map.json`; do not edit by hand.");
  L.push("Every German card was read beside its French twin deck (English of the German card");
  L.push("against the Spanish of the French card). A card with a counterpart there is counted");
  L.push("*matched*; one without is listed below: **covered elsewhere** (the concept is in another");
  L.push("French deck), **added** (appended in Session 3, at the end of its deck), or **not");
  L.push("needed** with its reason. Grammar decks (conjugation tables, German participles …) are");
  L.push("compared as decks: the French verb track carries them. The French decks stayed");
  L.push("append-only: every deck's first words (its size before Session 3) are what they were — French, Spanish and order.", "");
  L.push("| Level | German | French before | French now | matched | covered elsewhere | added | not needed | grammar decks | gaps |");
  L.push("|---|---|---|---|---|---|---|---|---|---|");
  for (const lv of LEVELS) { const T = tot[lv]; L.push(`| ${lvName[lv]} | ${T.de} | ${T.frBefore} | ${T.fr} | ${T.read} | ${T.elsewhere} | ${T.added} | ${T.skipped} | ${T.grammar} | ${T.gap + T.unread} |`); }
  L.push("");
  if (errors.length) { L.push("## ⚠️ Open", ""); for (const e of errors) L.push("- " + e); L.push(""); }
  for (const lv of LEVELS) {
    L.push(`## ${lvName[lv]}`, "");
    for (const d of de[lv]) {
      const o = detail[d.id], m = (map.decks || {})[d.id] || {};
      const frN = m.fr && frDeck[m.fr] ? frDeck[m.fr].d.words.length : "—";
      const frB = m.fr && before[m.fr] ? before[m.fr].n : "—";
      L.push(`### ${d.id} (${o.n}) ↔ ${m.fr || "—"} (${frB}${frN !== frB ? " → " + frN : ""})`, "");
      if (o.grammar) { L.push(`Grammar deck — ${o.grammar}`, ""); continue; }
      const none = !o.elsewhere.length && !o.added.length && !o.skipped.length && !o.gap.length;
      if (none) L.push("Every card matched in the twin deck.");
      if (o.added.length) L.push("**Added:** " + o.added.map(e => `${e.de} (${e.en}) → *${e.fr}*${e.at !== m.fr ? " in " + e.at : ""}`).join(" · "));
      if (o.elsewhere.length) L.push("**Covered elsewhere:** " + o.elsewhere.map(e => `${e.de} → *${e.fr}* (${e.at})`).join(" · "));
      if (o.skipped.length) L.push("**Not needed:** " + o.skipped.map(e => `${e.de} (${e.en}) — ${e.why}`).join(" · "));
      if (o.gap.length) L.push("**GAP:** " + o.gap.map(e => `${e.de} (${e.en}) → «${e.fr}»`).join(" · "));
      if (o.unread.length) L.push("**Not read yet:** " + o.unread.join(" · "));
      L.push("");
    }
  }
  if (extra.length) {
    L.push("## French-only additions", "", "What French life needs and no German card asks for (appended in Session 3 unless marked).", "");
    let cur = "";
    for (const x of extra) {
      if (x.deck !== cur) { cur = x.deck; L.push("", `**${cur}:**`); }
      L.push(`- *${x.fr}* — ${x.es}: ${x.why}${x.isNew ? "" : " (already there)"}`);
    }
    L.push("");
  }
  fs.writeFileSync(OUT, L.join("\n"));
}

for (const lv of LEVELS) {
  const T = tot[lv];
  console.log(`${lv}: German ${T.de} · French ${T.frBefore} → ${T.fr} · matched ${T.read} · elsewhere ${T.elsewhere} · added ${T.added} · not needed ${T.skipped} · grammar ${T.grammar} · gaps ${T.gap} · unread ${T.unread}`);
}
console.log(`French-only additions: ${extra.filter(x => x.isNew).length}`);
if (errors.length) { console.log(`\n${errors.length} problem(s):`); for (const e of errors) console.log("  " + e); process.exit(1); }
console.log("parity: no gap");
