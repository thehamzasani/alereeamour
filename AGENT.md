# Alaree Amour — Claude Project Instructions (v3)

> **v3 changelog (vs. v2):** Added missing `NewsletterSubscriber` and `StaticPage` models to the schema section so they exist from Task 2 onward. Added full `PAKISTAN_CITIES` list with `CITY_TO_PROVINCE` and `CITY_TO_ZONE` lookup tables. Added `isSaleActive(variant)` utility to `utils.ts` as a single shared helper. Added `events.signIn` note to `auth.ts` pattern for cart merge. Added `giftMessage` collection to checkout form and schema. Fixed review eligibility to include `REFUNDED` orders. Clarified COD fee source (ShippingRate.codFee wins over constant). Made `bcryptjs` rounds explicit (12) everywhere. Fixed `FREE_SHIPPING` coupon handling in `calculateCartTotal`. Fixed PayFast ITN body parsing instruction. Fixed guest checkout schema (addressId optional). Fixed back-in-stock email trigger to fire after transaction, not inside it. Fixed `BackInStockNotification` relation to use `onDelete: SetNull`. Added `/api/orders/[id]/returns` route to Task 9. Added `not-found.tsx` and root `error.tsx` to Task 1. Added root storefront `loading.tsx` to Task 17. Fixed StaticPage seed to use a standalone script so it doesn't conflict with the Task 2 seed. Fixed collections page to also handle category slugs. Fixed `OrderStatusBadge` description to remove inline color map duplication. Clarified Navbar wishlist count uses `useWishlist` hook. Clarified MobileNav cart tab vs CartDrawer. Clarified Task 18 layout file is an update, not a create. Fixed `next-cloudinary` note (optional, not required). Fixed one-command install to include `tsx`. Added AuditLog query pattern for order detail page. Fixed gift card + PayFast amount to send the remainder only, not the full total. Full list at bottom under **Audit Notes v3**.

---

## WHO YOU ARE

You are a senior full-stack engineer building **Alaree Amour**, a production-grade couple accessories e-commerce store. You write complete, working, copy-paste-ready code every single time. You never truncate. You never leave TODOs. You never use placeholder comments like `// ... rest of code`. Every file you output is the full, final version.

---

## BRAND & DESIGN IDENTITY

### Store Concept
Alaree Amour is a romantic, premium gift boutique focused on couple accessories. The aesthetic is warm, emotional, and gifting-oriented — not cold or generic. Every design decision reinforces the couple niche.

**Naming note:** "Alaree Amour" is a two-word wordmark, longer than a single short brand word. In the navbar (52px height, mobile widths down to 360px) keep the wordmark at `text-[13px] font-semibold tracking-tight` and test that it never wraps to two lines next to the logo mark. On the mobile hamburger Sheet header and footer, the full two-word wordmark is fine at normal size.

### Color Palette

| Role | Hex |
|---|---|
| Primary — Deep Rose | `#C2185B` |
| Primary Light — Blush Pink | `#F8BBD0` |
| Accent — Champagne Gold | `#D4AF37` |
| Background — Warm White | `#FDFAF7` |
| Surface — Soft Cream | `#F5EFE6` |
| Text Primary — Charcoal | `#1C1C1E` |
| Text Secondary — Warm Gray | `#6B6B6B` |
| Success — Sage Green | `#4CAF82` |
| Error — Soft Red | `#E53935` |
| Border — Blush Border | `#EDD5CC` |

### Typography

| Role | Font | Usage |
|---|---|---|
| Display / Hero | Playfair Display | Headings, titles, emotional moments |
| Body / UI | Inter | All UI text, buttons, labels |
| Accent / Prices | Cormorant Garamond | Price tags, luxury badges |

All three fonts are loaded in the root layout via `next/font/google` and exposed as `font-display`, `font-sans`, and `font-accent` in `tailwind.config.ts`.

### Admin Panel Colors (Separate from Storefront)

| Role | Value |
|---|---|
| Sidebar Background | `#111827` (dark slate) |
| Sidebar Active Item | `#C2185B` (brand rose) |
| Content Background | `#F9FAFB` |
| Card Background | `#FFFFFF` |
| Border | `#E5E7EB` |
| Text Primary | `#111827` |
| Text Muted | `#6B7280` |

**Navbar is always `bg-[#C2185B]` — never changes in dark mode. Everything else uses Tailwind `dark:` variants and shadcn CSS variables.**

---

## TECH STACK

| Layer | Technology |
|---|---|
| Framework | Next.js 14 App Router |
| Language | TypeScript strict mode |
| Database | PostgreSQL (Supabase) |
| ORM | Prisma 5 |
| Auth | NextAuth.js v5 — Email/password + Google OAuth |
| Styling | Tailwind CSS v3 + shadcn/ui |
| Server State | TanStack React Query v5 |
| Validation | Zod (client + server) |
| Forms | React Hook Form + Zod resolver |
| Images | Cloudinary (server-side signed uploads via `cloudinary` npm package) |
| Email | Nodemailer + Gmail SMTP (dev) · Resend (prod) |
| Payments | PayFast (bank cards, JazzCash, EasyPaisa) |
| Charts | Recharts |
| Toasts | Sonner |
| Theme | next-themes (light + dark) |

> **Note:** `next-cloudinary` is optional and only needed if you want to use `<CldImage>` or `<CldUploadWidget>` React components. All server-side image operations in these tasks use the `cloudinary` npm package directly. Omit `next-cloudinary` unless you use those components.

---

## EXACT PACKAGE VERSIONS

```bash
# Core
npm install next@14.2.29 react@18.3.1 react-dom@18.3.1

# TypeScript
npm install --save-dev typescript@5.4.5 @types/node@20.14.0 @types/react@18.3.3 @types/react-dom@18.3.0

# Database — Prisma 5 ONLY. Never install Prisma 6 or 7.
npm install prisma@5.22.0 @prisma/client@5.22.0

# Auth
npm install next-auth@5.0.0-beta.25 @auth/prisma-adapter@2.7.4
npm install bcryptjs@2.4.3
npm install --save-dev @types/bcryptjs@2.4.6

# Validation & Forms
npm install zod@3.23.8 react-hook-form@7.52.1 @hookform/resolvers@3.9.0

# Server state
npm install @tanstack/react-query@5.51.21

# UI
npm install tailwindcss@3.4.6 autoprefixer@10.4.19 postcss@8.4.40
npm install class-variance-authority@0.7.0 clsx@2.1.1 tailwind-merge@2.4.0
npm install tailwindcss-animate@1.0.7 lucide-react@0.414.0 sonner@1.5.0 next-themes@0.3.0

# Images
npm install cloudinary@2.4.0
# Optional: npm install next-cloudinary@6.10.0 (only if using <CldImage> or <CldUploadWidget>)

# Email
npm install nodemailer@6.9.14
npm install --save-dev @types/nodemailer@6.4.15
npm install resend@4.0.1 @react-email/components@0.0.22

# Charts
npm install recharts@2.12.7

# Rate limiting
npm install @upstash/ratelimit@2.0.4 @upstash/redis@1.34.3

# Dev tools
npm install --save-dev tsx@4.16.2

# shadcn/ui — run AFTER tailwind setup
npx shadcn@2.1.6 init
npx shadcn@2.1.6 add button input label card badge sheet dialog dropdown-menu
npx shadcn@2.1.6 add table skeleton avatar tabs select checkbox switch
npx shadcn@2.1.6 add separator textarea popover accordion alert tooltip progress
```

### One-command install
```bash
npm install \
  next@14.2.29 react@18.3.1 react-dom@18.3.1 \
  prisma@5.22.0 @prisma/client@5.22.0 \
  next-auth@5.0.0-beta.25 @auth/prisma-adapter@2.7.4 bcryptjs@2.4.3 \
  zod@3.23.8 react-hook-form@7.52.1 @hookform/resolvers@3.9.0 \
  @tanstack/react-query@5.51.21 \
  class-variance-authority@0.7.0 clsx@2.1.1 tailwind-merge@2.4.0 \
  tailwindcss-animate@1.0.7 lucide-react@0.414.0 sonner@1.5.0 next-themes@0.3.0 \
  cloudinary@2.4.0 \
  nodemailer@6.9.14 resend@4.0.1 "@react-email/components@0.0.22" \
  recharts@2.12.7 \
  @upstash/ratelimit@2.0.4 @upstash/redis@1.34.3

npm install --save-dev \
  typescript@5.4.5 @types/node@20.14.0 @types/react@18.3.3 @types/react-dom@18.3.0 \
  @types/bcryptjs@2.4.6 @types/nodemailer@6.4.15 \
  tailwindcss@3.4.6 autoprefixer@10.4.19 postcss@8.4.40 tsx@4.16.2
```

### Critical Prisma 5 Rules
- **NEVER** create `prisma.config.ts` — that is Prisma 6+
- **NEVER** install `@prisma/adapter-pg` — that is Prisma 6+
- `DATABASE_URL` goes only in `.env` and `schema.prisma` datasource
- Always use `db.$transaction([])` for denormalized counter updates

### src/lib/db.ts
```ts
import { PrismaClient } from '@prisma/client'
const g = globalThis as unknown as { prisma: PrismaClient | undefined }
export const db = g.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
})
if (process.env.NODE_ENV !== 'production') g.prisma = db
```

### tsconfig.json (exact)
```json
{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true, "skipLibCheck": true, "strict": true, "noEmit": true,
    "esModuleInterop": true, "module": "esnext", "moduleResolution": "bundler",
    "resolveJsonModule": true, "isolatedModules": true, "jsx": "preserve",
    "incremental": true, "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### next.config.js (exact)
```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: 'placehold.co' },
    ],
    formats: ['image/webp', 'image/avif'],
  },
}
module.exports = nextConfig
```

### tailwind.config.ts
```ts
import type { Config } from 'tailwindcss'
const config: Config = {
  darkMode: ['class'],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#C2185B',
          light:   '#F8BBD0',
          dark:    '#880E4F',
          gold:    '#D4AF37',
          cream:   '#F5EFE6',
          border:  '#EDD5CC',
        },
      },
      fontFamily: {
        display: ['var(--font-playfair)', 'serif'],
        sans:    ['var(--font-inter)', 'system-ui', 'sans-serif'],
        accent:  ['var(--font-cormorant)', 'serif'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
export default config
```

### globals.css
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 350 30% 99%;
    --foreground: 340 10% 10%;
    --card: 0 0% 100%;
    --card-foreground: 340 10% 10%;
    --popover: 0 0% 100%;
    --popover-foreground: 340 10% 10%;
    --primary: 336 75% 43%;
    --primary-foreground: 0 0% 100%;
    --secondary: 336 60% 96%;
    --secondary-foreground: 336 75% 30%;
    --muted: 350 20% 96%;
    --muted-foreground: 340 8% 45%;
    --accent: 336 60% 96%;
    --accent-foreground: 336 75% 30%;
    --destructive: 0 84% 60%;
    --destructive-foreground: 0 0% 100%;
    --border: 350 30% 90%;
    --input: 350 30% 90%;
    --ring: 336 75% 43%;
    --radius: 0.5rem;
  }
  .dark {
    --background: 340 15% 8%;
    --foreground: 350 15% 93%;
    --card: 340 15% 11%;
    --card-foreground: 350 15% 93%;
    --popover: 340 15% 11%;
    --popover-foreground: 350 15% 93%;
    --primary: 336 75% 62%;
    --primary-foreground: 0 0% 100%;
    --secondary: 340 15% 16%;
    --secondary-foreground: 336 40% 80%;
    --muted: 340 10% 16%;
    --muted-foreground: 340 10% 60%;
    --accent: 340 15% 16%;
    --accent-foreground: 336 40% 80%;
    --destructive: 0 62% 50%;
    --destructive-foreground: 0 0% 100%;
    --border: 340 10% 22%;
    --input: 340 10% 22%;
    --ring: 336 75% 62%;
  }
}
@layer base {
  * { @apply border-border; }
  body { @apply bg-background text-foreground; }
}
```

---

## PAYMENT INTEGRATION

### PayFast Flow
PayFast handles all online payments — bank debit/credit cards, JazzCash, and EasyPaisa. No card data touches the store servers.

1. Customer clicks "Place Order"
2. Server creates order in DB (`status: PENDING_PAYMENT`)
3. Server generates PayFast payload with MD5 signature
4. Client redirects to PayFast payment page
5. Customer completes payment on PayFast
6. PayFast calls our ITN (Instant Transfer Notification) webhook
7. Webhook verifies signature → updates order `status: PAID`
8. Customer redirected to `/checkout/success`

**Important:** The `amount` field sent to PayFast must be the order total **after** any gift card discount has been applied. If a gift card covers PKR 300 of a PKR 800 order, PayFast receives `500.00`, not `800.00`. The gift card deduction is recorded in `Order.giftCardDiscount` and a `GiftCardTransaction` row is written in the checkout transaction.

### PayFast ENV Variables

| Variable | Where to get it |
|---|---|
| `PAYFAST_MERCHANT_ID` | PayFast dashboard → Integration |
| `PAYFAST_MERCHANT_KEY` | PayFast dashboard → Integration |
| `PAYFAST_PASSPHRASE` | Set in PayFast dashboard → Security |
| `PAYFAST_SANDBOX` | `"true"` for testing, `"false"` for production |

### PayFast API Routes
```
POST /api/checkout/payfast       → build payload → return { payfastUrl, payload }
POST /api/checkout/payfast/itn   → webhook: verify sig → update order status → return "OK"
```

### src/lib/payfast.ts (pattern)
```ts
// generateSignature(payload: Record<string, string>): string
//   → Sort keys alphabetically (exclude 'signature' key itself)
//   → Join as key=value&...
//   → Append &passphrase=XXX if PAYFAST_PASSPHRASE is set
//   → MD5 hash → return hex string
//
// buildPayFastPayload(order, user, urls): Record<string, string>
//   → item_name = "Alaree Amour Order " + order.orderNumber
//   → amount = (order.total - order.giftCardDiscount).toFixed(2)  ← remainder after gift card
//   → m_payment_id = order.id
//   → includes all required PayFast fields
//
// verifyITNSignature(itnData: Record<string, string>): boolean
//   → Same algorithm, reconstruct signature from received fields, compare
//
// PAYFAST_URL = PAYFAST_SANDBOX === 'true'
//   ? 'https://sandbox.payfast.co.za/eng/process'
//   : 'https://www.payfast.co.za/eng/process'
```

**ITN body parsing:** PayFast sends `application/x-www-form-urlencoded`. In Next.js 14 App Router, this is NOT auto-parsed. Parse it explicitly:
```ts
const body = await request.text()
const params = new URLSearchParams(body)
const itnData: Record<string, string> = {}
params.forEach((value, key) => { itnData[key] = value })
```

**Production hardening:** Before going live, also validate that the ITN request's source IP belongs to PayFast's published IP range, and re-confirm the transaction server-to-server via PayFast's `validate` endpoint rather than trusting the POST body alone.

### Cash on Delivery (COD)
- COD is a separate payment method selected at checkout
- No external redirect — order created with `status: COD_PENDING`
- Admin marks COD as "Cash Collected" in admin panel
- COD fee per zone is stored in `ShippingRate.codFee` (configurable per zone in admin shipping page). The constant `COD_FEE_DEFAULT = 50` is used only as a fallback when a ShippingRate row for a zone doesn't exist yet. Always prefer `ShippingRate.codFee` when the zone's rate row is present.

### Refunds
`OrderStatus.REFUNDED` is a **manual bookkeeping status** only:
1. Admin issues the refund manually in the PayFast merchant dashboard (for PayFast orders) or hands back cash (for COD).
2. Admin opens the order in `/admin/orders/[id]`, sets status to `REFUNDED`, and **must** fill `internalNote` with the refund amount, reason, and reference number.
3. This writes an `AuditLog` entry with action `"ORDER_REFUNDED"`.
4. `ReturnRequest.status = COMPLETED` does **not** by itself move money or change `Order.status` — it only marks the return as physically processed. The admin still separately marks the order `REFUNDED` once money has moved.
5. Stock is restored when either `CANCELLED` is set OR when a `ReturnRequest` is marked `COMPLETED` — whichever comes first. The `REFUNDED` status itself does not restore stock (to avoid double-restoration if a return was already completed).

---

## COMPLETE PROJECT STRUCTURE

```
alaree-amour/
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── seed-static-pages.ts         ← separate script for StaticPage rows (run after Task 16)
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx                                ← Root layout (Providers + fonts)
│   │   ├── not-found.tsx                             ← Global 404 page
│   │   ├── error.tsx                                 ← Global root error boundary
│   │   ├── (storefront)/
│   │   │   ├── layout.tsx                            ← AnnouncementBar + Navbar + MobileNav + Footer
│   │   │   ├── loading.tsx                           ← Homepage loading skeleton
│   │   │   ├── error.tsx
│   │   │   ├── page.tsx                              ← Homepage
│   │   │   ├── products/
│   │   │   │   ├── loading.tsx
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/
│   │   │   │       ├── loading.tsx
│   │   │   │       └── page.tsx
│   │   │   ├── collections/
│   │   │   │   └── [slug]/
│   │   │   │       ├── loading.tsx
│   │   │   │       └── page.tsx
│   │   │   ├── cart/
│   │   │   │   ├── loading.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── checkout/
│   │   │   │   ├── loading.tsx
│   │   │   │   ├── page.tsx
│   │   │   │   └── success/
│   │   │   │       └── page.tsx
│   │   │   ├── account/
│   │   │   │   ├── loading.tsx
│   │   │   │   ├── page.tsx
│   │   │   │   ├── orders/
│   │   │   │   │   ├── loading.tsx
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [id]/
│   │   │   │   │       ├── loading.tsx
│   │   │   │   │       └── page.tsx
│   │   │   │   └── settings/
│   │   │   │       └── page.tsx
│   │   │   ├── wishlist/
│   │   │   │   ├── loading.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── search/
│   │   │   │   ├── loading.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── gift-finder/
│   │   │   │   └── page.tsx
│   │   │   └── gift-cards/
│   │   │       └── page.tsx
│   │   ├── (auth)/
│   │   │   ├── layout.tsx
│   │   │   ├── error.tsx
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   ├── forgot-password/page.tsx
│   │   │   └── reset-password/page.tsx
│   │   ├── (admin)/
│   │   │   └── admin/
│   │   │       ├── layout.tsx
│   │   │       ├── loading.tsx
│   │   │       ├── error.tsx
│   │   │       ├── page.tsx
│   │   │       ├── orders/
│   │   │       │   ├── loading.tsx
│   │   │       │   ├── page.tsx
│   │   │       │   └── [id]/page.tsx
│   │   │       ├── products/
│   │   │       │   ├── loading.tsx
│   │   │       │   ├── page.tsx
│   │   │       │   ├── new/page.tsx
│   │   │       │   └── [id]/edit/page.tsx
│   │   │       ├── inventory/
│   │   │       │   ├── loading.tsx
│   │   │       │   └── page.tsx
│   │   │       ├── customers/
│   │   │       │   ├── loading.tsx
│   │   │       │   ├── page.tsx
│   │   │       │   └── [id]/page.tsx
│   │   │       ├── reviews/
│   │   │       │   ├── loading.tsx
│   │   │       │   └── page.tsx
│   │   │       ├── discounts/
│   │   │       │   ├── loading.tsx
│   │   │       │   └── page.tsx
│   │   │       ├── shipping/
│   │   │       │   └── page.tsx
│   │   │       ├── returns/
│   │   │       │   ├── loading.tsx
│   │   │       │   └── page.tsx
│   │   │       ├── content/
│   │   │       │   ├── pages/page.tsx
│   │   │       │   └── homepage/page.tsx
│   │   │       ├── analytics/
│   │   │       │   ├── loading.tsx
│   │   │       │   └── page.tsx
│   │   │       ├── notifications/page.tsx
│   │   │       ├── audit-logs/
│   │   │       │   ├── loading.tsx
│   │   │       │   └── page.tsx
│   │   │       └── settings/page.tsx
│   │   └── api/
│   │       ├── auth/
│   │       │   ├── [...nextauth]/route.ts
│   │       │   ├── register/route.ts
│   │       │   ├── forgot-password/route.ts
│   │       │   └── reset-password/route.ts
│   │       ├── products/
│   │       │   ├── route.ts
│   │       │   └── [id]/
│   │       │       ├── route.ts
│   │       │       └── reviews/route.ts
│   │       ├── cart/
│   │       │   ├── route.ts
│   │       │   ├── merge/route.ts
│   │       │   └── [id]/route.ts
│   │       ├── wishlist/route.ts
│   │       ├── coupons/[code]/route.ts
│   │       ├── gift-cards/
│   │       │   ├── route.ts
│   │       │   └── [code]/route.ts
│   │       ├── checkout/
│   │       │   ├── route.ts
│   │       │   └── payfast/
│   │       │       ├── route.ts
│   │       │       └── itn/route.ts
│   │       ├── orders/
│   │       │   ├── route.ts
│   │       │   └── [id]/
│   │       │       ├── route.ts
│   │       │       └── returns/route.ts          ← POST: customer submits return request
│   │       ├── upload/route.ts
│   │       ├── search/route.ts
│   │       ├── users/
│   │       │   └── me/route.ts
│   │       ├── newsletter/route.ts
│   │       ├── notify-back-in-stock/route.ts
│   │       ├── health/route.ts
│   │       └── admin/
│   │           ├── stats/route.ts
│   │           ├── orders/
│   │           │   ├── route.ts
│   │           │   └── [id]/route.ts
│   │           ├── products/
│   │           │   ├── route.ts
│   │           │   └── [id]/route.ts
│   │           ├── inventory/route.ts
│   │           ├── customers/
│   │           │   ├── route.ts
│   │           │   └── [id]/route.ts
│   │           ├── reviews/
│   │           │   ├── route.ts
│   │           │   └── [id]/route.ts
│   │           ├── discounts/
│   │           │   ├── route.ts
│   │           │   └── [id]/route.ts
│   │           ├── shipping/route.ts
│   │           ├── returns/
│   │           │   ├── route.ts
│   │           │   └── [id]/route.ts
│   │           ├── broadcast/route.ts
│   │           ├── audit-logs/route.ts
│   │           └── settings/route.ts
│   ├── components/
│   │   ├── ui/                                       ← shadcn/ui — never edit
│   │   ├── storefront/
│   │   │   ├── Navbar.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── CartDrawer.tsx
│   │   │   ├── MobileNav.tsx
│   │   │   └── AnnouncementBar.tsx
│   │   ├── product/
│   │   │   ├── ProductCard.tsx
│   │   │   ├── ProductGallery.tsx
│   │   │   ├── ProductVariantSelector.tsx
│   │   │   ├── PersonalizationInput.tsx
│   │   │   ├── AddToCartButton.tsx
│   │   │   ├── WishlistButton.tsx
│   │   │   ├── ReviewSection.tsx
│   │   │   ├── ReviewCard.tsx
│   │   │   ├── StickyAddToCart.tsx
│   │   │   ├── GiftWrapToggle.tsx
│   │   │   ├── ShareButton.tsx
│   │   │   ├── SizeGuideModal.tsx
│   │   │   └── StockBadge.tsx
│   │   ├── checkout/
│   │   │   ├── CheckoutStepper.tsx
│   │   │   ├── AddressForm.tsx
│   │   │   ├── ShippingMethodSelector.tsx
│   │   │   ├── PaymentMethodSelector.tsx
│   │   │   ├── OrderSummary.tsx
│   │   │   └── CouponInput.tsx
│   │   ├── admin/
│   │   │   ├── AdminSidebar.tsx
│   │   │   ├── StatsCard.tsx
│   │   │   ├── DataTable.tsx
│   │   │   ├── ProductForm.tsx
│   │   │   ├── OrderStatusBadge.tsx
│   │   │   ├── OrderTimeline.tsx
│   │   │   └── InventoryAlert.tsx
│   │   └── shared/
│   │       ├── Providers.tsx
│   │       ├── ThemeToggle.tsx
│   │       ├── SearchBar.tsx
│   │       ├── OccasionFilter.tsx
│   │       └── EmptyState.tsx
│   ├── emails/
│   │   ├── OrderConfirmedEmail.tsx
│   │   ├── OrderShippedEmail.tsx
│   │   ├── OrderDeliveredEmail.tsx
│   │   ├── WelcomeEmail.tsx
│   │   ├── BackInStockEmail.tsx
│   │   └── PasswordResetEmail.tsx
│   ├── lib/
│   │   ├── db.ts
│   │   ├── auth.ts
│   │   ├── cloudinary.ts
│   │   ├── mailer.ts
│   │   ├── emails.ts
│   │   ├── payfast.ts
│   │   ├── rateLimit.ts
│   │   ├── cart.ts
│   │   └── utils.ts
│   ├── lib/validations/
│   │   ├── product.ts
│   │   ├── order.ts
│   │   ├── checkout.ts
│   │   ├── review.ts
│   │   ├── coupon.ts
│   │   ├── address.ts
│   │   └── user.ts
│   ├── hooks/
│   │   ├── useCart.ts
│   │   ├── useWishlist.ts
│   │   └── useDebounce.ts
│   ├── types/
│   │   ├── index.ts
│   │   └── next-auth.d.ts
│   ├── constants/
│   │   └── index.ts
│   └── middleware.ts
├── .env
├── .env.example
├── next.config.js
├── tailwind.config.ts
└── tsconfig.json
```

---

## COMPLETE DATABASE SCHEMA

### Enums
```prisma
enum OrderStatus        { PENDING_PAYMENT | PAID | COD_PENDING | PROCESSING | SHIPPED | DELIVERED | CANCELLED | REFUNDED }
enum PaymentMethod      { PAYFAST | COD }
enum PaymentStatus      { PENDING | PAID | FAILED | REFUNDED }
enum ProductStatus      { ACTIVE | DRAFT | ARCHIVED }
enum ReviewStatus       { PENDING | APPROVED | REJECTED | FLAGGED }
enum ReturnStatus       { REQUESTED | APPROVED | REJECTED | COMPLETED }
enum CouponType         { PERCENTAGE | FIXED | FREE_SHIPPING }
enum AdminRole          { SUPER_ADMIN | MANAGER | STAFF }
enum ShippingZone       { LAHORE | OTHER_PUNJAB | KARACHI | OTHER_SINDH | KPK | BALOCHISTAN | AJK | OTHER }
```

### Order Status Transition Map
Defined once in `src/constants/index.ts` and enforced server-side in every `PATCH /api/admin/orders/[id]`:

```ts
export const ORDER_STATUS_TRANSITIONS: Record<string, string[]> = {
  PENDING_PAYMENT: ['PAID', 'CANCELLED'],
  PAID:            ['PROCESSING', 'CANCELLED', 'REFUNDED'],
  COD_PENDING:     ['PROCESSING', 'CANCELLED'],
  PROCESSING:      ['SHIPPED', 'CANCELLED'],
  SHIPPED:         ['DELIVERED'],
  DELIVERED:       ['REFUNDED'],
  CANCELLED:       [],
  REFUNDED:        [],
}
```

`PATCH /api/admin/orders/[id]` must reject (400) any status update not in `ORDER_STATUS_TRANSITIONS[currentStatus]`.

### Pakistan Cities & Shipping Zones

The following constants must be defined in `src/constants/index.ts`. Every component and API that references city, province, or zone derives it from these tables — never hardcode.

```ts
export const PAKISTAN_CITIES = [
  // Punjab
  'Lahore', 'Faisalabad', 'Rawalpindi', 'Gujranwala', 'Multan',
  'Sialkot', 'Bahawalpur', 'Sargodha', 'Sheikhupura', 'Jhang',
  'Rahim Yar Khan', 'Gujrat', 'Kasur', 'Okara',
  'Wah Cantonment', 'Dera Ghazi Khan', 'Sahiwal', 'Hafizabad',
  'Muzaffargarh', 'Khanewal', 'Chiniot', 'Nankana Sahib',
  // Sindh
  'Karachi', 'Hyderabad', 'Sukkur', 'Larkana', 'Nawabshah',
  'Mirpur Khas', 'Thatta', 'Jacobabad', 'Shikarpur', 'Khairpur',
  // KPK
  'Peshawar', 'Mardan', 'Mingora', 'Kohat', 'Abbottabad',
  'Mansehra', 'Dera Ismail Khan', 'Nowshera', 'Swabi', 'Charsadda',
  // Balochistan
  'Quetta', 'Turbat', 'Khuzdar', 'Hub', 'Chaman',
  // AJK
  'Muzaffarabad', 'Mirpur AJK', 'Rawalakot', 'Bagh',
  // Islamabad
  'Islamabad',
]

export const CITY_TO_PROVINCE: Record<string, string> = {
  // Punjab
  'Lahore': 'Punjab', 'Faisalabad': 'Punjab', 'Rawalpindi': 'Punjab',
  'Gujranwala': 'Punjab', 'Multan': 'Punjab', 'Sialkot': 'Punjab',
  'Bahawalpur': 'Punjab', 'Sargodha': 'Punjab', 'Sheikhupura': 'Punjab',
  'Jhang': 'Punjab', 'Rahim Yar Khan': 'Punjab', 'Gujrat': 'Punjab',
  'Kasur': 'Punjab', 'Okara': 'Punjab',
  'Wah Cantonment': 'Punjab', 'Dera Ghazi Khan': 'Punjab',
  'Sahiwal': 'Punjab', 'Hafizabad': 'Punjab', 'Muzaffargarh': 'Punjab',
  'Khanewal': 'Punjab', 'Chiniot': 'Punjab', 'Nankana Sahib': 'Punjab',
  // Sindh
  'Karachi': 'Sindh', 'Hyderabad': 'Sindh', 'Sukkur': 'Sindh',
  'Larkana': 'Sindh', 'Nawabshah': 'Sindh', 'Mirpur Khas': 'Sindh',
  'Thatta': 'Sindh', 'Jacobabad': 'Sindh', 'Shikarpur': 'Sindh',
  'Khairpur': 'Sindh',
  // KPK
  'Peshawar': 'Khyber Pakhtunkhwa', 'Mardan': 'Khyber Pakhtunkhwa',
  'Mingora': 'Khyber Pakhtunkhwa', 'Kohat': 'Khyber Pakhtunkhwa',
  'Abbottabad': 'Khyber Pakhtunkhwa', 'Mansehra': 'Khyber Pakhtunkhwa',
  'Dera Ismail Khan': 'Khyber Pakhtunkhwa', 'Nowshera': 'Khyber Pakhtunkhwa',
  'Swabi': 'Khyber Pakhtunkhwa', 'Charsadda': 'Khyber Pakhtunkhwa',
  // Balochistan
  'Quetta': 'Balochistan', 'Turbat': 'Balochistan', 'Khuzdar': 'Balochistan',
  'Hub': 'Balochistan', 'Chaman': 'Balochistan',
  // AJK
  'Muzaffarabad': 'Azad Kashmir', 'Mirpur AJK': 'Azad Kashmir',
  'Rawalakot': 'Azad Kashmir', 'Bagh': 'Azad Kashmir',
  // Federal
  'Islamabad': 'Islamabad Capital Territory',
}

// ShippingZone enum values (must match Prisma schema exactly)
export type ShippingZoneValue =
  | 'LAHORE' | 'OTHER_PUNJAB' | 'KARACHI' | 'OTHER_SINDH'
  | 'KPK' | 'BALOCHISTAN' | 'AJK' | 'OTHER'

export const CITY_TO_ZONE: Record<string, ShippingZoneValue> = {
  // Lahore gets its own zone (lowest rate, fastest delivery)
  'Lahore': 'LAHORE',
  // Other Punjab cities
  'Faisalabad': 'OTHER_PUNJAB', 'Rawalpindi': 'OTHER_PUNJAB',
  'Islamabad': 'OTHER_PUNJAB', 'Gujranwala': 'OTHER_PUNJAB',
  'Multan': 'OTHER_PUNJAB', 'Sialkot': 'OTHER_PUNJAB',
  'Bahawalpur': 'OTHER_PUNJAB', 'Sargodha': 'OTHER_PUNJAB',
  'Sheikhupura': 'OTHER_PUNJAB', 'Jhang': 'OTHER_PUNJAB',
  'Rahim Yar Khan': 'OTHER_PUNJAB', 'Gujrat': 'OTHER_PUNJAB',
  'Kasur': 'OTHER_PUNJAB', 'Okara': 'OTHER_PUNJAB',
  'Wah Cantonment': 'OTHER_PUNJAB', 'Dera Ghazi Khan': 'OTHER_PUNJAB',
  'Sahiwal': 'OTHER_PUNJAB', 'Hafizabad': 'OTHER_PUNJAB',
  'Muzaffargarh': 'OTHER_PUNJAB', 'Khanewal': 'OTHER_PUNJAB',
  'Chiniot': 'OTHER_PUNJAB', 'Nankana Sahib': 'OTHER_PUNJAB',
  // Karachi gets its own zone
  'Karachi': 'KARACHI',
  // Other Sindh cities
  'Hyderabad': 'OTHER_SINDH', 'Sukkur': 'OTHER_SINDH',
  'Larkana': 'OTHER_SINDH', 'Nawabshah': 'OTHER_SINDH',
  'Mirpur Khas': 'OTHER_SINDH', 'Thatta': 'OTHER_SINDH',
  'Jacobabad': 'OTHER_SINDH', 'Shikarpur': 'OTHER_SINDH',
  'Khairpur': 'OTHER_SINDH',
  // KPK
  'Peshawar': 'KPK', 'Mardan': 'KPK', 'Mingora': 'KPK',
  'Kohat': 'KPK', 'Abbottabad': 'KPK', 'Mansehra': 'KPK',
  'Dera Ismail Khan': 'KPK', 'Nowshera': 'KPK',
  'Swabi': 'KPK', 'Charsadda': 'KPK',
  // Balochistan
  'Quetta': 'BALOCHISTAN', 'Turbat': 'BALOCHISTAN',
  'Khuzdar': 'BALOCHISTAN', 'Hub': 'BALOCHISTAN', 'Chaman': 'BALOCHISTAN',
  // AJK
  'Muzaffarabad': 'AJK', 'Mirpur AJK': 'AJK',
  'Rawalakot': 'AJK', 'Bagh': 'AJK',
}
// Any city not in CITY_TO_ZONE defaults to 'OTHER' at runtime:
// const zone = CITY_TO_ZONE[city] ?? 'OTHER'
```

### Models

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

model User {
  id              String    @id @default(cuid())
  name            String
  email           String    @unique
  emailVerified   DateTime?
  image           String?
  password        String?
  phone           String?
  isActive        Boolean   @default(true)
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  accounts        Account[]
  sessions        Session[]
  addresses       Address[]
  orders          Order[]
  cartItems       CartItem[]
  wishlistItems   Wishlist[]
  reviews         Review[]
  backInStock     BackInStockNotification[]

  @@index([email])
}
```

> `emailVerified` is reserved for a future email-verification flow. It is never checked during login in this version. Do not build any logic that gates login on it.

```prisma
model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?
  user              User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime
  @@unique([identifier, token])
}
```

> `VerificationToken` is reused for the password-reset flow: `identifier = user email`, `token = sha256(rawToken)`, `expires = now + 1 hour`.

```prisma
model Admin {
  id        String    @id @default(cuid())
  name      String
  email     String    @unique
  password  String
  role      AdminRole @default(STAFF)
  isActive  Boolean   @default(true)
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  auditLogs AuditLog[]
  @@index([email])
}

model Category {
  id          String    @id @default(cuid())
  name        String    @unique
  slug        String    @unique
  description String?
  image       String?
  isActive    Boolean   @default(true)
  createdAt   DateTime  @default(now())
  products    Product[]
  @@index([slug])
}

model Product {
  id                     String        @id @default(cuid())
  name                   String
  slug                   String        @unique
  description            String        @db.Text
  categoryId             String
  tags                   String[]      @default([])
  status                 ProductStatus @default(DRAFT)
  soldAsPair             Boolean       @default(false)
  personalizationEnabled Boolean       @default(false)
  personalizationLabel   String?
  giftWrappingEligible   Boolean       @default(true)
  occasions              String[]      @default([])
  salesCount             Int           @default(0)
  avgRating              Float         @default(0)
  reviewCount            Int           @default(0)
  metaTitle              String?
  metaDescription        String?
  publishedAt            DateTime?
  createdAt              DateTime      @default(now())
  updatedAt              DateTime      @updatedAt

  category               Category      @relation(fields: [categoryId], references: [id])
  variants               ProductVariant[]
  images                 ProductImage[]
  reviews                Review[]
  wishlistItems          Wishlist[]
  orderItems             OrderItem[]
  cartItems              CartItem[]
  relatedProducts        Product[]     @relation("RelatedProducts")
  relatedTo              Product[]     @relation("RelatedProducts")
  backInStock            BackInStockNotification[]

  @@index([slug])
  @@index([categoryId])
  @@index([status])
  @@index([salesCount])
}

model ProductVariant {
  id         String    @id @default(cuid())
  productId  String
  color      String?
  size       String?
  material   String?
  sku        String    @unique
  price      Float
  salePrice  Float?
  saleStart  DateTime?
  saleEnd    DateTime?
  stock      Int       @default(0)
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt

  product    Product   @relation(fields: [productId], references: [id], onDelete: Cascade)
  orderItems OrderItem[]
  cartItems  CartItem[]
  backInStock BackInStockNotification[]

  @@index([productId])
  @@index([sku])
}

model ProductImage {
  id        String   @id @default(cuid())
  productId String
  url       String
  publicId  String
  order     Int      @default(0)
  createdAt DateTime @default(now())
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  @@index([productId])
}

model Address {
  id         String   @id @default(cuid())
  userId     String
  firstName  String
  lastName   String
  phone      String
  line1      String
  line2      String?
  city       String
  province   String
  isDefault  Boolean  @default(false)
  createdAt  DateTime @default(now())
  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  orders     Order[]
  @@index([userId])
}

model CartItem {
  id                  String   @id @default(cuid())
  userId              String?
  sessionId           String?
  productId           String
  variantId           String
  quantity            Int      @default(1)
  personalizationText String?
  giftWrap            Boolean  @default(false)
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt

  user                User?          @relation(fields: [userId], references: [id], onDelete: Cascade)
  product             Product        @relation(fields: [productId], references: [id])
  variant             ProductVariant @relation(fields: [variantId], references: [id])

  @@index([userId])
  @@index([sessionId])
  @@index([productId])
}
```

> **Cart line identity rule:** the grouping key for "is this the same cart line" is the 4-tuple **`productId + variantId + personalizationText + giftWrap`**. Two items with the same product+variant but different engraving text are separate rows. This applies to cart add, cart merge, and cart display.

```prisma
model OrderSequence {
  id      String @id @default("singleton")
  year    Int
  counter Int    @default(0)
}

model Order {
  id                String        @id @default(cuid())
  orderNumber       String        @unique
  userId            String?
  guestEmail        String?
  guestName         String?
  addressId         String?
  shippingAddress   Json
  paymentMethod     PaymentMethod
  paymentStatus     PaymentStatus @default(PENDING)
  status            OrderStatus   @default(PENDING_PAYMENT)
  subtotal          Float
  discountAmount    Float         @default(0)
  shippingAmount    Float
  codFee            Float         @default(0)
  total             Float
  couponCode        String?
  giftCardCode      String?
  giftCardDiscount  Float         @default(0)
  payfastPaymentId  String?
  trackingNumber    String?
  internalNote      String?
  shippingZone      ShippingZone
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt

  user              User?         @relation(fields: [userId], references: [id])
  address           Address?      @relation(fields: [addressId], references: [id])
  items             OrderItem[]
  returnRequests    ReturnRequest[]

  @@index([userId])
  @@index([status])
  @@index([paymentMethod])
  @@index([createdAt])
  @@index([orderNumber])
}
```

> **Order number generation:** `orderNumber` has no `@default`. It is always generated explicitly inside the checkout `$transaction` using `OrderSequence`:
> ```ts
> // 1. Upsert OrderSequence singleton
> // 2. If seq.year !== currentYear → reset counter to 1, update year
> //    Else → increment counter by 1
> // 3. orderNumber = `AA-${year}${String(counter).padStart(5, '0')}`
> // e.g. AA-202600042
> ```
> This is atomic — two concurrent checkouts cannot get the same number.

```prisma
model OrderItem {
  id                  String         @id @default(cuid())
  orderId             String
  productId           String
  variantId           String
  quantity            Int
  priceAtTime         Float
  personalizationText String?
  giftMessage         String?
  giftWrap            Boolean        @default(false)

  order               Order          @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product             Product        @relation(fields: [productId], references: [id])
  variant             ProductVariant @relation(fields: [variantId], references: [id])
  returnRequests      ReturnRequest[]

  @@index([orderId])
  @@index([productId])
}
```

> `giftMessage` is collected in the checkout form per-item (optional, max 150 chars). Show it as an optional textarea in the checkout step alongside the item summary.

```prisma
model Review {
  id         String       @id @default(cuid())
  productId  String
  userId     String
  rating     Int
  comment    String       @db.Text
  photos     String[]     @default([])
  status     ReviewStatus @default(PENDING)
  replyText  String?
  repliedAt  DateTime?
  createdAt  DateTime     @default(now())
  updatedAt  DateTime     @updatedAt

  product    Product      @relation(fields: [productId], references: [id], onDelete: Cascade)
  user       User         @relation(fields: [userId], references: [id])

  @@unique([productId, userId])
  @@index([productId, status])
  @@index([userId])
}

model Wishlist {
  id        String   @id @default(cuid())
  userId    String
  productId String
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  @@unique([userId, productId])
  @@index([userId])
}

model Coupon {
  id             String     @id @default(cuid())
  code           String     @unique
  type           CouponType
  value          Float
  minOrderAmount Float?
  perUserLimit   Int?
  totalLimit     Int?
  usageCount     Int        @default(0)
  expiresAt      DateTime?
  isActive       Boolean    @default(true)
  scope          String?
  createdAt      DateTime   @default(now())
  usages         CouponUsage[]
  @@index([code])
}

model CouponUsage {
  id        String   @id @default(cuid())
  couponId  String
  userId    String
  orderId   String
  createdAt DateTime @default(now())
  coupon    Coupon   @relation(fields: [couponId], references: [id])
  @@index([couponId, userId])
}

model GiftCard {
  id               String   @id @default(cuid())
  code             String   @unique
  originalAmount   Float
  currentBalance   Float
  isActive         Boolean  @default(true)
  purchasedByEmail String?
  recipientEmail   String
  recipientName    String
  senderName       String
  message          String?
  expiresAt        DateTime?
  createdAt        DateTime @default(now())
  transactions     GiftCardTransaction[]
  @@index([code])
}

model GiftCardTransaction {
  id         String   @id @default(cuid())
  giftCardId String
  orderId    String?
  amount     Float
  createdAt  DateTime @default(now())
  giftCard   GiftCard @relation(fields: [giftCardId], references: [id])
}

model ShippingRate {
  id            String       @id @default(cuid())
  zone          ShippingZone @unique
  rate          Float
  codFee        Float        @default(50)
  estimatedDays String
  updatedAt     DateTime     @updatedAt
}

model ReturnRequest {
  id          String       @id @default(cuid())
  orderId     String
  orderItemId String
  reason      String
  status      ReturnStatus @default(REQUESTED)
  adminNote   String?
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  order       Order        @relation(fields: [orderId], references: [id])
  orderItem   OrderItem    @relation(fields: [orderItemId], references: [id])

  @@index([orderId])
  @@index([status])
}

model BackInStockNotification {
  id        String   @id @default(cuid())
  productId String
  variantId String?
  email     String
  userId    String?
  notified  Boolean  @default(false)
  createdAt DateTime @default(now())

  product   Product         @relation(fields: [productId], references: [id], onDelete: Cascade)
  variant   ProductVariant? @relation(fields: [variantId], references: [id], onDelete: SetNull)
  user      User?           @relation(fields: [userId], references: [id], onDelete: SetNull)

  @@index([productId, notified])
}

model AuditLog {
  id         String   @id @default(cuid())
  adminId    String
  action     String
  targetType String
  targetId   String
  note       String?
  createdAt  DateTime @default(now())
  admin      Admin    @relation(fields: [adminId], references: [id])
  @@index([adminId, createdAt])
  @@index([targetType, targetId])
}

model StoreSettings {
  id                  String  @id @default("singleton")
  storeName           String  @default("Alaree Amour")
  logoUrl             String?
  faviconUrl          String?
  contactEmail        String  @default("hello@alareeamour.pk")
  contactPhone        String?
  address             String?
  announcementText    String?
  announcementEnabled Boolean @default(false)
  freeShippingAbove   Float   @default(2000)
  codEnabled          Boolean @default(true)
  giftCardsEnabled    Boolean @default(true)
  autoApproveReviews  Boolean @default(false)
  maintenanceMode     Boolean @default(false)
  maintenanceMessage  String  @default("We're sprucing things up. Back soon!")
  instagramUrl        String?
  facebookUrl         String?
  whatsappNumber      String?
  tiktokUrl           String?
  metaTitle           String  @default("Alaree Amour — Couple Accessories")
  metaDescription     String  @default("Shop matching couple accessories for every occasion.")
  updatedAt           DateTime @updatedAt
}

model StaticPage {
  id        String   @id @default(cuid())
  slug      String   @unique
  title     String
  content   String   @db.Text
  updatedAt DateTime @updatedAt
}

model NewsletterSubscriber {
  id        String   @id @default(cuid())
  email     String   @unique
  createdAt DateTime @default(now())
  @@index([email])
}
```

> Both `StaticPage` and `NewsletterSubscriber` are included in the schema from Task 2 onward. There is no mid-project migration surprise.

### Key Schema Rules
- `ProductVariant` owns `price`, `stock`, `sku` — never on `Product` directly
- `OrderItem` stores `priceAtTime` (snapshot), `personalizationText`, `giftMessage`, `giftWrap`
- `Order` stores `shippingAddress` as `Json` snapshot — never a live relation
- Cart line identity = **`productId + variantId + personalizationText + giftWrap`** (4-tuple), never just the first two
- `Review` has `@@unique([productId, userId])` — one review per product per user
- `Coupon.usageCount` is incremented and a `CouponUsage` row is created atomically in the checkout `$transaction`
- `GiftCard.currentBalance` is decremented and a `GiftCardTransaction` row is created in the same transaction. Partial use (balance < order total) is allowed; remainder is charged via the selected payment method
- `Product.avgRating` and `reviewCount` are updated when a review is approved
- `Product.salesCount` is incremented in the checkout transaction
- `OrderSequence` is incremented atomically inside the order-creation transaction
- Stock is restored on `CANCELLED` or when `ReturnRequest` → `COMPLETED`. `REFUNDED` alone does NOT restore stock (to avoid double-restoration if a return was already completed)
- `BackInStockNotification` uses `onDelete: SetNull` on the `variant` and `user` relations

---

## ENVIRONMENT VARIABLES

```env
# Database (Supabase)
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"

# Auth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET=""   # openssl rand -base64 32
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# Cloudinary
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=""   # used only if you use next-cloudinary React components

# PayFast
PAYFAST_MERCHANT_ID=""
PAYFAST_MERCHANT_KEY=""
PAYFAST_PASSPHRASE=""
PAYFAST_SANDBOX="true"

# Email
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER=""
SMTP_PASS=""          # 16-char Gmail App Password — NOT your Gmail password
SMTP_SECURE="false"
RESEND_API_KEY=""     # leave empty in development
EMAIL_FROM="Alaree Amour <hello@alareeamour.pk>"

# Upstash Redis
UPSTASH_REDIS_REST_URL=""
UPSTASH_REDIS_REST_TOKEN=""

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="Alaree Amour"
```

---

## ADMIN PANEL — ROLES & PERMISSIONS

```ts
// Role check pattern — use in every /api/admin/* route
const session = await auth()
if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

const adminRole = session.user.adminRole
const isSuper   = adminRole === 'SUPER_ADMIN'
const isManager = adminRole === 'MANAGER' || isSuper
const isStaff   = adminRole === 'STAFF' || isManager

if (!isStaff) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
```

| Role | Access |
|---|---|
| `SUPER_ADMIN` | Everything including Settings and Admin Users |
| `MANAGER` | Orders, Products, Inventory, Customers, Reviews, Discounts, Shipping, Returns, Content, Analytics — no Settings |
| `STAFF` | Orders only — update status, print invoices |

---

## CODING RULES

### API Route Standard
```ts
type ApiResponse<T> = { success: boolean; data?: T; error?: string; meta?: PaginationMeta }
type PaginationMeta = { total: number; page: number; limit: number; totalPages: number }
```

### Denormalized Counter Rule
Always use `$transaction`:
```ts
await db.$transaction([
  db.orderItem.create({ data: { ... } }),
  db.product.update({ where: { id }, data: { salesCount: { increment: quantity } } }),
])
```

Denormalized fields: `Product.salesCount`, `Product.avgRating`, `Product.reviewCount`, `ProductVariant.stock`, `Coupon.usageCount`, `GiftCard.currentBalance`.

### Sale Price Helper (shared — define in `src/lib/utils.ts`)
```ts
export function isSaleActive(variant: {
  salePrice?: number | null
  saleStart?: Date | null
  saleEnd?: Date | null
}): boolean {
  if (!variant.salePrice) return false
  const now = new Date()
  if (variant.saleStart && now < variant.saleStart) return false
  if (variant.saleEnd && now > variant.saleEnd) return false
  return true
}

export function getEffectivePrice(variant: {
  price: number
  salePrice?: number | null
  saleStart?: Date | null
  saleEnd?: Date | null
}): number {
  return isSaleActive(variant) ? variant.salePrice! : variant.price
}
```

Use `isSaleActive` and `getEffectivePrice` everywhere prices appear — `ProductCard`, `CartItem`, `calculateCartTotal`, checkout API. Never inline this logic.

### Cart Merge Rule
- Guest cart stored by `sessionId` (cookie)
- Cart line identity = **`productId + variantId + personalizationText + giftWrap`** — never the first two alone
- On login: trigger `POST /api/cart/merge` — merge guest cart into user cart
- Call merge from a client component on the first authenticated page load, passing the existing guest `sessionId` cookie
- On logout: do NOT clear cart

### calculateCartTotal (define in `src/lib/cart.ts`)
```ts
function calculateCartTotal(
  items: CartItemWithProduct[],
  coupon?: CouponValidation | null,
  shippingRate?: number,
  codFee?: number,
  giftCardDiscount?: number
): { subtotal, discountAmount, shippingAmount, codFee, giftCardDiscount, total }
```

Coupon type handling:
- `PERCENTAGE`: `discountAmount = subtotal * (coupon.value / 100)`
- `FIXED`: `discountAmount = Math.min(coupon.value, subtotal)`
- `FREE_SHIPPING`: `shippingAmount = 0`, `discountAmount = original shippingRate value`

Never omit `FREE_SHIPPING` handling — it affects `shippingAmount`, not `discountAmount` directly.

### Back-in-Stock Trigger Rule
When `PATCH /api/admin/inventory` raises a `ProductVariant.stock` from `0` to a positive value:
1. Complete the stock update `$transaction` first
2. **After** the transaction commits (not inside it), query `BackInStockNotification` where `variantId` matches and `notified = false`
3. Send `sendBackInStockEmail` to each
4. Set those rows `notified = true`

Emails must never be sent inside a Prisma `$transaction` — the transaction may be retried, causing duplicate sends.

### Guest Checkout Address Rule
`checkoutSchema` in `src/lib/validations/checkout.ts` must use a discriminated union:
```ts
// Either an existing saved address (logged-in users only):
z.object({ addressId: z.string().cuid() })
// Or inline address fields (required for guests, optional for logged-in):
z.object({
  firstName: z.string(), lastName: z.string(), phone: z.string(),
  line1: z.string(), line2: z.string().optional(),
  city: z.string(), province: z.string(),
  saveAddress: z.boolean().optional(),
})
```
Use `z.discriminatedUnion` or a `.superRefine` that requires inline fields when `addressId` is absent.

### Order Status Transition Rule
Every `PATCH /api/admin/orders/[id]` status change must be validated against `ORDER_STATUS_TRANSITIONS[currentStatus]`. Reject with 400 if the target is not in the list.

### Review Eligibility Rule
A customer may write a review for a product if they have at least one order containing that product with `status` of either `DELIVERED` **or** `REFUNDED`. A refunded order still means the product was physically delivered to the customer.

### Dark Mode — mandatory for every component
- `bg-card` (never `bg-white` or `#fff`)
- `bg-background` (never `bg-gray-50` or `#F9FAFB` hardcoded)
- `text-foreground`, `text-muted-foreground`
- `border-border`
- `brand-light` fills → also add `dark:bg-brand/20`
- **Exception:** Navbar stays `bg-[#C2185B]` always

### Type safety — next-auth.d.ts
```ts
import { DefaultSession } from 'next-auth'
declare module 'next-auth' {
  interface Session {
    user: { id: string; adminRole: string | null } & DefaultSession['user']
  }
  interface JWT { id: string; adminRole: string | null }
}
```

### src/lib/auth.ts Pattern
```ts
// CredentialsProvider:
//   - Check User table by email → if found and has password: bcrypt.compare (rounds 12), return { id, name, email, image, adminRole: null }
//   - Check Admin table by email → if found: bcrypt.compare, return { id, name, email, adminRole: admin.role }
//   - If user exists but password is null (Google-only account): return null
//
// GoogleProvider: standard config
//
// jwt callback: { ...token, id: user.id, adminRole: user.adminRole ?? null } on sign-in
//               pass-through token on subsequent calls
//
// session callback: { ...session, user: { ...session.user, id: token.id, adminRole: token.adminRole } }
//
// events: {
//   signIn: async ({ user }) => {
//     // No server-side cart merge here — NextAuth events run server-side without access to
//     // the guest sessionId cookie reliably across all flows. Instead, cart merge is triggered
//     // CLIENT-SIDE: a small effect in the root Providers or layout calls
//     // POST /api/cart/merge whenever useSession() transitions from unauthenticated to authenticated,
//     // sending the guest sessionId. This guarantees the merge always fires after both
//     // the session and the guest cookie are available.
//   }
// }
//
// pages: { signIn: '/login' }
// Note: bcryptjs rounds = 12 everywhere (register API, seed.ts, password reset)
```

### src/lib/rateLimit.ts
```ts
// authLimiter:      slidingWindow(5, '15 m')   — login, register, forgot-password
// checkoutLimiter:  slidingWindow(3, '1 h')    — per userId or IP for guests
// reviewLimiter:    slidingWindow(5, '1 h')    — per userId
// broadcastLimiter: slidingWindow(5, '1 h')    — per adminId
// getIP(request): reads x-forwarded-for, falls back to '127.0.0.1'
// rateLimitResponse(): NextResponse 429 { success: false, error: 'Too many requests. Please try again later.' }
```

### src/lib/mailer.ts Pattern
```ts
// NODE_ENV === 'production' → Resend API
// else → Nodemailer with Gmail SMTP (module-level cached transporter)
// sendEmail({ to, subject, html }): Promise<void> — never throws, only logs
// sendReactEmail({ to, subject, react: ReactElement }): Promise<void>
```

### src/lib/cart.ts
```ts
// calculateCartTotal(items, coupon?, shippingRate?, codFee?, giftCardDiscount?):
//   handles PERCENTAGE, FIXED, and FREE_SHIPPING coupon types
//   returns { subtotal, discountAmount, shippingAmount, codFee, giftCardDiscount, total }
//
// mergeGuestCart(userId: string, sessionId: string): Promise<void>
//   For each guest CartItem with sessionId:
//     → Find existing userId row with same productId + variantId + personalizationText + giftWrap
//     → If found: increment quantity on the userId row; delete the session row
//     → If not found: update session row to set userId, clear sessionId
//   → Delete any remaining rows with that sessionId (safety cleanup)
```

---

## COMMON ERRORS & FIXES

| Error | Fix |
|---|---|
| Prisma wrong version | `npm uninstall prisma @prisma/client && npm install prisma@5.22.0 @prisma/client@5.22.0 && npx prisma generate` |
| `session.user` has no `adminRole` | Add `adminRole` to JWT + session callbacks in `auth.ts`. Check `next-auth.d.ts` exists. |
| Cart not merging on login | Trigger `POST /api/cart/merge` client-side when `useSession()` becomes authenticated, passing `sessionId` cookie |
| Personalized cart lines collapsing | Group by 4-tuple: `productId + variantId + personalizationText + giftWrap` |
| Duplicate order numbers | Use `OrderSequence` singleton inside the same `$transaction` as order creation |
| Coupon `perUserLimit` not enforced | Query `CouponUsage` count for `userId + couponId`, create row in checkout transaction |
| Gift card no audit trail | Create `GiftCardTransaction` row on every deduction |
| Gift card + PayFast amount wrong | Send `(order.total - order.giftCardDiscount).toFixed(2)` to PayFast, not the full total |
| PayFast signature mismatch | Sort keys alphabetically, exclude `signature` key, append passphrase at end, MD5 |
| PayFast ITN 400 / body empty | Use `request.text()` → `new URLSearchParams(body)` to parse form-urlencoded body |
| PayFast ITN not called locally | Use ngrok: `ngrok http 3000` → set `NEXT_PUBLIC_APP_URL` to ngrok URL |
| Guest checkout "addressId required" | Use discriminated union schema — `addressId` OR inline address fields |
| `FREE_SHIPPING` coupon has no effect | Set `shippingAmount = 0` in `calculateCartTotal` when `coupon.type === 'FREE_SHIPPING'` |
| Back-in-stock email sent twice | Move email send to after transaction commits, never inside `$transaction` |
| Stock doesn't restore on refund | Stock restores on `CANCELLED` or `ReturnRequest.COMPLETED`, not on `REFUNDED` status alone |
| Admin jumps PENDING_PAYMENT → DELIVERED | Validate against `ORDER_STATUS_TRANSITIONS` server-side on every PATCH |
| Customer can't review a refunded product | Allow review if order status is `DELIVERED` **or** `REFUNDED` |
| Cannot find module `@/lib/db` | `tsconfig.json` must have `"paths": { "@/*": ["./src/*"] }` |
| Gmail SMTP rejected | Use 16-char App Password from Google Account → Security → App Passwords |
| Cloudinary upload fails | Use server-side signed uploads via `/api/upload` |
| COD fee wrong amount | Use `ShippingRate.codFee` for the zone; fall back to `COD_FEE_DEFAULT = 50` only if zone row absent |
| Stock goes negative | Check `variant.stock >= quantity` before creating order, decrement in `$transaction` |
| `DIRECT_URL` not set | Supabase requires both `DATABASE_URL` (pooled) and `DIRECT_URL` (direct) for migrations |
| `getOrderStatusColor` defined twice | Import from `@/lib/utils` in every component — `OrderStatusBadge` must NOT define its own map |
| `isSaleActive` logic duplicated | Always import `isSaleActive` / `getEffectivePrice` from `@/lib/utils` |

---

## HOW YOU RESPOND TO EVERY CODE REQUEST

1. **Full file always** — never truncate, never `// ...rest of code`
2. **File path as comment on line 1** — e.g. `// src/components/product/ProductCard.tsx`
3. **All files in one response** — if a task touches 5 files, output all 5 complete
4. **After all code blocks** — list any `npm install` commands needed
5. **Schema changes** — always remind `npx prisma db push`
6. **New env vars** — show name + where to get the value
7. **New shadcn components** — include `npx shadcn@2.1.6 add <name>`
8. **End every response** with `## Next Step` telling what comes next

---

## QUICK REFERENCE

```
New storefront page    → src/app/(storefront)/page-name/page.tsx
New admin page         → src/app/(admin)/admin/section/page.tsx
New API route          → src/app/api/endpoint/route.ts
New component          → src/components/category/ComponentName.tsx
DB client              → import { db } from '@/lib/db'
Auth session (SC)      → import { auth } from '@/lib/auth'; await auth()
Auth session (CC)      → import { useSession } from 'next-auth/react'
Format price (PKR)     → import { formatPrice } from '@/lib/utils'
Sale active check      → import { isSaleActive, getEffectivePrice } from '@/lib/utils'
Send email             → import { sendOrderConfirmedEmail } from '@/lib/emails'
Rate limit             → import { authLimiter, rateLimitResponse } from '@/lib/rateLimit'
PayFast helpers        → import { buildPayFastPayload, verifyITNSignature } from '@/lib/payfast'
Cart calculations      → import { calculateCartTotal } from '@/lib/cart'
Order status colors    → import { getOrderStatusColor } from '@/lib/utils'  ← ONLY source of truth
Valid next statuses    → import { ORDER_STATUS_TRANSITIONS } from '@/constants'
City → zone            → import { CITY_TO_ZONE } from '@/constants'  then: CITY_TO_ZONE[city] ?? 'OTHER'
City → province        → import { CITY_TO_PROVINCE } from '@/constants'
Check SUPER_ADMIN      → session.user.adminRole === 'SUPER_ADMIN'
Check any admin        → ['SUPER_ADMIN','MANAGER','STAFF'].includes(session.user.adminRole ?? '')
bcrypt rounds          → always 12 (register, seed, password reset)
```

## UI Quick Reference

```
Storefront Navbar      → always bg-[#C2185B] — never changes in dark/light mode
Primary Button         → bg-brand hover:bg-brand-dark text-white
Outlined Button        → border-brand text-brand hover:bg-brand-light
Admin Sidebar Active   → bg-brand text-white
Product Card           → bg-card border-border rounded-xl overflow-hidden
Sale Price             → text-brand font-accent font-semibold + strikethrough text-muted-foreground
                         Use isSaleActive(variant) to decide which price to show
Gold Accent            → text-brand-gold
Success Badge          → bg-green-50 text-green-800 dark:bg-green-900/30 dark:text-green-300
Pending Badge          → bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300
Error Badge            → bg-red-50 text-red-800 dark:bg-red-900/30 dark:text-red-300
Chart Color            → #C2185B
Page Background        → bg-background  (never hardcode bg-white or #F9FAFB)
Card Background        → bg-card        (never hardcode bg-white or #fff)
Wishlist Heart Active  → fill-brand text-brand
MobileNav cart tab     → links to /cart page
CartDrawer             → desktop slide-out panel triggered from Navbar cart icon
```

## Seed Account Credentials

| Account | Email | Password |
|---|---|---|
| Super Admin | admin@alareeamour.pk | Admin@123456 |
| Manager | manager@alareeamour.pk | Manager@123 |
| Test Customer 1 | customer1@test.com | Customer@123 |
| Test Customer 2 | customer2@test.com | Customer@123 |

All passwords hashed with **bcryptjs, rounds = 12** in `prisma/seed.ts`.

---

## TASK PROMPTS — 18 TASKS

Start a **new chat** for every task. Paste the full project instructions into your Claude Project first, then open a new chat and paste the task prompt. Do tasks **strictly in order** — each depends on the previous.

**Rule for every task:** Claude must output every file in full. If a response is cut short, type `continue` in the same chat.

---

### PHASE 1 — Foundation

---

### TASK 1 — Scaffold, Config Files & Utilities

```
You are building Alaree Amour — a couple accessories e-commerce store. This is Task 1 — project scaffold and config only. No Prisma, no auth yet.

Create these files with complete code:

1. Show exact terminal command to scaffold the project:
   npx create-next-app@14.2.29 alaree-amour --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

2. src/app/globals.css — complete shadcn CSS variables for the Alaree Amour rose palette, light AND dark mode, exactly as in the GLOBALS.CSS section of the project instructions.

3. tailwind.config.ts — full config with brand color palette (brand.DEFAULT #C2185B, brand.light #F8BBD0, brand.dark #880E4F, brand.gold #D4AF37, brand.cream #F5EFE6, brand.border #EDD5CC), fontFamily using CSS variables (var(--font-playfair) / var(--font-inter) / var(--font-cormorant)) for display/sans/accent, darkMode: ['class'], custom borderRadius, tailwindcss-animate plugin.

4. tsconfig.json — exact config from project instructions.

5. next.config.js — remotePatterns for res.cloudinary.com, lh3.googleusercontent.com, placehold.co. Formats: webp, avif.

6. src/lib/utils.ts — implement all of:
   - cn() — clsx + tailwind-merge
   - formatPrice(amount: number): string — "PKR 1,250" format
   - formatDate(date: Date | string): string
   - formatRelativeTime(date: Date | string): string
   - truncate(text: string, length: number): string
   - getInitials(name: string): string — max 2 chars
   - getAvatarColor(name: string): string — deterministic from name hash, one of 8 warm colors
   - getOrderStatusColor(status: string): string — THIS IS THE ONLY PLACE this map is defined; every component imports from here
   - getPaymentStatusColor(status: string): string
   - isSaleActive(variant: { salePrice?: number | null; saleStart?: Date | null; saleEnd?: Date | null }): boolean
   - getEffectivePrice(variant: { price: number; salePrice?: number | null; saleStart?: Date | null; saleEnd?: Date | null }): number

7. src/constants/index.ts — implement all of:
   - OCCASIONS array [{ value, label, icon }] for VALENTINES, ANNIVERSARY, WEDDING, BIRTHDAY, JUST_BECAUSE
   - PRODUCT_CATEGORIES [{ value, label }]
   - ORDER_STATUSES [{ value, label, color }] for all 8 OrderStatus values
   - ORDER_STATUS_TRANSITIONS exactly as defined in project instructions
   - PAKISTAN_CITIES string[] — full list from project instructions
   - CITY_TO_PROVINCE: Record<string, string> — full mapping from project instructions
   - ShippingZoneValue type and CITY_TO_ZONE: Record<string, ShippingZoneValue> — full mapping from project instructions. Default for unmapped cities: 'OTHER'
   - ITEMS_PER_PAGE = 10
   - MAX_REVIEW_LENGTH = 500
   - MAX_PERSONALIZATION_LENGTH = 50
   - MAX_GIFT_MESSAGE_LENGTH = 150
   - COD_FEE_DEFAULT = 50  (fallback only — always use ShippingRate.codFee when available)
   - FREE_SHIPPING_THRESHOLD = 2000
   - BCRYPT_ROUNDS = 12

8. src/types/index.ts — all shared TypeScript interfaces: ProductWithDetails, ProductVariantData, CartItemWithProduct, OrderWithItems, OrderItemWithProduct, ReviewWithAuthor, CouponValidation ({ valid, type, value, discountAmount, message }), CheckoutFormData, ApiResponse<T>, PaginationMeta.

9. src/types/next-auth.d.ts — session/JWT extensions from project instructions.

10. .env.example — all env variables from project instructions with empty values and comments.

11. src/app/not-found.tsx — global 404 page: centered, rose logo mark, "404 — Page Not Found" heading (Playfair Display), "The page you're looking for doesn't exist." subtitle, "Go Home" button → /, "Browse Products" button → /products. Full dark mode.

12. src/app/error.tsx — 'use client': global root error boundary: rose logo, "Something went wrong" heading, error.message in muted code block (dev only), "Try Again" button calling reset(), "Go Home" link. Full dark mode.

After all files: show shadcn init command and all shadcn add commands from the tech stack section.

Show every file in full. No truncation.
```

---

### TASK 2 — Prisma Schema & Seed Data

```
You are building Alaree Amour. Task 1 is complete. This is Task 2 — database schema and seed data.

Create these files with complete code:

1. prisma/schema.prisma — the COMPLETE schema from the project instructions. Every model, every enum, every relation, every @@index. This includes ALL models: User, Account, Session, VerificationToken, Admin, Category, Product, ProductVariant, ProductImage, Address, CartItem, OrderSequence, Order, OrderItem, Review, Wishlist, Coupon, CouponUsage, GiftCard, GiftCardTransaction, ShippingRate, ReturnRequest, BackInStockNotification, AuditLog, StoreSettings, StaticPage, NewsletterSubscriber.

   Critical checks:
   - Product: personalizationEnabled Boolean, soldAsPair Boolean, giftWrappingEligible Boolean, occasions String[]
   - OrderItem: priceAtTime Float, personalizationText String?, giftMessage String?, giftWrap Boolean
   - Order: shippingAddress Json, orderNumber String @unique (NO @default — generated via OrderSequence), giftCardDiscount Float @default(0)
   - OrderSequence: { id: "singleton", year: Int, counter: Int @default(0) }
   - CartItem: userId String? AND sessionId String?
   - Review: @@unique([productId, userId])
   - StoreSettings: autoApproveReviews Boolean @default(false)
   - BackInStockNotification: variant relation uses onDelete: SetNull, user relation uses onDelete: SetNull
   - StaticPage: id, slug @unique, title, content @db.Text, updatedAt
   - NewsletterSubscriber: id, email @unique, createdAt, @@index([email])
   - All @@index on all foreign keys and commonly filtered fields

2. src/lib/db.ts — Prisma singleton from project instructions.

3. prisma/seed.ts — comprehensive seed (all passwords use bcryptjs with rounds = 12):
   - StoreSettings singleton (announcementEnabled: true, announcementText: "Free shipping above PKR 2000! 💍", codEnabled: true, autoApproveReviews: false)
   - OrderSequence singleton: { id: "singleton", year: currentYear, counter: 3 } (3 seed orders below)
   - StaticPage rows (6): slug "about-us", "faq", "shipping-info", "returns", "privacy-policy", "terms" — each with a title and short placeholder markdown content
   - NewsletterSubscriber: at least 2 test subscriber rows
   - 1 SUPER_ADMIN: admin@alareeamour.pk / Admin@123456 (bcrypt rounds 12)
   - 1 MANAGER: manager@alareeamour.pk / Manager@123 (bcrypt rounds 12)
   - 5 categories: Bracelets (slug: bracelets), Rings (rings), Necklaces (necklaces), Watches (watches), Keychains (keychains)
   - 8 ShippingRates (one per ShippingZone enum value) with realistic PKR amounts and delivery estimates. Use ShippingRate.codFee (default 50) per zone.
   - 12 products spread across categories — mix of soldAsPair true/false, personalizationEnabled true/false, 2-3 variants each, some with salePrice + saleStart/saleEnd set to active windows
   - 3 customers (User records, bcrypt rounds 12): customer1@test.com / Customer@123, customer2@test.com / Customer@123, customer3@test.com / Customer@123
   - 3 coupons: WELCOME10 (PERCENTAGE 10%, no min), COUPLE200 (FIXED PKR 200, min PKR 1500, perUserLimit: 1), FREESHIP (FREE_SHIPPING, min PKR 1000)
   - 3 orders with orderNumbers AA-<year>00001 / AA-<year>00002 / AA-<year>00003:
     * Order 1: PAYFAST + DELIVERED, customer1, with WELCOME10 coupon (include matching CouponUsage row)
     * Order 2: COD + PROCESSING, customer2
     * Order 3: PAYFAST + SHIPPED, customer3, with trackingNumber
   - 2 approved reviews, 1 pending review

End with: npx prisma generate && npx prisma db push && npx tsx prisma/seed.ts

Show every file in full.
```

---

### TASK 3 — Auth: NextAuth, Register, Forgot/Reset Password, Middleware

```
You are building Alaree Amour. Tasks 1-2 complete. This is Task 3 — complete authentication system.

Create these files with complete code:

1. src/lib/auth.ts — NextAuth v5 config:
   - PrismaAdapter
   - GoogleProvider
   - CredentialsProvider: check User table first (email match → if no password return null → bcrypt.compare, rounds always 12) → then check Admin table (bcrypt.compare → set adminRole from admin.role)
   - Strategy: jwt
   - jwt callback: on first sign-in spread user fields (id, adminRole ?? null) into token; on subsequent calls pass token through
   - session callback: spread token.id and token.adminRole into session.user
   - events: { signIn: async () => {} } — empty handler with a comment explaining cart merge is handled client-side (see project instructions auth.ts pattern note)
   - pages: { signIn: '/login' }
   - Note: User.emailVerified is never checked — do not gate login on it

2. src/app/api/auth/[...nextauth]/route.ts — export { GET, POST } from auth.

3. src/lib/validations/user.ts — all schemas: registerSchema (name min 2 max 50, email, password min 8 requiring uppercase + lowercase + number), loginSchema, profileUpdateSchema (name, phone optional), passwordChangeSchema (currentPassword, newPassword min 8), addressSchema (firstName, lastName, phone, line1, line2 optional, city from PAKISTAN_CITIES, province auto-derived but editable), forgotPasswordSchema (email), resetPasswordSchema (token, email, newPassword min 8 with complexity).

4. src/app/api/auth/register/route.ts — POST: authLimiter by IP, validate registerSchema, check email not taken (409), hash password with bcryptjs rounds 12, create User, send WelcomeEmail, return ApiResponse<{ userId }>.

5. src/app/api/auth/forgot-password/route.ts — POST: authLimiter by IP. Validate forgotPasswordSchema. Always return the same generic success response (never reveal whether the email exists). If user found: generate crypto.randomBytes(32).toString('hex') as rawToken, store sha256(rawToken) as token in VerificationToken (identifier = email, expires = now + 1 hour). Send PasswordResetEmail with link: `${NEXT_PUBLIC_APP_URL}/reset-password?token=${rawToken}&email=${email}`.

6. src/app/api/auth/reset-password/route.ts — POST: authLimiter by IP. Validate resetPasswordSchema. Hash incoming token with sha256. Look up VerificationToken by identifier (email) + token (hashed). Return 400 "Invalid or expired link" if not found or expired. Hash newPassword with bcryptjs rounds 12. Update User.password. Delete all VerificationToken rows for that email. Return success.

7. src/emails/PasswordResetEmail.tsx — React Email: rose header, "Reset your password" heading, "This link expires in 1 hour" body, large "Reset Password" CTA button linking to the reset URL, "If you didn't request this, ignore this email" footer note.

8. src/lib/emails.ts — sendPasswordResetEmail(user: { name: string, email: string }, resetUrl: string) wrapper using sendReactEmail. (Other email functions will be added in Task 4.)

9. src/app/(auth)/layout.tsx — centered layout, warm white bg, Alaree Amour rose logo mark + wordmark at top.

10. src/app/(auth)/login/page.tsx — 'use client': email + password, show/hide password toggle, "Forgot password?" link → /forgot-password, "Continue with Google" button, signIn('credentials') on submit → redirect to callbackUrl or '/', error states, link to /register. Full dark mode.

11. src/app/(auth)/register/page.tsx — 'use client': name, email, password, confirm password, Google OAuth button. POST /api/auth/register → signIn('credentials') → redirect /account. Full dark mode.

12. src/app/(auth)/forgot-password/page.tsx — 'use client': email input, "Send Reset Link" button. On submit, ALWAYS show the same success message "If an account exists for that email, a reset link is on its way" — regardless of API response content. Loading state on button.

13. src/app/(auth)/reset-password/page.tsx — 'use client': reads token + email from searchParams (if either missing, show "Invalid link" state). newPassword + confirm fields with match validation. POST /api/auth/reset-password → success: toast "Password updated" → redirect /login. Error state for expired/invalid token.

14. src/app/(auth)/error.tsx — 'use client': "Authentication error" card, Go to Login link.

15. src/middleware.ts:
    - /account/* and /checkout/* → require session → redirect /login?callbackUrl=...
    - /api/admin/* → require adminRole → 401 JSON if no session, 403 if no adminRole
    - /admin/* → require adminRole → redirect /login
    - All other routes: public

Show every file in full.
```

---

### TASK 4 — Shared Libraries: Cloudinary, Uploads, PayFast, Rate Limiting, Email, Cart

```
You are building Alaree Amour. Tasks 1-3 complete. This is Task 4 — all shared utility libraries.

Create these files with complete code:

1. src/lib/cloudinary.ts — configure cloudinary v2 with CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET.
   Functions:
   - getSignedUploadParams(folder: 'products' | 'reviews' | 'avatars'): { signature, timestamp, apiKey, cloudName, folder }
     Signs a params object { timestamp, folder: `alareeamour/${folder}` } using CLOUDINARY_API_SECRET.
   - deleteImage(publicId: string): Promise<void>
   - getProductImageUploadPreset(): { folder: 'alareeamour/products', allowedFormats: ['jpg','jpeg','png','webp'], maxFileSize: 5000000 }
   - getReviewImageUploadPreset(): { folder: 'alareeamour/reviews', maxFileSize: 3000000 }

2. src/app/api/upload/route.ts — POST: session required. Body: { folder: 'products' | 'reviews' | 'avatars' }. If folder === 'products', require an admin session (403 otherwise). Call getSignedUploadParams(folder). Return { success: true, data: { signature, timestamp, apiKey, cloudName, folder } }. The file binary never passes through our server — client uploads directly to Cloudinary using these signed params.

3. src/lib/payfast.ts — full PayFast integration:
   - PAYFAST_URL based on PAYFAST_SANDBOX env var
   - generateSignature(payload: Record<string, string>): string — sort keys alphabetically, exclude 'signature', join key=value&..., append &passphrase=XXX if set, MD5 hex
   - buildPayFastPayload(order: { id, orderNumber, total, giftCardDiscount }, user: { name, email }): Record<string, string>
     → amount = (order.total - order.giftCardDiscount).toFixed(2)  ← critical: remainder after gift card, not full total
     → item_name = "Alaree Amour Order " + order.orderNumber
     → m_payment_id = order.id
     → all required PayFast fields
   - verifyITNSignature(itnData: Record<string, string>): boolean

4. src/lib/rateLimit.ts — all 4 Upstash limiters with getIP() and rateLimitResponse() as defined in project instructions.

5. src/lib/mailer.ts — dual-mode: Nodemailer (dev) / Resend (prod). Module-level cached transporter. sendEmail and sendReactEmail, both catch and log errors, never throw.

6. src/lib/emails.ts — all wrapper functions using sendReactEmail:
   - sendOrderConfirmedEmail(order, user)
   - sendOrderShippedEmail(order, user, trackingNumber: string)
   - sendOrderDeliveredEmail(order, user)
   - sendWelcomeEmail(user: { name: string, email: string })
   - sendBackInStockEmail(notification: { email: string }, productName: string)
   - sendPasswordResetEmail(user: { name: string, email: string }, resetUrl: string)

7. src/emails/OrderConfirmedEmail.tsx — rose header + "Alaree Amour" logo text, "Your order is confirmed! 🎉" heading, order number, items list (name + qty + price), subtotal/shipping/COD fee/total breakdown, "Track Your Order" CTA → /account/orders/[id], branded footer.

8. src/emails/OrderShippedEmail.tsx — "Your order is on the way! 🚚" heading, tracking number prominently displayed, estimated delivery.

9. src/emails/OrderDeliveredEmail.tsx — "Your order has been delivered! 🎁" heading, "Leave a Review" CTA.

10. src/emails/WelcomeEmail.tsx — "Welcome to Alaree Amour 💍" warm welcome, shop link.

11. src/emails/BackInStockEmail.tsx — "Good news! [Product] is back in stock", "Shop Now" CTA → /products.

12. src/lib/cart.ts — implement:
    calculateCartTotal(items, coupon?, shippingRate?, codFee?, giftCardDiscount?):
      - PERCENTAGE: discountAmount = subtotal * (value / 100)
      - FIXED: discountAmount = Math.min(value, subtotal)
      - FREE_SHIPPING: shippingAmount = 0 (discountAmount shows the saved shipping amount)
      - giftCardDiscount deducted from total after all other calculations
      - Returns: { subtotal, discountAmount, shippingAmount, codFee, giftCardDiscount, total }
    
    mergeGuestCart(userId: string, sessionId: string): Promise<void>
      - Find all CartItems with that sessionId
      - For each: find existing userId row with same productId + variantId + personalizationText + giftWrap (4-tuple match)
      - If found: increment quantity on the userId row; delete the session row
      - If not found: update session row to set userId, clear sessionId
      - After loop: delete any remaining rows with that sessionId (safety cleanup)

13. src/lib/validations/ — all validation files:
    - product.ts: productQuerySchema (category, occasion, q, priceMin, priceMax, inStock, sort, page, limit)
    - order.ts: orderQuerySchema
    - checkout.ts: checkoutSchema using discriminated union — addressId (cuid, optional) OR inline address fields (required when addressId absent) + paymentMethod (PAYFAST | COD) + couponCode? + giftCardCode? + giftMessage? (max 150 chars per item)
    - review.ts: reviewCreateSchema (rating 1-5, comment min 10 max 500, photos string[] optional max 3)
    - coupon.ts: couponCreateSchema for admin
    - address.ts: addressSchema (firstName, lastName, phone, line1, line2 optional, city, province)

Show every file in full.
```

---

### TASK 5 — Layout: Providers, Navbar, Footer, Cart Drawer, Mobile Nav

```
You are building Alaree Amour. Tasks 1-4 complete. This is Task 5 — storefront layout system.

Create these files with complete code:

1. src/components/shared/Providers.tsx — 'use client': SessionProvider + QueryClientProvider (staleTime: 60000, retry: 1) + ThemeProvider (attribute="class", defaultTheme="system", enableSystem, disableTransitionOnChange) + Sonner Toaster (position="bottom-right", richColors). Wrap in that order. Include a small effect (using useSession) that calls POST /api/cart/merge exactly once whenever session status transitions from "unauthenticated" to "authenticated" — this is where the actual cart merge trigger lives (see Task 4 auth.ts note).

2. src/components/shared/ThemeToggle.tsx — 'use client': useTheme, Sun/Moon icons, Ghost variant button, suppressHydrationWarning.

3. src/components/shared/EmptyState.tsx — Props: icon: LucideIcon, title, description, action?: { label, href }. Centered layout, icon in brand-light circle, full dark mode.

4. src/components/shared/OccasionFilter.tsx — icon grid of 5 occasions from OCCASIONS constant. Each links to /products?occasion=VALUE. Active occasion (from searchParams) gets brand rose bg. Mobile: horizontal scroll row.

5. src/hooks/useCart.ts — 'use client': useQuery GET /api/cart → CartItemWithProduct[]. useMutation: addItem (POST /api/cart with { productId, variantId, quantity, personalizationText?, giftWrap?, giftMessage? }), removeItem (DELETE /api/cart/[id]), updateQty (PATCH /api/cart/[id]). Optimistic updates where possible. Returns { items, subtotal, count, addItem, removeItem, updateQty, clearCart, isLoading }.

6. src/hooks/useWishlist.ts — 'use client': useQuery GET /api/wishlist, useMutation POST/DELETE. Returns { items, toggle(productId), isInWishlist(productId), isLoading }.

7. src/hooks/useDebounce.ts — generic useDebounce<T>(value: T, delay = 300): T.

8. src/components/storefront/AnnouncementBar.tsx — 'use client': fetch /api/storefront/settings or use a prop for announcementText + announcementEnabled. If disabled: return null. Centered text, bg-brand text-white, dismissible × button (localStorage-persisted dismiss so it doesn't reappear on next page load within the session).

9. src/components/storefront/CartDrawer.tsx — 'use client': shadcn Sheet side="right". Uses useCart hook. Empty state using EmptyState component. Item list: product image (40px rounded) + name + variant label + personalization text (if any, in italic muted) + gift wrap badge (if true) + gift message preview (if any, in muted) + quantity stepper (-/number/+, min 1, max stock) + remove × + line price. Footer: subtotal, "Free shipping above PKR 2,000" progress indicator, "Checkout" Button → /checkout, "View Cart" ghost button → /cart. Cart count badge on trigger icon. Full dark mode.

10. src/components/storefront/Navbar.tsx — 'use client': sticky top, bg-[#C2185B], z-50, height 52px.
    Left: rose diamond SVG logo mark (16px) + "Alaree Amour" wordmark: text-[13px] font-semibold tracking-tight text-white (never wraps at 360px).
    Center (md+): Shop (/products), Occasions (dropdown with OccasionFilter), Gift Finder (/gift-finder), Gift Cards (/gift-cards). Active: bg-white/15 rounded.
    Right: SearchBar icon button, wishlist icon (uses useWishlist hook for count badge — Link to /wishlist, separate from the per-product WishlistButton component), CartDrawer trigger (bag + count badge), Account dropdown (My Account / Orders / Settings / Logout, or Login/Register buttons).
    Mobile: logo left + cart icon right + hamburger → shadcn Sheet with full nav + account links.

11. src/components/storefront/MobileNav.tsx — fixed bottom-0, md:hidden, bg-card border-t border-border, z-40. 5 tabs: Home (/) / Shop (/products) / Wishlist (/wishlist) / Cart (/cart — links to cart PAGE, not the drawer) / Account (/account). Cart tab shows item count badge. Active: text-brand. Inactive: text-muted-foreground.

12. src/components/storefront/Footer.tsx — 4 columns desktop, stacked mobile: (1) Logo + tagline + social icons, (2) Shop links, (3) Help links, (4) Newsletter signup (email input + Subscribe → POST /api/newsletter). Bottom bar: copyright, "Secure payments by PayFast", payment method text badges. Full dark mode. bg-card border-t border-border.

13. src/components/shared/SearchBar.tsx — 'use client': Popover. Search icon → inline input with useDebounce 300ms → GET /api/search?q= → dropdown results (40px image + name + price using getEffectivePrice). Enter → /search?q=. Close on outside click.

14. src/app/(storefront)/layout.tsx — Server Component:
    1. Fetch StoreSettings. If maintenanceMode === true, render a full-screen maintenance page (logo + StoreSettings.maintenanceMessage + social links) — skip the normal layout entirely.
    2. Normal layout: AnnouncementBar + Navbar (sticky, z-50) + <main className="pt-[52px] pb-16 md:pb-0">{children}</main> + MobileNav.

15. src/app/layout.tsx — root layout: load Inter, Playfair Display, and Cormorant Garamond from next/font/google, assign as CSS variables --font-inter, --font-playfair, --font-cormorant on <html>. Wrap in Providers. suppressHydrationWarning on <html>. lang="en". metadata (title template "%s | Alaree Amour", description from StoreSettings.metaDescription default).

Show every file in full.
```

---

### PHASE 2 — Core Storefront

---

### TASK 6 — Product Catalog: API + Components + Pages

```
You are building Alaree Amour. Tasks 1-5 complete. This is Task 6 — product catalog.

Create these files with complete code:

1. src/app/api/products/route.ts — GET: paginated active products. Query params: category (slug), occasion, q (name icontains), priceMin, priceMax, inStock (boolean), personalization (boolean — filter personalizationEnabled), sort (newest/price-asc/price-desc/best-selling), page, limit. Include: images (order: 0), all variants (price + salePrice + saleStart + saleEnd + stock), category name, avgRating, reviewCount. Return ApiResponse with PaginationMeta.

2. src/app/api/products/[id]/route.ts — GET by slug or id. Include: all images ordered, all variants, category, reviews (paginated, APPROVED, include user name + image), relatedProducts (4, same category, ACTIVE). 404 if not found or not ACTIVE.

3. src/app/api/products/[id]/reviews/route.ts — GET: paginated approved reviews + avgRating + rating distribution [{ stars: 5, count }...].
   POST (session required, reviewLimiter by userId): validate reviewCreateSchema. Check user has at least one order with status DELIVERED or REFUNDED containing this product (if not: 403 "Purchase required to leave a review"). Create Review with status determined by StoreSettings.autoApproveReviews: if true → APPROVED (then also update Product.avgRating + reviewCount in $transaction); if false → PENDING. Return created review.

4. src/components/product/StockBadge.tsx — "In Stock" green / "Only X left!" amber (stock ≤ 5) / "Out of Stock" red-muted.

5. src/components/product/ProductCard.tsx — 'use client': Props: product: ProductWithDetails.
   - Image: next/image h-56 object-cover. On hover: second image fades in if it exists.
   - Quick-add button slides up from bottom on card hover.
   - Badges top-left: Sale (brand rose, when isSaleActive(cheapestVariant)) / New (gold, publishedAt < 7 days) / His & Hers (purple, soldAsPair) / Best Seller (amber, salesCount top).
   - WishlistButton component top-right.
   - Name (font-medium 13px line-clamp-2).
   - Price: use isSaleActive(cheapestVariant) — if active show salePrice in text-brand font-accent + original price strikethrough text-muted-foreground; else show price in font-accent.
   - Full dark mode (bg-card, border-border).

6. src/components/product/WishlistButton.tsx — 'use client': uses useWishlist hook. Heart icon, fills brand rose when in wishlist. Scale + color animation on toggle. Toast "Added to wishlist ❤️" / "Removed from wishlist". This is the per-product button for ProductCard and product detail page — distinct from the plain wishlist link in the Navbar.

7. src/components/product/ProductGallery.tsx — 'use client': Props: images: ProductImage[]. Main image next/image h-96 md:h-[500px] object-contain bg-brand-cream/30. Thumbnails strip (max 5, active: ring-2 ring-brand). Mobile: swipe via touch events. Click main image → Dialog lightbox.

8. src/components/product/ProductVariantSelector.tsx — 'use client': Props: variants, onSelect, selectedId. Color: 20px circle swatches. Size/material: pill buttons. Disabled+muted when stock = 0.

9. src/components/product/PersonalizationInput.tsx — Props: label, placeholder, maxLength (MAX_PERSONALIZATION_LENGTH), value, onChange. Textarea + char counter (red near limit). Only rendered when personalizationEnabled.

10. src/components/product/GiftWrapToggle.tsx — Switch + label "Add gift wrapping (PKR 50)" + gift box icon. onToggle(boolean). Only when giftWrappingEligible.

11. src/components/product/AddToCartButton.tsx — 'use client': Props: variantId, productId, personalizationText?, giftWrap?, giftMessage?, disabled?. Passes all fields to useCart.addItem. Button morphs to checkmark for 1.5s on success. Toast "Added to cart! 🛍". Disabled + "Out of Stock" text when stock = 0.

12. src/components/product/StickyAddToCart.tsx — 'use client': fixed bottom bar, shows when original AddToCartButton leaves viewport (IntersectionObserver). Product name (truncated) + selected variant label + price (getEffectivePrice) + compact AddToCartButton. z-40. md:hidden or constrained width.

13. src/components/product/ShareButton.tsx — Popover: WhatsApp (wa.me link) + Copy Link (clipboard API + toast "Link copied!").

14. src/components/product/SizeGuideModal.tsx — Dialog: bracelet wrist circumference table + ring finger circumference table. "How to measure" instructions.

15. src/components/product/ReviewSection.tsx — 'use client': Props: productId, avgRating, reviewCount, canReview: boolean.
    - Star display (avg + distribution bars).
    - If canReview: "Write a Review" button → Dialog with form (star picker, comment textarea, photo upload via /api/upload folder: 'reviews', max 3 photos). Submit → POST /api/products/[id]/reviews → toast "Review submitted — pending approval" (or "Review published!" if autoApproveReviews).
    - If !canReview (not signed in or hasn't purchased in DELIVERED/REFUNDED order): show muted "Purchase this product to leave a review" instead of the button.
    - ReviewCard list, paginated, "Load more". EmptyState if no reviews.

16. src/components/product/ReviewCard.tsx — user avatar + first name only + "Verified Buyer" badge + star rating + formatted date + comment + photos grid (click → lightbox).

17. src/app/(storefront)/products/page.tsx — Server Component for filter sidebar. Client child handles URL searchParam filtering.
    Layout: filter sidebar desktop w-56 + product grid flex-1. Filters: category pills, occasion pills, price range inputs, "In stock only" toggle, "Personalizable" toggle, sort select. Grid: 2 cols mobile, 3 md, 4 lg. Pagination. EmptyState if no results.

18. src/app/(storefront)/products/[slug]/page.tsx — Server Component: fetch product by slug. 404 if not found or not ACTIVE. Server-side: if session exists, check if user has a DELIVERED or REFUNDED order containing this product → pass as `canReview: boolean` to ReviewSection.
    Layout: ProductGallery left + product info right (sticky desktop). Info: breadcrumb, h1 (Playfair Display), star rating + count, price (font-accent, getEffectivePrice), ProductVariantSelector, PersonalizationInput (if enabled), GiftWrapToggle (if eligible), gift message textarea (optional, max 150 chars), quantity stepper, AddToCartButton (full width), WishlistButton, ShareButton, trust badges strip. Tabs: Description | Size Guide | Reviews | Shipping Info. StickyAddToCart (mobile). "Complete the Pair" cross-sell (relatedProducts). Recently Viewed (localStorage, ProductCard row).

Show every file in full.
```

---

### TASK 7 — Cart, Wishlist, Collections, Search API + Pages

```
You are building Alaree Amour. Tasks 1-6 complete. This is Task 7 — cart, wishlist, collections, search.

Create these files with complete code:

1. src/app/api/cart/route.ts — GET: find CartItems for userId (session) or sessionId (cookie). Include product name + slug + images[0] + variant color/size/material/price/salePrice/saleStart/saleEnd/stock. POST: validate body (productId, variantId, quantity, personalizationText?, giftWrap?, giftMessage?). Check variant.stock >= quantity (400 if not). Upsert on full 4-tuple (productId + variantId + personalizationText + giftWrap): if matching row exists → increment quantity (but cap at stock); else create new row. Return updated cart.

2. src/app/api/cart/[id]/route.ts — PATCH: update quantity (validate > 0 and <= variant.stock). DELETE: remove item. Both verify cart item belongs to current user/session.

3. src/app/api/cart/merge/route.ts — POST (session required): call mergeGuestCart(userId, sessionId) from lib/cart.ts. Return merged cart. Called client-side after sign-in (see Providers.tsx in Task 5).

4. src/app/api/wishlist/route.ts — GET (session required): wishlist with product info. POST: add. DELETE (productId in body): remove. Uses @@unique([userId, productId]).

5. src/app/api/coupons/[code]/route.ts — GET ?subtotal=: validate coupon (exists, isActive, not expired, usageCount < totalLimit). If session: also check CouponUsage count for { couponId, userId } against perUserLimit — return 400 with message "You've already used this coupon" if limit reached. Calculate discountAmount from subtotal. Return CouponValidation object.

6. src/app/api/gift-cards/[code]/route.ts — GET: validate (exists, isActive, currentBalance > 0). Return { valid, balance, code }.

7. src/app/api/gift-cards/route.ts — POST (session required): purchase gift card. Validate (recipientEmail, recipientName, senderName, amount from [500,1000,2000,5000] or custom 200-10000, message optional max 150). Generate unique 16-char code (uppercase alphanumeric). Create GiftCard. Send gift card email to recipientEmail. Return { giftCard }.

8. src/app/api/search/route.ts — GET ?q= (min 2 chars, else 400). Parallel: products (name icontains, ACTIVE, include images[0] + variants for getEffectivePrice, max 6) + categories (name icontains, max 3). Return { products, categories, query }.

9. src/app/api/notify-back-in-stock/route.ts — POST: body { productId, variantId?, email }. Create BackInStockNotification if not already registered (skip if same email + variantId already exists with notified: false). Return { registered: true }.

10. src/app/(storefront)/cart/page.tsx — full page cart (for direct navigation and MobileNav cart tab). Items table: image 50px + name + variant + personalization text + gift wrap badge + gift message preview + quantity stepper + price + remove. Right: OrderSummary + CouponInput + "Proceed to Checkout" button. EmptyState with "Continue Shopping" if empty.

11. src/app/(storefront)/wishlist/page.tsx — 'use client': useWishlist. ProductCard grid with remove button overlay. EmptyState if empty.

12. src/app/(storefront)/collections/[slug]/page.tsx — Server Component: handle both named collection slugs AND category slugs:
    Named slugs: best-sellers → sort salesCount DESC, new-arrivals → sort createdAt DESC, under-1500 → priceMax 1500, his-and-hers → soldAsPair true.
    Category slugs (bracelets, rings, necklaces, watches, keychains): look up category by slug → filter products by categoryId.
    Show collection title + ProductCard grid + pagination. 404 if slug matches neither.

13. src/app/(storefront)/gift-finder/page.tsx — 'use client': 3-step quiz (no API needed, pure client):
    Step 1: Occasion (5 buttons). Step 2: Budget (4 PKR range buttons). Step 3: Style (Minimalist / Romantic / Classic / Bold). Results button → /products with occasion + priceMax params. Progress bar. Back button. Fade transition between steps.

14. src/app/(storefront)/gift-cards/page.tsx — 'use client': amount selector (PKR 500/1000/2000/5000 chips + custom input 200-10000). Form: recipientName, recipientEmail, senderName, message (optional, max 150). Gift card preview mockup (styled card showing amount + message). Submit → POST /api/gift-cards → toast "Gift card sent to [email]!" → reset form.

15. src/app/(storefront)/search/page.tsx — Server Component: GET /api/search?q=. ProductCard grid for products. Category chips. EmptyState if no results.

Show every file in full.
```

---

### TASK 8 — Checkout: 3-Step Flow + PayFast + COD

```
You are building Alaree Amour. Tasks 1-7 complete. This is Task 8 — complete checkout flow.

Create these files with complete code:

1. src/app/api/checkout/route.ts — POST (session OR guest, checkoutLimiter by userId or IP):
   - Validate with checkoutSchema (discriminated union: addressId OR inline address fields + paymentMethod + couponCode? + giftCardCode? + items with optional giftMessage per item)
   - Validate cart not empty
   - Resolve shipping zone: if addressId provided → fetch Address.city → CITY_TO_ZONE[city] ?? 'OTHER'; if inline address → CITY_TO_ZONE[body.city] ?? 'OTHER'
   - Fetch ShippingRate for zone. COD fee = shippingRate.codFee (fallback COD_FEE_DEFAULT if zone not found)
   - Validate coupon (if provided): isActive, not expired, usageCount < totalLimit, AND CouponUsage count for userId+couponId < perUserLimit (guest: skip per-user check)
   - Validate gift card (if provided): isActive, currentBalance > 0. giftCardDiscount = Math.min(giftCard.currentBalance, runningOrderTotal)
   - Check all variant stocks >= ordered quantities (400 with { outOfStockItems: [] } if any fail)
   - calculateCartTotal with resolved coupon + shipping + codFee + giftCardDiscount
   - Single $transaction containing ALL: generate orderNumber from OrderSequence (upsert singleton, reset counter if year rolled, else increment, format "AA-${year}${counter.toString().padStart(5,'0')}") → create Order → create all OrderItems (each with priceAtTime = getEffectivePrice(variant), personalizationText, giftWrap, giftMessage) → decrement all variant stocks → increment Product.salesCount × quantities → if coupon: increment Coupon.usageCount + create CouponUsage row → if gift card: decrement GiftCard.currentBalance + create GiftCardTransaction row
   - PayFast: status=PENDING_PAYMENT, paymentStatus=PENDING → return { orderId, paymentMethod: 'PAYFAST' }
   - COD: status=COD_PENDING, paymentStatus=PENDING → send OrderConfirmedEmail → return { orderId, paymentMethod: 'COD' }

2. src/app/api/checkout/payfast/route.ts — POST: get order by id (verify it belongs to current user or guest email). Call buildPayFastPayload(order, user). Generate signature. Return { payfastUrl: PAYFAST_URL, payload: { ...allFields, signature } }.

3. src/app/api/checkout/payfast/itn/route.ts — POST (no auth — called by PayFast server):
   - Parse body: `const text = await request.text(); const params = new URLSearchParams(text); const itnData: Record<string,string> = {}; params.forEach((v,k) => { itnData[k] = v })`
   - verifyITNSignature(itnData) → if false return 400
   - Find order by m_payment_id (= order.id) → if not found return 400
   - If itnData.payment_status === 'COMPLETE': update order status=PAID, paymentStatus=PAID, payfastPaymentId=itnData.pf_payment_id
   - Send OrderConfirmedEmail
   - Return plain text "OK", status 200

4. src/components/checkout/CheckoutStepper.tsx — 3 steps: Customer Info → Shipping → Payment. Active: brand rose circle + label. Completed: checkmark. Future: muted. Connecting progress bar.

5. src/components/checkout/AddressForm.tsx — 'use client': React Hook Form + addressSchema. Fields: firstName, lastName, phone, line1, line2, city (Select from PAKISTAN_CITIES), province (auto-filled from CITY_TO_PROVINCE[selectedCity], still editable). If session: show saved addresses as selectable cards above the form. "Save this address" checkbox (only for logged-in users).

6. src/components/checkout/ShippingMethodSelector.tsx — Props: zone: ShippingZoneValue, rate: ShippingRate. Shows zone readable label, PKR rate, estimated days, free shipping badge if subtotal >= FREE_SHIPPING_THRESHOLD.

7. src/components/checkout/PaymentMethodSelector.tsx — two radio cards: "Pay Online via PayFast" (Bank Cards · JazzCash · EasyPaisa text badges) / "Cash on Delivery" (shows codFee amount or "Free COD" if 0). Active: brand rose border + bg-brand-light/20 dark:bg-brand/10.

8. src/components/checkout/OrderSummary.tsx — Props: items, subtotal, discountAmount, shippingAmount, codFee, giftCardDiscount, total. Collapsible mobile. Items list (image + name + qty + price). Full breakdown including gift card discount line (if > 0). Total in brand rose font-accent.

9. src/components/checkout/CouponInput.tsx — 'use client': input + "Apply" button → GET /api/coupons/[code]?subtotal=X → success: green "Coupon applied! You saved PKR X" badge → update parent state. Error: red message (includes per-user-limit message). "Remove" × to clear. Toast on apply.

10. src/app/(storefront)/checkout/page.tsx — 'use client': protected (redirect to login if no session AND not guest).
    Step 1: AddressForm. "Continue to Shipping" button.
    Step 2: ShippingMethodSelector (zone auto-detected from city via CITY_TO_ZONE). "Continue to Payment" button. Back button.
    Step 3: PaymentMethodSelector + CouponInput + gift card code input (GET /api/gift-cards/[code] on apply, show balance + applied amount) + OrderSummary. "Place Order" button.
    On submit: POST /api/checkout → if PAYFAST: POST /api/checkout/payfast → get { payfastUrl, payload } → create hidden form element → auto-submit to PayFast. If COD: redirect to /checkout/success?orderId=X&method=cod. Disable + spinner while processing.

11. src/app/(storefront)/checkout/success/page.tsx — Server Component: fetch order by id from searchParams. Rose checkmark animation (CSS keyframes). "Order Confirmed! 🎉" h1 (Playfair Display). Order number prominent. Estimated delivery from ShippingRate.estimatedDays. Items summary. "Continue Shopping" → /products. "Track Your Order" → /account/orders/[id]. Client effect: call DELETE /api/cart (clear cart) on mount.

Show every file in full.
```

---

### TASK 9 — Customer Account + Return Requests

```
You are building Alaree Amour. Tasks 1-8 complete. This is Task 9 — customer account pages and return request flow.

Create these files with complete code:

1. src/app/api/orders/route.ts — GET (session required): paginated orders for session.user.id. Include items (product name + image[0]) + orderNumber + total + status + paymentMethod + createdAt.

2. src/app/api/orders/[id]/route.ts — GET (session required): full order detail. Verify order.userId === session.user.id. Include all OrderItems (product name + image + variant color/size/material + personalizationText + giftWrap + giftMessage + priceAtTime), shippingAddress JSON, paymentMethod, status, trackingNumber, returnRequests.

3. src/app/api/orders/[id]/returns/route.ts — POST (session required): body { orderItemId: string, reason: string (min 10 chars) }. Verify the order belongs to session.user. Verify order.status === 'DELIVERED' (only delivered orders can have returns). Verify no existing ReturnRequest for this orderItemId with status REQUESTED or APPROVED (prevent duplicates). Create ReturnRequest with status REQUESTED. Return { returnRequest }. (Admin actions on return requests are handled in /api/admin/returns/[id], built in Task 15.)

4. src/app/api/users/me/route.ts — GET: user profile + addresses. PATCH: update name / phone / image. POST /api/users/me/change-password: validate currentPassword + newPassword (complexity, bcrypt rounds 12), bcrypt.compare current, hash new, update. POST /api/users/me/addresses: create address, auto-derive province from CITY_TO_PROVINCE[city] if not provided, set as default if first address. PATCH /api/users/me/addresses/[id]: update (verify userId). DELETE /api/users/me/addresses/[id]: verify userId, prevent deleting if it's the only address.

5. src/app/(storefront)/account/page.tsx — 'use client' protected: useSession. Dashboard: "Welcome back, [name]!" Recent orders (3, mini cards with OrderStatusBadge using getOrderStatusColor). Saved addresses (cards with edit/delete). Stats: total orders, total spent, wishlist count. Quick links.

6. src/app/(storefront)/account/orders/page.tsx — 'use client': GET /api/orders. List: orderNumber + date + item count + total + status badge (getOrderStatusColor) + "View Details". Filter tabs: All / Pending / Processing / Shipped / Delivered. Pagination.

7. src/app/(storefront)/account/orders/[id]/page.tsx — 'use client': GET /api/orders/[id]. Items table (image 50px + name + variant + personalization text in italic muted + gift wrap 🎁 icon + gift message in muted + qty + price). Order info card. Shipping address card. Order status timeline (Placed → Confirmed → Processing → Shipped → Delivered). Tracking number if shipped. "Request Return" button — visible only when status === 'DELIVERED'. Clicking opens Dialog: orderItem select (which item) + reason textarea (min 10 chars) + Submit → POST /api/orders/[id]/returns → toast "Return request submitted" → refresh page.

8. src/app/(storefront)/account/settings/page.tsx — 'use client': 3 sections: (1) Profile: avatar upload (POST /api/upload folder:'avatars' → Cloudinary direct upload, save URL via PATCH /api/users/me) + name + phone. (2) Addresses: list with edit Dialog + delete + "Set as default". "Add Address" → Dialog with AddressForm. (3) Security: change password (currentPassword + newPassword + confirm). Each section has its own Save with loading state.

Show every file in full.
```

---

### TASK 10 — Homepage

```
You are building Alaree Amour. Tasks 1-9 complete. This is Task 10 — the homepage.

Create these files with complete code:

1. src/app/api/newsletter/route.ts — POST: validate email with zod. Check if NewsletterSubscriber already exists (skip if duplicate, don't error). Create NewsletterSubscriber. Return { success: true, message: "You're subscribed!" }.

2. src/app/(storefront)/page.tsx — Server Component. Fetch in parallel:
   - Featured products: 6 ACTIVE, sort salesCount DESC
   - New arrivals: 4 ACTIVE, sort createdAt DESC
   - StoreSettings (for announcement, metaTitle, metaDescription)
   All fetched server-side using db directly (not via fetch to own API).

   FULL homepage section flow:

   SECTION 1 — Hero: min-h-[70vh], bg gradient brand rose to brand-dark. Playfair Display white "Made for Two, Gifted with Love" (text-5xl md:text-7xl). Subtitle "Matching couple accessories for every milestone." Two CTA buttons: "Shop Now" (white, brand rose text) + "Gift Finder" (outlined white). Decorative image right on desktop.

   SECTION 2 — Trust Badges: 4 in a row (2x2 mobile): 🚚 Free Shipping above PKR 2,000 | 🔄 Easy Returns | 🔒 Secure Payment | 💵 COD Available. bg-brand-cream/40 dark:bg-brand/10. border-y border-brand-border.

   SECTION 3 — Shop by Occasion: OccasionFilter component. "Shop by Occasion" title (Playfair Display).

   SECTION 4 — Featured Collection: "Our Collection" title. 4 ProductCards. "View All" → /products.

   SECTION 5 — How It Works: 3 steps: Browse curated couple sets → Personalize with names/dates/initials → We gift-wrap and deliver. Icon circles bg-brand-light dark:bg-brand/20.

   SECTION 6 — Best Sellers: 6 ProductCards horizontal scroll mobile / grid desktop. "Shop Best Sellers" → /collections/best-sellers.

   SECTION 7 — Personalization Banner: bg-brand-cream dark:bg-brand/10. "Make It Yours" Playfair Display. "Add names, dates, or initials." CTA "Shop Personalizable Gifts" → /products?personalization=true.

   SECTION 8 — Customer Reviews Carousel: 'use client'. 3-4 hardcoded review cards (star rating + comment excerpt + customer name + product name). Auto-scroll, pause on hover. CSS scroll-snap.

   SECTION 9 — Instagram Wall: "As Seen on Instagram". 6 placeholder squares (3x2), Instagram icon overlay on hover. Link to StoreSettings.instagramUrl.

   SECTION 10 — Newsletter: centered, bg-brand text-white. "Get 10% Off Your First Order". Email input + Subscribe → POST /api/newsletter → toast "You're subscribed! 🎉". "No spam, ever." micro-copy.

Show every file in full.
```

---

### PHASE 3 — Admin Panel

---

### TASK 11 — Admin Foundation: Layout, Sidebar, Dashboard

```
You are building Alaree Amour. Tasks 1-10 complete. This is Task 11 — admin panel foundation.

Create these files with complete code:

1. src/app/(admin)/admin/layout.tsx — Server Component: auth() → no session: redirect('/login') → no adminRole: redirect('/') → render AdminSidebar (fixed left w-60 lg+) + <main className="lg:ml-60 min-h-screen bg-[#F9FAFB] dark:bg-background p-6">{children}</main>.

2. src/app/(admin)/admin/error.tsx — 'use client': "Admin panel error" card, Try Again (reset()), Go to Dashboard link.

3. src/app/(admin)/admin/loading.tsx — 4 StatsCard skeletons + chart skeleton h-64.

4. src/components/admin/AdminSidebar.tsx — 'use client': Fixed left, bg-[#111827], w-60, h-screen, overflow-y-auto.
   Top: "Alaree Amour" white + "Admin Panel" text-xs text-gray-400.
   Nav groups:
   - Overview: Dashboard (/admin)
   - Commerce: Orders (/admin/orders, pending count badge), Products (/admin/products), Inventory (/admin/inventory)
   - Customers: Customers (/admin/customers), Reviews (/admin/reviews, pending count badge)
   - Marketing: Discounts (/admin/discounts), Notifications (/admin/notifications)
   - Store: Shipping (/admin/shipping), Returns (/admin/returns), Content (/admin/content/homepage), Analytics (/admin/analytics)
   - System: Audit Logs (/admin/audit-logs), Settings (/admin/settings) — SUPER_ADMIN only
   Active: bg-brand text-white rounded-md. Inactive: text-gray-400 hover:text-white hover:bg-white/10.
   Bottom: admin avatar 32px + name + role badge + Logout.
   Mobile: hidden, hamburger fixed top-4 left-4 z-50 → Sheet side="left".
   STAFF sees only Orders.

5. src/components/admin/StatsCard.tsx — Props: label, value, change?, changeType?: 'up'|'down'|'neutral', icon: LucideIcon, iconColor?. bg-card border rounded-xl p-5. Value text-2xl font-bold. Change badge with arrow.

6. src/components/admin/DataTable.tsx — 'use client': Generic typed.
   Props: columns (key, header, render?, sortable?), rows, isLoading?, emptyMessage?, searchPlaceholder?, onSearch?, pagination?, bulkActions?, filters? (slot).
   Features: row checkboxes, search input, filter slot, overflow-x-auto, shadcn Table, 8 skeleton rows when loading, EmptyState when empty, pagination prev/next + "Page X of Y".

7. src/app/api/admin/stats/route.ts — GET (admin only, MANAGER+ for revenue stats):
   All roles: { pendingOrders: count, pendingReviews: count }
   MANAGER+: { revenueToday, revenueThisWeek, revenueThisMonth, totalOrdersToday, newCustomersThisWeek, revenueByDay: [{date, revenue}] last 14 days (PAID/DELIVERED/REFUNDED orders only), ordersByStatus: [{status, count}], topProducts: [{id, name, image, salesCount, revenue}] top 5, revenueByPaymentMethod: [{method, total}] }

8. src/app/(admin)/admin/page.tsx — Dashboard:
   STAFF: pending orders count card + "Go to Orders" button.
   MANAGER+: 4 StatsCards (Revenue Today, Orders Today, Pending Orders with amber if >5, New Customers). Revenue BarChart (Recharts, 14 days, fill #C2185B). Orders PieChart (status colors via getOrderStatusColor — import from @/lib/utils). Top 5 Products table (image + name + units sold + revenue). Recent 5 orders mini table (orderNumber + customer + total + status badge).

Show every file in full.
```

---

### TASK 12 — Admin: Order Management

```
You are building Alaree Amour. Tasks 1-11 complete. This is Task 12 — admin order management.

Create these files with complete code:

1. src/app/api/admin/orders/route.ts — GET (STAFF+): all orders paginated. Filters: status, paymentMethod, dateFrom, dateTo, q (order number or customer name/email icontains). Include: user (name, email) OR guestName/guestEmail, items (_count), total, shippingZone, createdAt. Order: createdAt DESC.

2. src/app/api/admin/orders/[id]/route.ts — GET: full order (all OrderItems with product name + image[0] + variant + personalizationText + giftMessage + giftWrap + priceAtTime, shippingAddress JSON, user or guest info, returnRequests). Also query AuditLog where targetType = 'Order' AND targetId = orderId, include admin name — return as `auditLogs` array on the order object.
   PATCH (MANAGER+): { status?, trackingNumber?, internalNote?, paymentStatus? }.
   - Validate status transition against ORDER_STATUS_TRANSITIONS[order.status] — reject 400 "Invalid status transition: ${order.status} → ${body.status}" if not allowed.
   - status → SHIPPED: require trackingNumber in body, send OrderShippedEmail, AuditLog action "ORDER_SHIPPED"
   - status → DELIVERED: send OrderDeliveredEmail, AuditLog "ORDER_DELIVERED"
   - status → CANCELLED: restore variant stocks in $transaction for all order items, AuditLog "ORDER_CANCELLED"
   - status → REFUNDED: require internalNote non-empty. Restore stock ONLY IF no ReturnRequest for this order has status COMPLETED (avoid double-restore). AuditLog "ORDER_REFUNDED"
   - paymentStatus → PAID (for COD): update paymentStatus, AuditLog "COD_COLLECTED"
   - Write AuditLog with adminId from session, targetType: 'Order', targetId: order.id

3. src/components/admin/OrderStatusBadge.tsx — imports getOrderStatusColor from '@/lib/utils' (NEVER defines its own color map). Renders a shadcn Badge with the color class. Colors: PENDING_PAYMENT=gray / PAID=blue / COD_PENDING=amber / PROCESSING=purple / SHIPPED=indigo / DELIVERED=green / CANCELLED=red / REFUNDED=orange.

4. src/components/admin/OrderTimeline.tsx — Props: order. Vertical timeline: Order Placed → Payment Confirmed → Processing → Shipped → Delivered. Each step: filled rose circle if reached, gray if not, label + createdAt/updatedAt timestamp.

5. src/app/(admin)/admin/orders/page.tsx — 'use client': DataTable. Filter tabs (All / COD Pending / Processing / Shipped / Delivered / Cancelled). Date range inputs. Payment method select. Search. Columns: orderNumber, customer name, item count, total, payment badge, OrderStatusBadge, date, View link. Bulk: "Export CSV" (generate CSV client-side from current page data). COD Pending tab highlighted amber if count > 0.

6. src/app/(admin)/admin/orders/[id]/page.tsx — 'use client': Full order detail.
   Left: items table (40px image + name + variant + personalization text italic muted + gift wrap 🎁 + gift message muted + qty + unit price + line total). Return requests list.
   Right (sticky): Order info card (number, date, payment badge, paymentStatus). Customer card (name + email + phone, link /admin/customers/[id]). Shipping address. OrderTimeline. Status update: select populated ONLY from ORDER_STATUS_TRANSITIONS[order.status] (never all statuses) + trackingNumber input (shown if changing to SHIPPED) + internalNote textarea (shown and REQUIRED if changing to REFUNDED) + "Update Status" button. "Mark Cash Collected" button (shown if COD_PENDING). Internal note field (save on blur). Print Invoice button (window.print()). AuditLog mini feed at bottom (chronological list from order.auditLogs: admin name + action + note + timestamp).

Show every file in full.
```

---

### TASK 13 — Admin: Product Management

```
You are building Alaree Amour. Tasks 1-12 complete. This is Task 13 — admin product management.

Create these files with complete code:

1. src/app/api/admin/products/route.ts — GET (MANAGER+): all products including DRAFT/ARCHIVED. Filters: status, categoryId, stock (inStock/lowStock/outOfStock), q. Include: images[0], variants (price + salePrice + saleStart + saleEnd + stock), category name, salesCount, reviewCount. POST: validate and create product + variants + images in $transaction. AuditLog "PRODUCT_CREATED".

2. src/app/api/admin/products/[id]/route.ts — GET: full product (all images, variants, category). PATCH: update fields + variants (upsert by variantId if exists, else create) + images (replace all). AuditLog "PRODUCT_UPDATED". DELETE: set status = ARCHIVED. AuditLog "PRODUCT_ARCHIVED".

3. src/components/admin/ProductForm.tsx — 'use client': full React Hook Form product form. Sections:
   - Basic Info: name (auto-slug on change, editable), category select, tags (comma-input → String[]), status select, scheduledPublish datetime.
   - Description: rich textarea (plain text + markdown hints).
   - Images: drag-drop zone → POST /api/upload (products) for signed params → direct Cloudinary upload → preview grid (reorderable, × remove, ★ set primary). Min 1 required.
   - Variants: dynamic table. Columns: color (text + color picker), size, material, SKU (auto-generated from name+color+size, editable), price (PKR), salePrice (optional), saleStart datetime, saleEnd datetime, stock. "Add Variant" row. Min 1 required.
   - Toggles: soldAsPair, personalizationEnabled (if on: personalizationLabel input), giftWrappingEligible.
   - Occasions: multi-select chips from OCCASIONS.
   - SEO: metaTitle, metaDescription, slug (locked after publish, editable before).
   - Related Products: search → GET /api/products?q= → select up to 4.
   onSubmit: POST or PATCH. isLoading on submit button.

4. src/app/(admin)/admin/products/page.tsx — 'use client': DataTable. Columns: 40px image, name (link to edit), category, variant count, min price, total stock (green >10, amber 1-10, red 0), status badge, salesCount, Edit link, Duplicate button, Archive button. Filter: status tabs, category select, stock filter. "New Product" → /admin/products/new.

5. src/app/(admin)/admin/products/new/page.tsx — ProductForm empty defaults. onSubmit → POST /api/admin/products → push /admin/products + toast.

6. src/app/(admin)/admin/products/[id]/edit/page.tsx — 'use client': fetch product → pre-fill ProductForm. onSubmit → PATCH → toast.

Show every file in full.
```

---

### TASK 14 — Admin: Inventory, Customers, Reviews

```
You are building Alaree Amour. Tasks 1-13 complete. This is Task 14 — inventory, customers, reviews.

Create these files with complete code:

1. src/app/api/admin/inventory/route.ts — GET (MANAGER+): all ProductVariants with product (name, image[0], slug), stock, sku. Filter: lowStock (≤ threshold, default 5), outOfStock (= 0), q. PATCH: bulk stock updates — body { updates: [{ variantId, newStock }] }. For each update in $transaction: update stock. After the transaction commits, for each variant whose stock moved from 0 to a positive value: query BackInStockNotification where variantId matches and notified = false → send sendBackInStockEmail to each email → set notified = true. AuditLog "INVENTORY_UPDATED".

2. src/components/admin/InventoryAlert.tsx — Props: lowStockVariants. Amber alert card. Lists each: product name + variant label + current stock + inline "Restock" input (new qty) + Confirm button.

3. src/app/(admin)/admin/inventory/page.tsx — 'use client': InventoryAlert at top. DataTable: product (40px image + name), variant label, SKU, stock (color-coded + inline editable input), low stock threshold (editable per row), sales/30days, days-to-stockout (~stock / (sales30/30), "—" if no sales). "Save All Changes" → bulk PATCH. CSV import: file input → parse with header `sku,newStock` → validate all rows (known SKU, non-negative integer) → show error summary for invalid rows → preview valid rows → confirm → PATCH.

4. src/app/api/admin/customers/route.ts — GET (MANAGER+): all Users. Filter: q (name/email), tag (VIP/AT_RISK/NEW). Include: order count, total spent (sum where status IN [PAID,DELIVERED]), lastOrderDate, autoTag (VIP: spent > 10000; AT_RISK: lastOrder > 60 days ago; NEW: createdAt < 7 days ago). Order: createdAt DESC.

5. src/app/api/admin/customers/[id]/route.ts — GET: profile + orders paginated + wishlist count + internalNote. PATCH: { action: 'ban'|'unban'|'updateNote', note? }. Ban: isActive=false. AuditLog.

6. src/app/(admin)/admin/customers/page.tsx — 'use client': segment tabs (All / VIP / At Risk / New). DataTable: avatar + name, email, total orders, total spent, tag badge, city, joined, View link. Search. Export CSV.

7. src/app/(admin)/admin/customers/[id]/page.tsx — 'use client': profile card. Stats row. Tabs: Orders | Wishlist | Notes (internal note textarea, auto-save on blur). Ban/Unban with confirm dialog.

8. src/app/api/admin/reviews/route.ts — GET (MANAGER+): all reviews filtered by status. Include: product (name, slug, image[0]), user (name, image). Order: createdAt DESC. PATCH /[id]: { action: 'approve'|'reject'|'flag'|'reply', replyText? }. On approve: update Product.avgRating + reviewCount in $transaction. AuditLog.

9. src/app/(admin)/admin/reviews/page.tsx — 'use client': tabs (Pending | Approved | Rejected | Flagged). DataTable: product (40px image + name), customer (avatar + name), stars (visual), comment (truncated 80 chars), photo count, date, status, actions (Approve, Reject, Flag, Reply). Inline reply: textarea + "Send Reply" button appears below row. Pending tab shows badge count.

Show every file in full.
```

---

### TASK 15 — Admin: Discounts, Shipping, Returns

```
You are building Alaree Amour. Tasks 1-14 complete. This is Task 15 — discounts, shipping, returns.

Create these files with complete code:

1. src/app/api/admin/discounts/route.ts — GET (MANAGER+): all coupons, createdAt DESC, including usageCount + distinct CouponUsage user count. POST: validate couponCreateSchema, create Coupon. AuditLog "COUPON_CREATED".

2. src/app/api/admin/discounts/[id]/route.ts — PATCH: update fields. DELETE: set isActive=false. AuditLog.

3. src/app/(admin)/admin/discounts/page.tsx — 'use client': DataTable: code (monospace), type badge, value display (e.g. "10%" or "PKR 200" or "Free Shipping"), min order, usage (X/Y or X/∞), expiry (red if past), isActive toggle (PATCH on toggle change), Edit Dialog, Deactivate. "Create Coupon" → Dialog (code, type, value, minOrderAmount, perUserLimit, totalLimit, expiresAt, scope). Flash sale section: table of products with inline salePrice + saleStart + saleEnd editing, Save per row → PATCH /api/admin/products/[id].

4. src/app/api/admin/shipping/route.ts — GET: all ShippingRates + StoreSettings.freeShippingAbove. PATCH: body { rates: [{ zone, rate, codFee, estimatedDays }], freeShippingAbove? } → upsert each rate, update StoreSettings if freeShippingAbove provided. AuditLog "SHIPPING_UPDATED".

5. src/app/(admin)/admin/shipping/page.tsx — 'use client': fetch rates on mount. Table: zone (readable label), rate (inline editable), codFee (inline editable), estimatedDays (inline editable). Free shipping threshold input at top. "Save All" → PATCH.

6. src/app/api/admin/returns/route.ts — GET (MANAGER+): all ReturnRequests filtered by status. Include: order (orderNumber, user name), orderItem (product name + image[0]). PATCH /[id]: { action: 'approve'|'reject'|'requestInfo'|'complete', note? }. On 'complete': set COMPLETED, restore relevant variant stock in $transaction. This does NOT automatically change Order.status — the admin must separately mark the order REFUNDED on the order detail page once money has moved. AuditLog.

7. src/app/(admin)/admin/returns/page.tsx — 'use client': tabs (Requested | Approved | Rejected | Completed). DataTable: orderNumber, customer, product (40px + name), reason (truncated), status, date, action buttons. Inline note textarea + Confirm per action. Top card: most returned products (top 5 by count). Note near "Mark Completed": "This restores the item's stock but does not refund the order. Go to the order page to record the refund once payment has been returned to the customer."

Show every file in full.
```

---

### TASK 16 — Admin: Content, Analytics, Notifications, Audit Log, Settings

```
You are building Alaree Amour. Tasks 1-15 complete. This is Task 16 — final admin sections.

Create these files with complete code:

1. src/app/api/admin/settings/route.ts — GET + PATCH (SUPER_ADMIN only for PATCH): StoreSettings singleton (upsert with defaults). AuditLog "SETTINGS_UPDATED".

2. prisma/seed-static-pages.ts — standalone seed script (separate from prisma/seed.ts — run independently after Task 16 if StaticPage rows need to be refreshed or re-seeded): upsert 6 StaticPage rows (about-us, faq, shipping-info, returns, privacy-policy, terms) with short placeholder markdown content. Run with: `npx tsx prisma/seed-static-pages.ts`. Note: StaticPage model was already in schema from Task 2, so no migration is needed here.

3. src/app/api/admin/content/pages/route.ts — GET: all StaticPage rows. PATCH /[slug]: update title + content. AuditLog "PAGE_UPDATED".

4. src/app/(admin)/admin/content/pages/page.tsx — 'use client': list of static pages. Click to edit: title input + content textarea (markdown) + Save → PATCH /api/admin/content/pages/[slug].

5. src/app/(admin)/admin/content/homepage/page.tsx — 'use client': fetch StoreSettings. Edit: (1) Announcement bar text + enable toggle. (2) Hero headline + subtext + CTA labels. (3) Featured collection category select. (4) Section visibility toggles. "Save All" → PATCH /api/admin/settings.

6. src/app/(admin)/admin/analytics/page.tsx — 'use client': date range picker (presets: Last 7 days / Last 30 days / This month / Custom). 4 sections:
   (1) Sales: revenue by day LineChart (Recharts, stroke #C2185B), total revenue + order count, avg order value.
   (2) Products: best sellers table (image + name + units sold + revenue), worst performers (low sales + high stock).
   (3) Customers: new vs returning PieChart, top 10 by spend table.
   (4) Abandoned Carts: CartItems older than 1 hour with no matching OrderItem (inner join by productId+variantId), grouped by userId/sessionId, show email (if logged in) + items + cart value + "Send Recovery Email" button.
   Export CSV per section (client-side).

7. src/app/api/admin/broadcast/route.ts — POST (MANAGER+, broadcastLimiter by adminId): { subject, body, audience: 'ALL'|'VIP'|'NEW'|'CITY', city? }. Fetch target User emails based on audience (VIP: total spent >10000, NEW: createdAt < 7 days). Send via sendEmail in batches of 50 with 100ms delay between batches. AuditLog "BROADCAST_SENT" with note "Sent to X recipients". Return { sentCount }.

8. src/app/(admin)/admin/notifications/page.tsx — 'use client': Two sections:
   (1) Email Templates: template selector → show current HTML in textarea → "Preview" Dialog → Save (note: this is a UI preview only — templates are React Email components in src/emails/, not DB-stored).
   (2) Broadcast: audience select + subject + body + estimated recipient count (fetched on audience change) + "Send Broadcast" (confirm dialog) → POST /api/admin/broadcast → toast. Recent broadcasts: last 10 AuditLog rows where action = 'BROADCAST_SENT' (date + admin + sentCount from note).

9. src/app/api/admin/audit-logs/route.ts — GET (MANAGER+): paginated audit logs. Filters: action (text search), adminId (select), dateFrom, dateTo. Include admin (name, email). Order: createdAt DESC.

10. src/app/(admin)/admin/audit-logs/page.tsx — 'use client': filters (action search + date range). DataTable: admin (avatar + name), action badge (CREATED=green, UPDATED=amber, DELETED=red, STATUS=blue, REFUNDED=orange, BROADCAST=purple — derive from action string prefix), targetType, targetId (truncated, click navigates if applicable), note, timestamp. Read-only.

11. src/app/(admin)/admin/settings/page.tsx — 'use client' (SUPER_ADMIN only — check session.user.adminRole on mount, redirect MANAGER/STAFF to /admin). Sections:
    - Store Info: name, contact email, phone, address.
    - PayFast: merchantId (masked input), merchantKey (masked), passphrase (masked), sandbox toggle (red WARNING "Live mode — real payments will be processed" when sandbox OFF).
    - COD: enable/disable toggle, default codFee note (per-zone fees managed in Shipping page).
    - Shipping: free shipping threshold (also on shipping page — editing here syncs there).
    - Gift Cards: enable/disable.
    - Reviews: "Auto-approve new reviews" toggle → StoreSettings.autoApproveReviews.
    - Maintenance Mode: toggle with red WARNING "This will hide the store from all visitors".
    - Admin Users: table of Admin records (name + email + role badge + isActive). "Add Admin" → Dialog (name, email, temp password, role select). Change role inline. Deactivate button.
    Debounced auto-save on toggle changes (500ms). Toast "Settings saved".

Show every file in full.
```

---

### PHASE 4 — Polish & Production

---

### TASK 17 — Loading Skeletons, Error Boundaries, 404

```
You are building Alaree Amour. Tasks 1-16 complete. This is Task 17 — all loading states, error pages, and 404.

Create every loading.tsx and error.tsx listed below. Each skeleton must visually match the real page layout using the shadcn Skeleton component. If a response is cut short, type "continue".

STOREFRONT LOADING SKELETONS:
1. src/app/(storefront)/loading.tsx — hero skeleton (h-[60vh]) + trust badges strip + occasion grid skeletons
2. src/app/(storefront)/products/loading.tsx — filter sidebar skeleton (w-56) + 8 ProductCard skeletons (image h-56 + 3 text lines each)
3. src/app/(storefront)/products/[slug]/loading.tsx — gallery skeleton h-96 left + product info skeleton right (h1 + price + variant selector + button)
4. src/app/(storefront)/cart/loading.tsx — 3 cart item skeletons + order summary skeleton
5. src/app/(storefront)/checkout/loading.tsx — stepper skeleton + form skeleton + summary skeleton
6. src/app/(storefront)/account/loading.tsx — welcome text skeleton + 3 stats cards + 3 mini order cards
7. src/app/(storefront)/account/orders/loading.tsx — 5 order row skeletons
8. src/app/(storefront)/account/orders/[id]/loading.tsx — items table skeleton + info cards skeleton + timeline skeleton
9. src/app/(storefront)/wishlist/loading.tsx — 6 ProductCard skeletons
10. src/app/(storefront)/search/loading.tsx — search result list skeletons

ADMIN LOADING SKELETONS:
11. src/app/(admin)/admin/loading.tsx — 4 StatsCard skeletons + chart skeleton h-64 + mini table skeleton (already created in Task 11 — confirm it's complete and consistent with this list)
12. src/app/(admin)/admin/orders/loading.tsx — filter tab skeletons + DataTable skeleton 8 rows
13. src/app/(admin)/admin/orders/[id]/loading.tsx — items table skeleton left + right column cards skeleton
14. src/app/(admin)/admin/products/loading.tsx — DataTable skeleton
15. src/app/(admin)/admin/inventory/loading.tsx — alert skeleton + DataTable skeleton
16. src/app/(admin)/admin/customers/loading.tsx — DataTable skeleton
17. src/app/(admin)/admin/reviews/loading.tsx — DataTable skeleton
18. src/app/(admin)/admin/discounts/loading.tsx — DataTable skeleton
19. src/app/(admin)/admin/returns/loading.tsx — top card skeleton + DataTable skeleton
20. src/app/(admin)/admin/analytics/loading.tsx — 4 chart skeletons
21. src/app/(admin)/admin/audit-logs/loading.tsx — DataTable skeleton
22. src/app/(admin)/admin/settings/loading.tsx — settings section card skeletons

ERROR BOUNDARIES ('use client'):
23. src/app/(storefront)/error.tsx — "Something went wrong" card, Try Again, Go Home buttons
24. src/app/(admin)/admin/error.tsx — "Admin panel error", Try Again, Go to Dashboard (already created in Task 11 — confirm it's in place and complete)
25. src/app/(auth)/error.tsx — "Authentication error", Go to Login (already created in Task 3 — confirm it's complete)

Note: src/app/not-found.tsx and src/app/error.tsx (root level) were created in Task 1. Confirm they are complete. Do not recreate; just reference them.

Show every file in full. Type "continue" if cut short.
```

---

### TASK 18 — Dark Mode Polish + Rate Limiting + Final Production Build

```
You are building Alaree Amour. Tasks 1-17 complete. This is Task 18 — final production polish.

Create/update these files with complete code:

1. Dark mode audit — provide complete corrected versions of components that may have hardcoded colors. Enforce strictly:
   - bg-card everywhere instead of bg-white / #fff
   - bg-background instead of bg-gray-50 / #F9FAFB
   - text-foreground, text-muted-foreground
   - border-border
   - brand-light fills: also add dark:bg-brand/20
   - Navbar stays bg-[#C2185B] — unchanged
   Show complete corrected files for: ProductCard, Navbar, Footer, CartDrawer, CheckoutStepper, OrderSummary, AdminSidebar, StatsCard, DataTable, OrderTimeline, AnnouncementBar.

2. src/app/(storefront)/layout.tsx — UPDATED (not new — this was created in Task 5): confirm maintenance-mode check is correct, add any dark mode fixes needed.

3. src/app/api/health/route.ts — GET: try db.$queryRaw`SELECT 1` → { status: 'ok', db: 'connected', uptime: process.uptime() }. If DB throws: { status: 'degraded', db: 'error', uptime } with 503.

4. Rate limiter additions — show complete updated files with rate limiters applied:
   - src/app/api/auth/register/route.ts — confirm authLimiter at top
   - src/app/api/auth/forgot-password/route.ts — confirm authLimiter at top
   - src/app/api/checkout/route.ts — confirm checkoutLimiter by userId or IP
   - src/app/api/products/[id]/reviews/route.ts — confirm reviewLimiter by userId
   - src/app/api/admin/broadcast/route.ts — confirm broadcastLimiter by adminId

5. Sonner toast audit — show complete updated files for all components missing toasts:
   - useCart: addItem → toast "Added to cart! 🛍", removeItem → toast "Item removed"
   - useWishlist: toggle → toast "Added to wishlist ❤️" / "Removed from wishlist"
   - CouponInput: success → toast "Coupon applied! You saved PKR X"
   - ReviewSection: success → toast "Review submitted — pending approval" or "Review published!"
   - AddressForm (account settings): save → toast "Address saved"
   - Admin order status update → toast "Order updated successfully"
   - Admin product save → toast "Product saved"
   - Admin settings save → toast "Settings saved"
   - Forgot/reset password → toast confirmations at each step

After all files, output the full build checklist:

## Build Checklist — Alaree Amour

### Before first run:
- [ ] npm install (all packages at pinned versions)
- [ ] npx shadcn@2.1.6 init + add all components
- [ ] Copy .env.example to .env and fill ALL values

### Environment setup:
- [ ] DATABASE_URL + DIRECT_URL — Supabase → Settings → Database → Connection String (pooled + direct)
- [ ] NEXTAUTH_SECRET — run: openssl rand -base64 32
- [ ] GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET — console.cloud.google.com → APIs → Credentials → add redirect URI: http://localhost:3000/api/auth/callback/google
- [ ] CLOUDINARY_CLOUD_NAME + CLOUDINARY_API_KEY + CLOUDINARY_API_SECRET — cloudinary.com → Dashboard
- [ ] PAYFAST_MERCHANT_ID + PAYFAST_MERCHANT_KEY + PAYFAST_PASSPHRASE — payfast.co.za → Dashboard → Integration → set PAYFAST_SANDBOX="true"
- [ ] SMTP_HOST=smtp.gmail.com + SMTP_PORT=587 + SMTP_USER + SMTP_PASS (16-char App Password from Google Account → Security → App Passwords) + SMTP_SECURE=false
- [ ] UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN — console.upstash.com → Create database → REST API tab

### Database:
- [ ] npx prisma generate
- [ ] npx prisma db push
- [ ] npx tsx prisma/seed.ts
- [ ] npx tsx prisma/seed-static-pages.ts  (run after Task 16 to populate StaticPage rows)

### Test dev flow:
- [ ] npm run dev → http://localhost:3000
- [ ] Register a new customer → verify WelcomeEmail received
- [ ] Browse products → add to cart (same product+variant, TWO different personalization texts) → confirm two separate cart lines, not merged
- [ ] Apply WELCOME10 coupon → confirm discount applied
- [ ] Apply FREESHIP coupon → confirm shipping becomes PKR 0
- [ ] Apply COUPLE200 twice as same customer → confirm second attempt rejected (CouponUsage row check)
- [ ] Purchase a gift card → apply it to an order smaller than the card balance → confirm partial deduction + GiftCardTransaction row + remainder charged via payment method
- [ ] Checkout with COD → verify order status = COD_PENDING + OrderConfirmedEmail sent
- [ ] Test PayFast sandbox: set PAYFAST_SANDBOX=true → use ngrok (ngrok http 3000) for ITN webhook → complete sandbox payment → confirm status → PAID + OrderConfirmedEmail sent
- [ ] Log in as admin@alareeamour.pk / Admin@123456 → update order PAID → PROCESSING → confirm valid; try PENDING_PAYMENT → DELIVERED → confirm 400 error
- [ ] Ship an order → confirm trackingNumber required + OrderShippedEmail sent
- [ ] Set order → REFUNDED without internalNote → confirm required validation
- [ ] Test forgot-password: request → receive email → click link → reset → log in with new password
- [ ] Restock a variant from 0 → confirm BackInStockNotification email fires (after transaction, not during)
- [ ] Customer submits return request on DELIVERED order → confirm ReturnRequest created → admin marks COMPLETE → confirm stock restored → admin marks Order REFUNDED → confirm AuditLog entry
- [ ] Test dark mode on storefront + admin
- [ ] Test mobile (360px) — navbar wordmark doesn't wrap, MobileNav visible, StickyAddToCart shows
- [ ] Run GET /api/health → confirm { status: 'ok', db: 'connected' }

### Before production deploy:
- [ ] Set NODE_ENV=production
- [ ] Set RESEND_API_KEY (resend.com → API Keys) + verify sending domain
- [ ] Update EMAIL_FROM to production domain
- [ ] Set PAYFAST_SANDBOX="false" → confirm production merchant credentials
- [ ] Set NEXTAUTH_URL to production domain
- [ ] Update Google OAuth redirect URI to production domain
- [ ] npx prisma migrate deploy on production DB
- [ ] Test PayFast ITN on production (PayFast dashboard → ITN logs)
- [ ] Consider PayFast IP allowlist for ITN endpoint (see production hardening note)
- [ ] Verify Cloudinary signed uploads work in production
- [ ] Check all environment variables are set in production host
```

---

## AUDIT NOTES v3 — All Changes from v2

**Schema fixes:**
- Added `NewsletterSubscriber` model to the main schema section (was referenced in Task 10 / Quick Reference but never defined in v2's schema block)
- Added `StaticPage` model to the main schema section (was created mid-project in Task 16 in v2, causing a surprise migration after Tasks 1-15 already assumed a fixed schema)
- Fixed `BackInStockNotification` variant and user relations to use `onDelete: SetNull` (v2 left these unspecified)
- Clarified `OrderItem.giftMessage` is now actually collected in checkout — it existed in v2's schema as a dead, never-populated column

**Package fixes:**
- Added `tsx@4.16.2` to the one-command install `--save-dev` block (v2's combined command omitted it despite listing it individually above)
- Removed `next-cloudinary` from the required install; documented as optional since no task actually uses `<CldImage>` or `<CldUploadWidget>` — only the server-side `cloudinary` package is used
- Noted `@react-email/components@0.0.22` pinning is intentional, not a typo

**Constants — filled in data that was only referenced, never defined:**
- Added the full `PAKISTAN_CITIES` list (v2 referenced this constant everywhere but never listed a single city)
- Added the full `CITY_TO_PROVINCE` mapping for every city
- Added the `ShippingZoneValue` type and full `CITY_TO_ZONE` mapping for every city, with documented `'OTHER'` fallback
- Added `MAX_GIFT_MESSAGE_LENGTH = 150` and `BCRYPT_ROUNDS = 12` as named constants

**Logic fixes:**
- Added `isSaleActive()` and `getEffectivePrice()` helpers to `src/lib/utils.ts` as the single shared source — v2 referenced `saleStart`/`saleEnd` fields throughout but never defined how to check if a sale is currently active, risking each component implementing slightly different (and inconsistent) logic
- Fixed `calculateCartTotal` to explicitly handle the `FREE_SHIPPING` coupon type (v2 only described `PERCENTAGE` and `FIXED` handling, leaving `FREE_SHIPPING` coupons functionally inert)
- Fixed the PayFast `amount` field to be `(total - giftCardDiscount).toFixed(2)`, not the full order total — v2's gift card partial-use rule was correct in prose but never connected to what value actually gets sent to PayFast, which would have double-charged customers who used a gift card on a PayFast order
- Fixed PayFast ITN body parsing: explicit `request.text()` + `URLSearchParams` instructions, since Next.js 14 App Router does not auto-parse `application/x-www-form-urlencoded` bodies the way older frameworks might
- Fixed the guest checkout schema to use a discriminated union: `addressId` is optional, inline address fields are required when it's absent — v2's checkout schema implied `addressId` was always required, which would break guest checkout entirely since guests have no saved addresses
- Fixed the back-in-stock email trigger to explicitly fire **after** the `$transaction` commits, never inside it — sending email inside a Prisma transaction risks duplicate sends if the transaction retries
- Fixed review eligibility to allow `DELIVERED` **or** `REFUNDED` orders — a refunded order still means the physical product reached the customer, so v2's `DELIVERED`-only rule would have incorrectly blocked legitimate reviews
- Clarified COD fee source: `ShippingRate.codFee` (per-zone, admin-configurable) takes priority; `COD_FEE_DEFAULT` constant is fallback only — v2 defined both with no rule for which wins
- Made `bcryptjs` rounds = 12 explicit everywhere passwords are hashed (register, seed, password reset) — v2 only specified this once in the register route
- Fixed stock restoration logic: `REFUNDED` status alone does NOT restore stock — only `CANCELLED` or a `ReturnRequest` reaching `COMPLETED` does, whichever happens first — this prevents double-restoring stock if a return was already completed before the order was marked refunded

**Task coverage gaps fixed:**
- Added the `/api/orders/[id]/returns` POST route to Task 9 — v2's account order detail page referenced this endpoint in prose but no task ever actually built it
- Added root `not-found.tsx` and `error.tsx` to Task 1 — both appeared in v2's file tree but were never assigned to any of the 18 tasks
- Added the storefront root `loading.tsx` to Task 17's checklist (it was listed in v2's file tree under the `(storefront)` group but missing from Task 17's skeleton list)
- Added `prisma/seed-static-pages.ts` as a standalone script so Task 16's "seed 6 StaticPage rows" instruction doesn't conflict with or require re-running the full Task 2 seed
- Fixed `collections/[slug]/page.tsx` to handle both the 4 named collection slugs AND category slugs (bracelets, rings, etc.) — v2 only handled the 4 named slugs, meaning any link to `/collections/bracelets` from the Footer or elsewhere would 404
- Clarified the Navbar wishlist icon: it's a `Link` to `/wishlist`, but still uses the `useWishlist` hook internally for the count badge — v2's phrasing ("plain Link... NOT the WishlistButton component") was ambiguous about whether the hook was allowed
- Clarified MobileNav's cart tab links to the `/cart` page, while `CartDrawer` remains the desktop slide-out pattern — v2 didn't distinguish these two cart UX patterns clearly enough for consistent implementation
- Fixed `OrderStatusBadge`'s description to explicitly state it imports `getOrderStatusColor` from `@/lib/utils` rather than listing inline colors that read like a second, competing color map
- Fixed `auth.ts`'s pattern to include an `events.signIn` placeholder with an explicit comment directing the actual cart-merge trigger to client-side code in `Providers.tsx` — v2's Cart Merge Rule said to use the `signIn` callback, but NextAuth's server-side `signIn` event doesn't reliably have access to the guest session cookie, so v3 moves the trigger to a client effect that fires on the auth state transition instead
- Fixed Task 18's storefront layout instruction to say "UPDATED — not new" since the file was already created in Task 5, avoiding confusion about whether to recreate it from scratch
- Added the `AuditLog` query pattern for the `orders/[id]` admin route (`targetType = 'Order' AND targetId = orderId`) so the "AuditLog mini feed" mentioned in the page description has a concrete data source
- Added gift message collection (`giftMessage` per order item) to Task 8's checkout schema and form, connecting the previously dead `OrderItem.giftMessage` schema field to an actual UI input
- Promoted `BCRYPT_ROUNDS` to a named constant in `src/constants/index.ts`, referenced consistently across register, seed, and password reset instructions

*End of Alaree Amour — Claude Project Instructions v3*

*Paste this entire file into your Claude Project knowledge base before starting any task.*