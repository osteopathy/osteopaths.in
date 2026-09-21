---
type: task
blocked_by: [07]
undermined_by: []
assets: []
---

# Implement the guest's private registration page

## Question

Per [Define How a Guest Manages Their Registration](../../events-module/tickets/13-guest-self-service.md):

- `/events/<slug>/r/<token>`: never indexed, no referrer leakage, valid until a year after the Event ends, read-only for a cancelled or rejected Registration until the link expires.
- Show status, organizer reasons, the Event's banners, the join link once approved (or the address per attendance mode), the Event contact as a "Message the organizer" button, and the party's Certificates once they exist.
- Actions: cancel until the organizer-set cutoff (always while the Event is postponed), remove Companions on a free Event, and the rate-limited lookups. Guests cannot edit contact details or the attendance mode.
- The "Delete my details" action per [Define Registrant Data Handling](../../events-module/tickets/22-registrant-data-handling.md): confirmation, cancels a free place first, refused on a paid Registration while a refund is owed or a claimed payment is unconfirmed or the place is still active, and the Certificate name question. It anonymises the party.
- Change notes (from the edits ticket) and payment sections plug in here later; leave clear places for them.

## Done when

A guest can open their private page from the result screen and from the remembered browser link, use every action above under its rules, and it is tested and verified in a real browser.
