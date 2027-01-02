// The whole app in Node, without a browser: every script the page loads, in
// its order, on a page that draws nothing. For what the app works out — days,
// quests, freezes, sync, plans — not for how it looks. Opening it takes a
// fraction of a second, and its clock and time zone are the test's to set.
//
//   const d = openNode({ app: "de", state, now, tz });
//   d.ev(fn, arg)     runs fn(arg) in the app, as page.evaluate does (arg and result as JSON)
//   d.now = ms; d.setTz("Asia/Tokyo")   the device's clock and time zone
//   d.reload()        the app closed and opened again with what it saved
//   d.fire("focus")   a window event; d.errors: what the app's own handlers threw
//   d.runFor(ms)      lets the app's timers of the next ms fire (the clock stays where the test set it)
import "./time.mjs";
import { noted } from "../day/serve.mjs";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const pages = {}, compiled = {};
// (check-all --map: each function of the app says when it is called, as in the pages serve.mjs gives out)
const COVER = process.env.COVER, called = new Set();
const read = f => { const s = fs.readFileSync(f, "utf8"); return COVER && /\/js\//.test(f) ? noted(s) : s; };
if (COVER) process.on("exit", () => fs.appendFileSync(COVER, [...called].join("\n") + "\n"));
const htmlOf = app => pages[app] ??= fs.readFileSync(path.join(ROOT, app, "index.html"), "utf8");
function scripts(app) {
  if (compiled[app]) return compiled[app];
  const html = htmlOf(app), out = [];
  for (const m of html.matchAll(/<script(?:\s+src="([^"]*)")?[^>]*>([\s\S]*?)<\/script>/g)) {
    if (m[1] && /^https?:/.test(m[1])) continue;
    const f = m[1] ? path.join(ROOT, app, m[1]) : `${app}/index.html (inline)`;
    out.push(new vm.Script(m[1] ? read(f) : m[2], { filename: f }));
  }
  return (compiled[app] = out);
}
// An element that takes everything and shows nothing.
const el = () => {
  const own = {}, style = {}, set = new Set();
  const classList = { add: (...c) => c.forEach(x => set.add(x)), remove: (...c) => c.forEach(x => set.delete(x)), toggle: (c, on = !set.has(c)) => (on ? set.add(c) : set.delete(c), on), contains: c => set.has(c) };
  const none = () => null, nothing = () => {};
  const base = { style: new Proxy(style, { get: (o, k) => k in o ? o[k] : k === "setProperty" ? (a, b) => { o[a] = b; } : k === "getPropertyValue" ? a => o[a] || "" : k === "removeProperty" ? a => { delete o[a]; } : "" }),
    classList, dataset: {}, children: [], childNodes: [], attributes: [], value: "", textContent: "", innerHTML: "", innerText: "", className: "", id: "", tagName: "DIV", nodeType: 1, isConnected: true, offsetHeight: 0, offsetWidth: 0, scrollTop: 0, scrollHeight: 0, clientWidth: 0, clientHeight: 0, parentNode: null, parentElement: null, firstChild: null, nextSibling: null,
    querySelector: none, querySelectorAll: () => [], closest: () => el(), getAttribute: k => own["@" + k] ?? null, setAttribute: (k, v) => { own["@" + k] = String(v); }, removeAttribute: k => { delete own["@" + k]; }, hasAttribute: k => "@" + k in own,
    appendChild: x => x, append: nothing, prepend: nothing, insertBefore: x => x, insertAdjacentHTML: nothing, insertAdjacentElement: nothing, removeChild: x => x, replaceWith: nothing, replaceChildren: nothing, remove: nothing, cloneNode: () => el(), contains: () => false, matches: () => false,
    addEventListener: nothing, removeEventListener: nothing, dispatchEvent: () => true, focus: nothing, blur: nothing, click: nothing, select: nothing, scrollIntoView: nothing, scrollTo: nothing, animate: () => ({ finished: Promise.resolve(), cancel: nothing, onfinish: null }), getBoundingClientRect: () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }) };
  return Object.assign(own, base);
};
export function openNode({ app = "de", state = null, now = Date.now(), tz = "UTC", course = false, storage = {} } = {}) {
  const key = { de: "gv5_de", fr: "gv5_fr" }[app], store = new Map(Object.entries(storage));
  if (state) store.set(key, typeof state === "string" ? state : JSON.stringify(state));
  if (!store.has("gv_audio_" + app)) store.set("gv_audio_" + app, JSON.stringify({ asked: true, want: [] }));
  const d = { app, errors: [], now, tz, store, ctx: null };
  const storageOf = m => ({ getItem: k => m.has(String(k)) ? m.get(String(k)) : null, setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: k => { m.delete(String(k)); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } });
  const load = () => {
    const timers = new Map(); let id = 0, ran = 0;
    d.runFor = ms => zone(() => {
      const end = ran + ms;
      for (;;) {
        let k = 0, next = null;
        for (const [i, x] of timers) if (x.at <= end && (!next || x.at < next.at)) { k = i; next = x; }
        if (!next) break;
        ran = Math.max(ran, next.at);
        if (next.every) next.at = ran + next.every; else timers.delete(k);
        try { next.f(); } catch (e) { d.errors.push(String(e.stack || e)); }
      }
      ran = end;
    });
    const on = {}, nothing = () => {}, listen = (e, f) => { (on[e] = on[e] || []).push(f); }, byId = new Map();
    // (what index.html itself holds can be found; what the app draws can't)
    const find = q => { const m = /^([#.])([\w-]+)$/.exec(q); return m && new RegExp(m[1] === "#" ? `id="${m[2]}"` : `class="[^"]*\\b${m[2]}\\b`).test(htmlOf(app)) ? document.getElementById(m[1] === "#" ? m[2] : q) : null; };
    const document = Object.assign(el(), { nodeType: 9, querySelector: find, hasFocus: () => true, readyState: "complete", visibilityState: "visible", hidden: false, documentElement: el(), head: el(), body: el(), activeElement: null, title: "", cookie: "", fonts: { ready: Promise.resolve(), load: async () => [] },
      getElementById: id => { if (!byId.has(id)) byId.set(id, Object.assign(el(), { id })); return byId.get(id); }, getElementsByClassName: () => [], getElementsByTagName: () => [], createElement: () => el(), createElementNS: () => el(), createTextNode: () => el(), createDocumentFragment: () => el(), createRange: () => ({ setStart: nothing, setEnd: nothing, selectNodeContents: nothing }), addEventListener: listen, execCommand: () => false });
    const win = { document, addEventListener: listen, removeEventListener: nothing, dispatchEvent: () => true, navigator: { onLine: true, userAgent: "node", language: "en", languages: ["en"], maxTouchPoints: 0, storage: {} },
      location: { href: `http://localhost/${app}/index.html`, origin: "http://localhost", protocol: "http:", host: "localhost", hostname: "localhost", pathname: `/${app}/index.html`, search: "", hash: "", reload: nothing }, history: { state: null, length: 1, pushState: nothing, replaceState: nothing, back: nothing, go: nothing },
      localStorage: storageOf(store), sessionStorage: storageOf(new Map()), matchMedia: () => ({ matches: false, addEventListener: nothing, addListener: nothing }), innerWidth: 1200, innerHeight: 900, scrollX: 0, scrollY: 0, devicePixelRatio: 1, screen: { width: 1200, height: 900 }, name: "",
      setTimeout: (f, ms = 0, ...a) => { timers.set(++id, { f: () => f(...a), at: ran + (+ms || 0) }); return id; }, clearTimeout: i => { timers.delete(i); }, setInterval: (f, ms) => { timers.set(++id, { f, at: ran + ms, every: Math.max(1, ms) }); return id; }, clearInterval: i => { timers.delete(i); }, requestAnimationFrame: () => 0, cancelAnimationFrame: nothing, requestIdleCallback: () => 0, queueMicrotask, getComputedStyle: () => ({ getPropertyValue: () => "" }), scrollTo: nothing, alert: nothing, confirm: () => true, prompt: () => null,
      fetch: () => Promise.reject(new Error("no network")), console: { log: nothing, info: nothing, debug: nothing, warn: nothing, error: (...a) => { d.errors.push(a.map(x => String(x?.stack || x)).join(" ")); } }, performance: { now: () => d.now - t0, mark: nothing, measure: nothing }, crypto: globalThis.crypto, TextEncoder, TextDecoder, URL, URLSearchParams, Blob, structuredClone, atob, btoa, AbortController, Event: class { constructor(t) { this.type = t; } }, CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o?.detail; } },
      ResizeObserver: class { observe() {} unobserve() {} disconnect() {} }, IntersectionObserver: class { observe() {} unobserve() {} disconnect() {} }, MutationObserver: class { observe() {} disconnect() {} }, Audio: function () { return Object.assign(el(), { play: () => Promise.reject(new Error("no sound")), pause: nothing, load: nothing }); }, Image: function () { return el(); }, CX_TEST_OFF: !course };
    const t0 = d.now, c = d.ctx = vm.createContext(win);
    win.__now = () => d.now; win.__rnd = Math.random;
    c.__hit = f => called.add(f);
    vm.runInContext(`globalThis.window = globalThis.self = globalThis.top = globalThis; { const R = Date; globalThis.Date = class Date extends R { constructor(...a) { if (a.length) super(...a); else super(__now()); } static now() { return __now(); } }; } Math.random = __rnd;`, c);
    d.fire = (type, more) => zone(() => { for (const f of on[type] || []) { try { f({ type, preventDefault: nothing, stopPropagation: nothing, target: document, ...more }); } catch (e) { d.errors.push(String(e.stack || e)); } } });
    zone(() => { for (const s of scripts(app)) s.runInContext(c); });
    d.fire("DOMContentLoaded"); d.fire("load");
  };
  // (one process, several devices: each call runs in its own time zone)
  const zone = f => { if (process.env.TZ !== d.tz) process.env.TZ = d.tz; return f(); };
  d.setTz = id => { d.tz = id; };
  d.ev = (fn, arg) => zone(() => { const r = vm.runInContext(`JSON.stringify((${fn})(${arg === undefined ? "" : JSON.stringify(arg)}))`, d.ctx); return r === undefined ? undefined : JSON.parse(r); });
  d.reload = () => { d.fire("pagehide"); load(); };
  // opens it on another saved state (the one it had is not saved on the way out)
  d.start = state => { store.set(key, typeof state === "string" ? state : JSON.stringify(state)); load(); };
  load();
  return d;
}
