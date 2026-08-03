# 03 — Enforce Provider Schedule and Slot Integrity

**What to build:** Make public and provider-created appointment writes respect the service provider's configured schedule. Convert provider-local date/time input to unambiguous UTC instants, apply recurring hours and date-specific overrides, include offering duration and provider buffers, and reject overlapping appointments atomically under concurrent requests.

**Blocked by:** 02 — Persist a Valid Public Booking.

**Status:** in-progress

- [x] Requested local times are converted using the service provider's IANA timezone and stored as UTC instants.
- [x] Impossible and ambiguous local times are rejected according to the documented phase-one policy.
- [x] Date-specific schedule rows override recurring weekly hours; disabled dates are closed; split intervals are supported.
- [x] The full appointment interval, including configured before and after buffers, fits within one applicable availability interval.
- [x] Intervals use half-open overlap semantics, and only statuses that no longer reserve time are excluded from conflict checks.
- [ ] The final availability check and appointment write are atomic, and concurrent requests cannot create overlapping appointments or orphaned client/idempotency records.
- [x] Public and provider-created appointment workflows return a typed slot-conflict outcome with a user-safe message.
- [ ] Focused tests cover timezone conversion, DST boundaries, schedule overrides, buffers, exact adjacent intervals, overlaps, and concurrent requests.
