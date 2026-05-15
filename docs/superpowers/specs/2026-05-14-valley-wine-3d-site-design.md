# Valley Wine & Spirits — 3D Scroll Website Design Spec

**Status:** Draft for implementation
**Date:** 2026-05-14
**Owner:** snktcodes@gmail.com
**Store:** Valley Wine & Spirits — 380 N Main St, Naugatuck CT 06770 · (203) 729-3648
**Hours:** Mon–Tue 8 a.m.–9 p.m. · Wed–Sat 8 a.m.–10 p.m. · Sun 10 a.m.–6 p.m.

---

## 1. Goal

Build a single-domain web property that:

1. Greets visitors with a cinematic, scroll-driven 3D experience that conveys a warm, rustic, vineyard-storytelling brand for Valley Wine & Spirits.
2. Lets visitors browse a curated catalog of ~30 hand-picked bottles.
3. Lets visitors **reserve a bottle for in-store pickup** (no online payment).
4. Gives store staff a simple admin dashboard to manage incoming reservations.
5. Performs well on local-SEO for "wine / spirits / liquor store Naugatuck CT".
6. Degrades gracefully when WebGL is unavailable or the user has `prefers-reduced-motion`.

Out of scope for v1: online payments, real-time inventory, customer accounts, full ~1000-SKU catalog, multi-store.

---

## 2. Brand & Visual Direction

**Mood:** Warm, rustic, vineyard-storytelling. Earthy palette, oak and stone textures, candlelight, sunlight through vines. Heritage but not antiquated.

**Palette (CSS tokens):**

| Token              | Hex       | Usage                              |
| ------------------ | --------- | ---------------------------------- |
| `--ink`            | `#1B1410` | Body text, deepest shadows         |
| `--bark`           | `#2D2018` | Primary oak surface                |
| `--bark-soft`      | `#4A352A` | Hover, raised oak cards            |
| `--parchment`      | `#F2EAD8` | Page background (light moments)    |
| `--parchment-warm` | `#E8DAB8` | Vellum panels                      |
| `--candle`         | `#D9A14B` | Primary accent — amber candlelight |
| `--vine`           | `#4F5B3B` | Secondary accent                   |
| `--burgundy`       | `#5C1A1B` | Used sparingly for emphasis        |
| `--smoke`          | `#8A7A6A` | Muted text, dividers               |

The page literally warms in palette as the user scrolls out of the cellar.

**Typography (Google Fonts, self-hosted via `next/font`):**

- **Display** — Cormorant Garamond (600, italic variant) — hero, beat titles, product names.
- **Body** — Inter (400 / 500) — body copy, UI.
- **Accent** — Caveat or Reenie Beanie — chalkboard price tags, "since…" lines. Used very sparingly.

**Texture:** A subtle film-grain SVG overlay (~3% opacity) over the whole canvas. Wood grain and stone normal maps on 3D surfaces (low-res, cheap).

---

## 3. Site Architecture

**Single Next.js (App Router) project. No separate admin app.**

```
/                            3D scroll landing experience
/collection                  Curated picks browse (filter by type/region/price)
/c/[slug]                    Product detail (real photo + light 3D rotation, "Reserve" CTA)
/reserve/[bottleSlug]        Reservation form (name, email, phone, pickup window, notes)
/reserve/confirm/[id]        Confirmation screen
/visit                       Address · phone · hours · embedded map · parking note
/about                       Brand story
/privacy, /terms             Legal pages (server-rendered MDX)

/admin/login                 Magic-link email login
/admin                       Reservation list (status tabs)
/admin/r/[id]                Reservation detail + status controls
/admin/products              CRUD for the ~30 curated picks (post-v1 if time-constrained)
```

The 21+ age gate is a modal interceptor (cookie-stored, 30-day TTL), not its own route.

**Hosting & infra:**

- Vercel (Next.js)
- Postgres on Vercel Postgres or Supabase (SQLite for local dev)
- Email via Resend (transactional)
- Sentry (errors, free tier)
- Vercel Analytics (Web Vitals)

---

## 4. The Scroll Narrative (Landing Page)

Six beats over ~6–8 viewport-heights. One persistent R3F canvas, scroll position drives a single GSAP ScrollTrigger timeline, Lenis provides smooth scroll, DOM "scene" overlays carry typography.

| Beat               | Scroll % | Camera & World                                                                                                                                                                          | Type / CTA                                                                                                       |
| ------------------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **1 · Threshold**  | 0–12     | Dark wooden plank; barn door ajar; warm shaft of light; dust motes.                                                                                                                     | "Valley Wine & Spirits" hero (Cormorant), "A neighborhood cellar in Naugatuck." Scroll-hint chevron.             |
| **2 · The Bottle** | 12–32    | Push through door; land on a single bottle on an oak plinth. Bottle is a real photographic plane composited with procedural depth-shadow & rim light. Bottle rotates ~270° with scroll. | Editorial ~40-word story of _this week's_ featured bottle fades in line-by-line. CTA: "Hold this bottle for me." |
| **3 · Pull-back**  | 32–48    | Camera dollies back and rises; single bottle becomes one of a curated grid of ~30, floating in a soft-lit cellar volume with stone arches in periphery.                                 | "Thirty bottles, hand-picked." "Tap any to read its story."                                                      |
| **4 · The Grid**   | 48–70    | Grid resolves into 5×6 ortho-ish arrangement. Hovering a bottle: floats forward, label sharpens, name + region appear beside. Click → `/c/[slug]`.                                      | Filter chips (Wine / Spirits / Beer / Local) dim non-matching bottles to 25% opacity.                            |
| **5 · The Shelf**  | 70–88    | Grid settles onto oak shelving with chalkboard price tags — the moment the experience grounds in the physical store.                                                                    | "Come visit. We'll pour you a taste." Address + hours on the right in handwritten-feel type.                     |
| **6 · The Door**   | 88–100   | Camera looks back out through the barn door; outside is golden-hour Naugatuck. Embedded map pin marks 380 N Main St.                                                                    | Footer: address · phone · hours · "Reserve a bottle" · social · legal · 21+ disclaimer.                          |

**Mobile:** Same beats. The 3D grid in Beat 4 becomes a 3×10 vertical column with tap-to-expand. Camera moves are subtler. If FPS < 60 sustained, degrade to static photographic backgrounds with parallax — same beats, no 3D.

**Reduced motion:** `prefers-reduced-motion: reduce` → bypass 3D entirely; render a tall accessible static page with the same content sections, fade-in only.

---

## 5. Module Boundaries

Five isolated layers; each has one purpose, communicates through a defined interface, can be tested independently.

```
1. CONTENT     src/content/             products.json, story-beats.json, store.json
2. DATA        src/lib/db/, prisma/     Prisma schema, server-only data fns
3. ROUTES      app/                     Server Components, page composition
4. UI          src/components/ui/       Server-renderable, no canvas dependency
5. 3D          src/three/               Lazy-loaded R3F scenes & hooks
```

**Interface contracts:**

- **Data → Routes:** Typed async functions returning plain objects. `getProducts({ type, region }) → Product[]`.
- **Routes → UI:** Server Components pass props; client interactivity confined to `'use client'` leaves (form, filters, scroll).
- **Routes → 3D:** Single boundary — `<LandingExperience products={...} beats={...} />` — dynamically imported with `{ ssr: false }`.
- **3D ↔ UI:** Both consume `useScrollProgress()` for shared truth; 3D scenes never reach into UI components.

The 3D code is _only_ in the bundle for the landing route; `/admin`, `/collection`, and `/c/[slug]` ship without it. Product detail page gets a small standalone 3D rotation widget (~30 KB) only after WebGL capability is confirmed.

---

## 6. Data Model (Prisma)

```prisma
model Product {
  id           String   @id @default(cuid())
  slug         String   @unique
  name         String
  category     Category
  subcategory  String?
  region       String?
  vintage      Int?
  volumeMl     Int
  priceCents   Int
  story        String                       // ~40-word editorial blurb
  notes        String[]
  heroPhoto    String                       // /products/<slug>.webp
  detailPhotos String[]
  featured     Boolean  @default(false)
  available    Boolean  @default(true)
  sortIndex    Int      @default(0)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  reservations Reservation[]
  @@index([featured])
  @@index([category])
}

model Reservation {
  id           String   @id @default(cuid())
  productId    String
  product      Product  @relation(fields: [productId], references: [id])
  customerName String
  email        String
  phone        String
  pickupWindow String                       // "today-evening" | "tomorrow" | "this-weekend"
  notes        String?
  status       ReservationStatus @default(PENDING)
  staffNotes   String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  confirmedAt  DateTime?
  pickedUpAt   DateTime?
  @@index([status])
  @@index([createdAt])
}

model AdminUser {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  role      AdminRole @default(STAFF)
  createdAt DateTime @default(now())
}

enum Category          { WINE SPIRIT BEER OTHER }
enum ReservationStatus { PENDING CONFIRMED PICKED_UP CANCELLED NO_SHOW }
enum AdminRole         { STAFF OWNER }
```

---

## 7. Reservation Flow (User-Facing)

1. Visitor browses; clicks **Hold this bottle** on a product (from Beat 2 hero, from `/collection`, or from `/c/[slug]`).
2. Lands on `/reserve/[slug]` — form: name, email, phone, pickup window (today-evening / tomorrow / this weekend), optional notes.
3. Server validates with Zod, deduplicates against (email + productId) within 5 min.
4. Reservation row created with `status: PENDING`. Two emails sent via Resend:
   - **Customer:** "We've got your reservation — we'll call to confirm."
   - **Store inbox:** Reservation detail + admin link.
5. Visitor lands on `/reserve/confirm/[id]` — order summary, store address, "We'll call you back at [phone]."
6. Email send failure does NOT fail the reservation. Row is saved with a flag `emailQueued: true`; a retry job exists (manual trigger acceptable for v1).

---

## 8. Admin Dashboard

- **Auth:** Email magic links via Auth.js. Rate-limited link issuance; tokens single-use, 15-minute expiry. `AdminUser.email` allow-list is the source of truth.
- **Middleware** on `/admin/*` enforces auth and redirects to `/admin/login`.
- `/admin` lists reservations with tabs: **Pending · Confirmed · Picked up · Cancelled · No-show**. Default sort: newest first. Filter by pickup window.
- `/admin/r/[id]` shows full reservation + status controls (Confirm → Picked up | Cancel | No-show) + free-text `staffNotes` field.
- Status changes write a server log line: `id, product, oldStatus → newStatus, by: email`.
- Confirming a reservation sends a follow-up email to the customer (optional toggle).

---

## 9. Error Handling

- **3D layer** wrapped in `<ErrorBoundary>`; on WebGL failure → static photographic landing with same content. The site must function without WebGL.
- **Reservation form:** Zod validation, inline field errors, top-level "couldn't reach the store" on network failure.
- **Admin auth:** rate-limited link issuance, single-use tokens, 15-min expiry, generic error messages (no email-enumeration).
- **Email failures (Resend):** never fail the user; queue retry, surface "we got your reservation; if you don't see an email in 5 min, please call us."
- **Database failures:** API routes return 503 with a friendly retry message; landing page never depends on DB at request time (products are statically generated and revalidated).

---

## 10. Observability

- **Vercel Analytics** — page views + Web Vitals (free tier).
- **Sentry** — server + client errors (free tier).
- **Server logs** — 1 line per reservation lifecycle event.
- No third-party heavy analytics in v1.

---

## 11. Performance Budget

- **LCP** < 2.5 s on 4G mobile for the landing route.
- **Beat 1** (door + dust motes) renders in < 1 s.
- **Initial JS** ≤ 150 KB for the landing route (R3F, Drei, GSAP, Lenis aggressively tree-shaken; canvas code-split).
- Product photos lazy-loaded as Beat 4 (grid) approaches.
- Lighthouse CI gates merges: LCP > 3 s mobile or accessibility < 95 fails the build.

---

## 12. Accessibility

- Age gate, reservation form, and admin reachable by keyboard only.
- All decorative 3D content has `aria-hidden`; all informational text has DOM equivalents.
- `prefers-reduced-motion: reduce` → no 3D, no scroll-jacking, no auto-rotation; static page with crossfades only.
- Color contrast ≥ AA on all foreground/background combinations (verify the candle-on-bark combos especially).
- Form fields have explicit labels; errors are announced (`aria-live="polite"`).
- Axe checks in Playwright CI on the four most-visited pages: `/`, `/collection`, `/c/[any]`, `/visit`.

---

## 13. Legal & Compliance

- **21+ age gate** — modal interceptor on first visit, cookie-stored for 30 days. "Please confirm you are 21 or older." Decline → bounce to a CT-appropriate non-alcohol message.
- **Privacy policy** + **terms** pages — server-rendered MDX, linked in footer.
- **Footer disclaimer:** "Please drink responsibly. We do not sell to anyone under 21."
- **Data retention:** Reservation PII retained 90 days post-status-change, then anonymized (admin-triggerable job for v1; automated post-v1).
- **No selling alcohol online** — reservations are not sales; the user pays in store. This stays well within CT package-store regulations (verify with store owner / counsel before launch).

---

## 14. Testing Strategy

- **Unit (Vitest):** Layer 2 data functions, Layer 4 UI components (RTL).
- **Integration (Playwright):**
  - Age gate flow
  - Reserve flow (happy + dedupe + invalid input)
  - Admin login + status change
  - Axe accessibility on `/`, `/collection`, `/c/[slug]`, `/visit`
- **Visual regression (Playwright screenshots):** Beats 1, 4, 6 of the landing route, plus `/collection` grid.
- **Manual QA:** Real-device 3D smoothness on a mid-range Android and an iPhone 12-class device.
- **Lighthouse CI:** gating on LCP and accessibility.

---

## 15. Asset Pipeline

- Product photos: source JPEGs in `/source-assets/products/`, generated to `/public/products/<slug>.webp` + `.avif` at build via `next/image`.
- 3D textures (wood, stone, normals): pre-baked low-res in `/public/three/textures/`.
- Fonts: self-hosted via `next/font` from Google Fonts.
- Icon set: Lucide (or hand-drawn SVG line set for the chalkboard moments).
- A `seeds/` script populates `Product` from `products.json` for local dev.

---

## 16. Launch Checklist (Non-engineering)

These are dependencies on the store owner / business side, called out so they're not surprises:

- Real product photography for the ~30 picks (clean white-background JPEGs preferred — store-supplied or contracted).
- Final editorial blurbs for those products (~40 words each).
- Logo (vector preferred). Until then, a typographic mark in Cormorant.
- Store owner confirms authority to publish at `valleywineandspirits.com` (or chosen domain).
- One staff member's email enrolled as `AdminUser` (`OWNER` role).
- Resend account + verified sending domain.

---

## 17. Out of Scope for v1 (Documented for Later)

- Online payment / true e-commerce
- Real-time inventory sync from POS
- Customer accounts, wishlists, order history
- Full ~1000-SKU catalog
- SMS notifications (email-only in v1)
- Recommendations engine
- Wine club / subscription
- Tasting events calendar
- Multi-language

These are intentionally deferred and the architecture is designed to absorb them without rewrite.

---

## 18. Open Questions for Implementation Plan

These get answered in the writing-plans phase, not here:

- Exact phasing: do we ship the landing + `/visit` first (one week), then catalog + reserve, then admin? Or all together?
- Domain registration & DNS — owner-provided or we acquire?
- Product photos — do we have any yet, or are we using stock for v1 and swapping pre-launch?
- Naugatuck-specific seasonal merchandising (e.g. Connecticut-grown ciders) for the featured bottle rotation — who curates?
