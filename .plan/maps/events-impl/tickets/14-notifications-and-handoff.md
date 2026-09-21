---
type: task
blocked_by: [07, 09]
undermined_by: []
assets: []
---

# Implement organizer notifications and the WhatsApp handoff

## Question

Per [Define Organizer Notifications and the Contact Handoff](../../events-module/tickets/14-organizer-notifications-and-handoff.md):

- The in-app activity feed for the lead and co-organizers in the provider app's Notifications area, with a per-organizer unread badge: approval needed (stays until acted on), guest cancellation, Event full, waitlist full, payment signalled, hold expired, and the platform's unlist and cancel items. No item for every free auto-approved registration; other items clear 30 days after the Event ends.
- A "Message on WhatsApp" action after approve, reject, promote or cancel that opens a prefilled chat to the guest's phone with the outcome, the reason and the registration link (built from the configured site origin). Nothing is sent automatically.
- The copyable announcement for cancel, postpone and edit, with the Event title, what changed, the reason and the Event's link.
- The Event contact: typed by an organizer, falling back to the lead's profile contact, shown only after registering as a "Message the organizer" button.
- Do not add any sender; keep the notice types free of channel assumptions.

## Done when

Organizers see the feed and badge, the handoff and announcement text are correct and tested, the contact is hidden from the public page, and it is verified in a real browser.
