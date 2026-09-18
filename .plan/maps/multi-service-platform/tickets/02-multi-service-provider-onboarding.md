---
type: grilling
blocked_by: [01]
undermined_by: []
assets: []
---

# Define Multi-Service Provider Onboarding

## Question

How does a User who already has an approved Service provider profile in one Service (e.g. osteopathy) apply for and get approved into a second Service (e.g. photography), given the settled call that each opted Service gets its own distinct Service provider profile rather than one profile spanning several Services?

Ground this in the current single-Service onboarding flow (`src/features/osteopathy/onboarding.server.ts`, `userApplicationTable`), and in ticket 01's answer for what a Service's configuration includes:

- `userApplicationTable` already scopes one application to one `serviceId` and one `userId`, with no uniqueness constraint stopping a second application row for a different Service by the same User — but the current code's error messages ("You have already completed osteopathy onboarding", "You already have an osteopathy provider profile") assume one application/profile per User entirely and need to become Service-scoped checks instead.
- `serviceProviderTable.username` is globally unique across all Services, not per-User, so a User's second Service provider profile needs its own distinct username.
- Review/approval today is manual, per application; does a second-Service application go through the same review queue and approval modes (`auto_approve` / `manual_approval` / `smart_approval`), or does per-Service configuration (from ticket 01) let a Service vertical set stricter or looser verification (e.g. a photographer's application fields and evidence differ from an osteopath's credentials)?

Decide: whether the application form/fields are uniform across all Services or partly Service-configurable; whether an existing approved provider gets any shortcut through a second application (e.g. pre-filled contact details) or must go through full independent review; how username collisions across Services are surfaced to the User; and what happens to a User's other approved Service provider profile(s) while a new application is pending (no impact — they stay fully active).

## Done when

The onboarding, review, and approval sequence for a User's second (and further) Service provider profile is explicit enough to build without further judgment calls, including exactly which checks move from User-scoped to (User, Service)-scoped.

## Answer

**Prefill.** Applying to a second (or further) Service pre-fills the new application's contact and location fields (name, phone, email, address) from the User's existing approved Service provider profile, fully editable. This is a form-UX convenience only — it does not change ticket 01's "one universal form" call, and it does not shortcut review.

**Review strictness is per-Service configurable — this extends ticket 01's Service admin workflow.** Add `applicationReviewMode: "manual" | "auto_approve"` to the Service config surface ticket 01 defined (edited from the Service's detail area, alongside its Specializations/Stat definitions — not part of the bare creation form), defaulting to `manual` on creation. `manual` sends every application for that Service through the existing platform-admin review queue (`userApplicationTable.status`: `pending → under-review → approved/rejected`) unchanged. `auto_approve` skips review and creates the `service_provider` row immediately on submission, for a Service the admin has judged low-risk enough not to need verification. This is a distinct switch from `serviceProviderTable.approvalMode` (`auto_approve`/`manual_approval`/`smart_approval`), which governs whether a provider's *booking requests* need approval after they're already onboarded — the two must not be conflated in implementation.

**Username collisions** use the same real-time availability check the onboarding form already runs today: `username` stays globally unique across every Service (not per-User), checked live, and the User picks a different one if theirs is taken. No new mechanism.

**Scoping the existing guard checks.** `resolveServiceId()` already exists in `onboarding.server.ts`; every check gated by it moves from User-scoped to (User, Service)-scoped as a direct consequence, not a new design: "You have already completed osteopathy onboarding" and "You already have an osteopathy provider profile" become "...for this Service," checked against `(userId, serviceId)` on `userApplicationTable`/`serviceProviderTable` rather than `userId` alone. A User may hold simultaneously pending applications for multiple Services, and an application under review for a new Service has no effect on any of that User's already-approved profiles in other Services — they stay fully live throughout.

**Not decided here, flagged as fog:** a smarter, trust-based review tier that auto-approves a User applying to a second Service *because* they're already approved elsewhere (rather than the admin blanket-configuring `auto_approve` for the whole Service) — a plausible refinement once `manual`/`auto_approve` ships, not specified now.
