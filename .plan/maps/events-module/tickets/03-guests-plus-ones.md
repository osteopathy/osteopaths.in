---
type: grilling
blocked_by: [02]
---
# Define Companions (Plus-ones)

## Question

A Registration may bring guests (the schema has an allow-guests switch, a per-registration maximum, and guest details). Guests are in scope for this effort.

Do guests take capacity places, and does a Registration with guests fit only if all of them fit? Is each guest priced at the Event price? Which guest details are required (a name only, or an email as well)? Can a Registrant cancel one guest without cancelling their own place? What does the organizer see for guests in the attendee list and at check-in?

## Done when

Guests have a capacity rule, a price rule, a required-details rule, a partial-cancellation rule, and a defined place in the attendee list.

## Answer

The people a Registrant brings along are **Companions** in the glossary and code (screens may still say "guests", and earlier tickets in this map use that word). A Companion holds a place and pays like anyone else, but is not a Registrant.

**Switching them on.** Companions are set per Event and are off by default. The organizer turns them on and sets the maximum Companions per Registration, using the schema's existing allow-guests switch and per-registration maximum. Until then a Registration is for one person.

**Capacity.** A party (the Registrant plus their Companions) is all-or-nothing. If it does not fully fit, the whole Registration is waitlisted; nobody is admitted without their Companions and a party is never split. When a place frees up, promotion walks the waitlist in order and promotes the first party that fits, so a party that is too big keeps its place in line for the next opening and seats do not sit empty.

**Price.** Every Companion costs the Event price, so a party of three pays three times. The refund mechanics, how a coupon applies per head, and early-bird pricing belong to the paid-registration ticket.

**Details.** A name is required for each Companion. Email and phone are optional, collected when the Registrant has them. Nothing can be sent to a Companion in any case, since the platform has no email or SMS sender.

**Recognition.** A Companion's attendance never makes them a returning registrant later. Recognition looks only at Registrations a person made themselves, so Companion details never affect approval.

**Changing the party after registering.**
- **Free Event:** the Registrant may remove Companions and keep their own place, until the self-cancel cutoff (the guest self-service ticket sets the cutoff). This frees places. They cannot add Companions: another person registers separately, or the organizer adds them.
- **Paid Event:** the Registrant cannot change the party. An organizer may remove a Companion and settle any money directly with the Registrant, outside the platform, until partial refunds exist. Cancelling the whole Registration still follows the normal full-refund rules. Removing one Companion from a paid Registration leaves the payment record unchanged, with a note.

**In the attendee list.** A Registration is shown as the Registrant with their Companions underneath, and each person is checked in individually, so a Companion who arrives late or not at all is recorded truthfully. The held-places counter counts every person in the party.

**Consequences for other tickets.**
- Paid registration: price per head at the Event price; partial refunds for one Companion are out until the payment foundation supports them; a coupon needs a per-head scope; a hold on an unpaid Registration is for the whole party.
- Registration experience prototype: the dialog collects Companions (name required, email and phone optional, up to the maximum) and must explain that a party that does not fit is waitlisted whole.
- Attendee management: Companions appear under their Registration, are checked in one by one, and an organizer can remove one, including on a paid Registration.
- Guest self-service: on a free Event a Registrant can remove Companions up to the cutoff; on a paid Event they cannot.
- Schema changes: the current guest fields (a count and a JSON list with a name and optional email) cannot record a phone or per-person check-in cleanly, so Companions probably need their own table, with a name, optional email and phone, and an attendance mark.
