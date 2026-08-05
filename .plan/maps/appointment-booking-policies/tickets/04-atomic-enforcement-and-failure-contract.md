---
type: grilling
blocked_by: [02, 03]
claimed_by: 08ec5c03-4cdf-4082-a4fd-dc34b5428d9e
---
# Define Atomic Enforcement and Failure Contract

## Question

Where must every booking policy be enforced, how should concurrent booking and rescheduling requests be serialized, and what stable errors should clients receive when availability, overlap, notice, advance, or daily capacity rejects an Appointment?

## Done when

The resolution names the authoritative enforcement boundary, concurrency guarantee, and user-facing failure categories for all covered operations.

## Answer

- Booking and rescheduling writes require provider-scoped serialization before reading reservations, followed by a final in-transaction recheck. This is a strong no-double-booking and daily-cap guarantee rather than best-effort read-then-write validation.
- The public Client booking UI hides unavailable date/time slots by default. Provider-created and reschedule forms may remain flexible, but all operations remain server-authoritative.
- Policy failures use stable categories: `outside_availability`, `overlap`, `maximum_advance`, `minimum_notice`, and `daily_limit`. Persistence and unexpected concurrency failures remain separate error classes.
