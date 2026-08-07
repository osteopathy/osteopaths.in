---
type: grilling
blocked_by: [01, 02]
claimed_by:
---
# Define the Public Profile Location Selection Flow

## Question

How does a Client choose a Practice location, date, Schedule window, and Offering in the public profile Appointment form when the provider uses Multiple locations, while preserving the current Single location presentation and location flow?

## Done when

The decision defines the selection order, filtering rules, location labels, and empty/error behavior for a provider practicing in several locations each week.

## Answer

In `Single location` mode, the provider’s current location presentation and booking flow remain in place, with the resolved requirement that the Client selects an Offering before submitting. In `Multiple locations` mode, the form adds a required Practice location selector first, showing only publicly bookable locations by provider-defined name and address.

After a location is selected, the form loads dates and times for that location, then shows only Offerings explicitly enabled there. The selected location remains visible throughout the form. Changing location clears the selected date, time, and Offering and reloads availability. A location with no future eligible Offering or availability is hidden publicly but remains visible to the provider as incomplete configuration.

Submission revalidates the location, date, time, and Offering. If any selection is stale, the Booking request is rejected with an inline message, the affected availability is refreshed, and the Client must choose a new valid combination; the request is never silently moved to another location. Provider-created and rescheduled Appointments use the same location and Offering eligibility rules.
