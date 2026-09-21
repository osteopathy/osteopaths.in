---
type: grilling
blocked_by: [02]
---
# Define the Organizer's Attendee Management Workflow

## Question

Lead organizers and co-organizers manage an Event's Registrations from the provider app. What can they see and do?

Decide the attendee list (columns, filters by status, search, guests shown with their Registration); the actions (approve, reject with a reason, move to or promote from the waitlist, cancel on someone's behalf, add a note); check-in and attendance (per Registration, per session, and whether check-in is a timestamp or a checkbox); marking completion, which certificates will depend on; whether the list can be exported; and how an organizer adds a Registration on behalf of someone (a walk-in or phone sign-up), as providers can for appointments.

## Done when

There is a list of attendee-management screens and actions, each with its allowed roles and the Registration status change it causes.

## Answer

Lead organizers and co-organizers manage an Event's attendees from the provider app. Speakers, facilitators and instructors are only listed publicly and see none of this. Whether a `coordinator` may check people in (the door-desk job) is left to the co-organizers and speakers ticket. Every action below records who did it and when, shown to organizers only.

**Screens.**
1. **Attendee list** (per Event). Each Registration appears with its Companions underneath, its places, its payment status when the Event is paid, and when it was made. Filters by status (pending, approved, waitlisted, rejected, cancelled) and search by name, email or phone. A "returning" marker shows an organizer why someone was auto-approved (added so the reason is visible; not separately chosen). Export to CSV, limited to the same organizers because it puts personal data in a file.
2. **Registration detail.** Contact details, Companions, the payment record, an internal organizer note, the reasons given, the action history (who and when), and the actions below.
3. **Session attendance.** Per session, a list of every person (Registrants and Companions) to mark present, with "mark everyone present" and undo. An Event with no listed sessions has one implicit session.
4. **Add a registration.** For a walk-in or a phone sign-up, using the same details form as the public dialog, with Companions.

**Actions.**

| Action | Roles | Effect |
|---|---|---|
| Approve, one or many | lead, co-organizer | `pending` to `approved`. Places were already held, so it cannot fail for room. |
| Reject | lead, co-organizer | `pending` to `rejected`; a reason is required and shown to the Registrant; places freed; the email or phone cannot re-register for that Event. One at a time. |
| Promote from the waitlist | lead, co-organizer | `waitlisted` to `approved`, straight to approved because the organizer's action is the review; refused if the party does not fit. Automatic promotion follows the Event's promotion setting. |
| Cancel on someone's behalf | lead, co-organizer | `pending`, `approved` or `waitlisted` to `cancelled`; a reason is required and shown to the Registrant; places freed; a paid Registration is flagged for refund. One at a time. |
| Remove a Companion | lead, co-organizer | Reduces the party and frees places. On a paid Registration the payment record is left unchanged, with a note. |
| Add a registration | lead, co-organizer | Follows capacity and does not override it. It is approved straight away if it fits (whatever the approval mode) and waitlisted if not; to fit more people the organizer raises the Event's maximum first. |
| Mark present at a session, one or many | lead, co-organizer | Records who was present, by whom and when; undoable. |
| Mark completed or not completed | lead, co-organizer | Overrides the derived completion for one person. |
| Add an internal note | lead, co-organizer | Private to organizers. |
| Export CSV | lead, co-organizer | Downloads the filtered attendee list. |

Reasons for rejecting or cancelling are shown to the Registrant on their private page, because nothing can be emailed; organizers are told this when they enter one. Only approving and marking present can be done in bulk; rejecting and cancelling stay one at a time because each carries its own reason.

**Attendance and completion.** Attendance is recorded per person, per session. Someone has **attended** an Event when marked present at any session, and that is what recognises a Registrant as a returning registrant later (a Companion's attendance never counts). Someone has **completed** it when present at every required (non-optional) session; this is derived from the marks, and an organizer can override it for one person. Certificates will build on that.

**Derived, not chosen here.** Attendance is present or not marked; there is no separate "absent" mark. Nothing restricts when an organizer may mark attendance.

**Consequences for other tickets.**
- Schema changes: an attendance record per person per session (with who and when), a way to identify each person in a party (a Registrant and their Companions), a completion override, an action history, an organizer note, and visible-to-Registrant reasons. The registration's existing single attended, check-in and completed fields become derived or go away. Recognising a returning Registrant needs a lookup of earlier present marks by email and phone.
- Certificates: eligibility builds on derived completion with the organizer override, per person.
- Co-organizers and speakers: decide the coordinator's rights, including check-in.
- Guest self-service: the Registrant's private page shows the rejection or cancellation reason.
- Paid registration: cancelling on someone's behalf flags a refund; removing a Companion leaves the payment unchanged.

**Updated by the guest self-service ticket.** Registration detail gains a "re-issue private link" action for lead organizers and co-organizers: it creates a new link, the old one stops working, and the organizer passes it on. This is how a guest who lost their link gets a new one.

**Updated by the paid-events sequencing ticket.** Registration detail also gains "mark payment received" and "mark refunded" for lead organizers and co-organizers, because paid events take payment directly and the platform only records status.

**Updated by the paid registration ticket.** Registration detail also gains "mark payment not received" (a claimed payment goes back to due), a no-show cancellation that follows the Event's no-show refund setting, and the computed refund amount shown before an organizer marks a refund done.

**Updated by the event types ticket.** The add-a-registration form doubles as the named walk-in route: a registration added on the day is approved and marked present at once, and may exceed a set capacity (shown as "over capacity" to organizers only). The attendance screen also gets a walk-in headcount entry, kept once for the Event or per session as the Event's setting says, which is reporting only.

**Updated by the door-staff check-in link ticket.** The action history and attendance screen also show marks, walk-ins and headcount entries made through a check-in link as "via link: <name>" with an optional volunteer first name, and the lead sees each link's usage. Organizers can undo a link's mark; a link can undo only link-made marks.

**Updated by the registrant data handling ticket.** Registration detail gains an "anonymise" action for lead organizers and co-organizers (refused while a refund is owed or a claimed payment is unconfirmed), and every CSV export writes an action-log entry (who, when, how many people) and opens with a reminder that the organizer is responsible for the file. Past-retention Registrations show as "Deleted registrant".
