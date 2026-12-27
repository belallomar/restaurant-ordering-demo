# Payments — Manual InstaPay Transfer

## Scope and honesty

This project implements a **manual InstaPay transfer flow**. It does not integrate with an InstaPay API, does not create dynamic QR codes or payment intents, does not receive webhooks, and does **not** auto-verify payments or auto-refund transfers.

The customer sends money from their own InstaPay app to the restaurant handle (`belallwalid@instapay` by default, configurable with `NEXT_PUBLIC_INSTAPAY_HANDLE`), then submits the sender name and transfer reference in the app. Restaurant staff check the InstaPay account and confirm or reject the transfer manually in `/admin/orders/[id]`.

A direct automatic InstaPay integration would require a merchant/PSP agreement (usually through a bank or licensed payment facilitator), provider-issued payment intents, signed webhooks for incoming-transfer verification, refund API access, and KYC/onboarding. Without those, a static InstaPay handle cannot tell the backend who paid, how much, or whether a refund is due.

## Customer flow

1. Signed-in customer adds items and opens `/checkout`.
2. Checkout shows the restaurant InstaPay handle, the exact total, and explains that payment is verified manually by the restaurant. No payment gateway identifier is required.
3. `POST /api/orders` calls `public.place_order(...)`, which re-prices every line from the live menu and creates the order with:
   - `payment_status = 'unpaid'`
   - `payment_method = 'instapay_manual'`
   - `status = 'pending'`
4. The customer is redirected to `/account/orders/[id]`, which shows:
   - exact amount to transfer;
   - `belallwalid@instapay` (or configured handle);
   - the order number to use as the transfer note;
   - a form for sender name, transaction reference, and an optional note.
5. `POST /api/orders/[id]/payment` calls `public.submit_manual_payment(...)`. The submission is stored and the order moves to `payment_review`.
6. Staff open `/admin/orders/[id]` and see the pending sender name and reference. They check the InstaPay account manually:
   - **Confirm transfer** → submission becomes `approved`, order `payment_status = 'paid'`.
   - **Reject transfer** (reason required) → submission becomes `rejected`, order `payment_status = 'rejected'`. The customer can correct and resubmit.
   - **Record manual refund** after a confirmed payment → order `payment_status = 'refunded'`. The actual refund must be sent by staff from the restaurant InstaPay account; the app only records it.

## Status model

Order payment statuses:

| Status | Meaning |
| --- | --- |
| `unpaid` | Order created; customer has not submitted transfer details yet. |
| `payment_review` | Customer submitted sender name + reference; waiting for staff to check InstaPay. |
| `paid` | Staff manually confirmed the transfer was received. |
| `rejected` | Staff rejected the submitted transfer; customer may resubmit new details. |
| `refunded` | Staff recorded a manual refund after a confirmed payment. |

Submission statuses: `pending`, `approved`, `rejected`. Only one submission can be `pending` per order at a time (`manual_payment_submissions_one_pending_idx`).

Order status gating:

- While `payment_status` is not `paid`, staff can only set order status to `pending` or `cancelled`; moving to `confirmed`, `preparing`, `ready`, `out_for_delivery`, or `completed` fails with `PAYMENT_NOT_CONFIRMED`.
- Once `payment_status = 'refunded'`, only `cancelled` is allowed.
- All payment/status updates go through security-definer RPCs; direct `UPDATE` on `public.orders` by authenticated users is revoked.

## API and RPCs

| Endpoint / function | Purpose |
| --- | --- |
| `POST /api/orders` | Validate checkout, call `public.place_order`. Creates an unpaid order immediately. |
| `POST /api/orders/[id]/payment` | Validate transfer details, call `public.submit_manual_payment`. |
| `POST /api/admin/orders/[id]/payment` | Admin-only review, calls `public.admin_review_manual_payment`. |
| `PATCH /api/admin/orders/[id]` | Admin-only status change, calls `public.admin_update_order_status`. |

Security rules:

- `submit_manual_payment` requires `auth.uid()`, locks the order, checks ownership, rejects cancelled/paid/refunded/already-in-review orders, and inserts the submission in the same transaction.
- `admin_review_manual_payment` requires `public.is_admin()`, locks the order, checks current payment/submission state, and records `reviewed_by` and `reviewed_at`.
- `manual_payment_submissions` has RLS: customers can select only submissions for their own orders; admins can select all. Writes happen only through the RPCs.
- No card data, bank credentials, or InstaPay credentials are collected or stored.

## Database migration

Apply after the existing two migrations and seed:

```text
supabase/migrations/20261228000000_manual_payments.sql
```

It:

- removes `confirm_mock_payment()` and the old demo `payments` table so nothing can mark an order paid without a staff decision;
- normalises legacy `mock_paid` / `failed` orders to `unpaid`;
- adds `payment_method`, `payment_review_note`, and the manual payment status constraint to `orders`;
- removes direct authenticated `UPDATE` on `orders` and the old admin update policy so updates must use the audited RPCs;
- creates `manual_payment_submissions` with RLS and a one-pending-submission index;
- adds `submit_manual_payment`, `admin_review_manual_payment`, and `admin_update_order_status`.

## Testing locally

1. Apply the migration (and previous migrations + seed) to Supabase, and configure `.env.local`.
2. Start the app with `npm run dev`.
3. Sign in, add items, go to `/checkout`, fill the form, and submit the order.
4. On `/account/orders/[id]`, confirm the exact total and InstaPay handle, send a real test transfer (or use the restaurant's agreed test process), and submit sender name + reference.
5. Sign in as an admin, open `/admin/orders/[id]`, review the submission, and confirm or reject it.
6. Confirm the customer sees `paid` and that the order cannot move to preparing before confirmation.
7. Test a rejection with a reason, then resubmit corrected details as the customer.

`NEXT_PUBLIC_INSTAPAY_HANDLE` is baked into the client bundle at build time; rebuild/restart after changing it. The default is `belallwalid@instapay`.

## Moving to automatic verification later

Choose a licensed PSP/bank that supports InstaPay merchant collection and refunds. Replace the manual flow with provider-created payment intents, verify webhook signatures server-side, use idempotency keys, reconcile settlement reports, never trust an amount from the browser, and add a documented business refund policy.
