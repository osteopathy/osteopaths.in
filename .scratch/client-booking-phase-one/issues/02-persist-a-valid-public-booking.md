# 02 — Persist a Valid Public Booking

**What to build:** Allow an anonymous client to submit a platform booking from a public service provider profile. Validate the provider, contact details, and optional offering; create or reuse the provider-owned client record; snapshot the submitted appointment details; and persist an appointment with the provider's configured initial approval status.

**Blocked by:** 01 — Establish Booking Identity and Transaction Seams.

**Status:** in-progress

- [x] An anonymous public client can submit a valid platform booking without a client session.
- [x] An active public service provider and any selected offering are validated with provider ownership enforced.
- [x] A first valid phone number creates an active provider-owned client record, while a later matching phone reuses it within that provider only.
- [x] The client record receives only permitted current contact updates, while the appointment preserves submitted name, email, phone, offering, and notes as snapshots.
- [x] Auto-approval creates a confirmed appointment; manual approval creates a requested appointment; smart approval distinguishes first and repeat provider-owned clients.
- [x] Invalid input and blocked client records produce typed user-safe failures without partial client, idempotency, or appointment records.
- [ ] Focused server workflow tests cover the successful and rejected public booking paths.
