import { mkdir, writeFile } from "node:fs/promises";

const api = "https://api.tarkov-stammtisch.de";
const headers = {
  accept: "application/json",
  "user-agent": "FleaMarketPrototype/1.0 (afuchi/Flea-Market)"
};

async function getAll(path, label) {
  const all = [];
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    const url = new URL(path, api);
    url.searchParams.set("limit", String(pageSize));
    url.searchParams.set("offset", String(offset));
    url.searchParams.set("lang", "en");
    if (path.includes("fleaprice")) url.searchParams.set("game", "eft");
    let response;
    for (let attempt = 0; attempt < 3; attempt++) {
      response = await fetch(url, { headers });
      if (response.ok) break;
      if (attempt === 2 || response.status < 500 && response.status !== 429) {
        throw new Error(label + " HTTP " + response.status + ": " + (await response.text()).slice(0, 1000));
      }
      await new Promise(resolve => setTimeout(resolve, 1200 * (attempt + 1)));
    }
    const payload = await response.json();
    if (!Array.isArray(payload.data)) throw new Error(label + " returned no data array");
    all.push(...payload.data);
    console.log(label + ": fetched " + all.length);
    if (payload.data.length < pageSize) break;
  }
  return all;
}

const [rawItems, rawPrices] = await Promise.all([
  getAll("/api/items", "Item catalogue"),
  getAll("/api/fleaprice/items", "Flea prices")
]);
if (rawItems.length < 1000) throw new Error("Refusing to write incomplete item database: " + rawItems.length + " items");

const prices = new Map(rawPrices.map(x => [x.tarkovId, x]));
const items = rawItems.filter(x => x?.id && x?.name).map(x => {
  const flea = prices.get(x.id);
  const types = Array.isArray(x.types) ? x.types : [];
  const cat = x.category?.name || "Other";
  const priceRub = Number(flea?.price?.avgPrice || flea?.price?.minPrice || x.basePrice || 0);
  const baseRub = Number(x.basePrice || priceRub || 0);
  const change = Number(flea?.sparkLine?.totalChange || 0);
  const marketable = flea ? flea.sellable === true : !types.includes("noFlea");
  return {
    id: "eft_" + x.id,
    eftId: x.id,
    name: x.name,
    shortName: x.shortName || x.name,
    cat,
    icon: "▦",
    iconUrl: x.iconLink || "",
    wikiUrl: x.wikiLink || "",
    base: Math.max(0.01, Math.round(baseRub) / 100),
    price: Math.max(0.01, Math.round(priceRub) / 100),
    sourcePriceRub: priceRub,
    demand: Number(flea?.price?.listingCount || 0) > 100 ? "High" : Number(flea?.price?.listingCount || 0) > 20 ? "Medium" : "Low",
    change: Number.isFinite(change) ? Math.round(change * 10) / 10 : 0,
    weight: Number(x.weight || 0),
    width: Number(x.width || 1),
    height: Number(x.height || 1),
    eftTypes: types,
    marketable,
    minLevelForFlea: flea?.fleaLevelRequirement ?? null,
    low24hPrice: flea?.price?.minPrice ? Math.round(flea.price.minPrice) / 100 : 0,
    high24hPrice: flea?.price?.maxPrice ? Math.round(flea.price.maxPrice) / 100 : 0,
    listingCount: Number(flea?.price?.listingCount || 0),
    priceUpdatedAt: flea?.price?.updatedAt || null
  };
});

await mkdir("data", { recursive: true });
const output = {
  source: "Tarkov.dev community data via Tarkov-Stammtisch API mirror",
  itemSource: api + "/api/items",
  priceSource: api + "/api/fleaprice/items?game=eft",
  updatedAt: new Date().toISOString(),
  itemCount: items.length,
  fleaPriceCount: rawPrices.length,
  items
};
await writeFile("data/tarkov-items.json", JSON.stringify(output));
console.log("Wrote " + items.length + " Tarkov items; " + rawPrices.length + " current flea-price records.");
