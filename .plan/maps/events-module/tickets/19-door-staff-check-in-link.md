---
type: grilling
blocked_by: [08]
---
# Define the Door-staff Check-in Link

## Question

Camp volunteers who check people in at the door usually have no account, so the co-organizers decision gave the lead organizer a revocable check-in link: whoever holds it can mark attendance for one Event and nothing else.

What exactly does the link show and allow? Attendee names and party grouping so people can be found, but no contact details, payment or notes? Can it mark a person present and undo, and can it add a walk-in registration? Does it work per session? How is it created, how many links can one Event have, how are they named and revoked, and when do they expire (the Event's end, or a day after)? How is it kept from being guessed or passed round (an unguessable token, a short code, rate limiting), and what is recorded when it is used, given attendance normally records which organizer marked it?

The public URL decision asks that this link live under `/events/<slug>/...`, so it adds no new reserved name; this ticket sets its exact shape.

The event types decision adds that door staff may also add a named walk-in (a registration approved and marked present on the spot, name required, phone and email optional) and enter the unnamed walk-in headcount (once for the Event or per session, as the Event is set). Settle whether the link allows both, and how they are recorded when there is no organizer account.

## Done when

There is a defined scope of what the link shows and may do, a lifecycle (create, name, revoke, expire), a security rule, and a rule for what is recorded about who marked attendance through it.

## Answer

A **check-in link** is a private page for door staff without accounts. It lets whoever holds it find people, mark them present, add walk-ins and enter a headcount for one Event, and nothing else.

**Where it lives.** `/events/<slug>/check-in/<token>`, under the Event, so it adds no reserved name. It is never indexed and does not leak the link onward (no referrer), like the Registration link.

**What it shows.** Each person's name and their party (a Registrant and their Companions together), whether they are present at the chosen session, and the **last four digits of their phone**, so two people with the same name can be told apart. Nothing else: no full phone, no email, no payment or refund state, no organizer notes, no rejection reasons and no Registration link. It searches by name. Cancelled and rejected Registrations are not listed.

**What it may do.**
- Mark a Registrant or a Companion present at a session, and undo a mark.
- Add a **named walk-in**: a Registration with a name (phone and email optional), approved and marked present at once, allowed over a set capacity and shown "over capacity" to organizers.
- Enter or adjust the **unnamed headcount**, once for the Event or per session, as the Event is set.
- See **pending and waitlisted** people, flagged "Not approved yet - ask the organizer", but only see them: they cannot be marked present, approved or admitted from the link. Approval stays with organizers, so a link never bypasses the approval mode.

It cannot see or change anything about the Event, payments, Certificates, exports, notes, other Events or the team, and it cannot approve, reject or cancel.

**Sessions.** A picker defaulting to the session on now (or the next one). Marks apply to the chosen session only, and a cancelled session is not offered. Marking is blocked before a session is about to begin or long after it ends (derived: from two hours before its start until 24 hours after its end, so early arrivals and late corrections work). The message says why.

**Lifecycle.**
- **Create.** Only the lead organizer creates links, once the Event is published, and gives each a name such as "Front gate". An Event may have up to five active links, so a lost phone costs one link, not all of them.
- **Revoke.** The lead revokes any link at once, and it stops working immediately. Co-organizers can see the links but not create or revoke them.
- **Expiry.** A link opens a set time before the first session and ends a set time after the last session ends, 24 hours either side by default, adjustable per link by the lead. Revoking ends it earlier.
- **Event changes (derived).** A cancelled Event ends every link. A postponed Event pauses them until it is republished, because its dates are stale.
- **Visible to the lead.** Each link's name, when it opens and ends, when it was last used and how many marks it made.

**Security.** The token is long, random and stored hashed, like Registration links, so it can be revoked and never read back. Requests are rate limited by token and by address (exact limits set when built). There is no PIN and no device lock: the protection is the unguessable token, the short window, the small fixed scope and instant revocation. A forwarded link works for whoever holds it until revoked or expired, which is why it carries no contact details beyond the last four digits.

**What is recorded.** Every mark, walk-in and headcount entry made through a link records **the link's name and the time**, shown to organizers as "via link: Front gate". The volunteer may type an optional first name once per device, which is stored with what they do. Organizers see these in the same action history as their own actions. Undoing a mark through a link is recorded too (derived: a link may undo only marks made through a link, not marks an organizer made in the app).

**A walk-in whose email is already registered (derived).** Because there is one active Registration per email, the walk-in form cannot create a second one; it tells door staff that person is already registered and points to them in the list to mark present, without revealing anything beyond what the list already shows.

**Consequences for other tickets.**
- Attendee management: the action history and attendance screen show "via link: <name>" entries, and organizers can see per-link usage.
- Co-organizers and speakers: the account-less door staff line is now this decision; only the lead manages links.
- Registration lifecycle: link-added walk-ins may exceed capacity like other organizer-added ones.
- Schema changes: a check-in link record per Event (name, hashed token, created by, opens at, ends at, revoked at, last used at, use count); attendance, walk-in and headcount records that can be attributed to a link and an optional typed volunteer name instead of an organizer; and a rate limit on the link's requests.
