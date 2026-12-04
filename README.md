# Flea Market

A standalone browser-based flea-market simulation inspired by Escape from Tarkov. The project is focused on listings, bids, inventory, pricing and market activity. It has no map, combat or exploration.

## Game item database

- Uses a checked-in English Escape from Tarkov item database from the community-maintained Tarkov.dev dataset, retrieved through the Tarkov-Stammtisch REST mirror. A GitHub Actions job refreshes the database daily and when the fetch script changes.
- Current snapshot (4 December 2026): 5,498 items across 114 categories, 4,107 marked flea-eligible, and 4,050 current flea-price records.
- Includes source item IDs, names, categories, item types, dimensions, weights, item icons and wiki links.
- Includes flea-restricted items in the searchable catalogue and marks whether an item is flea eligible.
- Search covers the full imported item catalogue, not only items with active listings.
- Uses the current flea average (or lowest flea listing) where available, falling back to the in-game base price. Source rouble values are divided by 100 for the prototype's euro display scale. This is a game-economy conversion, not a live currency exchange rate.
- The full catalogue is loaded from the checked-in JSON file and is not duplicated into the game save. If that file is unavailable, the market pauses and clearly reports the error rather than presenting placeholder goods as Tarkov items.

Tarkov.dev and Tarkov-Stammtisch are community data sources, not official Battlestate Games services. Escape from Tarkov names and game assets are the property of Battlestate Games and their respective rights holders.

## Simulated flea users

- 24 locally simulated user accounts with distinct generated handles, wallets, inventories and trade counts.
- Users create sell listings and reserved buy orders.
- Users buy from and sell to one another, including partial fills.
- Users can buy the player's sell offers.
- The player can buy simulated user listings; the seller receives the proceeds in their wallet.
- Resting player buy orders can fill against simulated user listings.
- User listings age, reprice and can be withdrawn by their owners.
- A market activity feed records simulated transactions.
- All simulated accounts and their activity are local to the current browser save. They are not real online players and do not communicate with other users.

The existing independent trader desks remain as additional simulated counterparties.

## Other market features

- Euro-denominated balance and cent-precision pricing.
- Existing rouble-denominated saves are converted once at a 100:1 scale, preserving their relative purchasing power.
- Search, category filtering, sorting and item inspection.
- Watchlist and price alerts.
- Buy quantities across multiple asks, cheapest first.
- Player inventory, sell offers, purchase orders and cancellation.
- Trader and simulated-user buy-side depth.
- 2% fee (minimum €0.10) on sell offers that remain listed.
- Price history and minute-based market updates.
- Supply shortages and surpluses that influence local reference prices and stock.
- Responsive desktop and mobile layouts.

## Run locally

Open `index.html` in a modern browser. The checked-in item database is loaded from `data/tarkov-items.json`; internet access is only needed to refresh that file. Market state and simulated accounts are stored in browser local storage.

## Browser tests

Chromium and WebKit end-to-end smoke suites run on pushes to `main`. It verifies the live item import, weapon and attachment entries, simulated user listings and bids, player-to-user purchases and sales, user-to-user trading, trader negotiation, price alerts, persistence, mobile navigation and uncaught browser errors.

## Current limitations

This is a single-player local simulation. There is no backend, shared order book, login system, multiplayer or connection to the live Escape from Tarkov flea market. Imported reference prices are snapshots from the community data feed; individual listings, bids, trades and simulated-user activity are generated locally.

## GitHub Pages

Enable GitHub Pages in **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
