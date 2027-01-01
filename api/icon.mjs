// Vercel serverless function serving PWA icons from the base64 data in
// src/icons.mjs, because the binary PNGs are not uploaded to GitHub.
// vercel.json rewrites /icons/<name>.png to /api/icon?name=<name>.png
import { ICON_BUFFERS } from "../src/icons.mjs";

export default function handler(req, res) {
  const url = new URL(req.url || "/", "http://localhost");
  const name = url.searchParams.get("name") || "";
  const icon = ICON_BUFFERS[name];
  if (!icon) {
    res.statusCode = 404;
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ error: "icon not found" }));
  }
  res.setHeader("Content-Type", "image/png");
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.end(icon);
}
