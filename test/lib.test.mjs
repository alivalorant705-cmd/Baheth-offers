import { test } from "node:test";
import assert from "node:assert/strict";
import { CATEGORIES, expandQuery, classifyOffer, filterOffers, extractPriceSAR, isLocalStore, fashionAttributes, beautyAttributes, babyAttributes, artAttributes, sportsAttributes, isVideoGameOffer } from "../src/lib.mjs";
import { searchOffers } from "../src/search.mjs";

test("كود في الألعاب = Call of Duty", () => {
  const e = expandQuery("كود", "games");
  assert.match(e.expanded, /Call of Duty/);
  assert.equal(e.forcedCategory, null);
});

test("كود خصم نون يروح للأكواد ونون فقط", () => {
  const e = expandQuery("كود خصم نون", "games");
  assert.equal(e.forcedCategory, "codes");
  assert.equal(e.storeOnly, "نون");
});

test("فالو = Valorant وكلور = كلوركس وماك = ماكدونالدز", () => {
  assert.match(expandQuery("فالو", "games").expanded, /Valorant/);
  assert.match(expandQuery("كلور", "stuff").expanded, /Clorox/);
  assert.match(expandQuery("ماك", "food").expanded, /McDonald/);
  assert.match(expandQuery("هنقر", "codes").expanded, /HungerStation/);
});

test("روكت = Rocket League فقط، وليق/لول = League of Legends", () => {
  const rocket = expandQuery("روكت", "games");
  assert.match(rocket.expanded, /Rocket League/);
  assert.equal(classifyOffer({ title: "League of Legends RP", store: "x" }, rocket), "excluded");
  assert.equal(classifyOffer({ title: "Rocket League Credits", store: "x" }, rocket), "exact");
  assert.match(expandQuery("ليق", "games").expanded, /League of Legends/);
  assert.match(expandQuery("لول", "games").expanded, /League of Legends/);
});

test("موديل مختلف يطلع بديلًا لا نتيجة أساسية", () => {
  const e = expandQuery("5060ti gaming trio", "stuff");
  assert.equal(classifyOffer({ title: "RTX 5060 Ti ASUS Dual", store: "x" }, e), "alternative");
  assert.equal(classifyOffer({ title: "RTX 5060 Ti Gaming Trio", store: "x" }, e), "exact");
});

test("استخراج السعر والمتجر المحلي", () => {
  assert.equal(extractPriceSAR("السعر 8.20 ريال"), 8.2);
  assert.equal(extractPriceSAR("SAR 1,299"), 1299);
  assert.equal(extractPriceSAR("بدون سعر"), null);
  assert.equal(isLocalStore("carrefourksa.com"), true);
  assert.equal(isLocalStore("example.com"), false);
});

test("فلاتر الأجهزة: شركة وسعر", () => {
  const offers = [
    { title: "مكيف جري", brand: "Gree", price: 2599 },
    { title: "مكيف يورك", brand: "York", price: 1725 },
    { title: "مكيف سامسونج", brand: "Samsung", price: 3499 },
  ];
  assert.equal(filterOffers(offers, { brand: "York" }).length, 1);
  assert.equal(filterOffers(offers, { min: 1500, max: 2000 }).length, 1);
  assert.equal(filterOffers(offers, {}).length, 3);
});

test("بدون مزود وبدون وضع تجريبي: لا أسعار مخترعة", async () => {
  delete process.env.SEARCH_PROVIDER; delete process.env.DEMO_MODE;
  delete process.env.TAVILY_API_KEY; delete process.env.BRAVE_API_KEY; delete process.env.SERPAPI_KEY;
  const r = await searchOffers({ q: "كلوركس", category: "stuff" });
  assert.equal(r.configured, false);
  assert.deepEqual(r.exact, []);
});

test("الوضع التجريبي موسوم ومطفأ افتراضيًا", async () => {
  process.env.DEMO_MODE = "true";
  try {
    const rocket = await searchOffers({ q: "روكت", category: "games" });
    assert.equal(rocket.demo, true);
    assert.ok(rocket.exact.every((o) => /Rocket League/.test(o.title)));
    assert.ok(!JSON.stringify(rocket).includes("League of Legends RP"));
    const noon = await searchOffers({ q: "كود خصم نون", category: "codes" });
    assert.ok(noon.exact.length >= 1);
    assert.ok(noon.exact.every((o) => o.store === "نون"));
  } finally { delete process.env.DEMO_MODE; }
});

test("قسم الموضة سادس واختصاراته مفهومة", () => {
  assert.deepEqual(CATEGORIES, ["stuff", "food", "codes", "games", "appliances", "fashion", "beauty", "baby", "art", "sports"]);
  assert.match(expandQuery("شين", "fashion").expanded, /Shein/);
  assert.match(expandQuery("نايك", "fashion").expanded, /Nike/);
  assert.match(expandQuery("اديداس", "fashion").expanded, /Adidas/);
  assert.match(expandQuery("حذاء نايك مقاس 42", "fashion").understoodAs, /Nike/);
});

test("مطابقة الموضة: المقاس واللون والفئة عند تحديدها", () => {
  const e = expandQuery("فستان نسائي أحمر مقاس M", "fashion");
  assert.equal(classifyOffer({ title: "فستان نسائي أحمر مقاس M", store: "Shein" }, e), "exact");
  assert.equal(classifyOffer({ title: "فستان نسائي أزرق مقاس M", store: "Zara" }, e), "alternative");
  assert.equal(classifyOffer({ title: "فستان نسائي أحمر مقاس L", store: "Namshi" }, e), "alternative");
  assert.equal(classifyOffer({ title: "قميص رجالي أحمر مقاس M", store: "Max" }, e), "alternative");
  const shoe = expandQuery("حذاء نايك رجالي مقاس 42", "fashion");
  assert.equal(classifyOffer({ title: "حذاء Nike رجالي مقاس 42", store: "Nike" }, shoe), "exact");
  assert.equal(classifyOffer({ title: "حذاء Nike رجالي مقاس 43", store: "Nike" }, shoe), "alternative");
  assert.deepEqual(fashionAttributes("عباية نسائية سوداء مقاس 54"),
    { sizes: ["54"], colors: ["black"], gender: "women" });
});

test("فلاتر الموضة: ماركة وسعر ومقاس وفئة", () => {
  const offers = [
    { title: "فستان نسائي أحمر مقاس M", brand: "Shein", price: 79, size: "M", gender: "women" },
    { title: "فستان سهرة نسائي أسود مقاس L", brand: "Namshi", price: 249, size: "L", gender: "women" },
    { title: "حذاء Nike رجالي مقاس 42", brand: "Nike", price: 299, size: "42", gender: "men" },
    { title: "تيشيرت أطفال أبيض", brand: "Max", price: 35, gender: "kids" },
  ];
  assert.equal(filterOffers(offers, { brand: "Shein" }).length, 1);
  assert.equal(filterOffers(offers, { max: 100 }).length, 2);
  assert.equal(filterOffers(offers, { size: "M" }).length, 1);
  assert.equal(filterOffers(offers, { gender: "women" }).length, 2);
  assert.equal(filterOffers(offers, { gender: "kids" }).length, 1);
  assert.equal(filterOffers(offers, {}).length, 4);
});

test("بحث فستان تجريبي مرتب وموسوم وفيه مقاس وفئة", async () => {
  process.env.DEMO_MODE = "true";
  try {
    const r = await searchOffers({ q: "فستان", category: "fashion" });
    assert.equal(r.demo, true);
    assert.equal(r.category, "fashion");
    assert.ok(r.exact.length >= 3);
    assert.ok(r.exact.every((o) => /فستان/.test(o.title) && o.gender === "women" && o.size));
    const prices = r.exact.map((o) => o.price);
    assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
    const shein = await searchOffers({ q: "شين", category: "fashion" });
    assert.match(shein.understoodAs, /Shein/);
    assert.ok(shein.exact.every((o) => o.brand === "Shein"));
  } finally { delete process.env.DEMO_MODE; }
});

test("قسم الجمال سابع واختصاراته مفهومة وماك فيه مكياج لا مطعم", () => {
  assert.equal(CATEGORIES[6], "beauty");
  assert.match(expandQuery("سيرافي", "beauty").expanded, /CeraVe/);
  assert.match(expandQuery("لاروش", "beauty").expanded, /La Roche-Posay/);
  assert.match(expandQuery("نيفيا", "beauty").expanded, /Nivea/);
  const mac = expandQuery("ماك", "beauty");
  assert.match(mac.expanded, /MAC Cosmetics/);
  assert.equal(classifyOffer({ title: "روج MAC ماك درجة 602", store: "Sephora" }, mac), "exact");
  assert.equal(classifyOffer({ title: "برجر ماكدونالدز McDonald's", store: "ماكدونالدز" }, mac), "excluded");
  // وفي قسم الأكل ماك تبقى ماكدونالدز
  assert.match(expandQuery("ماك", "food").expanded, /McDonald/);
});

test("مطابقة الجمال: الحجم والدرجة عند تحديدهما", () => {
  const cream = expandQuery("كريم سيرافي 50 مل", "beauty");
  assert.equal(classifyOffer({ title: "كريم مرطب CeraVe سيرافي 50 مل", store: "النهدي" }, cream), "exact");
  assert.equal(classifyOffer({ title: "كريم مرطب CeraVe سيرافي 100 مل", store: "النهدي" }, cream), "alternative");
  const lip = expandQuery("روج ماك درجة 602", "beauty");
  assert.equal(classifyOffer({ title: "روج MAC ماك درجة 602", store: "Sephora" }, lip), "exact");
  assert.equal(classifyOffer({ title: "روج MAC ماك درجة 707", store: "Sephora" }, lip), "alternative");
  assert.deepEqual(beautyAttributes("كريم واقي شمس 50 مل"),
    { type: "creams", volumes: ["50ml"], shades: [], colors: [] });
  assert.equal(beautyAttributes("روج أحمر").type, "makeup");
  assert.equal(beautyAttributes("عطر شرقي 100 مل").type, "perfume");
  assert.equal(beautyAttributes("شامبو شعر").type, "hair");
});

test("فلاتر الجمال: ماركة وسعر ونوع منتج", () => {
  const offers = [
    { title: "كريم سيرافي", brand: "CeraVe", price: 65, type: "creams" },
    { title: "روج ماك", brand: "MAC", price: 110, type: "makeup" },
    { title: "عطر شرقي", brand: "Faces", price: 249, type: "perfume" },
    { title: "شامبو لوريال", brand: "L'Oréal", price: 28, type: "hair" },
  ];
  assert.equal(filterOffers(offers, { brand: "CeraVe" }).length, 1);
  assert.equal(filterOffers(offers, { max: 100 }).length, 2);
  assert.equal(filterOffers(offers, { type: "makeup" }).length, 1);
  assert.equal(filterOffers(offers, { type: "creams" }).length, 1);
  assert.equal(filterOffers(offers, {}).length, 4);
});

test("بحث كريم تجريبي مرتب وموسوم وفيه ماركة ونوع وحجم", async () => {
  process.env.DEMO_MODE = "true";
  try {
    const r = await searchOffers({ q: "كريم", category: "beauty" });
    assert.equal(r.demo, true);
    assert.equal(r.category, "beauty");
    assert.ok(r.exact.length >= 3);
    assert.ok(r.exact.every((o) => /كريم/.test(o.title) && o.type === "creams" && o.brand && o.volume));
    const prices = r.exact.map((o) => o.price);
    assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
    const cerave = await searchOffers({ q: "سيرافي", category: "beauty" });
    assert.match(cerave.understoodAs, /CeraVe/);
    assert.ok(cerave.exact.every((o) => o.brand === "CeraVe"));
  } finally { delete process.env.DEMO_MODE; }
});

test("الأقسام العشرة واختصارات الأطفال والفن والرياضة", () => {
  assert.equal(CATEGORIES.length, 10);
  assert.deepEqual(CATEGORIES.slice(7), ["baby", "art", "sports"]);
  assert.match(expandQuery("بامبرز", "baby").expanded, /Pampers/);
  assert.match(expandQuery("بيبي جوي", "baby").expanded, /BabyJoy/);
  assert.match(expandQuery("حفاضة بامبرز مقاس 3", "baby").understoodAs, /Pampers/);
  assert.match(expandQuery("فابير كاستل", "art").expanded, /Faber-Castell/);
  assert.match(expandQuery("ستدلر", "art").expanded, /Staedtler/);
  assert.match(expandQuery("نايك", "sports").expanded, /Nike/);
  assert.match(expandQuery("اديداس", "sports").expanded, /Adidas/);
  assert.match(expandQuery("بوما", "sports").expanded, /Puma/);
  assert.equal(isLocalStore("mumzworld.com"), true);
  assert.equal(isLocalStore("jarir.com"), true);
  assert.equal(isLocalStore("decathlon.sa"), true);
});

test("مطابقة الأطفال: نوع المنتج ومقاس الحفاضة والعمر", () => {
  const e = expandQuery("حفاضة بامبرز مقاس 3", "baby");
  assert.equal(classifyOffer({ title: "حفاضة Pampers بامبرز مقاس 3", store: "ممزورلد" }, e), "exact");
  assert.equal(classifyOffer({ title: "حفاضة Pampers بامبرز مقاس 4", store: "ممزورلد" }, e), "alternative");
  assert.equal(classifyOffer({ title: "رضاعة Philips Avent", store: "مذركير" }, expandQuery("حفاضة", "baby")), "alternative");
  assert.deepEqual(babyAttributes("حفاضة مقاس 3 عمر 6-11 شهر"),
    { type: "diapers", sizes: ["3"], ages: ["6-11m"], counts: [] });
  assert.equal(babyAttributes("عربية أطفال").type, "stroller");
  assert.equal(babyAttributes("كرسي سيارة أطفال").type, "carseat");
  assert.equal(babyAttributes("حليب أطفال").type, "milk");
});

test("مطابقة الفن: نوع الألوان وعددها", () => {
  const e = expandQuery("ألوان مائية 24 لون", "art");
  assert.equal(classifyOffer({ title: "ألوان مائية Faber-Castell 24 لون", store: "جرير" }, e), "exact");
  assert.equal(classifyOffer({ title: "ألوان مائية Staedtler 12 لون", store: "جرير" }, e), "alternative");
  assert.equal(classifyOffer({ title: "ألوان زيتية 24 لون", store: "جرير" }, e), "alternative");
  assert.equal(artAttributes("كانفس 40x50 سم").type, "canvas");
  assert.deepEqual(artAttributes("كراسة رسم A4").sizes, ["A4"]);
  assert.equal(artAttributes("صلصال ملون").type, "clay");
});

test("مطابقة الرياضة: نوع الكرة والمقاس والوزن", () => {
  const ball = expandQuery("كرة قدم مقاس 5", "sports");
  assert.equal(classifyOffer({ title: "كرة قدم Nike مقاس 5", store: "الشمس والرمال" }, ball), "exact");
  assert.equal(classifyOffer({ title: "كرة سلة Wilson مقاس 7", store: "ديكاتلون" }, ball), "alternative");
  assert.equal(classifyOffer({ title: "كرة قدم Puma مقاس 4", store: "الشمس والرمال" }, ball), "alternative");
  const dumbbell = expandQuery("دمبل 5 كجم", "sports");
  assert.equal(classifyOffer({ title: "دمبل قابل للتعديل 5 كجم", store: "ديكاتلون" }, dumbbell), "exact");
  assert.equal(classifyOffer({ title: "دمبل 10 كجم", store: "ديكاتلون" }, dumbbell), "alternative");
  assert.equal(sportsAttributes("سجادة يوغا").type, "yoga");
  assert.equal(sportsAttributes("مضرب بادل").type, "racket");
});

test("فلاتر الأطفال والفن والرياضة: ماركة وسعر ونوع ومقاس وعمر", () => {
  const baby = [
    { title: "حفاضة بامبرز مقاس 3", brand: "Pampers", price: 89, type: "diapers", size: "3", age: "6-11m", category: "baby" },
    { title: "حفاضة بيبي جوي مقاس 3", brand: "BabyJoy", price: 59, type: "diapers", size: "3", age: "6-11m", category: "baby" },
    { title: "رضاعة أفنت", brand: "Philips Avent", price: 45, type: "feeding", age: "1m", category: "baby" },
  ];
  assert.equal(filterOffers(baby, { brand: "Pampers" }).length, 1);
  assert.equal(filterOffers(baby, { type: "diapers" }).length, 2);
  assert.equal(filterOffers(baby, { size: "3" }).length, 2);
  assert.equal(filterOffers(baby, { age: "6-11m" }).length, 2);
  assert.equal(filterOffers(baby, { max: 60 }).length, 2);
  const art = [
    { title: "ألوان مائية", brand: "Faber-Castell", price: 65, type: "watercolor", category: "art" },
    { title: "ألوان زيتية", brand: "Faber-Castell", price: 85, type: "oil", category: "art" },
    { title: "كانفس", brand: "Jarir", price: 34, type: "canvas", category: "art" },
  ];
  assert.equal(filterOffers(art, { type: "watercolor" }).length, 1);
  assert.equal(filterOffers(art, { brand: "Faber-Castell" }).length, 2);
  const sports = [
    { title: "كرة قدم نايك مقاس 5", brand: "Nike", price: 99, type: "football", size: "5", category: "sports" },
    { title: "كرة سلة", brand: "Wilson", price: 89, type: "basketball", size: "7", category: "sports" },
    { title: "دمبل 5 كجم", brand: "Decathlon", price: 149, type: "weights", category: "sports" },
  ];
  assert.equal(filterOffers(sports, { type: "football" }).length, 1);
  assert.equal(filterOffers(sports, { size: "5" }).length, 1);
  assert.equal(filterOffers(sports, { max: 100 }).length, 2);
});

test("بحوث تجريبية: حفاضة وألوان مائية وكرة قدم مرتبة وموسومة", async () => {
  process.env.DEMO_MODE = "true";
  try {
    const diaper = await searchOffers({ q: "حفاضة", category: "baby" });
    assert.equal(diaper.demo, true);
    assert.equal(diaper.category, "baby");
    assert.ok(diaper.exact.length >= 3);
    assert.ok(diaper.exact.every((o) => o.type === "diapers" && o.brand && o.size && o.age));
    assert.deepEqual(diaper.exact.map((o) => o.price), [...diaper.exact.map((o) => o.price)].sort((a, b) => a - b));
    assert.ok(diaper.exact.every((o) => o.local));
    const pampers = await searchOffers({ q: "بامبرز مقاس 3", category: "baby" });
    assert.match(pampers.understoodAs, /Pampers/);
    assert.ok(pampers.exact.every((o) => o.brand === "Pampers" && o.size === "3"));

    const water = await searchOffers({ q: "ألوان مائية", category: "art" });
    assert.equal(water.category, "art");
    assert.ok(water.exact.length >= 3);
    assert.ok(water.exact.every((o) => o.type === "watercolor" && o.brand && o.count));
    assert.deepEqual(water.exact.map((o) => o.price), [...water.exact.map((o) => o.price)].sort((a, b) => a - b));
    assert.ok(water.alternatives.some((o) => o.type === "oil" && o.differentVersion));
    const faber = await searchOffers({ q: "فابير كاستل", category: "art" });
    assert.match(faber.understoodAs, /Faber-Castell/);
    assert.ok(faber.exact.every((o) => o.brand === "Faber-Castell"));

    const football = await searchOffers({ q: "كرة قدم", category: "sports" });
    assert.equal(football.category, "sports");
    assert.ok(football.exact.length >= 3);
    assert.ok(football.exact.every((o) => o.type === "football" && o.brand && o.size));
    assert.deepEqual(football.exact.map((o) => o.price), [...football.exact.map((o) => o.price)].sort((a, b) => a - b));
    assert.ok(football.alternatives.some((o) => o.type === "basketball" && o.differentVersion));
    const nike = await searchOffers({ q: "نايك", category: "sports" });
    assert.match(nike.understoodAs, /Nike/);
    assert.ok(nike.exact.every((o) => o.brand === "Nike"));
  } finally { delete process.env.DEMO_MODE; }
});

test("كرة دوري الانجليزي في الرياضة = كرة رسمية حقيقية مو لعبة FC", () => {
  const e = expandQuery("كرة دوري الانجليزي", "sports");
  assert.match(e.expanded, /Premier League/);
  assert.match(e.expanded, /كرة قدم رسمية/);
  assert.match(e.understoodAs, /مو لعبة/);
  assert.equal(e.wantSportsType, "football");
  const realBall = { title: "كرة قدم رسمية Premier League الدوري الإنجليزي Nike مقاس 5", store: "الشمس والرمال", snippet: "كرة الدوري الإنجليزي الرسمية", price: 149 };
  assert.equal(classifyOffer(realBall, e), "exact");
  const genericBall = { title: "كرة الدوري الانجليزي مقاس 5", store: "ديكاتلون", snippet: "", price: 99 };
  assert.equal(classifyOffer(genericBall, e), "exact");
  const fcGame = { title: "EA Sports FC 26 لعبة بلايستيشن 5", store: "جرير", snippet: "لعبة كرة قدم إلكترونية", price: 249 };
  assert.equal(classifyOffer(fcGame, e), "excluded");
  const fifaGame = { title: "FIFA 24 فيفا 24 PS5", store: "متجر ألعاب", snippet: "", price: 199 };
  assert.equal(classifyOffer(fifaGame, e), "excluded");
  const points = { title: "بطاقة نقاط FC Points شحن", store: "متجر", snippet: "", price: 50 };
  assert.equal(classifyOffer(points, e), "excluded");
  // Even a plain sports search never surfaces video games.
  const plain = expandQuery("كرة قدم", "sports");
  assert.equal(classifyOffer(fcGame, plain), "excluded");
  // A basketball is only a labelled alternative for a league ball.
  const basket = { title: "كرة سلة Premier League", store: "ديكاتلون", snippet: "", price: 89 };
  assert.equal(classifyOffer(basket, e), "alternative");
});

test("كرات كل الدوريات والبطولات في الرياضة: أبطال أوروبا والإسباني وغيرها", () => {
  const cases = [
    ["كرة دوري ابطال اوروبا", /Champions League/, "كرة قدم رسمية دوري أبطال أوروبا Adidas مقاس 5"],
    ["كرة الدوري الاسباني", /La Liga/, "كرة قدم رسمية La Liga الدوري الإسباني Puma مقاس 5"],
    ["كرة دوري روشن", /دوري روشن/, "كرة قدم رسمية دوري روشن مقاس 5"],
    ["كرة الدوري الإيطالي", /Serie A/, "كرة قدم Serie A الدوري الإيطالي مقاس 5"],
    ["كرة الدوري الألماني", /Bundesliga/, "كرة قدم Bundesliga الدوري الألماني مقاس 5"],
    ["كرة الدوري الفرنسي", /Ligue 1/, "كرة قدم Ligue 1 الدوري الفرنسي مقاس 5"],
    ["كرة كأس العالم", /World Cup/, "كرة قدم رسمية FIFA World Cup كأس العالم مقاس 5"],
    ["كرة كأس آسيا", /Asian Cup/, "كرة قدم كأس آسيا الرسمية مقاس 5"],
    ["كرة الدوري الأوروبي", /Europa League/, "كرة قدم Europa League الدوري الأوروبي مقاس 5"],
    ["premier league ball", /Premier League/, "Premier League official football ball size 5"],
    ["la liga ball", /La Liga/, "La Liga official football ball size 5"],
  ];
  for (const [q, re, title] of cases) {
    const e = expandQuery(q, "sports");
    assert.match(e.expanded, re, q);
    assert.match(e.understoodAs, /كرة قدم رسمية/, q);
    assert.equal(classifyOffer({ title, store: "ديكاتلون", snippet: "", price: 129 }, e), "exact", q);
    const game = { title: "EA FC 25 لعبة إلكترونية", store: "متجر ألعاب", snippet: "", price: 229 };
    assert.equal(classifyOffer(game, e), "excluded", q);
  }
});

test("كرة البريمر ليق في الرياضة = Premier League مو League of Legends", () => {
  for (const q of ["كرة البريمر ليق", "كرة بريمر ليق", "كرة بريميير ليغ", "البريمر ليق", "premier league ball"]) {
    const e = expandQuery(q, "sports");
    assert.match(e.expanded, /Premier League/, q);
    assert.match(e.expanded, /كرة قدم رسمية/, q);
    assert.doesNotMatch(e.expanded, /League of Legends/, q);
    assert.match(e.understoodAs, /البريمر ليق/, q);
    assert.match(e.understoodAs, /مو لعبة/, q);
    assert.equal(e.wantSportsType, "football", q);
    // LoL results never appear in Sports, not even as alternatives.
    const lol = { title: "League of Legends RP بطاقة ليق أوف ليجندز", store: "متجر ألعاب", snippet: "نقاط Riot Points", price: 45 };
    assert.equal(classifyOffer(lol, e), "excluded", q);
    const ball = { title: "كرة قدم رسمية Premier League البريمر ليق official football ball Nike مقاس 5", store: "الشمس والرمال", snippet: "كرة الدوري الإنجليزي الرسمية", price: 149 };
    assert.equal(classifyOffer(ball, e), "exact", q);
  }
  // ليق/لول = League of Legends in Games ONLY.
  assert.match(expandQuery("ليق", "games").expanded, /League of Legends/);
  assert.match(expandQuery("لول", "games").expanded, /League of Legends/);
  // Other «ليق» league names in Sports are leagues, not LoL.
  assert.match(expandQuery("كرة تشامبيونز ليق", "sports").expanded, /Champions League/);
  assert.match(expandQuery("كرة يوروبا ليق", "sports").expanded, /Europa League/);
});

test("كرة فيفا في الرياضة كرة حقيقية، وفيفا في الألعاب تبقى لعبة", () => {
  const e = expandQuery("كرة فيفا", "sports");
  assert.match(e.expanded, /FIFA/);
  assert.match(e.understoodAs, /بمواصفات فيفا/);
  const realBall = { title: "كرة قدم FIFA Quality Pro رسمية مقاس 5", store: "ديكاتلون", snippet: "كرة فيفا رسمية", price: 179 };
  assert.equal(isVideoGameOffer(realBall), false);
  assert.equal(classifyOffer(realBall, e), "exact");
  const game = expandQuery("فيفا", "games");
  assert.match(game.expanded, /EA FC/);
  // FC Barcelona ball is a real product, not the FC game.
  const barca = { title: "كرة قدم FC Barcelona برشلونة مقاس 5", store: "الشمس والرمال", snippet: "", price: 119 };
  assert.equal(isVideoGameOffer(barca), false);
});

test("price extraction covers riyal symbol and page price fields", () => {
  assert.equal(extractPriceSAR("﷼ 49.99"), 49.99);
  assert.equal(extractPriceSAR('{"price": 129.00}'), 129);
  assert.equal(extractPriceSAR("السعر: 75"), 75);
});
