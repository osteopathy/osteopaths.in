---
type: grilling
blocked_by: []
---
# Define the First-Release Metric and Time Contract

## Question

What exactly counts as an Appointment booking, a new Client, a public profile page view, and the additional requested metric, and what date-range, comparison, timezone, and refresh behavior should the provider see?

## Done when

Every first-release metric has a precise numerator, exclusions, aggregation grain, date basis, and display label, with a settled time-range behavior.

## Preparation notes

- Appointment records provide `createdAt`, UTC `startAt`/`endAt`, source, and lifecycle status.
- Client profiles provide provider ownership, `createdAt`, and active/archived/blocked status; public booking can create or reactivate a profile.
- Candidate additional metric: completed Appointments or completed/no-show rate, both supported by existing lifecycle statuses.
- Candidate date semantics: half-open ranges `[start, end)`, provider-local date selection converted to UTC, and `createdAt` for booking/client acquisition reporting.
- Still requiring a decision: successful-booking status set, offline booking inclusion, client archive/merge rules, provider-local labels versus UTC, and rolling versus calendar comparisons.

## Answer

Use a provider-selectable custom date range based on the service provider’s configured IANA timezone, with no comparison period in the first release.

- **Appointment bookings:** count Appointments whose `createdAt` falls in the range, excluding rejected, withdrawn, and cancelled records; include both platform-online and provider-created offline records.
- **New Clients:** count Client profiles whose `createdAt` falls in the range and whose current status is active; exclude currently archived or blocked profiles.
- **Additional metric:** Completed Appointments, counted by scheduled `startAt` in the selected range.
