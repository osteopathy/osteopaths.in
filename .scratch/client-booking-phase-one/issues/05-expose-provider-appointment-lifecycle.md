# 05 — Expose Provider Appointment Lifecycle

**What to build:** Give an authenticated service provider a complete phase-one appointment lifecycle. The provider can inspect its own appointments and accept, reject, cancel, reschedule, complete, or mark no-show according to explicit authorization and transition rules.

**Blocked by:** 02 — Persist a Valid Public Booking; 03 — Enforce Provider Schedule and Slot Integrity.

**Status:** in-progress

- [x] Only an authenticated service provider can list or mutate appointments belonging to that provider.
- [x] The provider view distinguishes requested, confirmed, rejected, cancelled, completed, and no-show appointments, including delivery state where applicable.
- [x] Allowed transitions are enforced: requested to confirmed or rejected; requested or confirmed to cancelled; confirmed to completed or no-show.
- [ ] Rejection and cancellation capture an optional reason and preserve the appointment history.
- [x] Completed and no-show appointments are terminal for normal phase-one actions.
- [x] Rescheduling requested or confirmed appointments re-runs the full scheduling and overlap guard atomically.
- [x] Forbidden transitions and cross-provider access return typed authorization or lifecycle errors.
- [ ] Focused server and provider-app tests cover every allowed and forbidden transition, reasons, terminal states, and rescheduling conflicts.
