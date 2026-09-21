---
type: grilling
blocked_by: [08]
---
# Define the Door-staff Check-in Link

## Question

Camp volunteers who check people in at the door usually have no account, so the co-organizers decision gave the lead organizer a revocable check-in link: whoever holds it can mark attendance for one Event and nothing else.

What exactly does the link show and allow? Attendee names and party grouping so people can be found, but no contact details, payment or notes? Can it mark a person present and undo, and can it add a walk-in registration? Does it work per session? How is it created, how many links can one Event have, how are they named and revoked, and when do they expire (the Event's end, or a day after)? How is it kept from being guessed or passed round (an unguessable token, a short code, rate limiting), and what is recorded when it is used, given attendance normally records which organizer marked it?

The public URL decision asks that this link live under `/events/<slug>/...`, so it adds no new reserved name; this ticket sets its exact shape.

The event types decision adds that door staff may also add a named walk-in (a registration approved and marked present on the spot, name required, phone and email optional) and enter the unnamed walk-in headcount (once for the Event or per session, as the Event is set). Settle whether the link allows both, and how they are recorded when there is no organizer account.

## Done when

There is a defined scope of what the link shows and may do, a lifecycle (create, name, revoke, expire), a security rule, and a rule for what is recorded about who marked attendance through it.
