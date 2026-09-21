# Events Module Specification

## Destination

A complete specification for the events module, with its key decisions locked: provider-side event management, events shown on the provider's public profile and on their own shareable page, and a guest registration flow modelled on appointments. The specification ends in a new `events-impl` map, so implementation can be planned from resolved decisions.

## Notes

- Domain: events (workshops, seminars, webinars, and similar), their organizers, and registrations. Events vary widely: a free medical camp, an education workshop, and a 3 to 4 day meditation program were given as the shapes to serve, so test decisions against all three. Canonical terms, now in `CONTEXT.md`: `Event`, `Event organizer`, `Registration`, `Registrant`. Do not call a Registration a booking, a ticket, or an Appointment.
- Consult the `grilling` and `domain-modeling` skills for decision tickets. Update `CONTEXT.md` as terms settle; keep it a glossary only.
- This map records decisions only. Implementation is the `events-impl` map's job, once the specification is assembled.

**Where the module stands today (checked against the code)**

- The schema is generous: `event`, `event_session`, `event_organizer` (roles), `event_service`, and `event_registration` (approval status, payment, guests, attendance, certificates, custom fields).
- The provider app is thin: a provider can create, list, edit and delete the events they lead (`src/features/provider-app/events`). Editing prefills only the title, description and dates, so saving resets every other field. Dates use a date-only input, so events have no time of day.
- Events are never linked to a Service (`event_service` is never written), and deleting an event cascades away its registrations.
- The public profile already lists up to three upcoming published, public events, display-only (`directory.server.ts`, `public-profile-page.tsx`). There is no event page, no link and no Register button.
- Nothing writes `event_registration`, and `current_registrations` is never maintained.
- Appointments are the model to mirror: guest bookings with name, phone and email (no account), approval modes, Razorpay payment, provider-side management, and a WhatsApp handoff. The one-time-code setting (`bookingVerificationMode`) is stored but not enforced.

**Agreed while charting**

- Scope, provider side: fix the basics (edit bug, real start and end times, fuller field set), sessions and co-organizers, linking events to a Service, and attendee management.
- Carried over from appointments: approval modes (with a waitlist when full), paid events, contact handoff, and a self-cancel window.
- Registration happens in a dialog on the provider's profile and on a shareable event page at `/events/<slug>`, both using one flow.
- Registrants are guests (name, phone, email), like appointments. The registration's user link becomes optional; signed-in users get their details prefilled.
- Permissions are by role: lead organizer and co-organizers edit the event and manage attendees; speakers, facilitators and instructors are listed only; only the lead organizer cancels or deletes.
- A registration covers the whole event, one capacity and one price. Sessions are its agenda.
- Guests (plus-ones) and certificates are in scope. Plus-ones are called **Companions** in the glossary and code; tickets written earlier still say "guests" and mean the same thing, while "guest registration" means a registration made without an account.
- Earlier decisions to reuse, not reopen: the `payment-settings` map (payment timing, provider connection, ledger, refunds, coupons) and the `multi-service-platform` maps (Services).

## Decisions so far

- [Survey How Appointment Payments Can Be Reused for Event Registrations](tickets/04-payments-reuse-survey.md): the Razorpay mechanics are reusable but every stored payment is keyed to an Appointment, and the payment foundation has gaps (the refund path never runs, coupons are never redeemed, no provider connection can be activated); per-head pricing with guests is the biggest risk.

- [Survey the Appointment Booking Flow and Public-Page Conventions](tickets/05-appointment-flow-survey.md): the dialog shell and several patterns carry over, but capacity and a waitlist, any way to notify a guest (there is no email, SMS or push sender), and guest self-cancel are all new; `/events/<slug>` should not collide structurally, but nothing reserves the name `events`.

- [Define the Event Lifecycle](tickets/01-event-lifecycle.md): an Event is draft, published, postponed or cancelled (completed is derived from the end time); cancelling cancels every active Registration and keeps a Cancelled page, postponing keeps them and pauses registering, and deletion is allowed with a warning but blocked once any Registration has a payment record.

- [Define the Registration Lifecycle and Capacity Rules](tickets/02-registration-lifecycle-and-capacity.md): a Registration is pending, approved, waitlisted, rejected or cancelled; each Event is auto-approve, manual or returning-registrants; pending and approved hold places via one atomic conditional update; the waitlist has an optional cap and a per-event promotion setting; one active Registration per email, and a rejection blocks that email or phone for the Event.

- [Define Companions (Plus-ones)](tickets/03-guests-plus-ones.md): Companions are off by default per event; a party is all-or-nothing and promotion takes the first waitlisted party that fits; each Companion pays the event price, needs only a name, and is checked in individually; on a free event a registrant can remove Companions, on a paid event only the organizer can, settling money offline.

- [Prototype the Registration Dialog and the Event Page](tickets/07-registration-experience-prototype.md): registration is a stepped dialog on both the profile card and the event page, with the outcome forecast on the button and inside the form (worded generically in returning-registrants mode until submit) and a result screen with a private link, WhatsApp handoff and cancel; the prototype is captured on the throwaway branch `prototype/events-registration`.

- [Define the Organizer's Attendee Management Workflow](tickets/08-attendee-management.md): lead organizers and co-organizers get an attendee list (filters, search, CSV export), a per-session attendance screen and an add-a-registration form; approve and mark-present can be bulk, reject and cancel carry a reason the registrant sees, attendance is per person per session (attended is present at any session, completed is derived with an override), and every action records who and when.

- [Define Certificates](tickets/09-certificates.md): a certificate is a public, printable web page with an unguessable link, issued by lead organizers and co-organizers in bulk or singly to every Registrant and Companion who completed the event; the lead organizer is issuer of record and signatories are any mix of organizers and typed-in guests of honour (with an agreement tick); it can be edited in place with a "corrected on" note or withdrawn with a reason.

- [Define Event–Service Linkage and Visibility](tickets/10-service-linkage-and-visibility.md): an event belongs to one Service, the lead organizer's profile's, fixed once published; there is no cross-service audience for now; a Service's status never affects its events; private events are unlisted (reachable by link, kept off profiles, listings and search); and there is no existing event data to migrate.

- [Define Co-organizers and Speakers](tickets/11-co-organizers-and-speakers.md): each person has a permission role (lead, co-organizer, coordinator with check-in only, or listed-only) and a free display title; only the lead invites and reshapes the team, providers accept an invitation and outside speakers are typed in; the lead role passes to a co-organizer of the same Service (any of them can claim it if the lead's profile is deactivated); and account-less door staff use a revocable check-in link.

- [Define Sessions and the Event Schedule](tickets/12-sessions-and-schedule.md): times are entered in the event's own time zone and shown with the viewer's local time; the event window is entered separately and every session must fit inside it; a cancelled session stays listed and is left out of completion; the address is public and the join link is shown once approved; a hybrid event has an attendance mode the registrant chooses once, with a price per mode and one shared capacity; and sessions may override the venue or link but not the format.

- [Define How a Guest Manages Their Registration](tickets/13-guest-self-service.md): a guest gets a private registration page through a stored, revocable random link (valid until a year after the event, remembered in their browser, re-issued by an organizer if lost); on it they view status and reasons, see the join link, pay, cancel until an organizer-set cutoff, remove companions on a free event and collect certificates; a duplicate submit reveals nothing but that the email is registered; and registration is rate limited.

- [Define Organizer Notifications and the Contact Handoff](tickets/14-organizer-notifications-and-handoff.md): with no sender in the platform, organizers get an in-app activity feed and badge (approvals needed, cancellations, full, payment failed), guests see status on their own page with a WhatsApp click-to-chat button an organizer taps to send, event-wide changes use a banner plus a copyable announcement, and each event has an organizer-typed contact shown only after registering; platform-sent WhatsApp is designed for but built later.

- [Decide Whether Paid Events Wait for the Payment Foundation](tickets/16-paid-events-sequencing.md): paid events launch now with payment directly to the organizer (instructions, the guest taps "I've paid", an organizer confirms), refunds are the organizer's and flagged as owed, online collection is specified now and switched on later, and fixing the payment foundation is a separate effort.

- [Define Paid Registration Rules](tickets/06-paid-registration-rules.md): everyone in a party pays the event price (per attendance mode on a hybrid event), payment is asked for on approval, an unpaid place is held for organizer-set hours unless the guest has tapped "I've paid", and a refund is owed in full except that a fixed per-person registration fee is kept when a guest cancels before the cutoff (and, per event, on a no-show); early-bird and coupons are out, and the online rules are specified for later.

- [Define the Public Event URL and Reserved Names](tickets/17-public-event-url-and-reserved-names.md): the event page is `/events/<slug>`, a registration's private page is `/events/<slug>/r/<token>` and a certificate is `/certificates/<id>`; one shared reserved-name list is enforced for usernames and Service slugs; a slug is fixed at first publish; one configured site origin replaces the five hard-coded localhost values; only listed published or postponed events are indexed; and `/events` is a public list with filters and a Past events view.

- [Define Event Types and Whether Registration Is Required](tickets/18-event-types-and-registration-required.md): registration is always required for every Event (an open-door camp is free, auto-approve and unlimited); people who turn up are added as named walk-ins or counted in an unnamed headcount (per Event or per session, reporting only); capacity may be empty for unlimited; and the types are Camp, Workshop, Program, Talk and Other, prefilling starting values only.

- [Define the Door-staff Check-in Link](tickets/19-door-staff-check-in-link.md): a lead-created, named, revocable link (up to five per Event, at `/events/<slug>/check-in/<token>`) shows names, parties and the last four phone digits, marks people present, adds named walk-ins and enters the headcount but only sees pending and waitlisted people; it works from 24 hours before to 24 hours after the sessions, is protected by a hashed token, rate limiting and instant revocation, and every action is recorded as "via link: <name>".

- [Define the Schema Changes and Data Migration](tickets/15-schema-changes-and-migration.md): the event tables are rebuilt (no events exist; a guard aborts if any do) with table-by-table changes tied to their tickets, unused columns kept inert, one primary Service row per Event, Registrations that restrict deletion with a trigger protecting paid ones, and new tables for Companions, attendance, the action log, registration and check-in links, Certificates, the activity feed and rate limiting.

- [Define How Edits After Registrations Exist Reach Guests](tickets/20-edits-after-registrations-exist.md): once any active Registration exists, a material edit (date or time, venue, price or fee, join link, session agenda) needs a warning, a reason and a public change note but gives guests no new cancel right; price changes touch only new sign-ups, lowering capacity shows a waitlist-or-cancel prompt, format may only widen to hybrid, and material fields lock once the first session starts.

- [Define Platform Admin Oversight of Events](tickets/21-admin-oversight-of-events.md): an admin may only unlist (its own reversible flag) or cancel an Event, each with a typed reason and an audit entry; a platform cancel shows guests "Cancelled by the platform", flags refunds owed and gives admins an owed-refund list; a lead whose profile is not active has Events unlisted and paused; deleting a lead's User account is refused while they lead a live Event or owe a refund; and the public can report an Event into an admin review list.

- [Define Registrant Data Handling](tickets/22-registrant-data-handling.md): the lead organizer owns a Registrant's data and the platform hosts it; personal details are anonymised two years after the Event ends (one setting), and a guest can delete their details from their private page (refused while money is unsettled), choosing whether to also blank their Certificate name; a rejected guest's block survives as a one-way hash; exports are logged and carry a reminder; the form shows a short data notice; and the points needing a lawyer are listed.

## Not yet specified

Graduated to tickets (no longer fog): editing after Registrations exist, platform admin oversight, and registrant data handling (all three now resolved).

The items below are in scope but **handed to the `events-impl` map** as later work rather than decided here (your call when the map was closed out):

- **Duplicating an event.** Cancelled is final, so running an event again means copying it into a new draft. Suspected to belong to the provider tools; not yet sharp.
- **Public discovery beyond the global list.** A public `/events` list with Service, format and price filters and a Past events view is decided. Still fog: a per-Service events listing, a hub view, text search, a place or distance filter, and a calendar.
- **Sharing and SEO.** Open Graph image, structured event data, and event cover images.
- **Provider analytics for events.** Registrations and page views in the analytics module.
- **Certificate page design.** The visual template and print layout of the Certificate page, and whether the withdrawal reason is shown publicly. The form (a printable web page), eligibility, issuing, signatories and verification are decided.

The specification is assembled and the implementation map is proposed, so this map has reached its destination: see [spec.md](spec.md) and the [Events Module Implementation](../events-impl/map.md) map.

## Out of scope

- Recurring events. The schema has a recurrence field, but repeating events are not part of this effort.
- Email reminders to registrants. Left for a later effort; the organizer notification and contact handoff stay in scope.
- Fixing the payment foundation: refunds that never run, coupons that are never redeemed, and Razorpay connections that cannot be activated. It affects appointments today whether or not events exist, so it is its own effort, to be charted as a separate map. Events depend on it only for switching online collection on. See [Decide Whether Paid Events Wait for the Payment Foundation](tickets/16-paid-events-sequencing.md).
- Platform-sent WhatsApp messages on an organizer's behalf. Wanted eventually and configurable, but built in a later effort; the notice types are defined so a sender can plug in. It brings guest opt-in, pre-approved templates, cost and number ownership. See [Define Organizer Notifications and the Contact Handoff](tickets/14-organizer-notifications-and-handoff.md).
