---
type: grilling
blocked_by: [02, 03, 04, 05]
---
# Define Payment Acceptance and Operational Controls

## Question
Which integration, security, failure-injection, reconciliation, and client-UX tests plus logs, metrics, alerts, and support views are required to prove the payment route is safe in production?

## Done when
A traceable acceptance matrix covers happy paths, duplicate/replayed callbacks, forged callbacks, stale prices, coupon races, provider disconnects, refund/payout failures, and recovery; required observability and redaction rules are explicit.

## Answer

Route v1 acceptance and provider-operations contract:

Webhook and event processing:

- Expose a public Razorpay webhook POST route that validates the raw-body HMAC signature and event ID, durably records the event, returns 2xx, and processes business effects asynchronously.
- Treat events as at-least-once and out of order. Duplicate event IDs are harmless; state transitions remain idempotent and provider/payment scoped.

Provider workspace:

- Payments is a first-class provider workspace section alongside Appointments, Clients, and Inbox.
- The Payments workspace is provider-scoped and provides filters for payment status, Appointment status, transfer status, and date, with Client, Offering, amount, currency, and last-updated details.
- Appointments, Client records, and Inbox threads show a compact payment summary and deep-link to shared Payment/Appointment detail. All surfaces use the same authorization and action logic; no payment behavior is duplicated in individual screens.
- Providers may view the payment/transfer timeline, approve or reject pending Appointments, cancel Appointments, and request eligible full refunds. Providers may not manually mark a Payment paid, edit the price/amount, or arbitrarily retry transfers.
- Add a minimal immutable payment-action audit trail recording actor, action, timestamp, reason, prior state, and resulting gateway/local reference. Every view and mutation is scoped to the authenticated service provider’s own records.

Observability and reconciliation:

- Logs are structured and redacted: retain correlation IDs, local Payment/Appointment IDs, Razorpay entity IDs, event type, transition, latency, and error category; never log secrets, signatures, full gateway payloads, Client contact data, or bank/KYC data.
- Alert on webhook verification failures or spikes, stale/undelivered events, payment/order mismatches, transfer failures, refund failures, reconciliation discrepancies, and Appointments stuck beyond the 15-minute payment window.
- Run daily read-only reconciliation against Razorpay Orders, Payments, Transfers, and Refunds. Create discrepancy records automatically; require authorized support/admin actions for corrections, using compensating ledger entries rather than editing history.
- Retain financial records and redacted event metadata according to the legal/accounting retention policy. Support access is least-privilege and audited.

Acceptance testing:

- CI covers pricing/state transitions, authorization, forged signatures, duplicate and out-of-order webhooks, stale Orders, provider disconnects, refund/transfer failures, and retry/idempotency behavior with deterministic fixtures.
- Staging runs Razorpay Test Mode end to end. Live credentials and real-money tests never enter CI.
