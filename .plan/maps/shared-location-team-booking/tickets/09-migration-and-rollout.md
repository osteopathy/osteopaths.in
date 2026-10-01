---
type: grilling
blocked_by: [01, 02]
undermined_by: []
assets: []
---

# Define migration of existing locations and the rollout

## Question

What happens to data that exists before Shared locations do, and how does the feature ship? Decide:

- Existing provider-owned Practice locations: can providers who already share a real address promote or merge them into one Shared location, or do they recreate it? The data model keeps the same location id when the provider owner is cleared and a companion row is added, so promoting one provider's location in place is possible: is it allowed, who becomes admin and member, and what happens to the other providers' duplicate locations? What happens to existing Schedule windows, Offering availability and Appointments (including the frozen location snapshot) that point at the old location ids.
- Existing solo providers invited into a Shared location: what an accepted one-location or individual agreement does to personal Practice locations, Schedule windows and future Appointments they already have, and whether the migration path for that is the same one the member-lifecycle ticket defines for a new acceptance.
- Existing bookings and payments: nothing changes for a provider who never joins a Shared location, and a location moved into a Shared location changes its payee only for new Appointments.
- Whether the feature is opt-in per Shared location from the start, gated by a flag, or released to all providers at once, and what a hard cutover would break.
- The order the parts can ship in, and which subset is independently useful (for example shared locations with named-provider booking before Team booking, or before the Location account).

## Done when

The migration path for existing locations, the treatment of historical Appointments and payments, and a shippable ordering with its independent slices are specified.
