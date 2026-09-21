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

## Answer

A guest reaches their Registration through a **private registration page**, opened by a **private link** that is handed out when they register. There is no account and no email, so that link is the whole of their access.

**The link.** It is an unguessable random token, stored (hashed) against the Registration, so it can be revoked and replaced. Appointments use a signed token with an expiry instead, verified without storing anything; that suits a payment made within minutes but cannot be revoked and would have to expire long after the Event to cover certificates. The link works until a year after the Event ends, then stops. The result screen shows it with Copy and a WhatsApp handoff, as prototyped.

**Remembering.** The token is kept in the browser on the device the guest registered on, so the profile card and the Event page show "Your registration" there. It is lost if browser data is cleared, and anyone using the same device can see it.

**A lost link.** There is no email to resend it. An organizer re-issues it from the registration detail screen: a new link is created, the old one stops working, and the organizer passes it on, for example over WhatsApp. The guest cannot recover it themselves, because nothing verifies their email or phone and anyone who knew them could take the Registration over.

**What a guest can do on the page.**
- See the status and any reason an organizer gave, and see the Event's current status (a Cancelled or Postponed banner).
- See the join link once approved, and the details for the mode they chose.
- Pay, when payment is due.
- Cancel the Registration.
- Remove Companions, on a free Event.
- Collect the whole party's certificates, since a Companion has no other channel.
- They cannot edit their contact details, because email and phone drive the duplicate and returning-registrant checks. A wrong phone or email means cancelling and registering again. Changing the attendance mode on a hybrid Event is treated the same way (derived rather than chosen, since it would change price and capacity).

A cancelled or rejected Registration stays viewable, read-only, with its reason, until the link expires.

**The cancel cutoff.** The organizer sets, per Event, how many hours before the start a guest can cancel themselves. After it, the cancel button goes away and the guest contacts the organizer; while an Event is postponed they can always cancel, as decided earlier. Cancelling a paid Registration follows the refund rules from the paid-registration ticket. The default number of hours is not decided here.

**A duplicate submit.** Submitting an email that already has an active Registration shows only that this email is already registered and to use the saved link or ask the organizer. It returns no link, no status and no details, so typing someone else's email reveals nothing and takes nothing over. The exception is the same browser that already holds the token, which shows its own Registration. This narrows the registration lifecycle's wording that a repeat submit "returns the existing one": it creates no second Registration, and reveals only that one exists.

**Security and abuse.**
- The token is long and random, and its page is not indexed and does not leak the link onward (derived good practice, not separately chosen: no-referrer, so opening the join link cannot pass the private link to another site).
- Registration is rate limited per network address and per email, per Event, with a hidden trap field for simple bots. Nothing verifies email or phone and the appointment flow has no rate limiting, so this is new. Limits on lookups of the private page are a derived addition.

**Consequences for other tickets.**
- Registration lifecycle: the duplicate wording is narrowed as above.
- Attendee management: gains a "re-issue private link" action for lead organizers and co-organizers.
- Paid registration: a guest pays and cancels from this page; cancelling follows the refund matrix.
- Notifications and handoff: the WhatsApp handoff carries the private link; organizers being told of a guest's cancellation is that ticket's job.
- Schema changes: a private-link token record (hash, created, expires, revoked or replaced), a per-event cancel cutoff in hours, and a way to rate limit registrations.
- Public event URL: the private page needs its own path and reserved word, and must be kept out of search indexes.
- Door-staff check-in link: a separate capability with the same security shape (unguessable, revocable, expiring).

**Updated by the paid registration ticket.** On a paid Event the guest's page also shows the payment deadline, the registration fee, and the refund a cancellation would give before they confirm it.

**Updated by the edits-after-registrations ticket.** The guest's page also shows the Event's change notes (what changed, was and now, and the reason, newest first, until the Event ends), and shows the reason on a Registration moved to the waitlist by a capacity cut. A material edit gives guests no new right to cancel; the normal cutoff and refund rules apply.

**Updated by the registrant data handling ticket.** The guest's page also has a "Delete my details" action that anonymises the whole party's details at once, cancelling a free place first; on a paid Registration it is refused while a refund is owed or a claimed payment is unconfirmed, and while the place is still active the guest must cancel first. It asks whether to also remove their name from a Certificate. The registration form shows a short data notice line.
