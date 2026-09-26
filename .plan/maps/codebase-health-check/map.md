# Codebase Health Check

## Destination

A handoff-ready assessment of the repo's current codebase health: architecture boundaries, data ownership, auth and server-state patterns, testing confidence, and the concrete remediation priorities required to keep delivery safe and sustainable.

## Notes

- Domain: client booking, provider workflow, and app data flow across a TanStack/React app with Better Auth, Drizzle, and Cloudflare hosting.
- Consult `CONTEXT.md` for canonical product vocabulary and use it consistently in any health findings or follow-up tickets.
- Keep this map focused on codebase health and decision quality; implementation work belongs in downstream tasks.
- The route stays narrow: architectural and operational risk, not product redesign or feature expansion.
- **Superseding note: the three remediation workstreams in [ticket 04](tickets/04-health-check-handoff-and-remediation.md) are superseded by [Canonical Codebase Patterns](../canonical-codebase-patterns/map.md) and must not be executed as written.** They predate the multi-Service migration, which parameterized the provider guard by service slug and moved every provider route under `/$service`, so workstream 1's `isProviderRoutePath`/`shouldRequireProviderSession` route shape and workstream 3's provider-auth test surface no longer describe the code. That map re-decides all three: workstream 1 (route-auth contract) in its ticket 04, workstream 2 (query keys and invalidation) in its ticket 07, and workstream 3 (contract tests) in its ticket 11. The diagnosis in tickets 01-03 of this map stands and is still worth reading; only the remediation plan moved.

## Decisions so far

- [Architecture and Ownership Boundaries](tickets/01-architecture-and-ownership-boundaries.md) — the repo has a workable layered shell, but route readiness, auth gating, and query ownership are not enforced by one consistent contract, creating drift and health risk as feature scope grows.
- [Auth and Data Flow Health](tickets/02-auth-and-data-flow-health.md) — the app’s auth and server-data flow are mostly coherent, but broad invalidation, repeated session gating, and mixed transport/cache ownership create hidden risk and weaken the boundary between data freshness and UI state.
- [Testability and Operational Guardrails](tickets/03-testability-and-operational-guardrails.md) — the repo already has a respectable migration-test baseline and a passing Vitest suite, but it still lacks explicit contract tests around route auth, mutation boundaries, and live transport-state behavior.

## Not yet specified

- Whether the app clearly separates route concerns, server-data ownership, and domain logic from UI composition.
- Which parts of the system are coupling the most strongly across auth, scheduling, messaging, upload, and provider data flows.
- The minimum operational and testing guardrails required before the repo can scale safely.
- Which health issues are root-cause problems versus symptoms that must be tackled in a staged remediation plan.

## Out of scope

- A full product rewrite or restructuring of the app domain.
- Adding major new product features unrelated to repo health.
- Deep implementation of remediation in this planning map; execution only happens after the route is clear.
