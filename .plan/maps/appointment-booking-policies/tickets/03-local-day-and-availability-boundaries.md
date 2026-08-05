---
type: grilling
blocked_by: [01]
claimed_by:
---
# Define Local-Day and Availability Boundaries

## Question

How should maximum advance, minimum notice, daily capacity, provider availability, and daylight-saving edge cases be evaluated in the service provider's timezone?

## Done when

The resolution defines the calendar-day boundary, date/time comparison rules, and behavior for appointments crossing availability intervals or local midnight.

## Answer

- Availability and daily-cap dates are evaluated in the service provider's configured timezone.
- Date-wise availability overrides weekly availability for that local date; split intervals are supported.
- Appointments must start and end on the same provider-local calendar day. Cross-midnight Appointments remain unsupported.
- Maximum advance uses elapsed `N × 24-hour` duration from the current instant.
- Minimum notice uses elapsed real minutes from the current instant.
- Nonexistent or ambiguous local times during DST transitions are rejected.
