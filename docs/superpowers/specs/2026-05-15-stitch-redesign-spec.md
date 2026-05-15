# Valley Wine & Spirits — Stitch Redesign Spec

**Status:** Draft for implementation
**Date:** 2026-05-15
**Owner:** snktcodes@gmail.com
**Supersedes:** `2026-05-14-valley-wine-3d-site-design.md` (the 3D scroll spec)
**Store:** Valley Wine & Spirits — 380 N Main St, Naugatuck CT 06770 · (203) 729-3648
**Hours:** Mon–Tue 8 a.m.–9 p.m. · Wed–Sat 8 a.m.–10 p.m. · Sun 10 a.m.–6 p.m.

**Design source:** The user generated a 4-screen design system via Google Stitch (`stitch_premium_spirits_e_commerce`). Stitch named the fictional brand "Heritage Spirits" — for the real site, all branding becomes **Valley Wine & Spirits**. The visual language, palette, typography, component shapes, and copy structure are inherited from the Stitch export. The original 3D scroll direction (R3F + GSAP + Lenis + Bottle3D) is **dropped entirely**.

---

## 1. Goal

Build a premium dark-mode e-commerce-styled website for Valley Wine & Spirits that:

1. Greets visitors with a cinematic but flat hero (no 3D scroll). The aesthetic is "private tasting room" — dark charcoal, copper accents, editorial serif headlines.
2. Surfaces a curated collection of ~30 hand-picked bottles with category and age-statement filtering.
3. Lets visitors view a product detail page with tasting-profile (Nose / Palate / Finish for spirits; equivalents for wine), price in copper, and a primary CTA to **reserve for in-store pickup**.
4. Provides a **"Secure Checkout"-styled reservation flow** — visually a multi-step checkout (contact info, pickup preferences, order summary), functionally a reservation that saves to the DB and triggers email. **No online payment.** Payment happens at the register.
5. Gives store staff a small admin dashboard (Phase C carried over, restyled to the Stitch dark palette) to manage reservations.
6. Maintains a 21+ age gate and local-SEO surface (visit, about, privacy, terms).
7. Performs well on mobile (4-col grid, 20px margins) and desktop (12-col grid, 64px margins, 1440px max).

Out of scope: any 3D scenes, GSAP/Lenis scroll choreography, online payment, customer accounts, real-time inventory, multi-store.

---

## 2. Brand & Visual Direction

Inherited from the user-provided `DESIGN.md`. Summarized here so the implementation plan has a single source.

**Mood:** Premium e-commerce evoking a private tasting room. Authoritative yet welcoming. Hybrid of minimalism and tactile/skeuomorphic — generous "dark space," subtle glassmorphism, oak-inspired warmth.

**Palette (Material 3-style design tokens, mapped to CSS variables):**

| Token                         | Hex       | Usage                                             |
| ----------------------------- | --------- | ------------------------------------------------- |
| `--surface`                   | `#121412` | Page background, primary base                     |
| `--surface-container-lowest`  | `#0d0f0d` | Deepest layer (e.g., modal scrims)                |
| `--surface-container-low`     | `#1a1c1a` | Slightly elevated surface                         |
| `--surface-container`         | `#1f201e` | Cards, panels                                     |
| `--surface-container-high`    | `#292a29` | Hover / focused surface                           |
| `--surface-container-highest` | `#343533` | Top tier surface                                  |
| `--surface-bright`            | `#383938` | Brightest surface in tonal palette                |
| `--on-surface`                | `#e3e2e0` | Primary text                                      |
| `--on-surface-variant`        | `#c4c7c7` | Secondary text                                    |
| `--outline`                   | `#8e9192` | Borders, dividers                                 |
| `--outline-variant`           | `#444748` | Subtle borders                                    |
| `--primary`                   | `#c8c6c5` | Inverse / paper-white actions, contrast           |
| `--secondary`                 | `#fdb96b` | Oak/copper — primary CTA, headlines accent, price |
| `--secondary-container`       | `#7a4a00` | Hover/pressed oak                                 |
| `--tertiary`                  | `#ebc078` | Amber — hover state, subtle highlights            |
| `--tertiary-container`        | `#1b1000` | Deep amber background tint                        |

Stitch's `DESIGN.md` references the human-readable name "The Oak (#C58940)" and "The Amber (#E5BA73)"; we use the technical token values (`#fdb96b`, `#ebc078`) directly since they're what the Stitch HTML actually applies. Both ranges are visually equivalent.

**Typography (Google Fonts, self-hosted via `next/font`):**

- **Display / headlines** — Libre Caslon Text (400 + 700, italic optional).
- **Body / UI** — Hanken Grotesk (400, 500, 600).
- **Icons** — Material Symbols Outlined (loaded via Google CDN with `display: optional` to avoid CLS).

Type scale (from `DESIGN.md`):

| Token               | Family                | Size / Line | Letter spacing    |
| ------------------- | --------------------- | ----------- | ----------------- |
| `display-lg`        | Libre Caslon Text 400 | 64 / 1.1    | -0.02em           |
| `display-lg-mobile` | Libre Caslon Text 400 | 40 / 1.2    | —                 |
| `headline-md`       | Libre Caslon Text 400 | 32 / 1.3    | —                 |
| `headline-sm`       | Libre Caslon Text 400 | 24 / 1.4    | —                 |
| `body-lg`           | Hanken Grotesk 400    | 18 / 1.6    | —                 |
| `body-md`           | Hanken Grotesk 400    | 16 / 1.6    | —                 |
| `label-caps`        | Hanken Grotesk 600    | 12 / 1.2    | 0.1em (uppercase) |
| `button`            | Hanken Grotesk 500    | 14 / 1.0    | 0.05em            |

**Spacing & layout:**

- 8px baseline grid.
- Desktop: 12-column grid, 64px outer margin, 24px gutters, 1440px container max.
- Mobile: 4-column grid, 20px margins, 24px gutters.
- Section gap: 120px desktop, 80px mobile.

**Shape:**

- Default radius `0.25rem` (4px).
- Pill / full radius for badges and chips.
- Product card images: 0–4px (emphasize verticality of the bottle).

**Elevation:**

- Tonal layers, not heavy shadows.
- Glassmorphism on the top nav: `backdrop-filter: blur(16px)`, base color at 60% opacity, 1px oak ghost border at 20% opacity.
- Ambient shadow with copper tint when needed: `rgba(197, 137, 64, 0.08)` at 24–32px blur.

**Motion:**

- 300–500ms eases on hover/focus transitions ("slow pour" cadence).
- No scroll-jacking. No parallax. No 3D.

---

## 3. Site Architecture

**Stack:**

- Next.js 15 (App Router, RSC, Server Actions where appropriate)
- React 19, TypeScript 5
- Tailwind v3 with the Material-3-named token set above
- Prisma 5 + SQLite (dev) / Postgres (prod — schema variant already staged in `prisma/schema.production.prisma` from the previous direction; reuse or copy)
- Resend for transactional email (env-gated, identical to the old Phase B integration)
- Auth.js v5 for admin magic-link auth (carry over the Phase C pattern; restyle the pages)
- Vercel Analytics + Sentry (same as before)
- Vitest + Playwright + axe-playwright for tests

**Routes:**

```
/                               Home — hero + featured collections + brand story
/collections                    Curated grid with category + age filters
/c/[slug]                       Product detail with tasting profile + reserve CTA
/reserve                        Step 1 — contact (name, email, phone)
/reserve/pickup                 Step 2 — pickup window + notes
/reserve/review                 Step 3 — order summary + submit
/reserve/confirm/[id]           Confirmation
/visit                          Address · phone · hours · map
/heritage                       Brand story (replaces /about; mirrors Stitch's "OUR HERITAGE")
/privacy, /terms                Legal pages

/admin/login                    Magic-link sign-in (restyled)
/admin                          Reservation list with status tabs
/admin/r/[id]                   Reservation detail + status workflow

/api/reservations               POST — create reservation
/api/auth/[...nextauth]         Auth.js handlers
/api/health                     Readiness probe
```

Age gate is a cookie-stored modal interceptor on first visit (carry over from Phase A — same `vws_age_ok` cookie + 30-day TTL).

**Hosting & infra:** Vercel + Vercel Postgres (or Supabase) for prod; SQLite for local dev; Resend; Sentry.

---

## 4. The Four Stitch Screens — Adapted to Valley

For each screen, the section captures the **layout from Stitch**, the **content adapted to Valley Wine & Spirits**, and any **interactive behavior** the implementation needs to capture.

### 4.1 Home — `/`

Inherits the "Legacy in Every Drop" hero. Adapted to Valley's "neighborhood cellar" framing.

**Above the fold:**

- Top nav: glassmorphism bar. Left: `Valley Wine & Spirits` brand link (Libre Caslon, ~18px). Right: nav items `Collections / Wine / Spirits / Heritage` in `label-caps`. Far right: search icon, cart/bag icon (links to `/reserve` if any items), user icon (admin sign-in only — staff use). Mobile: collapses to a hamburger.
- Hero: full-bleed dark photographic backdrop (a single tumbler-of-whiskey hero photo or a low-key bottle still life — Valley can supply pre-launch; placeholder is a deep-charcoal radial gradient).
- Centered chip: `SINCE [year]` in `label-caps`, oak border, transparent background.
- Headline: editorial serif, ~64/40px responsive. Default copy: `Hand-picked, since [year].` (Editable.)
- Sub-copy: 1–2 lines in `body-md` on-surface-variant. e.g., "A neighborhood cellar in Naugatuck. Thirty bottles, each chosen with intention."
- CTAs: primary "EXPLORE COLLECTIONS" oak button → `/collections`; secondary "OUR HERITAGE" ghost button → `/heritage`.

**Below the fold (scroll down):**

- Section 1: "This Week's Featured" — three product cards (the existing `featured: true` products from `/content/products.json`, capped at 3). Cards: borderless on `surface-container-low`, bottle image, name in Caslon, region/vintage in `label-caps`, price in oak.
- Section 2: "The Cellar" — full-bleed image or color block with a single paragraph of brand voice ("Walk in, talk to us…"). CTA link to `/heritage`.
- Section 3: "Visit Us" — two-column: oak-divider stack of address + hours on left, embedded Google Maps iframe on right. CTA `tel:` link.
- Footer: address, hours summary, social, legal links, 21+ disclaimer.

### 4.2 Curated Collections — `/collections`

**Layout (desktop):** Two-column. Left rail (filters, ~260px). Main grid (3 cols).

**Left rail (sticky):**

- Header: "Curated Collections" — `headline-md`.
- Sub-copy: 1 sentence.
- Filter group: **Category** — checkboxes for `Wine`, `Spirits`, `Beer`. Count badge per option (e.g., `Wine (17)`). Stitch's design uses "Spirit Type" (Single Malt, Bourbon, Rye, Gin) but Valley sells wine + spirits + beer.
- Filter group: **Region** — checkboxes for the top regions present in the catalog (computed at build time from products.json — e.g., `California (5)`, `Italy (4)`, `Kentucky (3)`, `Connecticut (2)`...). Cap at top 8 regions; expandable "Show more" link.
- Filter group: **Vintage** — when "Wine" is selected, replaces "Region" with a vintage range buckets: `2023`, `2022`, `2021`, `2020 & older`. Hidden when no wines are visible.
- Filter group: **Price Range** — slider OR three buckets: `Under $30`, `$30–$60`, `$60–$120`, `$120+`. The slider is more visually consistent with Stitch's design; use that.

**Main grid:**

- Header bar: page title `Curated Collections` (`headline-md`), right-aligned `Sort by: [select]` (Featured / Price low–high / Price high–low / Vintage newest).
- Grid: 3 columns desktop, 2 mobile (tablet 2 or 3 depending on breakpoint). Each card: 3:4 image area on `surface-container`, optional chip top-left (`RARE FIND`, `LIMITED EDITION`, `LOCAL`), product name (Caslon, ~22px) centered below image, region / subcategory `label-caps`, price oak.
- Pagination at the bottom: numbered buttons + ellipsis.

**Interactive behavior:**

- Filter state lives in the URL: `?category=WINE&region=California&priceMin=30&priceMax=60&sort=price-asc&page=1`. Server reads + filters on each request (`revalidate = 3600`).
- Filter chips clearing: an "X" beside each active filter, "Clear all" link in the rail.
- Cart icon top-right shows count of items "saved to reserve" if any.

### 4.3 Product Detail — `/c/[slug]`

**Layout (desktop):** Two columns, image left (50%), details right (50%). Stack on mobile.

**Image column:**

- Large product photo on `surface-container-low`, 3:4 aspect. Subtle reflection underneath (CSS `mask-image` gradient or a flipped low-opacity copy).
- Optional thumbnails strip below (if `detailPhotos.length > 1`).

**Detail column:**

- Eyebrow row: chip `LIMITED EDITION` (oak border + transparent fill) AND `label-caps` text `CASK NO. 402` or `VINTAGE 2019` — appropriate for the product type.
- Headline: product name in Libre Caslon `display-lg-mobile` size on mobile, scaling up to ~48px on desktop. (Not as large as the home hero.)
- Body paragraph: the existing `story` field from `products.json` (~40 words).
- Price: `$XX.XX` in `secondary` (oak) at `headline-md` size with `/ 750ml` in `body-md on-surface-variant`.
- **Tasting Profile** section (`label-caps` header). Three rows: `Nose`, `Palate`, `Finish`. Each row is a 2-column key/value (key in `label-caps`, value in `body-md`).
  - For products that don't have separate Nose/Palate/Finish (most wines in the current catalog have a single `story` field), we render a single combined "Notes" row with the existing `notes` array joined by `·`. This is a content gap; can be backfilled per-product over time.
- Primary CTA: oak `Add to Collection` button (full-width on mobile, ~280px desktop) with a small bookmark/cart icon. Behavior: adds the product to a session-stored "Collection" (the user's reserve cart) and routes to `/reserve` step 1.

### 4.4 Reservation Flow — `/reserve`, `/reserve/pickup`, `/reserve/review`, `/reserve/confirm/[id]`

Stitch's "Secure Checkout" is the inspiration. We adapt it to a no-payment, reservation-only flow.

**Reservation as a 3-step funnel:**

1. **`/reserve` — Contact information**

   - Minimal centered header: just the `Valley Wine & Spirits` wordmark (no nav).
   - Left column: form
     - Section: `Contact Information` (`headline-sm`)
     - Underlined inputs (bottom-border only): `Email Address`, `Phone Number` (both required).
   - Right column: `Order Summary` card (sticky on desktop). Lists each saved product (image + name + qty + line price), subtotal, "Taxes calculated at next step" placeholder, total.
   - Below the form: `Shipping Address` heading + inputs (Full Name, Street, Apartment optional, City, State, ZIP). **Wait — for in-store pickup, this is overkill.** Drop the shipping section; replace with `Pickup Window` selector (today-evening / tomorrow / this weekend). Keep the Stitch underline-input style.
   - Footer of the form: secondary ghost "Back" + primary oak "Continue" (routes to `/reserve/pickup`).

2. **`/reserve/pickup` — Pickup preferences**

   - Same shell. Left column: `Pickup Details`. Fields:
     - `Pickup Window` — segmented control or stylized radio: `Today evening` / `Tomorrow` / `This weekend`.
     - `Anything else?` — textarea (`Notes`, optional).
   - Right column: order summary (unchanged from step 1).
   - Footer: "Back" → `/reserve`; "Review" → `/reserve/review`.

   The Stitch design's "Shipping Method" panel translates here as "Pickup Window" so the visual language carries.

3. **`/reserve/review` — Review & submit**

   - Read-only summary of all entered info (Contact, Pickup, Order). Each section has a small "Edit" link that routes back to the appropriate step preserving form state (server-stored OR client-stored in `sessionStorage`).
   - Disclaimer: "By submitting, you confirm you're 21+ and that payment happens at the register on pickup."
   - Footer: "Back" + "Confirm reservation" (primary oak). Submits to `POST /api/reservations` with the existing Phase B payload shape — the API is reused unchanged.

4. **`/reserve/confirm/[id]` — Confirmation**
   - Centered serif headline: `Your bottle is held.`
   - Sub-copy: pickup window + the bottle name + "We'll call to confirm at [phone]."
   - Reservation short-ID in mono.
   - Store address card (parchment-warm against the dark surface — i.e., a contrast surface).
   - Footer link back to `/collections`.

**State across the funnel:**

- For v1, **session-store in `sessionStorage`** keyed by a short-lived cart token, populated when the user hits "Add to Collection" on a product page. The server-side reservation API is single-product per call (carried over from Phase B). If a user has multiple items in their session collection, the API gets called once per item; emails are batched server-side (TODO if multi-item is requested).
- Initial scope: **single-item reservations only.** "Add to Collection" replaces the session content with the most recent product (typical for a small curated catalog). If multi-item is requested, it's an enhancement.

### 4.5 Visit, Heritage, Privacy, Terms — `/visit`, `/heritage`, `/privacy`, `/terms`

Carry over from Phase A, restyled to the Stitch palette and typography:

- Hero headline (`headline-md`).
- One- or two-column body with `body-lg` paragraphs.
- Visit page includes an embedded Google Maps iframe + the StoreCard (address, phone, hours).
- Heritage replaces About — same content, Caslon headline, longer-form body.
- Privacy and Terms — restyled with the new type stack.

---

## 5. Module Boundaries

Same five-layer structure as before, minus the entire 3D layer.

```
1. CONTENT      src/content/                  products.json, story-beats.json (now just hero copy), store.json
2. DATA         src/lib/db/, prisma/          Prisma schema + server-only data fns (re-used from Phase A/B/C)
3. ROUTES       app/                          Server Components, page composition
4. UI           src/components/ui/            Server-renderable, no animation dependencies
5. STATE        src/lib/cart/                 Tiny client-side cart in sessionStorage
```

The previous "3D layer" (`src/three/*`) does not exist in this codebase.

---

## 6. Data Model

Unchanged from the previous direction. Reuse the Prisma schema verbatim:

```prisma
model Product { … }
model Reservation { … }
model AdminUser { … }
```

(See `prisma/schema.prisma` in the existing branches; copy verbatim.)

One addition for the new direction: products gain a structured tasting profile, optional, for the product detail page.

```prisma
model Product {
  // … existing fields …
  tastingNose    String?
  tastingPalate  String?
  tastingFinish  String?
}
```

The 30 existing products keep their `notes` array. When `tastingNose` etc. are populated, the product detail page renders the structured profile; otherwise it falls back to `notes` joined by `·`. No data migration breakage — the new columns are nullable.

---

## 7. Reservation Flow (Functional Spec)

1. User on `/c/[slug]` clicks **Add to Collection**.
2. Client component pushes `{ productSlug, productName, heroPhoto, priceDollars, qty: 1 }` into `sessionStorage` under key `vws.cart`. For v1, the cart only holds one item — adding replaces.
3. User routes to `/reserve` (step 1).
4. Form state for each step persists in `sessionStorage` under `vws.reserve.draft` so refreshing/back-button is non-destructive.
5. On `/reserve/review`, "Confirm reservation" POSTs to `/api/reservations` with the existing payload:
   ```ts
   {
     productSlug, customerName, email, phone, pickupWindow, notes;
   }
   ```
6. API uses existing `createReservation` (idempotent 5-min dedupe on email + product).
7. On success: 201 response with `redirectTo: /reserve/confirm/[id]`. Client clears `vws.cart` and `vws.reserve.draft`. Routes to confirmation.
8. Server fires `sendReservationEmails` (already env-gated via Resend) in the background.

If the user has no item in `vws.cart` and visits `/reserve` directly, redirect them to `/collections` with a soft "Pick a bottle first" note.

---

## 8. Admin Dashboard

Carry over the Phase C admin verbatim, restyled:

- `/admin/login` — same form, dark surface + oak CTA, underline input.
- `/admin` — reservation list with status tabs. `StatusBadge` recolored using the Material-3 tokens (`PENDING` → `tertiary-container`, `CONFIRMED` → success-green via a new token, etc.).
- `/admin/r/[id]` — detail + status controls + staff notes. Layout shifts to two-column to match the Stitch product-detail rhythm.
- Magic-link email template — re-skinned to Stitch palette + Caslon headline.

All existing server actions, auth config, JWT cookie injection, and e2e fixtures from Phase C carry over without functional change.

---

## 9. Error Handling

- **Form submission failures** — inline field errors in `error` token color (`#ffb4ab`). Top-level alert on `error-container` background with `on-error-container` text.
- **Cart/session edge cases** — empty cart on `/reserve` redirects to `/collections`. Expired session draft (>1 hour stale) is cleared on next visit to `/reserve`.
- **Reservation API failures** — 422 (validation) renders inline errors. 409 (product unavailable) shows a top-level alert with a link back to `/collections`. 503 (DB) renders "We couldn't reach the store; please try again."
- **Email send failure** — never blocks the reservation. Already handled in the existing email module.

---

## 10. Observability

- Vercel Analytics (page views, Web Vitals).
- Sentry (errors, source maps gated on `SENTRY_AUTH_TOKEN`).
- Server logs on each reservation lifecycle event (already in place from Phase C).

---

## 11. Performance Budget

- LCP < 2.5 s on 4G mobile for `/` and `/collections`.
- Largest JS payload: `/collections` (it has filter state); target < 120 KB First Load JS.
- All routes statically rendered or ISR-cached where possible. Reserve funnel is dynamic but lightweight (no media).
- Fonts via `next/font` with `display: swap`, `subsets: ["latin"]`, weights restricted to what we actually use.
- Images via `next/image` with AVIF + WebP and explicit `sizes`. Hero gets `priority`. Grid card images get `loading="lazy"`.
- Lighthouse CI: gate on perf ≥ 0.85, a11y ≥ 0.95, SEO ≥ 0.95 for `/`, `/collections`, `/c/[slug]`, `/reserve`.

---

## 12. Accessibility

- All routes reachable by keyboard.
- Underline-only form inputs MUST have a visible focus state (oak border full-width on focus) and a label (not just placeholder).
- Color contrast ≥ AA on every text/background combination. The Stitch palette generally passes (charcoal + paper white = 16:1) but oak-on-charcoal sits around 4.5:1 — verify with axe.
- `prefers-reduced-motion: reduce` → disable the 300–500ms hover transitions (`transition-duration: 0.01ms !important`).
- All decorative images have empty alt or `aria-hidden`. Product photos have meaningful `alt`.
- Filter checkboxes have associated labels. The "Sort by" select has a visible label.
- The age gate remains a proper `role="dialog"` with focus trap (Phase A pattern).
- Axe in CI on `/`, `/collections`, `/c/[any-slug]`, `/reserve`, `/visit`, `/heritage`, `/privacy`, `/terms`, `/admin/login`, `/admin`.

---

## 13. Legal & Compliance

- **21+ age gate** — same modal as Phase A, restyled to the dark/oak palette.
- **Privacy / terms** — content carried over; visual restyling only.
- **Footer 21+ disclaimer** on every page.
- **Reservation flow disclaimer** at the review step: "Payment happens at the register on pickup. You must present a valid ID showing you are 21 or older."

---

## 14. Testing Strategy

- **Unit (Vitest):** Data access layer (products, reservations), validation schemas, cart helpers.
- **Component (Vitest + RTL):** Filter rail interactions, cart store, reservation form validation.
- **E2E (Playwright):**
  - Age gate appears / dismisses / persists.
  - Home renders hero + featured.
  - `/collections` filters update URL and grid.
  - Product detail shows tasting profile and "Add to Collection" routes correctly.
  - Three-step reserve funnel happy path + back-button preserves state.
  - Reserve dedupe (re-submit within 5 min).
  - Confirmation page shows correct data.
  - Admin login + list + status change.
  - Axe across all public + admin pages.
- **Lighthouse CI:** runs on PR for `/`, `/collections`, `/c/[any]`, `/reserve`.

---

## 15. Asset Pipeline

- Product photos in `public/products/<slug>.webp`. Real photos pre-launch; placeholders generated via `sharp` during dev (carry over from Phase B).
- Hero photo at `public/hero/bottle-still-life.webp` (or similar). Until real photo: a deep-charcoal radial gradient as the hero background.
- Optional Material Symbols icons via Google CDN — load with `display: optional` to avoid CLS.
- No 3D assets. The `public/3D/wine_bottle.glb` from the previous direction is no longer used; it can be deleted to save space (~3 MB).

---

## 16. Launch Checklist

Operational dependencies on the store side:

- Real product photography (transparent or charcoal-bg PNGs/WebPs) for 30 products.
- Hero photograph (whiskey/wine glass or curated bottle still life).
- Final brand wordmark — a logotype or just typeset Libre Caslon "Valley Wine & Spirits" (the latter is acceptable for v1).
- Real domain + DNS.
- Resend account + verified sending domain.
- One staff email enrolled as OWNER admin.
- Sentry DSN, Vercel Postgres URL.

---

## 17. Out of Scope (Documented for Later)

- Online payment (Stripe, etc.).
- Real-time inventory.
- Customer accounts / order history.
- Multi-item reservation cart (v1 is single-item).
- 3D anything.
- Wishlists / favorites independent of reserve.
- Recommendations / "you might also like".
- Multi-language.
- SMS notifications.
- The structured Nose/Palate/Finish data for all 30 products (we ship with `notes` fallback; content is backfilled per-product).

---

## 18. Migration Strategy from Existing Branches

The existing branches (`phase-a/foundation-and-landing`, `phase-b/catalog-and-reserve`, `phase-c/admin-dashboard`) and tags (`phase-a-v0.1`, `phase-b-v0.1`, `phase-c-v0.1`) remain in the repo as insurance. **They are not deleted.**

The redesign happens on a new branch `redesign/stitch` cut from `main` (which only contains the original spec + plans, no code). The redesign reuses the following from the existing branches by **re-implementing in the new branch**, not by cherry-picking — because the visual layer is dramatically different and the import boundaries change:

- Prisma schema + migrations
- Content JSON fixtures (`products.json`, `store.json`)
- Data-access layer (`src/lib/db/products.ts`, `reservations.ts`, `admin-users.ts`)
- Validation schemas (`src/lib/validation/reservation.ts`)
- Email module (`src/lib/email/*`)
- Auth config (`src/lib/auth/*`, `middleware.ts`, `app/api/auth/*`)
- Age gate cookie helpers (`src/lib/legal/age-gate.ts`)
- Capability detection — no longer needed (no WebGL dependency)
- Seed script

Anything 3D — R3F, drei, three, GSAP, Lenis, `Bottle3D`, `DustMotes`, every `Beat*` file, the `LandingExperience` shell, `BackgroundFader`, `CameraController`, the `public/3D/wine_bottle.glb` — is NOT carried over. Those packages aren't installed in the new project.

The implementation plan that follows this spec breaks the redesign into phases that incrementally re-introduce the carried-over modules into the new scaffold, then layer the new UI on top.

---

End of redesign spec.
