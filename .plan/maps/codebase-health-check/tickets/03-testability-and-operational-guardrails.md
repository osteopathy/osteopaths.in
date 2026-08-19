---
type: task
blocked_by: []
claimed_by:
---
# Testability and Operational Guardrails

## Question

What testing, schema, and operating practices are missing or inconsistent today, and which guardrails are required to keep the repo healthy as the feature surface grows?

## Done when

The review names the critical quality gaps, the minimum validation and operational standards needed, and the specific follow-up improvements that meaningfully reduce change risk.

## Answer

- **The repo already has a meaningful testing baseline, especially for schema and migration correctness:** the `src/db/migrations/*.test.ts` suite verifies migration logic in memory using `@libsql/client`, and the project-level `npm test` command currently passes. That is a strong foundation and indicates the team is already taking schema safety seriously.
- **The gap is not absence of tests; it is breadth and intent:** the project has migration tests and a project-wide Vitest run, but there is little evidence of route, auth, mutation, or integration coverage around the provider app and live state transitions. The risk is that the migration tests protect data correctness well while the behavior of route gating, cache invalidation, and inbox transport remains weakly exercised.
- **Operational guardrails are partially specified but not systematically enforced:** `drizzle.config.ts` includes strict mode and a migration output directory, and the repo contains database migration scripts and Better Auth setup steps. That is a solid operational baseline, but the repo still lacks a clearly documented policy for how to validate auth flows, route-level access, and cache invalidation logic when changes land.
- **The clearest quality issue is missing contract-level checks:** there are no obvious tests for the key health boundaries identified in the earlier tickets: route readiness, auth gating, mutation invalidation contracts, and UI transitions under reconnect or polling states. These are the places where regressions are most likely to be subtle and expensive to debug.
- **Health conclusion:** the repo is in better shape than many apps of this size, but it still needs explicit guardrails for behavior-level health rather than just schema-level safety. The minimum next step is to codify the system contract with a small set of tests around auth gating, query invalidation boundaries, and the inbox transport path, then treat those as the release gate for future changes.
