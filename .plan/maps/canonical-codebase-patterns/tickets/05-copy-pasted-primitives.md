---
type: grilling
blocked_by: [01, 02]
claimed_by:
---
# Canonicalize the Copy-Pasted Primitives

## Question

Three primitives are copy-pasted rather than imported. They are the purest instances of this map's thesis, because in two of the three cases a canonical version already exists and the copies were written anyway.

**1. `serviceSlugSchema`.** `const serviceSlugSchema = z.string().trim().min(1)` is independently defined at the top of **9** separate `functions.ts` files (verified 2026-09-26). No shared export exists. The survey also reports a tenth, differently shaped variant (`serviceSlugRequestSchema`) in the payments slice. Where does the one true version live, given it is a validation primitive and not a UI piece — and note that `codebase-styleguide` measured `src/lib` as having nothing that cleared its bar, so putting it there is a new precedent that ticket 01's amendment must cover.

**2. `withServiceSlug`.** `src/features/provider-app/with-service-slug.ts` already exists and is used at roughly 20 call sites, so this is a documented-and-partially-bypassed case rather than a missing one. Several slices hand-roll `z.object({ service: serviceSlugSchema, ... })` instead, and the survey reports five or more near-identical "just need `service`" one-liners that could share a constant. **Verify the bypass count**, then decide whether the bypasses are wrong or whether they reveal a legitimate case the helper does not serve.

**3. `isFieldGroup` — the anchor finding, and the one with a semantic disagreement.** The Form system *exports* it from `src/components/form/fields.tsx:7` as `typeof field?.type !== "string" || type === undefined || type === null`. Two onboarding modules independently redefine it privately — `onboarding-overrides.ts:54` and `onboarding-navigation.ts:7`, byte-identical to each other — as `!("type" in value)`. These are **not equivalent**: on a field declared `{ type: undefined }` the canonical rule says "layout group" and the copies say "real field". The Form renderer uses one rule to decide what to render while the override and step-navigation logic use the other to decide what is visible and which step it belongs to. No live field is known to trigger it, so it is latent, not a present bug.

So this one carries two questions, not one. Which definition is correct — and is the divergence a bug in the copies, or does the override logic genuinely need a narrower test than the renderer? Then: what makes the canonical one discoverable, given that a careful author extracting logic into a feature module still did not find an export sitting in the Form system they were already importing from?

That last question is the general one this ticket must answer beyond the three instances: **what mechanism stops the next copy?** Ticket 02's prototype targets exactly this case, so its verdict on duplicate-symbol checks is the input here.

## Done when

Each of the three primitives has a canonical location, a stated fate for every copy, and a home for its documentation per ticket 01. The `isFieldGroup` semantic divergence is resolved with a stated verdict on which predicate is correct and whether the two uses genuinely differ. A mechanism against recurrence is chosen — a mechanical check, a documented import rule, or a stated reason neither is tractable. Counts for `withServiceSlug` bypasses are verified rather than inherited from the survey.
