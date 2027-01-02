// ── THE COURSE: THE DRILL RUNNER & THE SCREENS ─
// (course-de.js holds the model.) Both apps: every string on screen goes
// through cxT() — English as written here, Spanish in the French app
// (js/course-fr.js CXF_ES, PLAN-FR.md §2 D1).
//
//   • The drill runner — one card, several questions: a test-out, a day's
//     drill, rule reviews, a writing prompt. Every exercise format of
//     PLAN.md §7: pick · type · transform (tiles first, then typed) ·
//     compose · answer · translate · write/open (model + checklist, you
//     grade yourself) · respond/order. A miss names its rule, shows the
//     sheet's why, opens the sheet, and comes back once at the end.
//     The same runner works inside a Today session (one card of the
//     session) and in ☰ › 📖 Course.
//   • ☰ › 📖 Course — the planner, the stages and their sections (built,
//     coming, linked to the verb track), each section's sheet, rules and
//     drills; 🧩 Drills (weak rules, mixed, a chosen section); the 📚
//     book map with the blueprint's coverage.
// ─────────────────────────────────────────────

const CX_STAGE_HUE = [38, 200, 280, 150, 330];
function cxStyle(stage) { return `--th:${CX_STAGE_HUE[stage] !== undefined ? CX_STAGE_HUE[stage] : 38}`; }
function cxSecStyle(secId) { const s = cxSection(secId); return cxStyle(s ? s.stage : 0); }

// ── THE RUNNER ────────────────────────────────
// opts: { mode: "path" | "menu", kind: "testout" | "drill" | "review" |
// "warm" | "write" | "practice", sec, title, sub, partKey, onDone(res) }
let _cx = null;
function cxModeFor(e) {
  const set = cxSet(e.set), k = cxItemKind(set, e.item);
  if (k !== "transform" && k !== "compose") return "typed";
  // a word to put into a given sentence: placed, never the sentence written again
  if (k === "transform" && cxPlace(e.item, set)) return "place";
  if (e.place) return "tiles"; // (the placement test: built, quicker on a phone)
  if (e.testout || e.mock) return "typed";
  if (e.review) { const ws = cxRuleWS(e.rule); return ws && ws.st >= 3 ? "typed" : "tiles"; }
  const ds = S.course.ds[set.id];
  return ds && ds[0] >= 2 ? "typed" : "tiles";
}
function cxRun(host, list, opts = {}) {
  if (!host) return;
  const entries = list.filter(Boolean).map(e => ({ ...e, first: true, picked: [], mode: cxModeFor(e) }));
  _cx = { host, list: entries, i: 0, n: entries.length, firstRight: 0, answered: false, done: false, missed: [], opts, moves: [], t0: Date.now() };
  if (!entries.length) { _cx.done = true; }
  if (opts.resume) cxResume(_cx, opts.resume);
  cxRender();
}
// A mock carried on (course-de.js cxMockRun): its answers so far back in place, what was
// missed asked again at the end, and on from the question after the last one answered.
function cxResume(r, run) {
  const done = r.list.filter(e => e.ok !== undefined);
  r.firstRight = done.filter(e => e.ok).length;
  done.filter(e => !e.ok).forEach(e => { r.missed.push(e); r.list.push({ ...e, first: false, picked: [], bank: null, order: null, ok: undefined }); });
  r.i = Math.min(r.list.length, done.length < r.n ? done.length : r.n + (run.rp || 0));
  r.ms = run.ms || 0;
  r.sit = (run.sit || 1) + 1;
}
// Saved after every answer: a mock can stop anywhere (a practice one isn't kept).
function cxMockSave(r) {
  const o = r.opts;
  if (o.kind !== "mock" || o.practice || !o.m || cxMockData().hist[o.m]) return;
  const now = Date.now(), first = r.list.filter(e => e.first), was = cxMockRun(o.m);
  r.ms = (r.ms || 0) + Math.min(5 * 60000, Math.max(0, now - (r.tick || r.t0)));
  r.tick = now;
  const a = first.filter(e => e.ok !== undefined).map(e => e.ok ? [1] : [0, (e.res && e.res.rule) || "", String(e.given || "").slice(0, 120)]);
  // (another device is further along: this one doesn't take it back)
  if (was && was.a.length > a.length) return;
  cxMockRunPut(o.m, { ...(was || {}), q: first.map(e => [e.set, e.i]), a, rp: r.list.filter(e => !e.first && e.ok !== undefined).length, ms: r.ms, sit: r.sit || 1 });
}
function cxClose() { cxDragOff(); _cx = null; }
// Questions answered for the first time so far (the Today count).
function cxPartAt(it) {
  if (it.part === "sheet") {
    const q = typeof _gs !== "undefined" && _gs && _gs.mode === "path" ? _gs.quiz : null;
    return q ? q.list.slice(0, q.i).filter(x => x.first).length : 0;
  }
  if (!_cx || _cx.opts.it !== it) return 0;
  return _cx.list.slice(0, _cx.i + (_cx.answered ? 1 : 0)).filter(e => e.first).length;
}
function cxGapHtml(s) { return gsMd(s).replace(/___/g, `<span class="cx-gap">___</span>`); }
// The cue in brackets stands out as a chip: "(nehmen)" → a quiet chip,
// "(→ no)" → what to turn it into, spelt out ("→ no · kein…").
const CX_ARROW_GLOSS = { a: "a · ein…", no: "no · kein…" };
function cxQHtml(item) {
  let h = cxGapHtml(item.q || "");
  if (item.hl) { const m = gsMd(item.hl); h = h.replace(m, `<mark class="cx-hl">${m}</mark>`); }
  h = h.replace(/\(→\s*([^()]+)\)/g, (s, x) => `<span class="cx-arrow">→ ${CX_ARROW_GLOSS[x.trim()] || x.trim()}</span>`)
    .replace(/\(([^()<>]{1,40})\)/g, (s, x) => `<span class="cx-paren">${x}</span>`);
  return h;
}
const CX_PART_LABEL = { mock: "A1 → B1, mixed", testout: "Test-out", checkpoint: "Checkpoint", drill: "Drill", review: "Review", warm: "Warm-up · yesterday's slips", write: "Writing", practice: "Practice", contrast: "Contrast day · mixed" };
function cxRender() {
  const r = _cx;
  if (!r) return;
  // (what this item says once answered: read ahead while it is asked)
  const cw = !r.done && !r.answered && r.list[r.i];
  if (cw && typeof audioWarm === "function") { try { audioWarm(cxSayAll(cw.item, cxSet(cw.set))); } catch (e) {} }
  const o = r.opts;
  // (the part's name only on its result: during the questions the pill
  // and the instruction say enough)
  // (quiet: the placement test asks one question at a time and grades nothing on screen)
  const head = o.quiet ? "" : `<div class="gs-head"><span class="gs-unit"><span class="gs-sign">${o.kind === "mock" ? "🎓" : "📖"}</span>${escapeHtml(o.title || cxT("Course"))} · ${escapeHtml(cxT(CX_PART_LABEL[o.kind] || ""))}</span>
    ${o.sub && r.done && !grandmaOn() ? `<h2 class="gs-title">${escapeHtml(o.sub)}</h2>` : ""}</div>`;
  if (r.list[r.i] && !r.list[r.i].shownAt) r.list[r.i].shownAt = Date.now();
  if (r.done) { r.host.innerHTML = `<div class="gs-viewer cx-run" style="${o.sec ? cxSecStyle(o.sec) : cxStyle(0)}" id="cx-run">${head}${cxResultHtml()}</div>`; cxBindResult(); return; }
  const cur = r.list[r.i], set = cxSet(cur.set), item = cur.item, k = cxItemKind(set, item);
  // (the book's exercise number only outside Today — in a session it's noise)
  const src = !grandmaOn() && o.mode !== "path" && o.kind !== "mock" && set.ex ? (CX_FR ? cxT("Exercise {0}", set.ex) : "Übung " + set.ex) : "";
  // A test-out (Stage 0 only) says what it is: it comes before the lesson.
  const toSec = o.kind === "testout" && o.sec ? cxSection(o.sec) : null;
  const toMiss = toSec && toSec.testout && toSec.testout.miss !== undefined ? toSec.testout.miss : CX_TESTOUT.miss;
  const toNote = toSec ? `<div class="gs-qpos cx-tonote">${cxT("Do you know it already? {0} of {1} right and you skip this lesson — otherwise its sheet comes next.", Math.max(1, r.n - toMiss), r.n)}</div>` : "";
  const pos = o.quiet ? "" : `<div class="gs-qpos">${cur.first ? `${r.i + 1 - r.list.slice(0, r.i).filter(e => !e.first).length} / ${r.n}` : cxT("Once more")}${src ? ` · <span class="cx-src">${escapeHtml(src)}</span>` : ""}</div>${toNote}`;
  // What to do: the set's name in bold, how in a line under it.
  const how = `<div class="cx-task">${set.title ? `<b>${escapeHtml(set.title)}</b>` : ""}${set.how ? `<span>${gsMd(set.how)}</span>` : ""}</div>`;
  let body = "";
  // A sentence to type gets a box that grows with it (one line to start; Enter
  // still checks) — a one-line input hid the start of a long sentence.
  const long = k === "translate" || k === "answer" || k === "transform" || k === "compose" || (item.a || []).some(a => String(a).length > 26);
  const input = (ph = "type it…") => (ph = cxT(ph), long
    ? `<textarea class="german-input gs-input cx-long" id="cx-input" rows="1" placeholder="${ph}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" lang="${CX_LANG}"></textarea>`
    : `<input type="text" class="german-input gs-input" id="cx-input" placeholder="${ph}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" lang="${CX_LANG}"/>`)
    + (typeof accentBarHtml === "function" ? accentBarHtml("cx-input") : "");
  if (k === "pick" || k === "respond") {
    const opts = item.o || set.o || [];
    if (!cur.order) cur.order = k === "pick" && !item.o ? opts.map((_, i) => i) : shuffle(opts.map((_, i) => i));
    body = `<div class="gs-qtext">${cxQHtml(item)}</div>${item.ear ? cxEarHtml(cur, item, set) : ""}<div class="gs-opts">${cur.order.map((oi, j) => `<button class="g-opt gs-opt" data-o="${oi}"><span class="g-key">${j + 1}</span><span class="g-opt-text">${escapeHtml(opts[oi])}</span></button>`).join("")}</div>`;
  } else if (k === "write" || k === "open") {
    body = `<div class="gs-qtext">${gsMd(item.q)}</div><textarea class="german-input cx-text" id="cx-text" rows="3" placeholder="${cxT("Schreib hier…")}" autocomplete="off" autocorrect="off" autocapitalize="sentences" spellcheck="false" lang="${CX_LANG}"></textarea>`;
  } else if (k === "order") {
    // Lines of a conversation to put in order: tap them one by one.
    if (!cur.bank) { cur.bank = item.a.map((w, i) => ({ w, i })); for (let t = 0; t < 8; t++) { shuffle(cur.bank); if (cur.bank.some((b, i) => b.i !== i)) break; } }
    body = `<div class="gs-qtext">${gsMd(item.q || cxT("Put the lines in order."))}</div><div class="gs-built cx-lines" id="cx-built" aria-label="${cxT("Your order")}">${cxBuiltHtml(cur)}</div>
      <div class="gs-bank cx-lines" id="cx-bank">${cur.bank.map((t, bi) => `<button class="gs-tok" data-b="${bi}" ${cur.picked.includes(bi) ? "disabled" : ""}>${escapeHtml(t.w)}</button>`).join("")}</div>`;
  } else if (k === "transform" && cur.mode === "place") {
    body = `<div class="gs-qtext cx-place-q">${item.hl ? cxQHtml({ q: item.q.replace(/\([^)]*\)\s*$/, "").trim(), hl: item.hl }) : cxT("Where does it go?")}</div>${cxPlaceHtml(cur)}`;
  } else if ((k === "transform" || k === "compose") && cur.mode === "tiles") {
    if (!cur.bank) {
      const { tiles, extra } = cxTiles(set, item); cur.bank = shuffle([...tiles, ...extra].map((w, i) => ({ w, i })));
      // the start the task gives (cxLead) is already placed — the rest is yours
      const n = cxLead(item, set) ? cxLead(item, set).split(/\s+/).filter(w => !/^[,;:]$/.test(w)).length : 0;
      if (n && !cur.picked.length) cur.picked = cur.bank.map((b, bi) => [b.i, bi]).filter(x => x[0] < n).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    }
    // (the words are the tiles below: no cue above them — only what no tile says, cxCueKeep)
    const keep = k === "compose" ? cxCueKeep(item, set) : [];
    const cue = k !== "compose" ? `<div class="gs-qtext">${cxQHtml(item)}</div>` : keep.length ? `<div class="cx-keep">${keep.map(escapeHtml).join(" · ")}</div>` : "";
    body = `${cue}<div class="gs-built" id="cx-built" aria-label="${cxT("Your sentence")}">${cxBuiltHtml(cur)}</div>
      <div class="gs-bank" id="cx-bank">${cur.bank.map((t, bi) => `<button class="gs-tok" data-b="${bi}" ${cur.picked.includes(bi) ? "disabled" : ""}>${escapeHtml(t.w)}</button>`).join("")}</div>`;
  } else if (k === "compose") {
    body = `<div class="cx-cue">${(item.w || []).map(w => `<span class="gs-chip">${escapeHtml(w)}</span>`).join("")}</div>${input("your sentence…")}`;
  } else if (k === "translate") {
    body = `<div class="gs-qtext cx-en">${CX_FR ? CXF.fromFlag : "🇬🇧"} ${gsMd(item.q)}</div>${input("in German…")}`;
  } else if (k === "answer") {
    // ("Nein, …" only where every answer starts that way — elsewhere it would mislead)
    body = `<div class="gs-qtext">💬 ${gsMd(item.q)}</div>${input((item.a || []).length && item.a.every(a => (CX_FR ? CXF.answerNo : /^nein\b/i).test(a)) ? (CX_FR ? CXF.answerNoPh : "Nein, …") : "your answer…")}`;
  } else {
    // (a gap: how much is missing — "the missing word…", "the 2 missing words…"; the whole sentence is fine too)
    const wn = k === "type" && /___/.test(item.q || "") ? [...new Set((item.a || []).map(x => String(x).trim().split(/\s+/).length))] : [];
    const ph = k !== "type" ? "the whole sentence…" : wn.length === 1 && wn[0] <= 4 && !new RegExp(`[${CX_LET}]___|___[${CX_LET}]`).test(item.q) ? (wn[0] === 1 ? "the missing word…" : cxT("the {0} missing words…", wn[0])) : "type it…";
    body = `<div class="gs-qtext">${cxQHtml(item)}</div>${input(ph)}`;
  }
  const check = k !== "pick" && k !== "respond";
  const actLabel = cxT(r.opts.quiet ? "Next →" : k === "write" || k === "open" ? "Save" : "Check");
  r.host.innerHTML = `<div class="gs-viewer cx-run" style="${cxSecStyle(set.sec)}" id="cx-run">${head}
    <div class="gs-step fwd" id="cx-step"><div class="gs-quiz">${pos}${how}${body}<div class="gs-qfb" id="cx-fb" aria-live="polite"></div>
      <div class="gs-qact" id="cx-act">${check ? `<button class="g-big-btn" id="cx-check" onclick="cxCheckCur()">${actLabel}</button>` : ""}${cur.mode === "tiles" || cur.mode === "place" ? `<button class="tc-link cx-typeit" onclick="cxTypeInstead()">⌨️ ${cxT("type it instead")}</button>` : ""}${o.foot || ""}</div></div></div></div>`;
  cxBind();
  if (k === "pick" && item.ear && !cur.eared) { cur.eared = true; setTimeout(() => { if (_cx === r && !r.answered && r.list[r.i] === cur) cxEarPlay(); }, 250); }
}
// 🎧 A pick item marked ear: the word is heard first, its spelling chosen by
// ear. It plays once when the question comes, then on the button; without
// sound (muted, in a meeting) its meaning says which word it is.
function cxEarHtml(cur, item, set) {
  const en = cxItemEn(item, set);
  return `<div class="cx-ear"><button type="button" class="g-sec-btn cx-ear-play" onclick="cxEarPlay()">🔊 ${cxT("Listen")}</button>${!en ? "" : cur.earHint
    ? `<span class="cx-ear-en">${cxT("It means: {0}", escapeHtml(en))}</span>` : `<button type="button" class="tc-link" onclick="cxEarHint()">${cxT("Can't listen now? See what it means")}</button>`}</div>`;
}
function cxEarPlay() {
  const r = _cx, cur = r && r.list[r.i];
  if (cur && !r.done && cur.item.ear && typeof speak === "function") speak(cxSayText(cur.item, cxSet(cur.set)));
}
function cxEarHint() {
  const r = _cx, cur = r && r.list[r.i];
  if (!cur || r.answered || !cur.item.ear) return;
  cur.earHint = true;
  const box = document.querySelector("#cx-run .cx-ear");
  if (box) box.outerHTML = cxEarHtml(cur, cur.item, cxSet(cur.set));
}
// The first sentence of a rule's text (it states the rule on its own).
function cxFirstSentence(t) {
  t = String(t || "");
  const re = /^[\s\S]*?[.!?](?:\*\*)?(?=\s+(?:\*\*)?[A-ZÄÖÜ(]|\s*$)/, m = re.exec(t);
  if (!m || m[0].length < 25) return t;
  // (an example cut after its question — "…for things too: Der Zug?" — keeps its answer: "Er hat Verspätung.")
  const tail = m[0].replace(/\*\*/g, "").split(":").pop().trim();
  if (/\?$/.test(tail) && tail.split(/\s+/).length <= 2) { const n = re.exec(t.slice(m[0].length).trimStart()); if (n) return m[0] + " " + n[0]; }
  return m[0];
}
// A tile in your sentence: the one in first place takes its capital (in the
// bank it waits small — a capital there would say which word starts). A
// conversation's lines are shown as they are.
function cxTileShow(cur, bi, j) {
  const w = String(cur.bank[bi].w);
  // (only where the answer is a sentence — a phrase like «eine neue Sprache zu lernen» stays small)
  return j === 0 && CX_UP_START.test(String((cur.item.a || [])[0] || "")) ? w.charAt(0).toUpperCase() + w.slice(1) : w;
}
// Your sentence so far: its tiles, then — for a sentence built from the bank
// alone — how it ends ("?", "!", "."): no tile says whether a question is asked.
function cxBuiltHtml(cur) {
  const k = cxItemKind(cxSet(cur.set), cur.item);
  const end = k === "compose" ? (/[.!?]+$/.exec(String((cur.item.a || [])[0] || "")) || [""])[0] : "";
  return (cur.picked.map((bi, j) => `<button class="gs-tok on" data-j="${j}">${escapeHtml(cxTileShow(cur, bi, j))}</button>`).join("")
    || `<span class="gs-built-ph">${cxT(k === "order" ? "tap the lines in order" : "tap the words in order")}</span>`) + (end ? `<span class="cx-bend">${end}</span>` : "");
}
// A sentence box: as tall as its text (a typed line break is no answer: it goes).
function cxGrow(t) {
  if (!t) return;
  if (/\n/.test(t.value)) { const p = t.selectionStart; t.value = t.value.replace(/\s*\n+\s*/g, " "); try { t.setSelectionRange(p, p); } catch (e) {} }
  t.style.height = "auto"; t.style.height = Math.max(50, t.scrollHeight + 2) + "px";
}
function cxBind() {
  const r = _cx, cur = r && r.list[r.i];
  if (!cur) return;
  const inp = document.getElementById("cx-input") || document.getElementById("cx-text");
  if (inp) {
    inp.addEventListener("keydown", e => { if (e.key === "Enter" && !(inp.tagName === "TEXTAREA" && e.shiftKey)) { e.preventDefault(); e.stopPropagation(); if (r.answered) cxNext(); else cxCheckCur(); } });
    if (r.opts.mode !== "path" || inp.id === "cx-input") setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 60);
    // the start the task gives is written in already (cxLead); the caret after it
    const lead = inp.id === "cx-input" && !r.answered && cxLead(cur.item, cxSet(cur.set));
    if (lead && !inp.value) { inp.value = lead + " "; try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {} }
    if (inp.classList.contains("cx-long")) { const fit = () => cxGrow(inp); inp.addEventListener("input", fit); fit(); }
  }
  document.querySelectorAll("#cx-run .gs-opt").forEach(b => b.onclick = () => cxPick(+b.dataset.o));
  document.querySelectorAll("#cx-bank .gs-tok").forEach(b => b.onclick = () => { if (r.answered) return; cur.picked.push(+b.dataset.b); cxRefreshTiles(); });
  document.querySelectorAll("#cx-built .gs-tok").forEach(b => b.onclick = () => { if (r.answered) return; cur.picked.splice(+b.dataset.j, 1); cxRefreshTiles(); });
  cxDragBind();
  cxPlaceBind();
}
// ── PLACE THE WORD ────────────────────────────
// The sentence stands there, with a slot before, between and after its
// words; the word to put in waits above. Tap a slot (or drag the word to
// it) — tap the placed word to take it out again, another slot to move it.
// On a keyboard: ← → move it, Enter checks.
function cxPlaceHtml(cur) {
  const pl = cxPlace(cur.item, cxSet(cur.set)), at = cur.at;
  const slot = i => at === i ? `<button class="gs-tok on cx-placed" id="cx-placed" data-slot="${i}" aria-label="${escapeHtml(pl.run)} — ${cxT("tap to take it out")}">${escapeHtml(pl.run)}</button>`
    : `<button class="cx-slot" data-slot="${i}" aria-label="${cxT("put it here")}"><i></i></button>`;
  return `<div class="cx-place-src" id="cx-place-src">${at == null ? `<button class="gs-tok on cx-ptok" id="cx-ptok">${escapeHtml(pl.run)}</button><span class="cx-place-hint">${cxT("tap where it goes — or drag it there")}</span>` : `<span class="cx-place-hint">${cxT("tap another place to move it")}</span>`}</div>
    <div class="gs-built cx-place" id="cx-place" aria-label="${cxT("The sentence")}">${pl.words.map((w, i) => `${slot(i)}<span class="cx-pword" data-w="${i}">${escapeHtml(w)}</span>`).join("")}${slot(pl.words.length)}<span class="cx-pend">${escapeHtml(pl.end)}</span></div>`;
}
function cxPlaceAt(i) {
  const r = _cx, cur = r && r.list[r.i];
  if (!cur || r.answered || cur.mode !== "place") return;
  cur.at = i;
  const box = document.getElementById("cx-place"), src = document.getElementById("cx-place-src");
  if (!box || !src) return;
  const tmp = document.createElement("div"); tmp.innerHTML = cxPlaceHtml(cur);
  src.innerHTML = tmp.querySelector("#cx-place-src").innerHTML; box.innerHTML = tmp.querySelector("#cx-place").innerHTML;
  cxBind();
}
function cxPlaceBind() {
  const r = _cx, cur = r && r.list[r.i], root = document.getElementById("cx-run"), box = document.getElementById("cx-place");
  if (!cur || !root || !box) return;
  box.querySelectorAll(".cx-slot").forEach(b => b.onclick = () => cxPlaceAt(+b.dataset.slot));
  // (a tap on a word puts it right before that word)
  box.querySelectorAll(".cx-pword").forEach(w => w.onclick = () => cxPlaceAt(+w.dataset.w));
  const placed = document.getElementById("cx-placed"); if (placed) placed.onclick = () => cxPlaceAt(null);
  const tok = document.getElementById("cx-ptok"); if (tok) tok.onclick = () => { box.classList.remove("cx-nudge"); void box.offsetWidth; box.classList.add("cx-nudge"); };
  if (typeof gDrag !== "function") return;
  const words = () => [...box.querySelectorAll(".cx-pword")];
  const clear = () => box.querySelectorAll(".cx-slot.hot").forEach(c => c.classList.remove("hot"));
  gDrag(root, {
    listen: (t, type, fn, o) => { t.addEventListener(type, fn, o); _cxDragL.push([t, type, fn, o]); },
    items: "#cx-ptok, #cx-placed",
    canDrag: () => _cx === r && !r.answered,
    resolve: (x, y) => pointIn(box, x, y, 30) ? { zone: "slot", index: insertionIndex(words(), x, y) } : null,
    hover: t => { clear(); if (!t) return; const sl = box.querySelector(`.cx-slot[data-slot="${t.index}"]`); if (sl) sl.classList.add("hot"); },
    drop: (el, t) => { clear(); if (_cx !== r || r.answered) return false; cxPlaceAt(t.index); return true; },
  });
}
// ── DRAG & DROP ON THE TILES ──────────────────
// The games' engine (games-core.js gDrag, as in 🧱 Sentence Builder): drag
// a word from the bank to any place in your sentence — between words
// already there too — move one inside it, or drag it back to the bank.
// A tap still works as before. Its listeners are taken off at every redraw.
let _cxDragL = [];
function cxDragOff() { _cxDragL.forEach(([t, type, fn, o]) => t.removeEventListener(type, fn, o)); _cxDragL = []; }
function cxDragBind() {
  cxDragOff();
  const r = _cx, cur = r && r.list[r.i], root = document.getElementById("cx-run");
  const built = () => document.getElementById("cx-built"), bank = () => document.getElementById("cx-bank");
  if (!cur || !root || !built() || !bank() || typeof gDrag !== "function") return;
  const clear = () => {
    root.querySelectorAll(".g-caret").forEach(c => c.remove());
    bank().classList.remove("drop-hot");
  };
  gDrag(root, {
    listen: (t, type, fn, o) => { t.addEventListener(type, fn, o); _cxDragL.push([t, type, fn, o]); },
    items: "#cx-bank .gs-tok:not(:disabled), #cx-built .gs-tok",
    canDrag: () => _cx === r && !r.answered,
    resolve: (x, y, el) => {
      const L = built();
      if (pointIn(L, x, y, 14)) {
        const kids = [...L.querySelectorAll(".gs-tok")].filter(k => k !== el);
        // (a conversation's lines stand one under the other: above or below)
        const col = L.classList.contains("cx-lines"), below = kids.findIndex(k => { const b = k.getBoundingClientRect(); return y < b.top + b.height / 2; });
        return { zone: "line", index: col ? (below < 0 ? kids.length : below) : insertionIndex(kids, x, y), kids };
      }
      if (el.dataset.j !== undefined && pointIn(bank(), x, y, 24)) return { zone: "bank" };
      return null;
    },
    hover: t => {
      clear();
      if (!t) return;
      if (t.zone === "bank") { bank().classList.add("drop-hot"); return; }
      const L = built(), ph = L.querySelector(".gs-built-ph");
      if (ph) ph.remove();
      const caret = document.createElement("span");
      caret.className = "g-caret" + (L.classList.contains("cx-lines") ? " cx-caret-row" : "");
      L.insertBefore(caret, t.kids[t.index] || L.querySelector(".cx-bend"));
    },
    drop: (el, t) => {
      clear();
      if (_cx !== r || r.answered) return false;
      if (t.zone === "bank") cur.picked.splice(+el.dataset.j, 1);
      else {
        // (the index counts the sentence without the dragged word)
        const bi = el.dataset.j !== undefined ? cur.picked.splice(+el.dataset.j, 1)[0] : +el.dataset.b;
        cur.picked.splice(Math.min(t.index, cur.picked.length), 0, bi);
      }
      cxRefreshTiles();
      return true;
    },
  });
}
function cxRefreshTiles() {
  const r = _cx, cur = r.list[r.i];
  const built = document.getElementById("cx-built"), bank = document.getElementById("cx-bank");
  if (!built || !bank) return;
  built.innerHTML = cxBuiltHtml(cur);
  bank.querySelectorAll(".gs-tok").forEach(b => { b.disabled = cur.picked.includes(+b.dataset.b); });
  cxBind();
}
function cxTypeInstead() { const r = _cx; if (!r || r.answered) return; const cur = r.list[r.i]; cur.mode = "typed"; cur.picked = []; cur.at = null; cxRender(); }
function cxPick(oi) {
  const r = _cx;
  if (!r || r.answered) return;
  const cur = r.list[r.i], set = cxSet(cur.set), item = cur.item, opts = item.o || set.o || [];
  const ok = opts[oi] === item.a[0];
  if (r.opts.quiet) return cxAnswered(ok, opts[oi], null, false);
  document.querySelectorAll("#cx-run .gs-opt").forEach(b => {
    const o = +b.dataset.o; b.disabled = true;
    if (opts[o] === item.a[0]) b.classList.add("right"); else if (o === oi) b.classList.add("wrong");
  });
  let res = ok ? { ok: true, soft: [], right: item.a[0] } : cxCheck(item, opts[oi], cxSection(set.sec));
  // (two options that differ only by an umlaut: the checker would call it a
  // spelling slip — here the umlaut was the choice, so say which one fits)
  if (!ok && cxLoose(opts[oi]) === cxLoose(item.a[0])) res = { ...res, ok: false, right: item.a[0], rule: res.rule || (item.r || [])[0] || null,
    msg: CX_FR ? cxT(/[àâäçéèêëîïôöùûüÿ]/i.test(item.a[0]) ? "It's **{0}** — with the accent." : "It's **{0}** — without the accent.", item.a[0]) : `It's **${item.a[0]}** — ${/[äöüÄÖÜ]/.test(item.a[0]) ? "with" : "without"} the umlaut.` };
  cxAnswered(ok, opts[oi], res, false);
}
function cxCheckCur() {
  const r = _cx;
  if (!r || r.answered || r.done) return;
  const cur = r.list[r.i], set = cxSet(cur.set), item = cur.item, k = cxItemKind(set, item), sec = cxSection(set.sec);
  if (k === "write" || k === "open") return cxWriteSave();
  if (k === "order") {
    if (cur.picked.length < item.a.length) { shakeEl(document.getElementById("cx-built")); return; }
    const okO = cur.picked.every((bi, j) => cur.bank[bi].i === j);
    document.getElementById("cx-built").classList.add(okO ? "ok" : "bad");
    document.querySelectorAll("#cx-run .gs-tok").forEach(t => { t.disabled = true; });
    return cxAnswered(okO, cur.picked.map(bi => cur.bank[bi].w).join(" / "), { ok: okO, soft: [], right: item.a.join(" / "), rule: (item.r || [])[0] }, false);
  }
  let val = "";
  const built0 = cur.mode === "tiles" || cur.mode === "place"; // (built, not typed)
  if (cur.mode === "place") {
    if (cur.at == null) { shakeEl(document.getElementById("cx-place")); return; }
    val = cxPlaceText(cxPlace(item, set), cur.at);
  } else if (cur.mode === "tiles" && (k === "transform" || k === "compose")) {
    if (!cur.picked.length) { shakeEl(document.getElementById("cx-built")); return; }
    val = cur.picked.map((bi, j) => cxTileShow(cur, bi, j)).join(" "); // (as shown: the first word with its capital)
  } else {
    const inp = document.getElementById("cx-input");
    val = inp ? inp.value : "";
    if (!val.trim()) { if (inp) shakeEl(inp); return; }
  }
  const fb = document.getElementById("cx-fb");
  // After "Almost": the same answer again is a stray Enter, never a miss.
  if (nearSameAgain(cur, val, document.getElementById("cx-input") || document.getElementById("cx-built") || document.getElementById("cx-place"), fb, `<div class="p-near">${cur.order ? cxT("≈ Same answer — change its order first") : cxT("≈ Same answer — change it first: check the spelling")}</div>`)) return;
  if (typeof vxUmlautAsking === "function" && vxUmlautAsking(fb)) return;
  let res = cxCheck(item, val, sec);
  // (the start written in, then deleted and only the rest typed: that counts too)
  const lead = cxLead(item, set);
  if (!res.ok && lead && cur.mode !== "place" && !cxLoose(val).startsWith(cxLoose(lead))) { const r2 = cxCheck(item, lead + " " + val, sec); if (r2.ok) { res = r2; val = lead + " " + val; } }
  // Umlauts are never typed (agreed): a missing one is forgiven, and only
  // when the plain spelling is another real verb form (fahrt: fährt or
  // fahrt?) the small 1 / 2 choice asks which — as in the verb track.
  const uc = res.ok && !built0 && typeof vxUmlautAsk === "function" ? cxUmlautChoice(item, val) : null;
  if (uc) {
    const inp = document.getElementById("cx-input"), act = document.getElementById("cx-act");
    if (inp) inp.disabled = true;
    if (act) act.innerHTML = ""; // (pick 1 or 2 — Next comes after)
    vxUmlautAsk(fb, uc, (okPick, picked) => {
      if (_cx !== r || r.list[r.i] !== cur || r.answered) return;
      if (inp) inp.classList.add(okPick ? "correct" : "wrong");
      // the right one: right, the spelling shown · the other one: a miss
      const given = okPick ? val : val.replace(uc.word, picked);
      cxAnswered(okPick, given, okPick ? res : { ok: false, soft: [], right: res.right, rule: (item.r || [])[0] || null, umlaut: picked }, true);
    });
    return;
  }
  if (!res.ok && res.near && !cur.near) {
    nearMark(cur, val); cur.order = !!res.order;
    const inp = document.getElementById("cx-input");
    if (inp) { inp.classList.add("near"); setTimeout(() => { inp.classList.remove("near"); inp.select(); }, 600); }
    document.getElementById("cx-fb").innerHTML = `<div class="p-near">${res.order ? "≈ " + gsMd(res.msg) : cxT("≈ Almost — check the spelling and try again")}</div>`;
    return;
  }
  if (r.opts.quiet) return cxAnswered(res.ok, val, res, !built0);
  const inp = document.getElementById("cx-input");
  if (inp) { inp.disabled = true; inp.classList.add(res.ok ? "correct" : "wrong"); }
  const built = document.getElementById("cx-built") || document.getElementById("cx-place");
  if (built) { built.classList.add(res.ok ? "ok" : "bad"); document.querySelectorAll("#cx-run .gs-tok, #cx-run .cx-slot").forEach(t => { t.disabled = true; }); }
  // A wrong typed answer can be turned around ("my typo"): snapshot first.
  cur.undo = !res.ok && !built0 ? cxTypoSnap(cur, val, res) : null;
  cxAnswered(res.ok, val, res, !built0);
}
// Write / open: the model and its checklist; you say how it went.
// Your own sentences: saved as written for Claude to correct (✍️ Writing,
// the learning log) — never graded here, so they don't move a rule.
function cxWriteSave() {
  const r = _cx, cur = r.list[r.i], set = cxSet(cur.set), item = cur.item;
  const ta = document.getElementById("cx-text"), val = ta ? ta.value.trim() : "";
  if (cxWordCount(val) < 3) { if (ta) shakeEl(ta); return; }
  ta.disabled = true;
  if (cur.first) cxJournalSave("drill:" + set.id + "#" + cur.i, val, item.q);
  cxAnswered(true, val, { ok: true, soft: [], right: (item.model || [])[0] || "", rule: (item.r || [])[0] }, true, true);
}
function cxAnswered(ok, given, res, typed, self = false) {
  const r = _cx, o = r.opts, cur = r.list[r.i];
  r.answered = true;
  if (o.quiet) { o.quiet(ok, given, res); return; }
  cur.ok = ok; cur.given = given; cur.res = res;
  if (typeof audioExpectSay === "function") {
    const set = cxSet(cur.set);
    audioExpectSay(`Course · ${set.title || set.id} · ${cxItemKind(set, cur.item)} · ${ok ? "right answer" : "miss"}`, (res && res.right) || (cur.item.a || [])[0] || "");
  }
  if (ok && cur.first) r.firstRight++;
  if (!ok && cur.first && !self) { r.missed.push(cur); r.list.push({ ...cur, first: false, picked: [], bank: null, order: null, near: false, ok: undefined, mode: cur.mode }); }
  if (cur.first) {
    // Your own writing never counts against a rule unless you say so —
    // and then it's a miss like any other (PLAN.md §7).
    const kk = cxItemKind(cxSet(cur.set), cur.item);
    const mv = cxRecordAnswer(cur, ok, res, { typed, given, where: o.kind, self, kind: kk === "pick" || kk === "respond" ? "recognition" : "recall", ms: cur.shownAt ? Date.now() - cur.shownAt : 0 });
    if (mv && mv.rule) { r.moves.push(mv); cur.mv = mv; }
    // (a mock's answers are extra: they move their rules, never the day's
    // quests — the plan, "N right answers", flash quests, the saga)
    if (typeof questEvent === "function" && (!o.partKey || cxPlanTake(o.partKey, r.n, ok)))
      questEvent("answer", { mode: o.mode === "path" ? "path" : "grammar", ok: !!ok, typed: !!typed, ...(o.kind === "mock" ? { mock: true } : {}) });
    if (o.mode === "path" && typeof pathSession !== "undefined" && pathSession) {
      pathSession.stats.answered++;
      if (ok) { pathSession.stats.correct++; sessionCorrect++; sessionConsecutive++; addExp(3); } else { pathSession.stats.wrong++; sessionConsecutive = 0; }
    }
  }
  if (ok) { if (typeof playSuccess === "function") playSuccess(); if (typeof haptic === "function") haptic("select"); }
  else { if (typeof playFailure === "function") playFailure(); if (typeof haptic === "function") haptic("miss"); }
  cxMockSave(r);
  cxShowAnswered();
  // (after the Next button is drawn, so it shows the wait — as in Today)
  if (!ok && typeof holdAfterMistake === "function") holdAfterMistake("cx-next");
  if (o.mode === "path" && typeof pathProgress === "function" && typeof pathSession !== "undefined" && pathSession) pathProgress();
}
const CX_SOFT = { umlaut: "mind the umlaut", ss: "mind the ß", caps: "nouns and Sie take a capital", accent: "mind the accent", hyphen: "mind the hyphen", apostrophe: "mind the apostrophe", spoken: "that's how it's said; written French keeps the ne", spokenTu: "that's how it's said; written French", fem: "right in the feminine too; in the masculine" };
function cxShowAnswered() {
  const r = _cx, cur = r.list[r.i], set = cxSet(cur.set), item = cur.item, res = cur.res || {}, ok = cur.ok;
  const k = cxItemKind(set, item);
  const rule = cxRuleView(res.rule || (item.r || [])[0]);
  const fb = document.getElementById("cx-fb");
  const self = k === "write" || k === "open";
  // (a conversation put in order has one answer: its lines, shown under ✓ Right)
  // (an accepted line that isn't a taught one, another order too — the taught one is already shown, to hear)
  const also = k === "order" ? { list: [], more: 0 } : cxAlso(item, ok && item.a && !item.a.includes(res.right) ? item.a[0] : res.right);
  // A miss: your answer with the fix marked (it holds the right answer),
  // why in one line, and the rule's name — a tap opens its sheet.
  // (no message for this mistake: the rule's first sentence — it says the rule on its own; the link opens the whole sheet)
  // (a verb form slip: the form itself — the rule's sheet is about something else)
  const why = res.verb && res.msg ? `<div class="cx-why">${gsMd(res.msg)}</div>`
    : rule ? `<div class="cx-why">${gsMd(res.msg || cxFirstSentence(rule.text))}</div><button class="tc-link cx-see" onclick="gsPeek('${rule.sheet}')">📏 ${escapeHtml(rule.title)} ›</button>` : "";
  let html;
  // (the whole sentence to hear: a right answer shows it under ✓ Right, its English under it)
  const heard = cxHeardHtml(cur);
  const tap = a => typeof sayTapAttrs === "function" ? sayTapAttrs(cxSayText(item, set, a)) : "";
  if (self) html = `<div class="p-ok">${cxT("✓ Saved for Claude to correct")}</div>${(item.model || []).length ? `<div class="cx-also">${cxT("A model:")} <i${sayTapAttrs(cxSayText(item, set))}>${escapeHtml(item.model[0])}</i></div>${cxEnHtml(cxEnOf(cxSayText(item, set)))}` : ""}`;
  else if (ok) html = `<div class="p-ok">${cxT("✓ Right")}${res.soft && res.soft.length ? ` <span class="vx-uml">— ${res.soft.map(s => cxT(CX_SOFT[s])).join(", ")}: <b>${escapeHtml(res.right)}</b></span>` : ""}</div>${heard}${k === "order" ? "" : cxEnHtml(cxItemEn(item, set, res.right))}${also.list.length ? `<div class="cx-also">${cxT("Also right:")} ${also.list.map(a => `<i${tap(a)}>${escapeHtml(a)}</i>`).join(" · ")}${also.more ? ` · +${also.more}` : ""}</div>` : ""}${cxMoveHtml(cur)}`;
  else {
    // A miss: one card — the right answer, big, with what to fix marked;
    // under it what you wrote, its wrong words marked; then why.
    const right = res.right || (item.a || [])[0] || "";
    const shown = k !== "pick" && k !== "respond" && k !== "order" && cur.given;
    // (the Oui, / Ja, left out is no mistake: not marked)
    const lead = res.lead || "", d = shown ? wordDiffHtml(cur.given, right.slice(lead.length)) : null;
    const ansHtml = k === "order" ? (item.a || []).map(l => `<div${sayTapAttrs(cxSayClean(l))}>${escapeHtml(l)}</div>${cxEnHtml(cxEnOf(cxSayClean(l)))}`).join("") : d ? escapeHtml(lead) + d.ans : escapeHtml(right);
    // (the answer plays on a tap; a gap's answer plays its whole sentence, shown under the card)
    const say = k === "order" ? "" : cxSayFor(cur);
    const x = cur.undo ? `<span class="p-typo" onpointerdown="event.preventDefault();cxTypoPress(1200)">✗</span>` : "✗";
    html = `<div class="cx-miss"><div class="cx-miss-head">${x} ${cxT("Not quite")}</div>
      <div class="cx-miss-lbl">${cxT("Answer")}</div><div class="cx-miss-ans"${say ? sayTapAttrs(say) : ""}>${ansHtml}</div>
      ${say && cxLoose(say) !== cxLoose(right) ? `<div class="cx-heard"${sayTapAttrs(say)}>${escapeHtml(say)}</div>` : ""}${k === "order" ? "" : cxEnHtml(cxItemEn(item, set, res.right))}
      ${d ? `<div class="cx-miss-lbl">${cxT("You wrote")}</div><div class="cx-miss-you">${d.typed}</div>` : ""}
      ${item.note ? `<div class="cx-note">${gsMd(item.note)}</div>` : ""}${why ? `<div class="cx-miss-why">${why}</div>` : ""}</div>`;
  }
  if (fb) { fb.innerHTML = html; if (typeof sayZoneAttr === "function" && sayZoneAttr()) fb.setAttribute("data-say-zone", ""); }
  cxSayAfter(cur);
  const act = document.getElementById("cx-act");
  // (its ⚑: what is said now — a conversation, its line)
  if (act) act.innerHTML = `${audioFlagBtnHtml(self ? cxSayText(item, set) : k === "order" ? cxSayAll(item, set)[0] : cxSayFor(cur))}<button class="g-big-btn" id="cx-next" onclick="cxNext()">${cxT(r.i + 1 >= r.list.length ? r.opts.last || "See result" : "Next ›")}</button>`;
  if (r.opts.mode !== "path") setTimeout(() => { const b = document.getElementById("cx-next"); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} }, 30);
  cxShowNext();
}
// After an answer, Next in sight: scroll just enough — never so far that the
// card's first line (the answer) leaves the top of the screen.
function cxShowNext() {
  setTimeout(() => {
    const b = document.getElementById("cx-next"), fb = document.getElementById("cx-fb");
    if (!b || !fb) return;
    const bb = b.getBoundingClientRect(), H = window.innerHeight || document.documentElement.clientHeight;
    const need = bb.bottom + 12 - H, room = fb.getBoundingClientRect().top - 8;
    if (need > 0 && room > 0) try { window.scrollBy({ top: Math.min(need, room), behavior: "smooth" }); } catch (e) {}
  }, 80);
}
// ── PRIVATE "MY TYPO" OVERRIDE ────────────────
// As in Today (pathSecretOk): Shift+Enter ×3, or the ✗ tapped ×3, on a
// wrong typed answer turns it into a right one — honour system, sharing
// Today's daily allowance. Everything the miss touched is rolled back
// (the rule's step, the drill's tally, the verb log, the day's mistakes,
// quests, the session's count) and the answer is graded right instead.
function cxTypoSnap(cur, val, res) {
  const set = cxSet(cur.set), item = cur.item, Q = S.quests, J = o => o === undefined || o === null ? null : JSON.stringify(o);
  const keys = [...new Set([res && res.rule, ...(item.r || [])].filter(r => r && cxRule(r)).map(cxWordKey))];
  const infs = [...new Set([item.inf, ...(item.vf || []).map(v => v[0])].filter(Boolean))];
  let mk = null;
  try { mk = J(usageDay().mk); } catch (e) {}
  const ps = typeof pathSession !== "undefined" && pathSession;
  return { val, res, first: cur.first,
    ws: keys.map(k => [k, J(S.words[k])]),
    ds: S.course && S.course.ds ? J(S.course.ds[set.id]) : null,
    lv: S.learn && S.learn.verbs ? infs.map(f => [f, J(S.learn.verbs[f])]) : [], mk,
    qm: Q && Q.m ? JSON.stringify(Q.m) : null, qw: Q && Q.week ? JSON.stringify(Q.week) : null,
    consec: typeof sessionConsecutive !== "undefined" ? sessionConsecutive : null, stats: ps ? { ...ps.stats } : null };
}
let _cxTypoTaps = [];
function cxTypoPress(windowMs) {
  const now = Date.now();
  _cxTypoTaps = _cxTypoTaps.filter(t => now - t < windowMs).concat(now);
  if (_cxTypoTaps.length >= 3) { _cxTypoTaps = []; cxTypoOk(); }
}
function cxTypoOk() {
  const r = _cx, cur = r && !r.done && r.answered ? r.list[r.i] : null, u = cur && cur.undo;
  if (!u) return;
  const cap = typeof SECRET_OK_PER_DAY !== "undefined" ? SECRET_OK_PER_DAY : 15, today = studyToday();
  const P = S.path || (S.path = {});
  if (!P.secretOk || P.secretOk.d !== today) P.secretOk = { d: today, n: 0 };
  if (P.secretOk.n >= cap) { shakeEl(document.getElementById("cx-fb")); return; }
  cur.undo = null; cur.typoUsed = true;
  if (u.first) {
    const put = (obj, json) => { Object.keys(obj).forEach(k => delete obj[k]); Object.assign(obj, JSON.parse(json)); };
    u.ws.forEach(([k, j]) => { if (j === null) delete S.words[k]; else if (S.words[k]) put(S.words[k], j); else S.words[k] = JSON.parse(j); });
    const set = cxSet(cur.set);
    if (S.course && S.course.ds) { if (u.ds === null) delete S.course.ds[set.id]; else S.course.ds[set.id] = JSON.parse(u.ds); }
    if (S.learn && S.learn.verbs) u.lv.forEach(([f, j]) => { if (j === null) delete S.learn.verbs[f]; else S.learn.verbs[f] = JSON.parse(j); });
    try { const d = usageDay(); if (u.mk === null) delete d.mk; else d.mk = JSON.parse(u.mk); } catch (e) {}
    const Q = S.quests;
    if (Q && u.qm && Q.m) put(Q.m, u.qm);
    if (Q && u.qw && Q.week) put(Q.week, u.qw);
    if (u.consec !== null) sessionConsecutive = u.consec;
    const ps = typeof pathSession !== "undefined" && pathSession;
    if (ps && u.stats) Object.assign(ps.stats, u.stats);
    // The miss's "once more" at the end, and its line in "To look at again", go too.
    r.missed = r.missed.filter(m => m !== cur);
    for (let j = r.list.length - 1; j > r.i; j--) if (!r.list[j].first && r.list[j].item === cur.item && r.list[j].set === cur.set) { r.list.splice(j, 1); break; }
    if (typeof invalidatePathScan === "function") invalidatePathScan();
  }
  P.secretOk.n++;
  if (typeof logEvent === "function") logEvent("secretOk", { m: "course:" + (r.opts.kind || "drill"), n: P.secretOk.n });
  // …and grade it as right.
  r.answered = false;
  const inp = document.getElementById("cx-input");
  if (inp) { inp.classList.remove("wrong"); inp.classList.add("correct"); }
  cxAnswered(true, u.val, { ...u.res, ok: true, soft: [], near: false, msg: undefined }, true);
  if (typeof _mistakeHoldUntil !== "undefined") _mistakeHoldUntil = 0; // a success now: Next must not wait on the old miss
  const ok = document.querySelector("#cx-fb .p-ok");
  if (ok) ok.innerHTML = ok.innerHTML.replace(cxT("✓ Right"), cxT("✓ Counted"));
  saveState();
}
// ── HEARING IT ────────────────────────────────
// Once a question is answered (never before: only right German is
// recorded, so the natural voice would give a right option away) the whole
// right sentence plays once — after a miss above all — and stays a tap
// away: the miss card's answer, "Also right", a model, a conversation's
// lines, the line you answered. What is said: cxSayText (course-de.js),
// which the voice pack records (tools/audio/runtime.mjs).
// The sentence to say for an answered item: the answer it was checked
// against when that is one of the item's own (recorded), else the first.
function cxSayFor(cur) {
  const set = cxSet(cur.set), item = cur.item, res = cur.res || {};
  const all = cxSayAll(item, set), t = res.right != null ? cxSayText(item, set, res.right) : "";
  const t0 = cxSayText(item, set);
  return t && all.includes(t) ? t : all.includes(t0) ? t0 : "";
}
// The whole sentence under the feedback, when it isn't already there to
// tap: a gap filled in ("Wir haben keinen Hund."), a right answer's sentence.
// And the line you answered or transformed becomes tappable.
function cxHeardHtml(cur) {
  if (typeof sayTapOn !== "function" || !sayTapOn()) return "";
  const set = cxSet(cur.set), item = cur.item, k = cxItemKind(set, item);
  const q = document.querySelector("#cx-run .gs-qtext");
  if (q && (k === "respond" || k === "answer" || k === "transform")) { const qt = cxSayClean(item.q); if (cxSayAll(item, set).includes(qt)) { q.setAttribute("data-tap-say", qt); q.title = cxT("Tap to hear"); } }
  if (k === "order") return cur.ok ? `<div class="cx-heard cx-heard-lines">${(item.a || []).map(l => `<div${sayTapAttrs(cxSayClean(l))}>${escapeHtml(l)}</div>${cxEnHtml(cxEnOf(cxSayClean(l)))}`).join("")}</div>` : "";
  if (k === "write" || k === "open") return "";
  const t = cxSayFor(cur), right = (cur.res && cur.res.right) || "";
  // (a miss shows it inside its card, under the answer)
  if (!t || !cur.ok) return "";
  return `<div class="cx-heard"${sayTapAttrs(t)}>${escapeHtml(t)}</div>`;
}
// Plays it once, just after Check (SAY_AFTER_MS); Next stops it (cxNext). A
// conversation put in order: its lines, in the right order, one by one.
// Your own writing saved: its model (a model of loose endings — "…, um …
// zu" — has nothing to say, silent on purpose).
function cxSayAfter(cur) {
  if (typeof sayTapOn !== "function" || !sayTapOn() || typeof speak !== "function") return;
  const set = cxSet(cur.set), k = cxItemKind(set, cur.item), r = _cx;
  const still = () => _cx === r && r.answered && r.list[r.i] === cur;
  if (k === "write" || k === "open") {
    const m = cxSayText(cur.item, set);
    if (m && cxSayAll(cur.item, set).includes(m)) setTimeout(() => { if (still()) speak(m); }, SAY_AFTER_MS);
    else if (typeof audioQuietOk === "function") audioQuietOk();
    return;
  }
  if (k === "order") {
    const lines = cxSayAll(cur.item, set);
    if (lines.length && typeof speakLines === "function") setTimeout(() => { if (still()) speakLines(lines); }, SAY_AFTER_MS);
    return;
  }
  const t = cxSayFor(cur);
  if (t) setTimeout(() => { if (still()) speak(t); }, SAY_AFTER_MS);
}
// A right review: where its rule stands now.
function cxMoveHtml(cur) {
  if (grandmaOn()) return "";
  const mv = cur.mv;
  if (!cur.first || !mv || !mv.rule) return "";
  const ws = cxRuleWS(mv.rule);
  if (!ws || !ws.st) return "";
  const ev = mv.events || [];
  const what = ev.includes("up") ? cxT("↑ {0} up a step", tierOfStage(ws.st).icon) : ev.includes("confirmed") ? cxT("✓ in your reviews from tomorrow") : ev.includes("repaired") || ev.includes("unflagged") ? cxT("🩹 fixed") : "";
  return what ? `<div class="cx-move">📏 ${escapeHtml(cxRule(mv.rule).title)} — ${what}</div>` : "";
}
function cxNext() {
  const r = _cx;
  if (!r || !r.answered) return;
  if (typeof mistakeHeld === "function" && mistakeHeld("cx-fb")) return;
  if (typeof speakStop === "function") speakStop();
  r.answered = false;
  r.i++;
  if (r.i >= r.list.length) { r.done = true; cxSettle(); if (r.opts.onEnd) { r.opts.onEnd(); return; } }
  cxRender();
  const v = document.getElementById("cx-run");
  if (v && v.getBoundingClientRect().top < 0) v.scrollIntoView({ block: "start", behavior: "smooth" });
}
function cxSettle() {
  const r = _cx, o = r.opts;
  if (r.settled) return;
  r.settled = true;
  r.result = { right: r.firstRight, n: r.n };
  if (o.kind === "testout") r.result.passed = cxTestoutResult(o.sec, r.firstRight, r.n);
  if (o.kind === "checkpoint") r.result.passed = cxCheckpointResult(o.sec, r.firstRight, r.n);
  if (o.kind === "drill") cxDrillDone(o.sec, r.firstRight, r.n);
  // (a mock that's kept has its mark after its listening: course-mock.js)
  if (o.kind === "mock" && o.practice) r.result.mock = cxMockResult(r.list, { practice: true, m: o.m, by: o.by, min: Math.max(1, Math.round((Date.now() - r.t0) / 60000)) });
  if (typeof logEvent === "function") logEvent("cx_part", { k: o.kind, sec: o.sec || "", right: r.firstRight, n: r.n, where: o.mode });
  if (r.result.passed) rewardConfetti(30);
}
function cxResultHtml() {
  const r = _cx, o = r.opts, res = r.result || { right: 0, n: 0 };
  if (grandmaOn() && o.kind !== "mock") return gmDrillResultHtml(r);
  const pct = res.n ? Math.round(res.right / res.n * 100) : 0;
  let icon = pct >= 80 ? "✅" : "📖", title = cxT("{0}/{1} right first time", res.right, res.n), note = "";
  if (!res.n) { icon = "✓"; title = cxT("Nothing to do here right now"); }
  if (o.kind === "testout") {
    const sec = cxSection(o.sec);
    icon = res.passed ? "🎓" : "📖";
    title = cxT(res.passed ? "Tested out!" : "Not yet — the sheet first");
    note = res.passed ? cxT("“{0}” is done: its rules join your reviews, lightly. The sheet and drills stay open in 📖 Course.", escapeHtml(sec.title))
      : cxT("{0}/{1} right.", res.right, res.n) + " " + cxT(o.mode === "path" ? "The sheet comes next, then its drill." : "Read the sheet, pass its quiz, then drill it.");
  } else if (o.kind === "checkpoint") {
    const sec = cxSection(o.sec), need = Math.round(((sec.checkpoint || {}).pass || 0.8) * 100);
    icon = res.passed ? "🏁" : "📖";
    const on = !res.passed && cxSecDone(o.sec);
    title = res.passed ? cxT("{0} — passed!", escapeHtml([(cxStage(sec.stage) || {}).sign, (cxStage(sec.stage) || {}).name].filter(Boolean).join(" · ") || cxT("Checkpoint"))) : on ? cxT("{0}% — moving on anyway", pct) : cxT("{0}% — {1}% moves on", pct, need);
    note = cxT(res.passed ? "On to the next part. Its rules keep coming back in your reviews."
      : on ? "Third try: the next part starts, so your finish date holds. The rules you missed come first in your reviews."
      : "The rules you missed come first in your next sessions; the checkpoint comes back tomorrow.");
  } else if (o.kind === "drill") {
    const sec = cxSection(o.sec), some = sec && sec.sheets.some(cxSheetPassed) && !sec.sheets.every(cxSheetPassed);
    note = cxT(cxSecDone(o.sec) ? "The section is done for today. Its rules come back in your reviews until each holds — right twice, on separate days."
      : some ? "Done for today. Tomorrow: this section's next sheet."
      : "Good practice. The sheet comes back tomorrow — pass its quiz and the section is done.");
  }
  else if (o.kind === "mock" && res.mock) return cxMockResultHtml(r);
  else if (o.kind === "review" || o.kind === "warm") {
    const up = r.moves.filter(m => (m.events || []).includes("up")).length, miss = r.list.filter(e => e.first && e.ok === false).length;
    note = `${up ? cxT(up > 1 ? "{0} rules up a step. " : "{0} rule up a step. ", up) : ""}${miss ? cxT(miss > 1 ? "{0} slips — back to their rule, they return soon." : "{0} slip — back to their rule, they return soon.", miss) : ""}`;
  }
  const missed = r.missed.length ? `<div class="gs-missed"><b>${cxT("To look at again")}</b>${r.missed.map(m => { const ru = cxRuleView((m.res && m.res.rule) || (m.item.r || [])[0]);
    return `<button class="gs-miss" ${ru ? `onclick="gsPeek('${ru.sheet}')"` : ""}><span>${cxQHtml(m.item.q ? m.item : { q: (m.item.w || []).join(" / ") })}</span><small>${ru ? escapeHtml(ru.title) + " ›" : ""}</small></button>`; }).join("")}</div>` : "";
  const btn = o.mode === "path" ? `<button class="g-big-btn" id="cx-done" onclick="cxFinish()">${cxT("Continue ▶")}</button>`
    : `${o.again ? `<button class="g-sec-btn" onclick="(${o.again})()">${cxT("Again — other items")}</button>` : ""}<button class="g-big-btn" id="cx-done" onclick="cxFinish()">${cxT("Done ✓")}</button>`;
  return `<div class="gs-result ${pct >= 80 || res.passed ? "ok" : "bad"}"><div class="gs-result-icon">${icon}</div><div class="gs-result-title">${title}</div>
    ${note ? `<div class="gs-result-note">${note}</div>` : ""}${missed}<div class="gs-result-act">${btn}</div></div>`;
}
function cxBindResult() { if (_cx && _cx.opts.mode !== "path") setTimeout(() => { const b = document.getElementById("cx-mtext") || document.getElementById("cx-done"); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} }, 30); }
function cxFinish() {
  const r = _cx;
  if (!r || !r.done) return;
  const cb = r.opts.onDone, res = r.result;
  if (cb) cb(res || {});
}
// Keys: Enter = check / next · digits pick.
function cxKey(e) {
  const r = _cx;
  if (!r || !document.getElementById("cx-run")) return false;
  if (r.done) { if (e.key === "Enter" && !(e.target && e.target.tagName === "BUTTON")) { e.preventDefault(); cxFinish(); return true; } return false; }
  // Private override: Shift+Enter ×3 within 1.5s on a wrong typed answer.
  // Swallowed while it's possible or was just used (also on the focused
  // Next button), so a stray press never advances.
  const cu = r.list[r.i];
  if (e.key === "Enter" && e.shiftKey && r.answered && cu && (cu.undo || cu.typoUsed)) {
    e.preventDefault();
    if (cu.undo) cxTypoPress(1500);
    return true;
  }
  if (e.key === "Enter") {
    if (e.target && e.target.tagName === "BUTTON" && !e.target.disabled) return false;
    if (e.target && e.target.tagName === "TEXTAREA") return false;
    e.preventDefault();
    if (r.answered) cxNext(); else cxCheckCur();
    return true;
  }
  const cur = r.list[r.i], k = cur && cxItemKind(cxSet(cur.set), cur.item);
  if (!r.answered && cur && cur.mode === "place" && (e.key === "ArrowLeft" || e.key === "ArrowRight") && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) {
    const n = cxPlace(cur.item, cxSet(cur.set)).words.length, d = e.key === "ArrowLeft" ? -1 : 1;
    e.preventDefault(); cxPlaceAt(cur.at == null ? (d < 0 ? n : 0) : Math.max(0, Math.min(n, cur.at + d))); return true;
  }
  if (!r.answered && (k === "pick" || k === "respond") && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) {
    const d = parseInt(e.key, 10);
    if (d >= 1 && cur.order && d <= cur.order.length) { e.preventDefault(); cxPick(cur.order[d - 1]); return true; }
  }
  return false;
}
document.addEventListener("keydown", e => {
  if (!_cx || _cx.opts.mode === "path") return;
  if (document.querySelector(".modal-overlay")) return;
  cxKey(e);
});

// ── WHAT EACH PART ASKS ───────────────────────
// (cxPartList: course-de.js)
function cxPartTitle(p) {
  const sec = p.sec && cxSection(p.sec);
  if (sec) return { title: sec.title, sub: cxT(p.part === "testout" ? "Do you know it already?" : p.part === "checkpoint" ? "Everything of this part, mixed" : "Today's drill") };
  if (p.part === "warm") return { title: cxT("Grammar"), sub: cxT("Yesterday's slips") };
  if (p.part === "text") return { title: cxT(p.k === "listen" ? "Listen" : "Read"), sub: ((typeof CXR !== "undefined" && CXR.byId[p.id]) || {}).kind || "" };
  if (p.part === "write") return { title: cxT("Writing"), sub: (cxJournalPick(0) || { de: cxT("Write it yourself") }).de };
  return { title: cxT("Grammar"), sub: cxT(p.contrast ? "Mixed: tell them apart" : "Rules due today") };
}

// ── IN A TODAY SESSION ────────────────────────
// One card of the session per part (path.js buildPathQueue).
function renderPathCx(it) {
  pathShowTyped(false);
  pathSetActions("");
  const host = document.getElementById("p-card");
  if (!cxPartLive(it)) { pathTopUp(it, 0); pathProgress(); pathNext(); return; }
  cxPartBegin(it);
  if (it.part === "sheet") {
    gsOpen(host, it.sheet, { mode: "path", onDone: res => { gsClose(); if (res && res.passed) cxPartDone(it); pathNext(); } });
    if (typeof logEvent === "function") logEvent("cx_open", { id: it.sheet, where: "path" });
    return;
  }
  if (it.part === "write") { cxJournalOpen(host, { mode: "path", partKey: "write:", onDone: () => { cxPartDone(it); pathNext(); } }); return; }
  if (it.part === "text") { cxrCard(host, it.id, () => { cxPartDone(it); pathNext(); }); return; }
  const list = cxPartList(it).slice(0, it.qn || 99);
  if (!list.length) { cxPartDone(it); pathTopUp(it, 0); pathProgress(); pathNext(); return; }
  if (list.length < it.qn) { pathTopUp(it, list.length); pathProgress(); }
  const t = cxPartTitle(it);
  cxRun(host, list, { mode: "path", kind: it.part === "review" && it.contrast ? "contrast" : it.part, sec: it.sec, title: t.title, sub: t.sub, it,
    // (✅ Due today: its answers count like the words' reviews — not against
    // the share Today's own review card keeps for the plan)
    partKey: it.dues ? "" : it.part + ":" + (it.sec || ""), onDone: () => { cxPartDone(it); cxClose(); pathNext(); } });
}

// ── THE WRITING JOURNAL ───────────────────────
// A situation, at least N words, a live count; saved as it is — "good
// job", done — and it waits in the learning log for Claude to correct.
// The draft survives a ✕ (this device only).
let _cj = null;
const CX_JDRAFT = "cx-jdraft";
function cxJDraft(p, t) {
  try {
    if (t === undefined) { const d = JSON.parse(localStorage.getItem(CX_JDRAFT) || "null"); return d && d.p === p ? String(d.t || "") : ""; }
    if (t) localStorage.setItem(CX_JDRAFT, JSON.stringify({ p, t })); else localStorage.removeItem(CX_JDRAFT);
  } catch (e) {}
  return "";
}
// opts: { mode: "path" | "menu", onDone, prompt? (an id), pool? (the ids
// "another topic" goes through) }
function cxJournalOpen(host, opts = {}) {
  cxClose();
  const p = (opts.prompt && cxJournalPrompt(opts.prompt)) || cxJournalPick(0);
  if (!host || !p) { if (opts.onDone) opts.onDone(); return; }
  _cj = { host, opts, p, skip: 0, saved: null };
  cxJournalRender();
}
function cxJournalRender() {
  const j = _cj;
  if (!j) return;
  const p = j.p, min = cxJournalMin(p);
  // A topic of the writing plan: where it stands in its level (topic 14 of 60).
  const pos = CX.wbank.includes(p) || (CX_FR && CX.journal.includes(p)) ? cxWritePos(p) : null;
  const head = `<div class="gs-head"><span class="gs-unit"><span class="gs-sign">✍️</span>${cxT("Writing")} · ${escapeHtml(p.lv)}${pos ? cxT(" · topic {0} of {1}", pos[0], pos[1]) : ""}</span><h2 class="gs-title">${escapeHtml(p.de)}</h2></div>`;
  if (j.saved) {
    const n = cxJournalList().filter(e => !e.c).length, wk = cxWriteWeek(), next = cxWriteNextDay();
    j.host.innerHTML = `<div class="gs-viewer cx-run cx-journal" style="${cxStyle(0)}" id="cx-journal">${head}
      <div class="gs-result ok"><div class="gs-result-icon">🌟</div><div class="gs-result-title">${cxT("Good job — {0} words!", j.saved.w)}</div>
        <div class="gs-result-note">${wk >= CX_WRITE_WEEK ? cxT("That's {0} texts this week — the week's writing is done.", wk) : cxT("Text {0} of {1} this week.", wk, CX_WRITE_WEEK)}${next ? cxT(" The next one comes {0}.", escapeHtml(cxDayWord(next))) : ""}</div>
        ${j.saved.k ? `<div class="gs-result-note"><b>${cxT("Now read it again, as an examiner would. Tick what is true.")}</b></div>${cxMockChecksHtml(j.saved)}` : ""}
        <div class="gs-result-note">${CX_FR ? cxT("Saved for correction: it waits in ✍️ Writing and in your learning log, for Claude to correct; it's ticked here once corrected.") : `Saved for correction. It goes to your Hub (German › Corrections)${n > 1 ? ` with ${n - 1} other text${n > 2 ? "s" : ""} waiting` : ""}, where your tutor corrects it; it's ticked here once corrected.`}</div>
        <div class="gs-result-act">${j.opts.mode === "path" ? `<button class="g-big-btn" id="cx-jdone" onclick="cxJournalDone()">${cxT("Continue ▶")}</button>` : `<button class="g-big-btn" id="cx-jdone" onclick="cxJournalDone()">${cxT("Done ✓")}</button>`}</div></div></div>`;
    setTimeout(() => { const b = document.getElementById("cx-jdone"); if (b && j.opts.mode !== "path") try { b.focus({ preventScroll: true }); } catch (e) {} }, 30);
    return;
  }
  const draft = cxJDraft(p.id);
  j.host.innerHTML = `<div class="gs-viewer cx-run cx-journal" style="${cxStyle(0)}" id="cx-journal">${head}
    <div class="gs-quiz">
      <div class="gs-qpos">${cxT("{0}+ words", min)} · ${cxWriteDays().includes(studyToday()) ? cxT("another text today") : cxT("text {0} of {1} this week", Math.min(CX_WRITE_WEEK, cxWriteWeek() + 1), CX_WRITE_WEEK)} · ${cxT("corrected in your Hub")}</div>
      <div class="gs-qtext cx-en">${escapeHtml(p.t)}</div>
      ${(p.help || []).length ? `<div class="cx-cue cx-starters">${p.help.map((h, i) => `<button type="button" class="gs-chip" onpointerdown="event.preventDefault()" onmousedown="event.preventDefault()" onclick="cxJournalStarter(${i})" aria-label="${cxT("Type:")} ${escapeHtml(h)}">${escapeHtml(h)}</button>`).join("")}</div>` : ""}
      <textarea class="german-input cx-text cx-jtext" id="cx-jtext" rows="6" placeholder="${cxT("Schreib hier…")}" autocomplete="off" autocorrect="off" autocapitalize="sentences" spellcheck="false" maxlength="${CX_JOURNAL_LEN}" lang="${CX_LANG}">${escapeHtml(draft)}</textarea>
      <div class="cx-wc" id="cx-wc" aria-live="polite"></div>
      <div class="gs-qact"><button class="g-big-btn" id="cx-jsave" onclick="cxJournalSubmit()">${cxT("Save")}</button>${!j.opts.pool || j.opts.pool.length > 1 ? `<button class="tc-link cx-typeit" onclick="cxJournalOther()">${cxT("↻ another topic")}</button>` : ""}</div>
    </div></div>`;
  const ta = document.getElementById("cx-jtext");
  ta.addEventListener("input", () => { cxJDraft(p.id, ta.value); cxJournalCount(); });
  // Where the cursor was when a starter is tapped (a tap can blur the text first).
  ta.addEventListener("blur", () => { j.sel = [ta.selectionStart, ta.selectionEnd]; });
  j.sel = null;
  cxJournalCount();
  if (j.opts.mode !== "path") setTimeout(() => { try { ta.focus({ preventScroll: true }); } catch (e) {} }, 60);
}
// A starter tapped: typed into the text where the cursor is (at the end
// when the text isn't focused). Its "…" are the gaps to fill: the cursor
// lands in the first one; a leading "…" means "go on with the sentence".
// "Ich mag … nicht." → "Ich mag | nicht." · "… sondern …" → "sondern |".
// A choice ("Es regnet / schneit …", "Liebe … / Lieber …") gives its first.
function cxStarterText(h) {
  const s = String(h || "").replace(/(\S+) \/ \S+/g, "$1").replace(/^\s*…\s*/, ""), i = s.indexOf("…");
  const clean = x => x.replace(/\s*…\s*/g, " ").replace(/\s+/g, " ");
  if (i < 0) return { text: s.trim() + " ", at: s.trim().length + 1 };
  const before = clean(s.slice(0, i)).replace(/\s+$/, ""), after = clean(s.slice(i + 1)).trim();
  const text = before + " " + (after ? (/^[?.!,;:]/.test(after) ? "" : " ") + after : "");
  return { text: /^\s/.test(text) ? text.trimStart() : text, at: before ? before.length + 1 : 0 };
}
function cxJournalStarter(i) {
  const j = _cj, ta = document.getElementById("cx-jtext");
  if (!j || j.saved || !ta || !j.p.help || j.p.help[i] === undefined) return;
  const st = cxStarterText(j.p.help[i]);
  const v = ta.value, focused = document.activeElement === ta;
  const sel = focused ? [ta.selectionStart, ta.selectionEnd] : j.sel && j.sel[1] <= v.length ? j.sel : [v.length, v.length];
  const a = sel[0], b = sel[1];
  // A space between it and what's before (none at the start of a line).
  const pre = a > 0 && !/\s$/.test(v.slice(0, a)) ? " " : "";
  ta.value = v.slice(0, a) + pre + st.text + v.slice(b);
  const at = a + pre.length + st.at;
  try { ta.focus({ preventScroll: true }); } catch (e) { ta.focus(); }
  try { ta.setSelectionRange(at, at); } catch (e) {}
  j.sel = [at, at];
  cxJDraft(j.p.id, ta.value);
  cxJournalCount();
}
function cxJournalCount() {
  const j = _cj, ta = document.getElementById("cx-jtext"), wc = document.getElementById("cx-wc"), btn = document.getElementById("cx-jsave");
  if (!j || !ta || !wc) return;
  const n = cxWordCount(ta.value), min = cxJournalMin(j.p), ok = n >= min;
  wc.textContent = ok ? cxT("{0} words ✓", n) : cxT("{0} / {1} words", n, min);
  wc.classList.toggle("ok", ok);
  if (btn) btn.disabled = !ok;
}
function cxJournalOther() {
  const j = _cj;
  if (!j || j.saved) return;
  j.skip++;
  const p = j.opts.pool ? cxJournalPrompt(j.opts.pool[j.skip % j.opts.pool.length]) : cxJournalPick(j.skip);
  if (p) { j.p = p; cxJournalRender(); }
}
function cxJournalSubmit() {
  const j = _cj, ta = document.getElementById("cx-jtext");
  if (!j || j.saved || !ta || cxWordCount(ta.value) < cxJournalMin(j.p)) return;
  const e = cxJournalSave(j.p.id, ta.value);
  if (!e) return;
  if (j.opts.mock) cxMockTextKeep(e, j.opts.mock);
  cxJDraft(j.p.id, "");
  j.saved = e;
  // (your own text: nothing to say — not a place that "said nothing")
  if (typeof audioQuietOk === "function") audioQuietOk();
  // A text written is one right answer of the day (its card counts 1 in
  // Today's plan) — never graded, always right.
  if (typeof questEvent === "function" && (!j.opts.partKey || cxPlanTake(j.opts.partKey, 1, true)))
    questEvent("answer", { mode: j.opts.mode === "path" ? "path" : "grammar", ok: true, typed: true });
  if (j.opts.mode === "path" && typeof pathSession !== "undefined" && pathSession) { pathSession.stats.answered++; pathSession.stats.correct++; }
  cxJournalRender();
}
function cxJournalCopy() {
  const text = cxJournalCopyText();
  copyTextToClipboard(text)
    .then(() => showCelebrateToast("✍️", cxT("Your texts are copied"), cxT("Paste them into your German project in Claude")))
    .catch(() => { window.prompt(cxT("Copy your texts:"), text); });
}
function cxJournalDone() { const j = _cj; _cj = null; if (j && j.opts.onDone) j.opts.onDone(); else if (j && j.opts.mode !== "path") renderJournal(); }

// The writing plan, in a line or two: this week's texts, when the next one
// comes, the topics left at my level.
function cxWritePlanHtml() {
  if (!CX.wbank.length) return "";
  const wk = cxWriteWeek(), next = cxWriteNextDay(), lv = cxLevel();
  // (French: the lessons' prompts count as topics too, and the words asked don't grow)
  const used = new Set(cxJournalList().map(e => e.p));
  const left = CX_FR ? cxfTopics(lv).filter(p => !used.has(p.id)).length : CX.wbank.filter(p => p.lv === lv).length - cxWriteDone(lv);
  const all = CX_FR ? [...CX.journal, ...CX.wbank].filter(p => !used.has(p.id)).length : cxWritePick().length;
  const dots = Array.from({ length: CX_WRITE_WEEK }, (_, i) => `<span class="cx-wdot ${i < wk ? "on" : ""}"></span>`).join("");
  return `<div class="cx-wplan"><div class="cx-wplan-row"><span class="cx-wdots" aria-label="${cxT("{0} of {1} texts this week", wk, CX_WRITE_WEEK)}">${dots}</span>
      <span>${cxT("<b>{0} of {1}</b> texts this week", Math.min(wk, CX_WRITE_WEEK), CX_WRITE_WEEK)}${next ? cxT(" · next: <b>{0}</b>", escapeHtml(cxDayWord(next))) : ""}</span></div>
    <small>${all ? cxT("{0} new topics left at {1}, never repeated", Math.max(0, left), lv) : cxT("Every topic written — the older ones come back now")} · ${CX_FR ? cxT("{0}+ words a text", cxJournalMin({ lv })) : cxT("{0}+ words now, +5 every {1} texts", cxJournalMin({ lv }), (CX_WRITE_RAMP[lv] || [0, 0, 10])[2])}</small></div>`;
}
// The next day a text is due (from tomorrow if today's is written or not due), or "".
function cxWriteNextDay() {
  return cxBigNextDay("write");
}
// "today", "tomorrow", or the weekday.
function cxDayWord(d) {
  const today = studyToday(), n = daysBetween(today, d);
  if (n <= 0) return cxT("today");
  if (n === 1) return cxT("tomorrow");
  return new Date(Date.parse(d + "T12:00:00Z")).toLocaleDateString(CX_FR ? CXF.locale : "en-GB", { weekday: "long", timeZone: "UTC" });
}
// 📖 Course › ✍️ Writing: a level, a theme, Write — then my texts.
const _cjPick = { lv: "", th: "" }; // "" = my level · any theme
try { const lv = localStorage.getItem("cx-jlevel"); if (["A1", "A2", "B1"].includes(lv)) _cjPick.lv = lv; } catch (e) {}
function cxJournalChoose(k, v) {
  _cjPick[k] = v;
  if (k === "lv") try { localStorage.setItem("cx-jlevel", v); } catch (e) {}
  renderJournal();
}
function cxJournalStart() {
  const lv = _cjPick.lv || cxLevel(), pool = cxJournalPool(_cjPick.th, lv);
  if (!pool.length) return;
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar gs-screen">
    <div class="screen-top"><div class="screen-label">✍️ ${cxT("Writing")}</div>${cxBackHtml("renderJournal()", cxT("Writing"))}</div>
    <div id="cx-jhost"></div></div>`;
  cxJournalOpen(document.getElementById("cx-jhost"), { mode: "menu", prompt: pool[0], pool });
  scrollPageTop();
}
function renderJournal() {
  if (typeof cxOn !== "function" || !cxOn()) return;
  showGameScreen();
  cxClose(); _cj = null;
  migrateCourse();
  const list = cxJournalList().slice().reverse(), open = list.filter(e => !e.c).length;
  const lv = _cjPick.lv || cxLevel(), th = _cjPick.th, pool = cxJournalPool(th, lv), p = pool.length && cxJournalPrompt(pool[0]);
  const theme = (t, ico, name) => `<button class="cx-theme ${th === t ? "on" : ""}" onclick="cxJournalChoose('th','${t}')"><span>${ico}</span>${escapeHtml(name)}</button>`;
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar course cx-wscreen" data-nav="course">
    <div class="screen-top"><div class="screen-label">✍️ ${cxT("Writing")}</div>${cxBackHtml()}</div>
    ${cxWritePlanHtml()}
    <div class="cx-seg">${["A1", "A2", "B1"].map(l => `<button class="${l === lv ? "on" : ""}" onclick="cxJournalChoose('lv','${l}')"><b>${l}</b><small>${cxT("{0}+ words", cxJournalMin({ lv: l }))}</small></button>`).join("")}</div>
    <div class="cx-themes">${theme("", "🎲", cxT("Surprise me"))}${CX.themes.map(t => theme(t.id, t.ico, t.name)).join("")}</div>
    ${p ? `<div class="cx-jnext"><b>${escapeHtml(p.de)}</b>${escapeHtml(p.t)}</div>
    <button class="g-big-btn cx-jgo" onclick="cxJournalStart()">✍️ ${cxT("Write")}</button>` : ""}
    <div class="gr-h cx-jh"><span>${cxT("My texts")}${open ? cxT(" · {0} to correct", open) : ""}</span>${list.length ? `<button class="tc-link" onclick="cxJournalCopy()">📋 ${cxT("Copy for Claude")}</button>` : ""}</div>
    ${list.length ? `<div class="cx-jlist">${list.map(e => `<details name="cxj" class="cx-jentry ${e.c ? "done" : ""}"><summary><span class="cx-jd">${escapeHtml(cxShortDate(e.d))}</span><span class="cx-jt">${escapeHtml(cxJournalTitle(e))}<small>${cxT("{0} words", e.w)} · ${cxT(e.c ? "corrected ✓" : "to correct")}</small></span></summary>
        <div class="cx-jbody">${escapeHtml(e.t)}</div>
        <button class="g-sec-btn" onclick="cxJournalMark('${e.id}', ${e.c ? "false" : "true"});renderJournal()">${cxT(e.c ? "↺ Not corrected yet" : "✓ Corrected with Claude")}</button></details>`).join("")}</div>`
      : `<div class="gr-unote">${cxT(CX_FR ? "Nothing yet. Each text is kept with its date, for Claude to correct." : "Nothing yet. Each text is kept with its date and goes to your Hub, where your tutor corrects it.")}</div>`}
  </div>`;
  if (typeof logScreen === "function") logScreen("writing");
}

// ── THE TODAY CARD ────────────────────────────
function cxTodayHtml() {
  if (typeof cxOn !== "function" || !cxOn()) return "";
  const c = cxTodayCounts();
  if (!c.parts) return "";
  // (rules due get no line: they're in 📚 due and come in the session)
  const sec = c.lesson && cxSection(c.lesson.sec);
  const wait = typeof pathTextWaits === "function" && pathTextWaits(S.path.sessionLen) ? cxT(" · not in a Quick session") : "";
  // (its sheet passed — in Today or ☰ › Course — only the drill is left)
  const lesson = sec ? cxT("📖 Grammar: <b>{0}</b> — {1}in your session", escapeHtml(sec.title), c.lesson.part === "drill" ? cxT("its drill, ") : "") : "";
  // The day's big exercise has a line of its own, a lesson that day or not
  // (1 Jan 2027: under a lesson it went unsaid, and the day looked without one).
  const big = c.write ? cxT("✍️ Writing: <b>{0}</b> — text {1} of {2} this week", escapeHtml((cxJournalPick(0) || { de: cxT("a few lines") }).de), Math.min(CX_WRITE_WEEK, cxWriteWeek() + 1), CX_WRITE_WEEK)
    // (what kind of text, not its title: a recording's would say too much)
    : c.text ? cxT(c.text.k === "listen" ? "🎧 Listening: <b>{0}</b> — text {1} of {2} this week" : "📖 Reading: <b>{0}</b> — text {1} of {2} this week", escapeHtml((CXR.byId[c.text.id] || {}).kind || ""), Math.min(CX_TEXT_WEEK, cxTextWeek() + 1), CX_TEXT_WEEK) : "";
  const line = (what, style, cls = "") => what ? `<button class="tc-vx lesson cx-today${cls}" style="${style}" onclick="showScreen('course')">${what}</button>` : "";
  // (Quick picked: the text isn't in it while the day has more than a Quick one holds — path.js)
  return line(lesson, sec ? cxSecStyle(sec.id) : "") + line(big && big + wait, cxStyle(0), " cx-big");
}

// ── ☰ › 📖 COURSE ─────────────────────────────
// Built like the verb track's screens (📐 Grammar · Verbs): the parts as
// cards (level, status, a bar of their lessons), each part a page of
// numbered lessons, each lesson a page with its sheet, one Practise card
// and its rules "in your reviews". Words on screen: part · lesson · rule.

// A lesson's status, short.
function cxSecStatus(s) {
  if (s.verb && s.verb.length) {
    const n = s.verb.filter(id => vxSheetPassed(id)).length;
    if (n === s.verb.length) return { k: "done", txt: cxT("Done · in your verb track") };
    // the lesson clock's verb lesson: when its sheets come
    const nx = typeof cxClockLesson === "function" ? cxClockLesson() : null, on = nx === s ? cxNextLessonDay() : "";
    return { k: "verb", n, txt: cxT("In your verb track · {0}/{1} sheets", n, s.verb.length) + (on ? on <= studyToday() ? cxT(" · comes in Today") : cxT(" · in Today on {0}", cxShortDate(on)) : "") };
  }
  if (!cxLearnable(s)) return { k: "coming", txt: cxT("Coming soon") };
  const st = cxSecState(s.id) || {};
  if (s.checkpoint) return st.st >= 3 ? { k: "done", txt: cxT("Passed · {0}%", st.cp) } : cxCheckpointReady(s) ? { k: "now", txt: cxT("Ready · {0}% moves you on", Math.round(s.checkpoint.pass * 100)) + (st.cp ? cxT(" · best {0}%", st.cp) : "") } : { k: "later", txt: cxT("After this part's lessons") };
  if (st.st >= 3) return { k: "done", txt: cxT(st.pl && !st.at ? "Done · placement test 🎯" : st.to >= 0 && !(st.sh > 0) ? "Done · tested out 🎓" : "Done") };
  if (st.st === 2) return { k: "now", txt: cxT("Sheet passed · its drill next") };
  if (cxNextSections(1)[0] !== s) return { k: "now", txt: cxLessonReady(s) ? cxT("Ready") : cxWaitsFor(s) };
  const on = cxNextLessonDay();
  return { k: "now", txt: on <= studyToday() ? cxT("Next · comes in Today") : cxT("Next · in Today on {0}", cxShortDate(on)) };
}
// What a lesson still waits for, in words: the lesson it builds on that comes
// last in the course (the one that decides when it opens) — "After Dative
// prepositions" says more than "after the lessons it builds on", and in the
// 💬 part, whose units sit among the other parts' lessons, it says when.
function cxWaitsFor(s) {
  const wait = (s.after || []).map(cxSection).filter(x => x && !cxSecDone(x.id));
  if (!wait.length) return cxT("After the lessons before it");
  const last = wait.reduce((a, b) => (CX.sections.indexOf(b) > CX.sections.indexOf(a) ? b : a));
  return cxT("After {0}", last.title);
}
const CX_SEC_SIGN = { done: "✓", verb: "📐" };
// Going back: to the Course, a part, a lesson.
function cxBackHtml(to = "renderCourse()", label = cxT("Course")) { return `<button class="back-btn" onclick="${to}">← ${escapeHtml(grandmaOn() ? cxT("Back") : label)}</button>`; }
// One line: on track or not, and by when.
// The lesson clock in words: a lesson's sheets on days in a row, then
// about G days to practise it (PLAN.md §9).
function cxBreakWords(G) { const g = Math.round(G); return g <= 0 ? cxT("no break") : cxT(g > 1 ? "about {0} days to practise it" : "about {0} day to practise it", g); }
function cxPlannerHtml() {
  const P = cxPlanner();
  const dot = { green: "🟢", amber: "🟠", red: "🔴", none: "⚪" }[P.status];
  const line = P.status === "none" ? cxT("Set a finish date (⚙️ Study plan) and the course spreads its lessons to it")
    : P.status === "green" ? cxT("On track · each lesson's sheets on days in a row, then {0} · all done by <b>{1}</b>", cxBreakWords(P.G), cxShortDate(P.target))
    : P.status === "amber" ? cxT("Tight · lessons back to back to finish by <b>{0}</b>", cxShortDate(P.target))
    : cxT("Behind · {0} days to <b>{1}</b> — a second sheet on some days", Math.max(0, P.days), cxShortDate(P.target)) + (P.need > 1.5 ? cxT(", and still short: a later finish date") : "");
  const wait = P.waiting ? `<small>${cxT("Everything built so far is done — the next lessons arrive with the next update (already counted in the plan).")}</small>` : "";
  return `<div class="cx-plan ${P.status}">${dot} ${line}${wait}</div>`;
}
// When a part starts, about: its first lesson after the ones before it.
// (the lesson clock run forward on the complete course — its estimates —
// coming every day: the first of the part's lessons to start)
function cxPartEta(stage) {
  const sim = cxClockSim();
  const ds = CX.sections.filter(s => s.stage === stage).map(s => sim.start[s.id]).filter(Boolean).sort();
  return ds[0] || addDays(studyToday(), 1);
}
// A part's lessons, numbered, in order.
function cxPartLessonsHtml(stage) {
  return CX.sections.filter(s => s.stage === stage).map((s, i) => { const ss = cxSecStatus(s), sign = (s.checkpoint || s.kind === "recap") && ss.k !== "done" ? "🏁" : CX_SEC_SIGN[ss.k] || i + 1;
    // not built yet: its title only, nothing to open
    if (ss.k === "coming") return `<div class="gr-sheet cx-sec coming"><span class="gr-sn">${sign}</span><span class="gr-stt">${escapeHtml(s.title)}<small>${escapeHtml(ss.txt)}</small></span></div>`;
    return `<button class="gr-sheet cx-sec ${ss.k}" onclick="renderCourseSection('${s.id}')"><span class="gr-sn">${sign}</span><span class="gr-stt">${escapeHtml(s.title)}<small>${escapeHtml(ss.txt)}</small></span>${ss.k === "now" && /Today/.test(ss.txt) ? `<span class="gr-due">${cxT("in Today")}</span>` : `<span class="set-chev">›</span>`}</button>`; }).join("");
}
// A part: its card, and under it its lessons — opened in place, one part
// at a time (the open one is kept while I go into a lesson and back).
function cxPartRowHtml(st) {
  const secs = CX.sections.filter(s => s.stage === st.id), stat = secs.map(cxSecStatus);
  const done = stat.filter(x => x.k === "done").length, now = stat.some(x => x.k === "now" || x.k === "verb" && x.n > 0);
  const chip = done === secs.length ? `<span class="gr-st solid">✅ ${cxT("Done")}</span>`
    : now || done ? `<span class="gr-st lesson">📖 ${cxT("{0}/{1} done", done, secs.length)}</span>`
    : st.id === 4 ? `<span class="gr-st lock">✦ ${cxT("if time allows")}</span>`
    : `<span class="gr-st lock">🔒 ≈ ${cxShortDate(cxPartEta(st.id))}</span>`;
  const open = window._cxOpenPart === st.id;
  return `<div class="cx-part ${open ? "open" : ""}" id="cx-part-${st.id}" style="${cxStyle(st.id)}">
    <button class="gr-unit ${now || done ? "s1" : "s0"}" aria-expanded="${open}" onclick="cxPartToggle(${st.id})">
    <span class="gr-sign">${escapeHtml(st.sign)}</span>
    <span class="gr-name">${escapeHtml(st.name)}<small>${cxT("{0} lessons", secs.length)}</small></span>
    ${chip}
    <span class="gr-dots">${stat.map(x => `<i class="${x.k === "done" ? "on" : ""}"></i>`).join("")}</span>
  </button>
    <div class="cx-pbody" ${open ? "" : "inert"}><div class="cx-pin"><div class="gr-sheets">${cxPartLessonsHtml(st.id)}</div></div></div>
  </div>`;
}
function cxPartToggle(id) {
  const was = window._cxOpenPart;
  window._cxOpenPart = was === id ? null : id;
  document.querySelectorAll(".cx-part").forEach(el => {
    const on = el.id === "cx-part-" + window._cxOpenPart;
    el.classList.toggle("open", on);
    const b = el.querySelector(".gr-unit"); if (b) b.setAttribute("aria-expanded", on);
    const body = el.querySelector(".cx-pbody"); if (body) body.inert = !on;
  });
  // the part I opened stays in view while the other one closes above it
  const el = window._cxOpenPart !== null && document.getElementById("cx-part-" + id);
  if (el) setTimeout(() => { try { el.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) {} }, 300);
}
function renderCourse() {
  if (typeof cxOn !== "function" || !cxOn()) { if (typeof renderGrammar === "function") renderGrammar(); return; }
  if (grandmaOn()) return renderGmLessons();
  showGameScreen();
  if (typeof gsClose === "function") gsClose();
  cxClose();
  migrateCourse();
  window._cxFrom = true; // the verb track opened from here comes back here
  window._cxChap = null; window._cxUnitFrom = null;
  const next = cxNextSections(1)[0], nextOn = cxNextLessonDay();
  const { fix, due } = cxDueRules();
  const inRev = Object.keys(CX.rules).filter(r => (cxRuleWS(r) || {}).st).length, learned = Object.keys(CX.rules).filter(cxRuleLearned).length;
  const doneN = CX.sections.filter(s => cxSecStatus(s).k === "done").length;
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar course" data-nav="course" data-root>
    <div class="screen-top"><div class="screen-label">📖 ${cxT("Course")}</div>${backBtnHtml()}</div>
    ${next ? `<button class="gr-next" onclick="renderCourseSection('${next.id}')" style="${cxStyle(next.stage)}"><span class="gr-next-k">📖 ${cxT("Your next lesson — {0}", nextOn <= studyToday() ? cxT("comes in Today") : cxT("in Today on {0}, or open it now", escapeHtml(cxShortDate(nextOn))))}</span><span class="gr-next-t">${escapeHtml(cxStage(next.stage).sign)} · ${escapeHtml(next.title)}</span></button>` : ""}
    ${cxPlannerHtml()}
    ${cxExamRowHtml()}
    <div class="gr-unote cx-stat">${cxT("{0} of {1} lessons done", doneN, CX.sections.length)}${inRev ? cxT(" · {0} rules in your reviews, {1} learned", inRev, learned) + (fix.length + due.length ? cxT(", {0} due", fix.length + due.length) : "") : ""}</div>
    <div class="cx-links four">
      <button class="cx-chip" onclick="renderDrills()">🧩 ${cxT("Practise")}</button>
      <button class="cx-chip" onclick="renderJournal()">✍️ ${cxT("Writing")}</button>
      <button class="cx-chip" onclick="renderCourseBook()">📚 ${cxT("By chapter")}</button>
      <button class="cx-chip" onclick="renderGrammar()">📐 ${cxT("Verbs")}</button>
    </div>
    <div class="gr-h">${cxT("The parts, in the order you learn them")}</div>
    <div class="gr-units">${CX.stages.map(cxPartRowHtml).join("")}</div>
    <details class="gr-how"><summary>ℹ️ ${cxT("How the course works")}</summary>
      <p>${cxT("<b>Lesson, practise, lesson, practise.</b> A lesson's sheets come in Today one a day, on days in a row (each with its drill); then a few days with no new sheet to practise it — the same break after every lesson, set by your finish date and recounted every day.")}</p>
      <p>${cxT("<b>Each rule</b> becomes a review card, like your words. A miss names the rule and sends it back.")}</p>
      <p>${cxT("<b>The verb lessons</b> are lessons like the others: their sheets live in your verb track (📐) and come into Today when the course reaches them.")}</p>
      <p>${cxT("<b>Lessons still to come</b> are counted with an estimate of their sheets, so the pace is the whole course's. Once everything built is done, the next built lesson comes — even from the next level.")}</p>
    </details>
  </div>`;
  // back from a lesson: to its part, open where I left it
  const back = window._cxScrollPart && document.getElementById("cx-part-" + window._cxOpenPart);
  window._cxScrollPart = false;
  if (back) back.scrollIntoView({ block: "start" }); else scrollPageTop();
  if (typeof logScreen === "function") logScreen("course");
}
// A rule: its title and where it stands.
function cxRuleRowHtml(r) {
  const rule = cxRule(r), ws = cxRuleWS(r);
  return `<div class="gr-rule"><b>${escapeHtml(rule.title)}</b>${cxRuleLearned(r) ? `<span class="cx-learned">${cxT("✓ learned — right on two days")}</span>` : `<span></span>`}${typeof gsRuleStatusHtml === "function" ? gsRuleStatusHtml(ws, 0) : ""}</div>`;
}
// The chapters it draws on: "ch 5 · ch 28".
function cxBookLine(s) {
  const by = {};
  (s.book || []).forEach(([ch]) => { by[ch] = 1; });
  // (French: the inventory's themes, by name)
  if (CX_FR) return Object.keys(by).map(ch => CX.chapters[ch] || ch).join(" · ");
  return Object.keys(by).map(ch => ch.replace(/^c/, "ch ").replace(/^app/, "appendix ")).join(" · ");
}
// A lesson: its sheet, Practise, its rules.
function renderCourseSection(id) {
  const s = cxSection(id);
  if (!s) return renderCourse();
  if (grandmaOn()) return renderGmLesson(id);
  showGameScreen();
  cxClose();
  migrateCourse();
  window._cxSec = null; window._cxUnitFrom = null; // set again by what it opens
  if (!window._cxChap) { window._cxOpenPart = s.stage; window._cxScrollPart = true; }
  const ss = cxSecStatus(s), st = cxSecState(id) || {}, book = cxBookLine(s);
  let body = "";
  if (s.verb && s.verb.length) {
    window._cxFrom = true;
    const units = [...new Set(s.verb.map(v => (vxSheet(v) || {}).unit).filter(u => u && VX_UNIT[u]))];
    body = `<div class="gr-unote">${cxT("Taught in your verb track — its sheets come into Today one a day when the course reaches this lesson.")}</div>
      <div class="gr-sheets">${s.verb.map((v, i) => { const sh = vxSheet(v), p = vxSheetPassed(v);
        return `<button class="gr-sheet ${p ? "done" : ""}" onclick="window._cxSec='${id}';renderGrammarSheet('${v}')"><span class="gr-sn">${p ? "✓" : i + 1}</span><span class="gr-stt">${escapeHtml(sh ? sh.title : v)}</span>${p ? `<span class="gr-sc">${S.verb.sh[v] === 1 ? "🎯" : S.verb.sh[v] + "%"}</span>` : `<span class="set-chev">›</span>`}</button>`; }).join("")}</div>
      ${s.sets.some(sid => !cxSet(sid).gen) ? `<button class="gr-mastery" onclick="renderCourseDrill('${id}')"><span class="gr-m-ico">🧩</span><span class="gr-m-t"><b>${cxT("Practise")}</b><small>${cxT(CX_FR ? "The exercises for these sheets, 12 at a time · any time" : "The book's exercises for these sheets, 12 at a time · any time")}${cxSecDone(id) ? cxT(" · also in your mixed days") : ""}</small></span><span class="set-chev">›</span></button>` : ""}
      ${units.map(u => `<button class="gr-mastery" style="${vxUnitStyle(u)}" onclick="window._cxSec='${id}';renderGrammarUnit('${u}')"><span class="gr-m-ico">${escapeHtml(VX_UNIT[u].sign)}</span><span class="gr-m-t"><b>${escapeHtml(VX_UNIT[u].name)}</b><small>${cxT("The whole tense in your verb track: its rules, mastery, verbs")}</small></span><span class="set-chev">›</span></button>`).join("")}`;
  } else if (s.checkpoint) {
    const ready = cxCheckpointReady(s);
    body = `<div class="gr-unote">🏁 ${cxT("{0} mixed questions from this part. {1}% moves you on; if not, it comes back the next day.", s.checkpoint.n, Math.round(s.checkpoint.pass * 100))}</div>
      <button class="gr-mastery ${ready ? "" : "locked"}" ${ready ? `onclick="renderCourseDrill('${id}', null, 'checkpoint')"` : "disabled"}><span class="gr-m-ico">${ready ? "🏁" : "🔒"}</span><span class="gr-m-t"><b>${cxT("Checkpoint")}</b><small>${ready ? cxT("{0} questions — or it comes in Today", s.checkpoint.n) : cxT("Opens once every other lesson of this part is done")}</small></span>${ready ? `<span class="set-chev">›</span>` : ""}</button>`;
  } else if (!cxLearnable(s)) {
    body = `<div class="set-note">⏳ ${cxT("Coming with a later update — already counted in your plan.")}</div>`;
  } else {
    const started = s.rules.some(r => (cxRuleWS(r) || {}).st), to = cxTestoutOffered(s, st);
    const tn = (s.testout && s.testout.n) || CX_TESTOUT.n, tm = s.testout && s.testout.miss !== undefined ? s.testout.miss : CX_TESTOUT.miss;
    body = `${ss.k !== "done" ? `<div class="gr-unote">${to ? cxT("A short test first: {0} of {1} right and the lesson is done. Otherwise {2}.", tn - tm, tn, s.sheets.length > 1 ? cxT("its {0} sheets, one a day, each with its drill", s.sheets.length) : cxT("the sheet, then its drill")) : cxT(cxDrillOwed(id) ? "Sheet passed — its drill is next: here, or in Today." : "The sheet, then its drill — they come in Today.")}</div>` : ""}
      <div class="gr-sheets">${s.sheets.map((sid, i) => { const sh = cxSheet(sid), p = cxSheetPassed(sid);
        return `<button class="gr-sheet ${p ? "done" : ""}" onclick="renderCourseSheet('${sid}')"><span class="gr-sn">${p ? "✓" : i + 1}</span><span class="gr-stt">${escapeHtml(s.sheets.length > 1 ? sh.title : cxT("The sheet"))}<small>${cxT(p ? "passed" : "read it, then 3 questions")}</small></span>${p ? `<span class="gr-sc">${st.pl && !st.at ? "🎯" : ((st.ok && st.ok[sid]) || st.sh || 100) + "%"}</span>` : `<span class="set-chev">›</span>`}</button>`; }).join("")}</div>
      ${cxDrillOwed(id) ? `<button class="gr-mastery" onclick="renderLessonDrill('${id}')"><span class="gr-m-ico">✅</span><span class="gr-m-t"><b>${cxT("Its drill")}</b><small>${cxT("The one Today gives — done here, the lesson is done")}</small></span><span class="set-chev">›</span></button>` : ""}
      <button class="gr-mastery" onclick="renderCourseDrill('${id}')"><span class="gr-m-ico">🧩</span><span class="gr-m-t"><b>${cxT("Practise")}</b><small>${cxT("12 questions, from picking to writing · any time")}</small></span><span class="set-chev">›</span></button>
      <div class="gr-h">${cxT("In your reviews")}</div>
      ${started ? `<div class="gr-rules">${s.rules.map(cxRuleRowHtml).join("")}</div>`
        : `<div class="gr-unote">${cxT("Each rule becomes a review card after the lesson:")}</div><ul class="cx-rlist">${s.rules.map(r => `<li>${escapeHtml(cxRule(r).title)}</li>`).join("")}</ul>`}`;
  }
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar course" data-nav="course" style="${cxStyle(s.stage)}">
    <div class="screen-top"><div class="screen-label">📖 ${cxT("Course")}</div>${window._cxChap ? cxBackHtml(`renderCourseChapter('${window._cxChap}')`, cxChapName(window._cxChap)) : cxBackHtml()}</div>
    <div class="gr-uhead"><span class="gr-sign big">${escapeHtml(cxStage(s.stage).sign)}</span><div><h2>${escapeHtml(s.title)}</h2><p>${escapeHtml(ss.txt)}</p></div></div>
    ${body}
    ${book ? `<div class="gr-items">📚 ${cxT("In the book:")} ${escapeHtml(book)}</div>` : ""}
  </div>`;
  scrollPageTop();
}
function renderCourseSheet(id) {
  const sh = cxSheet(id);
  if (!sh) return renderCourse();
  showGameScreen();
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar gs-screen">
    <div class="screen-top"><div class="screen-label">${grandmaOn() ? "" : `📖 ${cxT("Course")}`}</div>${cxBackHtml(`renderCourseSection('${sh.sec}')`, cxSection(sh.sec).title)}</div>
    <div id="gs-host"></div></div>`;
  gsOpen(document.getElementById("gs-host"), id, { mode: "menu", onDone: () => renderCourseSection(sh.sec) });
  scrollPageTop();
  if (typeof logEvent === "function") logEvent("cx_open", { id, where: "menu" });
}
// A lesson's drill outside Today (every sheet passed, the drill not done
// yet — wherever the sheets were passed): the same drill Today gives,
// and it finishes the lesson as Today's does (its card there is then
// skipped). Several lessons in a day this way is fine.
function cxDrillOwed(id) {
  const s = cxSection(id), st = cxSecState(id) || {};
  return !!s && !s.checkpoint && !cxIsVerb(s) && st.st === 2 && !cxSecDone(id) && !S.course.dd["sec:" + id];
}
function renderLessonDrill(id) {
  if (!cxDrillOwed(id)) return renderCourseSection(id);
  showGameScreen();
  const p = { part: "drill", sec: id }, list = cxPartList(p);
  if (!list.length) { cxDrillDone(id, 0, 0); cxPartDone(p); return renderCourseSection(id); }
  cxPartBegin(p);
  const t = cxPartTitle(p);
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar gs-screen">
    <div class="screen-top"><div class="screen-label">${grandmaOn() ? "" : `📖 ${cxT("Course")}`}</div>${cxBackHtml(`renderCourseSection('${id}')`, cxSection(id).title)}</div>
    <div id="cx-host"></div></div>`;
  // (its answers count for today's plan as Today's drill would — one share)
  cxRun(document.getElementById("cx-host"), list, { mode: "menu", kind: "drill", sec: id, title: t.title, sub: t.sub, partKey: "drill:" + id,
    onDone: () => { cxPartDone(p); cxClose(); renderCourseSection(id); } });
  scrollPageTop();
  if (typeof logEvent === "function") logEvent("cx_open", { id, where: "menu-drill" });
}
// Practice outside Today: a lesson's mixed drill, one set, weak rules
// or everything done. Answers count like any other (rules due move).
function renderCourseDrill(secId, setId, kind = "practice") {
  showGameScreen();
  migrateCourse();
  const sec = secId && cxSection(secId), set = setId && cxSet(setId);
  let list = [], title = cxT("Grammar"), sub = "";
  if (kind === "checkpoint") {
    list = cxCheckpointPlan(secId);
    title = sec ? sec.title : cxT("Grammar"); sub = cxT("Everything of this part, mixed");
  } else if (kind === "weak") {
    const { fix, due } = cxDueRules();
    const weak = [...fix, ...due, ...Object.keys(CX.rules).filter(r => { const ws = cxRuleWS(r); return ws && ws.st && !cxRuleLearned(r); })];
    const avoid = new Set();
    list = [...new Set(weak)].slice(0, 12).map(r => { const e = cxReviewFor(r, avoid); if (e) avoid.add(e.set + "#" + e.i); return e; }).filter(Boolean);
    sub = cxT("Your weak rules");
  } else if (kind === "chapter") {
    // 🔀 a chapter's Übungen mixed: a few from each, 12 in all
    const sets = cxChapterSets(window._cxChap).map(r => r.set);
    sets.forEach(st => list.push(...cxSetPick(st, Math.ceil(12 / Math.max(1, sets.length)) + 1)));
    list = shuffle(list).slice(0, 12);
    title = CX.chapters[window._cxChap] || cxT("Grammar"); sub = cxT("This chapter's Übungen, mixed");
  } else if (kind === "mixed") {
    const done = [...new Set([...CX.sections.filter(s => s.built && s.sheets.length && cxSheetPassed(s.sheets[0])), ...cxMixSections()])];
    done.forEach(s => list.push(...cxDrillPlan(s.id, 6).filter(e => !["write", "open"].includes(cxItemKind(cxSet(e.set), e.item)))));
    list = shuffle(list).slice(0, 12);
    sub = cxT("Mixed practice");
  } else {
    list = cxPracticePlan(secId, setId, set && set.gen ? 10 : 12);
    title = sec ? sec.title : cxT("Grammar"); sub = set ? set.title : cxT("Practise");
  }
  // one exercise opened from its chapter goes back there
  const chap = (set || kind === "chapter") && window._cxChap;
  const back = chap ? cxBackHtml(`renderCourseChapter('${chap}')`, cxChapName(chap))
    : sec ? cxBackHtml(`renderCourseSection('${secId}')`, sec.title) : cxBackHtml("renderDrills()", cxT("Practise"));
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar gs-screen">
    <div class="screen-top"><div class="screen-label">🧩 ${cxT("Practise")}</div>${back}</div>
    <div id="cx-host"></div></div>`;
  const again = `() => renderCourseDrill(${secId ? `'${secId}'` : "null"}, ${setId ? `'${setId}'` : "null"}, '${kind}')`;
  cxRun(document.getElementById("cx-host"), list, { mode: "menu", kind: kind === "checkpoint" ? "checkpoint" : "practice", sec: secId || "", title, sub, again: kind === "checkpoint" ? "" : again, onDone: () => { cxClose(); if (chap) renderCourseChapter(chap); else if (sec) renderCourseSection(secId); else renderDrills(); } });
  scrollPageTop();
}
// 📖 Course › 🧩 Practise: four rows that never grow — ✅ today's dues
// (closed at 0), 📏 weak spots, 🔀 mixed. One lesson or one Übung: its
// chapter (📚 By chapter) or its lesson page.
function renderDrills() {
  if (typeof cxOn !== "function" || !cxOn()) return;
  showGameScreen();
  cxClose();
  migrateCourse();
  const weak = Object.keys(CX.rules).filter(r => { const ws = cxRuleWS(r); return ws && ws.st && !cxRuleLearned(r); });
  const { fix, due } = cxDueRules();
  const nWeak = new Set([...weak, ...fix, ...due]).size;
  const anyDone = CX.sections.some(s => s.built && s.sheets.length && (cxSecDone(s.id) || cxSheetPassed(s.sheets[0]))) || cxMixSections().length > 0;
  const D = pathDues(), dn = k => k === "words" && D.words.n !== undefined ? D.words.n : D[k].fix.length + D[k].due.length;
  const parts = [["🌱", dn("words")], ["📐", dn("verbs")], ["📏", dn("rules")]].filter(x => x[1]).map(x => `${x[0]} ${x[1]}`).join("  ");
  const row = (ico, title, sub, go, on) => `<button class="gr-sheet cx-prow ${on ? "" : "off"}" ${on ? `onclick="${go}"` : "disabled"}><span class="gr-sn">${ico}</span><span class="gr-stt">${title}<small>${sub}</small></span>${on ? `<span class="set-chev">›</span>` : ""}</button>`;
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar course" data-nav="course">
    <div class="screen-top"><div class="screen-label">🧩 ${cxT("Practise")}</div>${cxBackHtml()}</div>
    <div class="gr-sheets">
      ${D.n ? `<button class="gr-mastery cx-dues-btn" style="${cxStyle(0)}" onclick="renderDues()"><span class="gr-m-ico">✅</span><span class="gr-m-t"><b>${cxT("Due today · {0}", D.n)}</b><small>${parts}</small></span><span class="set-chev">›</span></button>`
        : row("✅", cxT("Due today"), cxT("✓ Done for today"), "", false)}
      ${row("📏", cxT("Weak spots"), nWeak ? cxT(nWeak > 1 ? "{0} rules you keep missing" : "{0} rule you keep missing", nWeak) : cxT("none right now"), "renderCourseDrill(null,null,'weak')", nWeak)}
      ${row("🔀", cxT("Mixed"), cxT(anyDone ? "all you've learned" : "after your first lesson"), "renderCourseDrill(null,null,'mixed')", anyDone)}
      ${typeof renderReading === "function" && CXR.texts.length ? row("📖", cxT("Read and listen"), cxT("texts, recordings, similar sounds"), "renderReading()", true) : ""}
    </div>
    <button class="tc-link cx-plink" onclick="renderCourseBook()">📚 ${cxT("One lesson or Übung → By chapter")}</button>
  </div>`;
  if (typeof logScreen === "function") logScreen("drills");
}

// ✅ Due today: today's share of what's due, listed, and one button that
// drills just those (the ones to fix first). Answers count like Today's.
function cxDueChips(list, max = 40) {
  const chips = list.slice(0, max).map(([txt, fix]) => `<span class="cx-due ${fix ? "fix" : ""}">${fix ? "🩹 " : ""}${escapeHtml(txt)}</span>`).join("");
  return chips + (list.length > max ? `<span class="cx-due more">+${list.length - max}</span>` : "");
}
function renderDues() {
  showGameScreen();
  cxClose();
  const D = pathDues(), cap = PATH.SESSION_LENGTHS.long;
  if (!D.n) return renderDrills();
  const wk = typeof WORD_KEY !== "undefined" ? WORD_KEY : "de"; // (the French decks: .fr)
  // (a new word left half-way: listed with the typed checks it still has to come today)
  const times = x => { const k = pathAsksToday(x.ws); return k > 1 ? ` ×${k}` : ""; };
  const words = [...D.words.fix.map(x => [x.d.words[x.i][wk] + times(x), 1]), ...D.words.half.map(x => [x.d.words[x.i][wk] + times(x), 0]), ...D.words.due.map(x => [x.d.words[x.i][wk], 0])];
  const vlabel = it => it.rule && typeof VX_RULE !== "undefined" && VX_RULE[it.rule] ? VX_RULE[it.rule].title
    : `${(it.x && it.x.inf) || ""} · ${(typeof VX_ITEM_KINDS !== "undefined" && VX_ITEM_KINDS[it.kind] && VX_ITEM_KINDS[it.kind].title) || it.kind}`;
  const verbs = [...D.verbs.fix.map(x => [vlabel(x.it), 1]), ...D.verbs.due.map(x => [vlabel(x.it), 0])];
  const rules = [...D.rules.fix.map(r => [cxRule(r).title, 1]), ...D.rules.due.map(r => [cxRule(r).title, 0])];
  const group = (ico, list, n = list.length) => list.length ? `<div class="gr-h">${ico} ${n}</div><div class="cx-dues">${cxDueChips(list)}</div>` : "";
  const n = Math.min(D.n, cap), len = n <= PATH.SESSION_LENGTHS.quick ? "quick" : n <= PATH.SESSION_LENGTHS.regular ? "regular" : "long";
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar course" data-nav="course">
    <div class="screen-top"><div class="screen-label">✅ ${cxT("Due today")}</div>${cxBackHtml("renderDrills()", cxT("Practise"))}</div>
    <div class="cx-dnum">${D.n}</div>
    <button class="g-big-btn cx-jgo" onclick="startPathSession('${len}', { focus: 'dues' })">${D.n > cap ? cxT("Drill {0} ▶", cap) : cxT("Drill them ▶")}</button>
    ${group("🌱", words, D.words.n)}${group("📐", verbs)}${group("📏", rules)}
  </div>`;
  scrollPageTop();
  if (typeof logScreen === "function") logScreen("dues");
}

// 🗺️ Journey: the course in a few words — lessons done, the pace, and
// the next 7 days with the lesson days lit (≈, coming every day).
function cxJourneyHtml() {
  if (typeof cxOn !== "function" || !cxOn()) return "";
  migrateCourse();
  const P = cxPlanner(), total = CX.sections.length, done = CX.sections.filter(s => cxSecStatus(s).k === "done").length;
  const dot = cxT({ green: "🟢 on track", amber: "🟠 tight", red: "🔴 behind", none: "" }[P.status]);
  const days = cxForecastDays(7);
  const wd = d => new Date(d + "T12:00").toLocaleDateString(CX_FR ? CXF.locale : "en-GB", { weekday: "short" });
  return `<div class="jl jl-cx" role="button" tabindex="0" onclick="showScreen('course')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();showScreen('course')}">
    <div class="jl-head"><span class="jl-name">📖 ${cxT("Grammar")}</span><span class="jl-pct">${done}/${total}${dot ? ` · ${dot}` : ""}</span></div>
    <div class="cx-week">${days.map(x => `<span class="cx-wday ${x.lesson ? "on" : ""}" title="${x.lesson ? cxT("a lesson") : ""}">${wd(x.d)}<b>${+x.d.slice(8)}</b><i>${x.lesson ? "📖" : ""}</i></span>`).join("")}</div>
  </div>`;
}


// ── 📚 BY CHAPTER ─────────────────────────────
// The book's chapters, each with the lessons that teach it and where you
// stand — to study along the book. (What each book exercise became is
// for building the course: tools/course, not on screen.)
function cxChapterKey(ch) { return ch.startsWith("app") ? 100 + ch.charCodeAt(3) : +ch.slice(1); }
// A chapter as a label: "Chapter 5" / "Appendix B" — French: the theme's own name ("Negación").
function cxChapName(ch) { return CX_FR ? (CX.chapters[ch] || ch) : String(ch).replace(/^c/, "Chapter ").replace(/^app/, "Appendix "); }
// The chapter's number on its row: "5" (German "c5", French "t5").
function cxChapNum(ch) { return String(ch).replace(/^[ct]/, "").replace(/^app/, ""); }
function renderCourseBook() {
  showGameScreen();
  cxClose();
  const chs = Object.keys(CX.chapters).filter(ch => cxSectionsOfChapter(ch).length).sort((a, b) => cxChapterKey(a) - cxChapterKey(b));
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar course" data-nav="course">
    <div class="screen-top"><div class="screen-label">📚 ${cxT("By chapter")}</div>${cxBackHtml()}</div>
    <div class="gr-unote">${cxT("Study along your grammar book: each chapter and the lessons that teach it.")}</div>
    <div class="gr-sheets">${chs.map(ch => { const secs = cxSectionsOfChapter(ch), done = secs.filter(s => cxSecStatus(s).k === "done").length, lv = [...new Set(secs.map(s => cxStage(s.stage).sign))].join(" ");
      return `<button class="gr-sheet ${done === secs.length ? "done" : ""}" onclick="renderCourseChapter('${ch}')"><span class="gr-sn">${done === secs.length ? "✓" : escapeHtml(cxChapNum(ch))}</span><span class="gr-stt">${escapeHtml(CX.chapters[ch] || ch)}<small>${cxT(secs.length > 1 ? "{0} lessons" : "{0} lesson", secs.length)} · ${escapeHtml(lv)}</small></span><span class="gr-sc">${done}/${secs.length}</span></button>`; }).join("")}</div>
  </div>`;
  if (typeof logScreen === "function") logScreen("book");
}
function renderCourseChapter(ch) {
  const secs = cxSectionsOfChapter(ch);
  if (!secs.length) return renderCourseBook();
  showGameScreen();
  window._cxChap = ch; // its lessons come back here
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar course" data-nav="course">
    <div class="screen-top"><div class="screen-label">📚 ${escapeHtml(CX_FR ? cxT("Theme {0}", cxChapNum(ch)) : cxChapName(ch))}</div>${cxBackHtml("renderCourseBook()", cxT("By chapter"))}</div>
    <div class="gr-uhead"><div><h2>${escapeHtml(CX.chapters[ch] || ch)}</h2><p>${cxT(secs.length > 1 ? "{0} lessons teach it" : "{0} lesson teaches it", secs.length)}</p></div></div>
    <div class="gr-sheets">${secs.map(s => { const ss = cxSecStatus(s), sign = ss.k === "done" ? "✓" : escapeHtml(cxStage(s.stage).sign), body = `<span class="gr-sn">${sign}</span><span class="gr-stt">${escapeHtml(s.title)}<small>${escapeHtml(ss.txt)}</small></span>`;
      return ss.k === "coming" ? `<div class="gr-sheet cx-sec coming" style="${cxStyle(s.stage)}">${body}</div>`
        : `<button class="gr-sheet cx-sec ${ss.k}" style="${cxStyle(s.stage)}" onclick="renderCourseSection('${s.id}')">${body}<span class="set-chev">›</span></button>`; }).join("")}</div>
    ${cxChapterExercisesHtml(ch)}
  </div>`;
  scrollPageTop();
}
// The book's exercises of a chapter that have their drill, in the book's
// order: one runs on its own (to work along the book). A drill standing for
// two exercises shows both numbers; one not built yet isn't listed.
function cxChapterSets(ch) {
  const n = String(ch || "").replace(/^[ct]/, ""), key = ex => ex.split(".").map(Number);
  return Object.values(CX.sets).map(set => {
    const sec = cxSection(set.sec), nums = [set.ex, ...(set.also || [])].filter(ex => ex && ex.split(".")[0] === n);
    return sec && nums.length && (sec.built || cxLearnable(sec)) ? { set, nums } : null;
  }).filter(Boolean).sort((a, b) => { const x = key(a.nums[0]), y = key(b.nums[0]); return x[0] - y[0] || x[1] - y[1]; });
}
function cxChapterExercisesHtml(ch) {
  const rows = cxChapterSets(ch);
  if (!rows.length) return "";
  return `<div class="gr-h">${cxT("Übungen")}</div>
    ${rows.length > 1 ? `<button class="gr-mastery cx-chmix" style="${cxStyle(0)}" onclick="renderCourseDrill(null, null, 'chapter')"><span class="gr-m-ico">🔀</span><span class="gr-m-t"><b>${cxT("Mix them")}</b><small>${cxT("12 questions from all {0}", rows.length)}</small></span><span class="set-chev">›</span></button>` : ""}
    <div class="gr-sheets">${rows.map(({ set, nums }) => { const d = (S.course.ds || {})[set.id] || [], pct = d[1] ? Math.round(d[0] / d[1] * 100) : null;
      return `<button class="gr-sheet cx-ex" style="${cxSecStyle(set.sec)}" onclick="renderCourseDrill('${set.sec}', '${set.id}')"><span class="gr-sn">🧩</span><span class="gr-stt">${escapeHtml(nums.join(" · "))} · ${escapeHtml(set.title)}<small>${gsMd(set.how || "")}</small></span>${pct !== null ? `<span class="gr-sc">${pct}%</span>` : `<span class="set-chev">›</span>`}</button>`; }).join("")}</div>`;
}

// ── 🎓 THE EXAM ───────────────────────────────
// ☰ › 🎓 Exam (PLAN.md §10): the fide countdown, the mock with its
// deadline (two a month — course-de.js CX_MOCK), where I stand (readiness),
// my mocks so far, and what the test asks. The mock also sits on the Today card while it's due — a small line
// under the lesson, its deadline on it — until it's done.
// (the Exam's own colour: gold, a medal's)
const CX_EXAM_STYLE = "--th:46";
// ☰: the Exam row's line — the mock when it's due (in the accent), else the days to go.
function cxExamMenuSub() {
  const s = cxMockState(), R = cxReadiness();
  // (a short line: the date says which mock — the full name is on the Exam page and Today)
  if (["open", "soon", "late"].includes(s.st)) return `<span class="accent">${escapeHtml(cxMockShort(s))}</span>`;
  const test = CX_FR ? CXF.exam.name : "fide";
  return R && R.days !== null ? cxT("{0} · {1} days", test, Math.max(0, R.days)) : cxT("{0} · set a date", test);
}
// A day as the mock says it: "Sun 29 Nov".
function cxDayName(d) { const t = new Date(d + "T12:00"); return isNaN(t) ? d : t.toLocaleDateString(CX_FR ? CXF.locale : "en-GB", { weekday: "short", day: "numeric", month: "short" }); }
// Is the 🎓 Exam on screen? German: always. French: since Session 11 (CXF.exam.screen).
function cxExamShown() { return !CX_FR || !!(CXF.exam && CXF.exam.screen); }
// The mock in a few words: "Mock due Sun 29 Nov" · "Mock late".
function cxMockShort(s) { return s.run ? cxT("Mock: carry on") : s.st === "late" ? cxT("Mock late") : s.left <= 1 ? cxT("Mock {0}", cxMockWhen(s)) : cxT("Mock due {0}", cxDayName(s.by)); }
// When the mock is due, in words. (Late: open until the day before the next one opens.)
function cxMockWhen(s) {
  if (s.st === "late") return cxT(s.left === -1 ? "{0} day late · open until {1}" : "{0} days late · open until {1}", -s.left, cxDayName(addDays(s.next, -1)));
  if (s.left === 0) return cxT("due today");
  if (s.left === 1) return cxT("due tomorrow");
  return cxT("due {0} · {1} days left", cxDayName(s.by), s.left);
}
// Today: the mock while it's due — a small line under the lesson.
function cxMockTodayHtml() {
  if (typeof cxOn !== "function" || !cxOn() || !cxExamShown()) return "";
  const s = cxMockTouch();
  // (French: the mock done, its text not written yet)
  // (the mock done, its text to read — or to listen to — still to do)
  const rd = !s && typeof cxrMockDue === "function" && cxrMockDue();
  if (rd) return `<button class="tc-vx tc-mock" style="${CX_EXAM_STYLE}" onclick="showScreen('exam')">🎓 ${cxT(rd.k === "listen" ? "<b>Your mock's listening</b> is still to do" : "<b>Your mock's reading</b> is still to do")}</button>`;
  if (!s) return cxMockTextDue() ? `<button class="tc-vx tc-mock" style="${CX_EXAM_STYLE}" onclick="showScreen('exam')">🎓 ${cxT("<b>Your mock's text</b> is still to write")}</button>` : "";
  return `<button class="tc-vx tc-mock ${s.st}" style="${CX_EXAM_STYLE}" onclick="showScreen('exam')">🎓 <b>${escapeHtml(cxT("{0} mock", cxMockName(s.m)))}</b> — ${s.run ? `${escapeHtml(cxT("carry on: {0}", cxMockStepText(s.run)))} · ` : ""}<span class="tc-mock-due">${escapeHtml(cxMockWhen(s))}</span></button>`;
}
// 📖 Course: one row to the Exam — the days to go and the mock.
function cxExamRowHtml() {
  if (!cxExamShown()) return "";
  const R = cxReadiness(), s = cxMockState();
  if (!R) return "";
  const days = R.days !== null ? cxT("{0} days to go", Math.max(0, R.days)) : cxT("Set your exam date");
  // (one short line at 360 px: the date says which mock)
  const mock = ["open", "soon", "late"].includes(s.st) ? cxMockShort(s) : s.st === "done" ? cxT("Last mock {0} · next {1}", cxMarkText(s.res), cxDayName(s.next)) : s.st === "wait" ? cxT("First mock {0}", cxDayName(s.next)) : cxT("Mocks after 3 lessons");
  return `<button class="gr-mastery cx-exam-row ${["soon", "late"].includes(s.st) ? "hot" : ""}" style="${CX_EXAM_STYLE}" onclick="window._cxExamFromCourse=true;renderExam()"><span class="gr-m-ico">🎓</span><span class="gr-m-t"><b>${cxT("Exam")} · ${escapeHtml(days)}</b><small>${escapeHtml(mock)}</small></span><span class="set-chev">›</span></button>`;
}
// The parts of a mock, as bars: one per stage asked.
function cxMockBarsHtml(res) {
  return Object.entries((res && res.st) || {}).sort((a, b) => a[0] - b[0]).map(([k, v]) => {
    const st = cxStage(+k) || {}, p = v[1] ? Math.round(v[0] / v[1] * 100) : 0;
    return `<div class="ex-bar" style="${cxStyle(+k)}"><span class="ex-bar-k">${escapeHtml(st.sign || "")}</span><span class="ex-bar-n">${escapeHtml(st.name || "")}</span><span class="ex-bar-t"><i style="width:${Math.max(p, 3)}%"></i></span><span class="ex-bar-v">${v[0]}/${v[1]}</span></div>`;
  }).join("");
}
// A practice mock's result card (the runner's last screen; a kept one: course-mock.js renderMockResult).
function cxMockResultHtml(r) {
  const m = r.result.mock, pct = cxMockPct(m) || 0;
  const icon = pct >= 80 ? "🏅" : pct >= 60 ? "📈" : "📖";
  const word = cxT(pct >= 80 ? "Exam-ready on what you've learned" : pct >= 60 ? "Nearly there" : "Work to do — and now you know where");
  const weak = cxMockWeakest(m), ws = weak && cxStage(weak.stage);
  const note = cxT("A practice mock — not kept. Every answer still counts for its rule.") + (weak && ws ? " " + cxT("The weakest part: <b>{0}</b>.", `${escapeHtml(ws.sign)} · ${escapeHtml(ws.name)}`) : "");
  const prod = m.pr && m.pr[1] ? `<div class="ex-res-line">✍️ ${cxT("Building and translating:")} <b>${m.pr[0]}/${m.pr[1]}</b>${m.min ? ` · ⏱ ${m.min} min` : ""}</div>` : m.min ? `<div class="ex-res-line">⏱ ${m.min} min</div>` : "";
  const missed = r.missed.length ? `<div class="gs-missed"><b>${cxT("To look at again")}</b>${r.missed.map(x => { const ru = cxRuleView((x.res && x.res.rule) || (x.item.r || [])[0]);
    return `<button class="gs-miss" ${ru ? `onclick="gsPeek('${ru.sheet}')"` : ""}><span>${cxQHtml(x.item.q ? x.item : { q: (x.item.w || []).join(" / ") })}</span><small>${ru ? escapeHtml(ru.title) + " ›" : ""}</small></button>`; }).join("")}</div>` : "";
  return `<div class="gs-result ex-result ${pct >= 80 ? "ok" : pct >= 60 ? "mid" : "bad"}" style="${CX_EXAM_STYLE}"><div class="gs-result-icon">${icon}</div>
    <div class="ex-res-pct">${pct}<small>%</small></div><div class="gs-result-title">${escapeHtml(word)}</div><div class="ex-res-line">${cxT("{0} of {1} right first time", m.r, m.n)}</div>
    <div class="ex-bars">${cxMockBarsHtml(m)}</div>${prod}
    <div class="gs-result-note">${note}</div>${missed}
    <div class="gs-result-act"><button class="g-big-btn" id="cx-done" onclick="cxFinish()">${cxT("Done ✓")}</button></div></div>`;
}
// Run a mock: the one due (kept; carried on from where it was left), or a practice one (its
// 20 questions, not kept).
function renderMock(practice = false) {
  if (typeof cxOn !== "function" || !cxOn()) return;
  const s = cxMockTouch();
  if (!practice && !s) return renderExam();
  const run = practice ? null : cxMockRun(s.m);
  // (its questions done, and what was missed asked again: the listening)
  if (run && run.a.length >= run.q.length && (run.ls || (run.rp || 0) >= run.a.filter(a => !a[0]).length)) return renderMockListen(s.m);
  const list = run ? cxMockRunList(run) : cxMockPlan(), m = s && s.m;
  if (!list.length) return renderExam();
  showGameScreen();
  cxClose();
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar gs-screen ex-run" style="${CX_EXAM_STYLE}">
    <div class="screen-top"><div class="screen-label">🎓 ${cxT(practice ? "Practice mock" : "Mock")}</div><button class="back-btn" onclick="cxMockLeave()">← ${cxT("Exam")}</button></div>
    <div id="cx-host"></div></div>`;
  cxRun(document.getElementById("cx-host"), list, { mode: "menu", kind: "mock", practice, m: s && s.m, by: s && s.by, title: practice ? cxT("Practice mock") : cxT("{0} mock", cxMockName((s || cxMockState()).m)), sub: "", again: "", ...(practice ? {} : { resume: run, onEnd: () => renderMockListen(m), last: cxMockListenPick().length ? "Now the listening 🎧" : "" }), onDone: () => { cxClose(); renderExam(); } });
  scrollPageTop();
  if (typeof logScreen === "function") logScreen("mock");
}
// Leaving a mock half-way: it's saved as it is. (A practice one isn't: asked first.)
function cxMockLeave() {
  const r = _cx;
  if (!r || r.done || !r.list.some(e => e.ok !== undefined)) { cxClose(); renderExam(); return; }
  if (!r.opts.practice) {
    if (typeof logEvent === "function") logEvent("cx_mock_stop", { m: r.opts.m, at: Math.min(r.n, r.list.filter(e => e.first && e.ok !== undefined).length), n: r.n });
    if (typeof speakStop === "function") speakStop();
    cxClose(); cxlSaved(); renderExam(); return;
  }
  appConfirm({ title: cxT("Leave the mock?"), body: cxT("This practice mock won't be finished."), ok: cxT("Leave"), cancel: cxT("Keep going") })
    .then(yes => { if (yes) { cxClose(); renderExam(); } });
}
// The mocks so far: a column a mock (missed ones hollow), the last twelve —
// six months; each under its deadline (15 · 31, the month below).
function cxExamHistHtml(rows) {
  if (!rows.length) return `<div class="gr-unote ex-empty">${cxT("Your scores will show here, one column a mock, from your first one.")}</div>`;
  rows = rows.slice(-12);
  // (the first one whose listening counts, when there are older ones: a line says so)
  const from = rows.findIndex(h => typeof h.s === "number"), old = from < 0 ? rows.some(h => !h.missed) : rows.slice(0, from).some(h => !h.missed);
  return `<div class="ex-hist">${rows.map((h, i) => {
    const p = h.missed ? 0 : cxMockPct(h), cls = h.missed ? "missed" : p >= 80 ? "ok" : p >= 60 ? "mid" : "low";
    const say = `${cxMockName(h.m) || h.m}: ${h.missed ? cxT("missed") : cxMarkText(h)}`, tag = h.missed ? "div" : "button";
    return `<${tag} class="ex-col ${cls} ${i === from && old && i ? "from" : ""}" ${h.missed ? "" : `type="button" onclick="renderMockResult('${h.m}')"`} title="${escapeHtml(say)}" aria-label="${escapeHtml(say)}"><span class="ex-col-v">${h.missed ? "–" : cxNum(cxMockMark(h))}</span><span class="ex-col-bar"><i style="height:${h.missed ? 100 : Math.max(p, 4)}%"></i></span><span class="ex-col-m">${escapeHtml(String(+cxMockBy(h.m).slice(8, 10)))}${h.late ? `<b title="${cxT("done after its deadline")}">·</b>` : ""}<small>${escapeHtml(cxMonthName(h.m.slice(0, 7), false))}</small></span></${tag}>`; }).join("")}
</div><div class="ex-hist-key"><span class="ex-key-line"></span> ${cxT("16 out of 20, the mark to aim for. Tap a mock to see it again.")}${old && from > 0 ? `<br><span class="ex-key-from"></span> ${cxT("From here on, the listening is part of the mark; before, the 20 questions alone.")}` : ""}</div>`;
}
// A readiness meter: icon, what, a bar, the numbers.
function cxExamMeter(ico, label, n, of, sub, tone = "") {
  const p = of ? Math.min(100, Math.round(n / of * 100)) : 0;
  return `<div class="ex-meter ${tone}"><span class="ex-m-ico">${ico}</span><span class="ex-m-l">${escapeHtml(label)}<small>${sub}</small></span><span class="ex-m-v">${n.toLocaleString()}<small>/${of.toLocaleString()}</small></span><span class="ex-m-bar"><i style="width:${Math.max(p, n ? 2 : 0)}%"></i></span></div>`;
}
// French: the mock's text (course-de.js cxMockText) — to write, or written with its checklist.
function cxMockTextHtml(m) {
  if (!cxMockHasText()) return "";
  const e = cxMockText(m);
  if (e) return `<div class="ex-text done"><div class="ex-text-h">✍️ ${cxT("The mock's text")} <span>${cxT("{0} words ✓", e.w)}</span></div>${cxMockChecksHtml(e)}</div>`;
  const p = cxMockTextPrompt();
  return p ? `<div class="ex-text"><div class="ex-text-h">✍️ ${cxT("The mock's text")} <span>${cxT("{0}+ words", cxJournalMin(p))}</span></div><p class="ex-mock-txt"><b>${escapeHtml(p.de)}</b> — ${cxT("one task, as in the DELF's written part. You check it yourself with a list; it's never graded.")}</p><button class="g-big-btn" onclick="renderMockText()">${cxT("Write it ✍️")}</button></div>` : "";
}
// The checklist: what a DELF examiner looks at, ticked by me.
function cxMockChecksHtml(e) {
  const L = cxMockChecks(cxJournalPrompt(e.p)), k = Array.isArray(e.k) ? e.k : [];
  return `<div class="ex-checks" id="ex-checks">${L.map((t, i) => `<button type="button" class="ex-check ${k[i] ? "on" : ""}" role="checkbox" aria-checked="${k[i] ? "true" : "false"}" onclick="cxMockTickTap('${e.id}', ${i})"><span class="ex-check-b">${k[i] ? "✓" : ""}</span><span>${gsMd(t)}</span></button>`).join("")}</div>`;
}
function cxMockTickTap(id, i) {
  const e = cxMockTextTick(id, i), box = document.getElementById("ex-checks");
  if (!e || !box) return;
  box.outerHTML = cxMockChecksHtml(e);
  const b = document.querySelectorAll("#ex-checks .ex-check")[i];
  if (b) try { b.focus({ preventScroll: true }); } catch (x) {}
}
function renderMockText() {
  const t = typeof cxOn === "function" && cxOn() && cxMockTextDue();
  if (!t) return renderExam();
  showGameScreen();
  cxClose();
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar gs-screen ex-run" style="${CX_EXAM_STYLE}">
    <div class="screen-top"><div class="screen-label">🎓 ${cxT("The mock's text")}</div>${cxBackHtml("renderExam()", cxT("Exam"))}</div><div id="cx-jhost"></div></div>`;
  cxJournalOpen(document.getElementById("cx-jhost"), { mode: "menu", prompt: t.p.id, pool: [t.p.id], mock: t.m, onDone: () => renderExam() });
  scrollPageTop();
  if (typeof logScreen === "function") logScreen("mocktext");
}
// What comes after the 20 questions, and that it can be done in several goes.
function cxMockAsksHtml(m) {
  const run = cxMockRun(m), n = run && run.ls ? run.ls.length : cxMockListenPick().length;
  return (n ? cxT(n === 1 ? "Then a recording with 5 questions: you hear it twice. All of it together makes the mark, out of 20." : "Then {0} recordings with 5 questions each: you hear them twice. All of it together makes the mark, out of 20.", n) + " " : "")
    + cxT("About {0} minutes — stop whenever you like, your place is saved.", 15 + 5 * n) + (CX_FR ? " " + cxT("After it, as in the DELF, a text to read and one to write: today or another day.") : "");
}
function renderExam() {
  if (typeof cxOn !== "function" || !cxOn()) return;
  showGameScreen();
  if (typeof gsClose === "function") gsClose();
  cxClose();
  migrateCourse();
  const today = studyToday(), R = cxReadiness(today), s = cxMockTouch(today) || cxMockState(today);
  const back = window._cxExamFromCourse ? cxBackHtml("window._cxExamFromCourse=false;renderCourse()", cxT("Course")) : backBtnHtml();
  // the countdown: days to the finish date, the time gone since the course began
  const since = (S.course && S.course.since) || today, total = R.deadline ? Math.max(1, daysBetween(since, R.deadline)) : 1;
  const gone = R.deadline ? Math.min(100, Math.max(0, Math.round(daysBetween(since, today) / total * 100))) : 0;
  const hero = R.deadline ? `<div class="ex-hero">
      <div class="ex-hero-l"><span class="ex-days">${Math.max(0, R.days).toLocaleString()}</span><span class="ex-days-k">${CX_FR ? cxT(R.days === 1 ? "day to your {0}" : "days to your {0}", CXF.exam.name) : `day${R.days === 1 ? "" : "s"} to your fide test`}</span></div>
      <div class="ex-hero-r"><b>${escapeHtml(cxDayName(R.deadline))} ${escapeHtml(R.deadline.slice(0, 4))}</b>${CX_FR ? `<span class="ex-goal">🎧 📖 ${cxT("Understanding")} <b>B1</b></span><span class="ex-goal">🗣️ ✍️ ${cxT("Speaking and writing")} <b>B1</b></span>` : `<span class="ex-goal">🗣️ Speaking <b>B1</b></span><span class="ex-goal">✍️ Writing <b>A1–A2</b></span>`}</div>
      <div class="ex-hero-bar" title="${cxT("{0}% of the way from your first lesson", gone)}"><i style="width:${Math.max(gone, 1)}%"></i></div>
    </div>`
    : `<button class="ex-hero ex-hero-none" onclick="openSettings('plan')"><span>🗓️</span><span><b>${cxT("Set your exam date")}</b><small>${cxT("⚙️ Study plan › finish date — the countdown and the pace follow it")}</small></span><span class="set-chev">›</span></button>`;
  // the mock: the one due, done, or the next
  const due = ["open", "soon", "late"].includes(s.st);
  const pill = { open: [cxT("Open"), "open"], soon: [cxT(s.left === 0 ? "Due today" : "Due tomorrow"), "soon"], late: [cxT("Late"), "late"], done: [cxT("Done ✓"), "done"], wait: [cxT("Coming"), "wait"], off: [cxT("Not yet"), "wait"] }[s.st] || ["", ""];
  const mName = cxMockName(s.m), nextKey = cxMockNextKey(s.m), nName = cxMockName(nextKey);
  let mockBody = "";
  if (due) mockBody = `<p class="ex-mock-txt">${cxT("{0} questions from everything you've learned, A1 to B1. No sheet to peek at: what you miss goes back into your reviews.", CX_MOCK.n)} ${cxMockAsksHtml(s.m)}</p>
      <div class="ex-due ${s.st}">⏳ ${escapeHtml(s.st === "late" ? cxMockWhen(s) : s.left <= 1 ? cxT(s.left === 0 ? "Due today" : "Due tomorrow") : cxT("Due {0} — {1} days left", cxDayName(s.by), s.left))}</div>
      ${s.run ? `<div class="ex-run-at"><span class="ex-run-bar"><i style="width:${Math.round((s.run.part === "q" ? s.run.n / s.run.of : 1) * 100)}%"></i></span>🔖 ${escapeHtml(cxT("You stopped at: {0}", cxMockStepText(s.run)))}</div>` : ""}
      <button class="g-big-btn ex-go" onclick="renderMock(false)">${escapeHtml(s.run ? cxT("Carry on ▶") : cxT("Start the {0} mock ▶", mName))}</button>`;
  else if (s.st === "done") mockBody = `<div class="ex-done"><span class="ex-done-pct">${cxNum(cxMockMark(s.res))}<small>/${CX_MOCK.of}</small></span><span class="ex-done-t"><b>${s.res.ls && s.res.ls.length ? `📝 ${s.res.r}/${s.res.n} · 🎧 ${s.res.ls.reduce((a, l) => a + l.r, 0)}/${s.res.ls.reduce((a, l) => a + l.t, 0)}` : cxT("{0}/{1} right first time", s.res.r, s.res.n)}</b><small>${escapeHtml(cxDayName(s.res.d))}${s.res.late ? cxT(" · a few days late") : ""}${s.res.min ? ` · ${s.res.min} min` : ""}</small></span></div>
      <div class="ex-bars">${cxMockBarsHtml(s.res)}</div>
      <button class="g-sec-btn ex-practice" onclick="renderMockResult('${s.m}')">🔎 ${cxT(s.res.ls && s.res.ls.length ? "Answers and recording again" : "See it again")}</button>${typeof cxrMockHtml === "function" ? cxrMockHtml(s.m) : ""}${cxMockTextHtml(s.m)}
      <div class="ex-next">${cxT("Next: the {0} mock — opens <b>{1}</b>, due <b>{2}</b>.", escapeHtml(nName), escapeHtml(cxDayName(s.next)), escapeHtml(cxDayName(cxMockBy(nextKey))))}</div>
      <button class="g-sec-btn ex-practice" onclick="renderMock(true)">🔁 ${cxT("A practice mock — not kept")}</button>`;
  else if (s.st === "wait") mockBody = `<p class="ex-mock-txt">${cxT("Your first mock, the {0} one, opens <b>{1}</b> — due <b>{2}</b>. It will show up on your Today card.", escapeHtml(nName), escapeHtml(cxDayName(s.next)), escapeHtml(cxDayName(cxMockBy(nextKey))))}</p>${cxMockReady() ? `<button class="g-sec-btn ex-practice" onclick="renderMock(true)">🔁 ${cxT("A practice mock — not kept")}</button>` : ""}`;
  else mockBody = `<p class="ex-mock-txt">${cxT("Your first mock opens once three lessons are done — <b>{0}/{1}</b> so far. Then two a month — one due the 15th, one due the month's last day — each with a week to do it.", s.lessons || 0, CX_MOCK.minSecs)}</p>`;
  const mock = `<div class="ex-card ex-mock ${s.st}"><div class="ex-card-h"><span>🗓️ ${escapeHtml(cxT("{0} mock", s.st === "wait" ? nName : mName))}</span><span class="ex-pill ${pill[1]}">${escapeHtml(pill[0])}</span></div>${mockBody}</div>`;
  // where I stand
  const dot = { green: "🟢", amber: "🟠", red: "🔴", start: "🌱", none: "⚪" }[R.level] || "⚪";
  // (out of 20, like every mock; what it moved since the one before)
  const W = R.words, mp = cxMockMark(R.mock.last), mp0 = cxMockMark(R.mock.before), trend = mp !== null && mp0 !== null ? (mp > mp0 ? ` <span class="ex-up">▲ ${cxNum(mp - mp0)}</span>` : mp < mp0 ? ` <span class="ex-down">▼ ${cxNum(mp0 - mp)}</span>` : " =") : "";
  const ready = `<div class="ex-card ex-ready ${R.level}"><div class="ex-verdict"><span class="ex-v-dot">${dot}</span><span><b>${escapeHtml(R.title)}</b><small>${escapeHtml(R.hint)}</small></span></div>
      <div class="ex-meters">
        ${cxExamMeter("📖", cxT("Lessons"), R.lessons.done, R.lessons.total, R.planner === "green" ? cxT("on pace") : R.planner === "amber" ? cxT("tight") : R.planner === "red" ? cxT("behind") : "", R.planner)}
        ${cxExamMeter("📏", cxT("Rules learned"), R.rules.learned, R.rules.total, cxT("{0} in your reviews", R.rules.started))}
        ${W ? cxExamMeter("🌱", cxT("Words known"), W.known, W.total, W.ok ? cxT("on pace") : cxT("at this pace {0}", cxShortDate(W.eta)), W.ok ? "green" : "red") : ""}
        ${cxExamMeter("💬", cxT("Conversation units"), R.talk.done, R.talk.total, cxT("the oral test's scenes"))}
      </div>
      ${s.st === "done" && !trend && !R.mock.missed ? "" : `<div class="ex-last">🎓 ${cxT("Last mock:")} ${mp !== null ? `<b>${cxNum(mp)}/${CX_MOCK.of}</b>${trend}` : `<b>${cxT("none yet")}</b>`}${R.mock.missed ? ` · <span class="ex-down">${cxT("{0} missed", R.mock.missed)}</span>` : ""}</div>`}</div>`;
  const hist = cxMockHistory(today);
  document.getElementById("main-screen").innerHTML = `<div class="screen grammar course exam" data-nav="course" style="${CX_EXAM_STYLE}">
    <div class="screen-top"><div class="screen-label">🎓 ${cxT("Exam")}</div>${back}</div>
    ${hero}
    ${mock}
    <div class="gr-h">${cxT("Where you stand")}</div>
    ${ready}
    <div class="gr-h">${cxT("Your mocks")}</div>
    <div class="ex-card ex-hist-card">${cxExamHistHtml(hist)}</div>
    ${CX_FR ? CXF.exam.about : `<details class="gr-how ex-about"><summary>ℹ️ What the fide test asks</summary>
      <p><b>Speaking and understanding</b> — your goal: <b>B1</b>. Talking about yourself and your life here, everyday scenes in Switzerland (the doctor, the Gemeinde, a neighbour, the shop, work), describing a picture, a short role play, and understanding what you hear.</p>
      <p><b>Reading and writing</b> — your goal: <b>A1–A2</b>. Short everyday texts, a form, and a short message or email.</p>
      <p><b>In the app:</b> 💬 the conversation units for the scenes, ✍️ Writing for the messages, 🧩 Practise › Read and listen for the texts (two a week come in Today, one to read and one to listen to), and a mock twice a month to see where you stand. <b>Outside it:</b> speaking with a native, about three hours a week — that's what the oral test rewards most.</p>
      <p><b>The mocks:</b> two a month, each with a week to do it. The Mid-month mock opens on the 8th, due the 15th; the End-of-month mock opens a week before the month's last day, due on it. It shows on your Today card until it's done. After its 20 questions comes something to listen to: one recording, two from B1 on, with five questions each. You hear each one twice, when you choose, and take notes. The mark is out of 20, and every question weighs the same. A third hearing takes one point off; reading the text halves that recording's points. You can stop anywhere and carry on later: your place is saved. The mark comes once the listening is done — if it isn't when the next mock opens, the listening counts 0. Missed the deadline? Do it anyway — it's marked late — until the next one opens. Only your first try of each mock is kept.</p>
    </details>`}
  </div>`;
  scrollPageTop();
  if (typeof logScreen === "function") logScreen("exam");
}

// ── SETTINGS: the grammar plan ────────────────
function cxSettingsHtml() {
  if (typeof cxOn !== "function" || !cxOn()) return "";
  migrateCourse();
  const P = cxPlanner(), dot = { green: "🟢", amber: "🟠", red: "🔴", none: "⚪" }[P.status];
  const pace = P.status === "none" ? cxT("lesson after lesson — set a finish date to spread them out")
    : cxT("each lesson, then {0} · {1} {2} · all done by {3}", cxBreakWords(P.G), dot, cxT(P.status === "green" ? "on track" : P.status === "amber" ? "tight" : "behind"), cxShortDate(P.target));
  return setNavHtml("📖", cxT("Grammar course"), cxT("Auto · {0} — set by your finish date", pace), "closeSettings();showScreen('course')");
}
