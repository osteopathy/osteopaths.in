---
type: task
blocked_by: []
claimed_by:
---
# Cross-Service booking check

## Question

One person, one moment: a booking in any of a person's Service profiles blocks that time in their others, which show only "not available", never details. Overlapping hours stay allowed; first booking wins. Today conflict and daily-cap checks read only that profile's appointments.

## Done when

Acceptance check 1 in the handoff ticket, covered by a test with two profiles for one person. Committed with tests; the styleguide is followed.

## Answer

Built on 2026-10-03.

- **The rule:** a person's booked times in any of their Service profiles now block overlapping slots in all the others. Overlapping *hours* are still allowed; the first booking wins and the slot disappears from the other Service.
- **How:** `person-busy.server.ts` finds the person's other profiles and returns only their appointment times and status, with no client, Offering or other details. They ride on the booking policy as `busyElsewhere`, so `bookingPolicyViolation` reports "overlap" for them. The daily cap still counts only the profile's own bookings.
- **Where it applies, all seven places that check overlap:** the public slot list, both checks when a client books (the second is the serialized pre-write recheck), a provider creating an Appointment (both checks), and a provider rescheduling (both checks).
- **What a client sees:** the slot is simply missing from the other Service, or "That time is no longer available." if it was taken in between. No mention of the other Service.
- **Cost:** one extra small query per check; people with one profile skip the appointment query.
- **Checked:** 316 tests pass, including new tests for the rule (blocks, boundary and cancelled cases, the cap) and for two profiles of one person, which is acceptance check 1. Not exercised against a real database: no one holds two profiles yet.
