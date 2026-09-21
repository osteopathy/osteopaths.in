---
type: prototype
blocked_by: [02, 03, 05]
---
# Prototype the Registration Dialog and the Event Page

## Question

How should registering look and behave, from a profile event card to a confirmed, pending or waitlisted Registration?

Prototype the profile event card with its Register button, the registration dialog (details, guests, payment when the Event is paid, then a confirmation that differs for confirmed, pending and waitlisted), and the standalone event page at `/events/<slug>` that uses the same flow. Include the full and closed states, the cancelled Event, and how a virtual link or venue is revealed only once approved (the profile currently says "Venue shared after booking").

## Done when

A rough clickable prototype exists for every registration state and the event page, is linked from this ticket as an asset, and the answer records which layout and copy were preferred.

## Answer

Registration uses the **stepped dialog** on both surfaces (the profile card and the event page), with the outcome **forecast on the button and inside the form**, and the result screen kept as prototyped.

The prototype is captured on the throwaway branch `prototype/events-registration` (commit `4707e46`). Check it out, start the dev server and open `/prototype/event-registration?variant=A` (also `B` and `C`); a panel reaches every state. Its README explains how to run it. It is not for merging. Three variants were compared: **A**, a stepped dialog like Book an appointment; **B**, a page-first inline form with no modal; **C**, a live-ticket side sheet with the outcome shown up front.

**Profile card (variant A's card).** Title, facts (date, price, format, places left), a short description, the time and city, a Register button and an "Event details →" link. After registering, the card shows the registration's status chip and a "View my registration" action. The button's label follows the state: Register, Request a place, Join the waitlist, or a disabled Full, Registration paused (postponed), Cancelled, Ended or Registration closed.

**Forecast on the button.** Borrowed from variant C, but only what is knowable before we know who the visitor is: capacity plus the approval mode, for one person. Auto-approve says confirmed instantly; manual says organizer approval needed; a full event says you will join the waitlist (#N).

**Dialog.** Steps are Your details, then Guests (only when Companions are on), then Review. A live "your place" forecast shows throughout and updates as the party changes (the prototype's dialog showed it only on the Review step; this decision extends it to every step); the submit button names the outcome (Confirm registration, Send registration, Join the waitlist, or Confirm and pay for a paid event). A party that does not fully fit is shown as joining the waitlist together. Companion rows take a name (required) and optional email and phone, up to the event's maximum. Before submitting the wording is future tense ("You'll be confirmed right away"); the result screen is past tense ("You're in").

**Returning-registrants mode, wording decided.** Before submit, the button and the dialog say generically that returning attendees are confirmed instantly and otherwise the organizer reviews, and never say which applies. The outcome is revealed only on the result screen, so typing someone else's email and phone reveals nothing about their attendance history. The same holds for identity-dependent refusals (already registered, previously rejected): they are learned only on submit and shown on the result screen.

**Event page.** A two-column page: the title, facts, organizers, any status notice, description, when and where, and the agenda on the left; a sticky register card on the right with the price ("per person, guests included"), places left, a line on how approval works, the deadline and the Register button, opening the same dialog. Closed states show a status notice with the reason and a disabled button.

**Result screen (kept as prototyped).** Status headline and one-sentence explanation; who is registered, how many places and the amount; where the event is (the exact venue or join link appears only once the registration is approved, otherwise the city and "shared once you're approved"); a pay button when a paid registration is approved; then a private "keep this link" block with Copy and a WhatsApp handoff, because there is no email and no account; and a Cancel my registration action.

**Left provisional or open, passed on.**
- Paid registrations: the prototype's "Pay now" and "pay once approved" screens are placeholders until the paid-events sequencing and paid-registration tickets decide when payment is taken.
- The private link, cancelling, and how the profile card can recognise a returning visitor's own registration: showing "your status" on the card needs the browser to remember a token, which is for the guest self-service ticket.
- The WhatsApp handoff: for the notifications and handoff ticket.
- Venue and join-link disclosure: the prototype assumed the exact venue and link appear only once a registration is approved. The schedule ticket, which is still open, must confirm that rule.

**Updated by the schedule ticket.** The exact address is public for an in-person Event; only the join link is shown once approved. A hybrid Event adds a step where the Registrant chooses In person or Online. The result screen's "shared once you're approved" wording therefore applies to the join link, not the address.

**Updated by the registrant data handling ticket.** The registration form shows one short data notice under the fields: whose event it is, that details are kept for two years after it ends, that they can be deleted from the registration page, that Companions' details are shared with their knowledge, and a privacy policy link. There is no consent tick.
