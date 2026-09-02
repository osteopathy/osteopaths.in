# Razorpay Route v1 Implementation

## Destination
Ship the agreed Razorpay Route v1 payment flow in production-ready increments: post-onboarding provider opt-in, verified collection, provider settlement records, receipts, refunds, reconciliation, and operational visibility.

## Notes

- Domain: Razorpay Standard Checkout collection plus Razorpay Route settlement for one INR provider account.
- Source decisions: [Payment Integration Verification and Hardening](../payment-integration-verification/map.md).
- Provider onboarding is payment-agnostic. A newly created provider starts with payment collection disabled; opt-in begins later from Settings → Payments.
- Route v1 constraints: before-session payments, full Offering price transfer, no platform commission, no coupons, no tax invoice, full refunds only, and WhatsApp fallback while Route is unavailable.
- Security: server-owned amount and state, signed short-lived public capabilities, provider authorization, verified callbacks, idempotency, replay protection, immutable ledger records, and redacted audit data.
- This map carries implementation to the destination. Each ticket must leave a tested, reviewable implementation slice.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

## Not yet specified

- Production credentials and the exact approved Razorpay Linked Account onboarding/OAuth contract must be supplied before the onboarding callback can be implemented against Razorpay. Public docs expose direct API onboarding that requires KYC/bank details, while the agreed hosted flow requires Technology Partner OAuth approval; the app must remain fail-closed until that partner contract exists.

## Out of scope

- Multi-currency, platform commissions, coupons, tax/GST invoices, subscriptions, recurring payments, chargebacks, custom payout scheduling, and partial refunds.

