---
type: grilling
blocked_by: [01, 02]
claimed_by:
---
# Set the Provider-App Cache Preload and Refetch Policy

## Question

For each provider-app data class, when should data preload, become stale, refetch on navigation or focus, remain visible during refresh, or be invalidated after mutations and Conversation activity?

## Done when

The specification defines cache and preload defaults, exceptions by data class, invalidation ownership, and how to avoid refetch loops or redundant requests.

## Answer

Adopt explicit freshness and refresh policies rather than relying on library defaults:

| Data class | Freshness and cache policy |
| --- | --- |
| Clients | `staleTime` about 30 seconds, refetch on mount/focus, `gcTime` about 10 minutes; preserve previous data for filtered lists. |
| Appointments | `staleTime` about 15 seconds, refetch on mount/focus, `gcTime` about 5 minutes; preserve previous data for filter changes. |
| Inbox and unread activity | `staleTime: 0`, short cache retention, and visible cached content; live updates come from the transport rather than placeholders. |
| Profile summary | `staleTime` about 10 minutes, no routine mount/focus refetch, `gcTime` about 30 minutes; mutations invalidate the shared exact key. |
| Offerings | `staleTime` about 2 minutes, refetch on mount/focus, `gcTime` about 15 minutes. |
| Articles and events | `staleTime` about 5 minutes, no routine mount/focus refetch, `gcTime` about 30 minutes. |

Keep Router intent preloading with `defaultPreloadStaleTime: 0` because React Query owns freshness and caching. Route preloads may warm the same canonical React Query keys; they must not create a second fetch or data source.

Mutation policy:

- Prefer `setQueryData` for authoritative, small result changes such as inbox message, unread, and conversation merges.
- Otherwise invalidate the exact owning query key or the narrowest affected scope; avoid broad prefix invalidation and repeated imperative `refetch()` calls.
- For inbox, PartyKit socket history/message/ack events are authoritative cache writes. One-second polling is removed from the live-socket path and retained only as an explicit fallback when PartyKit is disabled or unavailable.
- Keep `keepPreviousData` for filtered/paginated lists only. Do not use placeholders to mask Conversation transport state.
