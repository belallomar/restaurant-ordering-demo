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
- Orders are saved immediately and sent to the staff dashboard. Customers pay cash on delivery or when picking up from the branch; there is no online payment step.

### Admin dashboard
- Role-gated dashboard with order/product/category summaries.
- Order list with status filters, search, and a detail view.
- Order status updates reflected immediately in the customer timeline.
- Product create/edit/delete with fixed Arabic size labels (`وسط`, `كبير`, `كبير أوي`), prices in EGP converted to integer piastres, active/featured flags.
- Category create/edit/delete with supplied menu-page artwork, ordering, and visibility.

### Security
- Supabase Row Level Security on every application table.
- Role self-promotion blocked by a database trigger.
- Anonymous users can read only active menu data.
- Customers can read only their own orders and items.
- Admin writes and order-status changes are policy-protected.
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
3. `supabase/migrations/20261228000000_cash_only_orders.sql`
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
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical URL for metadata, robots, and sitemap |

See `.env.example`. No real secrets belong in the repository.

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

## Payments

There is **no online payment method**. Checkout saves the order and sends it straight to the staff dashboard, where staff prepare and manage it. Customers pay **cash** when picking up the order or when it is delivered.

- No card data, InstaPay handle, or payment gateway is used.
- Orders do not have a payment status or payment review step.
- The database migration removes the old mock payment table/functions and any payment columns from `orders`.

See [Cash-only orders](docs/PAYMENTS.md) for the data flow and migration notes.

## Reference assets

Only **16 of the stated 20 supplied reference files were present**: 11 printed menu pages and 5 restaurant photos. All 16 are used unchanged in `public/images/`:

- `public/images/menu/` — category artwork and the original-menu gallery.
- `public/images/restaurant/` — hero, about, atmosphere, kids area, and food tray sections.
- `public/images/facebook/` — 6 real images downloaded from the restaurant's public Facebook page (`@MouslimSandwich`): the cover photo (also used as the social share image) and 5 recent product posts. The product posts appear in the "from Facebook" gallery with their published captions and prices.

No stock photography was substituted, and no product names, ingredients, or prices were invented. The Facebook posts are shown as source-attributed offers and are explicitly **not** added to the online catalog. Verified address, phone, email, branch phone list, and delivery hours live in `src/lib/business.ts`; delivery hours are labeled as delivery hours because the public Facebook page does not expose a weekday dine-in schedule without login.

Automated tests enforce the current 22-file inventory (16 supplied + 6 Facebook), verify the recorded dimensions against the real files, and check the verified business constants.

Some printed menu rows were obscured or unreadable; those rows were intentionally omitted instead of guessed.

## Docs

- [Architecture](docs/ARCHITECTURE.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Cash-only orders](docs/PAYMENTS.md)
- [Browser smoke tests](docs/E2E.md)
- [Implementation plan](docs/PLAN.md)

## CI

`.github/workflows/ci.yml` runs on pushes and pull requests to `main`:

```text
npm ci → lint → typecheck → test → build
```

The browser smoke suite is run manually before and after deployments; see
[Browser smoke tests](docs/E2E.md).

## Known limitations

- Payment is cash on delivery or pickup only; there is no online payment gateway.
- Delivery radius and delivery hours are informational, not geographically enforced. Delivery hours and branch phone numbers come from the restaurant's public Facebook posts and may change.
- Order notifications are in-app only; no email/SMS/WhatsApp dispatch.
- Rate limiting is expected at the hosting/WAF layer; no application-level limiter ships in this demo.
