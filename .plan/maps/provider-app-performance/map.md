# Provider-App Performance and Loading

## Destination

A handoff-ready diagnosis and remediation specification for laggy provider-app screen transitions and persistent loading/updating states, covering Router/React Query ownership, cache and preload policy, loading-state semantics, and measurable acceptance criteria.

## Notes

- Domain: provider-app navigation, server data, and Conversation experience.
- Consult `CONTEXT.md` for canonical terms such as `User`, `service provider`, and `Conversation`.
- Cover all provider-app screens.
- Baseline before choosing numeric performance budgets.
- Include cold/warm cache and direct/in-app navigation cases.
- This map records decisions only. Implementation, automated tests, and deployment are downstream unless a ticket explicitly says otherwise.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

- [Capture the Provider-App Performance Baseline](tickets/01-capture-provider-app-performance-baseline.md) — stale intent preloads, post-render queries without freshness policy, repeated auth gates, whole-inbox refetch polling, serial inbox hydration, and hard loading gates explain the observed lag risk.
- [Define the Router and React Query Data Ownership Boundary](tickets/02-define-data-ownership-boundary.md) — Router owns auth and route readiness; React Query owns provider-app server data and cache; transport state remains separate and routes must not duplicate query fetches.
- [Set the Provider-App Cache Preload and Refetch Policy](tickets/03-set-cache-preload-and-refetch-policy.md) — explicit freshness by data class, React Query-owned intent preload freshness, narrow mutation invalidation, and PartyKit-authoritative inbox updates with polling only as fallback.
- [Standardize Provider-App Loading and Failure States](tickets/04-standardize-loading-and-failure-states.md) — one layered taxonomy for initial, refreshing, mutation, reconnecting, authorization, empty, and terminal-error states with explicit accessibility and retry rules.
- [Keep Conversation Navigation Responsive During Transport Activity](tickets/05-keep-conversation-navigation-responsive.md) — split summary/history hydration, preserve cached threads through reconnects, normalize navigation, and keep composer drafts and unread state resilient.
- [Set the Provider-App Navigation Transition Contract](tickets/06-set-navigation-transition-contract.md) — preserve the provider shell, preload only authenticated in-app routes, keep query data local and visible during transitions, and resolve every navigation as content, retryable failure, or cancellation.
- [Define Performance Budgets and Handoff Acceptance](tickets/07-define-performance-budgets-and-handoff-acceptance.md) — proposed measurable targets, a cold/warm direct/in-app verification matrix, and a dependency-ordered implementation handoff complete the route to remediation.

## Not yet specified


## Out of scope

- Implementing the remediation in this planning map.
- Replacing TanStack Router or React Query.
- Redesigning provider-app information architecture or visual styling unrelated to loading behavior.
