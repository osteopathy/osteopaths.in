---
type: grilling
blocked_by: [01]
---
# Define the Registration Lifecycle and Capacity Rules

## Question

A Registration can be `pending`, `approved`, `rejected`, `waitlisted` or `cancelled`. Each Event chooses between automatic approval and manual approval, and a full Event should waitlist.

How does the approval mode map to these statuses? What counts against capacity: pending Registrations, or only approved ones? Is capacity checked and taken in one atomic step so two people cannot take the last place? Does a cancellation promote the next waitlisted Registration automatically or leave that to the organizer? How do `registrationOpen` and the registration deadline interact with status and capacity? How is a duplicate Registration (same email, same Event) handled?

## Done when

There is a state diagram of Registration statuses with the trigger for every transition, a capacity-counting rule, a waitlist-promotion rule, and a duplicate rule.

## Answer

A Registration is `pending`, `approved`, `waitlisted`, `rejected` or `cancelled`. Where it lands on submit depends on the Event's approval mode and its capacity; where it goes afterwards depends on who acts.

**Approval modes (one per Event).**
- **Auto-approve:** a Registration that fits is `approved` on submit.
- **Manual:** it lands `pending` until an organizer approves or rejects it.
- **Returning registrants:** a Registrant who qualifies as returning is `approved` on submit; a first-timer lands `pending` for review. A **returning registrant** is one whose email (compared case-insensitively) and phone both match an earlier Registration that was marked attended at an Event run by the lead organizer or a co-organizer of this Event. The match is on typed details that nothing verifies, so it can still be gamed by someone who knows both; the organizer can cancel any Registration afterwards. The mode only works where organizers record attendance, so it depends on the attendee-management ticket.

In every mode, a Registration that does not fit is `waitlisted`.

**Capacity.** A place is held by every `pending` and `approved` Registration, sized by its party (the Registrant plus any guests; the guest rules belong to the guests ticket). Rejecting or cancelling a `pending` or `approved` Registration frees its places; a `waitlisted` one holds none, so approving a pending Registration never fails for lack of room. The check is one conditional update that adds the party size to the Event's held-places counter only if it still fits within the maximum capacity, so it does not depend on the transaction behaviour the appointment survey could not verify. No maximum means unlimited and no waitlist. The waitlist can have an optional per-event cap; once it is full, registration closes. Waitlisted Registrations are ordered by when they registered.

**Waitlist promotion.** One per-event setting, `Automatic` or `By organizer`, defaulting from the approval mode: auto-approve defaults to Automatic, manual to By organizer, returning registrants to Automatic. When a place frees up:
- **Automatic** promotes, in order, only those who would have been approved on submit (any waitlisted Registration in auto-approve mode; returning registrants in the returning mode). Anyone else stays waitlisted until an organizer acts.
- **By organizer:** nothing moves on its own. An organizer promotes a waitlisted Registration straight to `approved`, since their action is the review.
Whether promotion may skip a party that does not fit and take a smaller one behind it is left to the guests ticket.

**Registration window.** Registering is open while the Event is published, the organizer has not closed it, and it is before the registration deadline, or before the Event starts if there is no deadline. The organizer can close or reopen registration by hand, which overrides the automatic closing time. A full Event goes to the waitlist rather than closing. Derived from the lifecycle decision rather than chosen here: a draft, postponed, cancelled or already-ended Event accepts no registrations, and while an Event is postponed automatic promotion is paused (organizer actions still work).

**Duplicates.** One active Registration (`pending`, `approved` or `waitlisted`) per email per Event. A second submit with that email returns the existing one instead of creating another. A `cancelled` Registration does not block registering again. A `rejected` one stands for that Event: the same email or phone cannot submit again.

**Transitions.**

| From | To | Trigger | Places |
|---|---|---|---|
| (submit) | approved | auto-approve mode, or returning registrant in the returning mode, and it fits | taken |
| (submit) | pending | manual mode, or a first-timer in the returning mode, and it fits | taken |
| (submit) | waitlisted | it does not fit and the waitlist has room | none |
| (submit) | refused | registration closed, waitlist full, duplicate active, or previously rejected | none |
| pending | approved | organizer approves | already held |
| pending | rejected | organizer rejects, with a reason | freed |
| waitlisted | approved | automatic promotion (Automatic setting, qualifying) or organizer promotes | taken |
| pending, approved | cancelled | Registrant cancels (rules in the guest self-service ticket), organizer cancels, or the Event is cancelled | freed |
| waitlisted | cancelled | Registrant or organizer cancels, or the Event is cancelled | none |

`rejected` and `cancelled` are final for that Registration. Only the lead organizer and co-organizers approve, reject, promote and cancel on someone's behalf.

**Consequences for other tickets.**
- Guests: party size, and whether promotion may skip a party that does not fit.
- Paid registration: a `pending` unpaid Registration holds places, so a hold-and-expiry rule is needed.
- Attendee management: organizers need approve, reject, promote, cancel, and marking attendance, which the returning mode depends on.
- Guest self-service and notifications: nothing can tell a waitlisted guest they got in, so the guest's link must show the current status.
- Schema changes: an approval-mode column with three values (the schema has only a yes/no approval switch), a promotion setting, an optional waitlist cap, a held-places counter, and a way to look up earlier attended Registrations by email and phone.

**Refined by the guest self-service ticket.** A duplicate submit no longer "returns the existing one". It creates no second Registration and shows only that the email is already registered, with no link, status or details (except in the browser that holds the token), so typing someone else's email reveals nothing.

**Refined by the paid registration ticket.** A paid Registration has one more way to become `cancelled`: its unpaid hold runs out (the guest has not tapped "I've paid" within the organizer's set hours). It frees the places, and the release happens lazily since there is no scheduler.

**Refined by the event types ticket.** Capacity may be left empty, meaning unlimited: no places are counted, the conditional update is skipped and there is no waitlist. An organizer-added walk-in may exceed a set capacity and is flagged "over capacity"; guests registering themselves always respect it.

**Refined by the edits-after-registrations ticket.** One new transition exists: a pending or approved Registration may move to `waitlisted`, only through the prompt shown when an organizer lowers capacity below the places held. It applies only to a free or unpaid Registration, releases its places, keeps its original registration time for ordering, and shows the guest a reason. A paid Registration in that situation can only be cancelled with a full refund.

**Refined by the registrant data handling ticket.** After a rejected Registrant deletes their details, the block on their email and phone still holds through a salted one-way hash kept for that Event only, and Returning-registrant recognition only reaches back to Registrations not yet anonymised (at most two years).
