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
