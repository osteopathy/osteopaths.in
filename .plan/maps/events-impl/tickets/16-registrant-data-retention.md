---
type: task
blocked_by: [08, 09, 13]
undermined_by: []
assets: []
---

# Implement registrant data retention and anonymisation

## Question

Per [Define Registrant Data Handling](../../events-module/tickets/22-registrant-data-handling.md):

- One configured retention setting (default 24 months) and the rule: two years after the Event ends (after cancellation for a cancelled Event) personal details are anonymised. There is no scheduler, so past-due personal fields must never be shown or exported (mask them on read) and are wiped the next time the Registration is touched; also provide a sweep that can be run wherever the platform has a schedule.
- The single anonymise routine used by retention, the guest's deletion and the organizer's action: name becomes "Deleted registrant"; email, phone, their normalised forms, notes and special requirements and each Companion's details are cleared; the registration link is revoked; a rejected Registration keeps only the salted one-way block hashes until retention; payment fields, attendance, price snapshot and action-log entries stay.
- The registration form's data notice line with the retention wording taken from the setting, and the privacy policy's Events section updated (still marked as a draft for legal review).
- Confirm the returning-registrant lookup and the CSV export ignore anonymised rows.

## Done when

Retention, guest deletion and organizer anonymisation all go through one tested routine, past-due data is never displayed or exported, and it is verified against a seeded past Event.
