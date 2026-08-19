---
type: prototype
blocked_by: [01, 02, 03, 04, 05]
---
# Define Client Payment Experience

## Question

What should Clients see and be able to do when payment is due before a session, after a session, refunded, discounted by a coupon, or temporarily unavailable because the provider account is not connected?

## Answer

The Client payment experience is state-based:

- **Before session:** show a Pay now step with the amount, coupon entry, and payment-provider status.
- **After session:** confirm the Appointment without payment and show that payment is due after the session.
- **Unavailable provider:** allow booking only when the practitioner’s policy permits offline payment, with clear payment instructions.
- **Discounted:** show the coupon and resulting amount before payment.
- **Refunded:** show the original Payment as refunded; no further Client action is required.

Provider payout, ledger, and reconciliation details remain hidden from the Client experience.
