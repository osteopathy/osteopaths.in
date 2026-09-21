---
type: grilling
blocked_by: [04]
---
# Decide Whether Paid Events Wait for the Payment Foundation

## Question

The payments survey found that online payment for appointments is not yet usable end to end: the refund path can never run, coupons are never redeemed, transfer webhooks match nothing, and no provider can activate a Razorpay connection. Paid Event registration is in scope, but it would sit on that foundation.

Should paid registration be specified now against the payment behaviour the decision maps describe and built only once that foundation works? Should Events launch free-only, with paid Events specified now and switched on later? Or should fixing the payment foundation be part of this effort? What does an organizer get while online collection is unavailable: only the offline modes (no payment, or a transfer signal), and how is a paid Event shown to a visitor in that case?

## Done when

There is a sequencing decision for paid Events (specify now and build later, free-only first, or fix the foundation here), and a rule for what a paid Event does while online collection is unavailable.
