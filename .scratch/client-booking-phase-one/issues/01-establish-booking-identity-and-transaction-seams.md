# 01 — Establish Booking Identity and Transaction Seams

**What to build:** Establish the shared booking domain boundary that later booking slices can use safely. The system should define typed booking outcomes, provider-scoped canonical phone identity, and the persistence seam for idempotency. It should also provide the database and test fixtures needed to exercise booking transactions without coupling tests to private helpers.

**Blocked by:** None — can start immediately.

**Status:** in-progress

- [x] A booking domain boundary exists for public and provider-created appointment workflows, with typed outcomes for validation, provider availability, slot conflict, duplicate replay, persistence failure, and delivery failure.
- [x] Phone normalization is deterministic, provider-scoped, and distinguishes canonical matching data from the user-entered display value.
- [x] Schema support exists for canonical client-phone matching and a provider-scoped booking submission identity with a uniqueness constraint.
- [x] The persistence boundary supports atomic client, idempotency, and appointment work and can roll back without orphaned records.
- [ ] Focused Vitest coverage proves normalization, provider scoping, uniqueness behavior, and transaction rollback behavior.
