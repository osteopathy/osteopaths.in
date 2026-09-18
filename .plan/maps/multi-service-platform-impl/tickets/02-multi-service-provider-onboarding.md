---
type: task
blocked_by: [01, 03]
undermined_by: []
assets: []
---

# Implement multi-Service provider onboarding

## Question

Build second-(and further-)Service onboarding per [Define Multi-Service Provider Onboarding](../../multi-service-platform/tickets/02-multi-service-provider-onboarding.md)'s answer:

- Add `applicationReviewMode: "manual" | "auto_approve"` to the Service detail area from ticket 01, defaulting to `manual`. `manual` routes applications through the existing `userApplicationTable.status` review queue (`pending → under-review → approved/rejected`) unchanged; `auto_approve` creates the `service_provider` row immediately on submission, skipping review. Keep this distinct in code from `serviceProviderTable.approvalMode` (post-onboarding booking approval) — do not conflate the two.
- Applying to a second Service pre-fills contact/location fields (name, phone, email, address) from the User's existing approved Service provider profile in another Service; fully editable, form-UX only, no review shortcut.
- Username stays globally unique across every Service (unchanged real-time availability check); a User's second profile needs its own distinct username.
- Fix the hardcoded error copy in `src/features/osteopathy/onboarding.server.ts`'s existing-application/existing-provider guards ("You have already completed osteopathy onboarding" / "You already have an osteopathy provider profile" → Service-scoped wording). Note: the underlying DB queries backing these guards already filter by `(userId, serviceId)` — `serviceId` was already in the `where` clause — so no query-level rescoping is needed here; only the message text is osteopathy-specific today. A User may hold simultaneously pending applications for multiple Services; a pending application for a new Service must not affect any already-approved profile in another Service.
- **Sequencing note:** this ticket adds the `auto_approve` branch to `submitOnboardingApplication` in `onboarding.server.ts` — the same function ticket 03 is concurrently generalizing (`resolveServiceId()` → route-param resolution). Land ticket 03 first (or build ticket 02 directly on top of ticket 03's worktree branch, continuing it rather than branching fresh from main) to avoid two independent rewrites of the same function.

## Done when

A User already approved in one Service can apply to a second Service, with contact fields pre-filled, and either lands in the manual review queue or is auto-approved immediately depending on that Service's `applicationReviewMode`. All onboarding guard checks are verified against `(userId, serviceId)`, not `userId` alone, with tests covering a User holding one approved profile and one pending application in different Services at the same time.
