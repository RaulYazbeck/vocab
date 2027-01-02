// A tiny static server for the repo root, inside the test process (the
// browser tests load the app from it): import { serveRepo } and await it.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".webmanifest": "application/manifest+json" };
// hit (check-all --map): every function the page calls is told to it, once, by
// name — each one in js/ starts with a note of itself.
export function serveRepo(port = 0, { hit = null } = {}) {
  const server = http.createServer((req, res) => {
    const p = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (hit && p === path.join(root, "__hit")) { let b = ""; req.on("data", x => { b += x; }); req.on("end", () => { b.split("\n").forEach(f => f && hit(f)); res.end(); }); return; }
    if (p !== root && !p.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
    // (an empty page at the root: Playwright opens it to read the site's storage)
    if (p === root || p === root + path.sep) { res.writeHead(200, { "Content-Type": "text/html" }); res.end("<!doctype html>"); return; }
    fs.readFile(p, (err, buf) => {
      if (err) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" });
      res.end(hit && /\/js\/.*\.js$/.test(p) ? noted(buf.toString()) : hit && p.endsWith("index.html") ? buf.toString().replace("<head>", `<head><script>${HIT}</script>`) : buf);
    });
  });
  return new Promise((ok, fail) => { server.once("error", fail); server.listen(port, "127.0.0.1", () => ok(server)); });
}
const HIT = `{ const seen = new Set(); let q = []; window.__hit = f => { if (seen.has(f)) return; seen.add(f); q.push(f); if (q.length === 1) Promise.resolve().then(() => { const b = q.join("\\n"); q = []; try { navigator.sendBeacon("/__hit", b); } catch (e) {} }); }; }`;
// (functions written at the start of a line, and the methods of the games and quests are their file's)
export const FN = /^(?:async )?function\*? ([\w$]+)\s*\(.*\{/gm;
export const noted = src => src.replace(FN, (l, f) => l.replace(/^((?:async )?function\*? [\w$]+\s*\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)\s*\{)/, `$1__hit("${f}");`));
