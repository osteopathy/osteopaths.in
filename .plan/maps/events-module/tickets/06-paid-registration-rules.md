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

## Answer

These rules apply to **paid Events, taking payment directly to the organizer**, which is how paid Events launch. The online rules for later are set out at the end. A free Event has no payment record at all.

**Price.** Everyone in a party pays the Event price: the Registrant and each Companion. On a hybrid Event the price is per attendance mode, and the whole party pays that mode's price. There is one price per mode; early-bird pricing and coupons are not in this release (coupons are never redeemed in today's payment code, and early-bird would make the price depend on when someone registered). When someone registers, the price per person, the mode, the number of people, the fee per person and the total are copied onto the Registration, so a later change to the Event's price does not alter existing Registrations.

**When payment is asked for.** On approval. An auto-approved Registration is asked for payment straight after registering. A Registration that needs approval is asked only once an organizer approves it, so nobody pays and is then rejected. In the returning-registrants mode, a returning Registrant is asked at once and a first-timer once approved.

**A place while it is unpaid.** The place is held for a number of hours the organizer sets (default 48) from when payment becomes due. If the guest has not tapped "I've paid" by then, the Registration is cancelled and its places freed, and the guest's page says why. Once they tap "I've paid" the hold stays until an organizer confirms or rejects the payment, so a timer never cancels a payment the guest says they made. There is no scheduler in the app, so an expired hold is released lazily, when the next capacity check or page view finds it past its time (derived from that constraint, not chosen). If an organizer marks a claimed payment "not received", it goes back to due and the hold restarts once (also derived).

**Payment status.** Due, then "I've paid" (signalled), then received. A cancellation or rejection of a paid Registration makes it refund owed, and the organizer marks it refunded. A free Event has none.

**The registration fee.** An organizer may set a fixed **registration fee** per person, for example ₹100, which is kept when a guest cancels. It is a fixed amount, not a percentage, and each Companion adds another fee, so a party of three that cancels keeps three fees. It defaults to none. It is one amount for the Event by default, and on a hybrid Event the organizer may set a different fee per attendance mode. It cannot exceed the price it applies to, and a free Event has no fee. It is stated on the Event page and beside the payment instructions before anyone registers, and the guest is shown the refund they will get before they confirm a cancellation.

**When a refund is owed.** The platform works out the amount and flags it; the organizer refunds by hand and marks it done.

| What happened | Refund owed |
|---|---|
| The guest cancels before the cancel cutoff | The amount paid minus the fee per person cancelled |
| An organizer rejects a paid Registration | In full |
| An organizer cancels a Registration (other than a no-show) | In full |
| The Event is cancelled | In full |
| A guest cancels while the Event is postponed | In full, with no fee |
| An organizer cancels a no-show's Registration | Set per Event; nothing by default, or everything except the fee |

The fee is therefore kept only when the guest cancels themselves before the cutoff, and, when the Event's setting allows it, when a no-show's Registration is cancelled. It is never kept on a rejection, an organizer's other cancellation, a cancelled Event, or a postponed one. Removing a single Companion from a paid Registration stays with the organizer to settle outside the platform, as decided in the companions ticket.

**Who is paid.** With direct payment the Event's payment instructions, typed in by an organizer, name the payee. Changing where money goes is limited to the lead organizer (derived from the sensitivity, not separately chosen). With online collection later, the payee is the lead organizer's connected account.

**Online collection, specified for later.** These rules take effect when online collection is switched on for an Event, after the payment foundation works. Timing, the unpaid hold, per-person pricing and the snapshot are the same. Refunds are full only, following the payment-settings decision, so the registration fee is not available and a no-show gets nothing; a Registration is paid as one payment for the whole party, and a zero total skips the gateway. Coupons and early-bird stay out until they are decided separately. If partial refunds are added later, the fee can be enabled online then.

**Consequences for other tickets.**
- Registration lifecycle: a hold that runs out is a new cancellation trigger (pending or approved to cancelled) that frees the places.
- Attendee management: "mark not received", a no-show cancellation that follows the Event's no-show refund setting, and the computed refund amount shown before marking it refunded.
- Guest self-service: the page shows the payment deadline, the fee and the refund a cancellation would give.
- Notifications: an expired hold is a cancellation the organizer can see in the activity feed (derived).
- Schema changes: the price snapshot on the Registration; the payment status with when each step happened; the hold expiry time; the refund owed amount and when it was marked refunded; and on the Event the price or prices, the fee or fees, the no-show refund setting, the hold hours and the payment instructions.
