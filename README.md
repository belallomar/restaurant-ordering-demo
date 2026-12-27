# مسلم · Mouslim Restaurant Ordering

An Arabic-first, RTL restaurant ordering experience for **مطعم مسلم (Mouslim)**. Built with Next.js 16, TypeScript, Tailwind CSS 4, and Supabase. The menu, prices, and visual identity come from the supplied restaurant references — no stock food photography and no invented products.

## What is included

### Storefront
- Responsive Arabic RTL landing page with real restaurant photography.
- Full menu explorer with category anchors, search, and product detail pages.
- Original printed menu gallery using all eleven supplied menu pages.
- Cart persisted in `localStorage` with quantity limits and free-delivery progress.
- About page with the five supplied venue photos.
- Cairo variable font, orange/green/cream brand system, accessible focus states and reduced-motion support.

### Accounts and ordering
- Supabase email/password registration and login, plus email confirmation callback.
- Protected account area with order history, order detail, and live status timeline.
- Checkout for delivery or pickup with validated customer details and notes.
- Server-side re-pricing through a `SECURITY DEFINER` Postgres function. The browser can never set a price or total.
- Manual **InstaPay transfer** flow: order starts unpaid, customer sees the restaurant InstaPay handle and exact total, submits sender name + transfer reference, and staff confirm or reject the transfer manually in the admin dashboard. No automatic verification or automatic refunds.

### Admin dashboard
- Role-gated dashboard with order/product/category summaries.
- Order list with status filters, search, payment status, and a detail view.
- Manual InstaPay review: approve or reject submitted transfer details, or record a refund after confirming payment. Order progress is blocked until payment is confirmed.
- Order status updates reflected immediately in the customer timeline.
- Product create/edit/delete with fixed Arabic size labels (`وسط`, `كبير`, `كبير أوي`), prices in EGP converted to integer piastres, active/featured flags.
- Category create/edit/delete with supplied menu-page artwork, ordering, and visibility.

### Security
- Supabase Row Level Security on every application table.
- Role self-promotion blocked by a database trigger.
- Anonymous users can read only active menu data.
- Customers can read only their own orders, items, and manual payment submissions.
- Admin writes and order-status/payment-review changes go through audited RPCs; direct authenticated updates on `orders` are revoked.
- No service-role key is used at runtime.
- Zod validation in API routes plus equivalent validation inside Postgres.
- Security headers in `next.config.ts`.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS 4, Cairo variable font, Lucide icons |
| Data | Supabase Postgres + Auth + RLS |
| Validation | Zod 4 + Postgres constraints/functions |
| Tests | Vitest 5 + Python Playwright smoke suite |
| CI | GitHub Actions |
| Hosting | Vercel-compatible |

## Quick start

### 1. Requirements
- Node.js 20.9 or newer (22 LTS recommended)
- A Supabase project
- npm

### 2. Install
```bash
npm install
cp .env.example .env.local
```

Fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-or-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Use the **publishable/anon key only**. Never put the service-role key in any `NEXT_PUBLIC_*` variable.

### 3. Create the database

Apply, in order, either through the Supabase SQL editor or with the Supabase CLI:

1. `supabase/migrations/20261210000100_schema.sql`
2. `supabase/migrations/20261210000200_policies_functions.sql`
3. `supabase/migrations/20261228000000_manual_payments.sql`
4. `supabase/seed.sql`

With the CLI linked to your project:

```bash
supabase db push
```

`supabase db push` applies migrations only; run the seed once with the SQL editor or `psql`:

```bash
psql "$DATABASE_URL" -f supabase/seed.sql
```

For local Supabase, `supabase db reset` applies migrations and `supabase/seed.sql` automatically.

Regenerate the seed after menu changes:

```bash
npm run seed:generate
```

Check a linked project with the public key:

```bash
npm run db:verify
```

### 4. Create the first admin

Register normally at `/register`, then run this once in the Supabase SQL editor:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'you@example.com'
);
```

The app never ships default admin credentials.

### 5. Run
```bash
npm run dev
```

Open `http://localhost:3000`. The public menu falls back to the local catalog when Supabase is not configured; authentication, checkout, order history, and admin require Supabase.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes for accounts/orders | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes for accounts/orders | Publishable or legacy anon key |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical URL for metadata, robots, sitemap, and share links |
| `NEXT_PUBLIC_INSTAPAY_HANDLE` | Optional | Payee InstaPay handle shown to customers; defaults to `belallwalid@instapay` |

See `.env.example`. No real secrets belong in the repository. Payments use manual InstaPay transfers, so no payment-provider API credentials are needed. Changing `NEXT_PUBLIC_INSTAPAY_HANDLE` requires a rebuild because it is included in the client bundle.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript without emitting |
| `npm run test` | Vitest suite |
| `npm run test:e2e` | Build, serve locally, and run the read-only browser smoke suite |
| `npm run test:e2e:deployed` | Run the smoke suite against the public Vercel deployment |
| `npm run check` | Lint + typecheck + tests |
| `npm run seed:generate` | Regenerate `supabase/seed.sql` from the typed catalog |
| `npm run db:verify` | Verify live schema/seed access with the public key |

## Browser smoke tests

`e2e/smoke.py` is a read-only Python Playwright suite covering the homepage,
menu, product details, cart, Arabic/RTL rendering, navigation, critical routes,
and broken internal links. It never authenticates, places an order, or writes to
Supabase. Failed tests save a screenshot, console errors, and an HTML snapshot
under the gitignored `e2e/artifacts/` directory.

```bash
npm run test:e2e              # build + local production server + tests
npm run test:e2e:deployed     # current public Vercel deployment
```

See [Browser smoke tests](docs/E2E.md) for prerequisites, options, failure
artifacts, and the before/after deployment checklist.

## Money model

All prices are stored and calculated as **integer piastres** (`1 EGP = 100 piastres`). UI inputs accept EGP and convert with rounding. Delivery is EGP 15, free at EGP 250; pickup is always free. These constants live in `src/lib/order-config.ts` and are mirrored inside `place_order` in Postgres. If you change one, change both.

## Payments — Manual InstaPay transfer

The app uses a manual InstaPay flow. It does not connect to an InstaPay API, generate provider QR codes, receive webhooks, auto-verify transfers, or auto-refund. A normal InstaPay account handle cannot tell the backend who sent money or whether a refund is due.

1. Checkout re-prices the cart server-side and creates the order as `unpaid`.
2. The customer order page shows the exact total, the restaurant InstaPay handle (`belallwalid@instapay` by default), and the order number to use as the transfer note.
3. After transferring from their InstaPay app, the customer submits sender name, transfer reference, and an optional note. The order moves to `payment_review`.
4. Staff open `/admin/orders/[id]`, check the restaurant InstaPay account, and approve or reject the transfer. Rejections require a reason so the customer can resubmit corrected details.
5. Orders cannot move to `confirmed`, `preparing`, `ready`, `out_for_delivery`, or `completed` until payment is marked `paid`. Refunds are sent by staff directly from InstaPay and recorded in the admin as `refunded`.

SQL: `supabase/migrations/20261228000000_manual_payments.sql`. Full flow, status model, RPCs, migration notes, and limitations: [docs/PAYMENTS.md](docs/PAYMENTS.md).

No card data, bank credentials, or InstaPay API secrets are collected. The UI clearly labels that payment is verified manually by the restaurant.

## Reference assets

Only **16 of the stated 20 reference files were present in the supplied conversation**: 11 printed menu pages and 5 restaurant photos. All 16 are used unchanged in `public/images/`:

- `public/images/menu/` — category artwork and the original-menu gallery.
- `public/images/restaurant/` — hero, about, atmosphere, kids area, and food tray sections.

No stock photography was substituted, and no product names, ingredients, or prices were invented. Four references were not available; if they are supplied later, add them to the appropriate folder and update `src/lib/images.ts` with their real dimensions and alt text. Automated tests enforce the current 16-file inventory and verify the recorded dimensions against the real files.

Some printed menu rows were obscured or unreadable; those rows were intentionally omitted instead of guessed.

## Docs

- [Architecture](docs/ARCHITECTURE.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Browser smoke tests](docs/E2E.md)
- [Payments (manual InstaPay flow)](docs/PAYMENTS.md)
- [Implementation plan](docs/PLAN.md)

## CI

`.github/workflows/ci.yml` runs on pushes and pull requests to `main`:

```text
npm ci → lint → typecheck → test → build
```

The browser smoke suite is run manually before and after deployments; see
[Browser smoke tests](docs/E2E.md).

## Known limitations

- Payment verification and refunds are manual. The app has no InstaPay API integration, webhooks, or automatic reconciliation; staff must check the restaurant InstaPay account before confirming an order.
- The transfer reference and sender name are customer-submitted claims, not verified data. A real automatic InstaPay integration needs merchant/PSP onboarding and signed callbacks.
- Delivery radius and opening hours are informational, not geographically enforced.
- Order notifications are in-app only; no email/SMS/WhatsApp dispatch.
- Rate limiting is expected at the hosting/WAF layer; no application-level limiter ships in this demo.
