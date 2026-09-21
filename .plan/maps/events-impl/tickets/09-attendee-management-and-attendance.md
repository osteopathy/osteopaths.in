---
type: task
blocked_by: [07]
undermined_by: []
assets: []
---

# Implement attendee management, attendance and walk-ins

## Question

Per [Define the Organizer's Attendee Management Workflow](../../events-module/tickets/08-attendee-management.md) and the walk-in parts of [Define Event Types and Whether Registration Is Required](../../events-module/tickets/18-event-types-and-registration-required.md):

- The organizer screens for the lead and co-organizers: the attendee list (Companions underneath, status filters, search, a "returning" marker, CSV export), the registration detail (contacts, Companions, payment record, internal note, reasons, action history), the per-session attendance screen, and the add-a-registration form.
- The actions with their roles and effects: approve (bulk allowed), reject with a reason, promote from the waitlist, cancel on someone's behalf with a reason, remove a Companion, mark present (bulk and undo), mark completed or not completed, add a note, re-issue the private link, and anonymise a Registration.
- Attendance per person per session with the derived attended and completed rules and the override; the returning-registrant lookup reads earlier present marks.
- Named Walk-ins (approved and marked present at once, allowed over capacity and flagged) and the unnamed headcount, per Event or per session as the Event is set.
- A coordinator sees the list and marks attendance only. Every action writes the action log with who and when; each export writes an `export` entry and opens with the responsibility reminder.

## Done when

Organizers can run an Event's attendance end to end under the roles above, the action log records every action, completion and the returning lookup are tested, and it is verified in a real browser.
