# Deployment

This project targets Supabase + Vercel. Nothing here has been deployed automatically. Run the steps deliberately, and never commit real secrets.

## 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. Save the project URL and the **publishable** (or legacy anon) key. Do not copy the service-role key into the app.
3. In **Authentication → URL Configuration**:
   - Site URL: your production URL, e.g. `https://mouslim.example.com`.
   - Redirect URLs: `https://mouslim.example.com/auth/callback` and `http://localhost:3000/auth/callback`.
4. Choose whether email confirmation is required. The UI supports both flows:
   - Confirmation required: users see a “check your email” screen, then the callback exchanges the code.
   - Confirmation off: users are signed in immediately after registration.

## 2. Apply migrations and seed

### Option A — SQL editor (simplest)

Run these files in order in the Supabase SQL editor:

1. `supabase/migrations/20261210000100_schema.sql`
2. `supabase/migrations/20261210000200_policies_functions.sql`
3. `supabase/seed.sql`

Each file is transactional or safe to re-run in order. The seed upserts by slug and replaces variants for seeded products.

### Option B — Supabase CLI

```bash
supabase login
supabase link --project-ref <project-ref>
supabase db push
```

Then apply the seed:

```bash
psql "$DATABASE_URL" -f supabase/seed.sql
```

`supabase db push` does not run `seed.sql` against a linked remote project. For a local stack, `supabase db reset` does apply it automatically.

### Verify

With `.env.local` pointing at the project:

```bash
npm run db:verify
```

Expected output includes PASS lines for categories, products, variants, `is_admin()`, public product reads, and anonymous order protection.

## 3. First admin

1. Deploy or run the app.
2. Register a normal account at `/register`.
3. In Supabase SQL editor:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'you@example.com'
);
```

4. Sign out and back in, then open `/admin`.

The role trigger blocks self-promotion from the app; this direct SQL change runs as a database owner and is the intended administrative path. No admin credentials are seeded.

## 4. Vercel

1. Push the repository to GitHub.
2. Import the repo in Vercel. Framework preset: **Next.js**.
3. Add environment variables for Production, Preview, and Development:

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://<project-ref>.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | publishable/anon key |
   | `NEXT_PUBLIC_SITE_URL` | `https://your-domain.example` |

4. Build command: `npm run build`. Output: Next.js default. Node 22.
5. Before deploying, run the local production smoke suite:

   ```bash
   npm run test:e2e
   ```

   See [Browser smoke tests](E2E.md) for prerequisites and options.
6. Deploy.
7. Add the production domain in Vercel and update Supabase Auth URLs to match.
8. Confirm `NEXT_PUBLIC_SITE_URL` matches the canonical domain; it feeds metadata, `robots.txt`, and `sitemap.xml`.
9. Run the deployed smoke suite after the new build is live:

   ```bash
   npm run test:e2e:deployed
   ```

   For a preview URL, use `npm run test:e2e -- --base-url <preview-url>`.

Do not add `SUPABASE_SERVICE_ROLE_KEY` to Vercel. The app does not use it.

## 5. GitHub Actions

`.github/workflows/ci.yml` runs on pushes and pull requests:

```text
npm ci → lint → typecheck → test → build
```

The build intentionally works without Supabase variables because the public catalog falls back to local data. Do not add repository secrets unless a future job truly needs them.

Browser smoke tests are intentionally manual because they need Python Playwright and, for deployment checks, a live URL. Run them before and after deployment; see [Browser smoke tests](E2E.md).

## 6. Post-deploy checklist

- [ ] `npm run test:e2e:deployed` reports 0 failures and 0 errors.
- [ ] Home page loads the five venue photos and eleven menu pages.
- [ ] `/menu` lists 10 categories and 68 products with Arabic prices and sizes.
- [ ] `/menu/original` opens every supplied scan.
- [ ] Registration sends/accepts confirmation according to project settings.
- [ ] Checkout requires login and rejects an empty cart.
- [ ] Delivery adds 15 EGP below 250 EGP; pickup and orders ≥ 250 EGP are free.
- [ ] Order appears in `/account/orders` and the timeline renders.
- [ ] New orders are created as `unpaid` and show the InstaPay handle and exact total to the customer.
- [ ] Customer can submit sender name + transfer reference and sees `payment_review`.
- [ ] Staff can approve/reject a transfer in `/admin/orders/[id]`; rejection requires a reason.
- [ ] Orders cannot move to preparing/completed before payment is confirmed.
- [ ] Admin can create/edit a product and see it on the public menu.
- [ ] Admin can change an order status after payment confirmation and the customer sees it.
- [ ] Anonymous users cannot read orders or write menu data.
- [ ] Non-admin users are denied `/admin`.
- [ ] No service-role key exists in client bundles or environment variables.
- [ ] `robots.txt` disallows `/admin`, `/api`, `/account`, `/checkout`.
- [ ] Lighthouse/accessibility spot check on mobile.

## 7. Rollback

- Vercel: promote the previous deployment.
- Database: back up the Supabase project before applying migrations. The manual-payment migration intentionally drops the old demo `payments` table and `confirm_mock_payment()` function, and normalises legacy demo payment statuses to `unpaid`. To roll back a specific data change, restore from a Supabase backup or apply a targeted SQL correction. Test destructive SQL on a staging project first.

## 8. Moving to automatic payment verification later

The current flow is manual: customers transfer via InstaPay, submit a reference, and staff confirm or reject after checking the restaurant account. It is not connected to an InstaPay API and cannot auto-verify or auto-refund.

Before replacing it with automatic verification through a licensed PSP/bank:

1. Complete merchant/PSP onboarding, KYC, and settlement/refund terms.
2. Add server-side credentials as non-public Vercel secrets; never put them in `NEXT_PUBLIC_*` variables.
3. Create provider-issued payment intents/QRs and a redirect or in-app payment flow.
4. Verify webhook signatures server-side before marking an order paid.
5. Make confirmation idempotent using the provider reference.
6. Reconcile captured amounts against `orders.total`.
7. Handle failures, expired sessions, refunds, and chargebacks.
8. Record immutable payment events and audit logs.
9. Add rate limiting, monitoring, and alerts.
10. Only then remove the manual-review messaging and UI.

Until that work is complete, keep manual confirmation and the clear “تأكيد يدوي” labels.

## 9. Secrets hygiene

- `.env.local` is gitignored; only `.env.example` is committed.
- Never paste service-role keys, database passwords, or provider secrets into issues, screenshots, or chat.
- If a secret is exposed, rotate it immediately in Supabase/Vercel.
- The public key is safe to expose; authorization is enforced by RLS and database functions.
