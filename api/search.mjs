// Vercel serverless function: GET /api/search?q=&category=&city=
// Same validation and response shape as server.mjs (Render/local).
import { searchOffers } from "../src/search.mjs";
import { CATEGORIES } from "../src/lib.mjs";

export default async function handler(req, res) {
  const url = new URL(req.url || "/", "http://localhost");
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
}
