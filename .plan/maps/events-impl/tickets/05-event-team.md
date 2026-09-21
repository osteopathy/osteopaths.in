---
type: task
blocked_by: [03]
undermined_by: []
assets: []
---

# Implement co-organizers, speakers and the team

## Question

Per [Define Co-organizers and Speakers](../../events-module/tickets/11-co-organizers-and-speakers.md):

- Roles (lead, co-organizer, coordinator, speaker, facilitator, instructor), free display titles, per-event bios and ordering, with permissions enforced on the server (lead and co-organizer manage; coordinator checks in only; the rest are listed).
- Lead-only team management: invitations to providers from any Service with a pending, accepted or declined state shown on the invited provider's Events page; outside speakers typed in with an "agreed to be named" tick; removing people and changing roles.
- Lead succession: handover to a co-organizer of the same Service; any co-organizer in that Service may claim the lead role when the lead's profile is deactivated; an organizer may leave (the lead must hand over first) and may hide themselves from public lists.
- Exactly one lead per Event (the partial unique index), and the Event's Service stays the lead's Service.
- Per-organizer listing switches decide which profiles show the Event; the Event page shows organizers by role and order, linking to a profile only when it is publicly visible.

## Done when

The team can be built, accepted, reshaped and handed over under the rules, permissions are enforced and tested, and it is verified in a real browser.
