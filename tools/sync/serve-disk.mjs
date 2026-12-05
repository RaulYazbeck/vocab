// BASE=disk: the browser tests load the app straight from this checkout —
// Playwright answers http://localhost:8765/… from disk itself, so no web
// server needs to run (localhost, not a made-up host: the clipboard and
// other APIs only work on a secure origin, and localhost counts as one).
// Any other BASE (default http://localhost:8765, a real server) is used as is.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TYPES = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };
export const DISK = process.env.BASE === "disk";
const DISK_BASE = "http://localhost:8765";
export const baseUrl = () => (DISK ? DISK_BASE : process.env.BASE || DISK_BASE);
export async function serveFromDisk(ctx) {
  if (!DISK) return;
  await ctx.route(u => u.href.startsWith(DISK_BASE + "/"), r => {
    const f = path.join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: "" });
    return r.fulfill({ status: 200, contentType: TYPES[path.extname(f)] || "application/octet-stream", body: fs.readFileSync(f) });
  });
}
