---
type: grilling
blocked_by: []
claimed_by:
---
# Define the Appointment Location Mode Toggle

## Question

How does a service provider opt into Multiple locations for Appointments while preserving the current Single location settings and public profile flow by default, and what happens when the provider switches back?

## Done when

The decision defines the setting label and default, the provider-facing surfaces revealed by Multiple locations mode, compatibility for existing providers and Appointments, and the behavior for preserving configured Practice locations when returning to Single location.

## Answer

Add an **Appointment location** setting with `Single location` selected by default. Single mode preserves the current provider settings and location flow. `Multiple locations` is opt-in and reveals Practice-location management, location-specific Schedule windows, and per-location Offering availability. Offering selection follows the resolved requirement recorded by the public-form ticket.

When switching back to Single location, the provider selects one primary Practice location. Other configured Practice locations and their schedules/Offering mappings are preserved as inactive configuration for a later re-enable. Future Appointments use only the primary location. Active Appointments continue using live location and Offering references, while terminal Appointments retain historical snapshots.

Multiple mode may be enabled with one location while the provider is configuring it. Publicly, locations with no eligible Offering or no future bookable availability are hidden; they remain visible in provider settings with an incomplete-configuration state. Provider-created and rescheduled Appointments follow the same location and Offering rules as public Booking requests. Provider edits that affect active Appointments show a provider-only impact alert.
