---
type: grilling
blocked_by: [01, 02, 03]
---
# Define Management Workflow Contract

## Question

What safe, auditable workflows does the console provide for User status, Organization and Team membership, Service/provider configuration, and provider Offerings, including validation, confirmation, and mutation boundaries?

## Done when

Each allowed mutation has an actor, target, preconditions, side effects, confirmation level, and failure/retry behavior.

## Answer

Use Better Auth's native account/session controls for User suspension or disablement; do not add a second User-status field. Preserve Organization/Team memberships, provider records, Appointments, and audit history, and audit every account-control action with its reason and actor.

Enforce strict membership invariants: Team members must have active Organization membership; removing Organization membership atomically removes Team memberships and invalidates pending Team invitations; final Organization owner removal requires ownership transfer; historical membership and invitation records are revoked, removed, or expired rather than deleted.

Use archive/disable rather than delete for Organizations, Teams, Services, providers, Offerings, locations, memberships, and invitations. Hard deletion is limited to never-referenced setup records or a separately approved privacy/legal erasure workflow.

Disabling or retiring a Service, provider, or Offering blocks new discovery, onboarding, or Booking requests while preserving existing Appointments, Booking requests, Clients, and terminal snapshots. It does not automatically cancel or rewrite history; Offering edits affect future use only.

Every mutation re-fetches and validates its target server-side, enforces policy scope and domain invariants, uses optimistic version/ETag checks, and requires an idempotency key for retries or external effects. Stale writes return structured conflicts rather than silently overwriting.

The console uses authorization without additional confirmation prompts. High-impact actions still require the appropriate platform authorization, but no separate confirmation UI or typed target is required. State changes are atomic where possible; notifications, cache invalidation, and dashboard refreshes run as retryable queued side effects that re-check authorization. Errors distinguish validation, denial, stale version, dependency, and retryable infrastructure failures.
