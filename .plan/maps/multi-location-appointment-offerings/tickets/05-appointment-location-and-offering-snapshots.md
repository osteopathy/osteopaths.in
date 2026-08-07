---
type: grilling
blocked_by: [02, 03, 04]
claimed_by:
---
# Define Appointment Location and Offering Snapshots

## Question

What Practice location and Offering information is captured when a Client submits a Booking request, and how do later edits, deactivation, or removal affect existing Appointments and pending requests?

## Done when

The decision defines the historical snapshot boundary, pending-request behavior, provider edits, and the information shown to Clients and service providers after configuration changes.

## Answer

Practice location and Offering references remain live while an Appointment is `requested`, `pending`, `accepted`, or `confirmed`. When the Appointment reaches `completed`, `cancelled`, `rejected`, `withdrawn`, or `no-show`, freeze a historical snapshot containing the selected location identifier, name, and full client-facing address/details, plus the Offering identifier, name, description, duration, price, and currency.

Any change to a referenced Practice location or Offering—including name/address edits, deactivation, Offering edits, global removal, or disabling an Offering at that location—produces one provider-only impact alert per save containing the affected active Appointments and Booking requests. Terminal Appointments are excluded from alerts and remain immutable historical records.

Changing an Offering's duration recalculates `endAt` for active Appointments and reports any resulting overlap or availability conflicts in the provider impact alert; conflicts are flagged rather than silently discarded. Disabling an Offering preserves existing active Appointments and `requested`/`pending` Booking requests, but blocks new Booking requests and new provider-created or rescheduled Appointments from selecting that Offering/location. Existing Appointment start times are never moved automatically.
