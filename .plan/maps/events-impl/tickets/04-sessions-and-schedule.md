---
type: task
blocked_by: [03]
undermined_by: []
assets: []
---

# Implement Event sessions and the schedule

## Question

Per [Define Sessions and the Event Schedule](../../events-module/tickets/12-sessions-and-schedule.md):

- Manage an Event's sessions in the provider app: title, description, start and end, order, an optional flag (required by default), materials, and optional venue or join-link overrides (never a format override).
- Enforce that every session sits inside the Event window in the same transaction as any window or session change; refuse a window change that would strand a session; an Event with no listed sessions is one implicit session.
- Cancel an individual session with a reason (stays listed, left out of completion).
- Show times in the Event's zone with the viewer's local time everywhere they appear.
- Hybrid Events: the attendance mode and price per mode are read by registration in a later ticket; here only store and validate them.

## Done when

An organizer can add, reorder, edit, cancel and remove sessions with the window rule enforced and tested, times display in both zones, and it is verified in a real browser.
