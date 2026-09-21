---
type: task
blocked_by: [01, 03, 04]
undermined_by: []
assets: []
---

# Implement the public Event page, list and profile listing

## Question

Per [Define the Public Event URL and Reserved Names](../../events-module/tickets/17-public-event-url-and-reserved-names.md), [Define Event–Service Linkage and Visibility](../../events-module/tickets/10-service-linkage-and-visibility.md) and [Prototype the Registration Dialog and the Event Page](../../events-module/tickets/07-registration-experience-prototype.md):

- `/events/<slug>`: the two-column Event page (facts, organizers, status banners, description, when and where, agenda, and a sticky register card whose button states follow the Event's state). The address is public; the join link is not shown to the public. A draft is visible only to its lead and co-organizers with a Draft banner; an unknown slug is not found; cancelled, postponed and ended Events show their banner.
- `/events`: the public list of upcoming published Events across every Service, ordered by start, twenty at a time, with Service, type, format and free or paid filters, and a Past events view (not indexed); postponed Events after dated ones and flagged; unlisted and cancelled Events excluded.
- The lead's and each co-organizer's public profile lists up to three upcoming published, listed Events with a Register button and an "Event details" link, honouring each organizer's listing switch.
- Indexing: only listed published or postponed Events carry index tags and appear in the sitemap; unlisted, draft, cancelled and ended Events carry noindex; canonical links use the configured site origin.
- Events show whatever the Service's status, and a lead whose profile is not active has their Events unlisted and paused.
- The Register button opens nothing yet beyond a disabled or placeholder state until the registration ticket lands.

## Done when

The three surfaces render with the right visibility and indexing rules, tests cover which Events appear where, the sitemap and noindex rules are verified, and it is checked in a real browser at phone and desktop widths.
