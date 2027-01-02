"use strict";
const I18N = {
  ar: { title:"🛒 باحث العروض", install:"ثبّت التطبيق",
    installTitle:"ثبّت باحث العروض", installSub:"افتحه من شاشة جوالك أو كمبيوترك مثل التطبيقات، بدون متجر.", installLater:"لاحقًا", dark:"أسود", light:"أبيض",
    placeholder:"اكتب المنتج… مثال: كلوركس", city:"🏠 موقع البيت: مدينتك / حيّك",
    search:"دوّر على الأرخص", searching:"جاري البحث…", cancel:"✖ إلغاء",
    cancelled:"✖ تم إلغاء البحث، تقدر تبحث من جديد", understood:"💡 فهمتها:",
    historyTitle:"🕘 سجل البحث", clearHistory:"🗑️ احذف سجل البحث",
    confirmClearHistory:"متأكد؟ بينحذف سجل البحث كامل وما يرجع.",
    historyCleared:"🗑️ انحذف سجل البحث كامل ✓", historyItemDeleted:"🗑️ انحذفت عملية البحث من السجل ✓",
    deleteOne:"احذف عملية البحث هذي من السجل",
    cheapest:"🏆 الأرخص", local:"محلي", open:"افتح العرض", copy:"نسخ الكود", copied:"تم النسخ ✓",
    verified:"✓ السعر مؤكد من داخل صفحة العرض",
    unverified:"⚠️ السعر من مصدر السعر وقد يتغير، تأكد داخل الموقع",
    alternatives:"بدائل قريبة", different:"نسخة مختلفة", sar:"ر.س",
    noResults:"ما لقيت عروض مطابقة. جرّب كلمة ثانية.",
    notConfigured:"البحث الحي غير مفعّل بعد: أضف مفتاح مزود بحث في ملف .env (شوف README).",
    demo:"⚠️ وضع تجريبي: هذي بيانات تجريبية موسومة، مو عروض ولا أسعار حقيقية.",
    offline:"أنت غير متصل بالإنترنت. الواجهة تشتغل، بس البحث يحتاج اتصالًا.",
    filters:"فلاتر", brand:"الشركة / الماركة", allBrands:"كل الشركات", minPrice:"أقل سعر", maxPrice:"أعلى سعر",
    size:"المقاس", allSizes:"كل المقاسات", gender:"الفئة", allGenders:"الكل",
    women:"نسائي", men:"رجالي", kids:"أطفال", official:"الموقع الرسمي", priceSource:"مصدر السعر",
    productType:"نوع المنتج", allTypes:"كل الأنواع", creams:"كريمات وعناية", makeup:"مكياج", perfume:"عطور", hair:"شعر", volume:"الحجم", shade:"الدرجة",
    age:"العمر", allAges:"كل الأعمار", diaperSize:"مقاس الحفاضة", count:"العدد", weight:"الوزن",
    diapers:"حفاضات", feeding:"رضاعات", stroller:"عربيات", carseat:"كراسي سيارة", crib:"أسرة", babyclothes:"ملابس أطفال", milk:"حليب أطفال", bath:"حمام أطفال",
    watercolor:"ألوان مائية", oil:"ألوان زيتية", acrylic:"أكريليك", pencils:"أقلام وألوان خشبية", brushes:"فرش", canvas:"كانفس", sketchbook:"كراسات رسم", markers:"ماركرز", clay:"طين وصلصال",
    football:"كرة قدم", basketball:"كرة سلة", ball:"كرات", sportshoes:"أحذية رياضية", sportswear:"ملابس رياضية", weights:"دمبلز وأوزان", yoga:"يوغا", bike:"دراجات", racket:"مضارب", camping:"تخييم", swim:"سباحة",
    clearFilters:"مسح الفلاتر", matching:(a,b)=>`النتائج المطابقة: ${a} من ${b}`,
    deliveryUnknown:"مدة التوصيل: غير مذكورة",
    tabs:{stuff:"🛒 أغراض",food:"🍔 أكل",codes:"🏷️ أكواد",games:"🎮 ألعاب",appliances:"❄️ أجهزة",fashion:"👗 الموضة",beauty:"💄 الجمال",baby:"👶 العناية بالأطفال",art:"🎨 الفن",sports:"⚽ الرياضة"},
    examples:{stuff:["كلور","كلوركس"],food:["برجر","قهوة","ماك"],codes:["كود خصم نون","كود خصم هنقر"],
      games:["كود","فالو","روكت","ليق"],appliances:["مكيف","ثلاجة","غسالة"],
      fashion:["فستان","عباية","شين","نايك","حذاء"],beauty:["كريم","سيرافي","روج","واقي شمس","عطر"],
      baby:["حفاضة","بامبرز","رضاعة","عربية أطفال"],art:["ألوان مائية","فابير كاستل","كانفس","كراسة رسم"],sports:["كرة قدم","نايك","دمبل","حذاء رياضي"]} },
  en: { title:"🛒 Offers Finder", install:"Install app",
    installTitle:"Install Offers Finder", installSub:"Open it from your phone or computer screen like an app, no store needed.", installLater:"Later", dark:"Dark", light:"Light",
    placeholder:"Type a product… e.g. Clorox", city:"🏠 Home location: city / district",
    search:"Find the cheapest", searching:"Searching…", cancel:"✖ Cancel",
    cancelled:"✖ Search cancelled — you can search again", understood:"💡 Understood:",
    historyTitle:"🕘 Search history", clearHistory:"🗑️ Delete search history",
    confirmClearHistory:"Are you sure? Your whole search history will be deleted and cannot be restored.",
    historyCleared:"🗑️ Search history deleted ✓", historyItemDeleted:"🗑️ Search removed from history ✓",
    deleteOne:"Delete this search from history",
    cheapest:"🏆 Cheapest", local:"Local", open:"Open offer", copy:"Copy code", copied:"Copied ✓",
    verified:"✓ Price verified inside the offer page",
    unverified:"⚠️ Price from the price source; it may change — check on the site",
    alternatives:"Close alternatives", different:"Different version", sar:"SAR",
    noResults:"No matching offers found. Try another word.",
    notConfigured:"Live search is not configured yet: add a search provider key in .env (see README).",
    demo:"⚠️ Demo mode: labelled demo data, not real offers or prices.",
    offline:"You are offline. The interface works, but search needs a connection.",
    filters:"Filters", brand:"Brand", allBrands:"All brands", minPrice:"Min price", maxPrice:"Max price",
    size:"Size", allSizes:"All sizes", gender:"Category", allGenders:"All",
    women:"Women", men:"Men", kids:"Kids", official:"Official site", priceSource:"Price source",
    productType:"Product type", allTypes:"All types", creams:"Creams & care", makeup:"Makeup", perfume:"Perfume", hair:"Hair", volume:"Volume", shade:"Shade",
    age:"Age", allAges:"All ages", diaperSize:"Diaper size", count:"Count", weight:"Weight",
    diapers:"Diapers", feeding:"Feeding", stroller:"Strollers", carseat:"Car seats", crib:"Cribs", babyclothes:"Baby clothes", milk:"Baby milk", bath:"Baby bath",
    watercolor:"Watercolor", oil:"Oil paints", acrylic:"Acrylic", pencils:"Pencils", brushes:"Brushes", canvas:"Canvas", sketchbook:"Sketchbooks", markers:"Markers", clay:"Clay",
    football:"Football", basketball:"Basketball", ball:"Balls", sportshoes:"Sports shoes", sportswear:"Sportswear", weights:"Weights", yoga:"Yoga", bike:"Bikes", racket:"Rackets", camping:"Camping", swim:"Swimming",
    clearFilters:"Clear filters", matching:(a,b)=>`Matching results: ${a} of ${b}`,
    deliveryUnknown:"Delivery time: not stated",
    tabs:{stuff:"🛒 Stuff",food:"🍔 Food",codes:"🏷️ Codes",games:"🎮 Games",appliances:"❄️ Appliances",fashion:"👗 Fashion",beauty:"💄 Beauty",baby:"👶 Baby Care",art:"🎨 Art",sports:"⚽ Sports"},
    examples:{stuff:["Clorox"],food:["burger","coffee"],codes:["noon discount code"],
      games:["COD","Valorant","Rocket League"],appliances:["air conditioner","fridge"],
      fashion:["dress","abaya","Shein","Nike","shoes"],beauty:["cream","CeraVe","lipstick","sunscreen","perfume"],
      baby:["diapers","Pampers","baby bottle","stroller"],art:["watercolor","Faber-Castell","canvas","sketchbook"],sports:["football","Nike","dumbbell","running shoes"]} },
};
const CATS = ["stuff","food","codes","games","appliances","fashion","beauty","baby","art","sports"];
const FILTER_CATS = ["appliances","fashion","beauty","baby","art","sports"];
let lang = localStorage.getItem("lang") || "ar";
let theme = localStorage.getItem("theme") || "light";
let category = localStorage.getItem("category") || "stuff";
let controller = null, seq = 0, lastData = null;
const $ = (id) => document.getElementById(id);
const t = () => I18N[lang];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// Search history: a list (newest first) plus the legacy lastSearch key,
// both in localStorage on this device only. Deleting removes the keys
// themselves, so nothing comes back after a page refresh.
const HISTORY_KEY = "searchHistory", LAST_SEARCH_KEY = "lastSearch", HISTORY_MAX = 20;
function loadHistory() {
  let list = [];
  try { list = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); } catch {}
  if (!Array.isArray(list)) list = [];
  list = list.filter((h) => h && typeof h.q === "string" && h.q.trim())
    .map((h) => ({ q: h.q, category: CATS.includes(h.category) ? h.category : "stuff" }));
  if (!list.length) { // migrate a last search saved by an older version
    try {
      const last = JSON.parse(localStorage.getItem(LAST_SEARCH_KEY) || "null");
      if (last?.q) { list = [{ q: last.q, category: CATS.includes(last.category) ? last.category : "stuff" }]; saveHistory(list); }
    } catch {}
  }
  return list;
}
function saveHistory(list) {
  if (list.length) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
    localStorage.setItem(LAST_SEARCH_KEY, JSON.stringify(list[0]));
  } else {
    localStorage.removeItem(HISTORY_KEY);
    localStorage.removeItem(LAST_SEARCH_KEY);
  }
}
function recordSearch(q, cat) {
  const list = loadHistory().filter((h) => !(h.q === q && h.category === cat));
  list.unshift({ q, category: cat });
  saveHistory(list.slice(0, HISTORY_MAX));
  renderHistory();
}
function renderHistory() {
  const list = loadHistory();
  $("history").hidden = !list.length;
  $("historyTitle").textContent = t().historyTitle;
  $("clearHistoryBtn").textContent = t().clearHistory;
  $("historyList").innerHTML = list.map((h, i) =>
    `<span class="history-item"><button type="button" class="chip" data-history="${i}" title="${esc(t().tabs[h.category] || "")}">${esc(h.q)}</button>` +
    `<button type="button" class="history-del" data-del-history="${i}" aria-label="${esc(t().deleteOne)}" title="${esc(t().deleteOne)}">✖</button></span>`).join("");
}
function deleteHistoryItem(index) {
  const list = loadHistory();
  const [removed] = list.splice(index, 1);
  if (!removed) return;
  saveHistory(list);
  if ($("q").value.trim() === removed.q && list[0]?.q !== removed.q) $("q").value = "";
  renderHistory();
  $("status").textContent = t().historyItemDeleted;
}
function clearHistory() {
  if (!loadHistory().length) return;
  if (!confirm(t().confirmClearHistory)) return;
  localStorage.removeItem(HISTORY_KEY);
  localStorage.removeItem(LAST_SEARCH_KEY);
  $("q").value = "";
  lastData = null;
  $("results").innerHTML = ""; $("alternatives").innerHTML = "";
  $("coffeeChips").innerHTML = ""; $("understood").textContent = "";
  $("filters").hidden = true;
  renderHistory();
  $("status").textContent = t().historyCleared;
}

function applyChrome() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.body.classList.toggle("dark", theme === "dark");
  $("title").textContent = t().title;
  document.title = t().title.replace(/^\S+\s/, "");
  $("langBtn").textContent = lang === "ar" ? "🌐 English" : "🌐 العربية";
  $("themeBtn").innerHTML = theme === "dark" ? `☀️ ${t().light}` : `🌙 ${t().dark}`;
  $("q").placeholder = t().placeholder;
  $("city").placeholder = t().city;
  if (!$("city").value) $("city").value = localStorage.getItem("homeLocation") || "";
  $("city").hidden = false;
  $("installTitle").textContent = t().installTitle;
  $("installSub").textContent = t().installSub;
  $("installNow").textContent = `📲 ${t().install}`;
  $("installDismiss").setAttribute("aria-label", t().installLater);
  $("installBtn").textContent = `📲 ${t().install}`;
  updateInstallBanner();
  $("searchBtn").textContent = t().search;
  $("cancelBtn").textContent = t().cancel;
  $("tabs").innerHTML = CATS.map((c) =>
    `<button role="tab" data-cat="${c}" aria-selected="${c === category}">${t().tabs[c]}</button>`).join("");
  $("examples").innerHTML = (t().examples[category] || []).map((e) =>
    `<button type="button" class="chip" data-ex="${esc(e)}">${esc(e)}</button>`).join("");
  updateOffline();
  renderHistory();
  if (lastData) render(lastData);
}
function updateOffline() {
  $("offline").hidden = navigator.onLine;
  $("offline").textContent = t().offline;
}
if ($("locBtn") && $("locBtn").addEventListener) $("locBtn").addEventListener("click", () => {
  if (!navigator.geolocation) return;
  $("locBtn").textContent = "⏳";
  navigator.geolocation.getCurrentPosition(async (pos) => {
    try {
      const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}&localityLanguage=ar`);
      const j = await r.json();
      const place = [j.city || j.locality, j.principalSubdivision].filter(Boolean).join(" ");
      if (place) { $("city").value = place; localStorage.setItem("homeLocation", place); }
    } catch {}
    $("locBtn").textContent = "📍";
  }, () => { $("locBtn").textContent = "📍"; });
});
addEventListener("online", updateOffline);
addEventListener("offline", updateOffline);

$("langBtn").onclick = () => { lang = lang === "ar" ? "en" : "ar"; localStorage.setItem("lang", lang); applyChrome(); };
$("themeBtn").onclick = () => { theme = theme === "dark" ? "light" : "dark"; localStorage.setItem("theme", theme); applyChrome(); };
$("tabs").onclick = (e) => {
  const b = e.target.closest("[data-cat]"); if (!b) return;
  category = b.dataset.cat; localStorage.setItem("category", category);
  lastData = null; $("results").innerHTML = ""; $("alternatives").innerHTML = "";
  $("filters").hidden = true; $("status").textContent = ""; $("understood").textContent = "";
  applyChrome();
};
$("examples").onclick = (e) => {
  const b = e.target.closest("[data-ex]"); if (!b) return;
  $("q").value = b.dataset.ex; $("searchForm").requestSubmit();
};
$("coffeeChips").onclick = (e) => {
  const b = e.target.closest("[data-coffee]"); if (!b) return;
  $("q").value = b.dataset.coffee; $("searchForm").requestSubmit();
};
$("clearHistoryBtn").onclick = clearHistory;
$("historyList").onclick = (e) => {
  const del = e.target.closest("[data-del-history]");
  if (del) { deleteHistoryItem(Number(del.dataset.delHistory)); return; }
  const b = e.target.closest("[data-history]"); if (!b) return;
  const item = loadHistory()[Number(b.dataset.history)]; if (!item) return;
  category = item.category; localStorage.setItem("category", category);
  $("q").value = item.q; applyChrome(); $("searchForm").requestSubmit();
};

function card(o, hero = false) {
  const price = o.price != null ? `${o.price} ${t().sar}` : "";
  const badges = [
    hero ? `<span class="badge">${t().cheapest}</span>` : "",
    o.local ? `<span class="badge">${t().local}</span>` : "",
    o.differentVersion ? `<span class="badge alt">${t().different}</span>` : "",
  ].join(" ");
  const img = o.image ? `<img src="${esc(o.image)}" alt="" loading="lazy">` : `<div class="noimg">🛒</div>`;
  const code = o.code ? `<div><code class="code">${esc(o.code)}</code>
    <button type="button" class="chip" data-copy="${esc(o.code)}">${t().copy}</button></div>` : "";
  const meta = o.price != null
    ? (o.priceVerified ? t().verified : t().unverified)
    : (category === "food" ? t().deliveryUnknown : "");
  const fashionMeta = category === "fashion" ? [
    o.brand, o.gender ? t()[o.gender] : "", o.size ? `${t().size}: ${o.size}` : "",
  ].filter(Boolean).join(" · ") : category === "beauty" ? [
    o.brand, o.type ? t()[o.type] : "", o.volume ? `${t().volume}: ${o.volume}` : "",
    o.shade ? `${t().shade}: ${o.shade}` : "",
  ].filter(Boolean).join(" · ") : (category === "baby" || category === "art" || category === "sports") ? [
    o.brand, o.type ? t()[o.type] : "",
    o.size ? `${category === "baby" ? t().diaperSize : t().size}: ${o.size}` : "",
    o.age ? `${t().age}: ${o.age}` : "",
    o.count ? `${t().count}: ${o.count}` : "",
    o.weight ? `${t().weight}: ${o.weight}` : "",
    o.gender ? t()[o.gender] : "",
  ].filter(Boolean).join(" · ") : "";
  const sourceMeta = o.sourceLabel
    ? `${t().priceSource}: ${o.sourceLabel}`
    : (o.official ? t().official : "");
  return `<a class="card${hero ? " hero" : ""}" href="${esc(o.url || "#")}" target="_blank" rel="noopener">
    ${img}<div class="body"><div class="store">${esc(o.store || "")} ${badges}</div>
    <div class="name">${esc(o.title || "")}</div>${code}
    ${fashionMeta ? `<div class="meta">${esc(fashionMeta)}</div>` : ""}
    <div class="meta">${esc(meta)}${sourceMeta ? ` · ${esc(sourceMeta)}` : ""}</div></div>
    <div class="side"><div class="price">${esc(price)}</div><span class="open">${t().open}</span></div></a>`;
}

function currentFilters() {
  const brand = $("fBrand")?.value || "";
  const min = $("fMin")?.value ? Number($("fMin").value) : null;
  const max = $("fMax")?.value ? Number($("fMax").value) : null;
  const size = $("fSize")?.value || "";
  const gender = $("fGender")?.value || "";
  const type = $("fType")?.value || "";
  const age = $("fAge")?.value || "";
  return { brand, min, max, size, gender, type, age };
}
function applyFilters(offers) {
  const { brand, min, max, size, gender, type, age } = currentFilters();
  return offers.filter((o) =>
    (!brand || `${o.brand || ""} ${o.store || ""} ${o.title}`.toLowerCase().includes(brand.toLowerCase())) &&
    (min == null || (o.price != null && o.price >= min)) &&
    (max == null || (o.price != null && o.price <= max)) &&
    (!size || (o.sizes?.length ? o.sizes : o.size ? [o.size] : [])
      .map((z) => String(z).toUpperCase()).includes(size.toUpperCase())) &&
    (!gender || o.gender === gender) &&
    (!type || o.type === type) &&
    (!age || (o.ages?.length ? o.ages : o.age ? [o.age] : []).map(String).includes(age)));
}
function renderFilters(all) {
  const box = $("filters");
  if (!FILTER_CATS.includes(category) || !all.length) { box.hidden = true; return; }
  const brands = [...new Set(all.map((o) => o.brand || o.store).filter(Boolean))];
  const sizes = [...new Set(all.flatMap((o) => o.sizes?.length ? o.sizes : o.size ? [o.size] : []))];
  const genders = [...new Set(all.map((o) => o.gender).filter(Boolean))];
  const types = [...new Set(all.map((o) => o.type).filter(Boolean))];
  const ages = [...new Set(all.flatMap((o) => o.ages?.length ? o.ages : o.age ? [o.age] : []))];
  const prev = currentFilters();
  box.hidden = false;
  box.innerHTML = `<strong>${t().filters}</strong>
    <label>${t().brand} <select id="fBrand"><option value="">${t().allBrands}</option>
      ${brands.map((b) => `<option ${b === prev.brand ? "selected" : ""}>${esc(b)}</option>`).join("")}</select></label>
    <label>${t().minPrice} <input id="fMin" type="number" min="0" value="${prev.min ?? ""}"></label>
    <label>${t().maxPrice} <input id="fMax" type="number" min="0" value="${prev.max ?? ""}"></label>
    ${(category === "fashion" || category === "baby" || category === "art" || category === "sports") && sizes.length ? `<label>${category === "baby" ? t().diaperSize : t().size} <select id="fSize"><option value="">${t().allSizes}</option>
      ${sizes.map((z) => `<option ${String(z) === prev.size ? "selected" : ""}>${esc(z)}</option>`).join("")}</select></label>` : ""}
    ${(category === "fashion" || category === "sports") && genders.length ? `<label>${t().gender} <select id="fGender"><option value="">${t().allGenders}</option>
      ${genders.map((g) => `<option value="${esc(g)}" ${g === prev.gender ? "selected" : ""}>${esc(t()[g] || g)}</option>`).join("")}</select></label>` : ""}
    ${(category === "beauty" || category === "baby" || category === "art" || category === "sports") && types.length ? `<label>${t().productType} <select id="fType"><option value="">${t().allTypes}</option>
      ${types.map((ty) => `<option value="${esc(ty)}" ${ty === prev.type ? "selected" : ""}>${esc(t()[ty] || ty)}</option>`).join("")}</select></label>` : ""}
    ${category === "baby" && ages.length ? `<label>${t().age} <select id="fAge"><option value="">${t().allAges}</option>
      ${ages.map((a) => `<option value="${esc(a)}" ${String(a) === prev.age ? "selected" : ""}>${esc(a)}</option>`).join("")}</select></label>` : ""}
    <button type="button" id="fClear">${t().clearFilters}</button>
    <span id="fCount"></span>`;
  box.oninput = () => render(lastData, true);
  box.onchange = () => render(lastData, true);
  $("fClear").onclick = () => { box.querySelectorAll("input,select").forEach((i) => (i.value = "")); render(lastData, true); };
}

function render(data, keepFilters = false) {
  lastData = data;
  $("demoBanner").hidden = !data.demo;
  $("demoBanner").textContent = t().demo;
  $("understood").textContent = data.understoodAs ? `${t().understood} ${data.understoodAs}` : "";
  $("coffeeChips").innerHTML = (data.coffeeTypes || []).map((c) =>
    `<button type="button" class="chip" data-coffee="${esc(c)}">${esc(c)}</button>`).join("");
  if (!data.configured) { $("status").textContent = t().notConfigured; $("results").innerHTML = ""; return; }
  if (!keepFilters) renderFilters(data.exact);
  const shown = FILTER_CATS.includes(category) ? applyFilters(data.exact) : data.exact;
  const fc = $("fCount");
  if (fc) fc.textContent = t().matching(shown.length, data.exact.length);
  $("status").textContent = shown.length ? "" : t().noResults;
  $("results").innerHTML = shown.map((o, i) => card(o, i === 0)).join("");
  $("alternatives").innerHTML = data.alternatives?.length
    ? `<h2>${t().alternatives}</h2>` + data.alternatives.map((o) => card(o)).join("") : "";
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-copy]"); if (!b) return;
  e.preventDefault();
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = t().copied; } catch {}
});

$("searchForm").onsubmit = async (e) => {
  e.preventDefault();
  const q = $("q").value.trim(); if (!q) return;
  recordSearch(q, category);
  const my = ++seq;
  controller = new AbortController();
  $("searchBtn").disabled = true; $("searchBtn").textContent = t().searching;
  $("cancelBtn").hidden = false; $("status").textContent = "";
  try {
    localStorage.setItem("homeLocation", $("city").value.trim());
    const params = new URLSearchParams({ q, category, city: $("city").value.trim() });
    const r = await fetch(`/api/search?${params}`, { signal: controller.signal });
    const data = await r.json();
    if (my !== seq) return; // cancelled meanwhile: ignore late result
    if (data.category && data.category !== category) { category = data.category; }
    render(data);
  } catch (err) {
    if (my === seq && err.name !== "AbortError") $("status").textContent = t().noResults;
  } finally {
    if (my === seq) {
      $("searchBtn").disabled = false; $("searchBtn").textContent = t().search;
      $("cancelBtn").hidden = true;
    }
  }
};
$("cancelBtn").onclick = () => {
  seq++; controller?.abort();
  $("searchBtn").disabled = false; $("searchBtn").textContent = t().search;
  $("cancelBtn").hidden = true; $("status").textContent = t().cancelled;
};

// PWA install prompt: the browser decides if/when beforeinstallprompt
// fires — it cannot be forced. When it does, show a prominent banner
// right away (like the native Install app dialog) plus the header button.
let deferredInstall = null;
const installDismissed = () => localStorage.getItem("installDismissed") === "1";
const isInstalled = () =>
  matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
function updateInstallBanner() {
  const show = Boolean(deferredInstall) && !installDismissed() && !isInstalled();
  $("installBanner").hidden = !show;
  $("installBtn").hidden = !show;
}
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault(); deferredInstall = e; updateInstallBanner();
});
addEventListener("appinstalled", () => {
  deferredInstall = null; localStorage.setItem("installDismissed", "1"); updateInstallBanner();
});
async function promptInstall() {
  if (!deferredInstall) return;
  deferredInstall.prompt(); // native Install app dialog
  const choice = await deferredInstall.userChoice;
  deferredInstall = null;
  if (choice?.outcome === "accepted") localStorage.setItem("installDismissed", "1");
  updateInstallBanner();
}
$("installBtn").onclick = promptInstall;
$("installNow").onclick = promptInstall;
$("installDismiss").onclick = () => {
  localStorage.setItem("installDismissed", "1"); updateInstallBanner();
};
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

// Restore last search text (does not auto-run)
try {
  const last = loadHistory()[0];
  if (last?.q) { $("q").value = last.q; category = last.category; }
} catch {}
applyChrome();
