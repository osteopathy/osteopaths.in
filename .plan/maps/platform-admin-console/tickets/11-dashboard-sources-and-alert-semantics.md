---
type: grilling
blocked_by: [04]
---
# Define Dashboard Sources and Alert Semantics

## Question

What canonical source queries, lifecycle predicates, deduplication rules, alert definitions, timezone sources, and concrete drill-down routes implement each Overview metric?

## Done when

Every dashboard metric and alert is reproducible from named records and has a deterministic drill-down route.

## Answer

Use deterministic source predicates:

- Provider status comes from `service_provider.status`, grouped by `pending`, `active`, `inactive`, and `suspended`; issues are `pending`, `inactive`, or `suspended`.
- Open requests are distinct Appointments with status `requested` or `pending`.
- Upcoming confirmed Appointments have status `confirmed` and UTC `start_at` within the next 24 hours or 7 days.
- Failed notifications count distinct affected Appointments whose latest/current delivery attempt per `(appointment_id, channel)` is `failed`; detail views expose the channel and attempt rows.
- Unresolved Appointment impact alerts are counted by alert-row existence and deduplicated by stable alert identity. No resolution field or clear workflow is added in this release.

All comparisons and aggregation use UTC. Display uses the authenticated operator's timezone preference, falling back to `Asia/Kolkata`; Appointment details also show the provider's configured timezone. Each card exposes one UTC `asOf`, targets 60-second freshness, becomes stale after five minutes, and preserves effective scope, window, and filter state in its drill-down URL:

- `/admin/providers?status=pending,inactive,suspended`
- `/admin/appointments?status=requested,pending`
- `/admin/appointments?status=confirmed&from=24h` or `7d`
- `/admin/notifications/delivery-failures?status=failed`
- `/admin/appointments?impactAlertId=<id>`
