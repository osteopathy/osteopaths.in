---
type: grilling
blocked_by: []
claimed_by: copilot-cli
---
# Shared profile route and entry points
## Question

What is the final navigation and presentation contract for the shared `/osteopathy/clients/$clientId` Client profile route when entered from the Clients list or an Appointment, including the read-only profile surface, browser Back behavior, linked appointments, and unlinked appointments?

## Done when

The route, labels/actions, entry-context behavior, and read-only versus edit responsibilities are explicit for both entry points and for appointments without a `clientId`.

## Answer

- **Canonical profile:** `/osteopathy/clients/$clientId` is the shared, provider-authorized Client profile. The profile surface is read-only for Client details and linked appointment summaries; appointment lifecycle editing remains on Appointments.
- **Clients entry points:** Keep separate `View` and `Edit` actions. `View` navigates to the profile route. `Edit` continues to open the existing `ResponsiveFormOverlay` from the Clients list.
- **Appointment entry points:** A linked appointment shows `View client` and navigates to the same profile route. An unlinked appointment shows `Add client`, which launches the existing create-client overlay with the appointment context for the downstream link flow; it does not create a placeholder profile route.
- **Origin context and Back:** Use normal push navigation, not replacement or a forced redirect. Browser Back returns to the originating Clients or Appointments view with its context intact.
- **Profile editing:** The profile's `Edit` action opens the existing `ResponsiveFormOverlay` with `ClientEditor`. Save, cancel, and close stay on the profile; save refreshes the profile and dependent list/appointment data without sending the provider to the Clients list.
