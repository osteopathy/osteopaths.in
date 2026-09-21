---
type: grilling
blocked_by: []
---
# Define the Event Lifecycle

## Question

An Event can be `draft`, `published`, `cancelled`, `completed` or `postponed`. Today a provider can set draft, published or cancelled by hand, and can delete an Event outright, which silently deletes its registrations.

What are the legal transitions between statuses, and who may make each one? What happens to existing Registrations when an Event is cancelled or postponed, and does an Event complete automatically once its end time passes? Should an Event with Registrations be deletable at all, or only cancellable? What does the public see in each status, and is a reason required for cancelling or postponing (the schema has one)?

## Done when

There is a status table (from, to, who, effect on Registrations, public visibility) and a rule for deletion that cannot lose Registrations by accident.

## Answer

An Event is `draft`, `published`, `postponed` or `cancelled`. `completed` is not a stored state: a published Event whose end time has passed is treated as completed everywhere, with no scheduled job and nothing stored to go stale. Only `published` Events become completed, so a postponed Event whose old dates have passed stays postponed until it is republished or cancelled.

**Who may act.** The lead organizer and co-organizers may publish, postpone and republish. Only the lead organizer may cancel or delete.

| From | To | Who | Rule | Effect on Registrations | Public effect |
|---|---|---|---|---|---|
| draft | published | lead, co-organizer | The Event's required details must be filled in (real start and end times, and the venue or meeting link the form already requires). | None yet. | Page goes live; listed on the profile while upcoming. |
| published | draft | lead, co-organizer | Only while the Event has no Registrations. Once anyone has registered, draft is unreachable. | None. | Page and listing disappear. |
| published | postponed | lead, co-organizer | A reason is required. | Kept as they are. Registering is paused. Registrants who no longer want to attend can cancel. | Page stays, with a Postponed banner and the reason; stays on the profile's upcoming list, flagged as postponed. |
| postponed | published | lead, co-organizer | New start and end times must be set. | Kept. Registering reopens if capacity remains. | Page and listing return. |
| published or postponed | cancelled | lead only | A reason is required. Final. | Every active Registration (pending, approved, waitlisted) becomes cancelled; paid ones are flagged for refund (the refund rules are the paid-registration ticket's). | Page stays reachable with a Cancelled banner and the reason, because it is how guests find out; removed from the profile. |
| any | (deleted) | lead only | Warned; blocked when any Registration has a payment record (see Deletion). | Deleted with the Event. | Page and listing disappear. |

`cancelled` is final: no reopening. To run an Event again, the organizer duplicates it into a new draft.

**Deletion.** The lead organizer may delete an Event after a strong warning, and its Registrations go with it. Deletion is blocked, and the organizer must cancel instead, when any of its Registrations has a payment record, so a refund owed and the immutable ledger are never erased. An Event with only free or payment-less Registrations may be deleted.

**Visibility.** Draft is private. Every other status keeps its event page reachable, with a Cancelled, Postponed or Past banner. The profile lists only upcoming published Events, and postponed ones flagged as postponed; cancelled and past Events drop off the profile.

**Consequences for other tickets.**
- Registration lifecycle and capacity: an Event's cancellation cancels all active Registrations, and a postponed Event pauses registering but keeps existing Registrations.
- Schema changes: deletion needs a guard that refuses when any Registration has a payment record, in addition to not cascading payment and ledger rows.
- Guest self-service: a Registrant must be able to cancel while an Event is postponed, whatever the normal self-cancel cutoff.
- Sessions and schedule: republishing a postponed Event requires new dates; editing dates or venue after Registrations exist is not settled here.
- With no way to message guests, the page banner is the only notice of a cancellation or postponement, so the event page and each guest's link must show the current status.

**Refined by the schema changes ticket.** Deletion is also refused while any valid Certificate exists for the Event, since a Certificate's purpose is to stay verifiable. The guard is a foreign key restrict plus a database trigger on Registrations with a payment record, and the application deletes the unpaid Registrations itself inside one transaction.

**Settled by the edits-after-registrations ticket.** Once any active Registration exists, a material edit (date or time, venue, price or fee, join link, or the session agenda) needs a warning and a reason and leaves a public change note; guests gain no new right to cancel. These fields lock once the first session starts, and the Event is read-only apart from attendance, Certificates and refunds after it ends.

**Refined by the admin oversight ticket.** A platform admin may also cancel an Event (final, same effects, guests see "Cancelled by the platform" while the reason stays with organizers) and may unlist it. While the lead's provider profile is not active, an Event is unlisted and paused, derived from the profile's status.
