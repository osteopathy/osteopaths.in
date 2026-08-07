---
type: grilling
blocked_by: [01]
claimed_by:
---
# Define Location-Specific Offering Availability

## Question

How are Offerings enabled at Practice locations, and which Offering details may vary by location while preserving provider-wide defaults?

## Done when

The decision defines whether an Offering may be available at multiple locations, the overrideable details, and the behavior when a selected location has no eligible Offerings.

## Answer

In `Multiple locations` mode, the provider explicitly enables each provider-wide Offering at each Practice location. New locations start with no Offerings enabled, and Offerings are not copied or exposed automatically.

Location-specific Offering overrides are not supported. Enabled Offerings use their provider-wide name, description, duration, price, currency, and ordering at every location.

Active Appointments keep live references to their selected Practice location and Offering. The live reference applies through `requested`, `pending`, `accepted`, and `confirmed`; when an Appointment reaches `completed`, `cancelled`, `rejected`, `withdrawn`, or `no-show`, its current location and Offering details are frozen as historical snapshots. Provider edits that affect active Appointments are allowed and show a provider-only impact alert listing the affected Appointments.
