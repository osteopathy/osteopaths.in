---
type: task
blocked_by: [09]
undermined_by: []
assets: []
---

# Implement Certificates

## Question

Per [Define Certificates](../../events-module/tickets/09-certificates.md):

- The per-Event switch and an Issue certificates screen for the lead and co-organizers, listing everyone who completed the Event (derived completion with the override), issuing in bulk or singly, only after the Event has ended.
- The public page at `/certificates/<id>`: unguessable id, never indexed, printable layout, the person's name, the Event snapshot, an optional credit line, signatories (participating organizers and typed-in guests of honour with the agreement tick), the lead as issuer of record with a name snapshot, and a valid or withdrawn state.
- Edit in place with a "Corrected on" note and a recorded edit history; withdraw with a reason; reissue as a new Certificate. One valid Certificate per person per Event.
- The Registrant collects the whole party's Certificates on their private page.
- A recipient's removal request blanks the name and marks the Certificate withdrawn as the data handling ticket says.
- Use a simple, clean, printable template; its visual design is refined later.

## Done when

Certificates can be issued, viewed, corrected, withdrawn and reissued under the rules, the public page is verified in a real browser and prints cleanly, and the rules are tested.
