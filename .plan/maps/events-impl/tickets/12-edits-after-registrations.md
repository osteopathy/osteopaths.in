---
type: task
blocked_by: [03, 08, 09]
undermined_by: []
assets: []
---

# Implement edits after Registrations exist

## Question

Per [Define How Edits After Registrations Exist Reach Guests](../../events-module/tickets/20-edits-after-registrations-exist.md):

- Detect material edits (date or time, venue, price or fee, join link, and the session agenda) once any active Registration exists; show the warning with the affected count; require a reason; write a change note.
- Show change notes newest first on the Event page and on every guest's private page until the Event ends (a join link's value is never public), and give the organizer the copyable announcement.
- Price changes affect only new sign-ups. The capacity prompt moves free or unpaid parties to the waitlist (keeping their original registration time) or cancels them with a full refund; a paid party can only be cancelled and refunded. Format may only widen to hybrid.
- Lock dates, venue, price, format and the join link once the first session starts; make the Event read-only after it ends apart from attendance, Certificates and refunds.
- Republishing a postponed Event writes a "Rescheduled" note.

## Done when

Each rule above is enforced on the server and tested, guests see the notes, and it is verified in a real browser.
