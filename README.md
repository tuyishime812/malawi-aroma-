# Aroma Malawi Perfumes (Next.js)

A Next.js e-commerce app for **Aroma Malawi Perfumes** with:

- Customer storefront (product catalogue, cart, checkout)
- PayChangu payment gateway integration (mobile money / card)
- Cash on delivery option
- Admin dashboard (orders, confirmations, delivery tracking, staff, finance)
- Local JSON data store (`data/db.json`) for easy local setup

## Features

### Storefront
- Branded product catalogue (Aroma Malawi Perfumes)
- Cart and checkout
- Customer order confirmation / tracking page (`/order/[id]`) — no buyer login required
- Payment options:
  - **PayChangu** (redirect checkout)
  - **Cash on delivery**
- After order placement/payment, the buyer is directed to WhatsApp with a pre-filled order message to the seller
- Seller receives the order in the admin dashboard and via WhatsApp (customer-to-seller message)

### Admin dashboard (`/admin`)
- Secure admin login (password from env)
- Overview KPIs (money made, orders, pending, delivered, averages)
- Orders management:
  - confirm orders
  - update order status
  - update payment status
  - assign delivery staff
- Deliveries board (track out-for-delivery orders and staff workload)
- Delivery staff management (add / activate / remove)
- Finance page (money made, outstanding, PayChangu vs COD breakdown)

## Tech stack
- Next.js 14 (App Router)
- React 18
- File-based JSON storage (`data/db.json`)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create your local env file:
   ```bash
   copy .env.example .env.local
   ```
   (macOS/Linux: `cp .env.example .env.local`)

3. Edit `.env.local`:
   - `ADMIN_PASSWORD` = your admin password
   - `SESSION_SECRET` = long random string
   - `PAYCHANGU_SECRET_KEY` = your PayChangu secret key
   - `NEXT_PUBLIC_BASE_URL` = your app URL (e.g. `http://localhost:3000`)
   - `NEXT_PUBLIC_SELLER_WHATSAPP` = your WhatsApp number (international format, no `+`)

4. Run the dev server:
   ```bash
   npm run dev
   ```

5. Open:
   - Shop: http://localhost:3000
   - Admin: http://localhost:3000/admin

## Default admin password (local dev)
If you don't set `ADMIN_PASSWORD`, the default is:

`aroma2026`

Change this in `.env.local` before deploying.

## PayChangu setup

This project uses PayChangu's hosted checkout flow.

1. Create a PayChangu account and get your API keys.
2. Set `PAYCHANGU_SECRET_KEY` in `.env.local`.
3. Set `NEXT_PUBLIC_BASE_URL` to your public app URL.
4. For local testing, use a tunnel (e.g. ngrok) so PayChangu can reach your callback/webhook URLs.

### Payment endpoints used
- Initiate payment: `POST https://api.paychangu.com/payment`
- Verify payment: `GET https://api.paychangu.com/verify-payment/{tx_ref}`

### App endpoints
- `POST /api/payments/paychangu/initiate` - creates PayChangu checkout and returns checkout URL
- `GET /api/payments/paychangu/verify` - verifies payment and redirects to the order page
- `POST /api/payments/paychangu/webhook` - webhook receiver (verifies tx_ref server-side)

## Data storage
Orders and staff are stored in:

`data/db.json`

The file is auto-created on first run with sample data.  
`data/db.json` is ignored by git (see `.gitignore`).

## Notes
- This is a practical starter/operations app. For production, move storage to a real database (Postgres/MySQL), add proper user accounts/roles, and tighten audit logging.
- Cash-on-delivery orders should be marked **Paid** in the admin when money is received.
