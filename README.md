# Flea Market

A standalone browser game prototype focused entirely on a Tarkov-inspired player marketplace. No map, combat, or exploration.

## Run locally

Open `index.html` in a modern browser. Game state is saved in browser local storage.

## Current prototype

- Browse simulated trader listings
- Search, category filtering, and sorting
- Inspect item details, market depth, visible sell-side asks, and your own open bids
- Buy quantities across multiple trader listings, automatically filling the cheapest asks first
- Store purchased inventory
- Create and withdraw sell offers
- Place purchase orders with reserved funds, instant fills, and resting unfilled bids
- Match bids against the cheapest available trader asks, including partial fills and price improvement
- List player sell offers in the market, with immediate fills against simulated trader bids
- Charge a 2% listing fee (minimum ₽10) on offers that remain listed
- Simulate market activity every minute with NPC restocking, bid replenishment, and small price movements
- Apply elapsed market cycles on return, capped at 120 minutes
- View trader buy quotes and your own bids in the item order book
- Balance, trader reputation, and trade history
- Item price history charts and a persistent watchlist
- Automatic fills for resting player bids as NPC listings restock
- Automatic fills for player sell offers when simulated trader bids replenish
- Listing fees, net-worth accounting, and offline market progression
- Dedicated compact mobile navigation

## Current limitations

This is a single-player local simulation. Listings and NPC supply are generated locally; there is no shared market, account system, backend, or real player-to-player trading yet. Browser storage is local to the device and browser.

## GitHub Pages

The repository is structured as a static site. Enable GitHub Pages in **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save. The game will be served from `index.html`.

## Next development priorities

1. Expand the item catalogue and improve item-specific presentation.
2. Add deeper price history, charts, and market statistics.
3. Improve NPC trader behaviour and supply/demand response.
4. Add progression and unlocks only if they strengthen the trading loop.
5. Introduce a backend only when the local economic loop is proven fun.
