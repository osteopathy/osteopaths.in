---
type: grilling
blocked_by: [01]
claimed_by: 08ec5c03-4cdf-4082-a4fd-dc34b5428d9e
---
# Define the Booking Policy Settings Contract

## Question

What settings belong in Availability settings for maximum booking advance, minimum notice before an Appointment starts, and maximum Appointments per day: units, defaults, valid ranges, and how an unlimited or disabled limit is represented?

## Done when

The resolution defines the user-facing settings and their domain meaning without implementation details.

## Answer

- **Maximum booking advance:** days; default `30`; positive values cap how far ahead an Appointment may start; `0` means unlimited.
- **Minimum booking notice:** minutes; default `60`; values use 15-minute increments; `0` allows immediate booking subject to the other policies.
- **Maximum bookings per day:** whole-number count; default `0`; positive values cap reserving Appointments per service provider-local calendar day; `0` means unlimited.

The settings are provider-owned Availability policies and retain their existing zero-sentinel behavior at the form boundary while unlimited maximums are persisted as `null`.
