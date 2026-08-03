# Phase-One Client Booking Launch Readiness

## Destination

A decision record that makes the public client booking flow ready for phase-one real users: one trustworthy appointment path to the correct service provider, with client identity, scheduling integrity, provider lifecycle handling, and optional WhatsApp handoff defined.

## Notes

- Domain: client booking and service provider appointment workflow.
- Consult `CONTEXT.md` for the canonical terms `client`, `service provider`, `appointment`, and `booking request`.
- Consult the local frontend-development guidance for workflow ownership and form boundaries.
- This map records decisions only. Implementation, migrations, deployment, and automated testing are downstream unless a ticket explicitly says otherwise.
- The appointment is the source of truth; WhatsApp is a secondary handoff.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

- [Decide Client Access and Identity](issues/01-client-access-and-identity.md) — public clients remain anonymous and are identified by normalized phone number; only service providers authenticate.

## Not yet specified

- The client record fields, merge rules, and consent/privacy boundary for create-or-update behavior.
- The idempotency key lifetime, storage strategy, and replay response shape.
- The provider availability rules for time zones, daylight-saving transitions, buffers, and concurrent requests.
- The appointment lifecycle transition matrix, permissions, and rescheduling semantics.
- The notification delivery state, retry/observability policy, and client-facing handoff messages.
- Pilot cohort, rollback, support ownership, and launch monitoring for real-user admission.

## Out of scope

- General marketplace discovery or multi-service expansion.
- Building a new messaging provider or replacing WhatsApp infrastructure.
- Payments, OTP verification, and automated browser test strategy unless a later decision proves they block the booking contract.
