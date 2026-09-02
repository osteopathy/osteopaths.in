---
type: grilling
blocked_by: [01]
---
# Define the Payment State and Authorization Contract

## Question
What server-enforced state machine and authorization rules govern Payment and Appointment transitions across booking approval, order creation, retries, capture confirmation, cancellation, no-show, refund, disconnect, and late or duplicate gateway events?

## Done when
Every allowed transition, terminal state, provider/Client authorization boundary, idempotency key, replay rule, and failure/retry behavior is explicit and compatible with the resolved Payment Settings decisions.

## Answer

Route v1 supports one payment flow only: provider opt-in to Razorpay Route, Razorpay-hosted Linked Account/KYC onboarding, server-confirmed activation, before-session payment, and full transfer of the captured session amount to the provider. There is no platform commission, coupon, after-session online payment, custom payout scheduler, or partial refund in this release.

State and authorization contract:

- Route is disabled by default. A provider’s opt-in starts onboarding; it does not enable collection. Collection becomes available only after Razorpay confirms the provider’s Linked Account is active. Store the Linked Account ID and lifecycle state server-side; fail closed when state is missing, suspended, or disconnected.
- For an auto-approved provider, create a pending Appointment and a server-side Razorpay Order using the server’s full Offering price snapshot. For a manual-approval provider, create the payment Order only after provider approval. The Client never supplies the authoritative amount, currency, provider, or payment status.
- The Client receives Checkout only with the server-created Order ID and public key. The server must verify the Checkout signature and independently confirm the Razorpay payment is captured before changing the Payment or Appointment to paid/confirmed.
- An approved-but-unpaid Appointment has a 15-minute payment window. Expiry releases the slot and marks the local payment attempt expired/failed; retry creates a new attempt without duplicating capture or confirmation.
- Duplicate callbacks and webhooks are harmless. Every transition is scoped to the local Payment/Appointment and provider, requires matching Razorpay order/payment references, rejects stale or impossible transitions, and is idempotent.
- If the provider opts out, disconnects, or becomes unavailable, new booking requests use the existing fallback: persist the Client’s phone/details and redirect the Client to the provider’s WhatsApp. Existing Razorpay Payments and Appointments are not rewritten and remain available for refund/reconciliation.
- Refunds are full amount only and follow the existing cancellation/no-show policy. A refund or transfer action requires provider ownership and the local Payment’s valid state; no Client or provider browser action can directly mutate financial status.
