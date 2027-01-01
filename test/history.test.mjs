import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

// DOM simulation: loads the real public/app.js against stub elements and a
// Map-backed localStorage, so the tests prove deletion really clears the
// browser storage (and stays cleared on a simulated page refresh).
const appCode = await readFile(new URL("../public/app.js", import.meta.url), "utf8");
const html = await readFile(new URL("../public/index.html", import.meta.url), "utf8");

function makeStorage(seed = {}) {
  const map = new Map(Object.entries(seed));
  return {
    map,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

function loadApp(storage, confirmBox = { value: true }) {
  const elements = new Map();
  const el = (id) => {
    if (!elements.has(id)) {
      elements.set(id, {
        id, value: "", textContent: "", innerHTML: "", hidden: false,
        disabled: false, dataset: {}, submitted: 0,
        classList: { toggle() {} },
        setAttribute(k, v) { this[k] = v; },
        querySelectorAll: () => [],
        closest: () => null,
        requestSubmit() { this.submitted++; },
      });
    }
    return elements.get(id);
  };
  const sandbox = {
    console,
    localStorage: storage,
    document: {
      getElementById: el,
      documentElement: {},
      body: { classList: { toggle() {} } },
      title: "",
      addEventListener() {},
    },
    navigator: { onLine: true },
    matchMedia: () => ({ matches: false }),
    addEventListener() {},
    confirm: () => confirmBox.value,
    fetch: async () => ({
      json: async () => ({ configured: true, exact: [], alternatives: [], category: "stuff" }),
    }),
    URLSearchParams,
    AbortController,
  };
  vm.createContext(sandbox);
  vm.runInContext(appCode, sandbox);
  return { el, storage };
}

async function search(el, q) {
  el("q").value = q;
  await el("searchForm").onsubmit({ preventDefault() {} });
}
const clickDeleteOne = (el, index) =>
  el("historyList").onclick({
    target: { closest: (sel) => (sel === "[data-del-history]" ? { dataset: { delHistory: String(index) } } : null) },
  });

test("سجل البحث: يظهر بعد البحث وكل عملية لها زر حذف ✖ وزر حذف كامل", async () => {
  assert.match(html, /id="history"/);
  assert.match(html, /id="clearHistoryBtn"/);
  assert.match(html, /id="historyList"/);
  const storage = makeStorage();
  const { el } = loadApp(storage);
  assert.equal(el("history").hidden, true); // nothing saved yet
  await search(el, "كلوركس");
  await search(el, "قهوة");
  await search(el, "كلوركس"); // repeat moves to front, no duplicate
  const list = JSON.parse(storage.getItem("searchHistory"));
  assert.deepEqual(list.map((h) => h.q), ["كلوركس", "قهوة"]);
  assert.equal(JSON.parse(storage.getItem("lastSearch")).q, "كلوركس");
  assert.equal(el("history").hidden, false);
  assert.equal(el("clearHistoryBtn").textContent, "🗑️ احذف سجل البحث");
  assert.match(el("historyList").innerHTML, /كلوركس/);
  assert.match(el("historyList").innerHTML, /data-del-history="0"/);
  assert.match(el("historyList").innerHTML, /data-del-history="1"/);
});

test("حذف عملية وحدة بـ✖ يمسحها من التخزين ويحدّث البحث الأخير", async () => {
  const storage = makeStorage();
  const { el } = loadApp(storage);
  await search(el, "كلوركس");
  await search(el, "قهوة");
  clickDeleteOne(el, 0); // delete قهوة (the last search)
  assert.deepEqual(JSON.parse(storage.getItem("searchHistory")).map((h) => h.q), ["كلوركس"]);
  assert.equal(JSON.parse(storage.getItem("lastSearch")).q, "كلوركس");
  assert.equal(el("q").value, ""); // deleted search no longer shown in the box
  assert.doesNotMatch(el("historyList").innerHTML, /قهوة/);
  clickDeleteOne(el, 0); // delete the only remaining one
  assert.equal(storage.getItem("searchHistory"), null);
  assert.equal(storage.getItem("lastSearch"), null);
  assert.equal(el("history").hidden, true);
});

test("حذف السجل كامل: تأكيد أولًا، ثم مسح فعلي ما يرجع بعد التحديث", async () => {
  const storage = makeStorage();
  const confirmBox = { value: false };
  const { el } = loadApp(storage, confirmBox);
  await search(el, "كلوركس");
  el("clearHistoryBtn").onclick(); // user cancels the confirmation
  assert.notEqual(storage.getItem("searchHistory"), null);
  assert.equal(el("history").hidden, false);
  confirmBox.value = true;
  el("clearHistoryBtn").onclick();
  assert.equal(storage.getItem("searchHistory"), null);
  assert.equal(storage.getItem("lastSearch"), null);
  assert.equal(el("q").value, "");
  assert.equal(el("history").hidden, true);
  assert.match(el("status").textContent, /انحذف سجل البحث كامل/);
  // Simulated refresh: fresh page load over the same storage
  const again = loadApp(storage);
  assert.equal(again.el("q").value, "");
  assert.equal(again.el("history").hidden, true);
});

test("بحث أخير من نسخة قديمة يظهر في السجل وينحذف معه", () => {
  const storage = makeStorage({ lastSearch: JSON.stringify({ q: "مكيف", category: "appliances" }) });
  const { el } = loadApp(storage);
  assert.equal(el("q").value, "مكيف");
  assert.equal(el("history").hidden, false);
  assert.match(el("historyList").innerHTML, /مكيف/);
  el("clearHistoryBtn").onclick();
  assert.equal(storage.getItem("lastSearch"), null);
  assert.equal(storage.getItem("searchHistory"), null);
  assert.equal(el("q").value, "");
});

test("زر حذف السجل بالإنجليزي Delete search history", async () => {
  const storage = makeStorage({ lang: "en" });
  const { el } = loadApp(storage);
  await search(el, "coffee");
  assert.equal(el("clearHistoryBtn").textContent, "🗑️ Delete search history");
  el("clearHistoryBtn").onclick();
  assert.equal(storage.getItem("searchHistory"), null);
  assert.match(el("status").textContent, /Search history deleted/);
});
