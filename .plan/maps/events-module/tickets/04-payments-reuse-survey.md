---
type: research
blocked_by: []
---
# Survey How Appointment Payments Can Be Reused for Event Registrations

## Question

Appointments already collect money through Razorpay (payment modes `none`, `transfer_signal` and `platform_collect`, pay-before or after-session, coupons, refunds, and an immutable ledger). Event Registrations need to be paid for too.

Read the `payment-settings` and `payment-integration-verification` maps and the payment code (`src/features/payments`, `public-booking-payment.ts`, `payment-domain.ts`, the Razorpay webhook). Report which parts are keyed to an Appointment and which are general: order creation, verification, the webhook, refunds, the ledger, coupons and the provider's connected account. Say what a Registration would need in each place, and what cannot be reused as it stands.

## Done when

A findings note lists every payment component, marks it reusable or appointment-bound, and names the smallest change that would let a Registration use it.

## Answer

The Razorpay mechanics are reusable; everything that stores or finds a payment is keyed to an Appointment. The full findings, with `path:line` evidence, are on branch `research/events-payments-reuse` (commit `e5b9359`), in `.plan/research/events-payments-reuse.md`.

**Reusable as it stands:** the signature and HMAC helpers, the Razorpay HTTP client, the webhook route with its verification and dedupe, the ledger table (keyed by payment only), the provider connection table, coupon discount calculation and the coupon table, and the Checkout loader.

**Appointment-bound, so a Registration needs its own counterpart:** the payment, payment-transfer and receipt tables (each has a non-null appointment link), order creation, checkout verification, the webhook's business effects, the payment-capability token (it signs a bare appointment id), the order receipt string, the provider Payments list, the refund decision, and the payment-timing rule (provider default plus offering override). A Registration has no payment-terms snapshot; appointments carry an offering snapshot and a payment timing.

**Findings that change the plan.** The first two were re-checked against the code; the rest are as reported by the survey.

- The appointment refund path can never run. It requires payment status `completed` (`appointments/server.ts:480`), but the status enum is `pending | captured | failed | refunded`. Refund execution also only writes a local ledger row and never calls Razorpay, and the provider refund button is disabled.
- Coupons are never redeemed: usage counts are read but never incremented, and the payment-verification map leaves coupons out of the first Razorpay release.
- Transfer webhooks match no rows, because nothing writes a transfer's provider reference.
- No code activates a Razorpay connection and onboarding reports it as unavailable, so no provider can collect online today.
- The paise conversion rejects a zero total, so free or fully discounted Registrations need a path that skips the gateway.

**Biggest risk: per-head pricing with guests.** The payment-settings decisions assume one payment, one payee, full refunds only, and one coupon per appointment. A guest cancelling alone is a partial refund. A guest edit after payment changes the total. It is undefined whether a coupon applies to the head total or per head. Early-bird pricing makes the charged amount depend on when someone registered, so the snapshot must record the tier. A multi-organizer Event has no payee rule (the survey assumed the lead organizer). Copying the appointment cascade delete would remove payment and ledger rows and break ledger immutability.
