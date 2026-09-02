# Payment Integration Verification and Hardening

## Destination
Produce an implementation-ready, security-focused gap assessment and remediation route for provider payments: gateway collection, webhook reconciliation, coupons, refunds, payouts, and client-facing states. The route is complete when no payment behavior remains ambiguous before implementation and acceptance testing.

## Notes

- Domain: payments for service provider Appointments, Clients, Offerings, Coupons, Refunds, Payouts, and immutable ledger entries.
- Source specification: [Payment Settings Specification](../payment-settings/map.md).
- Canonical terms: `service provider`, `Client`, `Offering`, `Appointment`, `Payment`, `Refund`, `Payout`, and `Coupon`; consult `CONTEXT.md`.
- This map is an implementation-readiness effort: tickets resolve decisions and contracts; code changes and tests happen only when a ticket explicitly requires an acceptance artifact.
- Security posture: never trust client amounts, coupon discounts, payment status, or gateway callbacks; enforce provider ownership, idempotency, replay protection, and auditable state transitions server-side.
- Initial scope remains INR and one account-wide active provider. Selected gateway route: Razorpay Standard Checkout for collection plus Razorpay Route for provider settlement. Multi-currency is out of scope.
- Confirmed Route v1 scope: onboarding is payment-agnostic and creates providers with collection disabled; after account creation, provider opt-in from Settings starts Razorpay-hosted Linked Account/KYC onboarding; collection enables only after activation; before-session payments only; full Offering price transferred to the provider; no platform commission, coupons, after-session online payment, custom payout scheduler, or partial refunds.
- Confirmed fallback: opt-out, disconnect, suspension, or incomplete onboarding routes new bookings through the existing Client-detail persistence and provider WhatsApp flow; existing Payments/Appointments remain intact.

## Decisions so far

- [Establish the Razorpay Server Contract](tickets/01-razorpay-server-contract.md) — Use server-created INR Orders and server-side signature/capture verification; validate raw-body webhooks with HMAC, deduplicate out-of-order events, and use Razorpay Route Linked Accounts/transfers with idempotent refunds.
- [Define the Payment State and Authorization Contract](tickets/02-payment-state-and-authorization-contract.md) — Route v1 enables only after provider activation, collects before-session payment, confirms after verified capture, transfers the full amount, and falls back to WhatsApp when unavailable.
- [Define Refund, Ledger, and Payout Reconciliation](tickets/04-refund-ledger-payout-contract.md) — Order-level full-gross transfers use a first-class PaymentTransfer plus immutable capture/transfer/refund/reversal entries; refunds are gateway-confirmed and webhooks are backed by daily reconciliation.
- [Establish the Provider Connection and Secrets Boundary](tickets/05-connection-and-secrets-boundary.md) — Server-only secrets, metadata-only provider connections, Razorpay-authoritative activation, reusable Linked Accounts, strict test/live isolation, and provider-owned mutations.
- [Define Payment Acceptance and Operational Controls](tickets/06-acceptance-and-observability-contract.md) — Public verified webhooks, redacted/audited provider operations across Payments/Appointments/Clients/Inbox, daily reconciliation, alerting, and Test Mode acceptance coverage.

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

## Not yet specified

Nothing. The Route v1 implementation route is specified.

## Out of scope

- Multi-currency charging or settlement.
- [Define Server-Side Price and Coupon Integrity](tickets/03-price-and-coupon-integrity.md) — Coupons and discount pricing are excluded from Route v1; the first release charges the full server-derived Offering price snapshot.
- Building a production payment provider abstraction for multiple gateways.
- Tax invoicing, subscriptions, recurring payments, chargebacks, and marketplace compliance beyond the contracts needed for this first release.
