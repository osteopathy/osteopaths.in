# Multi-Location Appointment Offerings

## Destination

A decision-complete product specification for opt-in Appointment location modes: preserve the current single-location provider and location flow by default, while allowing a provider to enable multiple locations with location-specific Schedule windows and Offerings.

## Notes

- Domain: service provider Practice locations, Schedule windows, location-specific offering availability, public profile booking, and Appointment records.
- Consult `CONTEXT.md`, `docs/agents/domain.md`, `docs/agents/frontend-development.md`, and the existing appointment-booking policy map.
- Use the canonical terms `service provider`, `Practice location`, `Schedule window`, `Offering`, `Appointment`, and `Booking request`.
- This map records decisions only. Implementation, migrations, automated tests, and deployment are downstream unless a ticket explicitly says otherwise.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->
- [Define the Appointment Location Mode Toggle](tickets/07-appointment-location-mode-toggle.md) — Single location remains the default location flow; Multiple locations is opt-in, preserves inactive configuration when disabled, and active Appointments keep live location/Offering references until terminal snapshots.
- [Define the Global Schedule Window and Practice Location Model](tickets/01-global-schedule-window-location-model.md) — reusable locations are assigned one per non-overlapping global schedule window; date overrides replace weekly windows, and deactivation reassigns windows to the primary location with its eligible Offerings.
- [Define the Public Profile Location Selection Flow](tickets/03-public-profile-location-selection-flow.md) — Multiple mode selects a bookable location before date/time and Offering; changing location resets dependent fields, stale submissions revalidate, and Offering selection is required in both modes.
- [Define Location-Specific Offering Availability](tickets/02-location-specific-offering-availability.md) — Offerings are explicitly enabled per location without location-specific overrides; active Appointments use live references and terminal Appointments freeze historical snapshots.
- [Define Date-Specific Location Overrides](tickets/04-date-specific-location-overrides.md) — date overrides replace weekly windows, may use any active location, reject ambiguous closure/window combinations, reuse existing validation, and affect future availability without moving booked Appointments.
- [Define Appointment Location and Offering Snapshots](tickets/05-appointment-location-and-offering-snapshots.md) — active Appointments and requests use live references with provider-only impact alerts; terminal statuses freeze full location/Offering details, while duration edits recalculate and disablement blocks only new bookings.
- [Define the Multi-Location Booking Handoff and Acceptance](tickets/06-multi-location-booking-handoff-acceptance.md) — migration, validation, settings, booking flows, alerts, and a full domain/server/UI acceptance matrix define the implementation boundary.

## Not yet specified



## Out of scope

- Redesigning the provider's global Offering catalog beyond location availability and location-specific overrides.
- Travel-time calculation, route planning, or automatic gap insertion between Practice locations.
- Changing Appointment lifecycle statuses or the existing booking-policy semantics.
- Implementing the feature, database migrations, automated tests, or deployment.
