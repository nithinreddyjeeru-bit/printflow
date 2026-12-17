# Product Requirements Document (PRD): PrintFlow by MECHEEN

**Version:** 1.0 (Aligned with Local Pilot Milestone & Commercial Roadmap)  
**Date:** December 16, 2026  
**Product:** PrintFlow (`lib/brand.ts` configurable)  
**Company:** MECHEEN  
**Source of Truth:** `docs/REQUEST.md`, `docs/IMPLEMENTATION.md`, `migrations/001-local.sql`, `lib/pricing.ts`, `lib/security.ts`, `app/api/[...path]/route.ts`

---

## 1. Executive Summary & Vision

**PrintFlow** is a QR-based document printing and shop-operations SaaS platform built for local Xerox/print shops, campus print centres, stationery stores, and institutional print desks.

Today, walk-in printing relies on ad-hoc WhatsApp/chat transfers: customers expose personal phone numbers, repeat print instructions verbally, lose track of requests, and crowd the counter asking *"Is it ready?"*. Print shop staff lose time hunting through chat threads and manually recalculating charges.

**PrintFlow replaces back-and-forth messaging with one connected workflow:**
- **Customers** scan a shop's unique QR code (or enter its shop code), upload documents directly in the mobile browser with **no app download and no mandatory account**, configure per-document print preferences, view a verified price upfront, and track live order status via a private unguessable link.
- **Print Shops** manage an organized, tenant-isolated order queue with verified operator print checklists, cash/UPI payment verification, printable receipts, QR poster generation, staff roles, and verified revenue analytics.
- **MECHEEN (Platform Admin)** governs tenant onboarding, manual/verified SaaS subscriptions, storage cleanup telemetry, support tickets, and security audit logs.

### Current Milestone Scope
The current codebase implements a **complete local-pilot milestone** backed by Node.js, Next.js App Router, SQLite (`node:sqlite`), and private local filesystem storage (`PRINTFLOW_DATA_DIR`), explicitly deferring cloud hosting (Supabase), transactional email, payment gateway webhooks, and silent desktop printing agents.

---

## 2. Target Users & Roles (RBAC)

| Role | Portal | Authentication | Core Permissions & Constraints |
| :--- | :--- | :--- | :--- |
| **Guest Customer** | Customer QR Portal (`/print`, `/s/[slug]`, `/track/[token]`) | None (scoped opaque upload token + 64-hex private tracking token) | Discover open shops, upload up to 10 docs, configure per-doc preferences, get server quote, place order, track status, cancel while `Submitted`, view receipt after payment. Cannot access other orders or shop internals. |
| **Shop Owner** | Shop Dashboard (`/dashboard/*`, `/onboarding`) | Email + scrypt password (`HttpOnly` `pf_session` cookie) | Full control of their shop: onboarding, pricing/rates, hours/settings, QR centre, orders, print confirmation, payment verification, revenue analytics, team invitations/revocation, subscription/support. (1 shop per owner in current milestone.) |
| **Manager** | Shop Dashboard (`/dashboard/*`) | Invited account matching exact email | `read`, `process`, `documents`, `payments`, `revenue`. Can manage orders, print attempts, payments, and view revenue; cannot edit shop pricing/settings or team. |
| **Print Operator** | Shop Dashboard (`/dashboard/orders`, `/dashboard/queue`) | Invited account matching exact email | `read`, `process`, `documents`. Can view orders, preview/print documents, record print attempts, and advance order workflow states; cannot verify payments or view revenue metrics. |
| **Cashier** | Shop Dashboard (`/dashboard/orders`) | Invited account matching exact email | `read`, `payments`. Can view orders and independently verify cash/UPI payments; cannot download/preview customer documents or change print status. |
| **Super Admin** | Admin Portal (`/admin/*`) | Dedicated account promoted via `npm run admin -- promote` | Platform-wide tenant governance (`shops`, `owners`, `subscriptions`, `billing`, `support`, `storage`, `audit`). **Does not** receive routine access to customer document files. |

---

## 3. Four-Portal Architecture

1. **Public Website & Demo (`/`, `/demo`, `/features`, `/how-it-works`, `/pricing`, `/contact`, legal/policy pages)**  
   White / lime (`#d6ff80`) / charcoal (`#191a1d`) Bento marketing experience with preserved hero composition (`lib/hero.html`), interactive dashboard preview, FAQ accordion, and an isolated 20-page pricing/workflow demo (`/demo`).
2. **Customer QR Portal (`/print`, `/s/[slug]`, `/track/[token]`, `/track/[token]/receipt`)**  
   Mobile-first no-login ordering flow, upload progress, per-document configuration, verified quote, live 5-second polling order stepper, and printable receipt.
3. **Shop Management Dashboard (`/onboarding`, `/dashboard/*`)**  
   Resumable 4-step shop setup, live orders table, 6-column Kanban queue, order detail with operator print confirmation, cash/UPI payment verification, 7-day Recharts revenue chart, CSV export, QR poster generator, and team invites.
4. **MECHEEN Super Admin Portal (`/admin/*`)**  
   Shop suspension/reactivation, manual 30-day subscription activation, subscription billing ledger, owner directory, support inbox with replies, storage cleanup trigger, and audit trail.

---

## 4. Functional Requirements

*Status tags indicate **[Pilot: Implemented]** vs. **[Roadmap: Deferred / Planned]**.*

### FR-1: Authentication & Account Security
- **FR-1.1 [Pilot]** Owners/staff register with full name, mobile (optional), unique lowercase email, password (12–128 chars, confirmed), and terms acceptance. Passwords hashed with salted `scrypt` (`timingSafeEqual` verification).
- **FR-1.2 [Pilot]** Opaque 256-bit session tokens stored SHA-256 hashed in `sessions` with 7-day expiry and `HttpOnly; SameSite=Lax` cookie (`pf_session`).
- **FR-1.3 [Pilot]** Admin privileges cannot be self-registered; provisioned exclusively via host CLI (`npm run admin -- promote <email>`). Host CLI also supports password reset (`PRINTFLOW_RESET_PASSWORD` + `npm run admin -- reset-password <email>`), invalidating active sessions.
- **FR-1.4 [Roadmap]** Email verification (`/verify-email`) and self-serve email password recovery (`/forgot-password`, `/reset-password`) — deferred until transactional email/auth provider integration.

### FR-2: Shop Onboarding & Configuration
- **FR-2.1 [Pilot]** Resumable onboarding draft saved automatically to `onboarding` table across 4 steps:
  1. Business details (shop name, unique lowercase slug `3–60` chars `[a-z0-9-]`, phone, address).
  2. Hours & payments (`Asia/Kolkata` open/close times, active weekdays, accept-orders toggle, accept-outside-hours toggle, cash toggle, optional merchant UPI ID, public directory opt-in).
  3. Services & pricing (B&W rate, Colour rate, Stapling/Spiral binding rates, minimum order, A4/A3/Legal multipliers where `0` disables a paper size, bulk discount threshold & percentage, tax %, and toggles for colour/duplex/stapling/spiral).
  4. Review & activate (starts 14-day shop-specific trial; no card required).
- **FR-2.2 [Pilot]** Updating pricing or settings increments `shops.version`, preventing stale-price checkouts (`409 Conflict`). Historical order quotes remain immutable.
- **FR-2.3 [Pilot]** QR Centre (`/dashboard/qr`) generates shop portal QR (`NEXT_PUBLIC_APP_URL/s/<slug>`) with PNG download, SVG download (`/api/shops/:id/qr?format=svg`), copy link, and printable A4 counter poster.
- **FR-2.4 [Roadmap]** Multi-branch management (`branches` workspace) and custom domain/logo branding.

### FR-3: Shop Discovery & Availability Gating
- **FR-3.1 [Pilot]** `/print` supports exact shop-code (`slug`) lookup, opt-in public name search (`settings.public = true`), and in-browser QR camera scanning via `BarcodeDetector` (with manual fallback).
- **FR-3.2 [Pilot]** Server enforces availability (`available()` in `lib/security.ts`) on upload session creation, file upload, quoting, and order placement: shop must be `active`, within active paid `renewal` or `trial_end`, `settings.accepting === true`, and within opening hours/days unless `outsideHours === true`.

### FR-4: Document Upload, Validation & Preview
- **FR-4.1 [Pilot]** Customer requests an opaque `upload-session` (`POST /api/shops/:id/upload-session`, valid 2 hours, single-use upon order submission).
- **FR-4.2 [Pilot]** Upload validation (`POST /api/files`):
  - Allowed formats: **PDF**, **JPG/JPEG**, **PNG** only (verified via magic bytes / `pdf-lib` / `sharp`, not filename alone).
  - Limits: **50 MB** per file, **10 documents** per order, **1–2,000 pages** per PDF, **40 megapixels** max per image (single-frame only).
  - Rejects encrypted/password-protected/corrupt PDFs and PDFs containing active-content markers (`/JavaScript`, `/JS`, `/Launch`, `/EmbeddedFile`, `/OpenAction`, `/AA`).
  - Stored on private disk under UUID filename (`mode: 0o600`), never publicly served.
- **FR-4.3 [Pilot]** Authenticated/scoped document retrieval (`GET /api/files/:id`) sets `Content-Security-Policy: sandbox` and `Cache-Control: no-store`; client renders into ephemeral Blob URL modal preview (`Preview`) with browser Print trigger. Customers can delete unsubmitted files (`DELETE /api/files/:id`).
- **FR-4.4 [Roadmap]** Dedicated malware AV scanning pipeline and custom PDF.js thumbnail/page-selection viewer.

### FR-5: Print Configuration & Server-Side Pricing Engine
- **FR-5.1 [Pilot]** Per-document preferences (`preferencesSchema` in `lib/pricing.ts`):
  - `range`: page range string (e.g., `1-3, 5` or empty for all pages; parsed, bounds-checked, and deduplicated via `pagesFromRange`).
  - `copies`: `1–100`.
  - `colour`: `bw` | `colour` (validated against shop `colourEnabled`).
  - `paper`: `A4` | `A3` | `Legal` (validated against multiplier `> 0`).
  - `duplex`: `true` | `false` (validated against `duplexEnabled`).
  - `orientation`: `portrait` | `landscape`.
  - `perSheet` (N-up): `1` | `2` | `4`.
  - `finishing`: `none` | `staple` | `spiral` (validated against shop toggles).
  - `fit`: boolean (fit to page).
- **FR-5.2 [Pilot]** Integer-paise server-side pricing (`quoteOrder`):
  - `perCopy = ceil(selectedPages / perSheet)`
  - `sides = perCopy * copies`
  - `sheets = ceil(perCopy / (duplex ? 2 : 1)) * copies` (duplex saves physical paper; printing charge remains per printed side)
  - `printing = round(rate[colour] * paperMultiplier) * sides`
  - `finishing = finishingRate * copies`
  - Bulk discount applied if total `sides >= discountAt`; `minimum` order floor applied before `taxBps`.
- **FR-5.3 [Pilot]** `POST /api/orders` recomputes quote server-side (ignoring any client-sent totals), validates `version === shop.version`, requires `retention === true`, enforces `(upload_id, idempotency, tracking_hash)` idempotency, assigns sequential shop order number (`PF-0001`), and freezes quote + rate snapshot on the order.

### FR-6: Order Lifecycle, Operator Print Confirmation & Tracking
- **FR-6.1 [Pilot]** Allowed state transitions (`lib/pricing.ts`):
  - `Submitted` → `Accepted` | `Rejected` | `Cancelled`
  - `Accepted` → `In Queue` | `On Hold` | `Cancelled`
  - `In Queue` → `Printing` | `On Hold` | `Cancelled`
  - `Printing` → `Ready` | `Failed` | `On Hold`
  - `On Hold` → `In Queue` | `Cancelled`
  - `Failed` → `In Queue` | `Cancelled`
  - `Ready` → `Completed`
  - Terminal states (`Completed`, `Cancelled`, `Rejected`) cannot reopen.
- **FR-6.2 [Pilot]** Optimistic concurrency (`version` check returning `409` on stale updates) and mandatory `reason` for `Rejected`, `Cancelled`, `Failed`, and `On Hold`.
- **FR-6.3 [Pilot]** Physical print confirmation gate:
  - Order must be in `Printing` to start a `print_jobs` attempt.
  - Closing the browser print dialog **never** marks a document printed; operator must explicitly confirm `succeeded` or `failed`.
  - Transitioning to `Ready` is blocked (`409`) unless every document in the order has at least one `succeeded` print job.
- **FR-6.4 [Pilot]** Customer tracking (`/track/[token]`) polls every 5 seconds, shows 6-stage progress (`OrderStepper`), document list, history timeline, UPI payment deep-link (if configured and unpaid), and self-cancel while `Submitted`.
- **FR-6.5 [Roadmap]** Silent/automated local Desktop Print Agent (`PrintFlow Bridge`) and SMS/WhatsApp/Email status notifications.

### FR-7: Payments & Receipts
- **FR-7.1 [Pilot]** Transitioning to `Completed` is blocked (`409`) until payment is verified (`orders.payment === 'Paid'`).
- **FR-7.2 [Pilot]** Staff (`owner`, `manager`, `cashier`) independently confirm full payment receipt (`cash` or `upi`, with mandatory transaction reference for UPI), creating an immutable `payments` record (`UNIQUE(order_id)`).
- **FR-7.3 [Pilot]** Printable receipt (`/track/[token]/receipt` and dashboard order receipt) clearly marked as a payment receipt (not a tax invoice).
- **FR-7.4 [Roadmap]** Automated Razorpay/UPI gateway webhooks and platform-managed refunds.

### FR-8: Business Management, Team & Admin
- **FR-8.1 [Pilot]** Dashboard views: Overview, Live orders, Print queue (Kanban), Order history, Services & pricing, Payments, Revenue (7-day verified payment bar chart + CSV export), QR centre, Team, Subscription, Settings, Help & support.
- **FR-8.2 [Pilot]** Team invitations (`POST /api/shops/:id/team`): 48-hour token URL shared manually, enforces plan staff seats (`Basic: 1`, `Pro: 5`, `Business: 15`), requires exact invited email match on acceptance, supports owner access revocation/reactivation (`PATCH`).
- **FR-8.3 [Pilot]** SaaS Billing & Admin (`/admin/*`): No automatic charges. Admin manually activates 30-day paid plan cycles with verified payment reference (`billing` table), suspends/reactivates tenants, manages support tickets/replies, inspects audit logs, and triggers storage cleanup.
- **FR-8.4 [Roadmap]** Automated SaaS subscription checkout, admin plan-entitlement editor, multi-identity trial abuse prevention, and customer insights module.

### FR-9: Document Retention & Automated Cleanup
- **FR-9.1 [Pilot]** File expiration rules:
  - Abandoned uploads: **24 hours** after upload.
  - Terminal orders (`Completed`, `Cancelled`, `Rejected`, customer cancel): `delete_after` shortened to **24 hours** from terminal state.
  - Unresolved orders: maximum **7 days** from submission.
- **FR-9.2 [Pilot]** Expired files immediately return `410 Gone` on retrieval. Cleanup worker (`lib/cleanup.ts`, plus `npm run cleanup` CLI) runs at server startup and every 60 seconds while online, deletes physical bytes, verifies removal, sets `deleted = 1`, logs outcomes in `cleanup_log`, and retries failures.

---

## 5. Non-Functional Requirements

- **Security & Isolation:**
  - All mutations enforce same-origin/CSRF verification (`sameOrigin` in `lib/security.ts`).
  - Security headers in `next.config.ts`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: SAMEORIGIN`.
  - Parameterized SQLite queries (`node:sqlite` prepared statements) with `foreign_keys = ON` and `WAL` mode.
  - Rate limiting (`limits` table): login (`10/15m` per email hash), registration (`50/60m`), upload sessions (`200/60m` per shop), file uploads (`30/60m` per session), contact form (`50/60m` + honeypot).
  - Strict tenant isolation: every shop/order/file route verifies shop membership/ownership or exact tracking/upload credential hash.
- **UX, Accessibility & Responsiveness:**
  - Consistent white/lime/charcoal Bento visual language (`Inter` variable font, tabular numbers for quotes/tables).
  - Full mobile responsiveness down to `390px` viewport without horizontal overflow.
  - Keyboard focus-visible outlines, ARIA dialog/tablist/status semantics, and `@media print` stylesheets for A4 QR posters and payment receipts.
- **Deployment Constraint:**
  - Current local-pilot architecture requires a persistent single-node runtime with writable disk (`PRINTFLOW_DATA_DIR`) and must **not** be deployed unchanged to ephemeral serverless functions (e.g., Vercel) without implementing a cloud database + object storage adapter.

---

## 6. SaaS Pricing & Plans (`lib/brand.ts`)

| Plan | Proposed Price | Staff Seats | Branches (Current / Planned) | Trial |
| :--- | :--- | :--- | :--- | :--- |
| **Basic** | ₹199 / month | 1 staff account | 1 / 1 | 14 days free |
| **Pro** *(Featured)* | ₹399 / month | 5 staff accounts | 1 / 1 | 14 days free |
| **Business** | ₹699 / month | 15 staff accounts | 1 / 3 (multi-branch planned) | 14 days free |

---

## 7. Data Model Overview (`migrations/001-local.sql`)

20 SQLite tables (`PRAGMA user_version = 1`):
- **Identity & Tenancy:** `users`, `sessions`, `shops`, `members`, `invitations`, `onboarding`
- **Uploads & Orders:** `uploads`, `files`, `orders`, `order_documents`, `history`, `print_jobs`, `payments`
- **Operations, Billing & Governance:** `support`, `support_messages`, `billing`, `audit`, `limits`, `cleanup_log`

---

## 8. Release Roadmap & Launch Readiness

| Phase | Scope | Status |
| :--- | :--- | :--- |
| **Phase 1: Local Pilot** | Full end-to-end QR upload, server pricing, shop queue, print confirmation, cash/UPI verification, receipts, retention worker, team RBAC, admin portal, responsive Bento UI | **Implemented & Validated** |
| **Phase 2: Production Hosting & Auth** | Cloud DB/object storage adapter (e.g., Supabase/Postgres + S3/R2), HTTPS deployment, email verification/recovery, upload AV malware scanning, automated backups & monitoring | **Not Started (Deferred)** |
| **Phase 3: Commercial Growth** | Automated payment/subscription gateway (Razorpay/UPI), multi-branch management, customer notifications (WhatsApp/SMS/Email), desktop silent print bridge, legal policy review | **Not Started** |

---

## 9. Verification & Acceptance Criteria

Automated software checks (`npm run check`, `npm test`, `npm run test:e2e`, `npm run build`) verify:
1. Page range parsing, paise pricing math, duplex sheet vs. printed side calculation, and state-machine guards.
2. Real SQLite persistence, cross-tenant `403` isolation, magic-byte file rejection, quote immutability after shop rate edits, idempotent order creation, optimistic locking (`409`), role enforcement, CSRF rejection, and verified byte deletion.
3. End-to-end Playwright browser workflow from owner registration/onboarding/QR → mobile customer upload/quote/order → owner queue/print confirmation/payment/completion → customer receipt, plus mobile overflow (`<= innerWidth`) across public pages.
4. **Physical Pilot Gate:** Automated tests use synthetic PDFs; launch sign-off requires real-world shop testing on physical printers, LAN/HTTPS QR scanning on mobile phones, and counter payment reconciliation.
