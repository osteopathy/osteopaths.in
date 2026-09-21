---
type: grilling
blocked_by: []
---
# Define Registrant Data Handling

## Question

Registrants have no account, yet the module keeps their names, phone numbers and emails, their Companions' names, attendance marks, notes, payment state and Certificates. The platform also relies on some of that data for later decisions: one active Registration per email, blocking a rejected email or phone, and recognising a Returning registrant from earlier attended Registrations.

How long is a Registration's personal data kept after the Event (until a year after, forever, until the organizer deletes it)? Can a Registrant ask for their data to be deleted or anonymised, and how would that be verified with no account (through their private registration link only)? What is kept regardless, and why: payment records that must stay immutable, a Certificate that names them, the rejection block, the returning-registrant history? Is there an anonymise step (keep counts and attendance, drop name, phone and email) rather than a delete? Who is responsible for the data, the organizer who collects it or the platform that stores it, and what does each Registrant see about that when registering (a short notice, a consent tick, a link to the privacy policy)? What may organizers export and can they keep an exported CSV of phone numbers, given the platform cannot control it after export? How does this sit with India's Digital Personal Data Protection Act 2023, and what needs a lawyer's review rather than a product decision?

## Done when

There is a retention rule, a deletion or anonymisation rule with its verification, a list of what is kept regardless and why, a rule for the notice shown at registration, and a list of the points that need legal review.

## Answer

This is a product decision, not legal advice. The platform's own privacy page is still "a draft for legal review" (its retention periods and rights-request process are unconfirmed), so everything here is meant to be adjustable by that review, and the retention period is a single setting.

**Whose data it is.** The **lead organizer owns** a Registrant's data and is accountable for it; the **platform hosts** it, enforces the retention rule and runs deletion. This mirrors appointments, where the provider owns the Client records. The registration form and the privacy policy say so.

**What is personal data here.** The Registrant's name, phone and email, each Companion's name (and email and phone if given), the organizer's notes and special requirements on a Registration, the phone's last four digits shown to door staff, the Registrant's and Companions' attendance marks, and the name on a Certificate.

**Retention.** Personal details are kept for **two years after the Event ends** (for a cancelled Event, after its cancellation), then **anonymised**. The period is one configured setting so a legal review can change it. Because the app has no scheduler, correctness does not depend on a job: once a Registration is past its date its personal fields are never shown or exported, and they are wiped the next time it is touched (derived from that constraint). A periodic sweep can also run wherever the platform has a schedule.

**What anonymising does.** The Registration becomes "Deleted registrant": name, email, phone, their normalised forms, notes and special requirements are cleared; each Companion's name, email and phone are cleared; the registration link is revoked. What stays is what the organizer and platform need without identifying anyone: status, party size, attendance mode, attendance marks, the price snapshot and payment fields (payment records stay immutable), timestamps, and the action-log entries (which hold ids, not names).

**A guest's deletion request.** A **"Delete my details"** action on the guest's own registration page, behind a confirmation, anonymises the Registration and its Companions at once (the Registrant is the only holder of the link, so they answer for the party; derived). The private link is the only verification, as elsewhere in this map: anyone holding it can act, which is the same weakness that lets them cancel. Rules:
- A **free** Registration with a place still active is cancelled first, then anonymised, in one step.
- A **paid** Registration is refused while a refund is owed or a claimed payment is unconfirmed, and, if its place is still active, the guest must cancel first under the normal rules or wait until the Event has ended. The message says which and why (derived: the organizer needs the person to settle money).
- An organizer with attendee-management rights may also anonymise a Registration from the registration screen, under the same refusals, recorded in the action log (derived).

**Certificates.** The delete action asks: **"Also remove your name from your Certificate?"** If yes, the Certificate stays at its link but reads Withdrawn, with "Recipient removed at their request" in place of the name, so a printout stays checkable without exposing them. If no, the Certificate stays as issued with the name it carries.

**A rejected Registrant.** They may delete their details. A **salted one-way hash** of their email and phone is kept for that Event only, so the block against registering again still holds without keeping any readable contact detail; it cannot be read back, and is dropped when the Registration is anonymised at the end of retention.

**Returning-registrant history (derived consequence).** Recognition compares against earlier attended Registrations, so it lasts at most two years and is lost for anyone who deletes their details. That is an accepted cost of the retention rule.

**Exports.** Organizers may still export the CSV as decided. Each export writes an **action-log entry** (who, when, how many people) and the file opens with a short reminder that the organizer is responsible for it. Anonymised Registrations export as "Deleted registrant" only. The platform cannot control a file after download, and says so.

**The notice at registration.** One short line under the form, with no consent tick: "Your details go to <organizer>, who runs this event. They are kept for two years after it ends, and you can delete them from your registration page. You are also sharing your companions' details with their knowledge. Privacy policy." The wording adapts if the retention setting changes. The privacy policy's Events section is updated to match, still as a draft for legal review.

**Other data flows to state (derived).** The guest's browser remembers their registration link (stored on their own device); a WhatsApp handoff takes a phone number and message out of the platform to the organizer's own WhatsApp; door staff see only the last four phone digits; admins see names on the owed-refund list, never phone or email.

**Needs a lawyer, not a product decision.**
- Whether the organizer or the platform is the responsible party under India's Digital Personal Data Protection Act 2023, and how the notice-only approach (no consent tick) sits with it.
- Whether the two-year period is right, and the retention of payment records.
- The rights of a **minor**: a camp or workshop may register children, and the Act treats children's data specially (a parent or guardian's consent).
- **Health information**: a medical camp's organizer may type health details into notes or special requirements; whether to forbid that, warn against it, or treat it as sensitive.
- The strength of verifying a deletion by the private link alone.
- Breach handling, a grievance contact, where data is hosted and any transfer abroad.
- The privacy contact, legal entity and governing law the pages still lack.

**Consequences for other tickets.**
- Attendee management: a registration-level anonymise action, and an export entry in the action log.
- Guest self-service: the "Delete my details" action and its refusals appear on the guest page.
- Certificates: a Certificate can be withdrawn with its name blanked at the recipient's request.
- Registration lifecycle: the rejection block compares hashes after deletion.
- Registration experience prototype: the registration form shows the data notice line.
- Schema changes: `anonymised_at` on the Registration; `blocked_email_hash` and `blocked_phone_hash` (rejected Registrations only); a retention-months setting; an `export` action in the action log; and on the Certificate a nullable recipient name and a `recipient_removed_at`.
