---
type: research
---
# Establish the Razorpay Server Contract

## Question
Which Razorpay APIs and webhook/signature semantics must this implementation use for INR order creation, payment capture or verification, refunds, connected-account/provider onboarding, replay protection, and idempotency?

## Done when
Primary Razorpay documentation is captured with the exact server-side verification inputs, webhook event handling requirements, retry behavior, and secrets/configuration needed to choose the integration contract.

## Answer

Selected route: Razorpay Standard Checkout for customer collection plus Razorpay Route for provider settlement. This is not a simple “provider connected” boolean; each service provider needs a Razorpay Route Linked Account and the Route onboarding sequence (Linked Account, Stakeholder, Route product configuration, bank-account configuration/KYC activation) before transfers are enabled. Store the Razorpay `account_id` and lifecycle/activation state in a provider-owned connection record, not in public payment settings.

Required payment contract:

- Create one Razorpay Order server-side for every payment. Derive the amount from the server’s Appointment/Offering/Coupon calculation, convert INR rupees to the smallest currency subunit, set `currency: INR`, and disable partial payment. Never accept amount, currency, provider, or discount as authoritative from the browser.
- Pass only the server-created `order_id` and public `key_id` to Checkout. On success, accept `razorpay_payment_id`, `razorpay_order_id`, and `razorpay_signature` only as untrusted input. Verify `HMAC-SHA256(order_id + "|" + payment_id, key_secret)` on the server and require the returned order id to match the local Payment before fulfillment.
- Confirm the gateway payment is actually captured, using the webhook and/or a server-side Payment/Order API fetch. Do not mark the local Payment captured merely because Checkout returned successfully. Fulfill only after capture.
- Webhooks must validate `X-Razorpay-Signature` as HMAC-SHA256(raw request body, webhook secret). Read the raw body before JSON parsing. The webhook secret is distinct from the API key secret; support the old secret while Razorpay retries events sent before a secret rotation.
- Treat webhook delivery as at-least-once and out of order. Deduplicate on the unique `x-razorpay-event-id`, make all state transitions idempotent, and ignore stale/invalid transitions. Return 2xx only after safely recording/accepting the event; Razorpay retries non-2xx and may disable a webhook after repeated failures.
- Route transfers can only use captured payments; a transfer cannot be requested after refund initiation, and the total transfer plus fee must not exceed the captured amount. Subscribe to Route transfer events and reconcile transfer, reversal, and refund references rather than assuming a payout succeeded after requesting it.
- Refund calls must use a stable per-refund idempotency key in `X-Refund-Idempotency`; retrying must send the same body and key. Record refund-created/processed/failed states and only expose “refunded” when the local policy and gateway state agree.

Primary sources:

- [Standard Checkout Integration Guide](https://razorpay.com/docs/developer-tools/integrations/standard-checkout/) — server Orders, Checkout response, payment signature verification, capture, API fetch fallback, and test/live separation.
- [Validate and Test Webhooks](https://razorpay.com/docs/webhooks/validate-test/) — raw-body HMAC validation, event idempotency, ordering, and old-secret retries.
- [Webhook Best Practices](https://razorpay.com/docs/webhooks/best-practices/) — at-least-once delivery, `x-razorpay-event-id`, retry/disable behavior.
- [Razorpay Route Integration Guide](https://razorpay.com/docs/payments/route/integration-guide/) — Linked Accounts, onboarding/KYC, transfers, and Route webhooks.
- [Normal Refund (Idempotent Request)](https://razorpay.com/docs/api/refunds/normal-refunds-idempotent/) — `X-Refund-Idempotency` requirements.
