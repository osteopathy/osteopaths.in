---
type: task
blocked_by: []
claimed_by:
---
# Architecture and Ownership Boundaries

## Question

What are the repo's current architectural boundaries, and where do ownership and responsibility drift between route logic, data fetching, server actions, persistence, and presentation?

## Done when

A concise architecture map identifies the main runtime layers, their owners, the data flows across them, and the specific places where coupling or unclear responsibility creates health risk.

## Answer

- **Root architecture is split across router, app shell, and feature queries:** `src/router.tsx` owns the TanStack router and router-wide query context; `src/routes/__root.tsx` wraps the app with `TanStackQueryProvider` and site chrome; `src/components/provider-app/provider-app-shell.tsx` gates the provider app by `authClient.useSession()`. This gives a clear top-level shell, but the provider-app boundary is enforced ad hoc in components rather than as a single route-level data/auth contract.
- **Data ownership is partly centralized but not consistently enforced:** query definitions live in `src/features/provider-app/query-options.ts`, which centralizes many provider-app list/detail queries and their stale-time rules. That is the right seam for ownership, yet route-level loaders and component-level `useQuery` usage are still mixed in the same feature set, so auth gating and data freshness policy are not unified across flows.
- **The app has a meaningful routing shell, but not a strong route-data contract:** the root router sets `defaultPreload: 'intent'` and `defaultPreloadStaleTime: 0`, while the query client defines `staleTime: 30_000` and other refetch defaults in `src/integrations/tanstack-query/root-provider.tsx`. This indicates intent-based preloading exists, but the repo does not appear to enforce a single contract that says "route loaders own route readiness, react-query owns server data, and UI owns local state."
- **Server/auth boundaries are layered but not fully isolated:** Better Auth is configured in `src/lib/auth.ts` with Drizzle adapter wiring and organization plugin support, while provider app pages rely on `authClient.useSession()` for gatekeeping. The system is structured to keep database and auth concerns out of UI, but the guardrail is operationally repeated across provider screens instead of living at the route or feature boundary.
- **Health conclusion:** the repo is not chaotic, but it is architecturally mid-structured: shared query ownership exists, shell auth exists, and data access is centralized enough to be healthy if hardened. The biggest risk is drift between route readiness, auth checks, and query freshness semantics, which makes the system harder to reason about as the app grows.
