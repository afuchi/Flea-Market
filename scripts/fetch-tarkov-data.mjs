import { mkdir, writeFile } from "node:fs/promises";

const endpoint = "https://api.tarkov.dev/graphql";
const query = "query FleaMarketItems { items(lang: en) { id name shortName basePrice width height iconLink gridImageLink wikiLink types avg24hPrice lastLowPrice low24hPrice high24hPrice changeLast48hPercent weight minLevelForFlea category { name } categories { name } } }";

const response = await fetch(endpoint, {
  method: "POST",
  headers: { "content-type": "application/json", accept: "application/json", "user-agent": "FleaMarketPrototype/1.0 (GitHub repository afuchi/Flea-Market)" },
  body: JSON.stringify({ query })
});
if (!response.ok) throw new Error("Tarkov.dev HTTP " + response.status + ": " + (await response.text()).slice(0, 1800));
const payload = await response.json();
if (payload.errors?.length) throw new Error(payload.errors.map(x => x.message).join("; "));
if (!Array.isArray(payload.data?.items)) throw new Error("Tarkov.dev returned no item array");

const items = payload.data.items.filter(x => x?.id && x?.name).map(x => {
  const types = Array.isArray(x.types) ? x.types : [];
  const category = x.category?.name || x.categories?.[0]?.name || "Other";
  const sourcePriceRub = Number(x.avg24hPrice || x.lastLowPrice || x.low24hPrice || x.basePrice || 0);
  const price = Math.max(0.01, Math.round(sourcePriceRub) / 100);
  const change = Number(x.changeLast48hPercent || 0);
  return {
    id: "eft_" + x.id,
    eftId: x.id,
    name: x.name,
    shortName: x.shortName || x.name,
    cat: category,
    icon: "▦",
    iconUrl: x.iconLink || x.gridImageLink || "",
    wikiUrl: x.wikiLink || "",
    base: Math.max(0.01, Math.round(Number(x.basePrice || sourcePriceRub)) / 100),
    price,
    sourcePriceRub,
    demand: Math.abs(change) > 12 ? "High" : Math.abs(change) > 4 ? "Medium" : "Low",
    change: Number.isFinite(change) ? Math.round(change * 10) / 10 : 0,
    weight: Number(x.weight || 0),
    width: Number(x.width || 1),
    height: Number(x.height || 1),
    eftTypes: types,
    marketable: !types.includes("noFlea"),
    minLevelForFlea: x.minLevelForFlea ?? null
  };
});

if (items.length < 1000) throw new Error("Refusing to write incomplete database: " + items.length + " items");
await mkdir("data", { recursive: true });
const output = {
  source: endpoint,
  attribution: "Tarkov.dev community API; Escape from Tarkov content belongs to Battlestate Games and its rights holders.",
  updatedAt: new Date().toISOString(),
  itemCount: items.length,
  items
};
await writeFile("data/tarkov-items.json", JSON.stringify(output));
console.log("Fetched " + items.length + " Tarkov items into data/tarkov-items.json");
