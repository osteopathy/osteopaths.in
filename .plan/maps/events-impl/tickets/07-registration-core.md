---
type: task
blocked_by: [02, 06]
undermined_by: []
assets: []
---

# Implement registration, capacity, approval and the waitlist

## Question

Per [Define the Registration Lifecycle and Capacity Rules](../../events-module/tickets/02-registration-lifecycle-and-capacity.md), [Define Companions (Plus-ones)](../../events-module/tickets/03-guests-plus-ones.md), [Prototype the Registration Dialog and the Event Page](../../events-module/tickets/07-registration-experience-prototype.md) and the registration parts of [Define How a Guest Manages Their Registration](../../events-module/tickets/13-guest-self-service.md):

- The stepped registration dialog on the profile card and the Event page (details, Companions, review, hybrid attendance-mode step), with the outcome forecast on the button and inside the form, generic wording in returning-registrants mode, the data notice line, and a result screen with status, party, location, the private registration link with Copy and a WhatsApp handoff.
- Registration server logic: guest details with the optional account link, party size, one conditional update on the held-places counter (skipped when capacity is empty), the three approval modes, the Returning registrant lookup, waitlisting of a party that does not fit, promotion (automatic or by organizer, first party that fits, paused while postponed), the registration window, one active Registration per email, the rejection block, and the price snapshot.
- Rate limiting per address and per email per Event and a hidden trap field; a duplicate submit reveals only that the email is registered.
- The registration link: an unguessable token stored hashed, remembered in the browser so the card shows "Your registration".
- Enable the Register button from the previous ticket.

The private page's actions, attendee management and payments come later; this slice must leave registration working end to end for free Events.

## Done when

A visitor can register for a free Event through both surfaces, capacity, approval modes, waitlist promotion, duplicates and rate limiting behave as specified with tests (including a concurrency test on the held-places counter), and it is verified in a real browser.
