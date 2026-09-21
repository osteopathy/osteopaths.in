---
type: task
blocked_by: [02]
undermined_by: []
assets: []
---

# Implement provider-side Event management

## Question

Rebuild the provider app's event create, edit, list and delete on the new schema, per [Define the Event Lifecycle](../../events-module/tickets/01-event-lifecycle.md), [Define Event Types and Whether Registration Is Required](../../events-module/tickets/18-event-types-and-registration-required.md), [Define Event–Service Linkage and Visibility](../../events-module/tickets/10-service-linkage-and-visibility.md) and [Define the Schema Changes and Data Migration](../../events-module/tickets/15-schema-changes-and-migration.md):

- Fix the edit bug: the form must prefill and save every field, not only title, description and dates.
- Real start and end with a time of day in a chosen IANA time zone (default the organizer's own); a check that the end is after the start.
- The five Event types with their once-only starting values; format; venue and join link with the publish-time checks; capacity, approval mode, waitlist cap and promotion; the Companions switch and maximum; price, registration fee, hybrid online price, no-show refund, payment instructions and hold hours; cancel cutoff; the Event contact; the certificates switch; the listed-publicly switch.
- Write the primary `event_service` row on creation from the lead's profile's Service, chosen among the organizer's profiles while a draft, fixed once published. Generate the slug (title plus random suffix) and freeze it at first publish.
- Lifecycle actions with their rules: publish, unpublish to draft only with no Registrations, postpone with a reason, republish with new dates, cancel (lead only, final, with a reason), and delete (lead only, after a strong warning, refused for a payment record or a valid Certificate, deleting unpaid Registrations in one transaction).
- Only the lead and co-organizers may edit; enforce roles on the server.

Registration, sessions, the team and the public pages come in later tickets; this slice must still leave a working provider Events screen.

## Done when

A provider can create, edit (with full prefill), publish, postpone, republish, cancel and delete an Event under the rules above, the primary Service link is written, tests cover the lifecycle table and the delete guard, and it is verified in a real browser.
