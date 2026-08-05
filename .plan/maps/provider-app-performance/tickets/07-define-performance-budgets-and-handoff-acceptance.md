---
type: grilling
blocked_by: [03, 04, 05, 06]
claimed_by:
---
# Define Performance Budgets and Handoff Acceptance

## Question

Given the baseline and resolved contracts, which measurable performance budgets and verification scenarios determine that provider-app navigation and Conversation loading are acceptably responsive?

## Done when

The handoff contains numeric budgets derived from the baseline, a cold/warm direct/in-app navigation matrix, expected Router/Query/transport signals, and acceptance criteria for all provider-app screens.

## Answer

These are proposed targets, not observed measurements; the first implementation step must capture real traces and tune them if the baseline disproves them:

- **Navigation readiness:** authenticated shell and destination chrome visible within 300 ms of client-side navigation, with no full-screen blank state.
- **First usable content:** warm/cache-valid navigation within 1.0 s; cold direct entry within 2.5 s.
- **Background refresh:** an updating indicator appears within 100 ms of a background fetch signal while content remains visible and interactive.
- **Conversation responsiveness:** selected thread content and composer usable within 500 ms of opening; history hydration complete within 2.0 s warm and 3.0 s cold.
- **Failure behavior:** every transition resolves to content, an actionable retryable failure, or an explicit cancellation/redirect; no indefinite loading state.

Downstream verification matrix:

| Scenario | Coverage | Acceptance |
| --- | --- | --- |
| Cold direct entry | Provider shell, list routes, detail routes, settings/public modules, and Conversation | Shell remains explicit; first usable content meets the cold target; errors are retryable. |
| Warm direct entry | Same route classes with valid cache | Cached content remains visible and meets the warm target; no duplicate full-screen loading. |
| Warm in-app navigation | Provider tabs, list-to-detail, detail-to-list, and intent-preloaded destinations | Shell persists; prior content remains visible; preload and query keys do not duplicate fetches. |
| Query refresh | Focus/refetch, mutation invalidation, filter changes, and active list updates | `isFetching` is non-blocking; only affected scopes refresh; previous list data is retained where specified. |
| Auth | Pending session, authenticated entry, signed-out redirect, and authorization failure | One explicit pending state; no blank `null` shell; redirect/recovery is actionable. |
| Conversation transport | Connecting, history, message/ack, reconnect, disabled/unavailable transport, and unauthorized close | Cached history remains visible; fallback is scoped; drafts and unread state follow the resolved contract. |
| Failure/cancellation | Query error, route cancellation, stale late response, retry, back/forward, and scroll restoration | Latest committed route wins; failures have retry actions; no stranded loader or stale destination overwrite. |

Implementation handoff, in dependency order:

1. Capture real navigation/query/transport traces and compare them with the proposed targets.
2. Add instrumentation for route transitions, cache hit/miss, query timing, visible state changes, and PartyKit open/history/ack/reconnect events.
3. Split inbox summaries from per-Conversation history and introduce the separate canonical query keys.
4. Apply explicit query freshness, narrow invalidation, and socket-authoritative inbox refresh policy.
5. Centralize provider auth/route readiness and preserve the provider shell through outlet transitions.
6. Replace full-screen loading swaps with the shared loading/failure taxonomy and accessible retry/reconnect states.
7. Normalize provider navigation, active selection, direct entry, back/forward, and scroll behavior.
8. Add targeted tests for navigation transitions, split hydration, cache invalidation, loading states, transport reconnect/ack handling, and provider-app navigation regressions.

Out of scope for this handoff: replacing TanStack Router or React Query, redesigning provider-app information architecture, or implementing the remediation in the planning map.
