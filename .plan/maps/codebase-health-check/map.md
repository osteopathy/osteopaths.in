# Codebase Health Check

## Destination

A handoff-ready assessment of the repo's current codebase health: architecture boundaries, data ownership, auth and server-state patterns, testing confidence, and the concrete remediation priorities required to keep delivery safe and sustainable.

## Notes

- Domain: client booking, provider workflow, and app data flow across a TanStack/React app with Better Auth, Drizzle, and Cloudflare hosting.
- Consult `CONTEXT.md` for canonical product vocabulary and use it consistently in any health findings or follow-up tickets.
- Keep this map focused on codebase health and decision quality; implementation work belongs in downstream tasks.
- The route stays narrow: architectural and operational risk, not product redesign or feature expansion.

## Decisions so far

- [Architecture and Ownership Boundaries](tickets/01-architecture-and-ownership-boundaries.md) — the repo has a workable layered shell, but route readiness, auth gating, and query ownership are not enforced by one consistent contract, creating drift and health risk as feature scope grows.

## Not yet specified

- Whether the app clearly separates route concerns, server-data ownership, and domain logic from UI composition.
- Which parts of the system are coupling the most strongly across auth, scheduling, messaging, upload, and provider data flows.
- The minimum operational and testing guardrails required before the repo can scale safely.
- Which health issues are root-cause problems versus symptoms that must be tackled in a staged remediation plan.

## Out of scope

- A full product rewrite or restructuring of the app domain.
- Adding major new product features unrelated to repo health.
- Deep implementation of remediation in this planning map; execution only happens after the route is clear.
