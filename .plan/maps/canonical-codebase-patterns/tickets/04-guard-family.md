---
type: grilling
blocked_by: [01]
claimed_by:
---
# Decide the Guard Family: Session, Provider, and Admin

## Question

This repo has two documented server-side guards — `requireOsteopathyProvider` (provider-scoped, `src/features/provider-app/provider-access.server.ts`) and `requireAdmin` (`src/features/admin/access.server.ts`) — and no guard at all for the commonest case, "this caller just needs to be signed in, with no role". That case is therefore solved from scratch every time: three differently-named local helpers (`requireInboxSessionUser`, `requireCommunitySessionUser`, `requireSignedInUser`) contain the identical four-line check, and the survey found further inlined copies with no helper.

**What is the canonical set of guards, what is each one named, and where does it live?** A session-only guard is not simply a third sibling: the provider and admin guards both begin by resolving a session, so the question is whether they compose on top of a shared session resolver or each keep their own. Decide the family, not just the missing member.

Two complications to settle in the same breath:

- **The two guard files disagree about the seam rules they are supposed to exemplify.** `provider-access.server.ts` dynamic-imports `#/lib/auth` and `#/db` inside the function; `admin/access.server.ts` imports both statically at module scope. These are the two files an agent is most likely to copy a guard from, and they contradict each other. Ticket 03 decides the general rule; this ticket must apply it to the guard files specifically, since they are the exemplars.
- **Guard errors are user-facing copy.** The styleguide documents that these guards throw a plain `Error` whose message reaches the user ("Please sign in to continue."), which by design cannot attach to a form field. Whether that stays true is ticket 08's decision, so state here what the guards throw and flag the dependency rather than resolving it.

**This ticket also absorbs [Codebase Health Check](../../codebase-health-check/map.md) workstream 1**, which called for centralizing provider-route authorization behind a single `isProviderRoutePath` / `shouldRequireProviderSession` policy. Re-decide it rather than executing it: that text predates the multi-Service migration, which moved every provider route under `/$service` and parameterized the provider guard by service slug, so the route-shape assumptions behind those two function names may no longer hold. Establish how route-level gating relates to the server-side guard family — whether they are one policy expressed twice or two genuinely separate concerns.

## Done when

The canonical guard family is named and located, including the missing session-only guard, with a stated composition relationship between its members. The exemplar contradiction between the two guard files is resolved by applying ticket 03's rule. Health-check workstream 1 is re-decided for the post-migration route shape, with route-level gating's relationship to the server guards stated. Each of the three existing session-only helpers has a stated fate: promoted, replaced, or left alone with a reason.
