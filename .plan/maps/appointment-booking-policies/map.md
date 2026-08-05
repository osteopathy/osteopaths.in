# Appointment Booking Policies

## Destination

Provider appointment-booking policies are configurable in Availability settings and enforced consistently for public booking and provider-created/rescheduled appointments: availability windows, overlap prevention, advance-booking limits, minimum notice, and a daily appointment cap.

## Notes

- Domain: client booking, provider availability, and Appointment lifecycle.
- Consult `CONTEXT.md`, `docs/agents/domain.md`, and the existing booking-domain and provider availability code.
- Use the canonical terms `service provider`, `Client`, `Appointment`, and `Booking request`.
- This map records decisions only. Implementation and tests are downstream unless a ticket explicitly says otherwise.

## Decisions so far

- [Define Slot Reservation and Booking Scope](tickets/01-slot-reservation-and-booking-scope.md) — `requested`, `pending`, `accepted`, and `confirmed` reserve time; the same rules apply to public booking, provider-created Appointments, and rescheduling.
- [Define the Booking Policy Settings Contract](tickets/02-booking-policy-settings-contract.md) — 30-day default advance, 60-minute default notice in 15-minute increments, and an unlimited-by-zero daily cap.
- [Define Local-Day and Availability Boundaries](tickets/03-local-day-and-availability-boundaries.md) — provider-local dates govern availability and daily caps; advance and notice are elapsed durations; cross-midnight and invalid DST times are rejected.
- [Define Atomic Enforcement and Failure Contract](tickets/04-atomic-enforcement-and-failure-contract.md) — provider-scoped serialization guarantees no double-booking; public Client booking hides unavailable date/time slots; policy failures have stable categories.

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

## Not yet specified

Nothing. Every decision needed before implementation is resolved.

## Out of scope

<!-- Work ruled beyond the destination; closed, never graduated. -->

## Status

Fully charted. The implementation handoff can now be planned from the four resolved decision tickets. -->
