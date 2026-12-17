# PrintFlow implementation record

## Scope and user decision

The approved landing hero, reference artwork and white/lime/charcoal identity are preserved. The pasted specification is archived in `docs/REQUEST.md`. The user explicitly said **“skip Supabase for now”**. This implementation therefore uses a real local SQLite database, local session authentication and private filesystem storage. It does not pretend to be connected to Supabase, hosted online, or operating a physical printer.

The core milestone is a functioning local customer-to-shop workflow. The full commercial roadmap remains larger than this milestone.

## Foundation — Implemented; automated validation included

- Next.js App Router, TypeScript, React, Tailwind utilities, Zod, React Hook Form, QR generation and Recharts.
- Central branding and proposed plans: `lib/brand.ts`.
- Homepage content, navigation, FAQ accordions, demo, contact, help and interim policy pages.
- SQLite schema version 1, parameterized statements, foreign keys and indexes: `lib/db.ts`; reviewable SQL snapshot: `migrations/001-local.sql`.
- Salted scrypt passwords, opaque hashed sessions, HttpOnly cookies, logout and server-side role/tenant checks.
- Email verification and email recovery: **Blocked/deferred** without an email/auth provider. The local UI says so. Host-side password reset is available.

## Shop setup — Implemented

- Resumable onboarding draft; business details, hours, accepted payment methods, services, rate multipliers, discount and tax settings.
- One shop per owner for this milestone; shop-specific 14-day trial and unique slug.
- QR PNG/SVG, copy link and browser-printable poster.
- Exact shop-code lookup and opt-in public search; QR camera scan when supported, with manual fallback.
- Trial/subscription/availability checks on the server before uploads and orders.

## Core printing — Implemented; integration and browser tests supplied

- Upload sessions with opaque credentials and expiration, private UUID storage paths, supported-format/signature checks, PDF parsing/page counts and image decoding.
- PDF/JPG/PNG only, 50 MB per file, 10 documents per order, 2,000 pages per document and 40 megapixels per image.
- Password-protected/corrupt PDFs are rejected. Active-content markers are rejected, but this is not a complete malware scanner. Production scanning remains deferred.
- Independent preferences, page ranges, duplicate-range deduplication, copies, paper, orientation, duplex, N-up, finishing and fit settings.
- Server-side integer-paise pricing; duplex sheet counts per copy/document; immutable order quote; pricing version conflicts.
- Transactional, idempotent order submission; shop-specific sequence number; hashed unguessable tracking token.
- Private order tracking, eligible cancellation and 5-second polling.
- Tenant-isolated shop queue, history, CSV, status machine and optimistic version checks.
- Authenticated document retrieval into browser blob previews. Native browser PDF controls are used in this milestone; a custom PDF.js thumbnail/selection viewer is **Not Started**.
- Print attempts are recorded separately. The browser print/download workflow requires the operator to verify settings and explicitly confirm physical success for every document.
- Independent cash/UPI verification, immutable full-payment record, receipt and completed-order gating. Automatic gateway payments/refunds are **Not Started**.
- Cleanup deletes actual objects, verifies removal, marks metadata and records failures for retry. Runs every minute while the server is running and at startup; maximum unresolved file retention is 7 days.

## Business tools — Implemented subset

- Actual-record metrics, verified revenue chart, order filters/history, CSV export.
- Staff invitation links, exact invited-email matching, manager/operator/cashier roles and access revocation.
- Owner support tickets, local admin inbox and signed-in author replies.
- Email invitations/notifications, custom roles, customer feedback and advanced notification preferences: **Not Started**.
- Multi-branch management: **Not Started**, explicitly shown as planned.

## SaaS administration — Implemented subset

- Admin accounts are provisioned through the trusted local CLI, never through public signup.
- Shop suspension/reactivation, manual verified subscription activation, billing records, owner list, storage/cleanup summaries, support and audit events.
- Admin API does not grant routine access to documents; ordinary shop permissions still apply.
- Configurable plan definitions are in source. Admin editing of plan entitlements, refunds, multiple branches, trial-abuse prevention across multiple identities and billing gateways remain **Not Started**.

## Launch — Blocked on external setup and pilot validation

- Supabase/cloud services: **Deferred by user**.
- HTTPS hosting, transactional email, authentication verification, backup policy, monitoring, upload malware scanning, public deployment and commercial policy review: **Not Started**.
- Physical printer test, first real shop/customer and first paying subscriber: **Blocked on real-world pilot**. Automated browser tests do not certify paper output.
- This local database/filesystem design needs a persistent single-node host; it must not be deployed unchanged to ephemeral Vercel functions. A cloud persistence adapter is needed first.

## Validation commands

`npm run check` — TypeScript.

`npm test` — pricing/ranges/state transitions plus an isolated real SQLite/API integration workflow: two shops, authorization failures, upload signatures, page count, server quote, idempotency, print confirmation, payment, immutable prices, invitation roles/revocation, subscription expiry, CSRF and actual object deletion.

`npm run test:e2e` — Edge/Chromium UI tests, using a separate temporary database and port 3001: registration/onboarding/QR, mobile customer upload/quote/order, owner queue/printing/payment/completion, receipt, public pages and responsive overflow. Stop the regular `next dev` server first; Next permits one development server per checkout.

`npm run build` — production compilation.

Tests never use real customer documents. They generate synthetic PDFs. Test print-success clicks validate the application state machine, not a real printer.

## Modified file groups

- `app/`: App Router, API, styling, SEO and error handling.
- `components/`: marketing, auth, onboarding, customer, dashboard, administration and demo interfaces.
- `lib/`: brand, prices, SQLite, authentication/authorization, cleanup and homepage content.
- `public/assets/`: preserved reference artwork and local licensed Inter font.
- `scripts/`: trusted admin/reset and cleanup commands.
- `tests/`: unit/integration and browser workflows.
- `legacy/`: preserved earlier static implementation. The root static server has been retired to prevent exposing private data.

Environment variables and deployment instructions are in `README.md` and `.env.example`.
