# 08 — Complete the Public Booking Experience

**What to build:** Finish the public booking journey around the reliable server contract. The form should present the minimum required information, explain confirmation versus provider review, handle retries and conflicts safely, and optionally offer a one-time browser handoff only after a successful persisted booking.

**Blocked by:** 02 — Persist a Valid Public Booking; 03 — Enforce Provider Schedule and Slot Integrity; 04 — Make Public Booking Submission Idempotent; 07 — Separate Appointment Persistence from Delivery.

**Status:** in-progress

- [x] The public booking form uses the shared Form abstraction and responsive Dialog/Drawer presentation conventions.
- [ ] The form collects required name and phone, optional email and short notes, selected offering where available, requested date/time, consent acknowledgement where required, and the submission key.
- [x] Success states distinguish confirmed appointments from requests awaiting provider review and show a stable booking reference.
- [x] Validation, provider-unavailable, slot-conflict, duplicate-replay, persistence, and browser-handoff outcomes have clear user-safe messages.
- [x] A replay does not clear or duplicate the original result, and refreshing the success state cannot create another booking.
- [x] Both mode persists the appointment before offering WhatsApp navigation; blocked or failed navigation preserves the appointment result and alternative provider contact path.
- [x] Handoff-only mode explicitly describes a redirect request and does not claim that a platform appointment was created.
- [ ] Focused Testing Library/jsdom and server integration tests cover desktop/mobile-relevant form behavior, replay, conflict, confirmation, and handoff failure.
