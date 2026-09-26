---
type: grilling
blocked_by: [01, 02]
claimed_by:
---
# Fix the Server Seam Rules: Database Imports and the Validator Boundary

## Question

`docs/styleguide.md`'s `createServerFn` transport seam entry states as an absolute rule that a slice's `server.ts` "imports `#/db` and `#/db/schema` dynamically inside the function so the database never lands in a client bundle". Measured on 2026-09-26: **24** files use a top-level `import { db }` and **7** use the documented dynamic form. The documented rule is the minority pattern by more than three to one, and both sides have enough precedent to look correct to an agent copying a neighbour.

**Which side wins, and why?** The stated justification is bundle safety. Establish first whether it is still true — if the build already keeps `server.ts` out of client bundles by other means (route-level splitting, the `.server.ts` naming convention, Vite's own boundary), the dynamic-import ceremony is cargo cult and the 24 files are right. If it is still load-bearing, the 7 are right and the rule needs enforcement, not just restatement. Measure it; do not reason about it.

Then: **what happens to the losing side?** Ticket 02's grandfathering verdict applies here more than anywhere. Converting 24 files is the largest mechanical change this map could authorize, and this map may not execute it — so the answer is a decision plus a conversion policy for the implementation map, not a refactor.

**Second, the validator boundary.** The same entry says `.validator(schema)` takes the slice's `defineForm` schema for forms or a plain zod schema for ids and filters. Survey reports four or five idioms in play, including inline arrow-function validators that hand-roll shape checks with no schema object, and at least two literal pass-throughs (`.validator((data: Record<string, unknown>) => data)`) that validate nothing. **Verify these counts before deciding.** Then draw the boundary: when is a hand-rolled validator legitimate, and is a pass-through ever acceptable or always a bug? This matters beyond tidiness — the styleguide's own error-mapping contract depends on validator issues carrying a `path`, so a pass-through silently removes the only mechanism by which an error can reach a form field, which is ticket 08's territory.

## Done when

The database-import rule has a winner chosen on measured evidence about bundle behaviour, a stated home per ticket 01, a conversion policy for the losing side, and either a mechanical check or an explicit statement of why one is not tractable. The validator boundary is stated as a rule that decides every one of the four-or-five observed idioms, with pass-throughs classified as legitimate or as bugs, and the count verified rather than inherited from the survey.
