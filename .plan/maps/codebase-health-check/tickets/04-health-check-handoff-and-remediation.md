---
type: task
blocked_by: [01, 02, 03]
claimed_by:
---
# Health Check Handoff and Remediation

## Question

What is the sequence of highest-value remedial actions that should follow from the architecture, auth/data, and quality findings, and how should the work be handed off for execution without losing the health diagnosis?

## Done when

A remediation plan prioritizes the highest-risk issues, identifies the minimal viable workstreams, and leaves a clear handoff for implementation and acceptance.

## Answer

- **Workstream 1: lock the route-auth contract:** centralize provider-route authorization logic so every provider screen uses a single `isProviderRoutePath` / `shouldRequireProviderSession` policy. This reduces drift between shell checks and route-level intent and makes the app easier to reason about as it grows.
- **Workstream 2: tighten data ownership and invalidation boundaries:** keep query keys and stale policy centralized, prefer narrow invalidation scopes for entity mutations, and treat transport state as a separate concern from server-data hydration. The inbox is the primary migration target for this rule.
- **Workstream 3: expand behavior-level tests:** keep migration tests intact, but add contract tests for provider-auth redirection, mutation invalidation behavior, and inbox reconnect/authorization failure paths. Those are the highest-value guardrails against future regressions.
- **Execution order:** implement the route-auth contract first, then reinforce query invalidation and inbox transport, and finally grow the contract test suite to cover the failing paths found in the preceding health checks.
