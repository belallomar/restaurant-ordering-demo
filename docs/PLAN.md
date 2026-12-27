# Implementation Plan — Mouslim Restaurant Ordering

## 1. Discovery

- Repository is empty except for an initialised Git repository.
- All 16 supplied reference images were inspected:
  - 11 printed-menu pages: burgers, chicken, meat, liver, fish, mixes, Mouslim meals, quarter-kilo meals, kids meals, sides, combos & desserts.
  - 5 venue images: storefront, two interior shots, a food tray, and the kids play area.
- The restaurant identity is Mouslim / مسلم, using orange, deep green, black, cream, and a flame/wordmark motif.
- Product names and prices are transcribed only from the supplied menu pages. Obscured or unreadable prices are omitted rather than guessed.
- The supplied files are copied unchanged into `public/images/menu` and `public/images/restaurant`.

## 2. Product & architecture decisions

- Arabic-first RTL storefront with an Egyptian dialect tone and English brand accents.
- Next.js App Router, TypeScript, Tailwind CSS 4, Supabase Postgres/Auth, Vercel-compatible.
- Public menu data can fall back to the local catalog if Supabase is not configured, so the UI can be reviewed without secrets.
- Authenticated checkout writes orders through a `SECURITY DEFINER` Postgres function that re-prices every item server-side. Client totals are never trusted.
- Address, phone, quantity, and item validation runs in both Zod and Postgres.
- Row Level Security protects profiles, orders, order items, manual payment submissions, catalogue writes, and admin data.
- Role changes are blocked by a database trigger so users cannot promote themselves.
- Payment is a manual InstaPay transfer: customers submit transfer details and staff approve or reject them. No automatic verification or refunds are claimed.
- The site never uses the service-role key at runtime.
- Product cards use the restaurant's actual visual identity; supplied menu pages are used as category artwork and in the original-menu gallery. No stock imagery is used.

## 3. Delivery phases

1. Scaffold application, design tokens, fonts, assets, and shared components.
2. Build public site: home, menu explorer, product details, about, contact, cart.
3. Add Supabase schema, RLS, functions, triggers, seed data, and types.
4. Add auth, checkout, manual InstaPay payment flow, order history, and account pages.
5. Add admin dashboard with catalogue, category, and order management.
6. Add secure API route handlers and automated tests.
7. Prepare documentation, `.env.example`, CI, and Vercel deployment notes.
8. Run lint, type-check, tests, production build, and database verification; fix failures.
9. Commit and push to the configured GitHub remote.

## 4. Verification gates

- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run build`
- Supabase migration/seed validation
- Responsive and accessibility review
- Never deploy to production without explicit authorisation
