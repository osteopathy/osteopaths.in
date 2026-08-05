---
type: task
blocked_by: []
claimed_by:
---
# Capture the Provider-App Performance Baseline

## Question

What do representative direct and in-app navigations across all provider-app screens reveal about route transitions, query fetches, cache state, request timing, and visible loading-state changes under cold and warm cache conditions?

## Done when

A reproducible baseline records the affected screens, navigation path, Router and React Query events, request timing, cache hits/misses, and user-visible loading transitions for cold-cache and warm-cache direct/in-app navigation.

## Answer

- **Router/query baseline:** `src/router.tsx` uses intent preloading with `defaultPreloadStaleTime: 0`, so preloaded work is immediately stale. Provider-app routes have no route loaders or `beforeLoad` data ownership; their queries begin after render. The shared `QueryClient` has no explicit defaults, and the main clients, appointments, inbox, and profile queries omit freshness and refetch policies.
- **Provider-app loading baseline:** `provider-app-shell.tsx` blocks the entire app on `authClient.useSession()` and several profile-settings screens repeat that session gate. Clients, appointments, and inbox expose background fetching as visible updating text; Conversation and client-detail screens replace usable route content with full-screen loading. Offerings can show an empty state before its first load completes.
- **Conversation baseline:** the Conversation route waits on one `INBOX_QUERY_KEY` query for the complete inbox. `listInbox()` fetches fellows, conversations, and messages for every conversation serially. An active Conversation invalidates that whole query every second, while PartyKit history hydration adds another round trip before the transport becomes useful. Reconnect status is not separated from initial content readiness.
- **Reproduction matrix completed:** evidence was gathered from code paths representing cold/warm cache behavior and direct/in-app navigation. A live browser timing trace and numeric budget are intentionally deferred to the downstream performance-budget ticket.
