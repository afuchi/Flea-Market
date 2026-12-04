# Flea Market

The in-game economy uses **euros (€)**. Existing rouble-denominated browser saves are converted to euros automatically at a 100:1 rate while preserving their relative purchasing power.

A standalone browser game prototype focused entirely on a Tarkov-inspired player marketplace. No map, combat, or exploration.

## Run locally

Open `index.html` in a modern browser. Game state is saved in browser local storage.

## Current prototype

- Browse a catalogue of 46 tradable goods across seven categories
- Additive catalogue migration: existing saves receive newly introduced items and stock without resetting balance, inventory, orders, or history
- Browse simulated trader listings from four differentiated independent traders\n- Compare trader specialties, stock levels, quote depth, buying appetite, and pricing behaviour in a dedicated Traders page\n- Generate trader-specific asking prices and restocking volumes\n- Reprice trader buy quotes according to each desk’s buying stance and quote tier\n- Move reference prices in response to visible supply-versus-demand pressure
- Search, category filtering, and sorting
- Inspect item details, market depth, visible sell-side asks, your own open bids, and three simulated trader buy-quote levels per item
- Sell inventory into the best eligible trader quote, consuming quote depth from the highest bid downward
- Buy quantities across multiple trader listings, automatically filling the cheapest asks first
- Store purchased inventory
- Create and withdraw sell offers
- Place purchase orders with reserved funds, instant fills, and resting unfilled bids
- Match bids against the cheapest available trader asks, including partial fills and price improvement
- List player sell offers in the market, with immediate fills against simulated trader bids
- Charge a 2% listing fee (minimum €0.10) on offers that remain listed
- Simulate market activity every minute with NPC restocking, bid replenishment, and small price movements
- Generate rotating category-specific shortages and surpluses that influence item prices, listing prices, and restocking targets
- Display a live market bulletin with the affected category, event description, and remaining duration
- Support euro-cent price precision for bids and sell offers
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

## Development direction

The next focus is making the market economy more convincing: differentiated trader behaviour, more meaningful supply and demand, and clearer market information. The prototype remains deliberately focused on trading rather than adding a world or combat loop.
