# 04 — Make Public Booking Submission Idempotent

**What to build:** Make a public booking submission safe to retry. A client-generated submission key must cause repeated requests to return the original appointment and current outcome, while a different key for an occupied slot still receives a conflict.

**Blocked by:** 02 — Persist a Valid Public Booking.

**Status:** in-progress

- [x] The public form creates one submission key per booking attempt and reuses it for retries.
- [x] The server stores the key with provider scope and the resulting appointment reference under a uniqueness constraint.
- [x] Replaying the same key returns the original appointment, initial status, and current delivery state without creating another client or appointment.
- [x] A retry after a transient persistence failure does not return a false success or leave an orphaned idempotency record.
- [x] A different key for the same occupied slot follows the scheduling conflict path.
- [ ] Idempotency keys are retained for at least the appointment lifetime and cannot be cleaned up in a way that permits duplicate replay.
- [ ] Focused server and form tests cover double submission, network retry, replay after delivery failure, and occupied-slot behavior.
