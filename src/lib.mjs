// Shared pure logic: abbreviations, matching, local stores, filters.
// No secrets, no network here — easy to unit test.

export const CATEGORIES = ["stuff", "food", "codes", "games", "appliances", "fashion", "beauty", "baby", "art", "sports"];

// Abbreviations per category context. Longest user-typed phrase wins and
// inserted words are never re-expanded (so روكت -> Rocket League does NOT
// then expand ليق/League into League of Legends).
const ABBREV = {
  games: [
    ["كود", "Call of Duty", ["call of duty", "cod", "كول أوف ديوتي"]],
    ["cod", "Call of Duty", ["call of duty", "cod"]],
    ["فالو", "Valorant", ["valorant", "فالورانت"]],
    ["روكت", "Rocket League", ["rocket league", "روكت ليق"]],
    ["ليق", "League of Legends", ["league of legends", "lol", "ليق أوف ليجندز"]],
    ["لول", "League of Legends", ["league of legends", "lol"]],
    ["lol", "League of Legends", ["league of legends", "lol"]],
    ["قراند", "GTA", ["gta", "grand theft auto", "قراند"]],
    ["فيفا", "EA FC", ["ea fc", "fifa", "فيفا"]],
    ["فورت", "Fortnite", ["fortnite", "فورتنايت"]],
    ["ماين", "Minecraft", ["minecraft", "ماينكرافت"]],
    ["ابيكس", "Apex Legends", ["apex legends", "ابيكس"]],
  ],
  stuff: [
    ["كلور", "كلوركس Clorox", ["clorox", "كلوركس"]],
    ["هيرشيز شوكلت شيبس", "Hershey's Chocolate Chips هيرشيز شوكليت شيبس قطع شوكولاتة", ["hershey", "هيرشيز", "هرشيز"]],
    ["شوكلت شيبس", "Chocolate Chips شوكليت شيبس قطع شوكولاتة", ["chocolate chips", "شوكليت شيبس", "قطع شوكولاتة", "رقائق الشوكولاتة"]],
    ["شوكلت", "شوكولاتة chocolate", ["شوكولاتة", "chocolate", "شوكليت"]],
    ["هيرشيز شوكلت شيبس", "Hershey's Chocolate Chips هيرشيز شوكليت شيبس قطع شوكولاتة", ["hershey", "هيرشيز", "هرشيز"]],
    ["هيرشيز شوكليت شيبس", "Hershey's Chocolate Chips هيرشيز شوكليت شيبس قطع شوكولاتة", ["hershey", "هيرشيز", "هرشيز"]],
    ["هيرشيز", "Hershey's هيرشيز شوكولاتة", ["hershey", "هيرشيز", "هرشيز"]],
  ],
  food: [
    ["هيرشيز شوكلت شيبس", "Hershey's Chocolate Chips هيرشيز شوكليت شيبس قطع شوكولاتة", ["hershey", "هيرشيز", "هرشيز"]],
    ["شوكلت شيبس", "Chocolate Chips شوكليت شيبس قطع شوكولاتة", ["chocolate chips", "شوكليت شيبس", "قطع شوكولاتة", "رقائق الشوكولاتة"]],
    ["شوكلت", "شوكولاتة chocolate", ["شوكولاتة", "chocolate", "شوكليت"]],
    ["هيرشيز شوكلت شيبس", "Hershey's Chocolate Chips هيرشيز شوكليت شيبس قطع شوكولاتة", ["hershey", "هيرشيز", "هرشيز"]],
    ["هيرشيز", "Hershey's هيرشيز شوكولاتة", ["hershey", "هيرشيز", "هرشيز"]],
    ["ماك", "ماكدونالدز McDonald's", ["mcdonald", "ماكدونالدز"]],
    ["هنقر", "هنقرستيشن HungerStation", ["hungerstation", "هنقرستيشن"]],
  ],
  codes: [
    ["هنقر", "هنقرستيشن HungerStation", ["hungerstation", "هنقرستيشن"]],
    ["نون", "نون noon", ["noon", "نون"]],
  ],
  appliances: [
    ["مكيف", "مكيف air conditioner", ["مكيف", "air conditioner", "split ac", "window ac"]],
  ],
  fashion: [
    ["شي إن", "Shein شي إن", ["shein", "شي إن", "شين"]],
    ["شين", "Shein شي إن", ["shein", "شي إن", "شين"]],
    ["نايك", "Nike نايك", ["nike", "نايك"]],
    ["أديداس", "Adidas أديداس", ["adidas", "أديداس", "اديداس"]],
    ["اديداس", "Adidas أديداس", ["adidas", "أديداس", "اديداس"]],
    ["زارا", "Zara زارا", ["zara", "زارا"]],
    ["نمشي", "Namshi نمشي", ["namshi", "نمشي"]],
    ["اتش اند ام", "H&M", ["h&m", "اتش اند ام"]],
    ["بوما", "Puma بوما", ["puma", "بوما"]],
    ["نيوبالانس", "New Balance نيو بالانس", ["new balance", "نيو بالانس", "نيوبالانس"]],
  ],
  beauty: [
    // Inside Beauty, ماك is MAC makeup — never McDonald's the restaurant.
    ["ماك", "MAC Cosmetics ماك", ["mac cosmetics", "mac", "ماك كوزمتيكس"]],
    ["سيرافي", "CeraVe سيرافي", ["cerave", "سيرافي"]],
    ["لاروش بوزيه", "La Roche-Posay لاروش بوزيه", ["la roche-posay", "la roche posay", "لاروش"]],
    ["لاروش", "La Roche-Posay لاروش بوزيه", ["la roche-posay", "la roche posay", "لاروش"]],
    ["نيفيا", "Nivea نيفيا", ["nivea", "نيفيا"]],
    ["اورديناري", "The Ordinary ذا أورديناري", ["the ordinary", "أورديناري", "اورديناري"]],
    ["أورديناري", "The Ordinary ذا أورديناري", ["the ordinary", "أورديناري", "اورديناري"]],
    ["فيتشي", "Vichy فيتشي", ["vichy", "فيتشي"]],
    ["بيوديرما", "Bioderma بيوديرما", ["bioderma", "بيوديرما"]],
    ["يوسرين", "Eucerin يوسرين", ["eucerin", "يوسرين"]],
    ["لوريال", "L'Oréal لوريال", ["l'oreal", "loreal", "لوريال"]],
    ["ميبيلين", "Maybelline ميبيلين", ["maybelline", "ميبيلين"]],
    ["هدى بيوتي", "Huda Beauty هدى بيوتي", ["huda beauty", "هدى بيوتي"]],
    ["سيفورا", "Sephora سيفورا", ["sephora", "سيفورا"]],
    ["نايس ون", "Nice One نايس ون", ["niceone", "nice one", "نايس ون"]],
  ],
  baby: [
    ["بيبي جوي", "BabyJoy بيبي جوي", ["babyjoy", "baby joy", "بيبي جوي", "بيبيجوي"]],
    ["بيبيجوي", "BabyJoy بيبي جوي", ["babyjoy", "baby joy", "بيبي جوي", "بيبيجوي"]],
    ["بامبرز", "Pampers بامبرز", ["pampers", "بامبرز"]],
    ["هجيز", "Huggies هجيز", ["huggies", "هجيز"]],
    ["ممزورلد", "Mumzworld ممزورلد", ["mumzworld", "ممزورلد"]],
    ["بيبي شوب", "Babyshop بيبي شوب", ["babyshop", "baby shop", "بيبي شوب"]],
    ["مذركير", "Mothercare مذركير", ["mothercare", "مذركير"]],
    ["شيكو", "Chicco شيكو", ["chicco", "شيكو"]],
    ["افنت", "Philips Avent أفنت", ["avent", "أفنت", "افنت"]],
    ["أفنت", "Philips Avent أفنت", ["avent", "أفنت", "افنت"]],
  ],
  art: [
    ["فابير كاستل", "Faber-Castell فابير كاستل", ["faber-castell", "faber castell", "فابير كاستل", "فابيركاستل"]],
    ["فابيركاستل", "Faber-Castell فابير كاستل", ["faber-castell", "faber castell", "فابير كاستل", "فابيركاستل"]],
    ["ستدلر", "Staedtler ستدلر", ["staedtler", "ستدلر", "ستيدلر"]],
    ["ستيدلر", "Staedtler ستدلر", ["staedtler", "ستدلر", "ستيدلر"]],
    ["وينسور", "Winsor & Newton وينسور", ["winsor", "وينسور"]],
    ["ساكورا", "Sakura ساكورا", ["sakura", "ساكورا"]],
    ["كوبيك", "Copic كوبيك", ["copic", "كوبيك"]],
    ["جرير", "Jarir جرير", ["jarir", "جرير"]],
  ],
  sports: [
    ["الشمس والرمال", "Sun & Sand Sports الشمس والرمال", ["sun & sand", "sun and sand", "الشمس والرمال"]],
    ["ديكاتلون", "Decathlon ديكاتلون", ["decathlon", "ديكاتلون"]],
    ["نايك", "Nike نايك", ["nike", "نايك"]],
    ["أديداس", "Adidas أديداس", ["adidas", "أديداس", "اديداس"]],
    ["اديداس", "Adidas أديداس", ["adidas", "أديداس", "اديداس"]],
    ["بوما", "Puma بوما", ["puma", "بوما"]],
    ["نيوبالانس", "New Balance نيو بالانس", ["new balance", "نيو بالانس", "نيوبالانس"]],
    ["اندر ارمر", "Under Armour أندر أرمر", ["under armour", "أندر أرمر", "اندر ارمر"]],
    ["أندر أرمر", "Under Armour أندر أرمر", ["under armour", "أندر أرمر", "اندر ارمر"]],
  ],
};

// Confusable exclusions: results for these must not appear as exact matches.
const EXCLUDE = {
  "Rocket League": ["league of legends"],
  "League of Legends": ["rocket league"],
  "MAC Cosmetics ماك": ["mcdonald", "ماكدونالدز"],
};

// In Sports, «كرة + دوري/بطولة» is a real official football, never a
// video game: كرة دوري الانجليزي = Premier League ball (not EA FC),
// and كرة فيفا = a real ball to FIFA spec (not the FIFA/FC game).
const SPORTS_LEAGUE_BALLS = [
  [/ك[اأ]س\s+العالم|world\s*cup/i, "FIFA World Cup كأس العالم", "لكأس العالم",
    ["world cup", "كأس العالم", "كاس العالم"]],
  [/ك[اأ]س\s+[اآ]سيا|asian\s*cup/i, "AFC Asian Cup كأس آسيا", "لكأس آسيا",
    ["asian cup", "كأس آسيا", "كاس اسيا"]],
  [/كوبا\s+[اأ]مريكا|copa\s*am[eé]rica/i, "Copa América كوبا أمريكا", "لكوبا أمريكا",
    ["copa america", "copa américa", "كوبا أمريكا", "كوبا امريكا"]],
  [/ك[اأ]س\s+[اأ]مم\s+[اأ]وروبا|\beuro\s*20\d\d\b|يورو(?!با)/i, "UEFA Euro كأس أمم أوروبا", "لكأس أمم أوروبا",
    ["uefa euro", "كأس أمم أوروبا", "كاس امم اوروبا"]],
  [/دوري\s+(ال)?[اأ]بطال(\s+[اأ]وروبا)?|تشامبيونز\s*(ليق|ليغ|ليج)|champions\s*league|\bucl\b/i, "UEFA Champions League دوري أبطال أوروبا", "لدوري أبطال أوروبا",
    ["champions league", "دوري أبطال أوروبا", "دوري ابطال اوروبا", "دوري الأبطال", "دوري الابطال", "تشامبيونز ليق"]],
  [/الدوري\s+ال[اأ]وروبي|يوروبا\s*(ليق|ليغ|ليج)|europa\s*league|\buel\b/i, "UEFA Europa League الدوري الأوروبي", "للدوري الأوروبي",
    ["europa league", "الدوري الأوروبي", "الدوري الاوروبي", "يوروبا ليق"]],
  [/دوري\s+المؤتمر|conference\s*league/i, "UEFA Conference League دوري المؤتمر الأوروبي", "لدوري المؤتمر الأوروبي",
    ["conference league", "دوري المؤتمر"]],
  [/الدوري\s+ال[اإ]نجليزي|دوري\s+ال[اإ]نجليزي|(ال)?بريمي?ي?ر\s*(ليق|ليغ|ليج)|premier\s*league/i, "Premier League الدوري الإنجليزي الممتاز", "للدوري الإنجليزي الممتاز (البريمر ليق)",
    ["premier league", "الدوري الإنجليزي", "الدوري الانجليزي", "دوري الانجليزي", "بريمر ليق", "البريمر ليق", "بريميير ليغ"]],
  [/الدوري\s+ال[اإ]سباني|دوري\s+ال[اإ]سباني|لا\s*ليغا|لاليغا|la\s*liga/i, "La Liga الدوري الإسباني", "للدوري الإسباني",
    ["la liga", "الدوري الإسباني", "الدوري الاسباني", "دوري الاسباني"]],
  [/الدوري\s+ال[اإ]يطالي|دوري\s+ال[اإ]يطالي|serie\s*a\b|سيري\s*ا/i, "Serie A الدوري الإيطالي", "للدوري الإيطالي",
    ["serie a", "الدوري الإيطالي", "الدوري الايطالي"]],
  [/الدوري\s+ال[اأ]لماني|دوري\s+ال[اأ]لماني|bundesliga|بوندسليغا/i, "Bundesliga الدوري الألماني", "للدوري الألماني",
    ["bundesliga", "الدوري الألماني", "الدوري الالماني"]],
  [/الدوري\s+الفرنسي|دوري\s+الفرنسي|ligue\s*1|ليغ\s*1/i, "Ligue 1 الدوري الفرنسي", "للدوري الفرنسي",
    ["ligue 1", "الدوري الفرنسي"]],
  [/دوري\s+روشن|الدوري\s+السعودي|saudi\s*pro\s*league|roshn/i, "Saudi Pro League دوري روشن", "لدوري روشن",
    ["دوري روشن", "الدوري السعودي", "saudi pro league", "roshn"]],
  [/الدوري\s+الهولندي|eredivisie/i, "Eredivisie الدوري الهولندي", "للدوري الهولندي",
    ["eredivisie", "الدوري الهولندي"]],
  [/الدوري\s+البرتغالي|primeira\s*liga/i, "Primeira Liga الدوري البرتغالي", "للدوري البرتغالي",
    ["primeira liga", "الدوري البرتغالي"]],
  [/ك[اأ]س\s+[اإ]نجلترا|fa\s*cup/i, "FA Cup كأس إنجلترا", "لكأس إنجلترا",
    ["fa cup", "كأس إنجلترا", "كاس انجلترا"]],
  [/ك[اأ]س\s+ملك\s+[اإ]سبانيا|كوبا\s+ديل\s+ري|copa\s*del\s*rey/i, "Copa del Rey كأس ملك إسبانيا", "لكأس ملك إسبانيا",
    ["copa del rey", "كأس ملك إسبانيا", "كوبا ديل ري"]],
  [/فيفا|\bfifa\b/i, "FIFA فيفا", "بمواصفات فيفا FIFA",
    ["fifa", "فيفا"]],
];

// Video games (FC/FIFA, consoles, points/cards) never belong in Sports.
// A real ball mentioning FIFA (World Cup / FIFA Quality) is NOT a game,
// so FIFA alone never matches — only FIFA/FC with a year, لعبة, a console,
// or points/cards does. Bare «FC» is not matched either (FC Barcelona
// balls are real products).
const VIDEO_GAME = new RegExp([
  "ea\\s*sports", "ea\\s*fc\\b", "\\bfc\\s*(2[4-9]|3\\d)\\b", "fifa\\s*(2\\d|3\\d)\\b",
  "فيفا\\s*(2\\d|3\\d)", "لعبة\\s*(فيفا|fc|كرة)", "(fifa|fc)\\s*(game|points)",
  "video\\s*game", "لعبة\\s*إلكترونية", "لعبة\\s*الكترونية", "ألعاب\\s*إلكترونية",
  "playstation", "بلايستيشن", "\\bps[45]\\b", "xbox", "اكس\\s*بوكس", "إكس\\s*بوكس",
  "nintendo", "نينتندو", "ultimate\\s*team", "ألتميت\\s*تيم", "التميت\\s*تيم",
  "(fc|فيفا|fifa)\\s*(points|نقاط)", "نقاط\\s*(fc|فيفا|fifa|شحن)",
  "league\\s*of\\s*legends", "ليق\\s*أوف\\s*ليجند", "ليق\\s*اوف\\s*ليجند", "ليجندز",
  "\\blol\\b", "riot\\s*points", "rocket\\s*league", "روكت\\s*ليق",
  "بطاقة\\s*(شحن|نقاط|لعبة|بلايستيشن)", "gift\\s*card", "points\\s*card",
].join("|"), "i");

export function isVideoGameOffer(offer) {
  const hay = `${offer.title || ""} ${offer.store || ""} ${offer.snippet || ""} ${offer.url || ""}`;
  return VIDEO_GAME.test(hay);
}

export function expandQuery(raw, category) {
  const q = String(raw || "").trim();
  const lower = q.toLowerCase();
  // "كود خصم ..." is always a discount-code search, never Call of Duty.
  if (/كود\s*خصم/.test(q) || /discount\s*code/i.test(q)) {
    const store = q.replace(/كود\s*خصم/g, "").replace(/discount\s*code/gi, "").trim();
    const hit = (ABBREV.codes || []).find(([a]) => a === store.toLowerCase());
    return {
      original: q,
      expanded: hit ? `${hit[1]} كود خصم` : q,
      understoodAs: hit ? `«${store}» = ${hit[1]}` : null,
      mustMatch: hit ? hit[2] : store ? [store.toLowerCase()] : [],
      exclude: [],
      forcedCategory: "codes",
      storeOnly: store || null,
      category: "codes",
    };
  }
  // Sports league/cup ball: a real official football, never a video game.
  // Checked before abbreviations so «دوري»/«كرة»/«فيفا» in Sports can
  // never be interpreted as the FC/FIFA game (that stays in Games only).
  if (category === "sports" && (/كرة|كره|\bball\b|football/i.test(q) ||
      /^(ال)?بريمي?ي?ر\s*(ليق|ليغ|ليج)$/.test(q) || /^premier\s*league$/i.test(q))) {
    for (const [re, full, label, match] of SPORTS_LEAGUE_BALLS) {
      if (re.test(q)) {
        return {
          original: q,
          expanded: `كرة قدم رسمية ${full} official football ball ${q}`,
          understoodAs: `«${q}» = كرة قدم رسمية ${label} (كرة حقيقية، مو لعبة)`,
          mustMatch: match,
          exclude: [],
          forcedCategory: null,
          storeOnly: null,
          category,
          wantSportsType: "football",
        };
      }
    }
  }
  const table = ABBREV[category] || [];
  // Exact whole-query abbreviation first, then longest contained phrase.
  const sorted = [...table].sort((a, b) => b[0].length - a[0].length);
  for (const [abbr, full, match] of sorted) {
    const phrase = new RegExp(`(^|\\s)${abbr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=\\s|$)`, "i");
    if (lower === abbr || phrase.test(lower)) {
      return {
        original: q,
        expanded: lower === abbr ? full : q.replace(new RegExp(abbr, "i"), full),
        understoodAs: `«${abbr}» = ${full}`,
        mustMatch: match,
        exclude: EXCLUDE[full] || [],
        forcedCategory: null,
        storeOnly: null,
        category,
      };
    }
  }
  return { original: q, expanded: q, understoodAs: null, mustMatch: [], exclude: [], forcedCategory: null, storeOnly: null, category };
}

// Distinctive tokens the user typed (model words/numbers) must appear in an
// exact match; otherwise the offer is only a labelled alternative.
export function distinctiveTokens(q) {
  return String(q || "")
    .toLowerCase()
    .split(/[^a-z0-9\u0600-\u06FF]+/i)
    .filter((t) => t.length >= 3 && (/[0-9]/.test(t) || /^[a-z]+$/.test(t)));
}

const squash = (s) => String(s).toLowerCase().replace(/[\s\-_]+/g, "");

// Fashion attributes (size / colour / women-men-kids) parsed from a query
// or an offer title+snippet, so a specified مقاس/لون/نسائي-رجالي-أطفال is
// matched exactly and a different one is only a labelled alternative.
const COLOR_WORDS = [
  ["red", ["أحمر", "احمر", "حمراء", "red"]],
  ["black", ["أسود", "اسود", "سوداء", "black"]],
  ["white", ["أبيض", "ابيض", "بيضاء", "white"]],
  ["blue", ["أزرق", "ازرق", "زرقاء", "blue"]],
  ["green", ["أخضر", "اخضر", "خضراء", "green"]],
  ["pink", ["وردي", "وردية", "pink"]],
  ["beige", ["بيج", "beige"]],
  ["brown", ["بني", "بنية", "brown"]],
  ["grey", ["رمادي", "رمادية", "grey", "gray"]],
  ["yellow", ["أصفر", "اصفر", "صفراء", "yellow"]],
  ["purple", ["بنفسجي", "بنفسجية", "موف", "purple"]],
  ["gold", ["ذهبي", "ذهبية", "gold"]],
  ["silver", ["فضي", "فضية", "silver"]],
];

export function fashionAttributes(text = "") {
  const s = ` ${String(text).toLowerCase()} `;
  const sizes = new Set();
  for (const m of s.matchAll(/(?:مقاس|size|eu|uk|us)?\s*\b(xxxl|xxl|xl|xs|s|m|l)\b/gi)) {
    // Bare s/m/l letters only count when a size word precedes them, so
    // ordinary words never become sizes.
    if (/مقاس|size/i.test(m[0]) || m[1].length > 1) sizes.add(m[1].toUpperCase());
  }
  for (const m of s.matchAll(/(?:مقاس|size)\s*[:\-]?\s*(\d{1,2}(?:\.\d)?)/gi)) sizes.add(m[1]);
  for (const m of s.matchAll(/\b(3[5-9]|4[0-9]|5[0-9]|6[0-4])(?:\.\d)?\b/g)) {
    // Shoe/abaya numeric sizes only with a size word nearby in the text.
    if (/مقاس|size|حذاء|شوز|عباية|abaya|shoe|sneaker/i.test(s)) sizes.add(m[0]);
  }
  const colors = COLOR_WORDS.filter(([, words]) => words.some((w) => s.includes(w))).map(([c]) => c);
  let gender = null;
  if (/نسائي|نسائية|نساء|حريمي|بناتي|women|woman|ladies|female|girls?\b/i.test(s)) gender = "women";
  if (/رجالي|رجالية|رجال|ولادي|men|man|male|boys?\b/i.test(s)) gender = gender === "women" ? gender : "men";
  if (/أطفال|اطفال|طفل|مواليد|kids?|children|baby|toddler/i.test(s)) gender = "kids";
  return { sizes: [...sizes], colors, gender };
}

export const FASHION_BRANDS = [
  "Shein", "Nike", "Adidas", "Zara", "H&M", "Namshi", "Ounass", "Centerpoint",
  "Max", "RedTag", "Splash", "Puma", "New Balance", "Sivvi", "6th Street",
  "VogaCloset", "Farfetch", "Level Shoes", "Mango", "Bershka", "Pull&Bear",
  "Stradivarius", "Aldo", "Charles & Keith", "Sketchers", "Skechers",
];

export function detectBrand(text = "") {
  const s = String(text).toLowerCase();
  const aliases = {
    shein: "Shein", "شي إن": "Shein", شين: "Shein", nike: "Nike", نايك: "Nike",
    adidas: "Adidas", أديداس: "Adidas", اديداس: "Adidas", zara: "Zara", زارا: "Zara",
    "h&m": "H&M", namshi: "Namshi", نمشي: "Namshi", ounass: "Ounass", أناس: "Ounass",
    centerpoint: "Centerpoint", سنتربوينت: "Centerpoint", maxfashion: "Max",
    redtag: "RedTag", "رد تاغ": "RedTag", splash: "Splash", سبلاش: "Splash",
    puma: "Puma", بوما: "Puma", "new balance": "New Balance",
    sivvi: "Sivvi", سيفي: "Sivvi", "6thstreet": "6th Street",
    vogacloset: "VogaCloset", farfetch: "Farfetch", mango: "Mango", مانجو: "Mango",
    bershka: "Bershka", skechers: "Skechers", sketchers: "Skechers",
    sephora: "Sephora", niceone: "Nice One", nahdi: "Nahdi",
    "faces.com": "Faces", "al-dawaa": "Al-Dawaa", aldawaa: "Al-Dawaa",
  };
  for (const [alias, brand] of Object.entries(aliases)) if (s.includes(alias)) return brand;
  return FASHION_BRANDS.find((b) => s.includes(b.toLowerCase())) || null;
}


// Beauty attributes (product type / volume / shade) parsed from a query or
// an offer title+snippet, so a specified حجم/درجة is matched exactly and a
// different one is only a labelled alternative.
export const BEAUTY_TYPES = ["creams", "makeup", "perfume", "hair"];
const BEAUTY_TYPE_WORDS = [
  ["makeup", ["روج", "أحمر شفاه", "احمر شفاه", "lipstick", "فاونديشن", "foundation", "ماسكارا", "mascara", "كحل", "eyeliner", "آيشادو", "eyeshadow", "بلاشر", "blush", "كونسيلر", "concealer", "مكياج", "makeup", "بودرة", "powder", "هايلايتر", "highlighter", "برايمر", "primer", "ملمع شفاه", "lip gloss"]],
  ["perfume", ["عطر", "عطور", "perfume", "fragrance", "eau de", "بخور", "مسك", "عود"]],
  ["hair", ["شعر", "شامبو", "shampoo", "بلسم", "conditioner", "صبغة", "hair", "زيت شعر", "ماسك شعر"]],
  ["creams", ["كريم", "cream", "مرطب", "moistur", "واقي شمس", "sunscreen", "spf", "سيروم", "serum", "غسول", "cleanser", "تونر", "toner", "لوشن", "lotion", "عناية", "skincare", "ماسك وجه", "face mask"]],
];

export function beautyAttributes(text = "") {
  const s = ` ${String(text).toLowerCase()} `;
  let type = null;
  for (const [t, words] of BEAUTY_TYPE_WORDS) {
    if (words.some((w) => s.includes(w))) { type = t; break; }
  }
  const volumes = new Set();
  for (const m of s.matchAll(/(\d+(?:\.\d+)?)\s*(مل|ml|جرام|غرام|جم|g|أونصة|اونصة|oz)(?![a-z])/gi)) {
    const unit = /مل|ml/i.test(m[2]) ? "ml" : /أونصة|اونصة|oz/i.test(m[2]) ? "oz" : "g";
    volumes.add(`${parseFloat(m[1])}${unit}`);
  }
  const shades = new Set();
  for (const m of s.matchAll(/(?:درجة|shade|لون)\s*[:\-#]?\s*([a-z]?\d{1,3}[a-z]?)\b/gi)) shades.add(m[1].toLowerCase());
  const colors = fashionAttributes(text).colors;
  if (/نود|nude/i.test(s)) colors.push("nude");
  return { type, volumes: [...volumes], shades: [...shades], colors };
}

export const BEAUTY_BRANDS = [
  "CeraVe", "La Roche-Posay", "Nivea", "The Ordinary", "Vichy", "Bioderma",
  "Eucerin", "L'Oréal", "Maybelline", "MAC", "Huda Beauty", "Sephora",
  "Nice One", "Nahdi", "Faces", "Whites", "Al-Dawaa", "Garnier", "Neutrogena",
  "Cetaphil", "Kérastase", "Dior", "Chanel", "YSL", "Armani", "Charlotte Tilbury",
  "Rare Beauty", "Fenty Beauty", "NYX", "Essence", "Kiko", "Bourjois",
];

export function detectBeautyBrand(text = "") {
  const s = String(text).toLowerCase();
  const aliases = {
    cerave: "CeraVe", سيرافي: "CeraVe",
    "la roche-posay": "La Roche-Posay", "la roche posay": "La Roche-Posay", لاروش: "La Roche-Posay",
    nivea: "Nivea", نيفيا: "Nivea",
    "the ordinary": "The Ordinary", أورديناري: "The Ordinary", اورديناري: "The Ordinary",
    vichy: "Vichy", فيتشي: "Vichy", bioderma: "Bioderma", بيوديرما: "Bioderma",
    eucerin: "Eucerin", يوسرين: "Eucerin",
    "l'oreal": "L'Oréal", loreal: "L'Oréal", لوريال: "L'Oréal",
    maybelline: "Maybelline", ميبيلين: "Maybelline",
    "huda beauty": "Huda Beauty", "هدى بيوتي": "Huda Beauty",
    sephora: "Sephora", سيفورا: "Sephora",
    niceone: "Nice One", "nice one": "Nice One", "نايس ون": "Nice One",
    nahdi: "Nahdi", النهدي: "Nahdi",
    "faces.com": "Faces", وجوه: "Faces",
    whites: "Whites", وايتس: "Whites",
    "al-dawaa": "Al-Dawaa", aldawaa: "Al-Dawaa", الدواء: "Al-Dawaa",
    garnier: "Garnier", غارنييه: "Garnier",
    neutrogena: "Neutrogena", نيتروجينا: "Neutrogena",
    cetaphil: "Cetaphil", سيتافيل: "Cetaphil",
    kerastase: "Kérastase", كيراستاس: "Kérastase",
    dior: "Dior", ديور: "Dior", chanel: "Chanel", شانيل: "Chanel",
    "charlotte tilbury": "Charlotte Tilbury",
    "rare beauty": "Rare Beauty", "fenty": "Fenty Beauty",
    nyx: "NYX", essence: "Essence", kiko: "Kiko", bourjois: "Bourjois", برجوا: "Bourjois",
    // MAC makeup only inside Beauty; ماك here is never McDonald's.
    "mac cosmetics": "MAC", "ماك كوزمتيكس": "MAC", ماك: "MAC",
  };
  for (const [alias, brand] of Object.entries(aliases)) if (s.includes(alias)) return brand;
  if (/\bmac\b/.test(s) && !s.includes("mcdonald")) return "MAC";
  return BEAUTY_BRANDS.find((b) => s.includes(b.toLowerCase())) || null;
}

// Baby / Art / Sports attributes parsed from a query or an offer
// title+snippet, so a specified نوع/مقاس/عمر/عدد/وزن is matched exactly
// and a different or unstated one is only a labelled alternative.
export const BABY_TYPES = ["diapers", "feeding", "stroller", "carseat", "crib", "babyclothes", "milk", "bath"];
const BABY_TYPE_WORDS = [
  ["carseat", ["كرسي سيارة", "كراسي سيارة", "car seat"]],
  ["stroller", ["عربية أطفال", "عربيات أطفال", "عربة أطفال", "stroller", "pushchair"]],
  ["crib", ["سرير أطفال", "أسرة أطفال", "سرير اطفال", "crib", "cot bed"]],
  ["bath", ["كرسي حمام", "بانيو", "baby bath", "bath seat"]],
  ["feeding", ["رضاعة", "رضاعات", "لهاية", "bottle", "feeding", "pacifier"]],
  ["milk", ["حليب أطفال", "حليب اطفال", "حليب", "formula", "baby milk"]],
  ["diapers", ["حفاض", "diaper", "nappy", "nappies"]],
  ["babyclothes", ["ملابس أطفال", "ملابس اطفال", "تيشيرت أطفال", "بودي أطفال", "onesie", "baby clothing", "ملابس"]],
];
export const ART_TYPES = ["watercolor", "oil", "acrylic", "pencils", "brushes", "canvas", "sketchbook", "markers", "clay"];
const ART_TYPE_WORDS = [
  ["watercolor", ["ألوان مائية", "الوان مائية", "مائية", "watercolor", "watercolour"]],
  ["oil", ["ألوان زيتية", "الوان زيتية", "زيتية", "oil paint", "oil colour", "oil color"]],
  ["acrylic", ["أكريليك", "اكريليك", "acrylic"]],
  ["markers", ["ماركر", "markers", "marker", "أقلام تحديد"]],
  ["pencils", ["ألوان خشبية", "الوان خشبية", "أقلام رصاص", "اقلام رصاص", "فحم", "colored pencils", "coloured pencils", "pencils", "charcoal"]],
  ["brushes", ["فرش رسم", "فرش", "brushes", "paint brush"]],
  ["canvas", ["كانفس", "لوحة قماش", "canvas"]],
  ["sketchbook", ["كراسة رسم", "كراسات رسم", "كراسة", "دفتر رسم", "sketchbook", "sketch book"]],
  ["clay", ["صلصال", "طين", "clay", "play dough", "play-doh"]],
];
export const SPORTS_TYPES = ["football", "basketball", "ball", "sportshoes", "sportswear", "weights", "yoga", "bike", "racket", "camping", "swim"];
const SPORTS_TYPE_WORDS = [
  ["football", ["كرة قدم", "football", "soccer"]],
  ["basketball", ["كرة سلة", "basketball"]],
  ["sportshoes", ["حذاء رياضي", "أحذية رياضية", "احذية رياضية", "حذاء جري", "running shoes", "sports shoes", "sneakers"]],
  ["weights", ["دمبل", "أوزان", "اوزان", "باربل", "dumbbell", "weights", "kettlebell"]],
  ["yoga", ["سجادة يوغا", "يوغا", "yoga mat", "yoga"]],
  ["bike", ["دراجة", "bicycle", "bike"]],
  ["racket", ["مضرب تنس", "مضرب بادل", "مضرب", "بادل", "padel", "racket"]],
  ["camping", ["تخييم", "خيمة", "camping", "tent"]],
  ["swim", ["سباحة", "مايوه", "swimming", "swim"]],
  ["sportswear", ["ملابس رياضية", "تيشيرت رياضي", "شورت رياضي", "sportswear", "jersey"]],
  ["ball", ["كرة", "ball"]],
];

function typeFromWords(text, table) {
  const s = ` ${String(text).toLowerCase()} `;
  for (const [t, words] of table) if (words.some((w) => s.includes(w))) return t;
  return null;
}
function countsFrom(text, units) {
  const out = new Set();
  const re = new RegExp(`(\\d+)\\s*(?:${units})(?![a-z])`, "gi");
  for (const m of String(text).toLowerCase().matchAll(re)) out.add(m[1]);
  return [...out];
}

export function babyAttributes(text = "") {
  const s = ` ${String(text).toLowerCase()} `;
  const sizes = new Set();
  for (const m of s.matchAll(/(?:مقاس|size|رقم)\s*[:\-]?\s*([1-7])\b/gi)) sizes.add(m[1]);
  const ages = new Set();
  if (/حديثي الولادة|حديث الولادة|مواليد|newborn/i.test(s)) ages.add("newborn");
  for (const m of s.matchAll(/(\d+)\s*[-–]\s*(\d+)\s*(شهر|أشهر|اشهر|months?|سنة|سنوات|years?)/gi)) {
    ages.add(`${m[1]}-${m[2]}${/شهر|month/i.test(m[3]) ? "m" : "y"}`);
  }
  for (const m of s.matchAll(/(?:عمر\s*)?(\d+)\s*\+?\s*(شهر|أشهر|اشهر|months?|سنة|سنوات|years?)\b/gi)) {
    if (![...ages].some((a) => a.includes(m[1]))) ages.add(`${m[1]}${/شهر|month/i.test(m[2]) ? "m" : "y"}`);
  }
  return {
    type: typeFromWords(text, BABY_TYPE_WORDS),
    sizes: [...sizes], ages: [...ages],
    counts: countsFrom(text, "حفاضة|حفاضات|قطعة|حبة|pcs|count"),
  };
}

export function artAttributes(text = "") {
  const s = ` ${String(text).toLowerCase()} `;
  const sizes = new Set();
  for (const m of s.matchAll(/\b(a[3-5])\b/gi)) sizes.add(m[1].toUpperCase());
  for (const m of s.matchAll(/(\d+)\s*[x×]\s*(\d+)\s*(سم|cm)/gi)) sizes.add(`${m[1]}x${m[2]}cm`);
  return {
    type: typeFromWords(text, ART_TYPE_WORDS),
    sizes: [...sizes],
    counts: countsFrom(text, "لون|ألوان|الوان|قلم|أقلام|اقلام|قطعة|colors?|colours?|pcs"),
  };
}

export function sportsAttributes(text = "") {
  const s = ` ${String(text).toLowerCase()} `;
  const f = fashionAttributes(text);
  const sizes = new Set(f.sizes);
  for (const m of s.matchAll(/(?:مقاس|size)\s*[:\-]?\s*(\d{1,2}(?:\.\d)?)\b/gi)) sizes.add(m[1]);
  const weights = new Set();
  for (const m of s.matchAll(/(\d+(?:\.\d+)?)\s*(كجم|كيلو(?:جرام|غرام)?|kg|رطل|lb|lbs)(?![a-z])/gi)) {
    weights.add(`${parseFloat(m[1])}${/رطل|lb/i.test(m[2]) ? "lb" : "kg"}`);
  }
  return {
    type: typeFromWords(text, SPORTS_TYPE_WORDS),
    sizes: [...sizes], weights: [...weights],
    gender: f.gender, colors: f.colors,
  };
}

export function categoryAttributes(category, text = "") {
  if (category === "baby") return babyAttributes(text);
  if (category === "art") return artAttributes(text);
  if (category === "sports") return sportsAttributes(text);
  return null;
}

export const BABY_BRANDS = ["Pampers", "BabyJoy", "Huggies", "Mumzworld", "Babyshop", "Mothercare", "Chicco", "Philips Avent", "Tommee Tippee", "Johnson's", "Bebelac", "Aptamil", "Similac", "Fisher-Price", "Joie", "Graco"];
export const ART_BRANDS = ["Faber-Castell", "Staedtler", "Winsor & Newton", "Sakura", "Copic", "Derwent", "Canson", "Fabriano", "Pentel", "Prismacolor", "Jarir"];
export const SPORTS_BRANDS = ["Nike", "Adidas", "Puma", "Decathlon", "Sun & Sand Sports", "New Balance", "Under Armour", "Skechers", "Wilson", "Head"];

const CATEGORY_BRAND_ALIASES = {
  baby: {
    pampers: "Pampers", بامبرز: "Pampers", babyjoy: "BabyJoy", "baby joy": "BabyJoy", "بيبي جوي": "BabyJoy", بيبيجوي: "BabyJoy",
    huggies: "Huggies", هجيز: "Huggies", mumzworld: "Mumzworld", ممزورلد: "Mumzworld",
    babyshop: "Babyshop", "بيبي شوب": "Babyshop", mothercare: "Mothercare", مذركير: "Mothercare",
    chicco: "Chicco", شيكو: "Chicco", avent: "Philips Avent", أفنت: "Philips Avent", افنت: "Philips Avent",
    "tommee tippee": "Tommee Tippee", johnson: "Johnson's", جونسون: "Johnson's",
    bebelac: "Bebelac", بيبيلاك: "Bebelac", aptamil: "Aptamil", ابتاميل: "Aptamil",
    similac: "Similac", سيميلاك: "Similac", "fisher-price": "Fisher-Price", joie: "Joie", graco: "Graco",
    nahdi: "Nahdi", النهدي: "Nahdi",
  },
  art: {
    "faber-castell": "Faber-Castell", "faber castell": "Faber-Castell", "فابير كاستل": "Faber-Castell", فابيركاستل: "Faber-Castell",
    staedtler: "Staedtler", ستدلر: "Staedtler", ستيدلر: "Staedtler",
    winsor: "Winsor & Newton", وينسور: "Winsor & Newton", sakura: "Sakura", ساكورا: "Sakura",
    copic: "Copic", كوبيك: "Copic", derwent: "Derwent", canson: "Canson", كانسون: "Canson",
    fabriano: "Fabriano", pentel: "Pentel", prismacolor: "Prismacolor",
    jarir: "Jarir", جرير: "Jarir",
  },
  sports: {
    nike: "Nike", نايك: "Nike", adidas: "Adidas", أديداس: "Adidas", اديداس: "Adidas",
    puma: "Puma", بوما: "Puma", decathlon: "Decathlon", ديكاتلون: "Decathlon",
    sunandsandsports: "Sun & Sand Sports", "sun & sand": "Sun & Sand Sports", "sun and sand": "Sun & Sand Sports", "الشمس والرمال": "Sun & Sand Sports",
    "new balance": "New Balance", "under armour": "Under Armour", "أندر أرمر": "Under Armour", "اندر ارمر": "Under Armour",
    skechers: "Skechers", wilson: "Wilson", head: "Head",
  },
};

export function detectCategoryBrand(category, text = "") {
  const s = String(text).toLowerCase();
  const aliases = CATEGORY_BRAND_ALIASES[category] || {};
  for (const [alias, brand] of Object.entries(aliases)) if (s.includes(alias)) return brand;
  const brands = category === "baby" ? BABY_BRANDS : category === "art" ? ART_BRANDS : category === "sports" ? SPORTS_BRANDS : [];
  return brands.find((b) => s.includes(b.toLowerCase())) || detectBrand(text);
}

export function classifyOffer(offer, expansion) {
  const hay = `${offer.title || ""} ${offer.store || ""} ${offer.snippet || ""} ${offer.brand || ""}`.toLowerCase();
  if ((expansion.exclude || []).some((x) => hay.includes(x))) return "excluded";
  // Video games are excluded from Sports entirely — not even as
  // alternatives (FC/FIFA games, consoles, points and cards).
  if (expansion.category === "sports" && isVideoGameOffer(offer)) return "excluded";
  const tokens = distinctiveTokens(expansion.original);
  // Squashed compare so "5060ti" matches "5060 Ti" and vice versa.
  const tokenOk = tokens.every((t) => hay.includes(t) || squash(hay).includes(squash(t)));
  const matchOk = !expansion.mustMatch.length || expansion.mustMatch.some((m) => hay.includes(m.toLowerCase()));
  // Beauty: a volume/shade/colour the user specified must be present in
  // the offer; a different or unstated one is only a labelled alternative.
  if (expansion.category === "beauty") {
    const wantB = beautyAttributes(expansion.original);
    if (wantB.volumes.length || wantB.shades.length || wantB.colors.length) {
      const gotB = beautyAttributes(`${offer.title || ""} ${offer.snippet || ""} ${offer.volume || ""} ${offer.shade || ""} ${offer.color || ""}`);
      if (offer.volume) gotB.volumes.push(String(offer.volume).toLowerCase().replace(/\s+/g, ""));
      if (offer.shade) gotB.shades.push(String(offer.shade).toLowerCase());
      const volOk = !wantB.volumes.length || wantB.volumes.some((v) => gotB.volumes.includes(v));
      const shadeOk = !wantB.shades.length || wantB.shades.some((v) => gotB.shades.includes(v));
      const colorOkB = !wantB.colors.length || wantB.colors.some((c) => gotB.colors.includes(c));
      if (!volOk || !shadeOk || !colorOkB) return "alternative";
    }
    return tokenOk && matchOk ? "exact" : "alternative";
  }
  // Baby / Art / Sports: a type/size/age/count/weight the user specified
  // must be present in the offer; different/unstated = labelled alternative.
  if (["baby", "art", "sports"].includes(expansion.category)) {
    const cat = expansion.category;
    const wantC = categoryAttributes(cat, expansion.original);
    const gotC = categoryAttributes(cat,
      `${offer.title || ""} ${offer.snippet || ""} ${offer.size || ""} ${offer.age || ""} ${offer.count || ""} ${offer.weight || ""} ${offer.color || ""} ${offer.gender || ""}`);
    if (offer.type) gotC.type = offer.type;
    if (offer.size) gotC.sizes.push(String(offer.size).toUpperCase());
    if (offer.sizes?.length) gotC.sizes.push(...offer.sizes.map((z) => String(z).toUpperCase()));
    if (offer.age) (gotC.ages ||= []).push(String(offer.age));
    if (offer.ages?.length) (gotC.ages ||= []).push(...offer.ages.map(String));
    if (offer.count) (gotC.counts ||= []).push(String(offer.count));
    if (offer.weight) (gotC.weights ||= []).push(String(offer.weight).toLowerCase().replace(/\s+/g, ""));
    if (offer.gender) gotC.gender = offer.gender;
    const has = (want, got) => !want?.length || want.some((v) => (got || []).map((x) => String(x).toUpperCase()).includes(String(v).toUpperCase()));
    // A league/cup ball search wants a football; a generic «كرة» ball
    // mentioning the league counts too, a basketball never does.
    const wantType = expansion.wantSportsType || wantC.type;
    const typeOk = !wantType || gotC.type === wantType ||
      (wantType === "football" && gotC.type === "ball");
    const okC =
      typeOk &&
      has(wantC.sizes, gotC.sizes) && has(wantC.ages, gotC.ages) &&
      has(wantC.counts, gotC.counts) && has(wantC.weights, gotC.weights) &&
      (!wantC.gender || gotC.gender === wantC.gender) &&
      has(wantC.colors, gotC.colors);
    if (!okC) return "alternative";
    return tokenOk && matchOk ? "exact" : "alternative";
  }
  // Fashion: a size/colour/gender the user specified must be present in
  // the offer; a different or unstated one is only a labelled alternative.
  const want = fashionAttributes(expansion.original);
  if (want.sizes.length || want.colors.length || want.gender) {
    const got = fashionAttributes(`${offer.title || ""} ${offer.snippet || ""} ${offer.size || ""} ${offer.color || ""} ${offer.gender || ""}`);
    if (offer.size) got.sizes.push(String(offer.size).toUpperCase());
    if (offer.gender) got.gender = offer.gender;
    const sizeOk = !want.sizes.length || want.sizes.some((z) => got.sizes.includes(z));
    const colorOk = !want.colors.length || want.colors.some((c) => got.colors.includes(c));
    const genderOk = !want.gender || got.gender === want.gender;
    if (!sizeOk || !colorOk || !genderOk) return "alternative";
  }
  return tokenOk && matchOk ? "exact" : "alternative";
}

export const LOCAL_STORES = [
  "ramez", "رامز", "carrefour", "كارفور", "lulu", "لولو", "othaim", "العثيم",
  "tamimi", "التميمي", "danube", "الدانوب", "panda", "بنده", "extra", "اكسترا", "إكسترا",
  "almanea", "المنيع", "saco", "ساكو", "ninja", "نينجا", "shawarmer", "شاورمر",
  "kudu", "كودو", "herfy", "هرفي", "albaik", "البيك",
  // Fashion stores selling locally in Saudi Arabia (وسم محلي).
  "namshi", "نمشي", "ounass", "أناس", "centerpoint", "سنتربوينت",
  "maxfashion", "redtag", "رد تاغ", "splash", "سبلاش", "sivvi", "سيفي",
  "6thstreet", "vogacloset", "فوغا كلوسيت",
  // Beauty stores selling locally in Saudi Arabia (وسم محلي).
  "sephora", "سيفورا", "niceone", "نايس ون", "nahdi", "النهدي",
  "faces.com", "وجوه", "whites", "وايتس", "al-dawaa", "aldawaa", "الدواء",
  // Baby / Art / Sports stores selling locally in Saudi Arabia (وسم محلي).
  "mumzworld", "ممزورلد", "babyshop", "بيبي شوب", "mothercare", "مذركير",
  "jarir", "جرير",
  "sunandsandsports", "الشمس والرمال", "decathlon", "ديكاتلون",
];

export function isLocalStore(nameOrDomain = "") {
  const s = String(nameOrDomain).toLowerCase();
  return LOCAL_STORES.some((x) => s.includes(x)) || s.endsWith(".sa") || s.includes(".sa/");
}

export function extractPriceSAR(text = "") {
  const t = String(text).replace(/,/g, "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  const m =
    t.match(/(?:SAR|SR|ر\.?\s?س|ريال|﷼)\s*:?\s*([0-9]+(?:\.[0-9]{1,2})?)/i) ||
    t.match(/([0-9]+(?:\.[0-9]{1,2})?)\s*(?:SAR|SR|ر\.?\s?س|ريال|﷼)/i) ||
    t.match(/"(?:price|sale_price|current_price)"\s*:\s*"?([0-9]+(?:\.[0-9]{1,2})?)/i) ||
    t.match(/(?:السعر|سعر البيع|الآن بسعر)\s*:?\s*([0-9]+(?:\.[0-9]{1,2})?)/i);
  if (!m) return null;
  const v = parseFloat(m[1]);
  return Number.isFinite(v) && v > 0 && v < 100000 && !(v >= 2015 && v <= 2035 && Number.isInteger(v)) ? v : null;
}

export function sortOffers(offers) {
  return [...offers].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
}

// Amazon-style filters: brand + price range, plus size, women/men/kids,
// product type and baby age when the result data carries them.
export function filterOffers(offers, { brand = "", min = null, max = null, size = "", gender = "", type = "", age = "" } = {}) {
  return offers.filter((o) => {
    if (brand && !(o.brand || "").toLowerCase().includes(brand.toLowerCase()) &&
        !(o.title || "").toLowerCase().includes(brand.toLowerCase()) &&
        !(o.store || "").toLowerCase().includes(brand.toLowerCase())) return false;
    if (min != null && (o.price == null || o.price < min)) return false;
    if (max != null && (o.price == null || o.price > max)) return false;
    const text = `${o.title || ""} ${o.snippet || ""}`;
    const catAttrs = categoryAttributes(o.category, text);
    if (size) {
      const sizes = o.sizes?.length ? o.sizes.map(String) :
        o.size ? [String(o.size)] :
        [...fashionAttributes(text).sizes, ...(catAttrs?.sizes || []),
         ...babyAttributes(text).sizes, ...sportsAttributes(text).sizes, ...artAttributes(text).sizes];
      if (!sizes.map((z) => z.toUpperCase()).includes(String(size).toUpperCase())) return false;
    }
    if (gender) {
      const g = o.gender || fashionAttributes(text).gender;
      if (g !== gender) return false;
    }
    if (type) {
      const t = o.type || catAttrs?.type || beautyAttributes(text).type ||
        babyAttributes(text).type || artAttributes(text).type || sportsAttributes(text).type;
      if (t !== type) return false;
    }
    if (age) {
      const ages = o.ages?.length ? o.ages.map(String) :
        o.age ? [String(o.age)] : babyAttributes(text).ages;
      if (!ages.includes(String(age))) return false;
    }
    return true;
  });
}

export const COFFEE_TYPES = ["قهوة اليوم", "أمريكانو", "لاتيه", "كابتشينو", "إسبريسو", "موكا", "آيس لاتيه", "كولد برو"];
export const isCoffeeQuery = (q) => /قهوة|coffee/i.test(String(q || ""));
