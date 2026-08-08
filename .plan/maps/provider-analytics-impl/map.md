# Provider Analytics Dashboard

## Destination

Implement a provider-app analytics area in a dedicated Insights section that gives each service provider useful visibility into Appointment bookings, new Clients, and Completed Appointments.

## Notes

- Domain: provider-app analytics for one service provider.
- Consult `CONTEXT.md` for canonical terms such as service provider, Appointment, Client, and Public profile.
- Placement decision: sibling `/osteopathy/analytics` route in a dedicated Insights section; not a bottom-bar tab.
- First-release metrics: Appointment bookings, new Clients, and Completed Appointments. Public profile page views are out of scope.
- Time behavior: custom provider-local date range, no comparison period, manual refresh.
- This map carries implementation to the destination, but each ticket must first settle the decision it depends on.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

- [Define the Analytics Area Navigation Contract](tickets/01-analytics-area-navigation-contract.md) — Analytics uses sibling route `/osteopathy/analytics` under a separate Insights section and is not a bottom-bar tab.
- [Define the First-Release Metric and Time Contract](tickets/02-first-release-metric-and-time-contract.md) — Custom provider-local ranges with no comparison; bookings are non-cancelled created Appointments, new Clients are active profiles created in-range, and the added metric is Completed Appointments by scheduled start.
- [Define the Analytics Query and Authorization Contract](tickets/04-analytics-query-and-authorization-contract.md) — Provider-scoped named metric values use explicit zeroes, strict provider-local range validation, partial per-metric errors, existing access errors, and manual refresh without mutation invalidation.
- [Shape the Analytics Dashboard Interaction Contract](tickets/05-analytics-dashboard-interaction-contract.md) — Accepted revised Variant C: date-range field plus adjacent Refresh, report table first, and a responsive shadcn/Recharts bar chart immediately below.
- [Implement and Verify Provider Analytics](tickets/06-analytics-implementation-and-acceptance.md) — Implemented the provider-scoped analytics route, metrics, weekly trend, Insights navigation, accepted dashboard states, and no-page-views scope.

## Not yet specified

<!-- The route to the destination is fully specified. -->

## Out of scope

- Analytics across multiple service providers or an administrator-wide reporting view.
- [Define the Page-View Measurement and Data Boundary](tickets/03-page-view-measurement-and-data-boundary.md) — Public profile page-view analytics are excluded from the first release.
- Notification delivery, notification preferences, or changes to the existing notification lifecycle.
- Revenue, payments, marketing attribution, exports, and scheduled reports unless the destination is redrawn.
