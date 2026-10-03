# Launch pathway and Provider Pro paywall

Status: proposal, 2026-10-03. Decisions below were confirmed by the owner; open items are listed at the end.

## Confirmed decisions

| Topic | Decision |
|---|---|
| Model | **Provider Pro** subscription. Core stays free, so the "zero commission" pitch in `docs/provider-value-proposition.md` stays true. |
| Gated areas | Online payments (Razorpay), team / multi-location, analytics and growth tools, and a free-tier booking limit. |
| Billing | **Razorpay Subscriptions**, INR, UPI autopay and cards. |

## Free vs Pro

| | Free | Pro |
|---|---|---|
| Public profile, directory listing, WhatsApp booking | Yes | Yes |
| Bookings per month | Up to **N** (proposed 20) | Unlimited |
| Online prepayment via Razorpay Route | No (WhatsApp fallback only) | Yes |
| Team booking, shared locations, multiple practitioners | 1 practitioner, 1 location | Yes |
| Provider analytics, growth tools | Basic counts | Full |
| Articles, inbox | Yes | Yes |

Rules:

- Never lock out existing Clients or history. Over-limit or lapsed providers keep read access, existing Appointments, and their public profile.
- Lapsed Pro degrades to Free: new bookings beyond the limit are blocked, online payment is switched to the WhatsApp fallback, and extra practitioners and locations become read-only.
- 14-day Pro trial on first activation, no card up front (Razorpay subscription is created at upgrade, not at trial start).

## Paywall implementation

Keep it a thin vertical slice. Billing state lives in one place, and every gate reads it through one function.

1. **Schema** (new Drizzle migration, `src/db/schema/`): `subscription` table keyed by provider account: `plan` (`free | pro`), `status` (`trialing | active | past_due | cancelled | expired`), `razorpay_subscription_id`, `razorpay_customer_id`, `current_period_end`, `trial_ends_at`, `cancel_at_period_end`. Add a webhook event table for idempotency.
2. **Entitlements module** (`src/features/billing/entitlements.ts`): `getEntitlements(account)` returns `{ plan, canCollectOnlinePayments, maxPractitioners, maxLocations, monthlyBookingLimit, hasFullAnalytics }`. Pure and unit-tested. No feature code checks plan names directly.
3. **Server enforcement** (never UI-only): call the entitlements check in the booking-create, payment-connect, add-practitioner, add-location and analytics server functions. Return a typed `UPGRADE_REQUIRED` error with the reason.
4. **Razorpay Subscriptions**: create Plans (monthly and annual) in the dashboard, store plan IDs in env. Server function creates the subscription, the client opens Standard Checkout, and the webhook is the source of truth for activation.
5. **Webhooks** (extend the existing verified raw-body HMAC handler under `src/routes/api/payments/razorpay`): handle `subscription.authenticated`, `activated`, `charged`, `pending`, `halted`, `cancelled`, `completed`. Deduplicate by event ID and tolerate out-of-order delivery.
6. **UI**: Settings > Billing page (current plan, usage vs limit, upgrade, cancel, invoices), reusable `UpgradePrompt` shown where a gate triggers, and a pricing section on the public site. Follow `docs/agents/frontend-development.md` and `docs/styleguide.md`.
7. **Admin console**: let operators view and manually grant or extend Pro (comp accounts, goodwill, pilots), with audit log per the platform-admin-console contract.
8. **Tests**: entitlements unit tests, webhook idempotency and ordering tests, and a Razorpay Test Mode end-to-end run of trial, upgrade, failed charge, and cancel.

Interaction with the existing payment plan: Route v1 currently says "no platform commission". Pro subscription is separate from per-booking money flow, so that contract is unchanged. Subscriptions were listed out of scope in `payment-integration-verification`; this plan reopens that for platform billing only, not Client payments.

## Pathway to a real market release

### Phase 0: Ground the code (before anything public)

- Resolve the two-worker split: `wellbeing` (multi-service, own DB) versus `osteopaths-in` (older production). Pick the one production target, migrate its DB, and make `wrangler.jsonc` name it so plain `npm run deploy` is safe. See the deployment-targets note.
- Merge the multi-service branch to `main` after migrations are applied to the production DB; keep the rollback version noted.
- Separate Test and Live Razorpay keys and webhooks per environment; add a staging worker and staging DB.
- Error monitoring (Sentry or Cloudflare logs + alerts) and uptime check on the booking and webhook endpoints.

### Phase 1: Legal and trust (blocks charging money)

- Business entity, GST registration if turnover or SaaS rules require it, and GST-compliant invoices for Pro.
- Razorpay live KYC for the platform account; separately confirm Route / Linked Account approval for marketplace-style transfers.
- Update `terms-and-conditions` and `privacy-policy` for: subscription terms, auto-renewal and cancellation, refund policy for Pro, health-data handling, DPDP Act consent and data-deletion flow, and Client-to-provider payment responsibilities.
- Support channel and grievance contact on the site (required for DPDP and Razorpay).

### Phase 2: Paywall build

Section above. Ship behind a feature flag, with billing enforcement initially in "observe only" mode (log would-be blocks) for one week.

### Phase 3: Closed beta (4 to 6 weeks)

- 10 to 20 providers from the outreach list (`docs/provider-outreach-email.md`), on a free Pro grant via the admin console.
- Success bar: 70 percent of beta providers complete onboarding, 50 percent receive at least one booking in 14 days, zero payment reconciliation mismatches (daily reconciliation job).
- Weekly calls with providers, fix top-5 friction points.

### Phase 4: Paid pilot

- Turn enforcement on. Beta providers get 3 months of founder pricing as a goodwill discount.
- Watch: trial-to-paid conversion (target 20 to 30 percent), involuntary churn from failed UPI mandates, support load.
- Tune the free booking limit N from real usage so that Free is useful but active practices need Pro.

### Phase 5: Public launch

- Open sign-up, directory and SEO live (sitemap, public profile SEO already mapped).
- Launch the first specialty vertical fully (osteopathy), then use the multi-service model to add the next service category when supply density is proven, per the growth roadmap ("prove activation and the profile-to-booking loop before scaling").
- Channels: provider outreach, professional associations, content (articles), referrals (one free month each).

## Pricing starting point (to test, not final)

| Plan | Price |
|---|---|
| Pro monthly | ₹799 / month |
| Pro annual | ₹7,990 / year (two months free) |
| Founder (beta cohort) | ₹399 / month for 3 months |

Rationale: well below the 20 to 30 percent commission and USD 30 to 100 platforms in the value-proposition comparison, and a small fraction of a single session's fee.

## Metrics to instrument first

Activation (profile published, first booking), bookings per provider per month, free-limit hit rate, trial start to paid, MRR, churn (voluntary and failed payment), Razorpay webhook failure rate.

## Open items for the owner

1. Free booking limit N (proposed 20 per month).
2. Final prices and whether to offer annual.
3. Trial length (14 days proposed) and whether the card is collected up front.
4. Legal entity and GST status.
5. Which environment is the long-term production worker (`wellbeing` or `osteopaths-in`).
