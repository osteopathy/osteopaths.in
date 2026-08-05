---
type: grilling
blocked_by: [01]
claimed_by:
---
# Define the Router and React Query Data Ownership Boundary

## Question

Which concerns belong to TanStack Router loaders and which belong to React Query for provider-app authentication, route readiness, server data, caching, and refetching, and how are duplicate fetches prevented?

## Done when

The handoff names the ownership boundary, canonical query-key and loader rules, duplicate-fetch policy, and the loading signals each layer may expose.

## Answer

Use an explicit hybrid boundary:

- **TanStack Router owns** provider-app entry authentication, route-level redirects, route and shell readiness, and route-level pending/error shells. The provider-app entry should have one session guard; feature pages should not repeat the auth gate.
- **React Query owns** all provider-app server data, including lists, details, inbox data, profile summaries, cache freshness, background refetching, invalidation, and mutation state. Existing data hooks remain the canonical fetch boundary.
- **Transport state owns itself** for PartyKit/WebSocket connection, reconnect, and authorization status. Transport status must not block content that is already available.
- Routes must not load the same server data that a page query immediately requests. A route may prefetch a canonical React Query key later, but it must use the same cache entry rather than introduce a second data source.
- Query keys are the cache ownership boundary. Mutations should update the exact owning key when the result is authoritative and invalidate only the affected scope when server-side fanout is unknown. Polling invalidation must not run alongside socket-driven cache writes unless it is explicitly a fallback.
- Loading signals are layered: Router pending for auth/route readiness, React Query `isLoading` for first data paint, React Query `isFetching` for background refresh, and transport status for reconnecting or disconnected states.
