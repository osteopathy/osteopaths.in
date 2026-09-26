---
type: grilling
blocked_by: [01, 02]
claimed_by:
---
# Fix the Data-Shape Contracts: List Results, Query Keys, and Invalidation

## Question

An agent building a new list screen has to invent three things this repo has never settled, and it will guess each one from whichever neighbouring file it happens to open.

**1. The list-result shape.** The survey reports three incompatible shapes in play: offset-paginated `{ providers, page, pageSize, total, totalPages }`, filter-only unpaginated arrays, and cursor-based `{ items, nextCursor }` — with the identical page-clamping arithmetic (`Math.min(Math.max(Math.trunc(page || 1), 1), totalPages)`) independently reimplemented in the single-Service and all-Services directory servers, plainly copy-pasted between them. **Verify this before deciding.** Then: is there one canonical paginated response type, does cursor pagination remain a legitimate second shape with a stated rule for when it applies, and where does the shared clamp live?

**2. Query keys.** `src/features/provider-app/query-options.ts` has a real `providerAppQueryKeys` factory, reused by that area's hooks — and bypassed at least once inside its own area by a hand-written array. The osteopathy feature instead exports standalone key *functions*, and the survey reports `src/features/admin/**` has no factory at all, with 20+ raw string arrays hand-written at call sites and invalidation sites repeating the same literal verbatim. `docs/styleguide.md`'s own `useFormServerMutation` example invents a fourth ad hoc key rather than referencing the factory it should be teaching. Is the factory pattern canonical for every area, and if so what forces a new area to adopt it rather than hand-writing arrays?

**3. Invalidation scope.** This is where the ticket **absorbs [Codebase Health Check](../../codebase-health-check/map.md) workstream 2**, which called for centralized query keys and stale policy, narrow invalidation scopes for entity mutations, and treating transport state as separate from server-data hydration — naming the inbox as the primary migration target. Re-decide rather than execute: that text predates the multi-Service work, and the inbox has since gained a sibling in the Service community room that uses the same PartyKit transport pattern, so "the inbox is the target" may now understate it. What is the rule for how narrow an invalidation must be, and is it checkable or only reviewable?

Note the interaction with ticket 05: a query key that embeds a service slug is a Service-scoping primitive, so whatever 05 decides about `serviceSlugSchema`'s home may apply to key construction too.

## Done when

A canonical list-result type is named with its home, with cursor pagination either admitted under a stated rule or ruled out, and the duplicated clamp arithmetic assigned a single location. The query-key factory question is answered for every feature area, including what makes a new area adopt it. Health-check workstream 2 is re-decided post-migration, with an invalidation-scope rule stated and classified as checkable or reviewable. All three survey-reported counts are verified rather than inherited.
