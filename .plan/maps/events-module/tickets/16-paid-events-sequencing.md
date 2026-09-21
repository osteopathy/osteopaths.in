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

## Answer

**Paid events launch now, with payment going directly to the organizer.** Online collection through the platform is specified now and switched on later, once the payment foundation works. The payments survey found that no provider can collect online today (nothing activates a connection), that the refund path can never run, and that coupons are never redeemed. The one payment path that works is the mode providers already see as "Payment directly to me", where the platform records the intent and never touches the money, and paid events use that from the start. A free event, such as a medical camp, needs none of this.

**How a paid event takes payment now.**
1. The organizer types payment instructions for the Event (a UPI id, bank details, a note). A paid Event cannot be published without them.
2. The public Event page shows the price and says the guest pays the organizer directly, with the instructions shown after registering.
3. After registering, the guest sees the amount and the instructions on the result screen and on their registration page, and taps **"I've paid"**.
4. An organizer checks and marks the payment **received**. The platform records the status only and moves no money.

The Registration's payment status therefore runs from due, to the guest saying they have paid, to received (the paid-registration ticket sets the exact statuses).

**Refunds are the organizer's, outside the platform.** When a paid Registration is cancelled, or the Event is cancelled, the payment is flagged as a refund owed, and the organizer marks it refunded once they have returned the money themselves. The platform issues no refund while payments are direct.

**Online collection is specified now and built later.** The paid-registration ticket specifies both the direct flow fully and the online rules (timing, refunds, per-head pricing, coupons, the payee), so switching online collection on later needs no new decisions. It stays off until the payment foundation works, and would then be chosen per Event, needing a connected provider account.

**Fixing the payment foundation is a separate effort.** Refunds that never run, coupons that are never redeemed and connections that cannot be activated affect appointments today, regardless of events. Events depend on that fix only for switching online collection on. It is listed as out of scope for this map and should be charted as its own map.

**Consequences for other tickets.**
- Paid registration: now unblocked. It must settle the hold on an unpaid place and when it expires, the refund-owed flow above, per-head pricing (including price per attendance mode), the payee rule for a multi-organizer Event, and the online rules to specify for later.
- Attendee management: gains "mark payment received" and "mark refunded" for lead organizers and co-organizers.
- Notifications: an organizer notice is raised when a guest says they have paid, since a payment cannot fail online while collection is direct; the "payment failed" notice applies once online collection exists.
- Registration prototype: its placeholder "Pay now" screens become the instructions and "I've paid" screens.
- Guest self-service: the page shows the payment instructions and the "I've paid" action.
- Schema changes: the Event's payment mode and instructions, and the Registration's payment status with when each step happened and a refund flag.
