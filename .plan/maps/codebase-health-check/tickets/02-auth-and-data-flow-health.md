---
type: task
blocked_by: []
claimed_by:
---
# Auth and Data Flow Health

## Question

How do authentication, route gating, mutation flows, and persistence boundaries behave across the app, and where do they create risk, duplication, or hidden failure states?

## Done when

The auth and data flow review describes the main login and provider/client lifecycle flows, the ownership of server data and cache state, and the likely failure modes that need explicit guardrails.

## Answer

- **Authentication flow is straightforward but still lives in the UI shell:** `src/routes/sign-in.tsx` signs the user in via `authClient.signIn.email()` and immediately redirects when `authClient.useSession()` reports a valid user; `src/components/provider-app/provider-app-shell.tsx` enforces router-level redirection for protected provider routes. This is a clean flow for the happy path, but the app relies on repeated session checks rather than a stronger route-level auth contract, which makes the status of access enforcement harder to reason about across screens.
- **Mutation patterns are consistent in their shape but broad in their invalidation:** files such as `src/features/provider-app/clients/use-clients-management.ts` and `src/features/provider-app/inbox/use-inbox.ts` use `useMutation` and invalidate or set cache data on success. The pattern is healthy in spirit, but the invalidation footprint is often wider than necessary (`clients`, `client`, `clientAppointments`, and `appointments` in the same mutation) and some queries are updated manually with `setQueryData` without a single source of truth for local vs server state.
- **The inbox is a clear health-risk hotspot:** `useInbox()` mixes React Query reads, a one-second polling loop, and a PartyKit socket with manual optimistic writes. The code does a good job of making the inbox behave live, but it also blurs two different responsibilities: route data freshness and transport state. Polling by `invalidateQueries` every second, then mutating summary data directly, makes hidden failure states likely when reconnect events, unauthorized closures, or race conditions happen.
- **Provider data and cache ownership are partly centralized but not sharply enforced:** `src/features/provider-app/query-options.ts` defines the key taxonomy and stale policies for provider queries, which is exactly the right seam. However, several screens still do local mutation logic and cache reconciliation directly in components, so the root health issue is not poor query structure — it is ambiguous ownership between query client state, route loaders, and side effects.
- **Health conclusion:** the app’s auth and data flow are broadly coherent, but the repo is relying on implicit conventions rather than a hard contract. The most important guardrails to add next are route-level auth ownership, narrower mutation invalidation, and a clear distinction between transport state, server data, and optimistic UI state to avoid hidden failure modes.
