# 09 — Add Launch Controls and Operational Verification

**What to build:** Make phase-one booking operable for a real-user pilot. Provide controls to disable public intake or the optional browser handoff without deleting existing appointments, add useful booking observability, and verify the complete workflow at its public and provider-facing boundaries.

**Blocked by:** 05 — Expose Provider Appointment Lifecycle; 07 — Separate Appointment Persistence from Delivery; 08 — Complete the Public Booking Experience.

**Status:** ready-for-agent

- [ ] A provider-level or equivalent operational control can disable new public platform bookings without deleting or hiding existing appointments.
- [ ] The optional browser handoff can be disabled independently while persisted platform appointments remain usable.
- [ ] Operational events distinguish booking attempts, validation failures, slot conflicts, idempotent replays, appointment persistence, lifecycle transitions, and browser-handoff outcomes.
- [ ] Metrics and logs are scoped by provider and stable booking reference without recording raw phone numbers or free-form clinical notes.
- [ ] Support-facing behavior identifies the appointment and browser-handoff state separately and provides a recovery path when the handoff fails.
- [ ] Acceptance checks cover a public profile booking on desktop and mobile, manual approval, provider lifecycle management, concurrent conflict, idempotent replay, and simulated browser-handoff failure.
- [ ] Build and the full existing Vitest suite pass alongside the focused booking workflow tests.
- [ ] Pilot cohort, operational ownership, retention expectations, and rollback/disable procedures are documented before enabling real users.
