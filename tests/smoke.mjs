import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { chromium } from "playwright";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = await readFile(join(root, "index.html"));
const server = createServer((req, res) => {
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(html);
});
await new Promise(resolve => server.listen(4173, "127.0.0.1", resolve));

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on("pageerror", error => errors.push(error.message));

try {
  await page.goto("http://127.0.0.1:4173", { waitUntil: "load" });
  await page.locator("#balance").waitFor();
  assert.match(await page.locator("#balance").innerText(), /€\s*1,250\.00/);
  assert.ok(Number(await page.locator("#listingCount").innerText()) > 0, "market should seed listings");

  await page.locator("#search").fill("Circuit board");
  assert.ok(await page.locator(".listing").count() > 0, "search should return matching listings");
  for (const name of await page.locator(".listing .iname").allInnerTexts()) {
    assert.match(name, /Circuit board/i);
  }
  await page.locator("#search").fill("");
  await page.locator(".listing").first().click();

  await page.locator("#watchToggle").click();
  await page.locator('[data-page="watchlist"]').first().click();
  assert.ok(await page.locator("#watchlist .row").count() > 0, "watchlist should retain selected item");
  await page.getByRole("button", { name: /Price alert/ }).first().click();
  await page.locator("#alerttarget").fill("999999");
  await page.locator("#confirm").click();
  assert.equal(await page.locator("#modalbg").evaluate(el => el.classList.contains("open")), false);

  await page.locator('[data-page="market"]').first().click();
  await page.locator(".listing").first().click();
  const beforeBuy = await page.locator("#balance").innerText();
  await page.locator("#buy").click();
  await page.locator("#qty").fill("1");
  await page.locator("#confirm").click();
  assert.notEqual(await page.locator("#balance").innerText(), beforeBuy, "purchase should change available balance");

  await page.locator(".listing").first().click();
  await page.locator("#bid").click();
  await page.locator("#bidprice").fill("999999");
  await page.locator("#bidqty").fill("2");
  await page.locator("#confirm").click();
  assert.equal(await page.locator("#modalbg").evaluate(el => el.classList.contains("open")), true, "invalid bid should keep its form open");
  await page.locator("#cancel").click();
  assert.equal(await page.locator("#modalbg").evaluate(el => el.classList.contains("open")), false, "cancel should close modal and clear pending transaction");
  await page.locator("#bid").click();
  await page.locator("#bidprice").fill("0.01");
  await page.locator("#bidqty").fill("2");
  await page.locator("#confirm").click();
  await page.locator('[data-page="orders"]').first().click();
  assert.match(await page.locator("#orders").innerText(), /2 wanted/, "resting bid should appear in orders");
  await page.locator("#orders [data-cancel]").click();
  assert.match(await page.locator("#orders").innerText(), /No active purchase orders/);

  await page.locator('[data-page="market"]').first().click();
  await page.locator("#sell").click();
  await page.locator("#sellprice").fill("1000");
  await page.locator("#sellqty").fill("1");
  await page.locator("#confirm").click();
  await page.locator('[data-page="offers"]').first().click();
  assert.match(await page.locator("#offers").innerText(), /ACTIVE/, "sell offer should be listed");
  await page.locator("#offers [data-withdraw]").click();
  assert.match(await page.locator("#offers").innerText(), /No active offers/);

  await page.locator('[data-page="market"]').first().click();
  await page.locator(".listing").first().click();
  await page.getByRole("button", { name: "Negotiate" }).click();
  await page.locator("#confirm").click();
  await page.locator('[data-page="history"]').first().click();
  assert.match(await page.locator("#history").innerText(), /Negotiated purchase/, "accepted negotiation should be recorded");

  await page.evaluate(() => {
    S.lastPulse = Date.now() - 60000;
    pulseMarket();
  });
  assert.match(await page.locator("#marketEvent").innerText(), /MARKET BULLETIN|No active market bulletin/);
  assert.ok(await page.evaluate(() => Object.values(S.priceHistory).some(points => points.length > 1)), "market pulse should append price history");

  await page.reload();
  await page.locator('[data-page="watchlist"]').first().click();
  assert.ok(await page.locator("#watchlist .row").count() > 0, "watchlist should survive reload");
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.locator(".mobile-nav").isVisible(), true, "mobile navigation should be visible");
  await page.locator(".mobile-nav [data-page='inventory']").click();
  assert.equal(await page.locator("#page-inventory").evaluate(el => el.classList.contains("active")), true);

  assert.deepEqual(errors, [], "browser should not emit uncaught JavaScript errors");
  console.log("PASS: initial load, search, watchlist, price alert, purchase, resting bid/cancel, sell offer/withdraw, negotiation, market pulse, persistence, mobile navigation. No uncaught browser errors.");
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
