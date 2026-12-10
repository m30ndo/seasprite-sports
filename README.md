# Seasprite Sports: shop, trade portal, stock API and admin

Next.js 15 · Tailwind v4 · Supabase (Postgres + auth) · Stripe Checkout. Replaces the Shopify store at seaspritesports.com.

## What's in it

**Shop** (`/`): brand and category pages, product pages with size/colour pickers and live stock per variant ("3 in our Rustington warehouse", "30 due Early Jan", special order), search, clearance, basket, Stripe checkout (free UK delivery over £50, set in admin), customer accounts with order history.

**Trade portal** (`/trade`): businesses apply online; once approved they see their price tier (Dealer or Standard trade, plus any extra % discount) ex VAT, live stock and due-in on every line they're allowed to see, quick-order straight from the price list with their own PO number, order history, CSV download.

**Stock API** (`/api/v1`, docs at `/trade/api`): each trade account creates its own API keys. A key only sees the catalogues assigned to that account, priced at that account's terms.
- `GET /api/v1/stock` (filters: `brand`, `in_stock=true`, `updated_since=ISO`, `format=csv`)
- `GET /api/v1/stock/{sku}`
- `GET /api/v1/account`
- Webhooks: signed `stock.updated` POSTs whenever stock changes on a line the client can see.
- Keys are stored hashed; 120 requests a minute per key; every call is logged.

**Admin / CRM** (`/admin`, staff only): overview (stock units and value, due in, low stock, orders, trade applications, API calls), fast stock grid with goods-in and due notes, CSV export → edit in Excel → CSV import, full stock history (every change logged with who and why), products and variants (dealer / trade / RRP), orders (shop and trade, status flow that takes and returns stock), trade accounts (approve, tier, discount, terms, catalogues, logins, API keys, notes/calls log), catalogues (whole brands or hand-picked products), customers, settings.

### Stock rules
- Counted lines hold `on hand` and `due in`. Lines the sheet only marked "ok" are *not counted* and use an availability flag (in stock / out / special order / on request).
- A paid shop order or a confirmed trade order takes stock from the shelf first, then allocates from stock due in; anything beyond is a back order and never drives stock negative. Cancelling or refunding reverses exactly what was taken.

## Data
`data/stock-sheet-2026-12-10.mjs` is the Google Sheet "2026 SEASPRITE Trade Prices / STOCK" (all 10 brand tabs) transcribed on 10 Dec 2026: 191 products, 469 variants. `npm run seed:build` turns it into `supabase/seed.sql`.

## Run it locally
Needs Node 20+ and Docker.
```bash
npm install
npx supabase start            # local Postgres + auth; prints the keys
cp .env.example .env.local    # paste API URL, anon key and service_role key
npx supabase db reset         # schema + Seasprite stock
node --env-file=.env.local scripts/demo-users.mjs   # demo logins
npm run dev                   # http://localhost:3000
```
Demo logins: staff `admin@seasprite.test` / `seasprite-admin` (→ `/admin`); trade `shop@example-watersports.test` / `seasprite-trade` (→ `/trade`, dealer tier, "Windsurf hardware" catalogue).

Without Stripe keys, checkout creates an order "awaiting payment" that you mark paid in admin. With keys, add a webhook to `/api/stripe/webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired`.

## Going live (later)
1. Create a Supabase project (London), run `supabase/migrations/*` then `supabase/seed.sql`, add the first admin to `staff`.
2. Deploy to Vercel with the env vars in `.env.example`; set Supabase Auth Site URL and redirect URLs.
3. Stripe live keys + webhook.
4. Product photos: set Image URL per product in admin (bulk image import is a next step).
