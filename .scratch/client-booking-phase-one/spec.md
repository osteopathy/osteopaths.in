Triage: ready-for-agent
Status: ready-for-agent

## Problem Statement

A public client can currently reach a service provider's booking form, but phase one does not yet provide one trustworthy appointment path. The flow can create a client and appointment without consistently enforcing the service provider's configured hours, date exceptions, appointment duration, buffers, or concurrent booking conflicts. Repeated submissions can create duplicate appointments, and the provider-facing lifecycle and failure behavior are not defined well enough for real users.

Clients should not need a platform account to request care. Service providers need a reliable appointment record tied to their own client records, clear control over the appointment lifecycle, and useful visibility when an optional browser handoff does not complete. The platform needs a bounded, privacy-conscious contract for anonymous client identity and a booking workflow that remains correct when browsers retry requests.

## Solution

Provide one phase-one booking workflow from a public service provider profile. A client remains anonymous and supplies the minimum contact details needed to arrange an appointment. The platform identifies the client to that service provider by a canonical normalized phone number, creates or updates that provider-owned client record, and creates an appointment in the same durable workflow.

The booking workflow validates the requested offering and provider-local time against recurring weekly hours, date-specific overrides, duration, and configured buffers. It rejects unavailable or overlapping times and performs the final availability check and write atomically so concurrent requests cannot claim the same slot. A client-generated idempotency key makes retries return the original appointment and its current delivery state rather than creating another appointment.

The appointment is the source of truth. Phase one does not send provider notifications through SMS, email, or WhatsApp. An optional browser WhatsApp redirect may still be offered after a successful appointment write, but it is a client-side handoff rather than a delivery guarantee. Public WhatsApp-only mode remains a deliberate exception: it opens WhatsApp without creating an appointment, so it is not presented as a platform-confirmed booking.

Service providers authenticate and manage appointments through the existing provider application. They can accept, reject, cancel, complete, mark no-show, and reschedule according to an explicit transition matrix. Clients receive a clear confirmation or request-pending result, conflict and validation messages, and an honest explanation when the optional WhatsApp handoff could not be opened.

## User Stories

1. As a client, I want to request an appointment without creating a platform account, so that I can arrange care with minimal friction.
2. As a client, I want to provide my name and phone number, so that the service provider can contact me about the appointment.
3. As a client, I want to optionally provide my email address, so that the service provider can use an additional contact channel when available.
4. As a client, I want my phone number normalized consistently, so that formatting differences do not create multiple client records for the same service provider.
5. As a client, I want the booking form to collect only appointment-related information, so that I am not asked to disclose unnecessary clinical or account data.
6. As a client, I want to understand what contact or privacy consent is required before submitting, so that I know how my details will be used.
7. As a client, I want to choose an offering when the service provider publishes offerings, so that the appointment duration and service context are unambiguous.
8. As a client, I want the requested date and time interpreted in the service provider's timezone, so that the time I choose matches the provider's local schedule.
9. As a client, I want unavailable days and times rejected before an appointment is created, so that I do not receive a request for a time the provider cannot serve.
10. As a client, I want date-specific closures and schedule overrides respected, so that holidays and exceptional hours are accurate.
11. As a client, I want the offering duration and provider buffers included in availability checks, so that appointments do not run into one another.
12. As a client, I want a clear conflict message when another person takes the requested time first, so that I can choose another time without wondering whether my request succeeded.
13. As a client, I want a double click, browser retry, or network retry to be safe, so that one action cannot create duplicate appointments.
14. As a client, I want a retried submission to return the original appointment result, so that I can continue from a known outcome.
15. As a client, I want invalid, stale, or malformed booking input rejected without a partial client or appointment record, so that the platform does not retain misleading data.
16. As a client, I want to know whether my appointment was immediately confirmed or is awaiting provider review, so that I understand what happens next.
17. As a client, I want a platform-only booking to finish with a durable confirmation, so that I can trust the appointment exists even if no message is sent.
18. As a client, I want a booking configured for both platform and WhatsApp to persist first and then offer the WhatsApp handoff, so that the appointment is not lost when I close the browser.
19. As a client, I want WhatsApp-only mode to say that I am being redirected rather than claim that a platform appointment was created, so that the result is honest.
20. As a client, I want to know when WhatsApp could not be opened or the provider has no usable WhatsApp destination, so that I can use the provider's other contact details.
21. As a client, I want a safe success state after submission, so that refreshing or returning to the profile does not cause another booking.
22. As a service provider, I want each platform-backed appointment linked to my own client record, so that my appointment history and client relationship stay together.
23. As a service provider, I want a first booking from a phone number to create an active client record, so that I can follow up on the request.
24. As a service provider, I want later bookings with the same normalized phone number to reuse the existing client record, so that repeated visits do not fragment my client list.
25. As a service provider, I want the latest permitted contact details synchronized into the client record while appointment fields remain snapshotted, so that my client profile stays current and historical appointments remain accurate.
26. As a service provider, I want client matching scoped to my practice, so that one person's details cannot connect client records across service providers.
27. As a service provider, I want to see requested, confirmed, rejected, cancelled, completed, and no-show appointments distinctly, so that I can manage the full appointment lifecycle.
28. As a service provider, I want manual-approval appointments to begin as requests, so that I can review them before confirming a time.
29. As a service provider, I want auto-approved appointments to become confirmed only after all scheduling guards pass, so that automatic approval cannot bypass availability integrity.
30. As a service provider, I want smart approval to distinguish a first visit from a repeat client using the provider-owned client relationship, so that the configured approval policy is predictable.
31. As a service provider, I want to accept a valid request, so that the client receives a confirmed appointment outcome.
32. As a service provider, I want to reject a request with an optional reason, so that the lifecycle records why the requested appointment will not proceed.
33. As a service provider, I want to cancel a requested or confirmed appointment with a reason, so that the schedule and client communication reflect the change.
34. As a service provider, I want to reschedule an appointment through the same availability and conflict checks as initial booking, so that moving an appointment cannot create an overlap.
35. As a service provider, I want completed and no-show appointments treated as terminal for normal lifecycle actions, so that historical records cannot be changed accidentally.
36. As a service provider, I want to create an offline appointment through the existing authenticated workflow, so that appointments arranged outside the public form can still use my client records and schedule rules.
37. As a service provider, I want notification delivery state separate from appointment status, so that a failed message does not make a valid appointment appear cancelled or rejected.
38. As a service provider, I want to see whether a platform notification is pending, sent, or failed, so that I know when manual follow-up is needed.
39. As a service provider, I want failed notifications to be retryable without creating another appointment, so that recovery is safe.
40. As a service provider, I want the platform to record enough failure context for support and monitoring without exposing secrets or unnecessary client data, so that delivery issues can be diagnosed responsibly.
41. As a service provider, I want only authenticated provider members with ownership of the provider record to manage its appointments and clients, so that another provider cannot read or alter my records.
42. As a service provider, I want the public booking flow to work without a client session, so that requiring provider authentication does not accidentally block clients.
43. As a service provider, I want the booking workflow to honor my timezone, weekly hours, date overrides, and buffers, so that the public schedule reflects my configured practice rules.
44. As a support owner, I want each booking outcome to have a stable appointment or request identifier, so that a client or provider can reference one booking when reporting a problem.
45. As a support owner, I want conflicts, validation failures, persistence failures, and delivery failures distinguishable in logs and responses, so that operational diagnosis does not rely on ambiguous error text.
46. As a launch owner, I want WhatsApp failure to leave a valid platform appointment intact, so that enabling the handoff cannot reduce booking reliability.
47. As a launch owner, I want the rollout to be observable by provider, booking mode, lifecycle status, conflict rate, idempotent replay rate, and delivery outcome, so that phase-one real-user behavior can be monitored.
48. As a launch owner, I want a documented way to disable the optional handoff or public booking entry point without deleting appointments, so that a delivery or scheduling incident can be contained.

## Implementation Decisions

- Keep clients anonymous in phase one. Only service providers authenticate. The public booking contract accepts no client session as a prerequisite and exposes no client lookup endpoint.
- Use the provider-owned client record as the identity boundary. A client belongs to one service provider, and matching is scoped by service provider plus canonical phone number. Phone normalization must be deterministic, remove presentation formatting, apply the configured country-number policy, and retain the user-entered value only as a display/contact value.
- For persisted platform bookings, require name and phone; allow email and a short appointment note. Do not collect clinical history, payment information, or other sensitive fields in this workflow. Record the minimum consent acknowledgement needed for appointment contact, including policy/version and timestamp if the product requires an auditable consent record.
- On a first persisted booking, create an active provider-owned client record. On a later booking with the same provider and normalized phone, reuse it. Update permitted contact fields on the client record, but snapshot the submitted name, email, phone, offering, and notes on the appointment so historical records do not change when the client profile changes.
- Treat a missing or unusable phone as validation failure. Do not silently merge on name or email. Do not merge archived or blocked client records into an active booking; return a provider-actionable error for blocked clients and define an explicit restore/reopen action outside the public flow.
- Add a booking submission identity separate from the appointment identifier. The client creates the idempotency key when a submission attempt begins and reuses it for retries. The server stores a uniqueness constraint scoped to the provider and key, associates it with the resulting appointment, and returns the original appointment plus current delivery state for a replay. Retain the key for at least the appointment's lifetime; cleanup must never allow a retained client retry to create a second appointment.
- Use a single booking domain workflow for validation, client upsert, appointment creation, and initial status resolution. The transport adapter validates the request shape and forwards it; it does not own business rules or persistence.
- Resolve provider delivery mode from the provider configuration. Platform mode persists an appointment and does not require a handoff. Both mode persists the appointment first and then returns an optional browser WhatsApp handoff instruction. WhatsApp-only mode does not create an appointment, does not claim platform confirmation, and returns only the provider destination and a redirect payload.
- Compute appointment instants server-side from the requested provider-local date and time using the provider's IANA timezone. Reject impossible or ambiguous local times according to one documented policy; phase one should reject times that cannot map to exactly one instant rather than silently shifting them. Store start and end as UTC instants.
- Determine duration from the selected offering, falling back to the configured phase-one default only when no offering is selected. Validate that the end follows the start and that the requested interval fits entirely within an applicable availability interval after applying the provider's before and after buffers.
- Resolve availability from date-specific schedule rows when they exist for the provider-local date; otherwise use recurring weekly hours. A disabled date is closed. Multiple intervals are supported, and an appointment must fit within one interval rather than crossing a break.
- Treat intervals as half-open for conflict comparison: an appointment ending exactly when another begins does not overlap. Exclude only statuses that no longer reserve time, such as rejected, withdrawn, and cancelled; requested, pending, accepted, and confirmed continue to reserve time until their lifecycle changes.
- Perform the final availability and overlap check in the same database transaction as the client upsert and appointment insert. Use the database's strongest practical serialization/locking mechanism and a bounded conflict retry so concurrent requests produce at most one successful appointment for a slot. A conflict returns a typed availability error and does not leave a new client or idempotency record behind.
- Resolve initial appointment status from provider approval mode: auto approval creates confirmed; manual approval creates requested; smart approval creates confirmed for a repeat provider-owned client and requested for a first visit. The transition policy must be centralized so public and provider-created appointments cannot drift.
- Define the phase-one lifecycle as requested -> confirmed, requested -> rejected, requested or confirmed -> cancelled, confirmed -> completed, and confirmed -> no-show. A provider may reschedule requested or confirmed appointments only by re-running the complete scheduling validation in the same transaction. Rejection and cancellation require an optional reason in the provider workflow. Completed and no-show are terminal for phase-one actions. Existing legacy status values may be read during migration, but new workflow writes use the defined phase-one states and any compatibility aliases are explicit.
- Provider appointments created offline remain authenticated, provider-owned, and use the same client matching, scheduling, lifecycle, and conflict rules. The public client identity rule does not grant anonymous access to provider management.
- Defer provider notifications through SMS, email, and WhatsApp to a later phase. Phase one stores appointments with `notificationStatus: not_applicable` and does not create provider-notification delivery attempts. The provider application remains the source for finding new appointments.
- Keep the optional browser WhatsApp handoff separate from appointment lifecycle. Return a committed appointment before navigation, report a missing destination or blocked navigation without invalidating the appointment, and do not treat browser navigation as proof that WhatsApp delivered a message.
- Return stable, user-safe outcome categories for validation failure, provider unavailable, slot unavailable, duplicate replay, persistence failure, browser-handoff failure, and missing WhatsApp destination. Do not expose database errors, internal identifiers beyond the booking reference, or provider-private client data.
- Keep TanStack route files registration-only. Place the public booking and provider appointment workflows in feature-owned vertical slices, use the shared Form abstraction for the booking form, use the responsive Dialog/Drawer overlay for the bounded public form and provider editor, and keep business rules in server-side feature modules.
- Add or extend the schema for normalized phone matching, booking idempotency, and consent metadata if required by the privacy decision. Preserve appointment snapshot fields and existing provider configuration fields; durable provider notification attempts are deferred with the notification integrations.
- Instrument the workflow around booking attempt, validation rejection, slot conflict, idempotent replay, appointment persistence, lifecycle transition, and browser handoff result. Events must be scoped to provider and booking reference and avoid raw phone numbers or free-form notes.
- Launch phase one behind the existing public profile booking entry point with a provider-level kill switch for the optional handoff and a separate ability to disable new public platform bookings. Existing appointments remain readable and manageable when new booking intake is disabled.

## Testing Decisions

- Test external behavior at the highest stable seam: the booking domain workflow invoked through its server-function contract. Tests should provide a controlled database/clock/notification boundary and assert returned outcomes plus durable records, not private helper calls or component implementation details.
- Add server workflow tests for anonymous access, provider lookup and ownership, required fields, phone normalization, provider-scoped client reuse, client field updates, appointment snapshots, blocked clients, offering ownership, default duration, timezone conversion, invalid/ambiguous local times, weekly hours, date overrides, disabled dates, split intervals, buffers, exact end-to-start boundaries, and overlap behavior by lifecycle status.
- Add transaction/concurrency tests that submit the same idempotency key twice, submit two different keys for the same slot concurrently, retry after a simulated transient write conflict, and verify that the database contains no duplicate appointment or orphaned client/idempotency record.
- Add initial-status tests for auto approval, manual approval, and smart approval for both first and repeat provider-owned clients. Add lifecycle tests for every allowed transition, every forbidden transition, reason handling, rescheduling conflicts, and terminal states.
- Add handoff tests that simulate missing WhatsApp destination, blocked browser handoff, and idempotent replay. Provider SMS, email, and WhatsApp notification success/failure/retry tests belong to the later notification phase.
- Add authorization tests proving anonymous clients can submit public bookings but cannot list, inspect, mutate, or search provider appointments and client records. Prove an authenticated provider cannot access another provider's records.
- Add focused form tests for required input, user-safe conflict and failure messages, confirmation versus pending presentation, idempotent retry behavior, one-time WhatsApp navigation, and preservation of the appointment reference when navigation fails. Do not assert CSS classes or component tree shape unless they encode an accessibility contract.
- Use the existing Vitest server-test style for normalization and feature logic, and the existing Testing Library/jsdom style for form behavior. Prefer factory fixtures for providers, offerings, schedules, clients, and appointments so tests describe domain scenarios rather than database boilerplate.
- Include migration/schema tests or a local database smoke test for uniqueness constraints, foreign-key behavior, status defaults, and safe rollback of a failed transaction. A build and the full existing test suite are required before launch, but they do not replace focused workflow tests.
- Acceptance checks must cover a real public profile path on desktop and mobile, an authenticated provider appointment view, a manual-approval request, a conflicting concurrent request, an idempotent replay, and a simulated browser-handoff failure. These checks validate integration boundaries; unit tests remain the primary regression safety net.

## Out of Scope

- Client accounts, client sign-in, passwordless login, OTP verification, or a client self-service appointment portal.
- Marketplace discovery changes, provider search redesign, multi-service expansion, cross-provider client identity, or a global client record.
- Payments, deposits, refunds, transfer-signal collection, subscriptions, and payment-provider integration.
- Provider SMS notifications, provider email notifications, provider WhatsApp notifications, notification retry queues, delivery attempt processing, and notification provider integrations.
- Building or replacing a WhatsApp provider, guaranteeing WhatsApp delivery, or treating a WhatsApp redirect as a delivered message. The browser redirect remains only a phase-one handoff option.
- Client-side clinical intake, medical records, diagnosis, treatment notes, attachments, or consent workflows beyond the minimum contact/privacy acknowledgement required for booking.
- Recurring appointments, waitlists, overbooking, group appointments, multi-resource rooms, multi-location capacity, or staff calendars.
- Automated client reminders, provider reminders, marketing messages, or generalized notification preferences beyond the phase-one provider handoff.
- Time-slot recommendation algorithms, calendar synchronization, external calendar imports, and daylight-saving policy beyond deterministic provider-local conversion and validation.
- Admin moderation tools, support dashboards, data export, retention automation, right-to-erasure workflows, and legal policy drafting.
- Replacing the current provider authentication system or changing provider onboarding and public-profile eligibility.
- Broad frontend redesign or a new booking route architecture outside the feature-owned workflow and existing route registration conventions.
- A comprehensive browser automation strategy; focused integration and acceptance checks are included, while a later ticket may define the full end-to-end test harness.

## Further Notes

- The current direction in the phase-one map is authoritative: public clients remain anonymous, provider-owned client records are created or reused for persisted platform and both-mode bookings, and WhatsApp-only requests do not create appointments.
- The appointment remains the source of truth even when the client is anonymous and even when notification delivery fails. Support and provider tooling should always lead with the appointment reference and its lifecycle status, then show delivery state separately.
- Existing schema and code use several overlapping appointment status values, including requested, pending, accepted, and confirmed. Implementation should include a deliberate compatibility/migration step rather than silently reinterpret historical records.
- The launch decision should define the pilot provider cohort, operational owner for failed delivery and scheduling conflicts, retention period for phone/contact data and idempotency keys, and the exact consent/policy copy before enabling phase-one real users.
- No ADR currently governs this area. If the final transaction, identity, or delivery design introduces a durable architectural rule beyond this feature, record it as an ADR before implementation is considered complete.
