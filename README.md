# RankForge — SEO Backlinks & Guest Post Marketplace

A production-ready marketplace for SEO services (guest posts, backlinks, niche edits, link
insertions and SEO packages) built with Next.js, TypeScript, Tailwind CSS, PostgreSQL, Prisma and
a secure Paddle payment architecture.

## Features

**Storefront**
- Premium marketing pages: home, services catalog, category pages, pricing, about, FAQ, contact and legal pages
- SEO-friendly product URLs (`/guest-posts/premium-guest-post`), dynamic metadata, sitemap, robots.txt, Open Graph/Twitter cards, canonical URLs and Schema.org JSON-LD (Organization, Product, FAQ, Breadcrumb)
- Product search with filters (category, price, DA, DR, traffic, link type, delivery time, dofollow) and sorting (price, popular, newest, best selling)

**Ordering**
- Cookie-based cart with quantity management
- Checkout with billing details, per-product **dynamic campaign fields** (admin-configurable — no code changes needed), coupon codes, tax support and terms acceptance
- Secure campaign file uploads (type/size validated, stored outside the web root, authenticated downloads)
- Order lifecycle: Payment Pending → Paid → Processing → In Review → Completed / Cancelled / Refunded

**Payments (Paddle)**
- Server-side transaction creation via the Paddle Billing API (non-catalog prices)
- Paddle.js overlay checkout with the public client token only
- Webhook endpoint with HMAC-SHA256 signature verification, replay protection, timing-safe comparison and idempotent event processing
- Payment confirmation **only** via verified webhooks — the frontend is never trusted

**Customer dashboard**
- Overview stats (total/pending/completed orders, total spent), order list & details, campaign details, delivery reports, reviews for completed orders, profile, billing info, change password

**Admin dashboard**
- Revenue/orders/customers charts, best sellers, six KPI stats
- Order management: search, filter, status changes (with customer emails), internal notes, delivery reports, Paddle transaction IDs
- Product management with the campaign-field builder, categories, customers, payments, coupons (percentage/fixed, expiry, usage limits, product-specific), review moderation, site settings and editable email templates

**Security**
- bcrypt password hashing, JWT sessions in httpOnly cookies, role-based access control (middleware + server-side guards), Zod validation on every input, rate limiting, no secrets in the frontend

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env   # then fill in DATABASE_URL, AUTH_SECRET, etc.

# 3. Set up the database
npm run db:migrate     # apply migrations
npm run db:seed        # seed demo data

# 4. Run
npm run dev            # development
npm run build && npm start   # production
```

### Demo accounts (after seeding)

| Role     | Email                | Password       |
|----------|----------------------|----------------|
| Admin    | admin@example.com    | Admin1234!     |
| Customer | customer@example.com | Customer1234!  |

Demo coupons: `WELCOME10` (10% off, min $50) and `SAVE25` ($25 off, min $200).

## Paddle setup

1. Create a [Paddle](https://paddle.com) account (sandbox recommended for testing).
2. Set the environment variables in `.env`:
   - `PADDLE_API_KEY` — server-side API key (never exposed to the browser)
   - `PADDLE_CLIENT_TOKEN` — client-side checkout token
   - `PADDLE_WEBHOOK_SECRET` — webhook signing secret
   - `PADDLE_ENVIRONMENT` — `sandbox` or `production`
3. In the Paddle dashboard, add a webhook destination pointing to
   `https://your-domain.com/api/webhooks/paddle` subscribed to:
   `transaction.completed`, `transaction.payment_failed`, `transaction.canceled`, `adjustment.created`.

Until Paddle is configured, orders are created in **Payment Pending** and no payment is ever
faked — confirmation comes exclusively from verified webhooks.

You can exercise the full webhook flow locally with:

```bash
node scripts/test-webhook.mjs   # requires the app running and PADDLE_WEBHOOK_SECRET set
```

## Email

Set `EMAIL_SERVER` (SMTP connection string) and `EMAIL_FROM`. Without them, emails are logged to
the server console. All message content is editable in **Admin → Email Templates**.

## Architecture

```
src/
├── app/                  # Routes (App Router)
│   ├── (site)/           # Public storefront + auth + cart/checkout
│   ├── dashboard/        # Customer dashboard (protected)
│   ├── admin/            # Admin panel (ADMIN role only)
│   └── api/              # Webhooks, uploads, secure file downloads
├── actions/              # Server actions (auth, cart, checkout, admin…)
├── components/           # UI, layout, products, checkout, dashboard, admin
├── lib/
│   ├── auth/             # Sessions, password hashing, guards
│   ├── services/         # Products, orders, coupons, stats, settings,
│   │   ├── email/        # Templated notifications (SMTP configurable)
│   │   └── payment/      # Paddle config, API client, webhook orchestration
│   ├── validation/       # Zod schemas
│   └── campaign-fields.ts# Dynamic per-product order form system
└── middleware.ts         # Route protection
prisma/
├── schema.prisma         # 15+ models with relations, enums and indexes
└── seed.ts               # Realistic demo data
```

All money is stored as integer cents. Products with order history are archived (not deleted) to
preserve order integrity.
