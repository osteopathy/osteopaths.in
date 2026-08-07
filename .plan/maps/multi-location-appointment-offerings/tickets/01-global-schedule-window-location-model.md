---
type: grilling
blocked_by: [07]
claimed_by:
---
# Define the Global Schedule Window and Practice Location Model

## Question

In Multiple locations mode, how do reusable Practice locations relate to the service provider's global recurring weekly schedule, including multiple non-overlapping locations on one local day and the shape of date-specific replacement windows?

## Done when

The decision defines the provider-facing location and Schedule window concepts, their cardinality, same-day rules, local-time boundaries, and how date-specific overrides replace recurring windows.

## Answer

In `Multiple locations` mode, Practice locations are reusable and may be referenced by many recurring or date-specific Schedule windows. Every bookable Schedule window references exactly one active Practice location; a missing or inactive reference makes that window non-bookable and removes it from public availability.

The provider keeps one global weekly schedule. Multiple non-overlapping windows are allowed on the same provider-local day, including different Practice locations. Cross-location overlaps are rejected using the existing provider-level interval rules; adjacent windows remain valid and travel gaps are configured manually. Date-specific schedules replace the weekly windows for that provider-local date and follow the same location requirement. Existing provider-local timezone, DST, same-day, and booking-policy boundaries remain in force.

When a Practice location is deactivated, its recurring and date-specific windows are reassigned to the selected primary Practice location and its location reference is removed. The provider receives a warning describing the changes, but the warning is non-blocking. Reassigned windows use only Offerings already enabled at the primary location. Active Appointments follow their live references and are included in the provider impact alert; terminal Appointments retain their historical snapshots.
