# Decide Offering-Owned Appointment Types

Type: grilling
Status: resolved
Blocked by:

## Question

How should a simple appointment type be represented inside an offering? Decide the field shape, whether it is optional or required, how appointments display it, and what schema changes are needed. Keep the model intentionally small: no reusable appointment-type taxonomy or separate management screen.

## Answer

- Offerings remain a separate provider-managed list, functioning as the practice's menu of services.
- Offerings are not appointment types and do not need an embedded appointment-type field for now.
- An appointment may optionally attach one offering as an add-on/context through the existing `serviceProviderAppointmentTable.offeringId` relationship.
- The appointment can display the selected offering's name, duration, and price when present; appointments remain valid without an offering for provider-created or otherwise unspecified bookings.
- No new appointment-type table, offering field, or appointment column is needed for this decision.
