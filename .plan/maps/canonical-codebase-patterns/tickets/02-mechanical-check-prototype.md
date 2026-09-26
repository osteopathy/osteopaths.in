---
type: prototype
blocked_by: [01]
claimed_by:
---
# Prototype the Mechanical Pattern Check

## Question

One of this map's two permitted levers is "a mechanical check that fails when the pattern is bypassed". Every ticket that reaches for that lever needs to know what such a check can actually express in this repo, and the cheapest way to find out is to build one and react to it.

The precedent exists: `codebase-styleguide` ticket 09 decided on a single vitest link-and-export resolver test at `src/components/form/styleguide-links.test.ts`, running under `npm test`, and explicitly declined a CI workflow because the repo has none. So the shape is "a vitest test that asserts a structural fact about the source tree", not a lint plugin.

Build a throwaway check against the sharpest real finding — that `isFieldGroup` is exported from `src/components/form/fields.tsx:7` and independently redefined at `onboarding-overrides.ts:54` and `onboarding-navigation.ts:7` with semantics that disagree on `{ type: undefined }`. A check that would have caught that is the concrete artifact to react to.

Then answer what the prototype teaches:

- **What can a vitest source-tree check express cheaply?** A duplicate-symbol check, an import-graph rule ("nothing under `src/features/**` may define a symbol the Form system exports"), a file-size or hook-count budget, a "this doc string matches this signature" check. Which of these are tractable, and which need a real AST parse rather than a regex over file contents?
- **Where do these checks live** — one file per rule, one aggregate `patterns.test.ts`, or colocated next to the piece each one guards, as the styleguide's precedent does?
- **What is the failure message contract?** A check that fails with "expected 1, got 3" teaches nothing; one that names the offending files and points at the canonical import is the whole value for the next agent.
- **How does a check handle grandfathered offenders?** The database-import rule has 24 files on the losing side. Does a check ship with an allowlist of known offenders that shrinks over time, or does the conversion have to land first? This answer shapes tickets 03 and 10 directly.
- **What is explicitly not checkable**, and therefore needs the canonicalize-and-document lever instead?

## Done when

A runnable throwaway check exists that fails on the current `isFieldGroup` duplication and passes if it were deduplicated, linked from this ticket as an asset. The five questions above are answered from what building it revealed, including a stated verdict on the grandfathering strategy that tickets 03 and 10 depend on. The prototype is explicitly not the deliverable and is not committed as a passing test.
