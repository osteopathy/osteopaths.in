# Events Module Specification

The destination of the [events module map](map.md): what the events module is, decided well enough that implementation can be planned without re-deciding behaviour. It consolidates 22 resolved decision tickets. **Each ticket remains the source of truth for its own detail and reasoning; where this document and a ticket seem to differ, the ticket wins** (and the list of "later decisions that replaced earlier ones" near the end says where that happened). Canonical terms are in `CONTEXT.md`: Event, Event organizer, Registration, Registrant, Companion, Walk-in, Waitlist, Attendance, Certificate, Signatory, Check-in link, Registration link, Registration fee, Attendance mode, Unlisted event, Event contact, Returning registrant, Anonymised registration.

## 1. What it is

An Event is a scheduled gathering run by one or more Service providers that many people register to attend: a free medical camp, an education workshop, a three or four day meditation program. Providers create and manage Events in the provider app. Events appear on the lead organizer's public profile, on their own shareable page, and in a public `/events` list. People register without an account, in a flow modelled on booking an appointment, and manage their registration through a private link. There is no email or SMS sender in the platform, so every notice is an in-app item, a status on a page, or a WhatsApp click-to-chat the organizer taps.

The shapes the design was tested against: a free camp with hundreds of walk-ins, a single-session workshop with manual approval, and a multi-day program with sessions, a waitlist and certificates.

## 2. The Event

**Types** ([event types](tickets/18-event-types-and-registration-required.md)). Camp, Workshop, Program, Talk, Other. A type is a label, a public filter and a set of starting values, applied once when it is first chosen on a new draft; it has no behaviour of its own.

| Type | Starting values (all editable) |
|---|---|
| Camp | free, auto-approve, no capacity, Companions on, one session |
| Workshop | manual approval, capacity blank, Companions off, one session |
| Program | manual approval, one required session per day, Companions off, waitlist on |
| Talk | auto-approve, Companions off, one session |
| Other | nothing prefilled |

**Registration is always required.** Every Event has a Register button. An open-door camp is simply free, auto-approve and unlimited. People who turn up unregistered are Walk-ins (section 7).

**Lifecycle** ([lifecycle](tickets/01-event-lifecycle.md)). Draft, published, postponed, cancelled; "completed" is derived from the end time and never stored. Lead organizers and co-organizers publish, postpone and republish; only the lead cancels or deletes.
- Publishing needs the required details (real times; a venue for in-person, a join link for virtual, both for hybrid; payment instructions for a paid Event).
- Published to draft is possible only while there are no Registrations.
- Postponing needs a reason, keeps Registrations, pauses registering and automatic promotion, and lets guests cancel freely; republishing needs new dates and writes a "Rescheduled" note.
- Cancelling needs a reason, is final, cancels every active Registration and flags paid ones as refund owed. Running an Event again means copying it into a new draft (a later feature).
- Deleting is allowed after a strong warning, but refused when any Registration has a payment record or any valid Certificate exists; the guard is a foreign-key restrict plus a database trigger.
- A platform admin may also cancel or unlist an Event (section 11).

**Time and format** ([sessions and schedule](tickets/12-sessions-and-schedule.md)). Start and end each have a date and a time of day, in one IANA time zone chosen by the organizer; visitors see that zone and their own local time. The Event window is entered separately and every session must fit inside it; no listed sessions means one implicit session equal to the window. A session has a title, optional description, start and end, order, an optional flag (sessions are required by default; completion counts only required ones) and materials; it may override the venue or join link but never the format; an individual session may be cancelled (stays listed, left out of completion). Formats are in-person, virtual and hybrid. The **address is public**; the **join link is shown only once a Registration is approved**. On a hybrid Event the Registrant chooses In person or Online once for the whole party, each mode may have its own price, and both draw on one shared capacity.

**Service** ([service linkage](tickets/10-service-linkage-and-visibility.md)). An Event belongs to exactly one Service, the lead organizer's profile's, fixed once published. A Service's status never affects its Events. A private Event is an **Unlisted event**: off profiles, lists and search, reachable by link.

**Capacity and approval** ([registration lifecycle](tickets/02-registration-lifecycle-and-capacity.md)). Capacity is optional; empty means unlimited (nothing counted, no waitlist). Each Event has one approval mode: auto-approve, manual, or returning-registrants (a Returning registrant is approved on submit, a first-timer reviewed). A waitlist has an optional cap (empty unlimited, `0` none) and a promotion setting, automatic or by organizer, defaulting from the approval mode.

## 3. The team

([co-organizers and speakers](tickets/11-co-organizers-and-speakers.md)) Each person has a **role** (permissions) and a free **display title**. The lead organizer and co-organizers manage the Event and its attendees; a coordinator checks people in and marks attendance only; speakers, facilitators and instructors are only listed. Only the lead invites, removes, reorders and sets titles and bios; a provider from any Service gets a pending invitation and must accept; outside speakers are typed in (name, title, bio, with an "agreed to be named" tick) and listed only. The lead role passes to a co-organizer of the same Service (any of them may claim it if the lead's profile is deactivated). An organizer may leave (the lead must hand over first) and may hide themselves from public lists. The Event shows on the lead's and each co-organizer's profile, subject to each person's own listing switch.

## 4. Registering

([registration prototype](tickets/07-registration-experience-prototype.md); the prototype lives only on the throwaway branch `prototype/events-registration`.)

**Surfaces.** A stepped dialog on both the profile card and the Event page (Your details, Companions when on, Review; plus an attendance-mode step on hybrid). The button and dialog forecast the outcome (confirmed instantly, needs approval, joins the waitlist #N) and the button's label follows the state (Register, Request a place, Join the waitlist, or disabled Full, Registration paused, Cancelled, Ended, Registration closed). In returning-registrants mode the wording before submit is generic and the outcome is revealed only on the result screen, so typing someone's email and phone reveals nothing about their history. The form shows a short data notice (section 11).

**Registrants** are guests: name, phone, email, no account; a signed-in user's details are prefilled and the account link is optional. A named Walk-in needs only a name.

**Companions** ([Companions](tickets/03-guests-plus-ones.md)) are off by default per Event, with a maximum per Registration. A party (Registrant plus Companions) is all-or-nothing on capacity; promotion takes the first waitlisted party that fits. Each Companion needs a name (email and phone optional), pays the Event price, and is checked in individually. On a free Event the Registrant may remove Companions until the cancel cutoff; on a paid Event only an organizer can.

**Statuses and transitions.** Pending, approved, waitlisted, rejected, cancelled. Pending and approved hold places through one conditional update on a held-places counter. One active Registration per email per Event; a second submit creates nothing and reveals only that the email is registered; a rejection blocks that email and phone for the Event. Cancelled and rejected are final for a Registration. A hold that expires (unpaid) or an admin or organizer cancel are further ways to cancelled; a capacity cut may move a free or unpaid pending or approved Registration to waitlisted.

**Registering is open** while the Event is published, not manually closed, and before the deadline (or the start). Registration is rate limited per network address and per email per Event, with a hidden trap field.

## 5. The guest's private page

([guest self-service](tickets/13-guest-self-service.md)) A private, unguessable, revocable link (stored hashed, valid until a year after the Event ends, remembered in the browser, re-issued by an organizer if lost) opens `/events/<slug>/r/<token>`. On it a guest sees status and reasons, the Event's banners and change notes, the join link once approved, the payment instructions and deadline, and can pay ("I've paid"), cancel until the organizer-set cutoff (always while postponed), remove Companions on a free Event, collect the whole party's Certificates, message the organizer (the Event contact), and delete their details (section 11). They cannot edit contact details or attendance mode. The page is never indexed and does not leak the link onward.

## 6. Paid events

([sequencing](tickets/16-paid-events-sequencing.md), [rules](tickets/06-paid-registration-rules.md)) Paid Events launch with **direct payment to the organizer**: the organizer types instructions; the guest registers, sees the amount and instructions, and taps "I've paid"; an organizer marks it received. The platform records status and never moves money.
- Everyone in a party pays the Event price (per attendance mode on hybrid); price, fee, mode, count and total are snapshotted on the Registration.
- Payment is asked for on approval. An unpaid place is held for organizer-set hours (default 48) unless the guest has tapped "I've paid"; expired holds are released lazily.
- Payment status: due, signalled, received, refund owed, refunded.
- An optional fixed per-person **Registration fee** is kept when a guest cancels before the cutoff (and, per Event, on a no-show); a refund is otherwise owed in full. The organizer refunds by hand and marks it.
- No early-bird and no coupons. Online collection through the payment components is specified for later and switched on once the payment foundation works (a separate effort).

## 7. Attendance, walk-ins and door staff

([attendee management](tickets/08-attendee-management.md), [event types](tickets/18-event-types-and-registration-required.md), [check-in link](tickets/19-door-staff-check-in-link.md))

**Organizer screens** for the lead and co-organizers: an attendee list (status filters, search, CSV export), a registration detail (contacts, Companions, payment, notes, history and actions), a per-session attendance screen and an add-a-registration form. Approve and mark present may be bulk; reject and cancel carry a reason the Registrant sees. Attendance is per person per session; **attended** is present at any session; **completed** is present at every required session, with an organizer override. Every action records who and when.

**Walk-ins.** An organizer adds a named Walk-in (approved and marked present at once, allowed over capacity and flagged "over capacity") or records an unnamed headcount kept once for the Event or per session; the headcount is reporting only.

**Check-in link.** The lead creates up to five named links per Event at `/events/<slug>/check-in/<token>`. A link shows names, parties and the last four phone digits, marks people present (and undoes its own marks), adds named walk-ins and enters the headcount, sees but cannot admit pending and waitlisted people, and does nothing else. It works from 24 hours before the first session to 24 hours after the last by default, is revocable at once, hashed and rate limited, and every action is recorded "via link: <name>" with an optional volunteer first name.

## 8. Certificates

([certificates](tickets/09-certificates.md)) Off by default per Event. A Certificate is a public, printable web page at `/certificates/<id>` (unguessable, never indexed), issued by the lead or a co-organizer, singly or in bulk, to each Registrant and Companion who completed the Event. The lead is issuer of record; signatories are any mix of participating organizers and typed-in guests of honour (with an agreement tick). It snapshots the Event, may carry a credit line, is edited in place with a "Corrected on" note and an edit history, and may be withdrawn with a reason (the page stays and reads Withdrawn). The Registrant collects the party's Certificates on their private page. A recipient may have their name removed at their request (section 11).

## 9. Notifications and the organizer's contact

([notifications](tickets/14-organizer-notifications-and-handoff.md)) Organizers (lead and co-organizers) get an in-app **activity feed** with an unread badge for: approval needed, guest cancellation, Event full or waitlist full, payment signalled, hold expired, and platform actions. It does not raise an item for every free auto-approved sign-up. Guests see status on their own page, and after an organizer acts a "Message on WhatsApp" button opens a prefilled chat that the organizer taps to send. Event-wide changes (cancelled, postponed, edited) use a banner plus a copyable announcement. Each Event has an organizer-typed **Event contact**, shown only after registering. Platform-sent WhatsApp is designed for and out of scope.

## 10. Public surfaces

([public URL](tickets/17-public-event-url-and-reserved-names.md))
- `/events/<slug>` is the Event page; the slug is the title plus a random suffix, regenerated while a draft and fixed at first publish. A draft is visible at its URL only to its lead and co-organizers.
- `/events` is a public list of upcoming Events (twenty at a time) with Service, format, type and free or paid filters, and a Past events view; postponed Events appear after dated ones, flagged.
- The profile shows up to three upcoming published, listed Events for each lead or co-organizer, postponed ones flagged, with a Register button.
- One shared **reserved-name list** (admin, api, articles, about, brand, examples, providers, sign-in, sitemap.xml, robots.txt, terms-and-conditions, privacy-policy, events, certificates) is enforced when creating or changing usernames and Service slugs; this closes a gap that exists today.
- One configured **site origin** replaces the five hard-coded `http://localhost:3000` values.
- Only listed published or postponed Events are indexed and in the sitemap.

## 11. Changing an Event, oversight and data

**Edits once Registrations exist** ([edits](tickets/20-edits-after-registrations-exist.md)). A material edit (date or time, venue, price or fee, join link, or the session agenda) needs a warning showing how many Registrations it affects and a reason, and leaves a public change note (field, was, now, reason; the join link's value never public) on the Event page and every guest page until the Event ends, plus a copyable announcement. Guests gain no new right to cancel. A price change touches only new sign-ups. Lowering capacity below held places shows a prompt to move parties to the waitlist (free or unpaid) or cancel them with a full refund. Format may only widen to hybrid. Dates, venue, price, format and join link lock once the first session starts; the Event is read-only after it ends apart from attendance, Certificates and refunds.

**Admin oversight** ([oversight](tickets/21-admin-oversight-of-events.md)). An admin may unlist (a separate flag, reversible only by an admin) or cancel an Event, each with a reason and an audit entry; guests see "Cancelled by the platform"; an admin sees counts and an owed-refund list, not attendee contacts. Events whose lead's profile is not active are unlisted and paused. Deleting a lead's User account is refused while they lead a live Event or owe a refund. The public may report an Event into an admin review list.

**Data handling** ([data handling](tickets/22-registrant-data-handling.md)). The lead organizer owns a Registrant's data and the platform hosts it. Personal details are anonymised two years after the Event ends (one setting). A guest can delete their details from their private page (refused while money is unsettled), choosing whether to blank their name on a Certificate; a rejected guest's block survives as a one-way hash; CSV exports are logged and carry a reminder; the registration form shows a short data notice with no consent tick. Points that need a lawyer are listed in that ticket.

## 12. Data model

The schema changes, table by table with the ticket behind each, and the migration plan are in [Define the Schema Changes and Data Migration](tickets/15-schema-changes-and-migration.md), including its later "updated by" notes. In short: the event tables are rebuilt (no events exist; a guard aborts if any do), unused columns are kept inert, one primary Service row per Event, Registrations restrict deletion with a trigger protecting paid ones, and new tables cover Companions, attendance, the action log, registration and check-in links, Certificates and their edits, the activity feed, change notes, admin audit and reports, and rate limiting.

## 13. Later decisions that replaced earlier wording

Where a later ticket changed an earlier answer, the later one holds (each earlier ticket carries a "Refined by" or "Updated by" note):
- Attendee management said an organizer-added registration does not override capacity. The event-types ticket lets an organizer-added Walk-in exceed it, flagged "over capacity"; guests registering themselves never can.
- The registration lifecycle said a duplicate submit "returns the existing one". Guest self-service replaced this: it creates nothing and reveals only that the email is registered.
- The prototype hid the address until approval. The schedule ticket made the address public and only the join link approval-gated.
- The Service linkage indexing table was narrowed by the public URL ticket.
- The co-organizers ticket had a check-in link expiring at the Event's end; the check-in link ticket extends it to 24 hours after the last session by default.
- Deleting an Event is also refused while a valid Certificate exists (schema ticket).

## 14. Out of scope, carried and open

**Out of scope for this effort:** recurring events; email reminders; **fixing the payment foundation** (appointment refunds that never run, coupons never redeemed, Razorpay connections that cannot be activated), to be its own map; platform-sent WhatsApp.

**In scope but handed to the implementation map** (not yet decided): duplicating an Event, discovery beyond the global list (per-Service listing, hub, text search, place filter, calendar), sharing and SEO (Open Graph image, structured data, cover images), provider analytics for events, and the visual design of the Certificate page.

**Defaults left to implementation** (flagged as derived in their tickets, easy to change): the cancel cutoff default (24 hours), the no-show refund default (nothing), hold hours (48), retention (24 months), check-in window (24 hours either side), and the rate-limit thresholds.

**Needs outside input before launch:** the legal review listed in [Define Registrant Data Handling](tickets/22-registrant-data-handling.md) (responsible-party role, children's data, health details, retention period, verification strength, breach handling, privacy contact), and the payment foundation before online collection can be switched on.

## 15. Known problems in today's code this work will meet

From the surveys and the map's checks: the event edit form prefills only title, description and dates (saving resets every other field), and its date-only inputs give no time of day; deleting an Event cascades away its Registrations; `event_service` is never written; nothing writes `event_registration` or maintains its counter; the appointment flow has no rate limiting and its refund path, coupons and provider connection activation do not work (affecting paid Events only when online collection is switched on later); `SITE_ORIGIN` is hard-coded; usernames are not checked against real top-level pages; and there is no email, SMS or push sender.
