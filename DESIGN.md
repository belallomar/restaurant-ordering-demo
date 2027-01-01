# DESIGN.md — Mouslim storefront

The design contract for the Mouslim ordering site. It follows the craft and QA
guidance from `pro-web-kit` (design rules, workflow, site QA) while keeping the
restaurant's existing identity, verified facts and cash-only ordering flow.

## Chosen direction

**Concept:** "صالة مسلم" — a warm, appetite-led neighbourhood restaurant site:
deep forest green, burnt-orange accents and cream paper surfaces, with real
food and venue photography doing the talking. One dominant element per screen
(headline, featured dish, venue photo or menu board), alternating calm editorial
bands with warmer, denser sections.

- **Stack:** Next.js 16 App Router + Tailwind CSS v4 (existing stack kept; the
  kit's "use the stack that is there" rule).
- **Theme:** light-first, single-theme brand surface (`color-scheme: light`).
  The physical brand is built around cream/green print menus and warm
  photography; a dark inversion would fight the brand. Every colour pair is
  checked for contrast instead of relying on an inverted palette.
- **Language:** Arabic-first, `<html lang="ar" dir="rtl">`. All layout uses CSS
  logical properties (`start`/`end`, `padding-inline`, `margin-inline`) and no
  letter-spacing is applied to Arabic text. Latin brand labels (`MOUSLIM`,
  `MOUSLIM MENU`, `ORIGINAL MENU`) may keep tracking.

## Colour tokens

Defined in `src/app/globals.css` (`@theme`). Semantic aliases:

| Token | Value | Use |
| --- | --- | --- |
| `--color-bg` / `--color-cream` | `#fff8ec` | Page canvas |
| `--color-surface` / white | `#ffffff` | Cards, sheets, inputs |
| `--color-surface-muted` | `#fff4e8` | Quiet tinted panels |
| `--color-fg` / `--color-forest-950` | `#052e1f` | Body + heading text |
| `--color-fg-muted` | `#44584f` | Secondary prose |
| `--color-accent` / `--color-brand-700` | `#b33c0c` | Primary buttons, text links, eyebrows |
| `--color-accent-strong` | `#8f3010` | Hover/active on accent, focus ring |
| `--color-on-accent` | `#ffffff` | Text on accent |
| `--color-focus` | `#8f3010` | Default focus ring (light surfaces) |
| `--color-brand-200` | `#ffc78f` | Focus ring on dark forest/gradient surfaces |
| `--color-flame` | `#ffb703` | Small decorative accents (icons, footer icons) |
| `--color-forest-950` | `#052e1f` | Dark bands, footer, hero |

Verified contrast pairs (WCAG):

- `#052e1f` on `#fff8ec`: 14.0:1 (body/headings)
- `#44584f` on `#ffffff`: 7.6:1, on `#fff8ec`: 7.2:1 (muted prose)
- `#b33c0c` on `#ffffff`: 5.9:1, on `#fff8ec`: 5.6:1 (links/eyebrows/CTA)
- `#ffffff` on `#b33c0c`: 5.9:1 (primary buttons — moved off `brand-500`
  whose white-text contrast was only ~3.1:1)
- `#ffffff` on `#052e1f`: 14.8:1; `#ffc78f` on `#052e1f`: 9.8:1
- `#8f3010` focus ring on `#fff8ec`: 7.7:1; `#ffffff` on `#8f3010`: 8.1:1

Colour is never the only state carrier: selected radio cards gain a check
icon, active navigation uses weight + background + `aria-current`, and errors
pair colour with an icon and text.

## Type scale

One family: **Cairo Variable** (self-hosted via `@fontsource-variable/cairo`,
weights 200–1000), fallback stack `Cairo, ui-sans-serif, system-ui, sans-serif`.
Arabic is never letter-spaced; body copy is 16 px minimum.

| Token | `clamp()` | Line height | Use |
| --- | --- | --- | --- |
| `text-display` | `clamp(2.75rem, 2.1rem + 3.4vw, 4.5rem)` | 1.08 | Reserved for a single hero wordmark |
| `text-h1` | `clamp(2.1rem, 1.7rem + 2.1vw, 3.35rem)` | 1.14 | Page `<h1>` |
| `text-h2` | `clamp(1.65rem, 1.4rem + 1.15vw, 2.35rem)` | 1.22 | Section headings |
| `text-h3` | `clamp(1.2rem, 1.1rem + 0.45vw, 1.5rem)` | 1.35 | Card/product headings |
| `text-lead` | `clamp(1rem, 0.96rem + 0.3vw, 1.175rem)` | 1.85 | Intro paragraphs |
| `text-base` | `1rem` | 1.75–2 | Body copy |
| `text-sm` / `text-xs` | `0.875rem` / `0.75rem` | 1.5–1.7 | Meta labels only |

Headings use `text-wrap: balance`, paragraphs `text-wrap: pretty`, and long
prose is capped at `65ch` (`.measure` utility). No text below 12 px.

## Spacing & layout

- 4/8 px spacing scale via Tailwind's default spacing units; no arbitrary
  spacing values.
- `container-page`: max-width `80rem`, inline padding
  `clamp(1rem, 2.5vw, 2rem)`.
- Header height token `--header-height: 4.75rem`; anchors use `scroll-mt` to
  clear the sticky header.
- Mobile-first: verified at 390, 768 and 1440 px. Touch targets ≥ 44 × 44 px
  for navigation, buttons, menu chips, steppers, links in lists and form
  controls.
- Section rhythm alternates cream canvas, white bands, forest-green bands and
  tinted cards; repeated icon-card grids were replaced with editorial lists and
  dividers so the page does not read as a template.
- Text/logical properties: `end-*`, `ps-*`, `pe-*`, `ms-*`, `me-*`; RTL is the
  document default.

## Radius

Existing rounded brand language kept as Tailwind scale: pills for actions
(`rounded-full`), `1.5rem` cards, `1.75rem` feature cards, `2rem` hero/CTA
panels, `1.5rem` inputs.

## Motion

- Tokens: `--ease-soft: cubic-bezier(0.16, 1, 0.3, 1)`, default transition
  duration `200ms`.
- Feedback (hover/press/toggle): 150–250 ms; entrances/overlays: 250–500 ms.
- Only `transform`, `opacity` and small colour transitions are animated.
- Hover-only lift/zoom effects have keyboard/focus equivalents, and all content
  is server-rendered and visible without JavaScript.
- `prefers-reduced-motion: reduce` removes transforms, smooth scrolling and
  animations; nothing depends on motion to appear.

## Component states

- **Buttons** (`buttonPrimary`, `buttonSecondary`, `buttonGhost`,
  `buttonDanger`): default, hover, focus-visible (3 px ring, 3 px offset),
  active, disabled (`opacity-60`, `cursor-not-allowed`), loading (spinner +
  `disabled` / `aria-busy`).
- **Links**: underline on hover/focus for inline text; list links get ≥ 44 px
  hit height; external links carry `rel="noopener noreferrer"` and an icon.
- **Inputs**: visible persistent label (never placeholder-only), 44 px min
  height, `<div>`-free label association, focus border + ring, disabled state.
- **Radio cards** (order type, product variant): selected state = border,
  tinted background and check icon; `focus-within` ring because the native
  radio is visually hidden.
- **Cards**: static surfaces; product card lifts 4 px on hover/focus-within and
  its heading stays an `<h3>`; entire card is one link.
- **Header/mobile menu**: sticky; mobile drawer is a labelled modal with Escape
  close, focus move/return, body scroll lock and ≥ 44 px controls.

## Content map (verified sources only)

- **Business identity / contact**: `src/lib/business.ts` — verified from the
  public Facebook page (`@MouslimSandwich`): address, phone, email, map
  coordinates, delivery hours, branch phones, Kids Area note, Agami disclaimer.
- **Catalog**: `src/lib/catalog/data.ts` — 68 products / 10 categories from the
  printed menu; unchanged in this enhancement.
- **Images**: `public/images/menu/*` (11 menu scans), `restaurant/*` (5 venue
  photos), `facebook/*` (6 page photos) — all real files with alt text and
  dimensions in `src/lib/images.ts`.
- **Facebook promos**: shown in a separate source-attributed gallery, explicitly
  not part of the online catalog; prices are not added to the catalog or DB.
- **Structured data**: `Restaurant` JSON-LD on the home page uses only verified
  contact/geo facts; no opening hours, awards, ratings or statistics are
  invented.
- **Cash-only ordering**: checkout is unchanged — orders are saved via
  `place_order`; no payment provider, status or review step exists.

## Verification

- `npm run lint`, `npm run typecheck`, `npm run test` (62 tests), `npm run build`.
- `npm run test:e2e` — Playwright smoke suite: 7 tests, 92 internal links.
- `scripts/site-qa.py` — responsive screenshots at 390/768/1440, horizontal
  scroll, touch targets, typography, contrast, heading order, alt text,
  keyboard/focus, mobile drawer (Escape, focus trap, scroll lock), reduced
  motion, no-JS rendering and SEO metadata. Latest local production run:
  **212 passed, 0 failed**. Artifacts go to gitignored `site-qa-output/`.
- Lighthouse 13 (local production build, mobile preset): home — performance
  90, accessibility 100, best practices 100, SEO 100 (LCP 1.59 s, CLS 0);
  menu — performance 91, accessibility 100, best practices 100, SEO 100
  (LCP 0.80 s, CLS 0).
- Dembrandt drift detection was not available in this environment; it was not
  run. Dark mode is intentionally out of scope (light-first brand surface,
  documented above).
