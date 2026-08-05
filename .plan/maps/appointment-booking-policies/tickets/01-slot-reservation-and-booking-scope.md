---
type: grilling
blocked_by: []
claimed_by: 08ec5c03-4cdf-4082-a4fd-dc34b5428d9e
---
# Define Slot Reservation and Booking Scope

## Question

Which Appointment statuses reserve a provider's time for overlap prevention, and do the new booking policies apply identically to public Booking requests, provider-created Appointments, and rescheduling?

## Done when

The resolution names the reserving statuses, the operations covered, and the behavior for statuses that do not reserve time.

## Answer

`requested`, `pending`, `accepted`, and `confirmed` Appointments reserve provider time. `rejected`, `withdrawn`, `cancelled`, `completed`, and `no-show` Appointments do not reserve time.

The same reservation, availability, and booking-policy rules apply to public Booking requests, provider-created Appointments, and rescheduling. This prevents unresolved requests from competing for a slot that may later be confirmed.
