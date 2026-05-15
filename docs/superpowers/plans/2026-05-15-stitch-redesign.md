# Valley Wine & Spirits — Stitch Redesign — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Valley Wine & Spirits website on a fresh `redesign/stitch` branch, implementing the design language from `docs/superpowers/specs/2026-05-15-stitch-redesign-spec.md`. Dark charcoal + copper-oak palette, Libre Caslon Text + Hanken Grotesk typography, four screen patterns from the Stitch export adapted to a reservation (no online payment) flow plus an admin dashboard.

**Architecture:** Next.js 15 App Router, Tailwind v3 with Material-3-style design tokens, Prisma + SQLite (dev) / Postgres (prod-staged), Auth.js v5 magic-link admin, Resend for transactional email. No 3D, no GSAP, no Lenis, no R3F. The reservation flow renders as a 3-step "checkout" funnel and writes to the same `Reservation` model the previous direction designed (re-implemented here, not cherry-picked).

**Tech Stack:** Next.js 15.5.x, React 19, TypeScript 5.6+, Tailwind 3.4+, Prisma 5.22+, `next-auth@5.0.0-beta.25`, `resend@^4`, `react-hook-form@^7.53` + `@hookform/resolvers@^3.9`, `zod@^3.23`, Vitest 2, Playwright 1.48+, `axe-playwright`, `@sentry/nextjs@^8`, `@vercel/analytics@^1.4`, `js-cookie@^3`.

---

## File Map

```
package.json
tsconfig.json
next.config.mjs
tailwind.config.ts
postcss.config.mjs
.eslintrc.json
.prettierrc
.env.example
.gitignore                                  (extend the existing one — it already covers .next/, node_modules/, etc.)
middleware.ts

prisma/
  schema.prisma
  schema.production.prisma                  (Postgres variant — copy verbatim from phase-b)
  seed.ts

src/
  content/
    products.json
    store.json
    hero.json                               (new — copy for the home hero + section copy)

  lib/
    cn.ts                                   clsx + twMerge helper
    env.ts                                  Zod-typed env loader
    seo/metadata.ts                         buildMetadata helper
    db/
      client.ts                             Prisma singleton
      products.ts                           getFeaturedProducts, getAllAvailableProducts, getProductBySlug, getProductSlugs
      reservations.ts                       createReservation, getReservationById, listReservations, updateReservationStatus, setStaffNote
      admin-users.ts                        isAllowedAdmin, getAdminByEmail
      __tests__/                            unit tests for the above
    validation/
      reservation.ts                        Zod schemas + PICKUP_WINDOWS + PICKUP_LABEL
    email/
      client.ts                             Resend SDK wrapper (env-gated)
      send-reservation-emails.ts            customer + store inbox
      templates/
        reservation-customer.ts
        reservation-store.ts
        reservation-confirmed.ts            (sent when admin confirms)
      __tests__/
    auth/
      config.ts                             Auth.js v5 config
      auth.ts                               NextAuth() factory
      session.ts                            requireAdminSession (JWT-only, no Prisma in edge)
      magic-link-email.ts
      types.d.ts
    legal/
      age-gate.ts                           cookie helpers — same as Phase A
    cart/
      store.ts                              client hook over sessionStorage

  components/
    ui/
      Button.tsx                            primary oak / ghost / icon variants
      Chip.tsx                              oak-bordered uppercase chip (RARE FIND, LIMITED EDITION)
      Field.tsx                             label + error wrapper for underline inputs
      UnderlineInput.tsx                    bottom-border-only input matching Stitch
      Select.tsx                            native <select> styled to match underline inputs
      SegmentedControl.tsx                  pickup-window radio set
      PriceTag.tsx                          oak typeset price + volume
      TopNav.tsx                            glassmorphism nav with cart + sign-in icons
      Footer.tsx                            address + hours summary + legal links + 21+ disclaimer
      Container.tsx                         max-w-[1440px] mx-auto px (responsive)
      SectionHeading.tsx                    label-caps eyebrow + Caslon headline
      ProductCard.tsx                       grid card
      ProductGrid.tsx                       responsive grid + empty state
      FilterCheckbox.tsx                    Stitch-style checkbox with count
      FilterRail.tsx                        composed sidebar with filter groups
      Pagination.tsx                        numbered + ellipsis
      AgeGate.tsx                           server wrapper
      AgeGateClient.tsx                     modal w/ focus trap + scroll lock (Phase A pattern, restyled)
      GoogleMap.tsx                         lazy iframe for /visit
    admin/
      AdminLayout.tsx                       restyled Phase C shell
      StatusBadge.tsx                       restyled with Material-3 tokens
      StatusTabs.tsx                        client filter
      StatusControls.tsx                    server-action buttons
      StaffNotesForm.tsx                    server-action textarea

app/
  layout.tsx                                root layout — fonts, GrainOverlay (light), AgeGate, Analytics
  global.css                                Tailwind directives + design-token CSS vars + reduced-motion overrides
  page.tsx                                  /
  collections/page.tsx                      /collections
  c/[slug]/page.tsx                         /c/[slug]
  reserve/
    page.tsx                                step 1 — contact
    pickup/page.tsx                         step 2 — pickup
    review/page.tsx                         step 3 — review + submit
    confirm/[id]/page.tsx                   confirmation
  visit/page.tsx
  heritage/page.tsx
  privacy/page.tsx
  terms/page.tsx
  not-found.tsx
  api/
    reservations/route.ts                   POST handler
    auth/[...nextauth]/route.ts             Auth.js handlers
    health/route.ts                         readiness probe
  admin/
    (auth)/login/page.tsx                   restyled magic-link form
    (auth)/login/check-email/page.tsx
    (dashboard)/layout.tsx                  requireAdminSession + AdminLayout
    (dashboard)/page.tsx                    reservation list
    (dashboard)/r/[id]/page.tsx             reservation detail
    actions.ts                              server actions

public/
  fonts/                                    (next/font handles these)
  products/                                 30 placeholder WebPs (regenerated via sharp)
  hero/                                     hero background asset
  og/                                       social card

e2e/
  age-gate.spec.ts
  home.spec.ts
  collections.spec.ts
  product-detail.spec.ts
  reserve.spec.ts                           3-step funnel + dedupe + invalid input
  admin-login.spec.ts
  admin-list.spec.ts
  admin-status.spec.ts
  a11y.spec.ts                              axe on all public pages
  a11y-admin.spec.ts                        axe on admin pages
  _fixtures/admin-session.ts
  _fixtures/seed-admin.ts

vitest.config.ts
playwright.config.ts
lighthouserc.json
sentry.client.config.ts
sentry.server.config.ts
sentry.edge.config.ts
instrumentation.ts
.github/workflows/ci.yml
vercel.json
```

---

# Phase R1 — Scaffold + brand foundation

## Task R1-1: Project scaffold (Next.js + TS + Tailwind + tooling)

Same shape as Phase A Task 1, with two changes: (1) **drop** the 3D packages (`@react-three/fiber`, `@react-three/drei`, `three`, `gsap`, `lenis`, `@types/three`, `@types/js-cookie` is still needed); (2) **adopt** Material-3-named color tokens in `tailwind.config.ts`.

**Files:** `package.json`, `tsconfig.json`, `next.config.mjs`, `tailwind.config.ts`, `postcss.config.mjs`, `.eslintrc.json`, `.prettierrc`, `src/lib/cn.ts`, `.gitignore` (extend), `app/global.css`.

- [ ] **Step 1:** Create `package.json` with the dependency set from "Tech Stack" above. Specifically:

  - Runtime: `next@^15.5.18`, `react@19.0.0`, `react-dom@19.0.0`, `@prisma/client@^5.22`, `zod`, `clsx`, `tailwind-merge`, `js-cookie`, `react-hook-form`, `@hookform/resolvers`, `next-auth@5.0.0-beta.25`, `nodemailer@^6.10`, `resend@^4`, `@sentry/nextjs@^8`, `@vercel/analytics@^1.4`, `server-only`.
  - Dev: `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `@types/js-cookie`, `@types/nodemailer`, `tailwindcss@^3.4`, `postcss`, `autoprefixer`, `eslint@^9`, `eslint-config-next@^15.5.18`, `prettier@^3.3`, `prettier-plugin-tailwindcss`, `prisma@^5.22`, `tsx`, `vitest@^2.1`, `@vitejs/plugin-react`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`, `@playwright/test`, `axe-playwright`, `@lhci/cli`, `sharp`.
  - Scripts: `dev`, `build`, `start`, `lint` (`next lint && prettier --check .`), `format`, `typecheck`, `test`, `test:watch`, `e2e`, `db:generate`, `db:migrate`, `db:seed`, `db:seed:local` (uses `--env-file=.env.local`), `db:studio`, `lhci`.

  Don't include any 3D-related deps. No `@react-three/*`, no `three`, no `gsap`, no `lenis`.

- [ ] **Step 2:** Create `tsconfig.json` with strict mode + path aliases `@/* → ./src/*` and `@/app/* → ./app/*` (identical to Phase A Task 1).

- [ ] **Step 3:** Create `next.config.mjs` (NOT yet wrapped with Sentry — that's R1-2):

  ```js
  /** @type {import('next').NextConfig} */
  const nextConfig = {
    reactStrictMode: true,
    experimental: { optimizePackageImports: [] },
    images: { formats: ["image/avif", "image/webp"] },
    async headers() {
      return [
        {
          source: "/(.*)",
          headers: [
            { key: "X-Content-Type-Options", value: "nosniff" },
            { key: "X-Frame-Options", value: "DENY" },
            { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
            { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          ],
        },
      ];
    },
  };
  export default nextConfig;
  ```

- [ ] **Step 4:** Create `tailwind.config.ts`. The token set is large but mechanical — translate the `colors` block from `/Users/kunal/Downloads/stitch_premium_spirits_e_commerce/modern_heritage/DESIGN.md` into Tailwind custom colors, prefixed where needed to avoid name collisions:

  ```ts
  import type { Config } from "tailwindcss";

  export default {
    content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
    darkMode: "class",
    theme: {
      extend: {
        colors: {
          // Material-3-style tokens — see DESIGN.md
          surface: "var(--surface)",
          "surface-dim": "var(--surface-dim)",
          "surface-bright": "var(--surface-bright)",
          "surface-container-lowest": "var(--surface-container-lowest)",
          "surface-container-low": "var(--surface-container-low)",
          "surface-container": "var(--surface-container)",
          "surface-container-high": "var(--surface-container-high)",
          "surface-container-highest": "var(--surface-container-highest)",
          "surface-variant": "var(--surface-variant)",
          "on-surface": "var(--on-surface)",
          "on-surface-variant": "var(--on-surface-variant)",
          outline: "var(--outline)",
          "outline-variant": "var(--outline-variant)",
          primary: "var(--primary)",
          "on-primary": "var(--on-primary)",
          "primary-container": "var(--primary-container)",
          "on-primary-container": "var(--on-primary-container)",
          secondary: "var(--secondary)",
          "on-secondary": "var(--on-secondary)",
          "secondary-container": "var(--secondary-container)",
          "on-secondary-container": "var(--on-secondary-container)",
          tertiary: "var(--tertiary)",
          "on-tertiary": "var(--on-tertiary)",
          "tertiary-container": "var(--tertiary-container)",
          "on-tertiary-container": "var(--on-tertiary-container)",
          error: "var(--error)",
          "on-error": "var(--on-error)",
          "error-container": "var(--error-container)",
          "on-error-container": "var(--on-error-container)",
          "inverse-surface": "var(--inverse-surface)",
          "inverse-on-surface": "var(--inverse-on-surface)",
          "inverse-primary": "var(--inverse-primary)",
        },
        fontFamily: {
          display: ["var(--font-display)", "Libre Caslon Text", "ui-serif", "Georgia", "serif"],
          sans: ["var(--font-body)", "Hanken Grotesk", "ui-sans-serif", "system-ui", "sans-serif"],
        },
        fontSize: {
          "display-lg": ["64px", { lineHeight: "1.1", letterSpacing: "-0.02em" }],
          "display-lg-mobile": ["40px", { lineHeight: "1.2" }],
          "headline-md": ["32px", { lineHeight: "1.3" }],
          "headline-sm": ["24px", { lineHeight: "1.4" }],
          "body-lg": ["18px", { lineHeight: "1.6" }],
          "body-md": ["16px", { lineHeight: "1.6" }],
          "label-caps": ["12px", { lineHeight: "1.2", letterSpacing: "0.1em" }],
          "button-text": ["14px", { lineHeight: "1", letterSpacing: "0.05em" }],
        },
        maxWidth: { container: "1440px", prose: "65ch" },
        spacing: {
          gutter: "24px",
          "margin-mobile": "20px",
          "margin-desktop": "64px",
          section: "120px",
          "section-sm": "80px",
        },
        borderRadius: {
          sm: "0.125rem",
          DEFAULT: "0.25rem",
          md: "0.375rem",
          lg: "0.5rem",
          xl: "0.75rem",
        },
      },
    },
    plugins: [require("@tailwindcss/forms")],
  } satisfies Config;
  ```

  Add `@tailwindcss/forms` to the dev dependencies in Step 1 if not already there.

- [ ] **Step 5:** Create `postcss.config.mjs`, `.eslintrc.json`, `.prettierrc` (verbatim from Phase A Task 1).

- [ ] **Step 6:** Create `app/global.css` with the design-token CSS variables. The `:root` block holds the hex values copied verbatim from `DESIGN.md` (the Material-3 token names). Include the reduced-motion overrides and a 1px outline focus default:

  ```css
  @tailwind base;
  @tailwind components;
  @tailwind utilities;

  :root {
    color-scheme: dark;
    --surface: #121412;
    --surface-dim: #121412;
    --surface-bright: #383938;
    --surface-container-lowest: #0d0f0d;
    --surface-container-low: #1a1c1a;
    --surface-container: #1f201e;
    --surface-container-high: #292a29;
    --surface-container-highest: #343533;
    --surface-variant: #343533;
    --on-surface: #e3e2e0;
    --on-surface-variant: #c4c7c7;
    --outline: #8e9192;
    --outline-variant: #444748;
    --primary: #c8c6c5;
    --on-primary: #313030;
    --primary-container: #121212;
    --on-primary-container: #7e7d7d;
    --secondary: #fdb96b;
    --on-secondary: #482900;
    --secondary-container: #7a4a00;
    --on-secondary-container: #ffbd71;
    --tertiary: #ebc078;
    --on-tertiary: #422c00;
    --tertiary-container: #1b1000;
    --on-tertiary-container: #9c7737;
    --error: #ffb4ab;
    --on-error: #690005;
    --error-container: #93000a;
    --on-error-container: #ffdad6;
    --inverse-surface: #e3e2e0;
    --inverse-on-surface: #2f312f;
    --inverse-primary: #5f5e5e;
  }

  html,
  body {
    background: var(--surface);
    color: var(--on-surface);
  }
  html {
    scroll-behavior: auto;
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
  ```

- [ ] **Step 7:** Create `src/lib/cn.ts` (verbatim from Phase A).

- [ ] **Step 8:** Extend `.gitignore` if needed (the existing one from main covers `node_modules/`, `.next/`, `.env.local`, `prisma/*.db`, `*.tsbuildinfo`, `test-results/`, `playwright-report/` — but the redesign branch was cut from main, so re-check; add anything missing).

- [ ] **Step 9:** Install + verify:

  ```bash
  npm install
  npm run typecheck   # exit 0
  ```

- [ ] **Step 10:** Commit:
  ```bash
  git add package.json package-lock.json tsconfig.json next.config.mjs tailwind.config.ts postcss.config.mjs .eslintrc.json .prettierrc app/global.css src/lib/cn.ts .gitignore
  git commit -m "chore: scaffold Next.js 15 + Tailwind + Material-3 tokens (Stitch redesign)"
  ```

---

## Task R1-2: Brand foundation (fonts + root layout + metadata + Sentry/Analytics)

**Files:** `app/layout.tsx`, `app/page.tsx` (temp stub), `app/not-found.tsx`, `src/lib/seo/metadata.ts`, `sentry.client.config.ts`, `sentry.server.config.ts`, `sentry.edge.config.ts`, `instrumentation.ts`, `next.config.mjs` (update — wrap with `withSentryConfig`), `next-env.d.ts` (committed).

- [ ] **Step 1:** Create `src/lib/seo/metadata.ts` (same shape as Phase A; site name stays "Valley Wine & Spirits"; tagline updated to "Hand-picked, since [year]." or whatever the hero copy ends up — for now use "A neighborhood cellar in Naugatuck.").

- [ ] **Step 2:** Create `app/layout.tsx`:

  ```tsx
  import "./global.css";
  import type { ReactNode } from "react";
  import { Libre_Caslon_Text, Hanken_Grotesk } from "next/font/google";
  import { Analytics } from "@vercel/analytics/react";
  import { AgeGate } from "@/components/ui/AgeGate";
  import { buildMetadata } from "@/lib/seo/metadata";

  const display = Libre_Caslon_Text({
    subsets: ["latin"],
    weight: ["400", "700"],
    style: ["normal", "italic"],
    variable: "--font-display",
    display: "swap",
  });
  const body = Hanken_Grotesk({
    subsets: ["latin"],
    weight: ["400", "500", "600"],
    variable: "--font-body",
    display: "swap",
  });

  export const metadata = buildMetadata({});

  export default function RootLayout({ children }: { children: ReactNode }) {
    return (
      <html lang="en" className={`dark ${display.variable} ${body.variable}`}>
        <body className="bg-surface font-sans text-on-surface antialiased">
          {children}
          <AgeGate />
          <Analytics />
        </body>
      </html>
    );
  }
  ```

  AgeGate component lands in R3-3. For now this import will fail — that's OK: temporarily stub `src/components/ui/AgeGate.tsx` with `export function AgeGate() { return null; }` so the typecheck passes. Add a `TODO(R3-3): implement` comment.

- [ ] **Step 3:** Create temporary `app/page.tsx`:

  ```tsx
  import { buildMetadata } from "@/lib/seo/metadata";
  export const metadata = buildMetadata({ path: "/" });
  export default function Page() {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        <h1 className="font-display text-display-lg-mobile md:text-display-lg">
          Valley Wine &amp; Spirits
        </h1>
      </main>
    );
  }
  ```

- [ ] **Step 4:** Create `app/not-found.tsx` — Caslon headline + oak link back to `/`.

- [ ] **Step 5:** Create the three Sentry config files and `instrumentation.ts` (verbatim from Phase A Task 19 — production-only, DSN-gated).

- [ ] **Step 6:** Update `next.config.mjs` to wrap with `withSentryConfig` (Phase A Task 19 pattern).

- [ ] **Step 7:** Run `npm run build` to generate `next-env.d.ts` and verify the build succeeds.

- [ ] **Step 8:** Commit:
  ```bash
  git add app/layout.tsx app/page.tsx app/not-found.tsx src/lib/seo/metadata.ts src/components/ui/AgeGate.tsx sentry.client.config.ts sentry.server.config.ts sentry.edge.config.ts instrumentation.ts next.config.mjs next-env.d.ts
  git commit -m "feat: brand foundation — Libre Caslon + Hanken Grotesk, root layout, Sentry"
  ```

---

## Task R1-3: Typed env + Prisma schema + DB client

Carry over verbatim from Phase A Task 3. The schema gains the three optional tasting fields per the new spec §6.

**Files:** `src/lib/env.ts`, `.env.example`, `.env.local` (gitignored), `prisma/schema.prisma`, `src/lib/db/client.ts`.

- [ ] **Step 1:** Create `.env.example` covering: `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`, `ADMIN_ALLOWED_EMAILS`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `STORE_INBOX_EMAIL`, `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_AUTH_TOKEN`, `NEXT_PUBLIC_SITE_URL`, `DB_PROVIDER` (Phase B addition). Reference Phase A Task 3 + Phase B Task 10 for the exact lines.

- [ ] **Step 2:** Create `.env.local` with `DATABASE_URL="file:./dev.db"` and `NEXT_PUBLIC_SITE_URL="http://localhost:3000"` (NOT committed).

- [ ] **Step 3:** Create `src/lib/env.ts` (Zod-typed loader, same as Phase A).

- [ ] **Step 4:** Create `prisma/schema.prisma`:

  Same models as Phase A, with three new nullable fields on `Product`:

  ```prisma
    tastingNose    String?
    tastingPalate  String?
    tastingFinish  String?
  ```

  All other fields, indices, defaults match Phase A's SQLite schema. The string columns (category, status, role) stay strings for SQLite parity.

- [ ] **Step 5:** Create `src/lib/db/client.ts` (Prisma singleton, identical to Phase A).

- [ ] **Step 6:** Generate client + migrate:

  ```bash
  npx prisma generate
  npx prisma migrate dev --name init
  ```

- [ ] **Step 7:** Commit:
  ```bash
  git add prisma/schema.prisma prisma/migrations src/lib/db/client.ts src/lib/env.ts .env.example
  git commit -m "feat: Prisma schema (with tasting profile fields), DB client, typed env"
  ```

---

# Phase R2 — Content + data + email

## Task R2-1: Content fixtures + seed + placeholder photos

**Files:** `src/content/products.json`, `src/content/store.json`, `src/content/hero.json`, `prisma/seed.ts`, `public/products/*.webp`.

- [ ] **Step 1:** Copy `src/content/products.json` from the existing `phase-c/admin-dashboard` branch — 30 products, the data shape is identical except for the three new nullable tasting fields which start as absent (the seed maps `tastingNose/Palate/Finish` to `null` when undefined).

  ```bash
  cd "/Users/kunal/Projects-New/Valley Wine & Spirits"
  git show phase-c/admin-dashboard:src/content/products.json > src/content/products.json
  ```

  After the copy, OPTIONALLY enrich the 5 featured products with structured tasting fields. Hand-write Nose / Palate / Finish for each of:

  - `castelletto-sangiovese-2019`
  - `oak-ridge-bourbon`
  - `valley-pinot-noir-2021`
  - `still-river-rye`
  - `alpine-rose-2023`

  Use editorial 1-line entries per axis. Example for Oak Ridge Bourbon:

  ```json
    "tastingNose": "Vanilla, caramel, toasted oak.",
    "tastingPalate": "Brown sugar, baking spice, a whisper of cherry.",
    "tastingFinish": "Long, warm, a hint of pepper at the back."
  ```

  The other 25 products keep `notes` only.

- [ ] **Step 2:** Copy `src/content/store.json` from `phase-c` verbatim.

- [ ] **Step 3:** Create `src/content/hero.json`:

  ```json
  {
    "kicker": "SINCE 1942",
    "headline": "Hand-picked, since 1942.",
    "subhead": "A neighborhood cellar in Naugatuck. Thirty bottles, each chosen with intention.",
    "primaryCta": { "label": "Explore collections", "href": "/collections" },
    "secondaryCta": { "label": "Our heritage", "href": "/heritage" },
    "featuredSection": {
      "eyebrow": "THIS WEEK'S POUR",
      "headline": "Featured bottles.",
      "subhead": "A rotating handful, hand-picked by the team."
    },
    "heritageSection": {
      "eyebrow": "OUR STORY",
      "headline": "Walk in. Talk to us.",
      "body": "We don't carry everything. We carry what we like. Come in and we'll find you something."
    },
    "visitSection": {
      "eyebrow": "VISIT US",
      "headline": "380 N Main St, Naugatuck."
    }
  }
  ```

  (The `kicker` SINCE year is editable — placeholder 1942 is illustrative; the store owner sets the real year before launch.)

- [ ] **Step 4:** Create `prisma/seed.ts` — same shape as Phase C's seed (products loop + optional admin upsert when `SEED_ADMIN_EMAIL` is set). The seed must include the new tasting fields explicitly so they're nullable in the DB:

  ```ts
  const { notes, detailPhotos, tastingNose, tastingPalate, tastingFinish, ...rest } = product;
  const data = {
    ...rest,
    notes: JSON.stringify(notes),
    detailPhotos: JSON.stringify(detailPhotos),
    tastingNose: tastingNose ?? null,
    tastingPalate: tastingPalate ?? null,
    tastingFinish: tastingFinish ?? null,
  };
  ```

- [ ] **Step 5:** Generate placeholder bottle photos via `sharp`. Use the same script Phase B Task 1 / B-1 follow-up used (deterministic palette per category, skip files that already exist).

- [ ] **Step 6:** Run the seed:

  ```bash
  npm run db:seed:local
  sqlite3 prisma/dev.db "SELECT category, COUNT(*) FROM Product GROUP BY category"
  # Expect: BEER|3, SPIRIT|10, WINE|17
  ```

- [ ] **Step 7:** Commit:
  ```bash
  git add src/content prisma/seed.ts public/products
  git commit -m "feat(content): 30 curated products + hero copy + seed (with optional tasting fields)"
  ```

---

## Task R2-2: Data access layer + unit tests

Copy the patterns from Phase C's `src/lib/db/products.ts`, `reservations.ts`, `admin-users.ts`, with one addition: `getFeaturedProducts` and `getProductBySlug` now select + map the three tasting fields so the product detail page can render them.

**Files:** `src/lib/db/products.ts`, `src/lib/db/reservations.ts`, `src/lib/db/admin-users.ts`, plus their `__tests__/*.test.ts` files, plus `src/lib/validation/reservation.ts`, plus `vitest.config.ts`, `src/test/setup.ts`.

- [ ] **Step 1:** Create `vitest.config.ts` + `src/test/setup.ts` (verbatim from Phase A Task 5).

- [ ] **Step 2:** Create `src/lib/validation/reservation.ts` (verbatim from Phase B Task 2).

- [ ] **Step 3:** Create `src/lib/db/products.ts`. Carry over Phase B's `ProductFilter`, `getFeaturedProducts`, `getAllAvailableProducts`, `getProductBySlug`, `getProductSlugs` — but extend `ProductView` and `toView` with the three optional tasting fields:

  ```ts
  export interface ProductView {
    // ... existing fields ...
    tastingNose: string | null;
    tastingPalate: string | null;
    tastingFinish: string | null;
  }
  ```

  Map them in `toView`:

  ```ts
    tastingNose: row.tastingNose,
    tastingPalate: row.tastingPalate,
    tastingFinish: row.tastingFinish,
  ```

  Add `import "server-only";` at the top.

- [ ] **Step 4:** Create `src/lib/db/reservations.ts` — carry over Phase C's version verbatim (it includes `createReservation`, `getReservationById`, `listReservations`, `updateReservationStatus`, `setStaffNote`, `ReservationView` with `staffNotes`, `ReservationStatus` export).

- [ ] **Step 5:** Create `src/lib/db/admin-users.ts` — verbatim from Phase C Task 2 Step 1.

- [ ] **Step 6:** Create the three test files (mirroring Phase A Task 5 + Phase B Task 2 + Phase C Task 5):

  - `src/lib/db/__tests__/products.test.ts` — covers `getFeaturedProducts`, `getProductBySlug`, `getAllAvailableProducts`. Include one test that verifies tasting fields are passed through in the view shape.
  - `src/lib/db/__tests__/reservations.test.ts` — covers `createReservation` happy / dedupe / unavailable, `getReservationById` happy / null.
  - `src/lib/db/__tests__/admin-reservations.test.ts` — covers `listReservations`, `updateReservationStatus`, `setStaffNote`.

  Use the `vi.hoisted` pattern from Phase A.

- [ ] **Step 7:** Verify:

  ```bash
  npm run typecheck
  npx vitest run    # expect ~10-12 tests passing
  ```

- [ ] **Step 8:** Commit:
  ```bash
  git add src/lib/db src/lib/validation vitest.config.ts src/test/setup.ts
  git commit -m "feat(db): data access layer with tasting fields + reservations + admin + tests"
  ```

---

## Task R2-3: Email module (Resend, env-gated)

Carry over verbatim from Phase B Task 3 + Phase C Task 8 (the confirmation email template addition):

**Files:** `src/lib/email/client.ts`, `src/lib/email/send-reservation-emails.ts`, `src/lib/email/templates/reservation-customer.ts`, `src/lib/email/templates/reservation-store.ts`, `src/lib/email/templates/reservation-confirmed.ts`, `src/lib/email/__tests__/send-reservation-emails.test.ts`.

- [ ] **Step 1:** Reuse the entire email module from `phase-c/admin-dashboard`. Use `git show phase-c/admin-dashboard:src/lib/email/...` to extract each file:

  ```bash
  cd "/Users/kunal/Projects-New/Valley Wine & Spirits"
  mkdir -p src/lib/email/templates src/lib/email/__tests__
  for f in client.ts send-reservation-emails.ts; do
    git show phase-c/admin-dashboard:src/lib/email/$f > src/lib/email/$f
  done
  for f in reservation-customer.ts reservation-store.ts reservation-confirmed.ts; do
    git show phase-c/admin-dashboard:src/lib/email/templates/$f > src/lib/email/templates/$f
  done
  git show phase-c/admin-dashboard:src/lib/email/__tests__/send-reservation-emails.test.ts > src/lib/email/__tests__/send-reservation-emails.test.ts
  ```

- [ ] **Step 2:** Verify tests pass:

  ```bash
  npx vitest run src/lib/email
  # expect 4/4 tests pass
  ```

- [ ] **Step 3:** Commit:
  ```bash
  git add src/lib/email
  git commit -m "feat(email): Resend module + templates + tests (carried from phase-c)"
  ```

---

# Phase R3 — Foundational UI + age gate

## Task R3-1: Design-token component primitives

Build the seven core primitives in one go. Each is small, server-renderable, and consumed throughout the rest of the project.

**Files:**

- `src/components/ui/Button.tsx`
- `src/components/ui/Chip.tsx`
- `src/components/ui/Field.tsx`
- `src/components/ui/UnderlineInput.tsx`
- `src/components/ui/Select.tsx`
- `src/components/ui/SegmentedControl.tsx`
- `src/components/ui/PriceTag.tsx`

- [ ] **Step 1:** `Button.tsx` — polymorphic (`<a>` if `href`, `<button>` otherwise). Variants `primary` (oak `bg-secondary` + `text-on-secondary`), `ghost` (1px `border-on-surface` + `text-on-surface`, transparent bg), `icon` (square, transparent, only icon child). Sizes `md` (default — `px-6 py-3.5 text-button-text uppercase tracking-[0.05em]`) and `sm` (`px-4 py-2`). Hover: oak transitions to `bg-tertiary`; ghost gets a 1px copper ring at 20% opacity. Focus-visible: 2px copper ring offset 2px.

- [ ] **Step 2:** `Chip.tsx` — small uppercase pill or rectangular tag. Variants `oak-outline` (1px `border-secondary text-secondary`, transparent), `oak-solid` (`bg-secondary text-on-secondary`), `subtle` (1px `border-outline-variant text-on-surface-variant`). Always `text-label-caps` (12px / 600 / 0.1em letter-spacing). Used for `RARE FIND`, `LIMITED EDITION`, `CASK NO. 402`, `VINTAGE 2019`.

- [ ] **Step 3:** `Field.tsx` — wraps an input with a top label (the spec uses bottom-border-only inputs, but the label sits ABOVE the input in `text-label-caps text-on-surface-variant`). Below the input: optional hint OR error. Error in `text-error`. Props: `label`, `htmlFor`, `error?`, `hint?`, `required?`, `children`.

- [ ] **Step 4:** `UnderlineInput.tsx` — `<input>` styled with bottom-border-only (`border-b border-outline-variant`), transparent background, `text-on-surface`, focus state changes `border-secondary` (oak) + `border-b-2` (slight thickness bump). No box around the input. Forward ref so react-hook-form can register it.

- [ ] **Step 5:** `Select.tsx` — native `<select>` with the same underline-only style. Renders a caret SVG on the right.

- [ ] **Step 6:** `SegmentedControl.tsx` — controlled radio-like component for the pickup window. Three buttons in a row, full width, each with `flex-1 px-4 py-3 text-button-text border border-outline-variant`. Selected: `bg-surface-container-high border-secondary text-on-surface`. Use `role="radiogroup"` for accessibility.

- [ ] **Step 7:** `PriceTag.tsx` — renders the price in Caslon at `headline-md` size, oak color (`text-secondary`), followed by `/ 750ml` in `body-md text-on-surface-variant`. Props: `priceDollars`, `volumeMl?`.

- [ ] **Step 8:** Verify typecheck + commit:
  ```bash
  npm run typecheck
  git add src/components/ui/Button.tsx src/components/ui/Chip.tsx src/components/ui/Field.tsx src/components/ui/UnderlineInput.tsx src/components/ui/Select.tsx src/components/ui/SegmentedControl.tsx src/components/ui/PriceTag.tsx
  git commit -m "feat(ui): primitives — Button, Chip, Field, UnderlineInput, Select, SegmentedControl, PriceTag"
  ```

---

## Task R3-2: Layout components — TopNav, Footer, Container, SectionHeading

**Files:** `src/components/ui/TopNav.tsx`, `src/components/ui/Footer.tsx`, `src/components/ui/Container.tsx`, `src/components/ui/SectionHeading.tsx`.

- [ ] **Step 1:** `Container.tsx` — `<div className="mx-auto max-w-container px-margin-mobile md:px-margin-desktop">{children}</div>`. Use throughout.

- [ ] **Step 2:** `TopNav.tsx` — fixed top bar with `backdrop-blur-md bg-surface/60` and a 1px bottom border in `border-secondary/20`. Left: brand wordmark in Libre Caslon. Center/right: nav links `Collections / Wine / Spirits / Heritage` in `text-label-caps text-on-surface-variant`. Far right: search icon, cart icon, sign-in icon (links to `/admin/login` — staff only). Mobile: collapses to a hamburger that opens a sheet. For v1, the hamburger can open a simple full-screen overlay menu — no animation needed.

- [ ] **Step 3:** `Footer.tsx` — three-column grid: brand + address + phone, hours `<dl>`, browse nav. Disclaimer bottom: "Please drink responsibly. We do not sell to anyone under 21." Restyled from Phase A's footer — same content, dark Material-3 surface, oak-divider lines.

- [ ] **Step 4:** `SectionHeading.tsx` — composable section header: optional eyebrow (`text-label-caps text-secondary`), headline (`text-headline-md font-display`), optional subhead (`text-body-md text-on-surface-variant`). Used by the home sections and elsewhere.

- [ ] **Step 5:** Commit:
  ```bash
  git add src/components/ui/Container.tsx src/components/ui/TopNav.tsx src/components/ui/Footer.tsx src/components/ui/SectionHeading.tsx
  git commit -m "feat(ui): layout primitives — TopNav, Footer, Container, SectionHeading"
  ```

---

## Task R3-3: Age gate (carry-over, restyled)

Carry over the Phase A age-gate cookie helpers + focus-trap modal from `phase-c/admin-dashboard`, restyled to the dark palette + Caslon headline + oak CTA.

**Files:** `src/lib/legal/age-gate.ts`, `src/components/ui/AgeGate.tsx`, `src/components/ui/AgeGateClient.tsx`.

- [ ] **Step 1:** Copy cookie helpers verbatim:

  ```bash
  mkdir -p src/lib/legal
  git show phase-c/admin-dashboard:src/lib/legal/age-gate.ts > src/lib/legal/age-gate.ts
  ```

- [ ] **Step 2:** Copy `AgeGate.tsx` and `AgeGateClient.tsx` verbatim, then restyle:

  ```bash
  git show phase-c/admin-dashboard:src/components/ui/AgeGate.tsx > src/components/ui/AgeGate.tsx
  git show phase-c/admin-dashboard:src/components/ui/AgeGateClient.tsx > src/components/ui/AgeGateClient.tsx
  ```

  Then update `AgeGateClient.tsx`:

  - Modal container: `bg-surface-container/95 backdrop-blur-md` (instead of `bg-ink/95`)
  - Eyebrow: `text-label-caps text-secondary` ("A QUICK CHECK")
  - Headline: `font-display text-headline-md text-on-surface`
  - Sub-copy: `text-body-md text-on-surface-variant`
  - Primary button: import the new `Button` component, variant `primary`
  - Secondary "No, take me away" link: `Button` variant `ghost`
  - Keep the focus trap, scroll lock, ESC-no-dismiss behavior

- [ ] **Step 3:** Verify the existing R1-2 stub `AgeGate.tsx` is now replaced by the real implementation (the import in `app/layout.tsx` is unchanged).

- [ ] **Step 4:** Commit:
  ```bash
  git add src/lib/legal src/components/ui/AgeGate.tsx src/components/ui/AgeGateClient.tsx
  git commit -m "feat(legal): 21+ age gate restyled to Stitch dark/oak palette"
  ```

---

# Phase R4 — Public routes

## Task R4-1: Home — `/`

**Files:** `app/page.tsx` (replace the R1-2 stub), `src/components/ui/HeroSection.tsx` (new — composable hero block).

- [ ] **Step 1:** Create `HeroSection.tsx` — full-bleed dark hero. Props: `kicker`, `headline`, `subhead`, `primaryCta`, `secondaryCta`, `backgroundImage?`. If `backgroundImage` is not supplied, render a radial-gradient placeholder centered on `surface-container-low` blending into `surface`. The hero takes ~80vh on desktop, 60vh on mobile.

- [ ] **Step 2:** Replace `app/page.tsx` with the real home page:

  ```tsx
  import { TopNav } from "@/components/ui/TopNav";
  import { Footer } from "@/components/ui/Footer";
  import { HeroSection } from "@/components/ui/HeroSection";
  import { ProductGrid } from "@/components/ui/ProductGrid"; // will land in R4-3
  import { SectionHeading } from "@/components/ui/SectionHeading";
  import { Container } from "@/components/ui/Container";
  import { GoogleMap } from "@/components/ui/GoogleMap"; // simple iframe wrapper (small component)
  import { buildMetadata } from "@/lib/seo/metadata";
  import { getFeaturedProducts } from "@/lib/db/products";
  import hero from "@/content/hero.json";
  import store from "@/content/store.json";

  export const metadata = buildMetadata({ path: "/" });
  export const revalidate = 3600;

  export default async function HomePage() {
    const featured = await getFeaturedProducts();
    return (
      <>
        <TopNav />
        <main className="bg-surface text-on-surface">
          <HeroSection {...hero} />

          <section className="py-section-sm md:py-section">
            <Container>
              <SectionHeading
                eyebrow={hero.featuredSection.eyebrow}
                headline={hero.featuredSection.headline}
                subhead={hero.featuredSection.subhead}
              />
              <div className="mt-12">
                <ProductGrid products={featured.slice(0, 3)} />
              </div>
            </Container>
          </section>

          <section className="bg-surface-container-low py-section-sm md:py-section">
            <Container>
              <div className="mx-auto max-w-prose text-center">
                <p className="text-label-caps text-secondary">{hero.heritageSection.eyebrow}</p>
                <h2 className="mt-3 font-display text-headline-md md:text-display-lg-mobile">
                  {hero.heritageSection.headline}
                </h2>
                <p className="mt-6 text-body-lg text-on-surface-variant">
                  {hero.heritageSection.body}
                </p>
              </div>
            </Container>
          </section>

          <section className="py-section-sm md:py-section">
            <Container>
              <SectionHeading
                eyebrow={hero.visitSection.eyebrow}
                headline={hero.visitSection.headline}
              />
              <div className="mt-12 grid gap-12 md:grid-cols-2">
                <div className="rounded bg-surface-container p-8">
                  <p className="text-body-md text-on-surface">
                    {store.addressLine1}
                    <br />
                    {store.city}, {store.state} {store.zip}
                    <br />
                    <a href={`tel:${store.phoneTel}`} className="text-secondary hover:underline">
                      {store.phone}
                    </a>
                  </p>
                  <dl className="mt-6 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-body-md">
                    {store.hours.map((h) => (
                      <div key={h.days} className="contents">
                        <dt className="text-on-surface">{h.days}</dt>
                        <dd className="text-on-surface-variant">
                          {h.open} – {h.close}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <GoogleMap />
              </div>
            </Container>
          </section>
        </main>
        <Footer />
      </>
    );
  }
  ```

- [ ] **Step 3:** Create `src/components/ui/GoogleMap.tsx` — minimal iframe wrapper reading `store.mapEmbedUrl`, `title`, `loading="lazy"`, `referrerPolicy="no-referrer-when-downgrade"`.

- [ ] **Step 4:** `npm run build` should succeed (ProductGrid will be in R4-3 — until then stub it as a `<div>` containing each product's name + price; iterate when R4-3 lands). Actually: implement `ProductCard` + `ProductGrid` here in R4-1 since the home needs them too — see R4-3 step 1 below for the canonical implementation. Or write a minimal version for home use and refine in R4-3.

  **Simpler approach:** combine R4-1 and R4-3's `ProductCard`/`ProductGrid` into one commit:

  - Create `src/components/ui/ProductCard.tsx` (Stitch-style: borderless on `surface-container` with bottle image centered, name centered Caslon below, region in `label-caps text-on-surface-variant`, price oak underneath).
  - Create `src/components/ui/ProductGrid.tsx` (responsive 2-col mobile, 3-col tablet, 3-col desktop; empty-state message).
  - Then proceed.

- [ ] **Step 5:** Commit:
  ```bash
  git add app/page.tsx src/components/ui/HeroSection.tsx src/components/ui/GoogleMap.tsx src/components/ui/ProductCard.tsx src/components/ui/ProductGrid.tsx
  git commit -m "feat: home page with hero, featured, heritage, visit sections"
  ```

---

## Task R4-2: Visit, Heritage, Privacy, Terms

**Files:** `app/visit/page.tsx`, `app/heritage/page.tsx`, `app/privacy/page.tsx`, `app/terms/page.tsx`.

Restyle Phase A's content pages with the new tokens. Each page: TopNav (with `tone="light"` semantics not needed since the entire site is dark now), a Container with an editorial layout (eyebrow + Caslon headline + body paragraphs), and Footer.

- [ ] **Step 1:** `app/visit/page.tsx` — eyebrow "VISIT US", Caslon headline "Find us in Naugatuck.", two-column with the address card + Google Maps iframe (reuse from R4-1).

- [ ] **Step 2:** `app/heritage/page.tsx` — eyebrow "OUR STORY", Caslon headline "A small cellar in Naugatuck.", three editorial paragraphs (carry over Phase A's about copy).

- [ ] **Step 3:** `app/privacy/page.tsx` and `app/terms/page.tsx` — carry over Phase A's text verbatim, restyled (Caslon h1, Hanken body, oak `tel:` link).

- [ ] **Step 4:** Each page has its own `buildMetadata` call with the correct `path`.

- [ ] **Step 5:** Verify build + commit:
  ```bash
  git add app/visit app/heritage app/privacy app/terms
  git commit -m "feat: static content routes (visit, heritage, privacy, terms)"
  ```

---

## Task R4-3: `/collections` — filter rail + product grid

**Files:** `app/collections/page.tsx`, `app/collections/FilterRail.client.tsx`, `src/components/ui/FilterCheckbox.tsx`, `src/components/ui/Pagination.tsx`.

- [ ] **Step 1:** `FilterCheckbox.tsx` — Stitch-style: a checkbox with `peer` + custom-styled box (`appearance-none w-4 h-4 border border-outline rounded-sm` with `peer-checked:bg-secondary peer-checked:border-secondary` and a Material-Symbols `check` icon via mask), label in `text-body-md text-on-surface`, count badge `text-body-md text-on-surface-variant` right-aligned.

- [ ] **Step 2:** `FilterRail.client.tsx` (client component) — owns filter state synced to URL via `useRouter`/`useSearchParams`. Three groups: Category, Region (or Vintage if `category=WINE`), Price (slider OR buckets — buckets are simpler, use `Under $30 / $30–$60 / $60–$120 / $120+`). "Clear all" link at the top.

  Pass the available regions and category counts as props from the server page (the server computes them from `getAllAvailableProducts()` and aggregates).

- [ ] **Step 3:** `Pagination.tsx` — numbered buttons with ellipsis. Reads current page from URL `?page=N`, exposes prev/next + numbered links. Use `<Link>` from `next/link` so clicks preserve other URL params.

- [ ] **Step 4:** `app/collections/page.tsx`:

  ```tsx
  import { Container } from "@/components/ui/Container";
  import { TopNav } from "@/components/ui/TopNav";
  import { Footer } from "@/components/ui/Footer";
  import { ProductGrid } from "@/components/ui/ProductGrid";
  import { Pagination } from "@/components/ui/Pagination";
  import { Select } from "@/components/ui/Select";
  import { FilterRail } from "./FilterRail.client";
  import { getAllAvailableProducts } from "@/lib/db/products";
  import { buildMetadata } from "@/lib/seo/metadata";

  export const metadata = buildMetadata({
    title: "Curated Collections",
    description: "Thirty bottles, hand-picked. Wine, spirits, and beer.",
    path: "/collections",
  });
  export const revalidate = 3600;

  const PAGE_SIZE = 12;

  export default async function CollectionsPage({
    searchParams,
  }: {
    searchParams: Promise<{
      category?: string;
      region?: string;
      priceMin?: string;
      priceMax?: string;
      sort?: string;
      page?: string;
    }>;
  }) {
    const sp = await searchParams;
    const filter = {
      category:
        sp.category === "WINE" || sp.category === "SPIRIT" || sp.category === "BEER"
          ? sp.category
          : undefined,
      region: sp.region,
      minPriceCents: sp.priceMin ? Number(sp.priceMin) : undefined,
      maxPriceCents: sp.priceMax ? Number(sp.priceMax) : undefined,
    };
    const all = await getAllAvailableProducts(filter);
    const page = Math.max(1, Number(sp.page) || 1);
    const offset = (page - 1) * PAGE_SIZE;
    const paged = all.slice(offset, offset + PAGE_SIZE);
    const totalPages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));

    // Compute counts for the rail
    const allUnfiltered = await getAllAvailableProducts();
    const categoryCounts = allUnfiltered.reduce<Record<string, number>>((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + 1;
      return acc;
    }, {});
    const regionCounts = allUnfiltered.reduce<Record<string, number>>((acc, p) => {
      if (p.region) acc[p.region] = (acc[p.region] || 0) + 1;
      return acc;
    }, {});

    return (
      <>
        <TopNav />
        <main className="bg-surface py-section-sm md:py-section">
          <Container>
            <div className="grid gap-12 md:grid-cols-[260px_1fr]">
              <aside>
                <FilterRail categoryCounts={categoryCounts} regionCounts={regionCounts} />
              </aside>
              <div>
                <div className="flex items-center justify-between">
                  <h1 className="font-display text-headline-md">Curated Collections</h1>
                  {/* Sort select goes here — wire to ?sort= */}
                </div>
                <p className="mt-2 text-body-md text-on-surface-variant">
                  Explore our selection of exceptionally aged spirits and hand-picked bottles.
                </p>
                <div className="mt-12">
                  <ProductGrid products={paged} />
                </div>
                <div className="mt-12 flex justify-center">
                  <Pagination currentPage={page} totalPages={totalPages} />
                </div>
              </div>
            </div>
          </Container>
        </main>
        <Footer />
      </>
    );
  }
  ```

- [ ] **Step 5:** Commit:
  ```bash
  git add app/collections src/components/ui/FilterCheckbox.tsx src/components/ui/Pagination.tsx
  git commit -m "feat(collections): filter rail + product grid + pagination"
  ```

---

## Task R4-4: `/c/[slug]` — product detail with tasting profile

**Files:** `app/c/[slug]/page.tsx`, `app/c/[slug]/AddToCollectionButton.client.tsx`.

The detail page layout mirrors the Stitch design: two-column on desktop, image left + details right. The "Add to Collection" button is a client component because it touches `sessionStorage`.

- [ ] **Step 1:** Create `AddToCollectionButton.client.tsx`:

  ```tsx
  "use client";

  import { useRouter } from "next/navigation";
  import { Button } from "@/components/ui/Button";
  import { setCart } from "@/lib/cart/store"; // lands in R5-1

  interface Props {
    slug: string;
    name: string;
    heroPhoto: string;
    priceDollars: string;
  }
  export function AddToCollectionButton({ slug, name, heroPhoto, priceDollars }: Props) {
    const router = useRouter();
    function add() {
      setCart({ slug, name, heroPhoto, priceDollars, qty: 1 });
      router.push("/reserve");
    }
    return (
      <Button onClick={add} variant="primary">
        Add to Collection
      </Button>
    );
  }
  ```

  The `setCart` import will fail until R5-1 lands. Either:

  - (a) Reorder so R5-1 lands before R4-4, OR
  - (b) Temporarily inline the sessionStorage call here and refactor later.

  **Choose (a) — implement R5-1 first so R4-4's button works cleanly. Move R5-1 inline here as a prerequisite step.**

- [ ] **Step 2 (R5-1 prerequisite):** Create `src/lib/cart/store.ts`:

  ```ts
  "use client";

  export interface CartItem {
    slug: string;
    name: string;
    heroPhoto: string;
    priceDollars: string;
    qty: number;
  }
  const KEY = "vws.cart";

  export function getCart(): CartItem | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = sessionStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as CartItem) : null;
    } catch {
      return null;
    }
  }
  export function setCart(item: CartItem): void {
    if (typeof window === "undefined") return;
    sessionStorage.setItem(KEY, JSON.stringify(item));
    window.dispatchEvent(new Event("vws:cart-changed"));
  }
  export function clearCart(): void {
    if (typeof window === "undefined") return;
    sessionStorage.removeItem(KEY);
    window.dispatchEvent(new Event("vws:cart-changed"));
  }
  ```

- [ ] **Step 3:** Create `app/c/[slug]/page.tsx`:

  ```tsx
  import { notFound } from "next/navigation";
  import Image from "next/image";
  import Link from "next/link";
  import { TopNav } from "@/components/ui/TopNav";
  import { Footer } from "@/components/ui/Footer";
  import { Container } from "@/components/ui/Container";
  import { Chip } from "@/components/ui/Chip";
  import { PriceTag } from "@/components/ui/PriceTag";
  import { AddToCollectionButton } from "./AddToCollectionButton.client";
  import { getProductBySlug, getProductSlugs } from "@/lib/db/products";
  import { buildMetadata } from "@/lib/seo/metadata";

  export const revalidate = 3600;
  export const dynamicParams = true;

  export async function generateStaticParams() {
    const slugs = await getProductSlugs();
    return slugs.map((slug) => ({ slug }));
  }

  export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const p = await getProductBySlug(slug);
    if (!p) return buildMetadata({ title: "Not found", path: `/c/${slug}` });
    return buildMetadata({
      title: p.name,
      description: p.story,
      path: `/c/${slug}`,
      ogImage: p.heroPhoto,
    });
  }

  export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const p = await getProductBySlug(slug);
    if (!p) notFound();

    const eyebrow = p.subcategory ?? p.category;
    const tastingProfile =
      p.tastingNose || p.tastingPalate || p.tastingFinish
        ? { Nose: p.tastingNose, Palate: p.tastingPalate, Finish: p.tastingFinish }
        : null;

    return (
      <>
        <TopNav />
        <main className="bg-surface py-section-sm md:py-section">
          <Container>
            <Link
              href="/collections"
              className="text-label-caps text-on-surface-variant hover:text-secondary"
            >
              ← Back to collections
            </Link>
            <div className="mt-8 grid gap-12 md:grid-cols-2 md:items-start">
              <div className="relative aspect-[3/4] overflow-hidden rounded bg-surface-container">
                <Image
                  src={p.heroPhoto}
                  alt={p.name}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-contain p-12"
                  priority
                />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  {p.featured && <Chip variant="oak-outline">LIMITED EDITION</Chip>}
                  <span className="text-label-caps uppercase text-on-surface-variant">
                    {eyebrow}
                    {p.vintage ? ` · ${p.vintage}` : ""}
                  </span>
                </div>
                <h1 className="mt-6 font-display text-display-lg-mobile !leading-[1.1] md:!text-[48px] md:text-headline-md">
                  {p.name}
                </h1>
                <p className="mt-6 text-body-md text-on-surface-variant">{p.story}</p>
                <div className="mt-6">
                  <PriceTag priceDollars={p.priceDollars} volumeMl={p.volumeMl} />
                </div>

                {tastingProfile ? (
                  <div className="mt-10 border-t border-outline-variant pt-8">
                    <h2 className="text-label-caps text-secondary">Tasting Profile</h2>
                    <dl className="mt-4 space-y-3 text-body-md">
                      {Object.entries(tastingProfile).map(([k, v]) =>
                        v ? (
                          <div key={k} className="grid grid-cols-[max-content_1fr] gap-x-6">
                            <dt className="pt-0.5 text-label-caps text-on-surface-variant">{k}</dt>
                            <dd>{v}</dd>
                          </div>
                        ) : null,
                      )}
                    </dl>
                  </div>
                ) : (
                  p.notes.length > 0 && (
                    <div className="mt-10 border-t border-outline-variant pt-8">
                      <h2 className="text-label-caps text-secondary">Notes</h2>
                      <p className="mt-2 text-body-md">{p.notes.join(" · ")}</p>
                    </div>
                  )
                )}

                <div className="mt-12">
                  <AddToCollectionButton
                    slug={p.slug}
                    name={p.name}
                    heroPhoto={p.heroPhoto}
                    priceDollars={p.priceDollars}
                  />
                </div>
              </div>
            </div>
          </Container>
        </main>
        <Footer />
      </>
    );
  }
  ```

- [ ] **Step 4:** Commit:
  ```bash
  git add app/c src/lib/cart/store.ts
  git commit -m "feat(product-detail): /c/[slug] with tasting profile + add-to-collection"
  ```

---

# Phase R5 — Reserve funnel + Admin + tests + tag

## Task R5-1: Reserve funnel — 3 steps + API + confirmation

**Files:**

- `app/reserve/page.tsx` — step 1 (contact)
- `app/reserve/pickup/page.tsx` — step 2
- `app/reserve/review/page.tsx` — step 3
- `app/reserve/confirm/[id]/page.tsx`
- `app/reserve/Layout.client.tsx` — minimal shared header (just the wordmark)
- `app/api/reservations/route.ts` — POST handler
- `src/components/ui/ReserveStepper.client.tsx` — step indicator + draft state persistence

**Strategy:** The funnel persists draft state in `sessionStorage` under `vws.reserve.draft`. Each step reads + writes. The "Confirm reservation" submit on step 3 calls the API and on success routes to the confirmation page (clearing both `vws.cart` and `vws.reserve.draft`).

- [ ] **Step 1:** Create `app/reserve/Layout.client.tsx` — a small client component used in each step's page to render a centered Caslon wordmark + a `ReserveStepper` showing 1/2/3 active.

- [ ] **Step 2:** Implement the draft store next to the cart store. Append to `src/lib/cart/store.ts`:

  ```ts
  export interface ReserveDraft {
    customerName?: string;
    email?: string;
    phone?: string;
    pickupWindow?: "today-evening" | "tomorrow" | "this-weekend";
    notes?: string;
  }
  const DRAFT_KEY = "vws.reserve.draft";
  export function getDraft(): ReserveDraft {
    /* JSON.parse w/ try-catch */
  }
  export function setDraft(patch: ReserveDraft): void {
    /* shallow-merge + write */
  }
  export function clearDraft(): void {
    /* sessionStorage.removeItem */
  }
  ```

- [ ] **Step 3:** Build the three step pages. Each step is a client component (because of `sessionStorage` + react-hook-form):

  - Step 1 (`/reserve/page.tsx`): Contact form (name, email, phone). Right-rail order summary reads `getCart()` on mount; if no cart item, render a "Pick a bottle first" CTA back to `/collections`. Continue → `/reserve/pickup`.
  - Step 2 (`/reserve/pickup/page.tsx`): SegmentedControl for `pickupWindow` + textarea for `notes`. Back / Continue.
  - Step 3 (`/reserve/review/page.tsx`): Renders a read-only summary of cart + draft. Each section has an "Edit" link to its step. Submit POSTs to `/api/reservations`.

- [ ] **Step 4:** Build `/reserve/confirm/[id]/page.tsx` — server-rendered with `getReservationById`. Caslon headline "Your bottle is held." + summary + store address card.

- [ ] **Step 5:** Build `/api/reservations/route.ts` — copy verbatim from Phase B Task 4. The payload schema, dedupe logic, and email-fire-and-forget all carry over unchanged.

- [ ] **Step 6:** Verify build succeeds and manually walk the flow with `npm run dev`:

  - Add a product to cart from `/c/[slug]`.
  - Go through `/reserve` → `/reserve/pickup` → `/reserve/review`.
  - Submit; confirm `/reserve/confirm/[id]` renders with correct data.

- [ ] **Step 7:** Commit:
  ```bash
  git add app/reserve app/api/reservations src/components/ui/ReserveStepper.client.tsx src/lib/cart/store.ts
  git commit -m "feat(reserve): 3-step funnel + POST /api/reservations + confirmation"
  ```

---

## Task R5-2: Admin auth + middleware + login pages (restyled)

Carry over Phase C Tasks 1–4 (auth deps, config, middleware, login pages) with the new dark palette + Caslon headlines.

**Files:** `src/lib/auth/*`, `src/lib/db/admin-users.ts`, `app/api/auth/[...nextauth]/route.ts`, `middleware.ts`, `app/admin/(auth)/login/page.tsx`, `app/admin/(auth)/login/check-email/page.tsx`.

- [ ] **Step 1:** Install Auth.js + nodemailer:

  ```bash
  npm install next-auth@5.0.0-beta.25 nodemailer@^6.10
  npm install --save-dev @types/nodemailer@^6.4
  ```

- [ ] **Step 2:** Carry over `src/lib/auth/*` and `app/api/auth/[...nextauth]/route.ts` and `middleware.ts` from `phase-c/admin-dashboard` verbatim:

  ```bash
  mkdir -p src/lib/auth
  for f in config.ts auth.ts session.ts magic-link-email.ts types.d.ts; do
    git show phase-c/admin-dashboard:src/lib/auth/$f > src/lib/auth/$f
  done
  mkdir -p app/api/auth/'[...nextauth]'
  git show phase-c/admin-dashboard:app/api/auth/'[...nextauth]'/route.ts > app/api/auth/'[...nextauth]'/route.ts
  git show phase-c/admin-dashboard:middleware.ts > middleware.ts
  ```

  (`admin-users.ts` already landed in R2-2.)

- [ ] **Step 3:** Build the two login pages in the restyled palette. Use route groups so the (auth) pages bypass the (dashboard) layout's `requireAdminSession`:

  - `app/admin/(auth)/login/page.tsx` — Caslon "Sign in." + UnderlineInput for email + oak "Email me a sign-in link" button. Server action calls `signIn("nodemailer", ...)`.
  - `app/admin/(auth)/login/check-email/page.tsx` — Caslon "A link is on its way." + sub-copy.

- [ ] **Step 4:** Add admin allow-list + AUTH_SECRET to `.env.local`:

  ```bash
  echo "AUTH_SECRET=\"$(openssl rand -base64 32)\"" >> .env.local
  echo "AUTH_URL=\"http://localhost:3000\"" >> .env.local
  echo "ADMIN_ALLOWED_EMAILS=\"snktcodes@gmail.com\"" >> .env.local
  ```

  And seed the admin row:

  ```bash
  SEED_ADMIN_EMAIL="snktcodes@gmail.com" npx tsx --env-file=.env.local prisma/seed.ts
  ```

- [ ] **Step 5:** Verify build and commit:
  ```bash
  git add package.json package-lock.json src/lib/auth app/api/auth middleware.ts app/admin
  git commit -m "feat(admin): Auth.js v5 magic-link + restyled login pages"
  ```

---

## Task R5-3: Admin dashboard — list + detail + status workflow (restyled)

Carry over Phase C Tasks 5–8 (data layer extensions already done in R2-2; restyle the UI).

**Files:**

- `app/admin/(dashboard)/layout.tsx`
- `app/admin/(dashboard)/page.tsx`
- `app/admin/(dashboard)/r/[id]/page.tsx`
- `app/admin/actions.ts`
- `src/components/admin/AdminLayout.tsx`
- `src/components/admin/StatusBadge.tsx`
- `src/components/admin/StatusTabs.tsx`
- `src/components/admin/StatusControls.tsx`
- `src/components/admin/StaffNotesForm.tsx`

- [ ] **Step 1:** Build each component restyled to Material-3 tokens:

  - `AdminLayout.tsx` — top bar with brand "Valley Wine & Spirits · Admin" + email/role + sign-out. Surface: `surface-container` for the bar, `surface` for the body.
  - `StatusBadge.tsx` — small pill with color per status: PENDING `tertiary-container`, CONFIRMED `secondary-container`, PICKED_UP `surface-container-highest`, CANCELLED `error-container`, NO_SHOW `surface-container-low`.
  - `StatusTabs.tsx` — bordered nav with active state (underline in `secondary`).
  - `StatusControls.tsx` — four buttons (Confirm / Picked up / Cancel / No-show), current status disabled.
  - `StaffNotesForm.tsx` — textarea with underline style + oak save button.

- [ ] **Step 2:** `app/admin/(dashboard)/layout.tsx` and `app/admin/(dashboard)/page.tsx` — server-rendered, call `requireAdminSession()` in the layout. Reservation list with `StatusTabs` + an unstyled list of rows linking to `/admin/r/[id]`.

- [ ] **Step 3:** `app/admin/(dashboard)/r/[id]/page.tsx` — two-column: left "Reservation" `<dl>` with customer + bottle + pickup + notes; right "Move status" + `StatusControls`. Below: `StaffNotesForm`.

- [ ] **Step 4:** `app/admin/actions.ts` — carry over verbatim from Phase C Task 8 (`setStatusAction` + `saveStaffNoteAction`, both fire `revalidatePath` and `sendConfirmationEmail` on CONFIRMED).

- [ ] **Step 5:** Verify + commit:
  ```bash
  git add app/admin src/components/admin
  git commit -m "feat(admin): restyled dashboard — list, detail, status workflow, staff notes"
  ```

---

## Task R5-4: E2E suite + axe

Carry over Phase B Task 9 + Phase C Task 9 e2e specs, but update selectors/regex to match the new copy. The age gate, admin session cookie injection fixtures, and seed-admin fixture all carry over verbatim.

**Files:** Everything under `e2e/` plus `playwright.config.ts`.

- [ ] **Step 1:** Copy `playwright.config.ts` and the existing `e2e/_fixtures/*` verbatim from `phase-c`:

  ```bash
  git show phase-c/admin-dashboard:playwright.config.ts > playwright.config.ts
  mkdir -p e2e/_fixtures
  git show phase-c/admin-dashboard:e2e/_fixtures/admin-session.ts > e2e/_fixtures/admin-session.ts
  git show phase-c/admin-dashboard:e2e/_fixtures/seed-admin.ts > e2e/_fixtures/seed-admin.ts
  ```

- [ ] **Step 2:** Write the new spec files (mostly carry-overs with refreshed selectors):

  - `e2e/age-gate.spec.ts` — copy from Phase C; selectors target `role="dialog"` named "are you 21" which the restyled modal still produces.
  - `e2e/home.spec.ts` — new — asserts the hero headline + featured-section heading are visible.
  - `e2e/collections.spec.ts` — copy from Phase B with selector tweaks (`role="heading", name: /curated collections/i`).
  - `e2e/product-detail.spec.ts` — copy from Phase B; assert tasting profile renders for `castelletto-sangiovese-2019` if it has tasting fields, fallback Notes otherwise.
  - `e2e/reserve.spec.ts` — new — walks the 3-step funnel via UI clicks. Also keep the API-level dedupe test.
  - `e2e/admin-login.spec.ts`, `e2e/admin-list.spec.ts`, `e2e/admin-status.spec.ts`, `e2e/a11y-admin.spec.ts` — carry over from Phase C with copy tweaks.
  - `e2e/a11y.spec.ts` — extend with the new public routes: `/`, `/visit`, `/heritage`, `/privacy`, `/terms`, `/collections`, `/c/castelletto-sangiovese-2019`, `/reserve`.

- [ ] **Step 3:** Run:

  ```bash
  npx playwright test --project=chromium 2>&1 | tail -20
  ```

  Fix any axe violations the new pages surface. Common candidates: contrast on `text-on-surface-variant` against `surface-container-low`, missing labels on the SegmentedControl, etc.

- [ ] **Step 4:** Commit:
  ```bash
  git add e2e playwright.config.ts
  git commit -m "test(e2e): full suite — age gate, home, collections, detail, reserve, admin, axe"
  ```

---

## Task R5-5: Health check + Lighthouse CI + Vercel deploy + final smoke + tag

**Files:** `app/api/health/route.ts`, `lighthouserc.json`, `.github/workflows/ci.yml`, `vercel.json`.

- [ ] **Step 1:** Carry over all four files verbatim from `phase-c/admin-dashboard`:

  ```bash
  git show phase-c/admin-dashboard:app/api/health/route.ts > app/api/health/route.ts
  git show phase-c/admin-dashboard:lighthouserc.json > lighthouserc.json
  mkdir -p .github/workflows
  git show phase-c/admin-dashboard:.github/workflows/ci.yml > .github/workflows/ci.yml
  git show phase-c/admin-dashboard:vercel.json > vercel.json
  ```

- [ ] **Step 2:** Update `lighthouserc.json` URLs to the new routes:

  ```json
  "url": [
    "http://localhost:3000/",
    "http://localhost:3000/collections",
    "http://localhost:3000/visit"
  ]
  ```

- [ ] **Step 3:** Run the full gauntlet:

  ```bash
  npm run lint
  npm run typecheck
  npx vitest run                                      # ~10-14 unit tests
  npm run build
  npx playwright test --project=chromium 2>&1 | tail -10   # ~20-25 e2e tests
  ```

- [ ] **Step 4:** Tag:

  ```bash
  git tag -a redesign-v0.1 -m "Stitch redesign — Valley Wine & Spirits on dark Material-3 palette"
  ```

- [ ] **Step 5:** Commit any stragglers:
  ```bash
  git add app/api/health lighthouserc.json .github vercel.json
  git commit -m "ci: health check + LHCI + GitHub Actions + Vercel deploy config"
  ```

---

## Self-Review

**Spec coverage** (against `docs/superpowers/specs/2026-05-15-stitch-redesign-spec.md`):

- §1 Goals (1–7) — all covered: home (R4-1), collections (R4-3), product detail (R4-4), reservation funnel (R5-1), admin (R5-2 + R5-3), age gate (R3-3), local-SEO routes (R4-2), responsive grids (Tailwind config in R1-1).
- §2 Brand & visual — R1-1 (tokens), R1-2 (fonts).
- §3 Site architecture — R1-1 (stack), R5-1 (reserve routes), R5-2 (admin routes).
- §4 Four Stitch screens — Home R4-1, Collections R4-3, Product detail R4-4, Reserve funnel R5-1.
- §5 Module boundaries — locked by file map at top of this plan.
- §6 Data model — R1-3.
- §7 Reservation flow — R5-1.
- §8 Admin — R5-2 + R5-3.
- §9 Error handling — R5-1 (form errors), api/health (R5-5).
- §10 Observability — R1-2 (Sentry + Vercel Analytics).
- §11 Perf budget — R5-5 (Lighthouse CI).
- §12 Accessibility — R3-3 (age gate), R5-4 (axe).
- §13 Legal — R3-3 (age gate), R4-2 (privacy/terms).
- §14 Testing — R2-2 (unit), R5-4 (e2e).
- §15 Asset pipeline — R2-1 (placeholders).

**Placeholder scan:** No "TBD". The hero `SINCE 1942` year is a placeholder editable in `hero.json`. The 25 non-featured products lack structured tasting fields — that's documented as content backfill, not a code task.

**Type consistency:** `ProductView` adds three nullable tasting fields (R1-3 + R2-2 + R4-4). `CartItem` is the single cart shape (R4-4 + R5-1). `ReservationView` matches Phase C's shape with `staffNotes`.

**One known caveat:** Auth.js v5 beta.25's `MissingAdapter` workaround from Phase C carries over — `requireAdminSession` uses `getToken` directly. The pattern is proven; don't relitigate.

End of plan.
