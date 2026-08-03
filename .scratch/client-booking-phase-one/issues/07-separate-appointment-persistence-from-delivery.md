# 07 — Separate Appointment Persistence from Delivery

**What to build:** Keep appointment persistence independent from the optional browser WhatsApp handoff. Phase one does not send provider notifications through SMS, email, or WhatsApp; those integrations and retries are deferred.

**Blocked by:** 02 — Persist a Valid Public Booking.

**Status:** in-progress

- [x] Phase-one platform appointments do not depend on SMS, email, or provider WhatsApp notification delivery.
- [x] Appointment persistence remains independent from the optional browser WhatsApp handoff.
- [ ] A later notification phase stores sanitized delivery failures and enough context for support without raw phone numbers, notes, or secrets.
- [ ] A later notification phase retries a delivery attempt without creating a duplicate appointment.
- [ ] A later notification phase uses bounded backoff and records exhausted failure distinctly.
- [x] A missing or unusable WhatsApp destination is reported as a handoff failure without invalidating the appointment.
- [ ] Focused phase-one tests cover blocked browser handoff, missing destination, and replay; notification integration tests belong to the later phase.
