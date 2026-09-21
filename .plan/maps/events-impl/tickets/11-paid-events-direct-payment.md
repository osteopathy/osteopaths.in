---
type: task
blocked_by: [07, 08, 09]
undermined_by: []
assets: []
---

# Implement paid Events with direct payment

## Question

Per [Decide Whether Paid Events Wait for the Payment Foundation](../../events-module/tickets/16-paid-events-sequencing.md) and [Define Paid Registration Rules](../../events-module/tickets/06-paid-registration-rules.md):

- A paid Event cannot be published without payment instructions. The Event page shows the price and that payment goes to the organizer directly.
- Payment is asked for on approval (immediately for an auto-approved or returning Registrant, after approval for others). The guest sees the amount, the instructions, the deadline and the registration fee, and taps "I've paid".
- Price per person (per attendance mode on hybrid) with the snapshot on the Registration; payment statuses due, signalled, received, refund owed, refunded; the unpaid hold with organizer-set hours (default 48), released lazily when a capacity check or page view finds it past due; a claimed payment is never released by the timer; "not received" restarts the hold once.
- The refund matrix by who cancelled and when (including the fixed per-person registration fee kept only when a guest cancels before the cutoff or, per Event, on a no-show), the computed amount shown before a guest confirms a cancellation and before an organizer marks a refund done.
- Organizer actions: mark received, not received and refunded; only the lead changes where money goes.
- Do not build online collection or touch the appointment payment code.

## Done when

A paid Event can be taken from registration through "I've paid", received, cancellation and a marked refund under the matrix, hold expiry and the fee rules are tested, and it is verified in a real browser.
