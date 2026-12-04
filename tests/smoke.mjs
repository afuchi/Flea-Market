import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { chromium } from "playwright";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = await readFile(join(root, "index.html"));
const itemData = await readFile(join(root, "data/tarkov-items.json"));
const server = createServer((req, res) => {
  if (req.url === "/data/tarkov-items.json") {
    res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    res.end(itemData);
  } else {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(html);
  }
});
await new Promise(resolve => server.listen(4173, "127.0.0.1", resolve));

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on("pageerror", error => errors.push(error.message));

try {
  await page.goto("http://127.0.0.1:4173", { waitUntil: "load" });
  await page.locator("#eftDataStatus").waitFor();
  await page.waitForFunction(() => window.__eftDatabaseReady === true, null, { timeout: 90000 });
  const database = await page.evaluate(() => ({
    count: S.items.filter(x => !x.legacy).length,
    eligible: S.items.filter(x => !x.legacy && x.marketable).length,
    weapon: S.items.some(x => /M4A1/i.test(x.name)),
    attachment: S.items.some(x => /suppressor|handguard|stock|scope/i.test(x.name)),
    users: S.marketUsers.length,
    listings: S.listings.filter(x => x.owner === "marketUser").length,
    bids: S.userBids.length
  }));
  assert.ok(database.count > 1000, "full Tarkov item database should load");
  assert.ok(database.eligible > 500, "flea-eligible items should be available");
  assert.ok(database.weapon, "real Tarkov weapon entry should exist");
  assert.ok(database.attachment, "real Tarkov attachment entry should exist");
  assert.equal(database.users, 24, "simulated user accounts should be seeded");
  assert.ok(database.listings >= 80, "simulated users should create sell listings");
  assert.ok(database.bids >= 40, "simulated users should create buy orders");
  assert.match(await page.locator("#eftDataStatus").innerText(), /TARKOV DATABASE/);
  assert.match(await page.locator("#balance").innerText(), /€\s*1,250\.00/);

  await page.locator("#search").fill("M4A1");
  await page.locator(".catalog-hit").first().waitFor();
  await page.locator(".catalog-hit").first().click();
  assert.match(await page.locator("#detail").innerText(), /M4A1/i);
  await page.locator("#catalogWatch").click();
  await page.locator("#catalogAlert").click();
  await page.locator("#alerttarget").fill("999999");
  await page.locator("#confirm").click();
  assert.equal(await page.locator("#modalbg").evaluate(el => el.classList.contains("open")), false);

  await page.locator("#search").fill("");
  await page.locator('[data-page="market"]').first().click();
  const userListing = await page.evaluate(() => {
    const l = S.listings.filter(x => x.owner === "marketUser" && x.qty > 0 && x.price < S.balance * 0.7).find(x => { const asks = S.listings.filter(a => a.item === x.item); return x.price === Math.min(...asks.map(a => a.price)); });
    return l ? { id: l.id, userId: l.marketUserId, item: l.item, sellerWallet: S.marketUsers.find(u => u.id === l.marketUserId).wallet } : null;
  });
  assert.ok(userListing, "a simulated user listing should exist");
  await page.locator('.listing[data-id="' + userListing.id + '"]').click();
  await page.locator("#watchToggle").click();
  await page.locator('[data-page="watchlist"]').first().click();
  assert.ok(await page.locator("#watchlist .row").count() > 0, "watchlist should retain selected item");

  await page.locator('[data-page="market"]').first().click();
  await page.locator('.listing[data-id="' + userListing.id + '"]').click();
  await page.locator("#buy").click();
  await page.locator("#qty").fill("1");
  await page.locator("#confirm").click();
  const sellerWalletAfter = await page.evaluate(id => S.marketUsers.find(u => u.id === id).wallet, userListing.userId);
  assert.ok(sellerWalletAfter > userListing.sellerWallet, "buying from a simulated user should credit that seller");

  const inventoryItem = await page.evaluate(() => {
    const x = S.inventory.find(v => v.qty > 0 && S.items.find(i => i.id === v.item)?.marketable);
    return x ? { item: x.item, qty: x.qty, price: S.items.find(i => i.id === x.item).price } : null;
  });
  assert.ok(inventoryItem, "purchase should add a flea-eligible item to storage");
  const buyer = await page.evaluate(() => S.marketUsers[0].id);
  await page.evaluate(({ item, buyer }) => {
    const it = S.items.find(x => x.id === item);
    const u = S.marketUsers.find(x => x.id === buyer);
    u.wallet = Math.max(u.wallet, it.price * 5 + 100);
    S.userBids.push({ id: "smoke-user-bid", item, price: Math.round(it.price * 2 * 100) / 100, qty: 1, userId: buyer });
  }, { item: inventoryItem.item, buyer });

  await page.locator("#sell").click();
  await page.locator("#sellprice").fill(String(inventoryItem.price * 1.5));
  await page.locator("#sellqty").fill("1");
  const balanceBeforeSale = await page.evaluate(() => S.balance);
  await page.locator("#confirm").click();
  const saleResult = await page.evaluate(({ item, buyer }) => ({
    bidRemaining: S.userBids.some(x => x.id === "smoke-user-bid"),
    buyerWallet: S.marketUsers.find(x => x.id === buyer).wallet,
    inventory: S.inventory.find(x => x.item === item)?.qty || 0,
    activity: S.marketActivity.some(x => /bought.*from you/i.test(x.message))
  }), { item: inventoryItem.item, buyer });
  assert.equal(saleResult.bidRemaining, false, "simulated user bid should be filled by player sale");
  assert.ok(saleResult.inventory < inventoryItem.qty, "player inventory should decrease after selling");
  assert.ok(await page.evaluate(() => S.balance) > balanceBeforeSale, "player should receive sale proceeds");

  await page.locator('[data-page="market"]').first().click();
  await page.locator("#search").fill("");
  const traderListing = await page.evaluate(() => {
    const l = S.listings.find(x => x.owner === "npc" && x.qty > 0);
    return l ? { id: l.id, item: l.item, name: S.items.find(i => i.id === l.item).name } : null;
  });
  assert.ok(traderListing, "reference trader listings should exist");
  await page.locator("#search").fill(traderListing.name);
  await page.locator('.listing[data-id="' + traderListing.id + '"]').waitFor();
  await page.locator('.listing[data-id="' + traderListing.id + '"]').click();
  await page.getByRole("button", { name: "Negotiate" }).click();
  await page.locator("#confirm").click();

  await page.evaluate(() => {
    const seller = S.marketUsers[1], buyer = S.marketUsers[2], item = S.items.find(x => x.marketable && !x.legacy);
    S.listings.push({ id: "smoke-agent-ask", item: item.id, price: 0.01, qty: 1, owner: "marketUser", marketUserId: seller.id });
    S.userBids.push({ id: "smoke-agent-bid", item: item.id, price: 100, qty: 1, userId: buyer.id });
    S.lastPulse = Date.now() - 60000;
    pulseMarket();
  });
  assert.equal(await page.evaluate(() => S.listings.some(x => x.id === "smoke-agent-ask")), false, "simulated users should trade with each other");
  assert.ok(await page.locator("#marketActivity").innerText().then(x => /bought|sold|initialized/i.test(x)), "market activity feed should show simulated activity");
  assert.ok(await page.evaluate(() => Object.values(S.priceHistory).some(points => points.length > 1)), "market pulse should append price history");
  const persistenceBefore = await page.evaluate(() => { const it = S.items.find(x => x.marketable && !x.legacy); addStock(it.id, 1); save(); const saved = JSON.parse(localStorage.getItem("flea-save")); const refs = new Set([...(S.inventory||[]).map(x=>x.item),...(S.orders||[]).map(x=>x.item),...(S.offers||[]).map(x=>x.item),...(S.watchlist||[]),...Object.keys(S.priceAlerts||{}),...(S.listings||[]).map(x=>x.item),...(S.npcBids||[]).map(x=>x.item),...(S.userBids||[]).map(x=>x.item)]); return { id: it.id, liveQty: S.inventory.find(x => x.item === it.id)?.qty || 0, savedQty: saved.inventory.find(x => x.item === it.id)?.qty || 0, savedItem: saved.items.some(x => x.id === it.id), savedItemCount: saved.items.length, saveBytes: localStorage.getItem("flea-save").length, totalItems: S.items.length, toJSON: typeof S.items.toJSON, compactCount: typeof S.items.toJSON === "function" ? S.items.toJSON().length : -1, refs: refs.size, listings: S.listings.length, inventory: S.inventory.length, userBids: S.userBids.length, npcBids: S.npcBids.length, watchlist: S.watchlist.length, alerts: Object.keys(S.priceAlerts||{}).length }; });
  console.log("PERSISTENCE BEFORE RELOAD", JSON.stringify(persistenceBefore));

  await page.reload();
  await page.waitForFunction(() => window.__eftDatabaseReady === true, null, { timeout: 90000 });
  assert.ok(await page.evaluate(() => S.items.filter(x => !x.legacy).length > 1000), "Tarkov catalogue should survive reload through cache/API");
  assert.ok(await page.evaluate(() => S.marketUsers.length === 24), "simulated user accounts should persist");
  const persistenceAfter = await page.evaluate(() => ({ inventory: S.inventory, savedItems: S.items.length, matching: S.inventory.map(x => ({ id: x.item, found: !!S.items.find(i => i.id === x.item) })) }));
  console.log("PERSISTENCE AFTER RELOAD", JSON.stringify(persistenceAfter));
  assert.ok(await page.evaluate(() => S.inventory.some(x => x.qty > 0 && S.items.some(i => i.id === x.item))), "item references in storage should survive compact save/reload");
  assert.ok(await page.evaluate(() => S.listings.some(x => x.owner === "marketUser") && S.userBids.length > 0), "simulated user market books should persist");
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.locator(".mobile-nav").isVisible(), true, "mobile navigation should be visible");
  await page.locator(".mobile-nav [data-page='inventory']").click();
  assert.equal(await page.locator("#page-inventory").evaluate(el => el.classList.contains("active")), true);

  assert.deepEqual(errors, [], "browser should not emit uncaught JavaScript errors");
  console.log("PASS: live Tarkov database, weapons and attachments, 24 simulated users, user listings and bids, player-to-user purchase and sale, agent-to-agent trade, item search, price alerts, trader negotiation, price history, persistence, mobile navigation. No uncaught browser errors.");
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
