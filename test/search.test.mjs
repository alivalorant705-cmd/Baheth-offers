import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { configuredProvider, searchOffers, tavilySearch } from "../src/search.mjs";

test("Tavily هو الخيار الأول عند وجود مفتاحه", () => {
  assert.equal(configuredProvider({ TAVILY_API_KEY: "x" }), "tavily");
  assert.equal(configuredProvider({ SEARCH_PROVIDER: "tavily", TAVILY_API_KEY: "x" }), "tavily");
  assert.equal(configuredProvider({ SEARCH_PROVIDER: "brave", BRAVE_API_KEY: "x" }), "brave");
  assert.equal(configuredProvider({}), null);
  assert.equal(configuredProvider({ SEARCH_PROVIDER: "tavily" }), null);
});

test("محاكاة استجابة Tavily دون مفتاح حقيقي", async () => {
  let seen;
  const fakeFetch = async (url, opts) => {
    seen = { url, opts };
    return {
      ok: true,
      json: async () => ({
        results: [
          { title: "كلوركس 8.20 ريال", url: "https://example.com/clorox", content: "السعر 8.20 ريال", favicon: "https://example.com/f.ico" },
          { title: "كلوركس", url: "https://shop.example/item", content: "بدون سعر" },
        ],
      }),
    };
  };
  const out = await tavilySearch("كلوركس السعودية", { apiKey: "test-key", fetchImpl: fakeFetch });
  assert.equal(seen.url, "https://api.tavily.com/search");
  assert.equal(seen.opts.method, "POST");
  assert.equal(seen.opts.headers.Authorization, "Bearer test-key");
  const body = JSON.parse(seen.opts.body);
  assert.equal(body.search_depth, "basic"); // 1 credit
  assert.equal(body.max_results, 20);
  assert.equal(out.length, 2);
  assert.equal(out[0].snippet, "السعر 8.20 ريال");
  assert.equal(out[0].image, "https://example.com/f.ico");
  assert.equal(await tavilySearch("x", { apiKey: "", fetchImpl: fakeFetch }), null);
});

test("بحث كامل عبر Tavily المحاكى يرتب ويستخرج السعر", async () => {
  const realFetch = globalThis.fetch;
  const saved = { ...process.env };
  process.env.SEARCH_PROVIDER = "tavily";
  process.env.TAVILY_API_KEY = "test-key";
  delete process.env.DEMO_MODE;
  globalThis.fetch = async (url) => {
    if (String(url).includes("api.tavily.com")) {
      return {
        ok: true,
        json: async () => ({
          results: [
            { title: "Clorox كلوركس 12 ريال", url: "https://a.example/1", content: "12 ريال" },
            { title: "Clorox كلوركس 8 ريال", url: "https://b.example/2", content: "8 ريال" },
          ],
        }),
      };
    }
    throw new Error("page fetch blocked in test"); // price stays unverified
  };
  try {
    const r = await searchOffers({ q: "كلور", category: "stuff" });
    assert.equal(r.configured, true);
    assert.equal(r.exact[0].price, 8);
    assert.equal(r.exact[0].priceVerified, false);
  } finally {
    globalThis.fetch = realFetch;
    process.env = saved;
  }
});

test("غياب مفتاح Tavily لا يخترع عروضًا", async () => {
  const saved = { ...process.env };
  delete process.env.TAVILY_API_KEY;
  delete process.env.BRAVE_API_KEY;
  delete process.env.SERPAPI_KEY;
  delete process.env.DEMO_MODE;
  process.env.SEARCH_PROVIDER = "tavily";
  try {
    const r = await searchOffers({ q: "كلوركس", category: "stuff" });
    assert.equal(r.configured, false);
    assert.deepEqual(r.exact, []);
    assert.deepEqual(r.alternatives, []);
  } finally { process.env = saved; }
});

test("render.yaml جاهز للنشر المجاني والمفاتيح sync:false", async () => {
  const y = await readFile(new URL("../render.yaml", import.meta.url), "utf8");
  assert.match(y, /type: web/);
  assert.match(y, /runtime: node/);
  assert.match(y, /plan: free/);
  assert.match(y, /startCommand: npm start/);
  assert.match(y, /healthCheckPath: \/api\/health/);
  assert.match(y, /key: TAVILY_API_KEY\s*\n\s*sync: false/);
  assert.doesNotMatch(y, /tvly-[A-Za-z0-9]/);
});

test("الخادم يستمع على PORT و0.0.0.0 وبانر التثبيت موجود", async () => {
  const server = await readFile(new URL("../server.mjs", import.meta.url), "utf8");
  assert.match(server, /process\.env\.PORT/);
  assert.match(server, /listen\(PORT, "0\.0\.0\.0"/);
  const html = await readFile(new URL("../public/index.html", import.meta.url), "utf8");
  const app = await readFile(new URL("../public/app.js", import.meta.url), "utf8");
  assert.match(html, /id="installBanner"/);
  assert.match(html, /id="installNow"/);
  assert.match(app, /beforeinstallprompt/);
  assert.match(app, /installDismissed/);
  assert.match(app, /deferredInstall\.prompt\(\)/);
});

test("بحث موضة عبر Tavily المحاكى: فستان مرتب مع ماركة ومقاس ومحلي", async () => {
  const realFetch = globalThis.fetch;
  const saved = { ...process.env };
  process.env.SEARCH_PROVIDER = "tavily";
  process.env.TAVILY_API_KEY = "test-key";
  delete process.env.DEMO_MODE;
  let body;
  globalThis.fetch = async (url, opts) => {
    if (String(url).includes("api.tavily.com")) {
      body = JSON.parse(opts.body);
      return {
        ok: true,
        json: async () => ({
          images: ["https://img.example/dress.jpg"],
          results: [
            { title: "فستان نسائي أسود مقاس L - Namshi نمشي 249 ريال", url: "https://www.namshi.com/dress", content: "فستان نسائي مقاس L بسعر 249 ريال" },
            { title: "فستان نسائي أحمر مقاس M - Shein 79 ريال", url: "https://ar.shein.com/dress", content: "فستان نسائي أحمر مقاس M بسعر 79 ريال" },
            { title: "فستان نسائي من مصدر أسعار 99 ريال", url: "https://pricena.com/dress", content: "99 ريال" },
          ],
        }),
      };
    }
    throw new Error("page fetch blocked in test");
  };
  try {
    const r = await searchOffers({ q: "فستان", category: "fashion" });
    assert.equal(body.include_images, true);
    assert.match(body.query, /ملابس|فساتين/);
    assert.equal(r.exact[0].price, 79);
    assert.equal(r.exact[0].brand, "Shein");
    assert.equal(r.exact[0].size, "M");
    assert.equal(r.exact[0].gender, "women");
    assert.equal(r.exact[0].official, true);
    const namshi = r.exact.find((o) => o.brand === "Namshi");
    assert.equal(namshi.local, true);
    const agg = r.exact.find((o) => o.sourceLabel);
    assert.equal(agg.official, false);
    assert.match(agg.sourceLabel, /pricena/);
  } finally {
    globalThis.fetch = realFetch;
    process.env = saved;
  }
});

test("واجهة الموضة موجودة بالعربي والإنجليزي مع فلاتر مقاس وفئة", async () => {
  const app = await readFile(new URL("../public/app.js", import.meta.url), "utf8");
  assert.match(app, /fashion:"👗 الموضة"/);
  assert.match(app, /fashion:"👗 Fashion"/);
  assert.match(app, /"appliances","fashion"/);
  assert.match(app, /id="fSize"/);
  assert.match(app, /id="fGender"/);
  assert.match(app, /clearFilters/);
});

test("بحث جمال عبر Tavily المحاكى: كريم مرتب مع ماركة ونوع وحجم ومحلي", async () => {
  const realFetch = globalThis.fetch;
  const saved = { ...process.env };
  process.env.SEARCH_PROVIDER = "tavily";
  process.env.TAVILY_API_KEY = "test-key";
  delete process.env.DEMO_MODE;
  let body;
  globalThis.fetch = async (url, opts) => {
    if (String(url).includes("api.tavily.com")) {
      body = JSON.parse(opts.body);
      return {
        ok: true,
        json: async () => ({
          images: ["https://img.example/cream.jpg"],
          results: [
            { title: "كريم واقي شمس La Roche-Posay لاروش 50 مل - وجوه 95 ريال", url: "https://www.faces.com/cream", content: "كريم واقي شمس 50 مل بسعر 95 ريال" },
            { title: "كريم جسم Nivea نيفيا 400 مل - نايس ون 32 ريال", url: "https://niceonesa.com/cream", content: "كريم جسم 400 مل بسعر 32 ريال" },
            { title: "كريم مرطب من مصدر أسعار 50 ريال", url: "https://pricena.com/cream", content: "50 ريال" },
          ],
        }),
      };
    }
    throw new Error("page fetch blocked in test");
  };
  try {
    const r = await searchOffers({ q: "كريم", category: "beauty" });
    assert.equal(body.include_images, true);
    assert.match(body.query, /كريمات|مكياج/);
    assert.equal(r.exact[0].price, 32);
    assert.equal(r.exact[0].brand, "Nivea");
    assert.equal(r.exact[0].type, "creams");
    assert.equal(r.exact[0].volume, "400ml");
    assert.equal(r.exact[0].local, true);
    assert.equal(r.exact[0].official, true);
    const agg = r.exact.find((o) => o.sourceLabel);
    assert.equal(agg.official, false);
    assert.match(agg.sourceLabel, /pricena/);
  } finally {
    globalThis.fetch = realFetch;
    process.env = saved;
  }
});

test("واجهة الجمال موجودة بالعربي والإنجليزي مع فلتر نوع المنتج", async () => {
  const app = await readFile(new URL("../public/app.js", import.meta.url), "utf8");
  assert.match(app, /beauty:"💄 الجمال"/);
  assert.match(app, /beauty:"💄 Beauty"/);
  assert.match(app, /"fashion","beauty"/);
  assert.match(app, /id="fType"/);
  assert.match(app, /clearFilters/);
});

test("بحث أطفال وفن ورياضة عبر Tavily المحاكى: مرتب مع ماركة ونوع ومحلي ومصدر سعر", async () => {
  const cases = [
    { q: "حفاضة", category: "baby", hint: /مستلزمات أطفال|حفاضات/, type: "diapers",
      results: [
        { title: "حفاضة Pampers بامبرز مقاس 3 - ممزورلد 89 ريال", url: "https://www.mumzworld.com/diaper", content: "حفاضة مقاس 3 عمر 6-11 شهر بسعر 89 ريال" },
        { title: "حفاضة BabyJoy بيبي جوي مقاس 3 - النهدي 59 ريال", url: "https://www.nahdi.sa/diaper", content: "حفاضة مقاس 3 بسعر 59 ريال" },
        { title: "حفاضة من مصدر أسعار 70 ريال", url: "https://pricena.com/diaper", content: "70 ريال" },
      ], cheapestBrand: "BabyJoy" },
    { q: "ألوان مائية", category: "art", hint: /ألوان رسم|كانفس/, type: "watercolor",
      results: [
        { title: "ألوان مائية Faber-Castell فابير كاستل 24 لون - جرير 65 ريال", url: "https://www.jarir.com/watercolor", content: "ألوان مائية 24 لون بسعر 65 ريال" },
        { title: "ألوان مائية Staedtler ستدلر 12 لون - جرير 39 ريال", url: "https://www.jarir.com/watercolor2", content: "ألوان مائية 12 لون بسعر 39 ريال" },
        { title: "ألوان مائية من مصدر أسعار 50 ريال", url: "https://pricena.com/watercolor", content: "50 ريال" },
      ], cheapestBrand: "Staedtler" },
    { q: "كرة قدم", category: "sports", hint: /رياضة|كرات/, type: "football",
      results: [
        { title: "كرة قدم Adidas اديداس مقاس 5 - ديكاتلون 129 ريال", url: "https://www.decathlon.sa/football", content: "كرة قدم مقاس 5 بسعر 129 ريال" },
        { title: "كرة قدم Puma بوما مقاس 4 - الشمس والرمال 79 ريال", url: "https://www.sunandsandsports.com/football", content: "كرة قدم مقاس 4 بسعر 79 ريال" },
        { title: "كرة قدم من مصدر أسعار 90 ريال", url: "https://pricena.com/football", content: "90 ريال" },
      ], cheapestBrand: "Puma" },
  ];
  const realFetch = globalThis.fetch;
  const saved = { ...process.env };
  process.env.SEARCH_PROVIDER = "tavily";
  process.env.TAVILY_API_KEY = "test-key";
  delete process.env.DEMO_MODE;
  try {
    for (const c of cases) {
      let body;
      globalThis.fetch = async (url, opts) => {
        if (String(url).includes("api.tavily.com")) {
          body = JSON.parse(opts.body);
          return { ok: true, json: async () => ({ images: ["https://img.example/x.jpg"], results: c.results }) };
        }
        throw new Error("page fetch blocked in test");
      };
      const r = await searchOffers({ q: c.q, category: c.category });
      assert.equal(body.include_images, true, c.category);
      assert.match(body.query, c.hint, c.category);
      assert.equal(r.category, c.category);
      assert.equal(r.exact[0].brand, c.cheapestBrand, c.category);
      assert.equal(r.exact[0].type, c.type, c.category);
      assert.equal(r.exact[0].local, true, c.category);
      assert.equal(r.exact[0].official, true, c.category);
      assert.equal(r.exact[0].priceVerified, false, c.category);
      const agg = r.exact.find((o) => o.sourceLabel);
      assert.equal(agg.official, false, c.category);
      assert.match(agg.sourceLabel, /pricena/, c.category);
      const prices = r.exact.map((o) => o.price);
      assert.deepEqual(prices, [...prices].sort((a, b) => a - b), c.category);
    }
  } finally {
    globalThis.fetch = realFetch;
    process.env = saved;
  }
});

test("واجهة الأقسام العشرة بالعربي والإنجليزي مع فلاتر عمر ونوع ومقاس", async () => {
  const app = await readFile(new URL("../public/app.js", import.meta.url), "utf8");
  assert.match(app, /baby:"👶 العناية بالأطفال"/);
  assert.match(app, /art:"🎨 الفن"/);
  assert.match(app, /sports:"⚽ الرياضة"/);
  assert.match(app, /baby:"👶 Baby Care"/);
  assert.match(app, /art:"🎨 Art"/);
  assert.match(app, /sports:"⚽ Sports"/);
  assert.match(app, /"beauty","baby","art","sports"/);
  assert.match(app, /id="fAge"/);
  assert.match(app, /id="fType"/);
  assert.match(app, /id="fSize"/);
  assert.match(app, /clearFilters/);
  const css = await readFile(new URL("../public/styles.css", import.meta.url), "utf8");
  assert.match(css, /#tabs\{display:grid/);
  assert.match(css, /repeat\(3,1fr\)/);
});

test("بحث كرات الدوريات عبر Tavily المحاكى: لعبة FC مستبعدة والكرات الحقيقية مرتبة", async () => {
  const cases = [
    { q: "كرة دوري الانجليزي", queryRe: /Premier League/, understoodRe: /للدوري الإنجليزي/,
      results: [
        { title: "EA Sports FC 26 لعبة بلايستيشن 5 - جرير 249 ريال", url: "https://www.jarir.com/fc26", content: "لعبة كرة قدم إلكترونية بسعر 249 ريال" },
        { title: "كرة قدم رسمية Premier League الدوري الإنجليزي Nike - الشمس والرمال 149 ريال", url: "https://www.sunandsandsports.com/pl-ball", content: "كرة الدوري الإنجليزي الرسمية مقاس 5 بسعر 149 ريال" },
        { title: "كرة الدوري الانجليزي مقاس 5 - ديكاتلون 99 ريال", url: "https://www.decathlon.sa/pl-ball", content: "كرة قدم مقاس 5 بسعر 99 ريال" },
        { title: "بطاقة نقاط FC Points - متجر ألعاب 50 ريال", url: "https://games.example/fc-points", content: "نقاط شحن بسعر 50 ريال" },
      ], prices: [99, 149] },
    { q: "كرة البريمر ليق", queryRe: /Premier League/, understoodRe: /البريمر ليق/,
      results: [
        { title: "League of Legends RP بطاقة ليق أوف ليجندز - متجر ألعاب 45 ريال", url: "https://games.example/lol-rp", content: "نقاط Riot Points بسعر 45 ريال" },
        { title: "كرة قدم رسمية Premier League البريمر ليق Nike - الشمس والرمال 149 ريال", url: "https://www.sunandsandsports.com/pl-ball", content: "كرة الدوري الإنجليزي الرسمية مقاس 5 بسعر 149 ريال" },
        { title: "كرة البريمر ليق مقاس 5 - ديكاتلون 99 ريال", url: "https://www.decathlon.sa/pl-ball", content: "كرة قدم مقاس 5 بسعر 99 ريال" },
      ], prices: [99, 149] },
    { q: "كرة بريمر ليق", queryRe: /Premier League/, understoodRe: /البريمر ليق/,
      results: [
        { title: "LoL League of Legends نقاط شحن - متجر ألعاب 60 ريال", url: "https://games.example/lol-points", content: "بطاقة شحن بسعر 60 ريال" },
        { title: "كرة الدوري الإنجليزي Premier League رسمية - ديكاتلون 119 ريال", url: "https://www.decathlon.sa/pl-ball2", content: "كرة قدم مقاس 5 بسعر 119 ريال" },
        { title: "كرة بريمر ليق Nike مقاس 5 - الشمس والرمال 169 ريال", url: "https://www.sunandsandsports.com/pl-ball2", content: "كرة قدم رسمية بسعر 169 ريال" },
      ], prices: [119, 169] },
    { q: "كرة دوري ابطال اوروبا", queryRe: /Champions League/, understoodRe: /لدوري أبطال أوروبا/,
      results: [
        { title: "FIFA 24 فيفا 24 لعبة PS5 - متجر ألعاب 199 ريال", url: "https://games.example/fifa24", content: "لعبة بسعر 199 ريال" },
        { title: "كرة قدم رسمية دوري أبطال أوروبا Champions League Adidas - ديكاتلون 179 ريال", url: "https://www.decathlon.sa/ucl-ball", content: "كرة دوري ابطال اوروبا مقاس 5 بسعر 179 ريال" },
        { title: "كرة دوري ابطال اوروبا مقاس 5 - الشمس والرمال 129 ريال", url: "https://www.sunandsandsports.com/ucl-ball", content: "كرة قدم مقاس 5 بسعر 129 ريال" },
      ], prices: [129, 179] },
    { q: "كرة الدوري الاسباني", queryRe: /La Liga/, understoodRe: /للدوري الإسباني/,
      results: [
        { title: "EA FC 25 Ultimate Team نقاط - متجر ألعاب 75 ريال", url: "https://games.example/fc25-points", content: "نقاط لعبة بسعر 75 ريال" },
        { title: "كرة قدم رسمية La Liga الدوري الإسباني Puma - الشمس والرمال 159 ريال", url: "https://www.sunandsandsports.com/laliga-ball", content: "كرة الدوري الاسباني مقاس 5 بسعر 159 ريال" },
        { title: "كرة الدوري الاسباني مقاس 5 - ديكاتلون 109 ريال", url: "https://www.decathlon.sa/laliga-ball", content: "كرة قدم مقاس 5 بسعر 109 ريال" },
      ], prices: [109, 159] },
  ];
  const realFetch = globalThis.fetch;
  const saved = { ...process.env };
  process.env.SEARCH_PROVIDER = "tavily";
  process.env.TAVILY_API_KEY = "test-key";
  delete process.env.DEMO_MODE;
  try {
    for (const c of cases) {
      let body;
      globalThis.fetch = async (url, opts) => {
        if (String(url).includes("api.tavily.com")) {
          body = JSON.parse(opts.body);
          return { ok: true, json: async () => ({ images: ["https://img.example/ball.jpg"], results: c.results }) };
        }
        throw new Error("page fetch blocked in test");
      };
      const r = await searchOffers({ q: c.q, category: "sports" });
      assert.match(body.query, c.queryRe, c.q);
      assert.match(body.query, /كرة قدم رسمية/, c.q);
      assert.match(r.understoodAs, c.understoodRe, c.q);
      assert.match(r.understoodAs, /مو لعبة/, c.q);
      assert.deepEqual(r.exact.map((o) => o.price), c.prices, c.q);
      const all = [...r.exact, ...r.alternatives];
      assert.ok(all.every((o) => !/EA Sports FC|EA FC|FIFA 24|FC Points|Ultimate Team|League of Legends|ليق أوف ليجندز|لعبة/.test(o.title)), c.q);
      assert.ok(r.exact.every((o) => o.local && o.type === "football" || o.type === "ball"), c.q);
    }
  } finally {
    globalThis.fetch = realFetch;
    process.env = saved;
  }
});
