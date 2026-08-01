# Define the Appointments-First Provider Workspace

Type: grilling
Status: resolved
Blocked by:

## Question

What should the provider see and be able to do in the primary appointments workspace? Decide the default today/upcoming scope, appointment lifecycle actions, client and offering context, empty/loading/error states, and how availability affects the daily view. The result must support the provider's highest-frequency work without turning the home screen into a generic metrics dashboard.

## Answer

- Appointments is a fixed, non-editable phase-one provider tab and the primary operational workspace.
- The appointments view provides filters only; it does not provide name search.
- Filters are for appointment-oriented dimensions such as date/time range and lifecycle status. Client identity is context on an appointment, not an appointments search field.
- Each appointment may show its linked client and optional offering context. The existing nullable `serviceProviderAppointmentTable.clientId` and `offeringId` relationships support this without schema changes.
- The Clients tab owns searching by client name and phone number. Selecting a client is the route to that client's appointments and history.
- Inbox is a fixed phase-one tab but remains a coming-soon placeholder; it is not part of the appointments workflow.
