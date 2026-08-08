---
type: task
blocked_by: [04, 05]
---
# Implement and Verify Provider Analytics

## Question

What files, migrations, server functions, route/module wiring, UI components, tests, and acceptance checks are required to ship the approved provider analytics area below Notifications?

## Done when

The approved analytics area is implemented end to end, with the metric/query/UI contracts wired together and acceptance checks covering authorization, date behavior, no-data states, responsive navigation, and metric correctness.

## Preparation notes

- Likely implementation surfaces include analytics feature functions/server/types, provider-app query options, the analytics route, navigation metadata/types, a page-view schema and migration if approved, and focused tests.
- Acceptance coverage must include provider isolation, unauthenticated/no-provider access, date boundaries and timezone/DST behavior, metric status/source rules, zero versus unavailable data, query-key refresh behavior, route placement, and accessible responsive states.
- This ticket remains blocked by the unresolved query contract and dashboard interaction contract.

## Answer

Implemented the provider analytics area end to end:

- Added the provider-scoped analytics server function, strict date validation, provider-local UTC boundaries, aggregate metric queries, partial metric error statuses, and weekly booking trend data.
- Added the analytics query key/options and manual-refresh behavior.
- Added `/osteopathy/analytics`, placed it in the provider module catalogue and a dedicated Insights section in Settings, while leaving it out of the bottom bar.
- Implemented the accepted Variant C dashboard: date-range field with adjacent Refresh, metric-detail report, responsive shadcn/Recharts booking bar chart, loading/refreshing/error/retry/empty states, and per-metric unavailable rendering.
- Kept public profile page views out of scope and added no page-view persistence or instrumentation.

Variant C was folded into the real `/osteopathy/analytics` route; the throwaway prototype route was removed from the main code path after the decision. The implementation build completes successfully.
