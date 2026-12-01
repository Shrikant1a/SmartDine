# Restivo — One Platform. Complete Restaurant Control.

**Restivo** is a full-stack, multi-portal restaurant operations and contactless QR ordering platform built by **ShriTech Pvt. Ltd.** It unifies customer table ordering, real-time kitchen display workflows, waiter service management, loyalty & feedback, and owner/manager analytics in a single secure web application.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Cache Components)
- **Language:** TypeScript 5 (strict mode)
- **Styling & UI:** Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Lucide Icons, Sonner Toasts, `next-themes` (Light / Dark mode)
- **State & i18n:** Zustand (persisted language & cart state), full **English (EN)** & **मराठी (MR)** localization
- **Charts & Analytics:** Recharts, Excel/CSV daily & customer report exports
- **Backend & Database:** Supabase (PostgreSQL, Auth, Realtime, Storage, Row Level Security)
- **Payments:** Razorpay (Server-side order creation, payment verification, & webhook HMAC validation)
- **Messaging:** WhatsApp Business Cloud API (order & review notifications)
- **Testing & Verification:** Vitest, ESLint 9, TypeScript compiler, bundle secret checks

---

## Core Portals & Features

### 1. Platform Landing Page (`/`)
- Dynamic restaurant branding, live open/closed status, address, and contact details.
- Responsive mobile navigation drawer (`HomeMobileDrawer`) with quick section/portal links, **English / मराठी** switcher, **Light / Dark** mode toggle, and **Admin / Owner Sign In**.
- **Live Portals & Access Points** and **Restivo Capabilities** showcase.

### 2. Customer QR Table Ordering (`/menu/[token]`, `/menu`, `/cart`, `/checkout`, `/order/[id]`, `/review/[orderId]`)
- **Signed QR Verification:** Each table has a unique HMAC-signed QR token that issues an `httpOnly` signed table session cookie.
- **Interactive Menu:** Dynamic restaurant name in header, table indicator, Wi-Fi credentials modal, and one-tap **Call Waiter** / table assistance requests.
- **Smart Filtering:** Search bar, category tabs, and **Veg** / **Non-Veg** dietary filter pills.
- **Customization & Cart:** Item variants (e.g., Small/Medium/Large), add-ons, special instructions, and persistent cart.
- **Payments & Tracking:** Pay online via **Razorpay** or **Pay at Table (Cash)**, followed by real-time order progress tracking (`Placed` → `Preparing` → `Ready` → `Served`).
- **Loyalty & Reviews:** Digital stamp cards, scratch-card rewards, and feedback / Google Review redirection.

### 3. Kitchen Display System (`/kitchen` & `/admin/kitchen`)
- Real-time order board powered by Supabase Realtime + polling fallback.
- Instant **Web Audio / HTML5 chime alerts** for new orders (`useStaffAlertSound`).
- Status progression controls (`New` → `Preparing` → `Ready`).
- Portal-specific sign-in branding when accessed via `/kitchen`.

### 4. Waiter Service Portal (`/waiter` & `/admin/waiter`)
- Live table assistance queue (**Call Waiter**, **Water**, **Cutlery**, **Clean Table**) with chime alerts.
- Ready-to-serve dish pickup list and cash payment collection workflow.
- Live table occupancy overview.

### 5. Owner & Manager Admin Console (`/admin/*`)
Role-protected dashboard (`owner` and `manager`, with sensitive settings/staff controls restricted to `owner`):
- **12 Admin Routes:**
  - `/admin` — Overview (today's sales, orders, average order value, 7-day & 4-week charts, top dishes, daily report export)
  - `/admin/orders` — Live order management, status updates, cash marking, refunds
  - `/admin/kitchen` — Embedded Kitchen Display
  - `/admin/waiter` — Embedded Waiter Portal
  - `/admin/menu` — Dish creation, pricing, GST %, variants, add-ons, image uploads, stock toggles
  - `/admin/categories` — Category management & ordering
  - `/admin/tables` — Table CRUD, QR code generation, and token regeneration
  - `/admin/customers` — Customer CRM, visit history, and CSV export
  - `/admin/staff` — Create staff accounts, change roles, activate/deactivate, delete non-owner staff profiles, and view audit logs
  - `/admin/reports` — Sales analytics & CSV/Excel report downloads
  - `/admin/feedback` — Customer ratings & WhatsApp review follow-ups
  - `/admin/settings` — Restaurant branding, GST/service charges, Wi-Fi, WhatsApp numbers, Google Review link, and **OTP-Verified Owner Password Change** (via registered email or configured mobile)
- **Mobile Navigation Drawer (`AdminMobileDrawer`):** Slide-in left drawer on mobile with all 12 navigation links, **Language (EN / मराठी)**, **Appearance (Light / Dark)**, **Alert Sound (ON / OFF)**, staff profile badge, and **Sign Out**.
- **Live Alert System:** Persistent header notification bell and real-time toast + audio chime notifications across admin pages.

---

## Security & Architecture

- **Authentication & RBAC:** Supabase Auth with server-side role verification (`owner`, `manager`, `kitchen`, `waiter`) in layouts and API route handlers.
- **Row Level Security (RLS):** Enabled across all 14 PostgreSQL tables with role-scoped policies.
- **Server-Side Integrity:** Menu prices, GST, service charges, and stock deductions are computed atomically on the server via Postgres RPC (`0004_order_creation_rpc.sql`).
- **Signed Tokens:** Table QR tokens and session cookies are protected with HMAC-SHA256 signatures and timing-safe comparisons.
- **Input Validation & Rate Limiting:** Zod schemas validate all API payloads alongside route-level rate limiting.

---

## Project Structure

```text
├── docs/                         # Architecture, Database, Spec, WhatsApp, Deployment & CI/CD docs
├── public/                       # Static assets & alert audio chimes (/audio/order-chime.wav, service-chime.wav)
├── scripts/                      # CI smoke tests & bundle secret scanner
├── supabase/
│   ├── migrations/               # Sequential SQL migrations (0001 to 0007)
│   └── seed.sql                  # SQL seed helper
├── tests/
│   ├── unit/                     # Vitest unit suites (pricing, RBAC, QR security, analytics, loyalty, etc.)
│   └── integration/              # RLS & HTTP security verification scripts
└── src/
    ├── app/
    │   ├── (auth)/               # /login, /bootstrap, /unauthorized
    │   ├── (customer)/           # /menu, /menu/[token], /cart, /checkout, /order/[id], /review/[orderId]
    │   ├── (kitchen)/            # /kitchen
    │   ├── (owner)/              # /admin/* (12 admin routes)
    │   ├── (waiter)/             # /waiter
    │   ├── api/                  # REST & webhook endpoints (admin, auth, kitchen, orders, payments, waiter, etc.)
    │   └── page.tsx              # Public landing page (/)
    ├── components/               # UI primitives, customer, dashboard, home, kitchen, waiter, shared
    ├── constants/                # Role definitions & permission matrices
    ├── hooks/                    # useLanguage, useStaffAlertSound, useCart, etc.
    ├── lib/                      # Auth session, Supabase clients, Razorpay, WhatsApp, QR security, Zod schemas
    ├── services/                 # Server-side business logic & seed script
    └── types/                    # TypeScript database & domain types
```

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and populate your credentials:
```bash
cp .env.example .env.local
```

| Variable | Visibility | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anonymous/public key |
| `NEXT_PUBLIC_SITE_URL` | Public | Base app URL (e.g. `http://localhost:3000`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Supabase admin client key |
| `QR_TOKEN_SECRET` | Server-only | High-entropy secret (32+ chars) for QR token HMAC |
| `TABLE_SESSION_SECRET` | Server-only | High-entropy secret (32+ chars) for table session cookies |
| `OWNER_BOOTSTRAP_SECRET` | Server-only | One-time secret for `/bootstrap` owner setup |
| `RAZORPAY_KEY_ID` | Server-only | Razorpay API Key ID |
| `RAZORPAY_KEY_SECRET` | Server-only | Razorpay API Key Secret |
| `RAZORPAY_WEBHOOK_SECRET` | Server-only | Razorpay webhook signature secret |
| `WHATSAPP_TOKEN` | Server-only | Meta WhatsApp Business Cloud API token (optional) |
| `WHATSAPP_PHONE_NUMBER_ID` | Server-only | Meta WhatsApp Phone Number ID (optional) |
| `WHATSAPP_VERIFY_TOKEN` | Server-only | Meta webhook verify token (optional) |

> **Never commit `.env.local` or any private keys to version control.**

### 3. Apply Database Migrations
Run the SQL migrations in order inside your Supabase SQL Editor or via Supabase CLI:
1. `supabase/migrations/0001_initial_schema.sql` — 14 core tables, constraints, indexes, and triggers.
2. `supabase/migrations/0002_rls_policies.sql` — Enables RLS on all 14 tables with role-scoped policies.
3. `supabase/migrations/0003_functions_and_realtime.sql` — Order transition guard triggers, public RPCs, and Realtime publication.
4. `supabase/migrations/0004_order_creation_rpc.sql` — Atomic server-side order creation, pricing, GST, and stock deduction RPC.
5. `supabase/migrations/0005_storage_bucket.sql` — Public `menu-images` Storage bucket and upload policies.
6. `supabase/migrations/0006_whatsapp_consent.sql` — Adds `whatsapp_consent` flag on `orders`.
7. `supabase/migrations/0007_security_and_performance_hardening.sql` — Hardens internal helper permissions and adds FK indexes.

### 4. Seed Demo Data (Repeatable)
Run the idempotent TypeScript seed script once `QR_TOKEN_SECRET` is configured:
```bash
npm run seed
```
Seeds demo restaurant data, categories (`Starters`, `Indian Food`, `Pizza and Burger`, `Beverages`, `Desserts`), menu items with variants/add-ons, and tables (`T1`–`T5`) with hashed QR tokens.

### 5. Bootstrap the Initial Owner Account
1. Start the development server: `npm run dev`
2. Open `http://localhost:3000/bootstrap`
3. Enter your `OWNER_BOOTSTRAP_SECRET`, restaurant name, owner name, email, and password.
4. Once an active `owner` exists, `/bootstrap` and `POST /api/auth/bootstrap` automatically lock.
5. Sign in at `http://localhost:3000/login`.

---

## Available Scripts & Verification

```bash
npm run dev              # Start Next.js development server
npm run build            # Create production Next.js build
npm run start            # Start production server
npm run typecheck        # Run TypeScript strict type-checking (tsc --noEmit)
npm run lint             # Run ESLint across the codebase
npm test                 # Run Vitest unit test suites (12 files, 40 tests)
npm run seed             # Seed initial demo restaurant, menu, and tables
npm run verify:rls       # Run live RLS negative verification against Supabase
npm run verify:http      # Run HTTP security smoke checks
npm run verify:secrets   # Scan client bundle to ensure no server secrets leak
npm run verify:ci-smoke  # Run CI HTTP smoke verification
```

---

## Portal Routes Reference

| Route | Portal / Purpose | Access |
|---|---|---|
| `/` | Platform Landing & Access Hub | Public |
| `/menu/[token]` | Customer Table QR Menu | Public (Signed QR / Table Session) |
| `/menu` | Customer Menu | Public (Active Table Session) |
| `/cart` & `/checkout` | Cart & Order Checkout | Public (Active Table Session) |
| `/order/[id]` | Live Order Tracking | Public (Order Session) |
| `/review/[orderId]` | Customer Feedback & Rewards | Public |
| `/login` | Portal-Aware Staff Sign In | Public |
| `/bootstrap` | One-Time Owner Setup | Locked after initial owner |
| `/kitchen` | Kitchen Display System | `owner`, `manager`, `kitchen` |
| `/waiter` | Waiter Service Portal | `owner`, `manager`, `waiter` |
| `/admin` | Owner & Manager Dashboard | `owner`, `manager` |
| `/api/health` | Health & DB Connectivity Check | Public |

---

## Project Documentation
- [Product & Technical Specification](docs/SPEC.md)
- [System Architecture & Security](docs/ARCHITECTURE.md)
- [Database Schema & RLS Matrix](docs/DATABASE.md)
- [WhatsApp Business Cloud API Setup](docs/WHATSAPP_SETUP.md)
- [Production Deployment & Pilot Checklist](docs/DEPLOYMENT.md)
- [CI/CD Pipeline Guide](docs/CICD.md)
