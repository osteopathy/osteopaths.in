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

## Answer

The platform has no way to send anything: no email, SMS or push sender exists, the inbox only works between Users who are already connected, and the Notifications page is an empty placeholder. So "notification" here means three things that need no sender: an **in-app activity feed** for organizers, **status shown on the guest's own page**, and **WhatsApp click-to-chat links** that an organizer taps to send. The notice types are defined so that a real sender can be added later without redoing them.

**Organizers: an in-app activity feed.** Lead organizers and co-organizers see an Activity list per Event and an unread badge on the Events area, in the provider app's Notifications area (an empty placeholder today). It raises a notice for: a registration waiting for approval, a guest cancelling, an Event becoming full or its waitlist filling, and a payment failing on a paid Event. It does not raise one for every free auto-approved registration, which would bury a large camp. Each item opens its registration. A registration waiting for approval stays until an organizer acts on it; other items clear 30 days after the Event ends and can be marked read sooner. Coordinators, speakers and other listed roles see no feed (derived from their rights, not asked separately). The provider `notifyVia` setting is left as it is and is not used.

**Guests: their page, plus a WhatsApp button.** A guest's registration page always shows the current status, so nothing needs to be pushed to them. After an organizer approves, rejects, promotes or cancels a registration, a "Message on WhatsApp" button opens a prefilled chat to that guest's phone with the outcome and their registration link (and the reason, when the organizer gave one, since it is already shown to the guest); the organizer taps Send. It is one person at a time and nothing is sent automatically.

**When an event-wide change happens** (cancelled, postponed, changed), guests are told by the banner on the Event page and on every guest's own page. The organizer also gets a ready-written announcement to copy, with the Event title, what changed, the reason and the Event's link, to post in their own WhatsApp broadcast list or group, alongside the CSV export of guest phone numbers they already have. The platform contacts no one itself.

**Guests to the organizer: the event contact.** Each Event has one contact that an organizer types in (a WhatsApp number, or a phone number or email), which lead organizers and co-organizers may edit. If it is left empty, the lead organizer's profile contact is used (a derived fallback). It appears only after registering, as a "Message the organizer" button on the result screen and the guest's page, prefilled with the Event and the guest's name; it is not shown on the public Event page, so a page does not publish a number for scrapers. With only a phone or email it becomes a call or mail link.

**Platform-sent WhatsApp: designed for, not built.** You asked that the platform keep the ability to send WhatsApp messages on an organizer's behalf, configurable, with banner and announcement as the default. That capability is designed for here and built in a later effort: the notice types above each have a recipient, a trigger and wording that does not assume a channel, so a sender can be added and switched on per Event later. It is listed as out of scope for this map. Things it will have to settle: guests must opt in to be messaged by a business, business-initiated messages use pre-approved templates, messages cost money, and whose number they come from.

**Consequences for other tickets.**
- Schema changes: activity feed items (Event, type, the Registration it concerns, created, read, cleared), and the Event contact fields. Nothing for sending.
- Attendee management: after approve, reject, promote or cancel, a "Message on WhatsApp" action; and cancelling or postponing an Event shows the copyable announcement.
- Event lifecycle: the cancel and postpone flows hand the organizer that announcement text.
- Guest self-service: the page shows the banner and the "Message the organizer" button.
- Paid registration: a failed payment raises an organizer notice.

**Updated by the paid-events sequencing ticket.** Because paid events take payment directly, a guest tapping "I've paid" raises an organizer notice. The "payment failed" notice only applies once online collection is switched on.
