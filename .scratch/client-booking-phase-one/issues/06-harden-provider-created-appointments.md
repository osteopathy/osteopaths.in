# 06 — Harden Provider-Created Appointments

**What to build:** Bring offline appointments created in the authenticated provider application onto the same reliable domain rules as public bookings. A service provider can create an appointment for a client while preserving provider ownership, client matching, schedule integrity, and lifecycle consistency.

**Blocked by:** 03 — Enforce Provider Schedule and Slot Integrity; 05 — Expose Provider Appointment Lifecycle.

**Status:** in-progress

- [x] An authenticated service provider can create an offline appointment for its own practice.
- [x] Offline appointments use provider-scoped normalized phone matching and reuse or create the correct provider-owned client record.
- [x] Offering ownership, duration, provider-local schedule, buffers, and overlap checks are enforced identically to public appointments.
- [x] Offline appointments are clearly marked as provider-created while retaining the common appointment lifecycle contract.
- [x] A provider cannot create, inspect, or link an offline appointment to another provider's client or offering.
- [ ] Focused tests cover successful offline creation, client reuse, invalid schedule, conflict, and cross-provider authorization.
