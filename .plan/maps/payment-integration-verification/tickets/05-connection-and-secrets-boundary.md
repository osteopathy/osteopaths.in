---
type: task
blocked_by: [01]
---
# Establish the Provider Connection and Secrets Boundary

## Question
What environment configuration, provider connection record, credential lifecycle, access checks, and disconnect/reconnect behavior are required before a service provider can enable collection, and what must never be stored in `paymentSettings` or exposed to Clients?

## Done when
The required secret/configuration inventory and connection lifecycle are documented, including how test/live mode, rotation, revocation, and missing credentials fail closed.

## Answer

Route v1 connection and secret boundary:

- Razorpay API credentials and webhook secrets live only in server-side environment/secret management. They must never be stored in `paymentSettings`, provider records, browser bundles, Client responses, or logs. Only the public Checkout `key_id` may be sent to the browser for an active server-created Order.
- Add a provider-owned Razorpay connection record with `providerId`, Razorpay `accountId`, environment (`test` or `live`), onboarding/activation status, connected/disconnected timestamps, and last verification/error metadata. Do not store raw KYC, bank data, API secrets, or webhook secrets in this record.
- The provider’s opt-in starts Razorpay-hosted/approved onboarding, but never enables collection by itself. A server-side onboarding callback, status check, or verified Razorpay event is authoritative for activation. Missing, suspended, disconnected, or unverified state fails closed.
- Only an authenticated service provider who owns the profile may start onboarding, opt out, or request reconnection. Every mutation is scoped to the authenticated provider on the server; client-supplied provider IDs are not authorization.
- Reconnection reuses the existing Razorpay Linked Account after fresh server verification. It must not create duplicate Linked Accounts unless Razorpay explicitly requires a new account and the old account is permanently unusable.
- Test and live environments are strictly isolated: separate credentials, webhook secrets, endpoint configuration, and connection records. Test metadata or credentials cannot be used for live payments.
- On opt-out, disconnect, suspension, or incomplete onboarding, new bookings use the existing Client-detail persistence and provider WhatsApp fallback. Existing Payments/Appointments remain intact for refund and reconciliation handling.
