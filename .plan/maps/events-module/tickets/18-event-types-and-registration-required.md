---
type: grilling
blocked_by: []
---
# Define Event Types and Whether Registration Is Required

## Question

Events come in very different shapes. The examples given were a free medical camp, an education workshop, and a 3 to 4 day meditation program. The schema has a fixed list of event types (workshop, seminar, webinar, certification, group-session, meetup, conference, other), with no "camp" or "program", and every decision so far assumes a person registers before attending.

Does every Event have registration, or can an Event run without it (an open-door camp where people just turn up, listed with its details and no Register button)? If registration can be off, what does an Event without registration still support: attendance marks, certificates, capacity, a headcount? What are the types offered, and does a type set defaults (a medical camp free with approval off and a large capacity, a multi-day program with sessions and approval on)? How large can capacity and a waitlist be for a camp with hundreds of walk-ins? Does a multi-day program need anything the others do not, such as one registration covering several days with per-day attendance (already decided) and optional days?

## Done when

There is a decision on whether registration is optional per Event, the list of Event types with their defaults, and what an Event without registration supports.

## Answer

**Registration is always required.** Every Event has registration; there is no "registration off" mode and no Event without a Register button. An open-door camp is an Event that is free, auto-approve and has no capacity, so anyone can register in seconds. The people who turn up unregistered are handled on the day (below), not by removing registration. Because registration is never off, every earlier decision (lifecycle, capacity, approval, Companions, attendance, Certificates) holds for every Event unchanged.

**Walk-ins on the day.** An organizer chooses, per situation, between two ways to record a person who turns up without registering:
- **Named walk-in.** An organizer (lead, co-organizer, or a coordinator, including door staff on the check-in link) adds a Registration on the spot using the add-a-registration form already decided: name required, phone and email optional, approved and marked present. It is an ordinary Registration, so it can get a Certificate and can be followed up.
- **Unnamed headcount.** An organizer records a number of walk-ins. It is kept as **one total for the Event or one number per session**, and the organizer chooses which per Event (per session by default, since a multi-day program wants daily numbers). It is reporting only (assumption: the answer did not say it should count against capacity): it never changes places left, the waitlist, Certificates or Returning registrant status.

**Capacity.** Capacity is optional. Left empty it means unlimited: no place is counted, there is no waitlist, and the conditional update on places is skipped. When set it is any positive whole number, and the waitlist rules apply as decided. A named walk-in added by an organizer may go beyond a set capacity, and the Event is then shown as "over capacity" to organizers only, so a camp is never turning away someone who is standing at the door. Guests registering themselves always respect capacity.

**Event types.** The list is trimmed to five: **Camp**, **Workshop**, **Program**, **Talk** and **Other**. Talk covers what the schema called seminar, webinar and conference; a meetup or certification course is a Workshop or Other. There is no existing event data, so nothing is remapped. The type is a label, a filter on the public list and a set of starting values; it has no behaviour of its own, and changing it never hides a setting.

| Type | Meant for | Starting values (all editable) |
|---|---|---|
| Camp | free health or community camp, walk-ins expected | free, auto-approve, no capacity, Companions on, one session |
| Workshop | one focused learning session | manual approval, capacity blank, Companions off, one session |
| Program | multi-day retreat or course | manual approval, one required session per day, Companions off, waitlist on |
| Talk | seminar, webinar, conference, meetup | auto-approve, Companions off, one session |
| Other | anything else | nothing prefilled |

Prefills are applied only when the type is first chosen on a new draft and never overwrite a value the organizer already typed. Changing the type afterwards does not re-apply them.

**A multi-day Program.** It needs nothing the others do not. One Registration covers the whole Event, as decided; there are no optional days and no per-day price. Someone who comes for only some days simply has fewer Attendance marks, and the required-session and completion rules already decide whether they completed it.

**Consequences for other tickets.**
- Attendee management: the add-a-registration form is also the named walk-in route (marked present on creation), and the attendance screen gets a headcount entry, per Event or per session as configured.
- Door-staff check-in link: it should allow adding a named walk-in and entering the headcount; that ticket sets the exact scope and what is recorded.
- Registration lifecycle: an unlimited Event has no capacity check and no waitlist; an organizer-added registration may exceed capacity and flags "over capacity".
- Schema changes: the type column takes the five values; capacity is nullable meaning unlimited; the Event stores the headcount scope (Event or session) and the headcount numbers (per Event or per session); and the registration records that it was added by an organizer as a walk-in.
- Public list: the type is a filter chip beside Service, format and price.
