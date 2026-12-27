# Architecture

## 1. High-level view

```text
Browser (Arabic RTL, React 19)
        |
        +-- Public menu
        +-- Auth / account -------- Supabase Auth
        |
        +-- Checkout -- POST /api/orders -- place_order() -- Postgres
        |                                                    (RLS + constraints)
        |
        +-- Admin UI -- /api/admin/orders/* -- RLS update policy
                     -- /api/admin/* -- admin_save_product() + RLS admin policies
```

- Next.js App Router renders the storefront and dashboard.
- Supabase Auth manages sessions with SSR cookies.
- Postgres is the authority for menu data, pricing, totals, and order state.
- Vercel hosts the Next.js app; Supabase hosts Postgres/Auth.
- No online payment gateway is involved. Orders are paid in cash on delivery or pickup.
- No service-role key is present at runtime. All access goes through RLS with the user's JWT.

## 2. Route map

| Route | Purpose | Access |
| --- | --- | --- |
| `/` | Landing page, category rail, featured items, restaurant story, menu gallery | Public |
| `/menu` | Menu explorer with search and category sections | Public |
| `/menu/[slug]` | Product details, variant selection, add to cart | Public |
| `/menu/original` | All eleven supplied menu pages | Public |
| `/about` | Venue photos and experience | Public |
| `/cart` | Local cart review | Public |
| `/login`, `/register` | Supabase Auth | Guests |
| `/checkout` | Delivery/pickup details and cash-on-delivery notice | Signed-in |
| `/account` | Profile and recent orders | Signed-in |
| `/account/orders` | Full order history | Signed-in |
| `/account/orders/[id]` | Order detail and status timeline | Owner |
| `/admin` | Dashboard | Admin |
| `/admin/orders` | Order queue, filters, search | Admin |
| `/admin/orders/[id]` | Order detail and status update | Admin |
| `/admin/products` | Product list | Admin |
| `/admin/products/new` | Product create | Admin |
| `/admin/products/[id]/edit` | Product edit/delete | Admin |
| `/admin/categories` | Category management | Admin |
| `/api/orders` | Validated checkout -> `place_order` (order saved immediately) | Signed-in |
| `/api/admin/products` | Create product via RPC | Admin |
| `/api/admin/products/[id]` | Update/delete product | Admin |
| `/api/admin/categories` | Create category | Admin |
| `/api/admin/categories/[id]` | Update/delete category | Admin |
| `/api/admin/orders/[id]` | Update order status | Admin |
| `/auth/callback` | Exchange email-confirmation code for session | Public |
| `/auth/signout` | End session | Signed-in |

`src/proxy.ts` (Next.js 16 middleware entry) refreshes Supabase cookies and redirects anonymous users away from `/account`, `/admin`, and `/checkout`. Server layouts repeat the authorization checks; proxy alone is never treated as the security boundary.

## 3. Data model

```text
auth.users 1--1 profiles
categories 1--* products 1--* product_variants
auth.users 1--* orders 1--* order_items
```

| Table | Notes |
| --- | --- |
| `profiles` | `role` is `customer` or `admin`; trigger creates a row on signup; role changes blocked for non-service roles |
| `categories` | Slug, description, supplied menu-page image, sort order, active flag |
| `products` | Category FK, integer piastre base price, active/featured flags, sort order |
| `product_variants` | Fixed slugs `medium`, `large`, `xl`; unique per product; Arabic names derived in SQL |
| `orders` | Snapshotted customer details, immutable money fields, status, order number |
| `order_items` | Snapshotted names, variant, unit price, quantity, line total; product FK becomes null if a product is deleted |

Order numbers use a sequence plus date: `MYYMMDD-NNNN`. The sequence is independent of row IDs.

The legacy `payments` table, `confirm_mock_payment()` function, and `orders.payment_status` column are removed by `20261228000000_cash_only_orders.sql`.

## 4. Pricing and checkout security

The client sends **only**:

```json
{
  "items": [{ "productSlug": "...", "variantSlug": "large", "quantity": 2 }],
  "customerName": "...",
  "phone": "...",
  "address": "...",
  "notes": "...",
  "orderType": "delivery"
}
```

`POST /api/orders`:

1. Requires a Supabase session.
2. Parses the body with `checkoutSchema` (Zod).
3. Calls `public.place_order(...)` with `auth.uid()` from the JWT.
4. Maps known Postgres error codes to Arabic messages.
5. Returns the created order. The order is already saved and available to staff.

Inside `place_order` (security definer):

1. Rejects anonymous calls and invalid order types.
2. Validates name, phone, address for delivery, notes, and item count.
3. Looks up each active product and active category by slug.
4. Forces a variant when the product has variants, and looks up its live price.
5. Ignores any client price/total entirely.
6. Applies delivery fee 15 EGP below 250 EGP; pickup is free.
7. Inserts the order and snapshotted items in one transaction.
8. Returns the authoritative totals to the API.

If any lookup fails, the whole function raises and the transaction rolls back. There is no partial order.

## 5. Row Level Security

RLS is enabled on all application tables.

| Table | Anonymous | Customer | Admin |
| --- | --- | --- | --- |
| profiles | none | own select/update (role frozen) | all select/update |
| categories | active select | active select | all + writes |
| products | active select | active select | all + writes |
| product_variants | variants of active products | same | all + writes |
| orders | none | own select | all select/update |
| order_items | none | items of own orders | all select |

`public.is_admin()` is a stable security-definer helper that checks the caller's profile. Admin policies use it; anonymous users only receive `execute` on that helper, not on sensitive RPCs.

`place_order` and `admin_save_product` are security-definer functions with `revoke all ... from public, anon` and `grant execute ... to authenticated, service_role`. Each validates authorization again internally.

## 6. Auth flow

- Browser uses `@supabase/ssr` in `src/lib/supabase/client.ts`.
- Server components/route handlers use the cookie-aware server client.
- `src/proxy.ts` refreshes expired sessions before rendering.
- Registration stores `full_name` and `phone` in auth metadata; a database trigger copies them into `profiles`.
- Email confirmation redirects through `/auth/callback?next=...`, which exchanges the code and redirects to a safe internal path.
- `safeInternalPath` blocks external and protocol-relative redirects.

## 7. Catalog fallback

`src/lib/catalog/server.ts`:

- If Supabase env vars are absent, returns the typed local catalog from `src/lib/catalog/data.ts`.
- If Supabase is configured, reads active categories/products/variants and maps them into the UI types.
- If the database read fails or returns no categories, falls back to local data so the public menu remains reviewable.

Authenticated flows do not fall back: checkout and admin explicitly require Supabase.

## 8. UI architecture

- `src/app/(site)/layout.tsx` adds the storefront header/footer and skip link.
- `src/app/admin/layout.tsx` gates the dashboard and renders the RTL admin shell.
- `src/components/cart/cart-provider.tsx` owns cart state. It hydrates from `localStorage` through a lazy initializer, uses `useSyncExternalStore` for a hydration flag, and persists after hydration.
- Brand tokens live in `src/app/globals.css` under Tailwind `@theme`.
- Menu artwork uses `next/image` with recorded dimensions, `sizes`, AVIF/WebP output, and top-aligned crops.
- Product cards use typographic/branded artwork because individual product photos were not supplied.

## 9. Cash payment flow

There is no online payment step.

1. Checkout sends the order to `POST /api/orders`.
2. `place_order` validates and saves the order and its items as `pending`.
3. The new order appears immediately in `/admin/orders` for staff to confirm, prepare, and fulfil.
4. The customer pays cash when collecting the order or when it is delivered.

There are no payment tables, payment statuses, webhooks, or refund flows. See [Cash-only orders](PAYMENTS.md).

## 10. Testing strategy

Vitest covers:

- Menu catalog integrity (unique slugs, valid categories, variant names/prices, featured balance).
- All 16 image files exist, are non-trivial in size, and match the recorded dimensions.
- Order totals, delivery threshold, pickup behavior, status set.
- Checkout/admin Zod validation, including hostile inputs.
- Money conversion and open-redirect protection.
- Admin duplicate-variant guard before database access.
- SQL migration invariants: RLS enabled, security definer, no client price parameters, revoked anon access, role protection, and removal of all payment tables/columns.

Tests do not require Supabase credentials. `npm run db:verify` is the optional live check.

## 11. Trade-offs and limits

- Server-side price calculation duplicates the delivery constants in TypeScript and SQL. This is deliberate so the UI can preview totals, but both places must change together.
- The public catalog fallback can hide a database misconfiguration in development; `db:verify` and the dashboard expose the issue.
- Admin order updates allow changing any status in any direction. A formal transition matrix could be added later.
- Payment is cash on delivery or pickup only; there is no online payment gateway.
- No background jobs, email/SMS notifications, or delivery-radius geofencing are included.
- Rate limiting is left to the platform/WAF layer.
- Image files are served unchanged for fidelity; Next.js generates optimized delivery variants.
