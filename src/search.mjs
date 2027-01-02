// Live search layer. Needs a provider key from environment variables.
// Default/first choice: Tavily (TAVILY_API_KEY; SEARCH_PROVIDER=tavily or unset).
// Optional alternatives: SEARCH_PROVIDER=brave (BRAVE_API_KEY) or serpapi (SERPAPI_KEY).
// With no provider and DEMO_MODE not set, search returns a clear
// "not configured" state — it never invents prices or offers.
import { expandQuery, classifyOffer, isLocalStore, extractPriceSAR, sortOffers, isCoffeeQuery, COFFEE_TYPES, detectBrand, fashionAttributes, detectBeautyBrand, beautyAttributes, categoryAttributes, detectCategoryBrand } from "./lib.mjs";
import { DEMO } from "./demo.mjs";

const CATEGORY_HINT = {
  stuff: "السعودية سعر شراء",
  food: "السعودية منيو سعر مطعم",
  codes: "كود خصم السعودية",
  games: "السعودية سعر شراء رسمي",
  appliances: "السعودية سعر مكيفات أجهزة إكسترا المنيع",
  fashion: "السعودية ملابس فساتين عبايات أحذية شنط سعر شراء شي إن نمشي زارا سنتربوينت أناس",
  beauty: "السعودية كريمات مكياج عناية عطور سعر شراء سيفورا نايس ون النهدي وجوه",
  baby: "السعودية مستلزمات أطفال رضاعات حفاضات عربيات سعر شراء ممزورلد بيبي شوب مذركير النهدي",
  art: "السعودية ألوان رسم فرش كانفس كراسات سعر شراء جرير قرطاسية فن",
  sports: "السعودية منتجات رياضية حقيقية كرات أحذية رياضية دمبلز سعر شراء الشمس والرمال ديكاتلون نايك أديداس",
};

// Price aggregators are labelled «مصدر السعر», never as the official store.
const AGGREGATORS = /(pricena|yaoota|kanbkam|pricesaudi|arabicmenu|saudimenu|hungerstation|jahez|toyou|thechefz|mrsool)/i;

function enrichFashion(offer) {
  const attrs = fashionAttributes(`${offer.title || ""} ${offer.snippet || ""}`);
  return {
    ...offer,
    brand: offer.brand || detectBrand(`${offer.title || ""} ${offer.store || ""} ${offer.url || ""}`),
    size: offer.size || attrs.sizes[0] || null,
    sizes: offer.sizes?.length ? offer.sizes : attrs.sizes,
    gender: offer.gender || attrs.gender,
    color: offer.color || attrs.colors[0] || null,
  };
}

function enrichBeauty(offer) {
  const attrs = beautyAttributes(`${offer.title || ""} ${offer.snippet || ""}`);
  return {
    ...offer,
    brand: offer.brand || detectBeautyBrand(`${offer.title || ""} ${offer.store || ""} ${offer.url || ""}`),
    type: offer.type || attrs.type,
    volume: offer.volume || attrs.volumes[0] || null,
    shade: offer.shade || attrs.shades[0] || null,
    color: offer.color || attrs.colors[0] || null,
  };
}

function enrichCategory(category, offer) {
  if (category === "fashion") return { ...enrichFashion(offer), category };
  if (category === "beauty") return { ...enrichBeauty(offer), category };
  const attrs = categoryAttributes(category, `${offer.title || ""} ${offer.snippet || ""}`);
  if (!attrs) return { ...offer, category };
  return {
    ...offer,
    category,
    brand: offer.brand || detectCategoryBrand(category, `${offer.title || ""} ${offer.store || ""} ${offer.url || ""}`),
    type: offer.type || attrs.type,
    size: offer.size || attrs.sizes?.[0] || null,
    sizes: offer.sizes?.length ? offer.sizes : (attrs.sizes || []),
    age: offer.age || attrs.ages?.[0] || null,
    ages: offer.ages?.length ? offer.ages : (attrs.ages || []),
    count: offer.count || attrs.counts?.[0] || null,
    weight: offer.weight || attrs.weights?.[0] || null,
    gender: offer.gender || attrs.gender || null,
    color: offer.color || attrs.colors?.[0] || null,
  };
}

// Ready-made game accounts and loot boxes are never surfaced.
const BLOCKED = /(حساب\s*(جاهز|للبيع)|بيع\s*حساب|account\s*for\s*sale|buy\s*account|loot\s*box|صندوق\s*حظ)/i;
// Stock-market / finance pages are never shopping offers (unless the user
// explicitly searched for أسهم).
const FINANCE = /(شراء\s*(ال)?أسهم|بيع\s*(ال)?أسهم|سعر\s*السهم|أسهم\s*(شركة|اليوم|السعودية)|تداول|البورصة|سوق\s*الأسهم|مؤشر\s*تاسي|tadawul|stock\s*(price|market)|buy\s*shares|share\s*price|valuation|simplywall|zacks|seekingalpha|fool\.com|investing\.com|tradingview|argaam|أرقام.*سهم|lightyear\.com|nasdaq\.com|marketwatch|bloomberg|finance\.yahoo|stockanalysis|companiesmarketcap|macrotrends|wsj\.com\/market|\/stock\/|\/stocks\/)/i;

function domainOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; }
}

export function configuredProvider(env = process.env) {
  const provider = (env.SEARCH_PROVIDER || "").toLowerCase();
  if (provider === "brave") return env.BRAVE_API_KEY ? "brave" : null;
  if (provider === "serpapi") return env.SERPAPI_KEY ? "serpapi" : null;
  if (provider === "tavily" || provider === "") return env.TAVILY_API_KEY ? "tavily" : null;
  return null;
}

// Tavily Search API: POST https://api.tavily.com/search with a Bearer key.
// search_depth "basic" costs 1 credit (free plan: 1,000 credits/month).
export async function tavilySearch(query, { apiKey = process.env.TAVILY_API_KEY, fetchImpl = fetch, includeImages = false } = {}) {
  if (!apiKey) return null;
  const r = await fetchImpl("https://api.tavily.com/search", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      query,
      search_depth: "basic",
      max_results: 20,
      include_answer: false,
      include_images: includeImages,
      topic: "general",
    }),
  });
  if (!r.ok) throw new Error(`Tavily API ${r.status}`);
  const j = await r.json();
  const images = (j.images || []).map((im) => (typeof im === "string" ? im : im?.url)).filter(Boolean);
  return (j.results || []).map((x, i) => ({
    title: x.title, url: x.url, snippet: x.content || "",
    image: x.favicon || images[i] || null,
  }));
}

async function providerSearch(query, category = "") {
  const provider = configuredProvider();
  if (provider === "tavily") return tavilySearch(query, { includeImages: ["fashion", "beauty", "baby", "art", "sports"].includes(category) });
  if (provider === "brave") {
    const u = new URL("https://api.search.brave.com/res/v1/web/search");
    u.searchParams.set("q", query); u.searchParams.set("count", "20");
    u.searchParams.set("country", "SA"); u.searchParams.set("search_lang", "ar");
    const r = await fetch(u, { headers: { "X-Subscription-Token": process.env.BRAVE_API_KEY, Accept: "application/json" } });
    if (!r.ok) throw new Error(`Brave API ${r.status}`);
    const j = await r.json();
    return (j.web?.results || []).map((x) => ({ title: x.title, url: x.url, snippet: x.description || "", image: x.thumbnail?.src || null }));
  }
  if (provider === "serpapi") {
    const u = new URL("https://serpapi.com/search.json");
    u.searchParams.set("q", query); u.searchParams.set("engine", "google");
    u.searchParams.set("gl", "sa"); u.searchParams.set("hl", "ar");
    u.searchParams.set("api_key", process.env.SERPAPI_KEY);
    const r = await fetch(u);
    if (!r.ok) throw new Error(`SerpAPI ${r.status}`);
    const j = await r.json();
    return (j.organic_results || []).map((x) => ({ title: x.title, url: x.link, snippet: x.snippet || "", image: x.thumbnail || null }));
  }
  return null; // not configured
}

// Best-effort price verification: fetch the offer page and check the same
// price appears there. Any failure leaves priceVerified=false (⚠️ in UI).
async function verifyPrice(offer) {
  if (!/^https:\/\//.test(offer.url || "")) return offer;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4000);
    const r = await fetch(offer.url, { signal: ctrl.signal, headers: { "User-Agent": "Mozilla/5.0 BahethOffers/1.0" } });
    clearTimeout(t);
    if (!r.ok) return offer;
    const text = (await r.text()).slice(0, 400000).replace(/<[^>]+>/g, " ");
    const found = extractPriceSAR(text);
    if (offer.price == null && found != null) { offer.price = found; offer.priceVerified = true; }
    else if (found != null && Math.abs(found - offer.price) < 0.01) offer.priceVerified = true;
  } catch { /* stays unverified */ }
  return offer;
}

export async function searchOffers({ q, category, city = "" }) {
  const expansion = expandQuery(q, category);
  const cat = expansion.forcedCategory || category;
  const demoMode = process.env.DEMO_MODE === "true";

  let raw;
  if (demoMode) {
    // Demo catalogue is tiny; keep only items related to the query so
    // unrelated demo rows never appear as offers or alternatives.
    const words = expansion.original.toLowerCase().split(/\s+/).filter((w) => w.length >= 2);
    raw = (DEMO[cat] || [])
      .filter((o) => {
        const hay = `${o.title} ${o.store}`.toLowerCase();
        const squashed = hay.replace(/[\s\-_]+/g, "");
        return words.some((w) => hay.includes(w) || squashed.includes(w.replace(/[\s\-_]+/g, ""))) ||
          (expansion.mustMatch || []).some((m) => hay.includes(m.toLowerCase())) ||
          (isCoffeeQuery(q) && COFFEE_TYPES.some((c) => hay.includes(c.split(" ")[0])));
      })
      .map((o) => {
        const base = { ...o, snippet: o.title, official: false, sourceLabel: "بيانات تجريبية" };
        return enrichCategory(cat, base);
      });
  } else {
    const query = `${expansion.expanded} ${CATEGORY_HINT[cat] || ""} ${city} -أسهم -تداول -بورصة`.trim();
    const results = await providerSearch(query, cat);
    if (results === null) {
      return { configured: false, demo: false, category: cat, understoodAs: expansion.understoodAs, exact: [], alternatives: [] };
    }
    raw = results.map((x) => {
      const domain = domainOf(x.url);
      const aggregator = AGGREGATORS.test(domain);
      const base = {
        title: x.title, url: x.url, image: x.image, snippet: x.snippet,
        store: detectCategoryBrand(cat, domain) || detectBrand(domain) || domain,
        price: extractPriceSAR(`${x.title} ${x.snippet}`),
        currency: "SAR", local: isLocalStore(domain), priceVerified: false,
        // Link goes to the result page itself; aggregators are labelled
        // «مصدر السعر» in the UI, store domains as the official site.
        official: !aggregator,
        sourceLabel: aggregator ? domain : null,
      };
      return enrichCategory(cat, base);
    });
  }

  const SOCIAL = /(tiktok\.com|instagram\.com|youtube\.com|youtu\.be|facebook\.com|x\.com|twitter\.com|snapchat\.com)/i;
  const FOREIGN = /\.(sg|my|id|ph|vn|th|in|pk|bd|lk|ae|kw|qa|bh|om|eg|jo)(\/|$)|fairprice|ntuc/i;
  const wantsStocks = /سهم|أسهم|تداول|بورصة/.test(q);
  let offers = raw.filter((o) => !BLOCKED.test(`${o.title} ${o.snippet || ""}`) &&
    (wantsStocks || !FINANCE.test(`${o.title} ${o.snippet || ""} ${o.url || ""}`)) && !FOREIGN.test(o.url || "") && !SOCIAL.test(o.url || ""));
  if (expansion.storeOnly) {
    const s = expansion.storeOnly.toLowerCase();
    offers = offers.filter((o) => `${o.store} ${o.title}`.toLowerCase().includes(s) ||
      (expansion.mustMatch || []).some((m) => `${o.store} ${o.title}`.toLowerCase().includes(m)));
  }
  const exact = [], alternatives = [];
  for (const o of offers) {
    const cls = classifyOffer(o, expansion);
    if (cls === "exact") exact.push(o);
    else if (cls === "alternative") alternatives.push({ ...o, differentVersion: true });
  }
  if (!demoMode) await Promise.all([...exact, ...alternatives].slice(0, 24).map(verifyPrice));
  return {
    configured: true, demo: demoMode, category: cat,
    understoodAs: expansion.understoodAs,
    coffeeTypes: cat === "food" && isCoffeeQuery(q) ? COFFEE_TYPES : null,
    exact: sortOffers(exact), alternatives: sortOffers(alternatives),
  };
}
