---
type: grilling
blocked_by: [02, 05]
---
# Define Organizer Notifications and the Contact Handoff

## Question

Bookings are meant to notify the provider and offer a WhatsApp handoff. The appointment-flow survey found that the handoff is the only part that works today: the wa.me link is built in the browser. There is no email, SMS or push sender in the codebase, `notifyVia` is disabled in the UI, the Notifications page is an empty state, delivery-attempt rows are stored but never processed, and the inbox is user-to-user, so it cannot reach a guest. Nothing tells a booking client about a status change either. Event registration should carry over the contact handoff (email reminders are out of scope), so this ticket must decide what notification means when no channel exists.

Who is notified of what: a new Registration, a cancellation, a payment, a Registration awaiting approval, a full Event? Through which channels (the provider inbox, notifications, the provider's chosen `notifyVia`, WhatsApp), and to which organizers by role? What does the Registrant see or get after registering (a confirmation screen, a WhatsApp link to the organizer)? Which message goes to the Registrant when an organizer approves, rejects or cancels, given there is no email reminder system?

## Done when

There is a notification matrix (event, recipient by role, channel), a rule for the Registrant-facing handoff, and a rule for how approval and rejection reach a guest.
