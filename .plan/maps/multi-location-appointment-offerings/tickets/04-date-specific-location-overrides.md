---
type: grilling
blocked_by: [01]
claimed_by:
---
# Define Date-Specific Location Overrides

## Question

How do holidays, temporary venue changes, and exceptional provider-local dates interact with the recurring weekly location plan and public Booking request availability?

## Done when

The decision defines replacement versus additive behavior, closure semantics, split windows, and how date-specific location changes are exposed to Clients.

## Answer

Any date-specific override row for a provider-local date replaces all recurring weekly windows for that date. Multiple enabled rows create split windows; a disabled-only override closes the entire date. Mixing disabled and enabled rows on the same date is invalid and rejected in provider settings.

Each enabled override window may reference any active Practice location, independently of the recurring weekday location. The eligible Offerings for that window are the Offerings enabled at its referenced location. Overrides reuse the existing provider-level validation: same provider-local day, no overlap across locations, valid Offering duration and buffers, and rejection of nonexistent or ambiguous DST times. Adjacent windows remain valid.

Changing an override affects future availability only. Existing Appointments are not moved or reassigned; their selected Practice location and Offering references remain unchanged. Live-reference updates apply only when the referenced Practice location or Offering itself is edited.
