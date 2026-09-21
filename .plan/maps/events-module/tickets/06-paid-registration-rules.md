---
type: grilling
blocked_by: [02, 03, 04, 16]
---
# Define Paid Registration Rules

## Question

Given what can be reused from appointment payments, when is a Registration paid for, and what happens to the money when things change?

Decide: when payment is due for auto-approved Events versus manually approved ones (at registration, or only after approval); what a Registrant sees while payment is pending and how long a held place lasts; refunds when a Registrant cancels, when the organizer rejects or cancels, and when the Event is cancelled; how the earlier decisions on coupons, ledger and provider connection apply; and whether the existing early-bird price and deadline in the schema are in or out.

The payments survey raised specific problems this ticket must settle for per-head pricing with guests: a guest cancelling alone is a partial refund, which the payment-settings decisions (full refunds only) do not allow; a guest edit after payment changes the total; a coupon needs a defined scope (head total or per head, and whether a fixed amount applies once or per head); early-bird pricing means the snapshot must record which tier was charged; a multi-organizer Event needs a payee rule (the lead organizer, or something else); and a free or fully discounted Registration must skip the gateway.

The schedule decision adds one more input: a hybrid Event has a price per attendance mode (in person and online), chosen once by the Registrant for the whole party, so the amount charged and its snapshot must record the mode. Capacity is shared across modes.

## Done when

There is a payment-timing rule per approval mode, a hold-and-expiry rule, a refund matrix by who cancelled and when (including a single guest), a coupon rule, a payee rule for multi-organizer Events, and a decision on early-bird pricing.
