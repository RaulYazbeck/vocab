// BASE=disk: the browser tests load the app straight from this checkout
// (http://app.test/… answered from disk by Playwright) — no local web
// server needed. Any other BASE (default http://localhost:8765) is used as is.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TYPES = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };
export const DISK = process.env.BASE === "disk";
export const baseUrl = () => (DISK ? "http://app.test" : process.env.BASE || "http://localhost:8765");
export async function serveFromDisk(ctx) {
  if (!DISK) return;
  await ctx.route(/^http:\/\/app\.test\//, r => {
    const f = path.join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: "" });
    return r.fulfill({ status: 200, contentType: TYPES[path.extname(f)] || "application/octet-stream", body: fs.readFileSync(f) });
  });
}
