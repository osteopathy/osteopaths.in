---
type: task
blocked_by: [01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16]
undermined_by: []
assets: []
---

# Verify the events module end to end and record the walkthrough

## Question

Once every slice has landed, prove the whole module against the three shapes it was designed for, through a real browser on a database the migration has been applied to (by its owner), and record what was seen:

- **A free medical camp:** unlimited capacity, auto-approve, Companions on; register on the Event page and from the profile card; a walk-in added by a door-staff check-in link and a headcount entry; attendance; a Certificate issued and viewed.
- **A workshop:** manual approval, capacity, a waitlist and promotion; a paid registration through "I've paid", received, a guest cancel with the fee kept and a marked refund; an edit after Registrations exist with its change note.
- **A multi-day program:** sessions, per-session attendance, completion and the override, co-organizers and a guest of honour on a Certificate, a hybrid attendance mode.
- **Oversight and data:** an admin unlist and cancel, a public report, a guest deleting their details with the Certificate question, and retention on a seeded past Event.
- Confirm the public list, profile listing, indexing rules, private pages (no indexing, no referrer leakage), rate limiting and the delete guards behave as specified, and that no read of a legacy column remains.

List any deviation from the specification found, and fix it or record it as a decision for the planning map.

## Done when

The three walkthroughs pass in a real browser, the deviations list is empty or each item is recorded, and the full test suite and type check pass.
