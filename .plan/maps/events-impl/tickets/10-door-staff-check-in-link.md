---
type: task
blocked_by: [09]
undermined_by: []
assets: []
---

# Implement the door-staff check-in link

## Question

Per [Define the Door-staff Check-in Link](../../events-module/tickets/19-door-staff-check-in-link.md):

- The lead creates, names, adjusts the window of, lists and revokes check-in links (at most five active per Event, checked in one transaction), seeing each link's last use and count.
- The page at `/events/<slug>/check-in/<token>`: hashed random token, never indexed, no referrer leakage, rate limited by token and address, a session picker defaulting to the session on now, the marking window from two hours before a session to 24 hours after it.
- What it shows and does: names, parties and the last four phone digits; mark present and undo its own marks; add a named walk-in (an existing email points to the existing person); enter the headcount; pending and waitlisted people shown flagged and see-only. Nothing else.
- Every action records the link name, the time and an optional volunteer first name typed once per device, shown to organizers as "via link: <name>".
- A cancelled Event ends every link; a postponed Event pauses them.

## Done when

Door staff without accounts can check people in through a link under the rules, revocation and expiry work at once, the security behaviour is tested, and it is verified in a real browser on a phone-sized screen.
