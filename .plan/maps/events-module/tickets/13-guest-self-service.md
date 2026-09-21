---
type: grilling
blocked_by: [02, 05]
---
# Define How a Guest Manages Their Registration

## Question

Registrants have no account, so nothing ties them to their Registration after they submit it. Appointments handle this with replay handling and a payment capability link. The appointment-flow survey found there is no client cancel path for appointments at all (the cancellation cutoff is only a refund threshold, and `withdrawn` is never set), and the codebase has no email, SMS or push sender, so guest self-cancel is new work rather than something to carry over.

How does a guest come back to see the status of their Registration, complete a payment, or cancel? Is it a private link sent after registering (and how is it delivered, given email reminders are out of scope), or something else? What can they do from it, and what is the self-cancel cutoff (an organizer setting, like the appointment cancellation cutoff), including for paid Events and for guests? What stops someone else guessing or reusing the link?

The event lifecycle decision adds two requirements: a Registrant must be able to cancel while an Event is postponed whatever the normal cutoff, and the guest's link must show the Event's current status (Cancelled, Postponed), since with no way to message guests that page is the only notice.

The registration prototype settled that the profile card shows a returning visitor their own registration status ("View my registration"), and that the result screen carries a private link with Copy, a WhatsApp handoff and a Cancel action. Recognising a visitor on the card without an account needs the browser to remember a token, so this ticket must decide that as well.

The certificates decision makes the private page the delivery channel for certificates: a Registrant collects the whole party's Certificates there, since a Companion has no contact channel.

## Done when

There is a way for a guest to reach their Registration, a list of what they can do there, a self-cancel cutoff rule, and a link-security rule.
