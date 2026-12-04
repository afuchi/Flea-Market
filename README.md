# Flea Market

The in-game economy uses **euros (€)**. Existing rouble-denominated browser saves are converted to euros automatically at a 100:1 rate while preserving their relative purchasing power.

A standalone browser game prototype focused entirely on a Tarkov-inspired player marketplace. No map, combat, or exploration.

## Run locally

Open `index.html` in a modern browser. Game state is saved in browser local storage.

## Browser tests

A Chromium end-to-end smoke suite runs on pushes to `main`. It exercises initial load, search, watchlist and price alerts, purchases, resting bids and cancellation, sell offers and withdrawal, trader negotiation, market pulses, saved state, and mobile navigation. The workflow also fails on uncaught browser JavaScript errors.

## Current prototype

- Browse a catalogue of 46 tradable goods across seven categories
- Additive catalogue migration: existing saves receive newly introduced items and stock without resetting balance, inventory, orders, or history
- Browse simulated trader listings from four differentiated independent traders
- Compare trader specialties, stock levels, quote depth, buying appetite, and pricing behaviour in a dedicated Traders page
- Generate trader-specific asking prices and restocking volumes
- Reprice trader buy quotes according to each desk’s buying stance and quote tier
- Move reference prices in response to visible supply-versus-demand pressure
- Track persistent relationships with each trader independently
- Improve negotiation terms through repeat trading and larger available stock
- Negotiate item prices directly with individual traders, including counteroffers
- Give each trader a finite euro-denominated operating budget that replenishes gradually
- Limit trader buy-quote depth according to available funds
- Credit trader budgets when players buy their stock and debit them when they buy player goods
- Adjust trader asking and buying prices according to relationship standing
- Display each trader’s current funds, relationship level, active quotes, and stock in the Traders directory
- Include a dedicated six-item mobile navigation bar
- Dense, in-game-inspired trading terminal presentation with olive-charcoal panels, squared controls, compact listing rows, seller column, and item inspection pane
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
- Persistent per-item price alerts for upward or downward threshold crossings, checked on market updates
- Automatic fills for resting player bids as NPC listings restock
- Automatic fills for player sell offers when simulated trader bids replenish
- Listing fees, net-worth accounting, and offline market progression
- Dedicated compact mobile navigation

## Current limitations

This is a single-player local simulation. Listings and NPC supply are generated locally; there is no shared market, account system, backend, or real player-to-player trading yet. Browser storage is local to the device and browser.

## GitHub Pages

The repository is structured as a static site. Enable GitHub Pages in **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save. The game will be served from `index.html`.

## Development direction

The next focus is deepening the trading economy while keeping the game focused on the marketplace. The prototype deliberately excludes a world or combat loop.
