# Cash-only orders

This app does **not** have any online payment method. There is no InstaPay, card, wallet, mock payment, payment status, or payment review step.

## Flow

1. Signed-in customer adds items and opens `/checkout`.
2. Checkout collects delivery/pickup details and clearly states that payment is cash on delivery or pickup.
3. `POST /api/orders` validates the payload and calls `public.place_order(...)`.
4. `place_order` re-prices every line server-side, calculates delivery, and saves the order plus its items in one transaction with status `pending`.
5. The order appears immediately in the staff dashboard at `/admin/orders`.
6. Staff confirm, prepare, and fulfil the order. The customer pays cash when collecting from the branch or when the order is delivered.

## Why there is no payment tracking

Cash is handed over in person, so the app does not need to mark an order as paid before kitchen/delivery staff act on it. Payment statuses only added extra steps and could block valid cash orders. Removing them keeps the order pipeline simple:

`pending -> confirmed -> preparing -> ready -> out_for_delivery -> completed` (or `cancelled`).

## Database changes

Migration: `supabase/migrations/20261228000000_cash_only_orders.sql`

It:

- drops the old `payments` table and `confirm_mock_payment()` function;
- removes any leftover manual-payment tables/functions if an earlier draft was ever applied;
- drops `payment_status`, `payment_method`, and `payment_review_note` from `orders`;
- re-creates `public.place_order(...)` without any payment fields;
- restores the RLS-protected `orders_update_admin` policy and authenticated update grant so admins can change order status.

## Security

- The browser never sends a price or total; `place_order` reads live menu prices in Postgres.
- Anonymous callers cannot call `place_order` or read orders.
- Customers can read only their own orders/items.
- Admin order updates are protected by RLS via `public.is_admin()`.
- No card data, bank credentials, or payment credentials are collected or stored.
