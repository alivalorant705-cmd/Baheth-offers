// Vercel serverless function: GET /api/health (same shape as server.mjs).
import { configuredProvider } from "../src/search.mjs";

export default function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({
    ok: true,
    provider: configuredProvider(),
    providerConfigured: Boolean(configuredProvider()),
    demoMode: process.env.DEMO_MODE === "true",
  }));
}
