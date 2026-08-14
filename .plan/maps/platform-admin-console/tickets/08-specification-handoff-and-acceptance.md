---
type: task
blocked_by: [03, 04, 05, 06, 07, 09, 10, 11, 12, 13, 14]
---
# Finalize Implementation-Ready Console Specification

## Question

How should the resolved decisions be assembled into one implementation-ready specification with route/module boundaries, data contracts, acceptance criteria, rollout assumptions, and explicit out-of-scope behavior?

## Done when

The final specification can be handed to an implementation session without unresolved first-release decisions.

## Answer

Hand off the implementation with these boundaries:

### Routes and modules

Use `/admin` for Overview, `/admin/users`, `/admin/organizations`, `/admin/services`, `/admin/providers`, and `/admin/audit`. Use nested routes for organization Teams and provider Offerings. Keep `/admin/appointments` and `/admin/notifications/delivery-failures` as authorized dashboard drill-down destinations, not new top-level navigation.

Organize feature code under `src/features/platform-admin/{overview,users,organizations,services,providers,appointments,notifications,audit,authorization}` using the repository's `functions.ts`, `server.ts`, `form.ts`, and query-hook conventions. Routes remain registration-only.

### Authorization and policy data

Centralize `authorizeConsoleRequest`/`withConsoleAuthorization` under the platform-admin authorization feature. Resolve the Better Auth session first, derive the deduplicated union of server-side Service/Organization grants, intersect client filters with that scope, and re-check capability, target scope, and sensitivity inside mutations and queued work.

Add application policy records keyed by Better Auth User ID for console operator status and role grants. Role grants contain role, optional Service/Organization scope, creator, version, and timestamps. Use the capability matrix in ticket 14; return 401, 403, or indistinguishable not-found as specified.

### Audit and dashboard contracts

Use transactional audit intent/outbox with UTC timestamps, actor/role, operation, capability, target, scope, outcome, controlled reason code for high-impact actions, changed fields, redacted before/after values, request ID, idempotency key, and attempt number. Retain seven years; fail mutations closed if audit intent cannot persist.

Implement dashboard cards for provider lifecycle counts, open booking requests, upcoming confirmed Appointments, failed notifications, and impact-alert rows using ticket 11 predicates. Return `data`, `asOf`, `staleAt`, state, and error code per card; target 60-second freshness and mark stale after five minutes.

### Rollout and operational handoff

Launch behind a feature flag, initially platform-admin-only, then enable scoped support/operator and analyst access. Backfill policy grants, lifecycle compatibility mappings, audit storage, stable alert identities, and UTC-normalized dashboard predicates. Dual-read/compare dashboard metrics and audit writes before cutover; retain rollback by disabling the flag.

Provide runbooks and named owners for policy configuration, Better Auth integration, audit retention/erasure, dashboard freshness, authorization/cache revocation, stale writes, queued side effects, archival, notification failures, and rollback. Alert on audit-outbox failures, stale dashboard sources, retry exhaustion, and revocation failures.

### Acceptance

- Every loader, action, API, and queued side effect enforces current Better Auth session, capability, effective scope, and target sensitivity.
- Role capabilities, union-of-grants scope, immediate revocation, and 401/403/not-found behavior match tickets 01, 03, 09, and 14.
- Better Auth account controls preserve memberships and history; membership invariants, lifecycle states, archive boundaries, optimistic concurrency, idempotency, atomic state changes, and structured errors match tickets 05, 10, and 13.
- Dashboard predicates, UTC windows, operator-timezone display, `asOf`, freshness, independent degraded states, and filtered drill-downs match tickets 04 and 11.
- Audit attempts and Audit-log access are redacted, immutable, seven-year retained, platform-admin-readable, and fail closed on persistence failure; erasure follows ticket 12.
- Search and responsive interactions match ticket 07; exports, impersonation, sensitive-history edits/search, generic bulk actions, provider-facing changes, revenue/billing/marketing analytics, and routine deletion remain out of scope.
