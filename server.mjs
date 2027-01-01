// باحث العروض — zero-dependency Node.js server (Node 18+).
// Serves the PWA from public/ and exposes GET /api/search?q=&category=&city=
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { searchOffers, configuredProvider } from "./src/search.mjs";
import { CATEGORIES } from "./src/lib.mjs";
import { ICON_BUFFERS } from "./src/icons.mjs";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "public");
const PORT = Number(process.env.PORT) || 3000;
const MIME = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".webmanifest": "application/manifest+json", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon",
};

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname === "/api/search") {
    const q = (url.searchParams.get("q") || "").slice(0, 120);
    const category = CATEGORIES.includes(url.searchParams.get("category")) ? url.searchParams.get("category") : "stuff";
    const city = (url.searchParams.get("city") || "").slice(0, 60);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    if (!q.trim()) { res.statusCode = 400; return res.end(JSON.stringify({ error: "q required" })); }
    try {
      res.end(JSON.stringify(await searchOffers({ q, category, city })));
    } catch (e) {
      res.statusCode = 502;
      res.end(JSON.stringify({ error: "search provider error", detail: String(e.message || e) }));
    }
    return;
  }
  if (url.pathname === "/api/health") {
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({
      ok: true,
      provider: configuredProvider(),
      providerConfigured: Boolean(configuredProvider()),
      demoMode: process.env.DEMO_MODE === "true",
    }));
  }
  // PWA icons are embedded as base64 in src/icons.mjs (text-only upload
  // friendly); serve them before static files so they work even when the
  // binary PNGs were not uploaded. Local PNG copies remain in public/icons/.
  if (url.pathname.startsWith("/icons/")) {
    const icon = ICON_BUFFERS[url.pathname.slice("/icons/".length)];
    if (icon) {
      res.setHeader("Content-Type", "image/png");
      res.setHeader("Cache-Control", "public, max-age=86400");
      return res.end(icon);
    }
  }
  const path = normalize(join(ROOT, url.pathname === "/" ? "index.html" : url.pathname));
  if (!path.startsWith(ROOT)) { res.statusCode = 403; return res.end("Forbidden"); }
  try {
    const body = await readFile(path);
    res.setHeader("Content-Type", MIME[extname(path)] || "application/octet-stream");
    if (path.endsWith("sw.js")) res.setHeader("Service-Worker-Allowed", "/");
    res.end(body);
  } catch {
    // SPA fallback
    try {
      res.setHeader("Content-Type", MIME[".html"]);
      res.end(await readFile(join(ROOT, "index.html")));
    } catch { res.statusCode = 404; res.end("Not found"); }
  }
});

server.listen(PORT, "0.0.0.0", () => console.log(`باحث العروض يعمل على المنفذ ${PORT}`));
