---
type: grilling
blocked_by: [02, 03]
---
# Define Refund, Ledger, and Payout Reconciliation

## Question
How do Refund decisions become gateway actions and immutable ledger entries, and how are fees, partial/full refunds, payout eligibility, payout retries/failures, and reconciliation discrepancies represented without double-crediting or deleting financial history?

## Done when
The ledger invariants, refund idempotency, payout aggregation and scheduling rules, gateway references, correction/reversal strategy, and reconciliation ownership are implementation-ready.

## Answer

Route v1 uses Order-level transfers: when the server creates the Razorpay Order, it includes one transfer for the provider’s full gross session amount. Razorpay creates the transfer only after the payment is captured. Our application does not run a custom payout scheduler or blindly retry transfer requests.

Financial records:

- Keep the local Payment as the Client-facing payment aggregate; do not overload it with every transfer attempt.
- Add a first-class `PaymentTransfer` record for each Route transfer attempt, containing the local Payment/Appointment/provider relationship, Razorpay transfer reference, requested amount, status, retry metadata, and timestamps. This supports transfer failures, retries, reversals, and reconciliation.
- Add immutable ledger entries for `capture`, `transfer`, `refund`, and `transfer_reversal`, each linked to the Payment and, where applicable, the PaymentTransfer. Extend the current ledger type enum/schema accordingly; never edit or delete historical entries.
- Transfer the full gross Offering price. Do not deduct a platform commission in v1. Record Razorpay processing and Route fees separately according to the Razorpay account agreement rather than assuming they are zero.

Refund and failure behavior:

- Eligible refunds are full amount only and use a stable Razorpay refund idempotency key. A refund request is not a completed refund.
- Track refund-created, refund-processed, refund-failed, and any related transfer-reversal states from Razorpay. Expose the local Payment as refunded only after gateway confirmation; preserve captured and transfer history.
- A transfer failure leaves the Payment captured and the PaymentTransfer failed/pending reconciliation. Do not issue blind application retries that could duplicate funds. Use Razorpay’s documented retry behavior and alert for operational follow-up.
- Use webhooks for near-real-time updates and a daily reconciliation job that fetches Orders, Payments, Transfers, and Refunds to identify missed events, mismatched amounts/references, and impossible local states.
