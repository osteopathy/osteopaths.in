---
type: grilling
blocked_by: [01]
---
# Define the Operational Dashboard Contract

## Question

Which first-release operational-health metrics, alerts, pending-work queues, time semantics, freshness guarantees, and drill-down links belong on the landing dashboard?

## Done when

Every dashboard value has a named source, scope, time/freshness rule, empty/error behavior, and destination for investigation.

## Answer

The first-release Overview dashboard contains only operational-health metrics:

- Service providers by lifecycle status
- Open booking requests
- Upcoming confirmed Appointments in explicit 24-hour and 7-day windows
- Failed provider notifications
- Unresolved Appointment impact alerts

Revenue, exports, broad product analytics, and sensitive history reporting are excluded. Every metric is aggregated only within the viewer's centralized policy scope: platform-admin sees global data, while support/operator and analyst see permitted Service/Organization data.

Queues are current-state counts. Upcoming Appointment metrics use explicit 24-hour and 7-day windows. Storage and aggregation use UTC; display uses the operator timezone, with the provider timezone shown on Appointment details.

Dashboard snapshots target refresh within 60 seconds, show a last-updated timestamp, and become stale after 5 minutes. Manual refresh is available, and queues never claim freshness beyond their source.

Each card distinguishes zero from unavailable and supports independent loading, empty, stale, partial, and error states. Successful cards remain visible when another source fails; unavailable cards show the last successful timestamp, a retry action, and a partial-data indication.

Cards drill into authorized filtered management views: open requests to pending Appointments, failed notifications to delivery failures, provider issues to Service providers filtered by status, upcoming Appointments to provider Appointment views, and impact alerts to affected Appointments. Scope and filters are preserved.
