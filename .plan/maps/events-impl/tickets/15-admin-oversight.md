---
type: task
blocked_by: [07]
undermined_by: []
assets: []
---

# Implement platform admin oversight of Events

## Question

Per [Define Platform Admin Oversight of Events](../../events-module/tickets/21-admin-oversight-of-events.md):

- An admin Events area beside Services and Users: a list filterable by status, listed or unlisted and open reports, and an Event page with the team, status, counts (Registrations by status, places held, payments by state) and the owed-refund list (name, party size, amount; no phone or email).
- Admin actions with a required reason and an audit entry in the Event audit table: unlist and relist (its own flag, reversible only by an admin), cancel (final; every active Registration cancelled and paid ones flagged refund owed, guests see "Cancelled by the platform", an optional guest message), and marking a refund only when the organizer has confirmed it.
- Organizers see "Unlisted by the platform" and the reason on their Event screen and in the activity feed.
- A lead whose profile is not active has their Events unlisted and paused; deleting a User account is refused while they lead a live Event or owe a refund, with the drafts and past-Event handling and the Certificate issuer name snapshot as specified.
- The public "Report this event" link with a reason list, optional details and contact, rate limited, queued for admins as open, dismissed or actioned, with the reporter hidden from organizers.

## Done when

Admins can unlist, relist, cancel and review reports with audit entries, the user-deletion and inactive-lead rules are enforced and tested, and it is verified in a real browser.
