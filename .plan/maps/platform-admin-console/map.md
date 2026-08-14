---
type: grilling
blocked_by: []
---
# Platform Admin Console Specification

## Destination

Produce an implementation-ready product and technical specification for a platform-operator admin console that manages the application through Better Auth-backed Users, Organizations, Teams, Services, and provider Offerings, with operational dashboards.

The specification must define navigation, roles and capabilities, authorization/data boundaries, management workflows, dashboard contracts, audit/error behavior, and acceptance criteria. It does not implement the console.

## Notes

- Domain: platform operations and administration.
- Consult `CONTEXT.md` for canonical terms. In particular, User is the authenticated platform identity; Organization and Team are distinct; Service is a platform vertical; Offering is a provider's client-facing service.
- Better Auth remains the source of truth for authentication, Organization membership, Team membership, invitations, and role assignment.
- The console adds a server-side policy layer mapping platform-admin, support/operator, and read-only analyst roles to explicit capabilities.
- The initial authority boundary allows searching/viewing records and managing auth status, Organization/Team membership, and Service/provider configuration. Impersonation and sensitive client/Appointment-history edits are out of scope for the first release.
- The landing dashboard optimizes for operational health and actionable work with drill-downs.
- This map is planning only; tickets resolve decisions and hand off the specification.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

- [Define Operator Roles and Authority Boundary](tickets/01-operator-roles-and-authority-boundary.md) — Platform-admin is global; support/operator and analyst are scoped, with non-destructive support configuration, no analyst exports, and no impersonation or sensitive-history edits.
- [Define Console Domain and Navigation Model](tickets/02-console-domain-and-navigation-model.md) — The console uses Overview, Users, Organizations, Services, Service providers, and Audit log; active Better Auth context is only a default UI filter.
- [Define Better Auth Policy and Data Boundary](tickets/03-better-auth-policy-and-data-boundary.md) — Better Auth owns identity and membership; a centralized server policy enforces scoped console roles, secure denials, and immediate revocation.
- [Define the Operational Dashboard Contract](tickets/04-operational-dashboard-contract.md) — Overview is an operational-health dashboard with scoped metrics, explicit windows, 60-second freshness, resilient card states, and filtered drill-downs.
- [Define Management Workflow Contract](tickets/05-management-workflow-contract.md) — Workflows use Better Auth account controls, strict membership invariants, archive-by-default lifecycles, preserved history, versioned/idempotent writes, authorization-only gating, and atomic side effects.
- [Define Audit and Sensitive Action Contract](tickets/06-audit-and-sensitive-action-contract.md) — Audit all mutation attempts and privileged log access with redacted seven-year records; mutations fail closed if audit intent cannot persist.
- [Shape Search and Dashboard Interactions](tickets/07-search-and-dashboard-interaction-contract.md) — Search is bounded to admin resources, lists are server-cursor/URL-state driven, exports and bulk actions are deferred, and details are route-first and responsive.
- [Define Scope Composition and Overlap](tickets/09-scope-composition-and-overlap.md) — Effective scope is the union of grants with deny-by-default, client filters only narrow access, and canonical ownership governs cross-scope records.
- [Define Lifecycle Vocabulary and Restoration](tickets/10-lifecycle-vocabulary-and-restoration.md) — Entity-specific lifecycle states are explicit; archives are terminal with preserved history, while Better Auth account controls remain independent of provider lifecycle.
- [Define Dashboard Sources and Alert Semantics](tickets/11-dashboard-sources-and-alert-semantics.md) — Overview metrics use canonical UTC predicates, operator-local display, stable alert-row counts, and explicit filtered drill-down routes.
- [Define Audit Readership and Erasure](tickets/12-audit-readership-and-erasure.md) — Audit log is platform-admin-only; high-impact actions use controlled reason codes, and Legal/Privacy approves erasure while a designated platform-admin executes it.
- [Resolve Lifecycle and Audit Consistency](tickets/13-resolve-lifecycle-and-audit-consistency.md) — Providers use inactive while other entities use terminal archived; only high-impact actions require reason codes, and deletion is tightly constrained.
- [Define the First-Release Capability Matrix](tickets/14-first-release-capability-matrix.md) — The matrix maps every first-release resource/action to global or scoped role capabilities, with no exports, impersonation, or sensitive-history edits.
- [Finalize Implementation-Ready Console Specification](tickets/08-specification-handoff-and-acceptance.md) — Routes, policy seams, data contracts, rollout, operations, and testable acceptance criteria are assembled for implementation handoff.

## Not yet specified

<!-- The route to the destination is fully specified. -->

## Out of scope

- Replacing Better Auth or introducing a separate identity provider.
- User impersonation.
- Editing sensitive Client or Appointment history in the first release.
- Provider-facing dashboard behavior; that remains in the existing provider app.
- Revenue, billing, marketing attribution, or scheduled reporting unless the destination is redrawn.
